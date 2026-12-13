# Planejamento de Exportação para PMEs na Paraíba

[![Portal Web](https://img.shields.io/badge/Portal_Web-Acessar_Dashboard-2563EB?style=for-the-badge&logo=githubpages&logoColor=white)](https://thiagopapel-econ.github.io/projeto-tpae-II/)
[![UFPB](https://img.shields.io/badge/UFPB-Ciências_Econômicas-0F172A?style=for-the-badge)](https://www.ufpb.br/)
[![Demandante](https://img.shields.io/badge/Demandante-CORECON--PB-1E3A8A?style=for-the-badge)](https://coreconpb.org.br/)
[![Status](https://img.shields.io/badge/Status-Relatório_final_publicado-059669?style=for-the-badge)](relatorio/E10_equipe03_final.pdf)

> **Disciplina:** Técnicas de Pesquisa e Análise Econômica II (`PSAE00320`) · Turma 01 · 2026.2 · UFPB  
> **Professor:** Alessio Tony Cavalcanti de Almeida  
> **Demandante:** Conselho Regional de Economia da Paraíba (CORECON-PB) — Eixo 7  
> **Entrega atual:** Relatório final ([`relatorio/E10_equipe03_final.pdf`](relatorio/E10_equipe03_final.pdf)). Versão preliminar: [`relatorio/E07_equipe03_preliminar.pdf`](relatorio/E07_equipe03_preliminar.pdf).

---

## Sobre o Projeto

Pesquisa aplicada de extensão, descritiva e exploratória (sem inferência causal), que caracteriza a atividade exportadora da Paraíba por município, produto e destino e mapeia as etapas e barreiras documentadas para a exportação por pequenas e médias empresas (PMEs). 

O objetivo é subsidiar o **CORECON-PB** na escolha de municípios e setores prioritários e na elaboração de um roteiro prático de preparação para empresários paraibanos.

### Pergunta de Pesquisa
> *"Como se distribui a atividade exportadora da Paraíba entre municípios, produtos e destinos no período de 2021 a 2026, e quais etapas e barreiras à exportação por pequenas e médias empresas são documentadas nas fontes oficiais e institucionais?"*

### Objetivos Específicos
1. **Caracterizar** as exportações paraibanas por valor, produto, destino e município, medindo seu grau de concentração (`CR3` e `HHI`).
2. ~~**Estimar** o universo de PMEs em setores comercializáveis por município e setor (`RAIS` e `CNPJ`) e descrever sua associação com a presença exportadora.~~ *Retirado do escopo da Entrega Final (ver [Limitações e agenda de continuidade](#limitações-e-agenda-de-continuidade)).*
3. **Sistematizar** as etapas do processo exportador e classificar barreiras e facilidades documentadas em categorias.

---

## Principais Resultados Preliminares (2021–2025, US$ FOB correntes)

* **Portal Interativo:** Explore os gráficos dinâmicos, o filtro *Ex-Coque* e a trilha para empresários em **[thiagopapel-econ.github.io/projeto-tpae-II](https://thiagopapel-econ.github.io/projeto-tpae-II/)**.
* **Concentração Territorial:** Cabedelo (32,9%), Campina Grande (29,1%) e Santa Rita (13,5%) somam **75,5%** do valor exportado (`HHI municipal = 2.215`).
* **Concentração por Produto:** Coque de petróleo (32,1%), calçados (26,7%) e açúcar (18,0%) somam **76,9%** dos valores exatos (`76,8%` na soma das parcelas arredondadas; `HHI produto = 2.114`).
* **Trajetória (Efeito Coque):** A queda do total estadual desde 2022 vem quase inteiramente do coque de petróleo registrado em Cabedelo; sem ele (*núcleo produtivo local*), a pauta fica estável entre **US$ 123 e 180 milhões/ano** (+10,3% entre 2021 e 2025).
* **Margem Extensiva Frágil:** **28 dos 48** municípios exportadores operam de forma intermitente (1 a 4 anos) e respondem por apenas **3,7%** do valor acumulado.
* **Destinos (2026, período parcial):** 64 países atendidos (`HHI destinos = 743`); a diversificação depende sobretudo de Campina Grande (44 países).

*(Detalhes metodológicos, figuras completas e limitações estão documentados no [relatório final](relatorio/E10_equipe03_final.pdf)).*

---

## Fontes de Dados

| Fonte | Uso na Pesquisa | Situação |
| :--- | :--- | :--- |
| **Comex Stat (MDIC)** — *Exportação por município* | Valor FOB e peso líquido por município × SH4 (2021–2025) e município × país (2026) | Concluído — Extraído em 22/10/2026 e tratado (`E05`) |
| **IBGE** | Código oficial de 7 dígitos dos 223 municípios da PB | Concluído — Ligado às bases tratadas (`e08_chave_ibge.py`) |
| **Documentos Institucionais** *(Sebrae, ApexBrasil, Siscomex, CNI)* | Etapas do processo exportador e frequência de barreiras documentadas | Concluído — 8 documentos codificados (`e09_frente3_barreiras.py`) |

O projeto foi consolidado **exclusivamente** com essas três bases. RAIS, cadastro aberto de CNPJ e a correspondência `NCM × CNAE 2.0` (IBGE/CONCLA), previstos no plano, foram retirados do escopo — ver [Limitações e agenda de continuidade](#limitações-e-agenda-de-continuidade).

---

## Estrutura do Repositório

```text
projeto-tpae-II/
├── README.md
├── codigo/
│   ├── E05_tratamento_dados.ipynb      # Limpeza, padronização e 57 testes de integridade (Entrega 5)
│   ├── e07_figuras.py                  # Cálculo de indicadores, figuras e Tabela 1 da Entrega 7
│   ├── e08_chave_ibge.py               # Ligação da chave municipal ao código IBGE (13 testes)
│   ├── e09_frente3_barreiras.py        # Frente 3: padronização da codificação e frequência de barreiras (15 testes)
│   ├── e09_frente3_documentos.py       # Frente 3: análise, roteiro e LEIA-ME gerados a partir das tabelas
│   ├── e10_relatorio_final.py          # Relatório final: números conferidos, Figura 6 e HTML
│   └── e10_html_para_pdf.mjs           # Conversão do HTML do relatório final em PDF
├── dados/
│   ├── referencia/                     # municipios_ibge_pb.csv: 223 municípios, código IBGE e chave
│   ├── brutos/                         # Planilhas originais do Comex Stat (imutáveis)
│   │   ├── frente3_entrega_original/   # Entrega original da Frente 3 (CSV e DOCX), preservada sem alterações
│   │   ├── H_EXPORTACAO_POR_MUNICIPIO_2021-01_2025-12_DT20261022.xlsx
│   │   └── H_EXPORTACAO_POR_MUNICIPIO_2026-01_2026-12_DT20261022.xlsx
│   └── tratados/                       # Bases limpas e validadas, prontas para análise
│       ├── exportacoes_municipio_produto_2021_2025.csv
│       ├── exportacoes_municipio_pais_2026.csv
│       ├── exportacoes_municipio_consolidado.csv
│       ├── base_processada_exportacoes_PB.xlsx
│       ├── municipios_pb_ibge.csv      # 223 municípios com código IBGE e presença exportadora
│       ├── barreiras_codificadas.csv   # Frente 3: 22 registros (18 na frequência), com id único
│       ├── frequencia_barreiras.csv    # Frente 3: frequência por categoria (3 medidas)
│       ├── fontes_pesquisa.csv         # Frente 3: inventário dos 8 documentos
│       └── dicionario_dados.csv        # Dicionário completo das variáveis
├── site/                               # Portal web (React + Vite + TS): painel e trilha para PMEs
├── docs/                               # Material de fundamentação (Incoterms, MRE, documentos básicos)
└── relatorio/
    ├── E03_equipe03_plano.pdf
    ├── E05_equipe03_qualidade_dados.pdf
    ├── E07_equipe03_preliminar.pdf
    ├── E10_equipe03_final.pdf          # Relatório final (gerado por e10_relatorio_final.py)
    ├── E07_equipe03_relatorio_final.pdf # Cópia idêntica com o nome exigido no SIGAA
    ├── fonte/                          # HTML-fonte do relatório final
    ├── figuras/                        # Figuras 1–5 (e07_figuras.py), Figura 6 (e10) e tabela1_descritivas.csv
    └── frente3/                        # Análise documental, roteiro para PMEs e LEIA-ME (gerados por e09)
```

---

## Como Reproduzir

1. **Tratamento (E05):** abra `codigo/E05_tratamento_dados.ipynb` no Google Colab e execute todas as células. O notebook lê as planilhas de `dados/brutos/`, grava as tabelas em `dados/tratados/` e roda os **57 testes de integridade**.
2. **Indicadores e figuras (E07):**
   ```bash
   pip install pandas matplotlib
   python codigo/e07_figuras.py dados/tratados relatorio/figuras
   ```
3. **Código IBGE (frente 1):**
   ```bash
   python codigo/e08_chave_ibge.py dados
   ```
   Valida a correspondência (13 testes) e grava `dados/tratados/municipios_pb_ibge.csv` sem alterar as tabelas da E05.
4. **Barreiras (frente 3):**
   ```bash
   pip install python-docx
   python codigo/e09_frente3_barreiras.py dados
   python codigo/e09_frente3_documentos.py
   ```
   O primeiro padroniza a codificação (15 testes) e grava as três tabelas em `dados/tratados/`; o segundo gera a análise, o roteiro e o LEIA-ME em `relatorio/frente3/` a partir dessas tabelas.
5. **Relatório final:**
   ```bash
   python codigo/e10_relatorio_final.py
   node codigo/e10_html_para_pdf.mjs
   ```
   O primeiro calcula todos os números do texto a partir de `dados/tratados/`, confere-os com os valores validados e o limite de 200 palavras do resumo, gera a Figura 6 e grava o HTML em `relatorio/fonte/`; o segundo converte o HTML em `relatorio/E10_equipe03_final.pdf`, grava a cópia `relatorio/E07_equipe03_relatorio_final.pdf` (nome do SIGAA) e confere se o corpo do texto tem de 12 a 20 páginas (requer Node, Playwright com Chromium e pdftotext).
6. **Portal web:** `cd site && npm install && npm run dev`. Instruções em [`site/README.md`](site/README.md).

Os scripts leem apenas as tabelas tratadas e não alteram nenhum arquivo de entrada. Ao ler os CSVs, use `dtype=str` para os códigos SH4, para preservar o zero à esquerda (ex.: `"0807"`).

---

## Situação e Próximos Passos

- [x] Entrega 3 — Problema, pergunta e plano de pesquisa
- [x] Entrega 5 — Tratamento e qualidade dos dados (57/57 testes aprovados)
- [x] Entrega 7 — Versão preliminar do relatório
- [x] Portal web publicado no GitHub Pages
- [x] Ligação da chave municipal ao código IBGE (`e08_chave_ibge.py`; 48/48 exportadores ligados)
- [x] Codificação documental das etapas e barreiras e roteiro de preparação para exportar (Frente 3; 18 registros na frequência)
- [x] Ajuste de escopo da Entrega Final: pesquisa consolidada com Comex Stat (2021–2026), IBGE e documentos institucionais
- [x] Relatório final ([`relatorio/E10_equipe03_final.pdf`](relatorio/E10_equipe03_final.pdf))

---

## Limitações e Agenda de Continuidade

**Retirado do escopo da Entrega Final.** O cruzamento com os microdados da **RAIS** e do **cadastro aberto de CNPJ** (objetivo específico 2: universo de PMEs em setores comercializáveis, razão de presença exportadora e associação com emprego e remuneração formais) foi suprimido por indisponibilidade temporária de acesso aos arquivos públicos da Receita Federal e pelo prazo operacional da equipe. Por isso, a pesquisa **não mede quantas PMEs existem nem quantas delas exportam**: o Comex Stat não traz porte, CNPJ nem número de empresas.

**Agenda de continuidade sugerida ao CORECON-PB:**
- RAIS e CNPJ: estimar o universo de PMEs por município e setor e a razão de presença exportadora, definindo antes o critério de porte (Sebrae ou porte declarado no CNPJ). A tabela `dados/tratados/municipios_pb_ibge.csv` (223 municípios com código IBGE) já está pronta para esse cruzamento.
- Correspondência `NCM × CNAE 2.0` (IBGE/CONCLA), necessária para ligar produtos exportados a setores de atividade.
- Reextração do Comex Stat com detalhamento mensal, para comparar 2026 com anos anteriores.
- Conferência dos totais com os painéis estaduais do MDIC e revisão periódica das datas, páginas e normas das fontes da Frente 3.

**Outras limitações:** a frequência de barreiras é documental e concentrada (13 dos 18 registros vêm da pesquisa nacional da CNI, 2025), não representando as PMEs paraibanas; valores em US$ correntes; 2026 parcial; atribuição por domicílio fiscal (ver Observações).

---

## Observações

- Valores em **US$ FOB correntes** (nominais). O ano de 2026 é possivelmente parcial (extração em 22/10/2026) e não é comparado diretamente com anos completos.
- O Comex Stat atribui a exportação ao **município de domicílio fiscal** da empresa, que pode diferir do local de produção.
- O projeto usa apenas dados públicos e agregados, sem identificação de pessoas ou empresas (LGPD).
