# Planejamento de Exportação para PMEs na Paraíba

[![Portal Web](https://img.shields.io/badge/Portal_Web-Acessar_Dashboard-2563EB?style=for-the-badge&logo=githubpages&logoColor=white)](https://thiagopapel-econ.github.io/projeto-tpae-II/)
[![UFPB](https://img.shields.io/badge/UFPB-Ciências_Econômicas-0F172A?style=for-the-badge)](https://www.ufpb.br/)
[![Demandante](https://img.shields.io/badge/Demandante-CORECON--PB-1E3A8A?style=for-the-badge)](https://coreconpb.org.br/)
[![Status](https://img.shields.io/badge/Status-Entrega_7_(Preliminar)-059669?style=for-the-badge)](relatorio/E07_equipe03_preliminar.pdf)

> **Disciplina:** Técnicas de Pesquisa e Análise Econômica II (`PSAE00320`) · Turma 01 · 2026.2 · UFPB  
> **Professor:** Alessio Tony Cavalcanti de Almeida  
> **Demandante:** Conselho Regional de Economia da Paraíba (CORECON-PB) — Eixo 7  
> **Entrega atual:** 7 — Versão preliminar do relatório ([`relatorio/E07_equipe03_preliminar.pdf`](relatorio/E07_equipe03_preliminar.pdf))

---

## Sobre o Projeto

Pesquisa aplicada de extensão, descritiva e exploratória (sem inferência causal), que caracteriza a atividade exportadora da Paraíba por município, produto e destino e mapeia as etapas e barreiras documentadas para a exportação por pequenas e médias empresas (PMEs). 

O objetivo é subsidiar o **CORECON-PB** na escolha de municípios e setores prioritários e na elaboração de um roteiro prático de preparação para empresários paraibanos.

### Pergunta de Pesquisa
> *"Como se distribui a atividade exportadora da Paraíba entre municípios, produtos e destinos no período de 2021 a 2026, e quais etapas e barreiras à exportação por pequenas e médias empresas são documentadas nas fontes oficiais e institucionais?"*

### Objetivos Específicos
1. **Caracterizar** as exportações paraibanas por valor, produto, destino e município, medindo seu grau de concentração (`CR3` e `HHI`).
2. **Estimar** o universo de PMEs em setores comercializáveis por município e setor (`RAIS` e `CNPJ`) e descrever sua associação com a presença exportadora.
3. **Sistematizar** as etapas do processo exportador e classificar barreiras e facilidades documentadas em categorias.

---

## Principais Resultados Preliminares (2021–2025, US$ FOB correntes)

* **Portal Interativo:** Explore os gráficos dinâmicos, o filtro *Ex-Coque* e a trilha para empresários em **[thiagopapel-econ.github.io/projeto-tpae-II](https://thiagopapel-econ.github.io/projeto-tpae-II/)**.
* **Concentração Territorial:** Cabedelo (32,9%), Campina Grande (29,1%) e Santa Rita (13,5%) somam **75,5%** do valor exportado (`HHI municipal = 2.215`).
* **Concentração por Produto:** Coque de petróleo (32,1%), calçados (26,7%) e açúcar (18,0%) somam **76,9%** dos valores exatos (`76,8%` na soma das parcelas arredondadas; `HHI produto = 2.114`).
* **Trajetória (Efeito Coque):** A queda do total estadual desde 2022 vem quase inteiramente do coque de petróleo registrado em Cabedelo; sem ele (*núcleo produtivo local*), a pauta fica estável entre **US$ 123 e 180 milhões/ano** (+10,3% entre 2021 e 2025).
* **Margem Extensiva Frágil:** **28 dos 48** municípios exportadores operam de forma intermitente (1 a 4 anos) e respondem por apenas **3,7%** do valor acumulado.
* **Destinos (2026, período parcial):** 64 países atendidos (`HHI destinos = 743`); a diversificação depende sobretudo de Campina Grande (44 países).

*(Detalhes metodológicos, figuras completas e limitações estão documentados no [relatório preliminar](relatorio/E07_equipe03_preliminar.pdf)).*

---

## Fontes de Dados

| Fonte | Uso na Pesquisa | Situação |
| :--- | :--- | :--- |
| **Comex Stat (MDIC)** — *Exportação por município* | Valor FOB e peso líquido por município × SH4 (2021–2025) e município × país (2026) | Concluído — Extraído em 22/10/2026 e tratado (`E05`) |
| **RAIS** *(via Base dos Dados)* | Estabelecimentos, vínculos formais e remuneração por porte e CNAE | Próxima etapa |
| **Cadastro Aberto de CNPJ** *(Receita Federal)* | Universo de empresas por porte (ME/EPP) e setor comercializável | Próxima etapa |
| **IBGE / CONCLA** | Código oficial de 7 dígitos dos municípios e tabela `NCM × CNAE 2.0` | Próxima etapa |
| **Documentos Institucionais** *(Sebrae, ApexBrasil, Siscomex, CNI)* | Etapas do processo exportador e frequência de barreiras documentadas | Próxima etapa |

---

## Estrutura do Repositório

```text
projeto-tpae-II/
├── README.md
├── codigo/
│   ├── E05_tratamento_dados.ipynb      # Limpeza, padronização e 57 testes de integridade (Entrega 5)
│   └── e07_figuras.py                  # Cálculo de indicadores, figuras e Tabela 1 da Entrega 7
├── dados/
│   ├── brutos/                         # Planilhas originais do Comex Stat (imutáveis)
│   │   ├── H_EXPORTACAO_POR_MUNICIPIO_2021-01_2025-12_DT20261022.xlsx
│   │   └── H_EXPORTACAO_POR_MUNICIPIO_2026-01_2026-12_DT20261022.xlsx
│   └── tratados/                       # Bases limpas e validadas, prontas para análise
│       ├── exportacoes_municipio_produto_2021_2025.csv
│       ├── exportacoes_municipio_pais_2026.csv
│       ├── exportacoes_municipio_consolidado.csv
│       ├── base_processada_exportacoes_PB.xlsx
│       └── dicionario_dados.csv        # Dicionário completo das variáveis
├── site/                               # Portal web (React + Vite + TS): painel e trilha para PMEs
├── docs/                               # Material de fundamentação (Incoterms, MRE, documentos básicos)
└── relatorio/
    ├── E03_equipe03_plano.pdf
    ├── E05_equipe03_qualidade_dados.pdf
    ├── E07_equipe03_preliminar.pdf
    └── figuras/                        # Figuras 1–5 e tabela1_descritivas.csv (geradas por e07_figuras.py)
