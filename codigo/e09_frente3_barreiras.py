"""Frente 3 — codificação documental das barreiras à exportação (tratamento e frequência).

Uso:  python codigo/e09_frente3_barreiras.py [pasta dados/]
Lê a entrega original da equipe (dados/brutos/frente3_entrega_original/, apenas leitura),
padroniza a base codificada e calcula a frequência de barreiras por categoria.
Grava em dados/tratados/:
  - barreiras_codificadas.csv  (22 registros, id único, categoria acentuada, coluna entra_na_frequencia)
  - frequencia_barreiras.csv   (6 categorias, três medidas — ver abaixo)
  - fontes_pesquisa.csv        (inventário dos 8 materiais, com nº de registros por fonte)
Interrompe a execução, sem gravar nada, se algum teste falhar.

Regra de contagem (decisão da equipe): entram na frequência todas as barreiras relatadas e
necessidades de preparação (18 registros); ficam de fora apenas as etapas/exigências operacionais
descritas nos manuais do Siscomex (fonte SIS02, 4 registros).

Medidas por categoria:
  participacao_pct       = 100 × menções da categoria ÷ total de menções (18)
  frequencia_fontes_pct  = 100 × fontes distintas que citam a categoria ÷ fontes com registro na frequência (4)
  mencoes_por_documento  = menções da categoria ÷ documentos analisados (8)  ← fórmula do Quadro 1 do E07
"""
import re
import sys
from pathlib import Path

import pandas as pd

D = Path(sys.argv[1]) if len(sys.argv) > 1 else Path(__file__).resolve().parents[1] / "dados"
ORIG = D / "brutos" / "frente3_entrega_original"
OUT = D / "tratados"

CATEGORIAS = {  # grafia sem acento da entrega → nomenclatura oficial do projeto (E07, seção 2.2)
    "Burocratico-documental": "Burocrático-documental",
    "Logistica": "Logística",
    "Financeira": "Financeira",
    "Informacional": "Informacional",
    "Regulatorio-sanitaria": "Regulatório-sanitária",
    "Capacitacao": "Capacitação",
}
ORDEM = list(CATEGORIAS.values())
FONTES_ETAPAS = {"SIS02"}  # manuais: etapas operacionais, fora da frequência

TIPO = {  # tipo de evidência, derivado da coluna natureza_da_evidencia e da fonte
    "CNI01": "Barreira relatada por empresas exportadoras",
    "CNI02": "Problema institucional documentado",
    "SEB01": "Necessidade de preparação",
    "APX01": "Necessidade de preparação",
    "SIS02": "Etapa ou exigência operacional",
}

bru = pd.read_csv(ORIG / "barreiras_codificadas.csv", dtype=str, encoding="utf-8-sig")
fontes = pd.read_csv(ORIG / "fontes_pesquisa.csv", dtype=str, encoding="utf-8-sig")

testes = []
def teste(nome, ok):
    testes.append((nome, bool(ok)))

# --- Base codificada
b = bru.rename(columns={"id_registro": "id_fonte"}).copy()
b["seq"] = b.groupby("id_fonte").cumcount() + 1
b["id_registro"] = b.id_fonte + "-" + b.seq.astype(str).str.zfill(2)
b["categoria"] = b.categoria.map(CATEGORIAS)
b["tipo_evidencia"] = b.id_fonte.map(TIPO)
b["entra_na_frequencia"] = b.id_fonte.isin(FONTES_ETAPAS).map({True: "Não", False: "Sim"})


def percentual(trecho):
    m = re.search(r"(\d+,\d+)%", trecho)
    return float(m.group(1).replace(",", ".")) if m else None


def base(row):
    """Base do percentual citado: as bases diferem entre linhas da CNI e não são comparáveis."""
    if row.id_fonte != "CNI01" or row.percentual_citado is None or pd.isna(row.percentual_citado):
        return "Sem percentual"
    t = row.trecho_evidencia
    if "enfrentaram barreiras nos mercados de destino" in t:
        return "Empresas que enfrentaram barreiras nos mercados de destino"
    if "não utilizaram instrumentos de financiamento" in t:
        return "Empresas que não utilizaram instrumentos de financiamento"
    return "Total de empresas pesquisadas"


b["percentual_citado"] = b.trecho_evidencia.map(percentual)
b["base_do_percentual"] = b.apply(base, axis=1)
b = b[["id_registro", "id_fonte", "instituicao", "categoria", "tipo_evidencia", "entra_na_frequencia",
       "barreira_ou_etapa", "trecho_evidencia", "percentual_citado", "base_do_percentual",
       "localizacao_no_documento", "solucao_ou_ferramenta", "natureza_da_evidencia"]]

teste("base original tem 22 registros", len(bru) == 22)
teste("todas as categorias reconhecidas", b.categoria.notna().all())
teste("todas as fontes da base estão no inventário", set(b.id_fonte) <= set(fontes.id_fonte))
teste("todo registro tem tipo de evidência", b.tipo_evidencia.notna().all())
teste("id_registro único", b.id_registro.is_unique)
teste("nenhum texto alterado", (b.trecho_evidencia.values == bru.trecho_evidencia.values).all())

# --- Frequência
f = b[b.entra_na_frequencia == "Sim"]
n_mencoes = len(f)
n_fontes_freq = f.id_fonte.nunique()
n_docs = len(fontes)
freq = (f.groupby("categoria")
        .agg(mencoes_documentadas=("id_registro", "size"), fontes_distintas=("id_fonte", "nunique"))
        .reindex(ORDEM).fillna(0).astype(int).reset_index())
freq["participacao_pct"] = (100 * freq.mencoes_documentadas / n_mencoes).round(1)
freq["frequencia_fontes_pct"] = (100 * freq.fontes_distintas / n_fontes_freq).round(1)
freq["mencoes_por_documento"] = (freq.mencoes_documentadas / n_docs).round(3)
freq["fontes_que_citam"] = freq.categoria.map(
    lambda c: ", ".join(sorted(f.loc[f.categoria == c, "id_fonte"].unique())))
freq["total_mencoes"] = n_mencoes
freq["total_fontes_com_registro"] = n_fontes_freq
freq["total_documentos_analisados"] = n_docs

teste("18 registros entram na frequência", n_mencoes == 18)
teste("4 registros de etapas operacionais (SIS02) ficam de fora", (b.entra_na_frequencia == "Não").sum() == 4)
teste("só SIS02 fica de fora", set(b.loc[b.entra_na_frequencia == "Não", "id_fonte"]) == FONTES_ETAPAS)
teste("6 categorias, todas com menção", len(freq) == 6 and (freq.mencoes_documentadas > 0).all())
teste("soma das menções = 18", freq.mencoes_documentadas.sum() == n_mencoes)
teste("participações somam 100% (±0,2)", abs(freq.participacao_pct.sum() - 100) <= 0.2)
teste("4 fontes com registro na frequência", n_fontes_freq == 4)
teste("8 documentos analisados", n_docs == 8)

# --- Inventário de fontes
reg = b.groupby("id_fonte").size()
regf = f.groupby("id_fonte").size()
fontes["registros_codificados"] = fontes.id_fonte.map(reg).fillna(0).astype(int)
fontes["registros_na_frequencia"] = fontes.id_fonte.map(regf).fillna(0).astype(int)
fontes["uso_na_pesquisa"] = fontes.apply(
    lambda r: "Codificação de barreiras" if r.registros_na_frequencia > 0
    else ("Etapas operacionais do roteiro" if r.registros_codificados > 0
          else "Base para soluções e roteiro (sem ocorrências codificadas)"), axis=1)
fontes["escopo_e_observacao"] = fontes.escopo_e_observacao.str.replace(
    "Apresenta 12 etapas:", "Apresenta as etapas da operação, entre elas:", regex=False)
sem = sorted(fontes.loc[fontes.registros_codificados == 0, "id_fonte"])
teste("fontes sem ocorrências = SEB02, APX02, SIS01", sem == ["APX02", "SEB02", "SIS01"])

for n, ok in testes:
    print(("OK   " if ok else "FALHA"), n)
if not all(ok for _, ok in testes):
    sys.exit("Algum teste falhou; nada foi gravado.")

kw = dict(index=False, encoding="utf-8-sig")
b.to_csv(OUT / "barreiras_codificadas.csv", **kw)
freq.to_csv(OUT / "frequencia_barreiras.csv", **kw)
fontes.to_csv(OUT / "fontes_pesquisa.csv", **kw)
print(f"\n{len(testes)}/{len(testes)} testes aprovados. Frequência ({n_mencoes} menções, {n_fontes_freq} fontes, {n_docs} documentos):")
print(freq[["categoria", "mencoes_documentadas", "participacao_pct", "fontes_distintas",
            "frequencia_fontes_pct", "mencoes_por_documento"]].to_string(index=False))
