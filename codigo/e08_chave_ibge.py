"""Frente 1 — ligação da chave municipal ao código IBGE.

Uso:  python codigo/e08_chave_ibge.py [pasta dados/]
Lê dados/referencia/municipios_ibge_pb.csv (223 municípios da PB) e as tabelas tratadas da E05,
valida a correspondência e grava dados/tratados/municipios_pb_ibge.csv: uma linha por município
paraibano (exportadores e não exportadores), pronta para o cruzamento com RAIS e CNPJ.
Não altera nenhuma tabela da E05. Interrompe a execução se algum teste falhar.
"""
import sys
import unicodedata
from pathlib import Path

import pandas as pd

D = Path(sys.argv[1]) if len(sys.argv) > 1 else Path(__file__).resolve().parents[1] / "dados"
T = D / "tratados"

ibge = pd.read_csv(D / "referencia" / "municipios_ibge_pb.csv", dtype=str)
cons = pd.read_csv(T / "exportacoes_municipio_consolidado.csv", dtype={"produto_principal_sh4": str})
prod = pd.read_csv(T / "exportacoes_municipio_produto_2021_2025.csv", dtype={"sh4": str})
pais = pd.read_csv(T / "exportacoes_municipio_pais_2026.csv")


def chave(nome):
    s = unicodedata.normalize("NFKD", nome).encode("ascii", "ignore").decode()
    return " ".join(s.lower().split()) + "|pb"


def dv_ok(cod):
    """Dígito verificador do código IBGE de 7 dígitos (pesos 1,2,1,2,1,2)."""
    s = 0
    for d, p in zip(cod[:6], [1, 2, 1, 2, 1, 2]):
        x = int(d) * p
        s += x // 10 + x % 10
    return (10 - s % 10) % 10 == int(cod[6])


testes = []
def teste(nome, ok):
    testes.append((nome, bool(ok)))

# --- Validação da tabela de referência
teste("referência tem 223 municípios", len(ibge) == 223)
teste("código IBGE único", ibge.codigo_ibge.is_unique)
teste("chave única na referência", ibge.municipio_chave.is_unique)
teste("código com 7 dígitos e prefixo 25 (PB)", ibge.codigo_ibge.str.fullmatch(r"25\d{5}").all())
teste("dígito verificador válido", ibge.codigo_ibge.map(dv_ok).all())

# --- Cobertura das chaves das três bases da E05
for nome, df in [("produto 2021-2025", prod), ("país 2026", pais), ("consolidado", cons)]:
    faltam = set(df.municipio_chave) - set(ibge.municipio_chave)
    teste(f"todas as chaves de {nome} têm código IBGE {sorted(faltam) or ''}", not faltam)

# --- Tabela de saída: 223 municípios, com indicadores de presença exportadora
cols = ["municipio_chave", "municipio_nome", "fob_total_2021_2025", "anos_com_registro_2021_2025",
        "n_produtos_sh4_2021_2025", "fob_2026", "n_paises_2026"]
out = ibge.merge(cons[cols], on="municipio_chave", how="left", validate="one_to_one")
out = out.rename(columns={"municipio_nome": "municipio_nome_comex"})
out["exportador_2021_2025"] = out.fob_total_2021_2025.notna()
out["exportador_2026"] = out.fob_2026.notna()
out["nome_diverge_comex"] = out.municipio_nome_comex.notna() & (
    out.municipio_nome_comex.map(lambda n: chave(n) if isinstance(n, str) else None)
    != out.municipio_nome_ibge.map(chave))
out = out[["codigo_ibge", "municipio_nome_ibge", "municipio_chave", "municipio_nome_comex", "nome_diverge_comex",
           "exportador_2021_2025", "exportador_2026", "fob_total_2021_2025", "anos_com_registro_2021_2025",
           "n_produtos_sh4_2021_2025", "fob_2026", "n_paises_2026"]].sort_values("codigo_ibge")
for c in ["fob_total_2021_2025", "anos_com_registro_2021_2025", "n_produtos_sh4_2021_2025", "fob_2026", "n_paises_2026"]:
    out[c] = out[c].astype("Int64")

teste("saída tem 223 linhas", len(out) == 223)
teste("48 exportadores em 2021-2025", out.exportador_2021_2025.sum() == 48)
teste("25 exportadores em 2026", out.exportador_2026.sum() == 25)
teste("FOB 2021-2025 preservado", out.fob_total_2021_2025.sum() == prod.valor_fob_usd.sum())
teste("FOB 2026 preservado", out.fob_2026.sum() == pais.valor_fob_usd.sum())

for n, ok in testes:
    print(("OK   " if ok else "FALHA"), n)
falhas = [n for n, ok in testes if not ok]
if falhas:
    sys.exit(f"{len(falhas)} teste(s) falharam; nada foi gravado.")

out.to_csv(T / "municipios_pb_ibge.csv", index=False, encoding="utf-8-sig")
div = out[out.nome_diverge_comex]
print(f"\n{len(testes)}/{len(testes)} testes aprovados. Gravado: {T / 'municipios_pb_ibge.csv'}")
print("Grafias divergentes Comex × IBGE (casadas pela chave):")
print(div[["codigo_ibge", "municipio_nome_comex", "municipio_nome_ibge"]].to_string(index=False))
