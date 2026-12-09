"""Frente 3 — documentos (análise, roteiro e LEIA-ME) gerados a partir das tabelas tratadas.

Uso:  python codigo/e09_frente3_documentos.py
Rode depois de e09_frente3_barreiras.py. Lê dados/tratados/{barreiras_codificadas,frequencia_barreiras,
fontes_pesquisa}.csv e usa os .docx originais da equipe (dados/brutos/frente3_entrega_original/) como
modelo de estilos. Grava em relatorio/frente3/: analise_frente3.docx, roteiro_exportacao.docx e LEIA-ME.txt.
Todos os números do texto vêm das tabelas, para que texto e dados nunca divirjam.
Requer: pip install pandas python-docx
"""
import copy
from pathlib import Path

import docx
import pandas as pd
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from docx.shared import Pt

RAIZ = Path(__file__).resolve().parents[1]
ORIG = RAIZ / "dados" / "brutos" / "frente3_entrega_original"
TRAT = RAIZ / "dados" / "tratados"
OUT = RAIZ / "relatorio" / "frente3"
OUT.mkdir(parents=True, exist_ok=True)
AUTOR = "Equipe 03 – TPAE II (UFPB) / CORECON-PB"

b = pd.read_csv(TRAT / "barreiras_codificadas.csv", encoding="utf-8-sig")
fq = pd.read_csv(TRAT / "frequencia_barreiras.csv", encoding="utf-8-sig")
fo = pd.read_csv(TRAT / "fontes_pesquisa.csv", encoding="utf-8-sig")


def br(x, casas=1):
    return f"{x:,.{casas}f}".replace(",", "X").replace(".", ",").replace("X", ".")


def lista(itens):
    itens = list(itens)
    return itens[0] if len(itens) == 1 else ", ".join(itens[:-1]) + " e " + itens[-1]


def data_fonte(d):
    return "sem data" if str(d).strip().rstrip(".") == "s.d" else str(d)


N_MEN = int(fq.total_mencoes.iloc[0])
N_FON = int(fq.total_fontes_com_registro.iloc[0])
N_DOC = int(fq.total_documentos_analisados.iloc[0])
N_REG = len(b)
N_FORA = int((b.entra_na_frequencia == "Não").sum())
F = b[b.entra_na_frequencia == "Sim"]
CNI = int((F.id_fonte == "CNI01").sum())
SEM = fo[fo.registros_codificados == 0]
ord_ = fq.sort_values(["participacao_pct", "categoria"], ascending=[False, True])
lider = ord_.iloc[0]
empatadas = fq[fq.participacao_pct == ord_.iloc[1].participacao_pct].categoria.tolist()
ultima = ord_.iloc[-1]
cap = fq.set_index("categoria").loc["Capacitação"]
uma_fonte = fq[fq.fontes_distintas == 1].categoria.tolist()


def pct_cni(texto_barreira):
    r = b[(b.id_fonte == "CNI01") & (b.barreira_ou_etapa == texto_barreira)].iloc[0]
    return br(r.percentual_citado)


def preparar(modelo):
    """Abre o .docx original como modelo, apaga o corpo e mantém estilos e margens."""
    d = docx.Document(ORIG / modelo)
    corpo = d.element.body
    for el in list(corpo):
        if el.tag != qn("w:sectPr"):
            corpo.remove(el)
    d.core_properties.author = AUTOR
    d.core_properties.last_modified_by = AUTOR
    return d


def numerar_paginas(d):
    p = d.sections[0].footer.paragraphs[0]
    p.alignment = 2  # direita
    r = p.add_run()
    for tipo, txt in [("begin", None), (None, " PAGE "), ("end", None)]:
        if tipo:
            el = OxmlElement("w:fldChar"); el.set(qn("w:fldCharType"), tipo); r._r.append(el)
        else:
            el = OxmlElement("w:instrText"); el.set(qn("xml:space"), "preserve"); el.text = txt; r._r.append(el)
    r.font.size = Pt(9)


# ======================================================================= ANÁLISE
d = preparar("analise_frente3.docx")
d.core_properties.title = "Frente 3 – Pesquisa documental: barreiras e roteiro de exportação"
H, P = (lambda t: d.add_heading(t, level=1)), d.add_paragraph
Item = lambda t: d.add_paragraph(t, style="List Bullet")

d.add_paragraph("FRENTE 3 – PESQUISA DOCUMENTAL: BARREIRAS E ROTEIRO DE EXPORTAÇÃO", style="Title")
P("Projeto TPAE II / CORECON-PB – Equipe 03")
P("Versão revisada | Dezembro de 2026")

H("1. Objetivo e escopo")
P("Esta etapa sistematiza documentos institucionais sobre preparação para exportar, procedimentos oficiais e "
  "obstáculos relatados por empresas exportadoras. O objetivo é apoiar o CORECON-PB na elaboração de oficinas e "
  "de um roteiro prático voltado a pequenas e médias empresas paraibanas.")
P(f"Foram selecionados {N_DOC} materiais: dois do Sebrae, dois da ApexBrasil, dois do Siscomex/Receita Federal e "
  "dois da CNI. A seleção reúne pesquisas sobre entraves, orientações operacionais e instrumentos de apoio. Nem todo "
  "documento descreve uma barreira: manuais e páginas de programas também foram usados para identificar etapas e "
  "soluções, sem transformar automaticamente uma exigência legal em obstáculo empírico.")

H("2. Procedimento de codificação")
P("A unidade de registro é uma barreira, necessidade de preparação ou etapa operacional descrita em uma fonte. Cada "
  "registro recebeu um identificador único (código da fonte + número sequencial, por exemplo CNI01-03) e uma das seis "
  "categorias fixas do projeto: " + lista(fq.categoria) + ". A base inclui trecho de evidência, localização no "
  "documento, solução/ferramenta, tipo de evidência e, quando houver, o percentual citado e a sua base.")
P("Regra de contagem. Os registros foram separados em quatro tipos de evidência: (a) barreira relatada por empresas "
  "exportadoras (pesquisa CNI); (b) problema institucional documentado (CNI, documento de propostas); (c) necessidade "
  "de preparação indicada pelo Sebrae ou pela ApexBrasil; e (d) etapa ou exigência operacional descrita nos manuais do "
  f"Siscomex. Entram na frequência os tipos (a), (b) e (c), somando {N_MEN} registros; ficam de fora apenas os "
  f"{N_FORA} registros do tipo (d), que descrevem obrigações da operação e não dificuldades relatadas. A coluna "
  "entra_na_frequencia (Sim/Não) da base torna essa filtragem auditável.")
P("Medidas calculadas. Para cada categoria são apresentadas três medidas: (i) participação no total de menções = "
  f"menções da categoria ÷ {N_MEN}; (ii) frequência por fontes distintas = nº de documentos que citam a categoria ÷ "
  f"{N_FON} fontes com registro na frequência; e (iii) menções por documento analisado = menções da categoria ÷ "
  f"{N_DOC}, que é a fórmula definida no Quadro 1 do relatório preliminar (E07). A medida (i) mostra o peso relativo "
  "de cada categoria nos registros; a (ii) corrige o efeito de uma única fonte com muitos registros; a (iii) mantém a "
  "comparabilidade com o indicador planejado. Todas são frequências de registros documentais desta amostra, não "
  "estimativas da incidência de barreiras entre PMEs da Paraíba.")

H("3. Materiais analisados")
for _, r in fo.iterrows():
    d.add_heading(f"{r.id_fonte} – {r.instituicao}: {r.titulo}", level=2)
    P(f"Tipo/data: {r.tipo}; {data_fonte(r.data_ano)}. Registros codificados: {r.registros_codificados} "
      f"({r.registros_na_frequencia} na frequência). Uso: {r.uso_na_pesquisa.lower()}.")
    P(str(r.escopo_e_observacao))
    P(f"Link: {r.url}")
P(f"As fontes {lista(SEM.id_fonte)} não geraram ocorrências codificadas, mas foram utilizadas como base para as "
  "soluções indicadas na base codificada e para o roteiro operacional de exportação (habilitação no Siscomex, "
  "capacitação e preparação para promoção comercial).")

H("4. Resultados da codificação")
P(f"A base reúne {N_REG} registros: {N_MEN} barreiras, problemas institucionais e necessidades de preparação, que "
  f"entram na frequência, e {N_FORA} etapas ou exigências operacionais do Siscomex, que servem de orientação para o "
  "roteiro mas não entram na contagem.")
t = d.add_table(rows=1, cols=6)
t.style = d.styles["Light Shading Accent 1"]
cab = ["Categoria", "Menções", f"Participação (÷ {N_MEN})", "Fontes distintas",
       f"Frequência por fontes (÷ {N_FON})", f"Menções por documento (÷ {N_DOC})"]
for c, txt in zip(t.rows[0].cells, cab):
    c.text = txt
for _, r in fq.iterrows():
    cells = t.add_row().cells
    vals = [r.categoria, str(r.mencoes_documentadas), f"{br(r.participacao_pct)}%",
            f"{r.fontes_distintas} ({r.fontes_que_citam})", f"{br(r.frequencia_fontes_pct)}%",
            br(r.mencoes_por_documento, 3)]
    for c, v in zip(cells, vals):
        c.text = v
cells = t.add_row().cells
for c, v in zip(cells, ["Total", str(N_MEN), "100,0%", str(N_FON), "–", br(N_MEN / N_DOC, 3)]):
    c.text = v
P(f"Fonte: elaboração própria a partir de {N_DOC} documentos institucionais (dados/tratados/frequencia_barreiras.csv).")
P(f"Na participação no total de menções, a categoria {lider.categoria} lidera ({br(lider.participacao_pct)}%, "
  f"{lider.mencoes_documentadas} menções). Em seguida aparecem, empatadas com {br(ord_.iloc[1].participacao_pct)}% "
  f"cada, {lista(empatadas)}. {ultima.categoria} tem a menor participação ({br(ultima.participacao_pct)}%). Quando a "
  f"contagem é feita por fontes distintas, a leitura muda: {cap.name} é a categoria citada pelo maior número de "
  f"documentos ({cap.fontes_distintas} de {N_FON}), enquanto {lista(uma_fonte)} aparecem em uma única fonte, a "
  "pesquisa CNI. As diferenças entre categorias são pequenas (um ou dois registros) e não devem ser lidas como "
  "hierarquia robusta.")
P("Na pesquisa CNI de 2025, os entraves logísticos têm os maiores percentuais individuais: custo do transporte "
  f"internacional ({pct_cni('Custo elevado do transporte internacional')}%), ineficiência dos portos "
  f"({pct_cni('Ineficiência dos portos para manuseio e embarque')}%) e limitações de rotas ou indisponibilidade de "
  f"contêineres ({pct_cni('Limitações de rotas e indisponibilidade de contêineres')}%). No campo financeiro aparecem "
  f"a volatilidade cambial ({pct_cni('Volatilidade da taxa de câmbio')}%), os juros elevados "
  f"({pct_cni('Juros elevados para financiar produção e exportação')}%) e a baixa disponibilidade de capital "
  f"({pct_cni('Baixa disponibilidade de capital para atividades de exportação')}%). O excesso e a complexidade dos "
  f"documentos foram críticos para {pct_cni('Excesso e complexidade dos documentos requeridos')}% das empresas, e a "
  "dificuldade de analisar e prospectar mercados para "
  f"{pct_cni('Dificuldade de analisar, selecionar e prospectar mercados')}%. A falta de qualificação para conduzir "
  f"processos de exportação foi citada por {pct_cni('Falta de qualificação para conduzir processos de exportação')}%.")
P("Atenção às bases percentuais: esses percentuais têm denominadores diferentes e não devem ser comparados "
  "diretamente. A maioria se refere ao total de empresas pesquisadas pela CNI; normas técnicas "
  f"({pct_cni('Normas técnicas exigidas nos mercados de destino')}%) e medidas sanitárias ou fitossanitárias "
  f"({pct_cni('Medidas sanitárias ou fitossanitárias nos mercados de destino')}%) se referem apenas às empresas que "
  "enfrentaram barreiras nos mercados de destino; e a dificuldade de acesso à informação sobre financiamento "
  f"({pct_cni('Dificuldade de acesso à informação sobre programas de financiamento')}%) se refere às empresas que não "
  "utilizaram instrumentos de financiamento. A coluna base_do_percentual da base codificada registra a base de cada "
  "linha. Os percentuais são nacionais e não representam as PMEs paraibanas.")

H("5. Recomendações para o CORECON-PB")
for txt in [
    "Priorizar oficinas de logística e formação de custos: comparação de fretes, escolha de modal, Incoterms, seguro, "
    "consolidação de carga e planejamento de prazos — os entraves logísticos têm os maiores percentuais na pesquisa CNI.",
    "Oferecer módulo financeiro: formação de preço de exportação, fluxo de caixa, capital de giro, risco cambial e "
    "instrumentos de financiamento/garantia — categoria com mais menções na codificação.",
    "Oferecer módulo de capacitação e gestão: plano de internacionalização, melhorias de gestão e adaptação de "
    "produto — categoria citada pelo maior número de fontes distintas.",
    "Oferecer módulo documental: habilitação no Siscomex, classificação fiscal/NCM, tratamento administrativo, "
    "documentos comerciais e fiscais, DU-E e despacho.",
    "Oferecer módulo de mercado: seleção de países, pesquisa de demanda, prospecção de compradores, canais de "
    "distribuição e promoção comercial.",
    "Para produtos agropecuários, alimentos e outros sujeitos a controle, incluir verificação prévia de requisitos "
    "técnicos, sanitários e fitossanitários do destino.",
    "Encaminhar empresas em estágio inicial ao PEIEX e às capacitações do Sebrae; empresas já qualificadas podem "
    "avaliar ações de promoção comercial da ApexBrasil.",
]:
    Item(txt)

H("6. Limitações")
P(f"A amostra contém {N_DOC} documentos institucionais, com objetivos diferentes. A codificação é concentrada: "
  f"{CNI} dos {N_MEN} registros que entram na frequência ({br(100 * CNI / N_MEN)}%) vêm de uma única fonte, a pesquisa "
  f"CNI (2025), e {lista(uma_fonte)} são documentadas apenas por ela. Por isso a frequência por fontes distintas é "
  "apresentada ao lado da participação no total de menções.")
P("A pesquisa CNI é nacional e reúne empresas exportadoras, não apenas PMEs; seus percentuais não podem ser "
  "transferidos diretamente para a Paraíba e têm bases diferentes conforme a pergunta (seção 4). Materiais de apoio "
  f"e manuais descrevem soluções e procedimentos, mas não medem a frequência de dificuldades; {lista(SEM.id_fonte)} "
  "não geraram ocorrências codificadas. Os documentos selecionados não substituem entrevistas ou levantamento "
  "primário com PMEs paraibanas. A classificação é documental e exploratória.")
P("Datas, paginação impressa (indicada como aproximada na base) e eventuais atualizações normativas devem ser "
  "conferidas nas fontes antes da entrega final.")

H("7. Referências")
for _, r in fo.iterrows():
    inst = {"Sebrae": "SEBRAE", "ApexBrasil": "APEXBRASIL", "CNI": "CNI"}.get(r.instituicao, r.instituicao.upper())
    P(f"{inst}. {r.titulo}. {data_fonte(r.data_ano)}. Disponível em: {r.url}. Acesso em: 9 dez. 2026.")
numerar_paginas(d)
d.save(OUT / "analise_frente3.docx")

# ======================================================================= ROTEIRO
# Mantém o texto da equipe; acrescenta a base documental e corrige metadados e paginação.
r = docx.Document(ORIG / "roteiro_exportacao.docx")
r.core_properties.author = AUTOR
r.core_properties.last_modified_by = AUTOR
r.core_properties.title = "Roteiro prático de exportação para pequenas e médias empresas"
r.paragraphs[1].text = "Material de apoio – Projeto TPAE II / CORECON-PB | Versão revisada – dezembro de 2026"
obs = next(p for p in r.paragraphs if p.text.startswith("Observação:"))
h = obs.insert_paragraph_before("Base documental", style="Heading 1")
obs.insert_paragraph_before(
    f"Este roteiro se apoia nos {N_DOC} materiais da pesquisa documental da Frente 3. As fontes "
    f"{lista(SEM.id_fonte)} ({lista(SEM.instituicao + ': ' + SEM.titulo)}) não geraram ocorrências na codificação "
    "de barreiras, mas fundamentam as etapas de habilitação, capacitação e promoção comercial deste roteiro. O Manual "
    "de Exportação via Portal Único, a página do PEIEX, a página de internacionalização do Sebrae e o Proex são "
    "referências complementares, fora do inventário codificado.")
numerar_paginas(r)
r.save(OUT / "roteiro_exportacao.docx")

# ======================================================================= LEIA-ME
tab = "\n".join(
    f"  {x.categoria:<24} {x.mencoes_documentadas:>2} menções  {br(x.participacao_pct):>5}%   "
    f"{x.fontes_distintas} de {N_FON} fontes  {br(x.frequencia_fontes_pct):>5}%   {br(x.mencoes_por_documento, 3)} por documento"
    for x in fq.itertuples())
(OUT / "LEIA-ME.txt").write_text(f"""FRENTE 3 – TPAE II / CORECON-PB (versão revisada)

Arquivos
- dados/tratados/barreiras_codificadas.csv: {N_REG} registros com identificador único (id_registro, ex.: CNI01-03),
  fonte (id_fonte), categoria com a nomenclatura oficial do projeto, tipo de evidência e coluna
  entra_na_frequencia (Sim/Não), que torna a contagem auditável. Também traz o percentual citado e a sua base.
- dados/tratados/frequencia_barreiras.csv: frequência por categoria, com três medidas (ver abaixo).
- dados/tratados/fontes_pesquisa.csv: inventário dos {N_DOC} materiais, com nº de registros e uso de cada fonte.
- relatorio/frente3/analise_frente3.docx: metodologia, resultados, recomendações, limitações e referências.
- relatorio/frente3/roteiro_exportacao.docx: roteiro geral para PMEs.
- dados/brutos/frente3_entrega_original/: entrega original da equipe, preservada sem alterações.
Reprodução: python codigo/e09_frente3_barreiras.py (tabelas e testes) e python codigo/e09_frente3_documentos.py (textos).

Regra de contagem
Entram na frequência as barreiras relatadas, os problemas institucionais e as necessidades de preparação
({N_MEN} registros). Ficam de fora apenas as {N_FORA} etapas ou exigências operacionais dos manuais do Siscomex (SIS02).

Medidas
- participacao_pct: menções da categoria ÷ {N_MEN} (total de menções).
- frequencia_fontes_pct: fontes distintas que citam a categoria ÷ {N_FON} (fontes com registro na frequência).
- mencoes_por_documento: menções da categoria ÷ {N_DOC} documentos analisados (fórmula do Quadro 1 do E07).

Resultado
{tab}

ATENÇÃO METODOLÓGICA
- Concentração: {CNI} dos {N_MEN} registros ({br(100 * CNI / N_MEN)}%) vêm da pesquisa CNI (2025); {lista(uma_fonte)}
  aparecem apenas nela.
- A pesquisa CNI é nacional e seus percentuais não representam especificamente as PMEs da Paraíba. Os percentuais
  têm bases diferentes (total de empresas; empresas que enfrentaram barreiras no destino; empresas que não usaram
  instrumentos de financiamento) e não devem ser comparados entre si. Ver a coluna base_do_percentual.
- Os manuais do Siscomex descrevem obrigações e etapas, não barreiras empíricas: por isso ficam fora da frequência.
- {lista(SEM.id_fonte)} não geraram ocorrências codificadas; foram usadas como base para as soluções e o roteiro.
- Revisar datas, paginação impressa e eventuais atualizações normativas antes da entrega final.
""", encoding="utf-8")
print("ok:", sorted(p.name for p in OUT.iterdir()))
