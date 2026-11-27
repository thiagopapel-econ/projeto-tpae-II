"""Entrega 07 (versão preliminar) — figuras e tabela descritiva.

Uso:  python e07_figuras.py <pasta com os CSVs tratados da E05> [pasta de saída]
Lê apenas as tabelas tratadas da Entrega 05; não altera nenhum arquivo de entrada.
Títulos e fontes das figuras ficam no texto do relatório (título acima, fonte abaixo).
"""
import sys
from pathlib import Path

import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
import matplotlib.ticker as mtick
import pandas as pd

D = Path(sys.argv[1])
OUT = Path(sys.argv[2]) if len(sys.argv) > 2 else Path("figuras")
OUT.mkdir(parents=True, exist_ok=True)

prod = pd.read_csv(D / "exportacoes_municipio_produto_2021_2025.csv", dtype={"sh4": str, "capitulo_sh2": str})
pais = pd.read_csv(D / "exportacoes_municipio_pais_2026.csv")
cons = pd.read_csv(D / "exportacoes_municipio_consolidado.csv", dtype={"produto_principal_sh4": str})

AZUL, LARANJA, CINZA = "#2a78d6", "#eb6834", "#b4b2ab"
INK, INK2, GRADE = "#0b0b0b", "#52514e", "#e4e3df"
CM = 1 / 2.54
plt.rcParams.update({
    "font.family": "serif", "font.serif": ["Times New Roman", "DejaVu Serif"],
    "font.size": 10, "axes.edgecolor": INK2, "axes.labelcolor": INK2,
    "xtick.color": INK2, "ytick.color": INK2, "axes.spines.top": False,
    "axes.spines.right": False, "savefig.dpi": 300, "savefig.bbox": "tight",
})


def br(x, casas=1):
    return f"{x:,.{casas}f}".replace(",", "X").replace(".", ",").replace("X", ".")


def barras_h(ax, rotulos, valores, cores, fmt):
    y = range(len(valores))[::-1]
    ax.barh(list(y), valores, color=cores, height=0.62, edgecolor="white", linewidth=1)
    ax.set_yticks(list(y), rotulos)
    ax.tick_params(axis="y", length=0)
    ax.spines["left"].set_visible(False)
    ax.xaxis.grid(True, color=GRADE, linewidth=0.6)
    ax.set_axisbelow(True)
    for yi, v in zip(y, valores):
        ax.text(v + max(valores) * 0.01, yi, fmt(v), va="center", color=INK, fontsize=9)


TOT = prod.valor_fob_usd.sum()

# Figura 1 — concentração territorial (2021–2025)
m = prod.groupby("municipio_nome").valor_fob_usd.sum().sort_values(ascending=False)
top = m.head(7)
part = list(100 * top / TOT) + [100 * m.iloc[7:].sum() / TOT]
rot = list(top.index) + [f"Outros {len(m) - 7} municípios"]
cores = [AZUL] * 3 + [CINZA] * 5
fig, ax = plt.subplots(figsize=(16 * CM, 7 * CM))
barras_h(ax, rot, part, cores, lambda v: f"{br(v)}%")
ax.set_xlabel("Participação no FOB acumulado da Paraíba, 2021–2025 (%)")
ax.set_xlim(0, 38)
fig.savefig(OUT / "figura1_concentracao_municipios.png"); plt.close(fig)

# Figura 2 — produtos (SH4), 2021–2025
p = prod.groupby(["sh4"]).valor_fob_usd.sum().sort_values(ascending=False)
nomes = {"2713": "Coque de petróleo (2713)", "6402": "Calçados de borracha/plástico (6402)",
         "1701": "Açúcar de cana (1701)", "2207": "Álcool etílico ≥ 80% vol (2207)",
         "2516": "Granito e pedras de cantaria (2516)", "0807": "Melões, melancias e mamões (0807)"}
top = p.head(6)
part = list(100 * top / TOT) + [100 * p.iloc[6:].sum() / TOT]
rot = [nomes[c] for c in top.index] + [f"Outros {len(p) - 6} produtos SH4"]
fig, ax = plt.subplots(figsize=(16 * CM, 6.5 * CM))
barras_h(ax, rot, part, [AZUL] * 3 + [CINZA] * 4, lambda v: f"{br(v)}%")
ax.set_xlabel("Participação no FOB acumulado da Paraíba, 2021–2025 (%)")
ax.set_xlim(0, 37)
fig.savefig(OUT / "figura2_concentracao_produtos.png"); plt.close(fig)

# Figura 3 — trajetória anual: coque x demais produtos
a = prod.assign(grupo=prod.sh4.eq("2713").map({True: "coque", False: "demais"}))
a = a.pivot_table(index="ano", columns="grupo", values="valor_fob_usd", aggfunc="sum") / 1e6
fig, ax = plt.subplots(figsize=(16 * CM, 7 * CM))
x = a.index.astype(str)
ax.bar(x, a["demais"], color=AZUL, width=0.6, label="Demais produtos", edgecolor="white", linewidth=1)
ax.bar(x, a["coque"], bottom=a["demais"], color=LARANJA, width=0.6,
       label="Coque de petróleo (SH4 2713)", edgecolor="white", linewidth=1)
for xi, (d, c) in zip(x, a[["demais", "coque"]].values):
    ax.text(xi, d / 2, br(d), ha="center", va="center", color="white", fontsize=9)
    ax.text(xi, d + c + 4, f"Total {br(d + c)}", ha="center", color=INK, fontsize=9)
ax.set_ylabel("US$ milhões FOB (nominais)")
ax.set_ylim(0, 300)
ax.yaxis.grid(True, color=GRADE, linewidth=0.6); ax.set_axisbelow(True)
ax.legend(frameon=False, loc="upper right", fontsize=9)
fig.savefig(OUT / "figura3_trajetoria_anual.png"); plt.close(fig)

# Figura 4 — margem extensiva: frequência de registro x peso no valor
c = cons[cons.fob_total_2021_2025.notna()].copy()
c["grupo"] = pd.cut(c.anos_com_registro_2021_2025, [0, 1, 2, 4, 5],
                    labels=["1 ano", "2 anos", "3–4 anos", "5 anos"])
g = c.groupby("grupo", observed=False).agg(n=("municipio_chave", "size"), fob=("fob_total_2021_2025", "sum"))
g["pct"] = 100 * g.fob / g.fob.sum()
fig, (a1, a2) = plt.subplots(1, 2, figsize=(16 * CM, 6.5 * CM), sharey=True)
cores = [AZUL, AZUL, AZUL, CINZA]
for ax, col, lab, fmt in [(a1, "n", "Nº de municípios", lambda v: f"{v:.0f}"),
                          (a2, "pct", "Participação no FOB 2021–2025 (%)", lambda v: f"{br(v)}%")]:
    ax.barh(range(4)[::-1], g[col], color=cores, height=0.62, edgecolor="white")
    ax.set_yticks(range(4)[::-1], g.index.astype(str))
    ax.tick_params(axis="y", length=0); ax.spines["left"].set_visible(False)
    ax.xaxis.grid(True, color=GRADE, linewidth=0.6); ax.set_axisbelow(True)
    ax.set_xlabel(lab)
    for yi, v in zip(range(4)[::-1], g[col]):
        ax.text(v + g[col].max() * 0.02, yi, fmt(v), va="center", color=INK, fontsize=9)
    ax.set_xlim(0, g[col].max() * 1.2)
a1.set_ylabel("Anos com registro (2021–2025)")
fig.tight_layout()
fig.savefig(OUT / "figura4_margem_extensiva.png"); plt.close(fig)

# Figura 5 — destinos em 2026 (período parcial)
T26 = pais.valor_fob_usd.sum()
d = pais.groupby("pais").valor_fob_usd.sum().sort_values(ascending=False)
top = d.head(8)
part = list(100 * top / T26) + [100 * d.iloc[8:].sum() / T26]
rot = list(top.index) + [f"Outros {len(d) - 8} países"]
fig, ax = plt.subplots(figsize=(16 * CM, 7 * CM))
barras_h(ax, rot, part, [AZUL] * 8 + [CINZA], lambda v: f"{br(v)}%")
ax.set_xlabel("Participação no FOB da Paraíba em 2026 — período parcial, extração em 22/10/2026 (%)")
ax.set_xlim(0, 36)
fig.savefig(OUT / "figura5_destinos_2026.png"); plt.close(fig)

# Tabela 1 — estatísticas descritivas
linhas = []
for nome, s, base in [
    ("Valor FOB (US$)", prod.valor_fob_usd, "Município × SH4 × ano, 2021–2025"),
    ("Peso líquido (kg)", prod.kg_liquido, "Município × SH4 × ano, 2021–2025"),
    ("Preço médio implícito (US$/kg)", prod.preco_medio_usd_kg, "Município × SH4 × ano, 2021–2025"),
    ("Valor FOB (US$)", pais.valor_fob_usd, "Município × país, 2026 (parcial)"),
    ("Peso líquido (kg)", pais.kg_liquido, "Município × país, 2026 (parcial)"),
    ("FOB acumulado do município (US$)", cons.fob_total_2021_2025, "Município, 2021–2025"),
    ("Nº de produtos SH4 por município", cons.n_produtos_sh4_2021_2025, "Município, 2021–2025"),
    ("Nº de países de destino por município", cons.n_paises_2026, "Município, 2026 (parcial)"),
]:
    s = s.dropna()
    linhas.append({"Tabela/grão": base, "Variável": nome, "n": len(s), "Média": s.mean(),
                   "Mediana": s.median(), "Mínimo": s.min(), "Máximo": s.max()})
pd.DataFrame(linhas).to_csv(OUT / "tabela1_descritivas.csv", index=False, encoding="utf-8-sig", float_format="%.2f")
print("ok:", sorted(p.name for p in OUT.iterdir()))
