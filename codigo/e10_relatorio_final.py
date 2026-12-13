"""Entrega final — gera o relatório consolidado (HTML) e a Figura 6 a partir das tabelas tratadas.

Uso:
  python codigo/e10_relatorio_final.py                      # grava relatorio/fonte/E10_equipe03_final.html
  node codigo/e10_html_para_pdf.mjs                         # converte em relatorio/E10_equipe03_final.pdf

Todos os números do texto são calculados aqui a partir de dados/tratados/ (mesma lógica de
e07_figuras.py, e08_chave_ibge.py e e09_frente3_barreiras.py). O script confere os valores-chave
publicados e interrompe a execução se algum divergir. As Figuras 1–5 são as geradas por e07_figuras.py.
Requer: pip install pandas matplotlib
"""
import html
import sys
from pathlib import Path

import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
import pandas as pd

RAIZ = Path(__file__).resolve().parents[1]
T = RAIZ / "dados" / "tratados"
FIG = RAIZ / "relatorio" / "figuras"
OUT = RAIZ / "relatorio" / "fonte"
OUT.mkdir(parents=True, exist_ok=True)
PORTAL = "https://thiagopapel-econ.github.io/projeto-tpae-II/"
REPO = "https://github.com/thiagopapel-econ/projeto-tpae-II"

prod = pd.read_csv(T / "exportacoes_municipio_produto_2021_2025.csv", dtype={"sh4": str})
pais = pd.read_csv(T / "exportacoes_municipio_pais_2026.csv")
cons = pd.read_csv(T / "exportacoes_municipio_consolidado.csv", dtype={"produto_principal_sh4": str})
ibge = pd.read_csv(T / "municipios_pb_ibge.csv", dtype={"codigo_ibge": str})
bar = pd.read_csv(T / "barreiras_codificadas.csv", encoding="utf-8-sig")
fq = pd.read_csv(T / "frequencia_barreiras.csv", encoding="utf-8-sig")
fo = pd.read_csv(T / "fontes_pesquisa.csv", encoding="utf-8-sig")


def br(x, casas=1):
    return f"{x:,.{casas}f}".replace(",", "X").replace(".", ",").replace("X", ".")


def mi(x, casas=1):
    return br(x / 1e6, casas)


def lista(itens):
    itens = list(itens)
    return itens[0] if len(itens) == 1 else ", ".join(itens[:-1]) + " e " + itens[-1]


# ----------------------------------------------------------------------------- indicadores Comex Stat
TOT = prod.valor_fob_usd.sum()
T26 = pais.valor_fob_usd.sum()
mun = prod.groupby("municipio_nome").valor_fob_usd.sum().sort_values(ascending=False)
pm = 100 * mun / TOT
CR3M, HHIM = pm.head(3).sum(), (pm ** 2).sum()
OUTROS41 = pm.iloc[7:].sum()
pr = prod.groupby("sh4").valor_fob_usd.sum().sort_values(ascending=False)
pp = 100 * pr / TOT
CR3P, HHIP = pp.head(3).sum(), (pp ** 2).sum()
sc = prod[prod.sh4 != "2713"]
ppc = 100 * sc.groupby("sh4").valor_fob_usd.sum().sort_values(ascending=False) / sc.valor_fob_usd.sum()
HHIPSC = (ppc ** 2).sum()
anual = prod.assign(c=prod.sh4.eq("2713")).pivot_table(index="ano", columns="c", values="valor_fob_usd", aggfunc="sum")
anual.columns = ["demais", "coque"]
anual["total"] = anual.demais + anual.coque
VAR_SC = 100 * (anual.demais[2025] / anual.demais[2021] - 1)
VAR_TOT_22_25 = 100 * (anual.total[2025] / anual.total[2022] - 1)
calc = 100 * prod[prod.sh4 == "6402"].groupby("municipio_nome").valor_fob_usd.sum() / prod[prod.sh4 == "6402"].valor_fob_usd.sum()
c = cons[cons.fob_total_2021_2025.notna()]
reg = c[c.anos_com_registro_2021_2025 == 5]
inter = c[c.anos_com_registro_2021_2025 < 5]
PCT_INTER = 100 * inter.fob_total_2021_2025.sum() / c.fob_total_2021_2025.sum()
UM_DOIS = int((c.anos_com_registro_2021_2025 <= 2).sum())
UM_SH4 = int((c.n_produtos_sh4_2021_2025 == 1).sum())
MEDIA_MENOR_1MI = int(((c.fob_total_2021_2025 / c.anos_com_registro_2021_2025) < 1e6).sum())
INTER_SEM_26 = int(inter.fob_2026.isna().sum())
dest = pais.groupby("pais").valor_fob_usd.sum().sort_values(ascending=False)
pd_ = 100 * dest / T26
HHID, CR5D = (pd_ ** 2).sum(), pd_.head(5).sum()
SUL = ["Argentina", "Paraguai", "Colômbia", "Venezuela", "Uruguai", "Chile", "Equador", "Bolívia", "Peru", "Suriname"]
PCT_SUL = pd_[pd_.index.isin(SUL)].sum()
cg = cons.set_index("municipio_nome").loc["Campina Grande"]
N26 = int(cons.fob_2026.notna().sum())
UM_PAIS = int((cons.n_paises_2026 == 1).sum())
MED_PAISES = cons.n_paises_2026.median()
div = ibge[ibge.nome_diverge_comex]

# ----------------------------------------------------------------------------- Frente 3
fqi = fq.set_index("categoria")
NMEN, NFON, NDOC = int(fq.total_mencoes[0]), int(fq.total_fontes_com_registro[0]), int(fq.total_documentos_analisados[0])
NREG, NFORA = len(bar), int((bar.entra_na_frequencia == "Não").sum())
CNI = int(((bar.entra_na_frequencia == "Sim") & (bar.id_fonte == "CNI01")).sum())
SEM = fo[fo.registros_codificados == 0]
UMA_FONTE = fq[fq.fontes_distintas == 1].categoria.tolist()


def pct_cni(txt):
    return br(bar[(bar.id_fonte == "CNI01") & (bar.barreira_ou_etapa == txt)].percentual_citado.iloc[0])


# ----------------------------------------------------------------------------- conferência com os valores validados
r1 = lambda x: round(x, 1)
CONFERE = {
    "FOB 2021-2025": (TOT, 1_021_021_321), "FOB 2026": (T26, 88_177_849),
    "municípios": (len(mun), 48), "CR3 municipal": (r1(CR3M), 75.5), "HHI municipal": (round(HHIM), 2215),
    "CR3 produtos": (r1(CR3P), 76.9), "HHI produtos": (round(HHIP), 2114), "HHI sem coque": (round(HHIPSC), 2347),
    "var. sem coque": (r1(VAR_SC), 10.3), "intermitentes": (len(inter), 28), "% intermitentes": (r1(PCT_INTER), 3.7),
    "HHI destinos": (round(HHID), 743), "América do Sul": (r1(PCT_SUL), 17.6), "IBGE": (len(ibge), 223),
    "registros F3": (NREG, 22), "menções F3": (NMEN, 18), "Financeira": (fqi.participacao_pct["Financeira"], 22.2),
    "Regulatória": (fqi.participacao_pct["Regulatório-sanitária"], 11.1),
    "Capacitação fontes": (fqi.frequencia_fontes_pct["Capacitação"], 75.0), "CNI": (CNI, 13),
}
erros = [k for k, (a, b) in CONFERE.items() if a != b]
if erros:
    sys.exit(f"Valores divergentes dos validados: {erros}")

# ----------------------------------------------------------------------------- Figura 6
plt.rcParams.update({"font.family": "serif", "font.serif": ["Times New Roman", "Liberation Serif", "DejaVu Serif"],
                     "font.size": 10, "axes.spines.top": False, "axes.spines.right": False,
                     "axes.edgecolor": "#52514e", "xtick.color": "#52514e", "ytick.color": "#52514e",
                     "savefig.dpi": 300, "savefig.bbox": "tight"})
AZUL, CINZA, GRADE, INK = "#2a78d6", "#b4b2ab", "#e4e3df", "#0b0b0b"
o = fq.iloc[::-1]
fig, (a1, a2) = plt.subplots(1, 2, figsize=(16 / 2.54, 6.5 / 2.54), sharey=True)
for ax, col, lab, fmt, cores in [
    (a1, "participacao_pct", f"Participação nas menções (÷ {NMEN}, %)", lambda v, r: f"{br(v)}% ({r.mencoes_documentadas})",
     [AZUL if v == o.participacao_pct.max() else CINZA for v in o.participacao_pct]),
    (a2, "fontes_distintas", f"Fontes distintas que citam (de {NFON})", lambda v, r: f"{int(v)} ({br(r.frequencia_fontes_pct, 0)}%)",
     [AZUL if v == o.fontes_distintas.max() else CINZA for v in o.fontes_distintas])]:
    ax.barh(range(len(o)), o[col], color=cores, height=0.62, edgecolor="white")
    ax.set_yticks(range(len(o)), o.categoria)
    ax.tick_params(axis="y", length=0); ax.spines["left"].set_visible(False)
    ax.xaxis.grid(True, color=GRADE, linewidth=0.6); ax.set_axisbelow(True)
    ax.set_xlabel(lab); ax.set_xlim(0, o[col].max() * 1.45)
    for yi, (_, r) in enumerate(o.iterrows()):
        ax.text(r[col] + o[col].max() * 0.03, yi, fmt(r[col], r), va="center", fontsize=9, color=INK)
fig.tight_layout()
fig.savefig(FIG / "figura6_frequencia_barreiras.png"); plt.close(fig)

# ----------------------------------------------------------------------------- tabelas HTML
tab1 = [
    ("Município × SH4 × ano, 2021–2025", "Valor FOB (US$)", prod.valor_fob_usd, 0),
    ("Município × SH4 × ano, 2021–2025", "Peso líquido (kg)", prod.kg_liquido, 0),
    ("Município × SH4 × ano, 2021–2025", "Preço implícito (US$/kg)", prod.preco_medio_usd_kg, 2),
    ("Município × país, 2026 (parcial)", "Valor FOB (US$)", pais.valor_fob_usd, 0),
    ("Município × país, 2026 (parcial)", "Peso líquido (kg)", pais.kg_liquido, 0),
    ("Município, 2021–2025", "FOB acumulado (US$)", cons.fob_total_2021_2025, 0),
    ("Município, 2021–2025", "Nº de produtos SH4", cons.n_produtos_sh4_2021_2025, 1),
    ("Município, 2026 (parcial)", "Nº de países de destino", cons.n_paises_2026, 1),
]
linhas_t1 = ""
for g, v, s, k in tab1:
    s = s.dropna()
    fm = (lambda x: br(x, k)) if k else (lambda x: br(x, 0))
    mn = br(s.min(), k if k == 2 else 0)
    linhas_t1 += (f"<tr><td>{g}</td><td>{v}</td><td>{len(s)}</td><td>{fm(s.mean())}</td><td>{fm(s.median())}</td>"
                  f"<td>{mn}</td><td>{br(s.max(), k if k == 2 else 0)}</td></tr>")

linhas_t2 = "".join(
    f"<tr><td>{r.categoria}</td><td>{r.mencoes_documentadas}</td><td>{br(r.participacao_pct)}%</td>"
    f"<td>{r.fontes_distintas} ({r.fontes_que_citam})</td><td>{br(r.frequencia_fontes_pct)}%</td>"
    f"<td>{br(r.mencoes_por_documento, 3)}</td></tr>" for r in fq.itertuples())
linhas_t2 += (f"<tr class='total'><td>Total</td><td>{NMEN}</td><td>100,0%</td><td>{NFON}</td><td>–</td>"
              f"<td>{br(NMEN / NDOC, 3)}</td></tr>")

QUADRO = [
    ("Valor exportado anual", "FOB<sub>t</sub> = Σ FOB do município <i>m</i>, produto <i>p</i>, no ano <i>t</i>",
     "Escala da atividade exportadora; US$ correntes (nominais)", "Comex Stat, 2021–2025"),
    ("Participação do município (ou produto, ou destino)", "s<sub>i</sub> = 100 × FOB<sub>i</sub> ÷ FOB<sub>PB</sub>",
     "Peso de cada unidade no total estadual", "Comex Stat"),
    ("Razão de concentração CR3", "Soma das três maiores participações s<sub>i</sub>",
     "Quanto mais perto de 100%, mais concentrado", "Comex Stat"),
    ("Índice Hirschman-Herfindahl (HHI)", "HHI = Σ s<sub>i</sub>², de 0 a 10.000",
     "&lt; 1.500 baixa; 1.500–2.500 moderada; &gt; 2.500 alta concentração", "Comex Stat; faixas de U.S. DOJ e FTC (2010)"),
    ("Frequência de registro", "Nº de anos de 2021 a 2025 com FOB &gt; 0 no município",
     "5 = exportação regular; 1–4 = intermitente (margem extensiva)", "Comex Stat"),
    ("Diversificação", "Nº de SH4 distintos (2021–2025) e de países de destino (2026) por município",
     "Maior = pauta menos dependente de um produto ou mercado", "Comex Stat"),
    ("Preço médio implícito", "FOB ÷ kg líquido, se kg &gt; 0", "US$/kg; comparável apenas dentro do mesmo SH4", "Comex Stat"),
    ("Frequência de barreiras", f"Menções da categoria ÷ nº de documentos analisados ({NDOC}); complementada pela participação "
     f"nas menções (÷ {NMEN}) e pela frequência por fontes distintas (÷ {NFON})",
     "Barreiras mais documentadas → conteúdo prioritário do roteiro e das oficinas",
     "Sebrae, ApexBrasil, Portal Único Siscomex, CNI"),
]
linhas_q = "".join(f"<tr><td>{a}</td><td>{b}</td><td>{c_}</td><td>{d}</td></tr>" for a, b, c_, d in QUADRO)

REFS_FIXAS = [
    "BERNARD, A. B.; JENSEN, J. B. Exceptional exporter performance: cause, effect, or both? <i>Journal of International Economics</i>, v. 47, n. 1, p. 1-25, 1999.",
    "BRASIL. Ministério do Desenvolvimento, Indústria, Comércio e Serviços. <i>Comex Stat</i>: exportação por município. Brasília: MDIC, 2026. Disponível em: https://comexstat.mdic.gov.br. Acesso em: 22 out. 2026.",
    "CAVALCANTE, A. L.; FEITOSA, D. G.; SOUZA, A. C. L. M.; CARVALHO, E. B. S. <i>Da vulnerabilidade à desconcentração</i>: mudanças na pauta e destino das exportações dos estados nordestinos de 1996 a 2010. Fortaleza: IPECE, ago. 2012. (Texto para Discussão, n. 102). Disponível em: https://www.ipece.ce.gov.br/wp-content/uploads/sites/45/2014/02/TD_102.pdf. Acesso em: 22 nov. 2026.",
    "DE NEGRI, J. A.; ARAÚJO, B. C. P. O. (org.). <i>As empresas brasileiras e o comércio internacional</i>. Brasília: Ipea, 2006.",
    "HAUSMANN, R.; RODRIK, D. Economic development as self-discovery. <i>Journal of Development Economics</i>, v. 72, n. 2, p. 603-633, 2003.",
    "INSTITUTO BRASILEIRO DE GEOGRAFIA E ESTATÍSTICA (IBGE). <i>Códigos dos municípios</i>: Paraíba (Divisão Territorial Brasileira). Rio de Janeiro: IBGE, 2026.",
    "MELITZ, M. J. The impact of trade on intra-industry reallocations and aggregate industry productivity. <i>Econometrica</i>, v. 71, n. 6, p. 1695-1725, 2003.",
    "SANTOS, C. C. <i>Exportações paraibanas e o perfil das empresas exportadoras entre o período de 2000 a 2013</i>. 2015. Trabalho de Conclusão de Curso (Graduação em Ciências Econômicas) – Universidade Federal da Paraíba, João Pessoa, 2015. Disponível em: https://repositorio.ufpb.br/jspui/handle/123456789/1936. Acesso em: 22 nov. 2026.",
    "SERVIÇO BRASILEIRO DE APOIO ÀS MICRO E PEQUENAS EMPRESAS (SEBRAE). <i>As micro e pequenas empresas na exportação brasileira</i>: Brasil 1998-2013. Brasília: Sebrae, 2014. 122 p.",
    "U.S. DEPARTMENT OF JUSTICE; FEDERAL TRADE COMMISSION. <i>Horizontal merger guidelines</i>. Washington, DC, 2010.",
]
AUT = {"Sebrae": "SERVIÇO BRASILEIRO DE APOIO ÀS MICRO E PEQUENAS EMPRESAS (SEBRAE)",
       "ApexBrasil": "AGÊNCIA BRASILEIRA DE PROMOÇÃO DE EXPORTAÇÕES E INVESTIMENTOS (APEXBRASIL)",
       "CNI": "CONFEDERAÇÃO NACIONAL DA INDÚSTRIA (CNI)",
       "Siscomex": "BRASIL. Portal Único Siscomex",
       "Siscomex / Receita Federal": "BRASIL. Receita Federal"}


def ano(d):
    d = str(d)
    return "[s.d.]" if d.startswith("s.d") else d[-4:]


REFS_F3 = [f"{AUT[r.instituicao]}. <i>{html.escape(r.titulo)}</i>. {ano(r.data_ano)}. Disponível em: {html.escape(r.url)}. Acesso em: 9 dez. 2026."
           for r in fo.itertuples()]
REFS = sorted(REFS_FIXAS + REFS_F3, key=lambda s: s.replace("<i>", "").upper())
refs_html = "".join(f"<p class='ref'>{r}</p>" for r in REFS)

g = cons.set_index("municipio_nome")
fig_src = lambda n: f"../figuras/{n}"

# ----------------------------------------------------------------------------- resumo (≤ 200 palavras)
RESUMO = (
    "Esta pesquisa responde: como se distribui a atividade exportadora da Paraíba entre municípios, produtos e destinos "
    "de 2021 a 2026, e quais etapas e barreiras à exportação por pequenas e médias empresas são documentadas em fontes "
    f"oficiais e institucionais? Os dados vêm do Comex Stat/MDIC (2021–2025 por município e produto; 2026, parcial, por "
    f"município e destino) e de {NDOC} documentos do Sebrae, da ApexBrasil, do Siscomex e da CNI. O método combina análise "
    "descritiva reprodutível em Python — razão de concentração (CR3), índice Hirschman-Herfindahl (HHI) e frequência de "
    "registro — e sistematização documental das barreiras em seis categorias. A Paraíba exportou "
    f"US$ {br(TOT / 1e9, 2)} bilhão FOB entre 2021 e 2025; três municípios concentram {br(CR3M)}% do valor e três produtos, "
    f"{br(CR3P)}%. Sem o coque de petróleo, o núcleo produtivo local cresceu {br(VAR_SC)}% no período. Os {len(inter)} "
    f"municípios exportadores intermitentes somam {br(PCT_INTER)}% do valor. Nas fontes, a barreira "
    f"financeira é a mais mencionada ({br(fqi.participacao_pct['Financeira'])}% das menções) e a capacitação, a mais "
    f"disseminada ({br(fqi.frequencia_fontes_pct['Capacitação'], 0)}% das fontes). Recomenda-se ao CORECON-PB focalizar "
    "municípios e produtos da margem, combinar ações de entrada e de manutenção no mercado externo, estruturar "
    "oficinas que cubram as seis categorias de barreira e usar o portal do projeto como canal de orientação."
)
N_PALAVRAS_RESUMO = len(RESUMO.split())
if N_PALAVRAS_RESUMO > 200:
    sys.exit(f"Resumo com {N_PALAVRAS_RESUMO} palavras (limite: 200)")
PALAVRAS_CHAVE = "Exportações; Paraíba; concentração; pequenas e médias empresas; barreiras à exportação."

# ----------------------------------------------------------------------------- Apêndice B: fichas dos indicadores
CAMPOS = ["Nome", "Notação", "Fórmula", "Unidade de medida", "Fonte e cobertura", "Interpretação econômica", "Limitações e ressalvas"]
FICHAS = [
    ("Valor exportado anual", "FOB<sub>m,t</sub>", "FOB<sub>m,t</sub> = Σ<sub>p</sub> FOB<sub>m,p,t</sub>, soma do valor FOB do município <i>m</i> em todos os produtos <i>p</i> no ano <i>t</i>",
     "US$ FOB correntes (nominais)", f"Comex Stat/MDIC, exportação por município; 2021–2025 (anos completos) e 2026 (parcial, extração em 22/10/2026); {len(mun)} municípios",
     "Escala da atividade exportadora do município, do produto ou do estado; base de todos os demais indicadores",
     "Valores nominais, sem deflator nem ajuste cambial; atribuídos ao domicílio fiscal do exportador, não ao local de produção; 2026 não é comparável aos anos completos"),
    ("Participação no total", "s<sub>i</sub>", "s<sub>i</sub> = 100 × FOB<sub>i</sub> ÷ FOB<sub>PB</sub>, em que <i>i</i> é um município, produto SH4 ou país de destino",
     "% do valor FOB estadual", "Comex Stat/MDIC; municípios e produtos em 2021–2025 (acumulado); destinos em 2026 (parcial)",
     "Peso relativo de cada unidade; insumo do CR3 e do HHI",
     "Alta participação não equivale a muitas empresas; a base não informa o número de exportadores por unidade"),
    ("Razão de concentração", "CR3 (CR5 para destinos)", "CR<sub>k</sub> = soma das <i>k</i> maiores participações s<sub>i</sub>",
     "% (0 a 100)", f"Comex Stat/MDIC; CR3 municipal e por produto em 2021–2025; CR5 de destinos em 2026",
     f"Quanto mais perto de 100%, mais o valor depende de poucas unidades. Resultado: CR3 municipal {br(CR3M)}%, por produto {br(CR3P)}%",
     "Ignora a distribuição fora das k maiores unidades; calculado sobre as participações exatas, não sobre as arredondadas"),
    ("Índice Hirschman-Herfindahl", "HHI", "HHI = Σ s<sub>i</sub>², com s<sub>i</sub> em pontos percentuais",
     "Pontos, de 0 a 10.000", "Comex Stat/MDIC; municípios e produtos (com e sem coque) em 2021–2025; destinos em 2026",
     f"&lt; 1.500 baixa, 1.500–2.500 moderada, &gt; 2.500 alta concentração (U.S. DOJ; FTC, 2010). Resultado: municipal {br(HHIM, 0)}, produtos {br(HHIP, 0)}, destinos {br(HHID, 0)}",
     "Faixas importadas da análise antitruste, usadas como referência descritiva; sensível ao nível de agregação (SH4)"),
    ("Frequência de registro", "A<sub>m</sub>", "A<sub>m</sub> = número de anos de 2021 a 2025 com FOB<sub>m,t</sub> &gt; 0",
     "Anos (0 a 5)", f"Comex Stat/MDIC; 2021–2025; {len(c)} municípios exportadores",
     f"5 = exportação regular; 1 a 4 = intermitente (margem extensiva frágil). Proxy indireta de firmas de menor porte. Resultado: {len(inter)} intermitentes, {br(PCT_INTER)}% do valor",
     "Não identifica porte nem número de empresas; um município intermitente pode refletir uma única operação"),
    ("Diversificação", "N<sub>SH4</sub>, N<sub>países</sub>", "Número de posições SH4 distintas exportadas pelo município (2021–2025) e número de países de destino (2026)",
     "Contagem", "Comex Stat/MDIC; produtos em 2021–2025; destinos em 2026 (parcial)",
     f"Maior número indica pauta menos dependente de um produto ou mercado. Resultado: {UM_SH4} municípios com um único SH4; mediana de {br(MED_PAISES, 0)} destinos",
     "Conta presença, não peso: um produto marginal pesa o mesmo que o principal; as bases não ligam produto a destino"),
    ("Preço médio implícito", "P<sub>m,p,t</sub>", "P = FOB ÷ kg líquido, somente quando kg &gt; 0",
     "US$/kg", "Comex Stat/MDIC; 2021–2025 (produto) e 2026 (destino)",
     "Valor por unidade de peso; indica a faixa de valor agregado dentro de um mesmo produto",
     "Comparável apenas dentro do mesmo SH4; indefinido quando o peso é zero; valores extremos mantidos e lidos com cautela"),
    ("Frequência de barreiras", "F<sub>c</sub>", f"F<sub>c</sub> = menções da categoria <i>c</i> ÷ {NDOC} documentos analisados; complementada pela participação (menções ÷ {NMEN}) e pela frequência por fontes distintas (fontes que citam ÷ {NFON})",
     "Menções por documento; %", f"{NDOC} documentos do Sebrae, da ApexBrasil, do Portal Único Siscomex/Receita Federal e da CNI; {NMEN} registros na contagem",
     f"Categorias mais documentadas orientam o conteúdo do roteiro e das oficinas. Resultado: financeira {br(fqi.participacao_pct['Financeira'])}% das menções; capacitação em {br(fqi.frequencia_fontes_pct['Capacitação'], 0)}% das fontes",
     f"Frequência documental, não incidência entre PMEs paraibanas; {CNI} dos {NMEN} registros vêm da CNI (2025); bases percentuais da CNI diferem entre perguntas"),
]
fichas_html = "".join(
    f"<div class='bloco ficha'><p class='legenda'>Ficha B.{i} – {f[0]}</p><table class='ficha'><tbody>"
    + "".join(f"<tr><th>{k}</th><td>{v}</td></tr>" for k, v in zip(CAMPOS, f)) + "</tbody></table></div>"
    for i, f in enumerate(FICHAS, 1))

# ----------------------------------------------------------------------------- Apêndice C: tabela de alterações
ALTERACOES = [
    ("Recorte temporal", "Série a partir de 2015 (E03)", "2021–2025 completos e 2026 parcial", "Foco no período pós-pandemia e compatibilidade com a capacidade de tratamento da equipe", "Seção 3.1"),
    ("Trilha de dados", "Entrevistas com empresários previstas no plano (E03)", "Trilha exclusivamente secundária (registros administrativos e documentos)", "Prazo e viabilidade de campo", "Seção 3.1"),
    ("Cruzamento RAIS/CNPJ", "Universo de PMEs e razão de presença exportadora via RAIS e Cadastro CNPJ (E03, E07)", "Suprimido; intermitência municipal adotada como indicador indireto de firmas de menor porte", "Indisponibilidade temporária dos arquivos públicos da Receita Federal e prazo operacional", "Seções 3.4 e 5.4"),
    ("Chave municipal", "Chave textual (nome sem acento + UF) (E05)", f"Compatibilizada aos {len(ibge)} municípios com código IBGE de 7 dígitos; grafias divergentes corrigidas ({lista(f'{r.municipio_nome_comex} → {r.municipio_nome_ibge}' for r in div.itertuples())})", "Permitir cruzamentos futuros com bases oficiais (13 testes)", "Seção 3.2"),
    ("CR3 por produto", "76,8% (E07)", f"{br(CR3P)}% (participações exatas: {br(CR3P, 2)}%)", "O valor preliminar somava parcelas já arredondadas", "Seção 5.2"),
    ("Frequência de barreiras: medidas", "Apenas menções ÷ documentos", f"Acrescidas a participação (÷ {NMEN}) e a frequência por fontes distintas (÷ {NFON})", f"Corrigir o peso da CNI ({CNI} dos {NMEN} registros)", "Seções 3.3 e 5.6"),
    ("Frequência de barreiras: base", f"{NREG} registros codificados, sem filtro", f"{NMEN} registros na contagem; {NFORA} etapas operacionais do Siscomex excluídas", "Etapas de manual descrevem obrigações da operação, não dificuldades relatadas (15 testes)", "Seções 3.3 e 5.6"),
    ("Objetivos e expectativas", "Três objetivos e três expectativas (X1–X3)", "Dois objetivos e duas expectativas (X1 e X2)", "Consequência da supressão do cruzamento RAIS/CNPJ", "Seções 1 e 2.3"),
    ("Estrutura do relatório", "Versão preliminar (E07)", "Resumo, Seção 5.6 (barreiras), 5.7 (roteiro e portal), Considerações finais e Apêndices B–D", "Requisitos da Entrega 8", "Todo o documento"),
]
alteracoes_html = "".join(f"<tr><td>{i}</td>" + "".join(f"<td>{x}</td>" for x in a) + "</tr>" for i, a in enumerate(ALTERACOES, 1))

# ----------------------------------------------------------------------------- documento
DOC = f"""<!doctype html>
<html lang="pt-BR"><head><meta charset="utf-8">
<title>Onde e o que a Paraíba exporta? — Relatório final (Equipe 03)</title>
<style>
@page {{ size: A4; margin: 3cm 2cm 2cm 3cm; @top-right {{ content: counter(page); font: 10pt 'Liberation Serif', 'Times New Roman', serif; }} }}
@page :first {{ @top-right {{ content: none; }} }}
body {{ font-family: 'Liberation Serif', 'Times New Roman', serif; font-size: 12pt; line-height: 1.5; color: #000; }}
p {{ text-align: justify; text-indent: 1.25cm; margin: 0 0 6pt; orphans: 3; widows: 3; hyphens: auto; }}
h1 {{ font-size: 12pt; font-weight: bold; text-transform: uppercase; margin: 18pt 0 8pt; break-after: avoid; }}
h2 {{ font-size: 12pt; font-weight: bold; margin: 14pt 0 6pt; break-after: avoid; }}
.capa {{ height: 24.5cm; display: flex; flex-direction: column; justify-content: space-between; text-align: center; break-after: page; }}
.capa p {{ text-indent: 0; text-align: center; margin: 0; hyphens: manual; }}
.nw {{ white-space: nowrap; }}
h1, h2, .legenda, td, th {{ hyphens: manual; }}
.capa .titulo {{ font-weight: bold; font-size: 13pt; line-height: 1.4; }}
.legenda {{ text-indent: 0; text-align: center; font-weight: bold; font-size: 11pt; margin: 10pt 0 4pt; break-after: avoid; }}
.fonte {{ text-indent: 0; font-size: 10pt; line-height: 1.2; margin: 3pt 0 12pt; text-align: left; }}
figure, .bloco {{ margin: 0; break-inside: avoid; page-break-inside: avoid; }}
.legenda + table, .legenda + img {{ break-before: avoid; }}
figure img {{ display: block; width: 15.5cm; margin: 0 auto; }}
table {{ border-collapse: collapse; width: 100%; font-size: 10pt; line-height: 1.2; break-inside: avoid; }}
th, td {{ padding: 3pt 4pt; vertical-align: top; text-align: left; }}
thead th {{ border-top: 1.2pt solid #000; border-bottom: 0.6pt solid #000; }}
tbody tr:last-child td {{ border-bottom: 1.2pt solid #000; }}
table.num td:nth-child(n+3) {{ text-align: right; white-space: nowrap; }}
table.t2 td:nth-child(n+2) {{ text-align: right; }} table.t2 td:nth-child(4) {{ text-align: left; }}
tr.total td {{ font-weight: bold; border-top: 0.6pt solid #000; }}
.pergunta {{ font-weight: bold; }}
ul.rec {{ list-style: none; margin: 0 0 6pt 1.25cm; padding-left: 0; text-align: justify; }}
ul.rec li {{ position: relative; padding-left: 0.5cm; margin-bottom: 4pt; }}
ul.rec li::before {{ content: '•'; position: absolute; left: 0; }}
.ref {{ text-indent: 0; text-align: left; line-height: 1.15; margin-bottom: 10pt; overflow-wrap: anywhere; }}
.quebra {{ break-before: page; }}
.resumo {{ break-after: page; }}
.centro {{ text-align: center; }}
p.sem-recuo {{ text-indent: 0; }}
table.ficha th {{ width: 27%; font-weight: bold; border-bottom: 0.4pt solid #bbb; }}
table.ficha td {{ border-bottom: 0.4pt solid #bbb; }}
table.ficha tr:first-child th, table.ficha tr:first-child td {{ border-top: 1.2pt solid #000; }}
table.ficha tr:last-child th, table.ficha tr:last-child td {{ border-bottom: 1.2pt solid #000; }}
.ficha {{ margin-bottom: 8pt; }}
table.alt {{ font-size: 9pt; }}
table.alt td:first-child {{ width: 3%; }}
.nota {{ font-size: 10pt; line-height: 1.2; text-indent: 0; }}
a {{ color: #000; text-decoration: none; }}
</style></head><body>

<section class="capa">
  <div><p><b>UNIVERSIDADE FEDERAL DA PARAÍBA</b></p><p>Curso de Ciências Econômicas</p></div>
  <div><p class="titulo">Onde e o que a Paraíba exporta? Concentração municipal, setorial e de destinos das exportações paraibanas
  (2021–2026) como base para o apoio do CORECON-PB a pequenas e médias empresas</p>
  <p style="margin-top:14pt">Relatório final</p></div>
  <div><p>Thiago Fernandes Ferreira de Oliveira (matrícula: 20260020405)</p><p>Matheus Lima Fonseca (matrícula: 20260020601)</p>
  <p>Matheus Guilherme da Silva Lima (matrícula: 20260092398)</p></div>
  <div><p>Equipe 03 — Projeto aplicado de extensão demandado pelo CORECON-PB</p>
  <p>Eixo do CORECON-PB: Eixo central 7 (Empreendedorismo e novas oportunidades de atuação de pequenos/médios negócios na Paraíba) e eixos complementares 6 e 8</p>
  <p>Técnicas de Pesquisa e Análise Econômica II (PSAE00320)</p><p>Turma 01 – Período 2026.2</p><p>Prof. Alessio Tony Cavalcanti de Almeida</p></div>
  <div><p>João Pessoa, dezembro de 2026</p></div>
</section>

<section class="resumo">
<h1 class="centro">Resumo</h1>
<p class="sem-recuo">{RESUMO}</p>
<p class="sem-recuo" style="margin-top:12pt"><b>Palavras-chave:</b> {PALAVRAS_CHAVE}</p>
</section>

<h1>1 Introdução</h1>
<p>A Paraíba ocupa posição marginal no comércio exterior brasileiro, embora não desprezível para sua própria economia. Segundo os
registros municipais do Comex Stat, o estado exportou US$ {br(TOT / 1e9, 2)} bilhão FOB entre 2021 e 2025. O valor anual oscilou entre
US$ {mi(anual.total.min())} milhões ({anual.total.idxmin()}) e US$ {mi(anual.total.max())} milhões ({anual.total.idxmax()}). Essa receita
se apoia em uma base estreita: poucos municípios, com destaque para Cabedelo, Campina Grande e Santa Rita, e poucos produtos, sobretudo
derivados de petróleo, calçados de borracha ou plástico e açúcar. Os dados públicos permitem ver <i>onde</i> e <i>o que</i> se exporta,
mas não dizem <i>quem</i> exporta por porte de empresa.</p>
<p>O Conselho Regional de Economia da Paraíba (CORECON-PB) incluiu o apoio a pequenos e médios negócios entre suas frentes de atuação.
O conselho precisa decidir em quais municípios e setores concentrar ações de capacitação e orientação para a exportação, e que conteúdo
essas ações devem ter: etapas, obstáculos e instrumentos de apoio. A decisão está sujeita a uma restrição clara. Como entidade de
fiscalização profissional sem orçamento finalístico de fomento, o conselho dispõe de recursos humanos e financeiros limitados. Cada
oficina realizada em um polo ou setor é uma oficina que deixa de ocorrer em outro, e o custo de oportunidade de uma priorização mal
informada é alto.</p>
<p>Esse problema não se resolve sozinho, por três razões. A primeira é uma falha de informação. O conhecimento sobre quais produtos o
estado consegue vender, para quais destinos e por meio de quais procedimentos é disperso e caro de reunir. Uma PME isolada não tem escala
para produzi-lo, e quem o produz não consegue impedir que concorrentes o aproveitem; por isso ele tende a ser subofertado. A segunda é
uma falha de coordenação. Os instrumentos existentes (Sebrae, ApexBrasil, Portal Único Siscomex, linhas de financiamento) estão
fragmentados entre instituições, e nenhuma delas tem por atribuição traduzi-los para a realidade do pequeno empresário paraibano. A
terceira é uma limitação de capacidade. Sem um diagnóstico sistematizado da atividade exportadora estadual, nem o conselho nem as
instituições parceiras conseguem focalizar suas ações. O resultado é a pulverização de esforços ou a sua concentração nos agentes que já
exportam.</p>
<p>Diante disso, a pesquisa responde à seguinte pergunta: <span class="pergunta">como se distribui a atividade exportadora da Paraíba
entre municípios, produtos e destinos no período de 2021 a 2026, e quais etapas e barreiras à exportação por pequenas e médias empresas
são documentadas nas fontes oficiais e institucionais?</span></p>
<p>O objetivo geral é descrever, com dados públicos e fontes documentais, a atividade exportadora da Paraíba e as condições de acesso das
PMEs ao mercado externo, para subsidiar o CORECON-PB na escolha de prioridades e na elaboração de um roteiro de preparação para
empresários. Os objetivos específicos são: (i) caracterizar as exportações paraibanas por valor, produto, destino e município, medindo seu
grau de concentração e a regularidade da presença exportadora; e (ii) sistematizar as etapas do processo exportador e classificar as
barreiras e facilidades documentadas em categorias. A abordagem é descritiva e exploratória e não tem pretensão de inferência causal. O
objetivo de estimar o universo de PMEs a partir dos cadastros de CNPJ e da RAIS, previsto no plano de pesquisa, foi retirado do escopo
desta entrega, pelas razões expostas na Seção 3.4.</p>
<p>O texto está organizado em seis seções. Após esta introdução, a Seção 2 apresenta a lente econômica e os estudos que orientam a
análise. A Seção 3 descreve a metodologia, o quadro de indicadores e o ajuste de escopo, e a Seção 4 apresenta as bases de dados e seu
tratamento. A Seção 5 traz os resultados — a caracterização das exportações e a sistematização documental das barreiras —, e a Seção 6
reúne as considerações finais e as recomendações ao CORECON-PB.</p>

<h1>2 Fundamentação teórica</h1>
<h2>2.1 A decisão de exportar como escolha sob custo fixo de entrada</h2>
<p>A lente adotada parte de quem escolhe: o empresário que decide se dedica parte de sua capacidade ao mercado externo. Nos modelos de
comércio com firmas heterogêneas (MELITZ, 2003), vender no exterior exige arcar com um custo fixo de entrada que não depende do volume
vendido. Esse custo inclui a habilitação no Siscomex, a adequação a normas técnicas e sanitárias do destino, a busca de compradores, a
contratação de despachante e logística e o aprendizado do câmbio. A firma só exporta quando o lucro esperado no exterior supera esse
custo. Como o custo é fixo, ele pesa proporcionalmente mais sobre empresas menores e menos produtivas. O resultado é a autosseleção:
apenas as firmas de maior escala ou produtividade cruzam o limiar, padrão documentado empiricamente por Bernard e Jensen (1999).</p>
<p>O custo de oportunidade do empresário é o tempo gerencial e o capital de giro que deixam de ir para o mercado doméstico, onde a PME já
conhece clientes, regras e riscos. Quem está na margem dessa escolha, portanto, não são as grandes exportadoras já estabelecidas. São as
PMEs de setores comercializáveis que produzem bens com demanda externa, mas ficam logo abaixo do limiar de entrada. Para essas firmas,
uma redução modesta do custo fixo pode alterar a decisão, sobretudo da parcela informacional desse custo: saber quais etapas cumprir,
quais documentos reunir e quais apoios existem.</p>
<p>Hausmann e Rodrik (2003) acrescentam que descobrir quais produtos um território consegue exportar com lucro gera conhecimento que
transborda para outras firmas. Como o pioneiro arca com o custo e os seguidores aproveitam o resultado, esse conhecimento é subofertado
pelo mercado. Esse argumento justifica a atuação de uma entidade como o CORECON-PB: o incentivo capaz de deslocar a escolha do empresário
na margem é a redução do custo de informação e de coordenação, e não um subsídio direto. Nessa leitura, um roteiro sistematizado e ações
de capacitação focalizadas funcionam como bem semipúblico. A mesma lente explica por que os dados devem mostrar alta concentração: se
poucas firmas superam o custo fixo, e se o Comex Stat atribui o valor ao município de domicílio fiscal do exportador, a geografia das
exportações tende a refletir a localização dessas poucas firmas e dos portos, mais do que a distribuição da produção.</p>
<h2>2.2 Evidências empíricas no Brasil e no Nordeste</h2>
<p>Cinco estudos orientam a escolha dos indicadores. Com microdados de firmas industriais brasileiras, os trabalhos reunidos por De Negri
e Araújo (2006) mostram que as exportadoras são, em média, maiores e mais produtivas que as não exportadoras e pagam salários mais altos,
resultado coerente com a hipótese de autosseleção. A série do Sebrae (2014) sobre as micro e pequenas empresas na exportação brasileira
mostra, entre 1998 e 2013, uma assimetria persistente: essas empresas são parcela expressiva do número de exportadoras do país, mas
respondem por fração muito pequena do valor exportado. O padrão fundamenta a separação, nos indicadores, entre margem extensiva (quantos
exportam e com que regularidade) e margem intensiva (quanto exportam).</p>
<p>No Nordeste, Cavalcante <i>et al.</i> (2012) aplicaram o índice Hirschman-Herfindahl (IHH) às exportações dos nove estados entre 1996 e
2010. Encontraram tendência de desconcentração da pauta por produto e por destino na maioria dos estados, mas os cinco principais produtos
de cada estado ainda apresentavam concentração moderada a alta por destino. O estudo é a referência metodológica direta para o HHI usado
aqui. Para a Paraíba, Santos (2015), em TCC depositado no repositório da UFPB, aplicou questionários a 30 empresas exportadoras e descreve
as exportações paraibanas de 2000 a 2013 como concentradas em poucos municípios e poucas empresas, com destaque para os setores têxtil,
sucroalcooleiro, calçadista, sisaleiro e mineral. Por fim, a pesquisa da Confederação Nacional da Indústria com empresas exportadoras
(CNI, 2025) avaliou dezenas de tipos de entraves. Os mais citados estão ligados a logística e infraestrutura e a juros elevados, seguidos
da burocracia aduaneira. Esses achados fundamentam as categorias de barreiras usadas na sistematização documental: burocrático-documental,
logística, financeira, informacional, regulatório-sanitária e de capacitação.</p>
<h2>2.3 Expectativas para os indicadores</h2>
<p>A partir da lente e dos estudos, duas expectativas orientam a leitura dos resultados, nenhuma com caráter causal. A primeira (X1,
concentração) é que poucos municípios e poucos produtos respondam pela maior parte do valor exportado, com HHI acima de 1.500 pontos, e
que o número de municípios exportadores seja pequeno diante dos 223 municípios do estado. A segunda (X2, margem extensiva frágil) é que
existam municípios que exportam de forma intermitente, com um único produto e valores baixos. Esse perfil é compatível com empresas
próximas ao limiar de entrada, embora a base não identifique o porte.</p>

<h1>3 Metodologia</h1>
<h2>3.1 Delineamento e unidades de análise</h2>
<p>Trata-se de uma pesquisa aplicada, descritiva e de focalização, de natureza quantitativa e com um componente documental. Ela é
quantitativa na caracterização das exportações e documental na sistematização das etapas e barreiras do processo exportador. A trilha de
dados é exclusivamente secundária: as entrevistas previstas no plano inicial foram retiradas do escopo, e a pesquisa se apoia em
registros administrativos públicos e em documentos institucionais.</p>
<p>A unidade de análise varia conforme a tabela, e a distinção é deliberada. Na tabela de produtos, cada observação é um par município ×
posição SH4 em um ano de 2021 a 2025 com registro de exportação. Na tabela de destinos, cada observação é um par município × país de
destino em 2026. Na tabela consolidada, cada observação é um município paraibano que registrou exportação em algum ano do período; na
tabela municipal do IBGE, cada observação é um dos 223 municípios do estado, exportador ou não. Na sistematização documental, a unidade
de registro é uma barreira, necessidade de preparação ou etapa operacional descrita em uma fonte. As duas bases do Comex Stat não são
cruzadas diretamente porque têm granularidades diferentes (produto e país); o cruzamento direto criaria combinações produto × país
inexistentes e multiplicaria os valores. O recorte territorial é a Paraíba, com desagregação municipal. O recorte temporal vai de 2021 a
2025, anos completos, e inclui 2026 como período parcial, pois a extração ocorreu em 22/10/2026. O plano previa a série a partir de 2015;
o recorte foi reduzido para 2021–2025 para concentrar a análise no período pós-pandemia, mais próximo das condições que as PMEs enfrentam
hoje, e para manter as extrações compatíveis com a capacidade de tratamento da equipe.</p>
<h2>3.2 Tratamento reprodutível dos dados</h2>
<p>O tratamento foi feito integralmente em código (Python 3, biblioteca pandas), sem edição manual das planilhas, e está registrado no
notebook <i>E05_tratamento_dados.ipynb</i>. As etapas foram: (i) leitura de todas as colunas como texto, para evitar conversões
silenciosas, como a perda do zero à esquerda em códigos SH4 como "0807"; (ii) separação do nome do município e da UF e criação de uma
chave municipal padronizada (nome sem acento, em minúsculas, mais UF); (iii) conversão do formato largo (anos em colunas) para o formato
longo, omitindo as células sem registro (valor e peso iguais a zero), que no Comex Stat indicam ausência de operação e não exportação
nula; (iv) cálculo de preços implícitos e participações; e (v) agregação de cada base ao nível do município antes da junção, com
verificação de chave única. Os arquivos originais foram preservados com verificação de integridade (hash SHA-256), e 57 testes
automatizados conferiram contagens, totais, chaves e consistência, todos aprovados. Os indicadores da Seção 5 são calculados por scripts
que leem apenas as tabelas tratadas (<i>e07_figuras.py</i>, <i>e09_frente3_barreiras.py</i> e <i>e10_relatorio_final.py</i>, que
gera este relatório e confere seus números com os valores validados).</p>
<p>A chave municipal foi compatibilizada à malha oficial dos {len(ibge)} municípios paraibanos do IBGE pelo script
<i>e08_chave_ibge.py</i>, que gera a tabela <i>dados/<wbr>tratados/<wbr>municipios_pb_ibge.csv</i> com o código de sete dígitos de cada município
e sua presença exportadora. Treze testes conferem a unicidade e o dígito verificador dos códigos, a ligação de todas as chaves das três
bases do Comex Stat ({len(mun)} de {len(mun)} municípios exportadores) e a preservação dos totais FOB. Dois municípios aparecem no Comex
Stat com grafia diferente da oficial e foram ligados pela chave: {lista(f"<i>{r.municipio_nome_comex}</i> ({r.municipio_nome_ibge}, código {r.codigo_ibge})" for r in div.itertuples())}.</p>
<h2>3.3 Sistematização documental das barreiras</h2>
<p>A sistematização documental analisou {NDOC} materiais institucionais: dois do Sebrae, dois da ApexBrasil, dois do Siscomex/Receita
Federal e dois da CNI. Cada registro recebeu um identificador único e uma das seis categorias do projeto, com trecho de evidência,
localização no documento e solução ou ferramenta associada. Para evitar transformar uma exigência legal em obstáculo empírico, os
registros foram classificados em quatro tipos de evidência: barreira relatada por empresas exportadoras; problema institucional
documentado; necessidade de preparação indicada pelo Sebrae ou pela ApexBrasil; e etapa ou exigência operacional descrita nos manuais do
Siscomex. Entram na frequência os três primeiros tipos ({NMEN} registros); ficam de fora apenas as {NFORA} etapas operacionais dos manuais,
que descrevem obrigações da operação e não dificuldades relatadas. Uma coluna de inclusão na base codificada torna essa filtragem
auditável, e 15 testes automatizados conferem a contagem.</p>
<p>Para cada categoria são calculadas três medidas: a frequência de barreiras definida no Quadro 1 (menções ÷ {NDOC} documentos
analisados); a participação no total de menções (÷ {NMEN}); e a frequência por fontes distintas (número de documentos que citam a
categoria ÷ {NFON} fontes com registro na contagem), que corrige o efeito de uma única fonte com muitos registros. Todas são frequências
de registros documentais desta amostra, não estimativas da incidência de barreiras entre as PMEs da Paraíba.</p>
<h2>3.4 Nota de ajuste de escopo</h2>
<p>O plano de pesquisa previa cruzar a presença exportadora municipal com os microdados da Relação Anual de Informações Sociais (RAIS) e
do Cadastro Aberto de CNPJ da Receita Federal, para estimar o universo de PMEs em setores comercializáveis, a razão de presença
exportadora e a associação com emprego e remuneração formais. Esse cruzamento direto foi suprimido desta entrega em razão da
indisponibilidade temporária de acesso aos arquivos públicos da Receita Federal e das restrições de prazo operacional da equipe. Em seu
lugar, a intermitência exportadora municipal — municípios com registros esporádicos e baixo valor FOB — é usada como indicador indireto
da atuação de firmas de menor porte, sempre com a ressalva de que a base não identifica porte nem número de empresas. A integração com
RAIS e CNPJ fica estruturada como agenda de continuidade para o CORECON-PB: a tabela dos {len(ibge)} municípios com código IBGE, já
produzida, é a chave necessária para esse cruzamento.</p>
<p>O Quadro 1 apresenta os indicadores efetivamente calculados na pesquisa.</p>
<div class="bloco"><p class="legenda">Quadro 1 – Indicadores da pesquisa</p>
<table><thead><tr><th style="width:22%">Indicador</th><th style="width:30%">Fórmula</th><th style="width:28%">Interpretação</th><th>Fonte</th></tr></thead>
<tbody>{linhas_q}</tbody></table>
<p class="fonte">Fonte: elaboração própria. As fichas completas de cada indicador estão no Apêndice B.</p></div>
<p>Quanto à ética e à LGPD, a pesquisa usa apenas dados públicos e agregados por município, produto e país, sem identificação de pessoas
físicas. O Comex Stat não divulga dados por empresa, e os documentos institucionais analisados são públicos. Eventual cruzamento futuro
com RAIS e CNPJ deverá usar apenas dados abertos e agregados (contagens por porte, setor e município), sem divulgar razão social, CPF de
sócios ou informação que permita identificar uma empresa ou um trabalhador.</p>

<h1>4 Dados</h1>
<p>Os dados quantitativos vêm do Comex Stat, sistema oficial de estatísticas de comércio exterior do Ministério do Desenvolvimento,
Indústria, Comércio e Serviços (MDIC), na consulta "Exportação por município". Foram extraídas duas planilhas em 22/10/2026: a base 1
(2021–2025, por município e posição SH4) e a base 2 (2026, por município e país de destino). Em ambas, as medidas são o valor FOB em
dólares correntes e o peso líquido em quilogramas, com filtro para a UF da Paraíba. As planilhas não trazem código IBGE do município nem
informação sobre a empresa exportadora; o código foi incorporado a partir da tabela oficial do IBGE (Seção 3.2).</p>
<p>Quanto à cobertura, a base inclui todo município paraibano em que alguma empresa exportadora tem domicílio fiscal; esse é o critério
do Comex Stat, que pode diferir do local onde o bem foi produzido. Isso explica, por exemplo, o peso de Cabedelo, município portuário.
Ficam fora da base os municípios sem nenhum registro, as empresas que vendem ao exterior por meio de <i>tradings</i> sediadas em outros
estados, as exportações de serviços e qualquer informação sobre porte, CNPJ ou número de empresas. Entre 2021 e 2025, {len(mun)} dos
{len(ibge)} municípios da Paraíba ({br(100 * len(mun) / len(ibge))}%) registraram exportação. Em 2026, até a data de extração, foram
{N26} ({br(100 * N26 / len(ibge))}%), todos também presentes na base 1.</p>
<p>O tratamento não descartou nenhum valor de exportação. A base 1 tinha 436 linhas município × produto em formato largo, ou seja, 2.180
células município × produto × ano. Dessas, 1.351 não tinham registro (FOB e peso iguais a zero) e foram omitidas na passagem ao formato
longo, o que resultou em {br(len(prod), 0)} observações; uma linha não tinha registro em nenhum ano (João Pessoa, SH4 4822). A base 2
manteve suas {len(pais)} observações. Não houve valores ausentes nem linhas duplicadas, e os totais após o tratamento são idênticos aos
originais: US$ {br(TOT, 0)} em 2021–2025 e US$ {br(T26, 0)} em 2026. Há {int(((prod.valor_fob_usd > 0) & (prod.kg_liquido == 0)).sum())}
observações da base 1 e {int(((pais.valor_fob_usd > 0) & (pais.kg_liquido == 0)).sum())} da base 2 com valor positivo e peso zero, nas
quais o preço por quilo fica indefinido e é deixado vazio. Os preços implícitos extremos foram mantidos e são lidos com cautela. O ano de
2026 é parcial e não é comparado diretamente com anos completos. A Tabela 1 resume as variáveis principais.</p>
<p>A base documental reúne {NREG} registros codificados a partir de {NDOC} documentos, dos quais {NMEN} entram na frequência de barreiras.
Três fontes ({lista(SEM.id_fonte)}: {lista(f"{r.instituicao}, <i>{html.escape(r.titulo)}</i>" for r in SEM.itertuples())}) não geraram
ocorrências codificadas; foram utilizadas como base para as soluções associadas a cada barreira e para o roteiro prático de exportação.</p>
<div class="bloco"><p class="legenda">Tabela 1 – Estatísticas descritivas das variáveis principais, Paraíba, 2021–2026</p>
<table class="num"><thead><tr><th>Tabela (grão)</th><th>Variável</th><th>n</th><th>Média</th><th>Mediana</th><th>Mínimo</th><th>Máximo</th></tr></thead>
<tbody>{linhas_t1}</tbody></table>
<p class="fonte">Fonte: elaboração própria com dados do Comex Stat/MDIC (extração em 22/10/2026), tratados na Entrega 5.
Nota: valores em US$ FOB correntes. O preço implícito exclui as observações com peso zero.</p></div>
<p>A distância entre média e mediana em todas as variáveis de valor já antecipa o resultado central: poucas observações muito grandes
convivem com muitas observações pequenas. A mediana do valor FOB por par município × produto × ano é de apenas US$
{br(prod.valor_fob_usd.median() / 1e3)} mil, contra média de US$ {mi(prod.valor_fob_usd.mean())} milhão.</p>

<h1>5 Resultados</h1>
<h2>5.1 Três municípios concentram três quartos do valor exportado</h2>
<p>As exportações paraibanas estão fortemente concentradas no território. Entre 2021 e 2025, Cabedelo ({br(pm['Cabedelo'])}%), Campina
Grande ({br(pm['Campina Grande'])}%) e Santa Rita ({br(pm['Santa Rita'])}%) responderam juntos por {br(CR3M)}% do valor FOB acumulado.
Os {len(mun) - 7} municípios exportadores fora dos sete maiores somaram {br(OUTROS41)}% (Figura 1). O HHI municipal do período é de
{br(HHIM, 0)} pontos, na faixa de concentração moderada, próximo do limiar de alta concentração (2.500). Para o CORECON-PB, isso significa
que um diagnóstico focado nos grandes polos descreveria a maior parte do valor, mas não o público de PMEs; os {len(mun) - 7} municípios
menores são onde está a margem da decisão. O limite é que a atribuição segue o domicílio fiscal do exportador: o peso de Cabedelo reflete
a função portuária e o registro de grandes empresas, não necessariamente a produção local.</p>
<figure><p class="legenda">Figura 1 – Três municípios concentram {br(CR3M)}% do valor exportado pela Paraíba (2021–2025)</p>
<img src="{fig_src('figura1_concentracao_municipios.png')}" alt="Figura 1">
<p class="fonte">Fonte: elaboração própria com dados do Comex Stat/MDIC (extração em 22/10/2026). Período: 2021–2025, valores FOB
acumulados em US$ correntes. n = {len(mun)} municípios; {br(len(prod), 0)} observações município × produto × ano.</p></figure>
<h2>5.2 Coque de petróleo, calçados e açúcar somam 77% da pauta</h2>
<p>A pauta também é concentrada por produto. Dos {len(pr)} produtos SH4 com registro entre 2021 e 2025, três respondem por
{br(CR3P)}% do valor<sup>1</sup>: coque de petróleo ({br(pp['2713'])}%), calçados de borracha ou plástico ({br(pp['6402'])}%) e açúcar
de cana ({br(pp['1701'])}%), como mostra a Figura 2. O HHI por produto é de {br(HHIP, 0)} pontos. Cada um desses produtos tem uma
geografia própria: o coque é registrado inteiramente em Cabedelo, Campina Grande concentra {br(calc['Campina Grande'])}% dos calçados e o
açúcar se divide entre Santa Rita e Mamanguape. Mesmo excluindo o coque, a concentração persiste e aumenta: o HHI por produto sobe para
{br(HHIPSC, 0)}, com calçados ({br(ppc['6402'])}%) e açúcar ({br(ppc['1701'])}%) na liderança. Para o CORECON-PB, a sobreposição
produto–município sugere tratar os polos calçadista (Campina Grande) e sucroalcooleiro (Mata Paraibana) como casos específicos, e buscar
a margem de PMEs nos produtos menores, como rochas ornamentais, frutas, álcool e cachaça. O dado não informa quantas empresas há por trás
de cada produto, de modo que alta participação não equivale a muitas empresas.</p>
<p class="nota"><sup>1</sup> Valor calculado sobre as participações exatas ({br(CR3P, 2)}%). A versão preliminar (E07) informava 76,8%,
que corresponde à soma das parcelas já arredondadas ({br(pp['2713'])} + {br(pp['6402'])} + {br(pp['1701'])}).</p>
<figure><p class="legenda">Figura 2 – Coque de petróleo, calçados e açúcar somam {br(CR3P)}% do valor exportado (2021–2025)</p>
<img src="{fig_src('figura2_concentracao_produtos.png')}" alt="Figura 2">
<p class="fonte">Fonte: elaboração própria com dados do Comex Stat/MDIC (extração em 22/10/2026). Período: 2021–2025, US$ FOB correntes.
n = {len(pr)} posições SH4 com registro; {br(len(prod), 0)} observações.</p></figure>
<h2>5.3 A oscilação do total vem do coque; o núcleo produtivo local é estável</h2>
<p>A queda das exportações paraibanas desde 2022 é, em grande parte, a trajetória de um único produto. O total passou de US$
{mi(anual.total[2022])} milhões em 2022 para US$ {mi(anual.total[2025])} milhões em 2025 ({br(VAR_TOT_22_25)}%, em valores nominais). No
mesmo intervalo, o coque de petróleo caiu de US$ {mi(anual.coque[2022])} milhões para US$ {mi(anual.coque[2025])} milhões. Sem ele — o que
o portal do projeto chama de núcleo produtivo local, recorte setorial que isola o registro portuário de Cabedelo —, as exportações
ficaram entre US$ {mi(anual.demais.min())} e US$ {mi(anual.demais.max())} milhões por ano e terminaram 2025 (US$
{mi(anual.demais[2025])} milhões) {br(VAR_SC)}% acima de 2021 (Figura 3). Para o CORECON-PB, o total estadual é um indicador enganoso da
atividade das empresas locais: o acompanhamento deve separar o coque, cuja dinâmica depende de poucas operações portuárias, do restante da
pauta. A comparação é nominal (sem deflator nem ajuste cambial) e não identifica o motivo da queda do coque.</p>
<figure><p class="legenda">Figura 3 – Sem o coque de petróleo, as exportações paraibanas ficam estáveis entre US$ {br(anual.demais.min() / 1e6, 0)} e {br(anual.demais.max() / 1e6, 0)} milhões por ano</p>
<img src="{fig_src('figura3_trajetoria_anual.png')}" alt="Figura 3">
<p class="fonte">Fonte: elaboração própria com dados do Comex Stat/MDIC (extração em 22/10/2026). Período: 2021–2025, US$ milhões FOB
correntes. n = {br(len(prod), 0)} observações município × produto × ano.</p></figure>
<h2>5.4 Mais da metade dos municípios exportadores aparece de forma intermitente</h2>
<p>A margem extensiva das exportações paraibanas é ampla em número, mas frágil em valor. Dos {len(c)} municípios com algum registro entre
2021 e 2025, apenas {len(reg)} exportaram em todos os cinco anos. Outros {len(inter)} ({br(100 * len(inter) / len(c), 0)}%) exportaram em
quatro anos ou menos, sendo {UM_DOIS} em apenas um ou dois anos, e somaram só {br(PCT_INTER)}% do valor do período (Figura 4).
{UM_SH4} municípios exportaram um único produto SH4, e {MEDIA_MENOR_1MI} tiveram média inferior a US$ 1 milhão por ano com registro. Esse
perfil é coerente com a expectativa X2 e com a lente do custo fixo de entrada. Há municípios que conseguem uma operação pontual, em geral
de rochas ornamentais, minerais, cachaça, frutas ou pedras preciosas, mas não a sustentam. Desses {len(inter)} municípios intermitentes,
{INTER_SEM_26} não têm registro em 2026 até a data de extração. Para o CORECON-PB, esse grupo é o candidato natural a ações de manutenção
no mercado externo, além das de primeira entrada. Na ausência do cruzamento com RAIS e CNPJ (Seção 3.4), a intermitência é o indicador
indireto disponível da atuação de firmas de menor porte; a base, porém, não informa o porte nem o número de empresas, e a intermitência
pode refletir uma única operação.</p>
<figure><p class="legenda">Figura 4 – {len(inter)} dos {len(c)} municípios exportadores exportam de forma intermitente e somam apenas {br(PCT_INTER)}% do valor (2021–2025)</p>
<img src="{fig_src('figura4_margem_extensiva.png')}" alt="Figura 4">
<p class="fonte">Fonte: elaboração própria com dados do Comex Stat/MDIC (extração em 22/10/2026). Período: 2021–2025. n = {len(c)}
municípios. Nota: "anos com registro" conta os anos com valor FOB positivo.</p></figure>
<h2>5.5 Os destinos são mais diversificados do que produtos e municípios</h2>
<p>Ao contrário de produtos e municípios, os mercados de destino são relativamente diversificados. Em 2026, até 22/10, a Paraíba exportou
US$ {mi(T26)} milhões para {len(dest)} países. Os cinco principais destinos ({'; '.join(f"{k}, {br(v)}%" for k, v in pd_.head(5).items())})
somaram {br(CR5D)}%, e o HHI de destinos foi de {br(HHID, 0)} pontos, na faixa de baixa concentração (Figura 5). A diversificação,
contudo, vem quase toda de um município: Campina Grande respondeu por {br(cg.part_estado_fob_2026_pct)}% do valor de 2026 e vendeu para
{int(cg.n_paises_2026)} países. Já a mediana dos municípios exportadores foi de {br(MED_PAISES, 0)} destinos, e {UM_PAIS} dos {N26}
municípios exportaram para um único país. A América do Sul recebeu {br(PCT_SUL)}% do valor, o que indica mercados próximos já acessados
por empresas paraibanas, um dado útil para a escolha de destinos em ações de primeira exportação. O período é parcial, os meses cobertos
não são informados nas planilhas e a base não liga produto a destino; por isso, não é possível dizer qual produto vai para qual país nem
comparar 2026 com anos anteriores.</p>
<figure><p class="legenda">Figura 5 – Em 2026, nenhum destino passa de 17% do valor e o HHI de destinos é de apenas {br(HHID, 0)} pontos</p>
<img src="{fig_src('figura5_destinos_2026.png')}" alt="Figura 5">
<p class="fonte">Fonte: elaboração própria com dados do Comex Stat/MDIC (extração em 22/10/2026). Período: 2026, possivelmente parcial.
n = {len(pais)} observações município × país; {len(dest)} países; {N26} municípios.</p></figure>
<h2>5.6 Barreiras documentadas: financeira lidera, capacitação é a mais disseminada entre as fontes</h2>
<p>A sistematização documental resultou em {NREG} registros, dos quais {NMEN} entram na frequência de barreiras e {NFORA} correspondem a
etapas operacionais do Siscomex, usadas apenas para o roteiro. Na participação no total de menções, a categoria financeira lidera, com
{br(fqi.participacao_pct['Financeira'])}% ({fqi.mencoes_documentadas['Financeira']} de {NMEN} menções). Em seguida aparecem, empatadas com
{br(fqi.participacao_pct['Logística'])}% cada ({fqi.mencoes_documentadas['Logística']} menções), as categorias burocrático-documental,
logística, informacional e de capacitação; a regulatório-sanitária tem {br(fqi.participacao_pct['Regulatório-sanitária'])}%
({fqi.mencoes_documentadas['Regulatório-sanitária']} menções). A contagem por fontes distintas muda a leitura: capacitação é citada por
{fqi.fontes_distintas['Capacitação']} das {NFON} fontes com registro ({br(fqi.frequencia_fontes_pct['Capacitação'], 0)}%), enquanto
logística e regulatório-sanitária aparecem em uma única fonte (Tabela 2 e Figura 6). As diferenças entre categorias são de um ou dois
registros e não formam uma hierarquia robusta; o resultado mais consistente é que os entraves se distribuem pelas seis categorias, o que
recomenda um roteiro de preparação abrangente, e não focado em um único obstáculo.</p>
<div class="bloco"><p class="legenda">Tabela 2 – Frequência das barreiras documentadas por categoria</p>
<table class="t2"><thead><tr><th>Categoria</th><th>Menções</th><th>Participação (÷ {NMEN})</th><th>Fontes distintas</th>
<th>Frequência por fontes (÷ {NFON})</th><th>Menções por documento (÷ {NDOC})</th></tr></thead>
<tbody>{linhas_t2}</tbody></table>
<p class="fonte">Fonte: elaboração própria a partir de {NDOC} documentos do Sebrae, da ApexBrasil, do Portal Único Siscomex/Receita
Federal e da CNI. Nota: excluídas as {NFORA} etapas operacionais dos manuais do Siscomex (SIS02). A última coluna é o indicador de
frequência de barreiras do Quadro 1.</p></div>
<figure><p class="legenda">Figura 6 – As barreiras se distribuem pelas seis categorias; capacitação é citada pelo maior número de fontes</p>
<img src="{fig_src('figura6_frequencia_barreiras.png')}" alt="Figura 6">
<p class="fonte">Fonte: elaboração própria (dados/tratados/frequencia_barreiras.csv). n = {NMEN} registros de {NFON} fontes; {NDOC}
documentos analisados.</p></figure>
<p>Na pesquisa da CNI, os entraves logísticos têm os maiores percentuais individuais: custo do transporte internacional
({pct_cni('Custo elevado do transporte internacional')}%), ineficiência dos portos ({pct_cni('Ineficiência dos portos para manuseio e embarque')}%)
e limitações de rotas ou indisponibilidade de contêineres ({pct_cni('Limitações de rotas e indisponibilidade de contêineres')}%). No campo
financeiro aparecem a volatilidade cambial ({pct_cni('Volatilidade da taxa de câmbio')}%), os juros elevados
({pct_cni('Juros elevados para financiar produção e exportação')}%) e a baixa disponibilidade de capital
({pct_cni('Baixa disponibilidade de capital para atividades de exportação')}%). O excesso e a complexidade dos documentos foram críticos
para {pct_cni('Excesso e complexidade dos documentos requeridos')}% das empresas, a dificuldade de analisar e prospectar mercados para
{pct_cni('Dificuldade de analisar, selecionar e prospectar mercados')}% e a falta de qualificação para conduzir processos de exportação
para {pct_cni('Falta de qualificação para conduzir processos de exportação')}%.</p>
<p>Três ressalvas condicionam essa leitura. Primeiro, a amostra é concentrada: {CNI} dos {NMEN} registros que entram na frequência
({br(100 * CNI / NMEN)}%) vêm de uma única fonte, a pesquisa nacional da CNI (2025), e {lista(c_.lower() for c_ in UMA_FONTE)} são
documentadas apenas por ela — por isso a frequência por fontes distintas é apresentada ao lado da participação nas menções. Segundo, os
percentuais da CNI têm bases diferentes e não devem ser comparados entre si: a maioria se refere ao total de empresas pesquisadas, mas
normas técnicas ({pct_cni('Normas técnicas exigidas nos mercados de destino')}%) e medidas sanitárias ou fitossanitárias
({pct_cni('Medidas sanitárias ou fitossanitárias nos mercados de destino')}%) se referem apenas às empresas que enfrentaram barreiras nos
mercados de destino, e a dificuldade de acesso à informação sobre financiamento
({pct_cni('Dificuldade de acesso à informação sobre programas de financiamento')}%) às que não utilizaram instrumentos de financiamento.
Esses percentuais são nacionais, de empresas exportadoras de todos os portes, e não representam as PMEs paraibanas. Terceiro, as fontes
{lista(SEM.id_fonte)} não geraram ocorrências codificadas, mas foram utilizadas como base para as soluções indicadas em cada registro e
para o roteiro prático de exportação.</p>
<h2>5.7 Roteiro prático de exportação e portal do projeto</h2>
<p>Os resultados documentais foram traduzidos em um roteiro prático de exportação em dez passos para pequenas e médias empresas: avaliar a
prontidão da empresa; classificar o produto pela NCM; pesquisar o mercado de destino; verificar exigências técnicas e sanitárias; preparar
preço, condições de venda e financiamento; habilitar a empresa no Siscomex; negociar a venda e organizar a logística; preparar os
documentos comerciais e fiscais; registrar a Declaração Única de Exportação e cumprir o despacho; e embarcar, enviar os documentos e
receber o pagamento. Cada barreira codificada está associada a uma solução ou instrumento de apoio (PEIEX/ApexBrasil, capacitações do
Sebrae, Portal Único Siscomex, órgãos anuentes e linhas oficiais de financiamento).</p>
<p>Como entrega aplicada, o projeto publicou o portal <i>Onde e o que a Paraíba exporta?</i>, disponível em {PORTAL}. O portal reúne o
painel interativo com os indicadores desta seção — recalculados no navegador a partir das tabelas tratadas, com filtro que alterna entre o
total estadual e o núcleo produtivo local sem o coque —, uma tabela pesquisável das bases por município, código SH4, país ou código IBGE,
e a Trilha de Preparação para Exportar, com o checklist de etapas, o radar de barreiras documentadas e o diretório de instituições de
apoio.</p>

<h1>6 Considerações finais</h1>
<p>A pergunta de pesquisa tem resposta descritiva nas duas frentes. A atividade exportadora da Paraíba é concentrada em poucos municípios
(CR3 de {br(CR3M)}%, HHI de {br(HHIM, 0)}) e em poucos produtos (CR3 de {br(CR3P)}%, HHI de {br(HHIP, 0)}), o que confirma a expectativa
X1. A trajetória do total estadual é dominada pelo coque de petróleo registrado em Cabedelo; sem ele, o núcleo produtivo local se mostra
estável e cresceu {br(VAR_SC)}% entre 2021 e 2025, em valores nominais. A margem extensiva é frágil, como previa a expectativa X2:
{len(inter)} dos {len(c)} municípios exportadores aparecem de forma intermitente e somam apenas {br(PCT_INTER)}% do valor. Os destinos
são mais diversificados (HHI de {br(HHID, 0)}), mas essa diversificação depende quase toda de Campina Grande. Na frente documental, as
barreiras se distribuem pelas seis categorias, com a financeira à frente na contagem de menções ({br(fqi.participacao_pct['Financeira'])}%)
e a capacitação como a mais disseminada entre as fontes ({br(fqi.frequencia_fontes_pct['Capacitação'], 0)}%).</p>
<p>Os resultados têm limites que precisam acompanhar seu uso. A atribuição do Comex Stat segue o domicílio fiscal do exportador, e não o
local de produção; os valores são nominais; 2026 é um período parcial; e a frequência de barreiras é documental, concentrada em uma
pesquisa nacional e sem representatividade para as PMEs paraibanas. Sobretudo, o cruzamento com RAIS e CNPJ foi retirado do escopo, de
modo que a pesquisa não mede quantas PMEs existem nos setores comercializáveis nem quantas delas exportam: a intermitência municipal é
apenas um indicador indireto da atuação de firmas de menor porte.</p>
<p>Para o CORECON-PB, os resultados sustentam cinco recomendações práticas:</p>
<ul class="rec">
<li>Focalizar as ações nos municípios e produtos da margem — os {len(mun) - 7} municípios fora dos sete maiores e os {len(inter)}
intermitentes —, e não nos grandes polos, cuja dinâmica depende de poucas empresas e, no caso do coque, de operações portuárias.</li>
<li>Combinar ações de primeira entrada com ações de manutenção no mercado externo, dado que {INTER_SEM_26} dos {len(inter)} municípios
intermitentes não registraram exportação em 2026.</li>
<li>Estruturar as oficinas em módulos que cubram as seis categorias de barreira, com prioridade para os módulos financeiro (formação de
preço, capital de giro, câmbio e financiamento), de capacitação e gestão (plano de internacionalização e encaminhamento ao PEIEX e ao
Sebrae) e de logística (frete, Incoterms, seguro e prazos).</li>
<li>Usar os mercados sul-americanos ({br(PCT_SUL)}% do valor de 2026) como porta de entrada para a primeira exportação e acompanhar o
núcleo produtivo local separado do coque de petróleo.</li>
<li>Adotar o portal do projeto ({PORTAL}) como canal de orientação ao empresário e como base de acompanhamento, atualizando-o a cada nova
extração do Comex Stat.</li>
</ul>
<p>Como agenda de continuidade, ficam o cruzamento com RAIS e CNPJ — para estimar o universo de PMEs por município e setor e a razão de
presença exportadora, aproveitando a chave dos {len(ibge)} municípios do IBGE já produzida —, a correspondência entre NCM e CNAE, a
reextração do Comex Stat com detalhamento mensal e a revisão periódica das fontes documentais. Mesmo com o escopo ajustado, a pesquisa
entrega ao CORECON-PB um diagnóstico reprodutível de onde e o que a Paraíba exporta e um roteiro concreto para reduzir a parcela
informacional do custo de exportar das pequenas e médias empresas.</p>

<h1 class="quebra">Referências</h1>
{refs_html}

<h1 class="quebra">Apêndice A – Repositório, scripts e portal</h1>
<p style="text-align:left">Repositório público: {REPO}. Portal: {PORTAL}. Tratamento e 57 testes de integridade: <i>codigo/E05_tratamento_dados.ipynb</i>.
Indicadores e Figuras 1–5: <i>codigo/e07_figuras.py</i>. Chave IBGE: <i>codigo/e08_chave_ibge.py</i>. Codificação documental e
frequência de barreiras: <i>codigo/e09_frente3_barreiras.py</i> e <i>codigo/e09_frente3_documentos.py</i>. Este relatório e a Figura 6:
<i>codigo/e10_relatorio_final.py</i>. Dados brutos em <i>dados/brutos/</i>; tabelas tratadas e dicionário de dados em
<i>dados/tratados/</i>; análise documental e roteiro em <i>relatorio/frente3/</i>.</p>
<p style="text-align:left">Ordem de execução, do início ao fim: (1) <i>E05_tratamento_dados.ipynb</i>, que lê as planilhas brutas, grava as tabelas tratadas
e roda os 57 testes; (2) <i>python codigo/e07_figuras.py dados/tratados relatorio/figuras</i>; (3) <i>python codigo/e08_chave_ibge.py
dados</i>; (4) <i>python codigo/e09_frente3_barreiras.py dados</i> e <i>python codigo/e09_frente3_documentos.py</i>; (5) <i>python
codigo/e10_relatorio_final.py</i>, que confere {len(CONFERE)} valores-chave e o limite de palavras do resumo; e (6) <i>node
codigo/e10_html_para_pdf.mjs</i>, que gera o PDF e confere a extensão do corpo do texto. As instruções completas estão no README do
repositório.</p>

<h1 class="quebra">Apêndice B – Fichas dos indicadores</h1>
<p>As fichas detalham os {len(FICHAS)} indicadores do Quadro 1. Os resultados citados são os da Seção 5.</p>
{fichas_html}

<h1 class="quebra">Apêndice C – Tabela de alterações e ajustes de escopo</h1>
<p>A tabela registra as alterações metodológicas e de escopo feitas desde o plano de pesquisa (E03), passando pela qualidade dos dados
(E05) e pela versão preliminar (E07), até esta versão final.</p>
<div class="bloco"><p class="legenda">Quadro C.1 – Alterações entre as entregas</p>
<table class="alt"><thead><tr><th>#</th><th>Item</th><th>Versão anterior</th><th>Versão final</th><th>Justificativa</th><th>Onde</th></tr></thead>
<tbody>{alteracoes_html}</tbody></table>
<p class="fonte">Fonte: elaboração própria.</p></div>

<h1>Apêndice D – Declaração de uso de inteligência artificial</h1>
<p>A equipe utilizou o assistente Claude (Anthropic) para propor a estrutura do relatório, apoiar a redação das seções a partir das
entregas anteriores, escrever os scripts que calculam os indicadores, compatibilizam a chave municipal ao código IBGE, padronizam a
codificação documental e geram as figuras, o portal e esta versão consolidada. Os números do texto são calculados pelos scripts a partir
das tabelas tratadas e conferidos automaticamente com os valores validados nas entregas anteriores. A responsabilidade pelo conteúdo é da equipe.</p>
</body></html>
"""
DOC = DOC.replace("CORECON-PB", '<span class="nw">CORECON-PB</span>')  # evita quebra da sigla
(OUT / "E10_equipe03_final.html").write_text(DOC, encoding="utf-8")
print(f"ok: {len(CONFERE)} valores conferidos; resumo com {N_PALAVRAS_RESUMO} palavras; HTML e Figura 6 gravados.")
