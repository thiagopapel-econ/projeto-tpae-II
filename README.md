Planejamento de Exportação para PMEs na Paraíba
Técnicas de Pesquisa e Análise Econômica II (PSAE00320) · Turma 01 · 2026.2 · UFPB Demandante: Conselho Regional de Economia da Paraíba (CORECON-PB) Entrega atual: 7 — Versão preliminar do relatório (relatorio/E07_equipe03_preliminar.pdf)

Sobre o projeto
Pesquisa aplicada de extensão, descritiva e exploratória (sem inferência causal), que caracteriza a atividade exportadora da Paraíba por município, produto e destino e mapeia as etapas e barreiras documentadas para a exportação por pequenas e médias empresas (PMEs). O objetivo é subsidiar o CORECON-PB na escolha de municípios e setores prioritários e na elaboração de um roteiro de preparação para empresários.

Equipe (Nº 03)
Thiago Fernandes Ferreira de Oliveira
Matheus Lima Fonseca
Matheus Guilherme da Silva Lima
Contato acadêmico: tffo@academico.ufpb.br

Pergunta de pesquisa
Como se distribui a atividade exportadora da Paraíba entre municípios, produtos e destinos no período de 2021 a 2026, e quais etapas e barreiras à exportação por pequenas e médias empresas são documentadas nas fontes oficiais e institucionais?

Objetivos específicos: (i) caracterizar as exportações paraibanas por valor, produto, destino e município, medindo seu grau de concentração; (ii) estimar o universo de PMEs em setores comercializáveis por município e setor (RAIS e CNPJ) e descrever sua associação com a presença exportadora; (iii) sistematizar as etapas do processo exportador e classificar barreiras e facilidades documentadas em categorias.

Principais resultados preliminares (2021–2025, US$ FOB correntes)
Concentração territorial: Cabedelo, Campina Grande e Santa Rita somam 75,5% do valor exportado (HHI municipal = 2.215).
Concentração por produto: coque de petróleo, calçados e açúcar somam 76,8% (HHI por produto = 2.114).
Trajetória: a queda do total desde 2022 vem do coque de petróleo; sem ele, a pauta fica entre US$ 123 e 180 milhões por ano.
Margem extensiva: 28 dos 48 municípios exportadores exportam de forma intermitente e respondem por apenas 3,7% do valor.
Destinos (2026, período parcial): 64 países, HHI de destinos = 743; a diversificação depende sobretudo de Campina Grande.
Detalhes, figuras e limitações estão no relatório preliminar.

Fontes de dados
Fonte	Uso	Situação
Comex Stat (MDIC), exportação por município	Valor FOB e peso por município × SH4 (2021–2025) e município × país (2026)	Extraído em 22/10/2026 e tratado (E05)
RAIS (via Base dos Dados)	Estabelecimentos, vínculos e remuneração por porte e CNAE	Próxima etapa
Cadastro aberto de CNPJ (Receita Federal)	Universo de empresas por porte e CNAE	Próxima etapa
IBGE	Código de município (223 municípios da PB)	Ligado às bases tratadas (e08_chave_ibge.py)
IBGE / CONCLA	Correspondência NCM × CNAE 2.0	Próxima etapa
Documentos institucionais (Sebrae, ApexBrasil, Portal Único Siscomex, MRE, CNI)	Etapas e barreiras do processo exportador	Próxima etapa
Estrutura do repositório
projeto-tpae-II/
├── README.md
├── codigo/
│   ├── E05_tratamento_dados.ipynb      # tratamento e 57 testes de integridade (Entrega 5)
│   ├── e07_figuras.py                  # indicadores, figuras e Tabela 1 da Entrega 7
│   └── e08_chave_ibge.py               # ligação da chave municipal ao código IBGE (13 testes)
├── dados/
│   ├── referencia/                     # municipios_ibge_pb.csv: 223 municípios, código IBGE e chave
│   ├── brutos/                         # planilhas originais do Comex Stat (não editadas)
│   │   ├── H_EXPORTACAO_POR_MUNICIPIO_2021-01_2025-12_DT20261022.xlsx
│   │   └── H_EXPORTACAO_POR_MUNICIPIO_2026-01_2026-12_DT20261022.xlsx
│   └── tratados/                       # bases limpas, prontas para análise
│       ├── exportacoes_municipio_produto_2021_2025.csv
│       ├── exportacoes_municipio_pais_2026.csv
│       ├── exportacoes_municipio_consolidado.csv
│       ├── base_processada_exportacoes_PB.xlsx
│       ├── municipios_pb_ibge.csv      # 223 municípios com código IBGE e presença exportadora
│       └── dicionario_dados.csv        # dicionário das variáveis
├── site/                               # portal web (React + Vite): painel de dados e trilha para PMEs
├── docs/                               # material de fundamentação (Incoterms, MRE, documentos básicos)
└── relatorio/
    ├── E03_equipe03_plano.pdf
    ├── E05_equipe03_qualidade_dados.pdf
    ├── E07_equipe03_preliminar.pdf
    └── figuras/                        # figuras 1–5 e tabela1_descritivas.csv (geradas por e07_figuras.py)
Como reproduzir
Tratamento (E05): abra codigo/E05_tratamento_dados.ipynb no Google Colab e execute todas as células. O notebook lê as planilhas de dados/brutos/, grava as tabelas em dados/tratados/ e roda os 57 testes de integridade.
Indicadores e figuras (E07):
pip install pandas matplotlib
python codigo/e07_figuras.py dados/tratados relatorio/figuras
Código IBGE (frente 1): python codigo/e08_chave_ibge.py dados — valida a correspondência (13 testes) e grava dados/tratados/municipios_pb_ibge.csv sem alterar as tabelas da E05.
O script lê apenas as tabelas tratadas e não altera nenhum arquivo de entrada.
Ao ler os CSVs, use dtype=str para os códigos SH4, para preservar o zero à esquerda (ex.: "0807").

Portal web
O portal do projeto (painel interativo e Trilha de Preparação para Exportar) está em site/. Ele lê os CSVs de dados/tratados/ e recalcula os indicadores no navegador. Instruções em site/README.md.

Situação e próximos passos
 Entrega 3 — Problema, pergunta e plano de pesquisa
 Entrega 5 — Tratamento e qualidade dos dados (57/57 testes aprovados)
 Entrega 7 — Versão preliminar do relatório
 Ligação da chave municipal ao código IBGE (e08_chave_ibge.py; 48/48 exportadores ligados)
 Reextração do Comex Stat com detalhamento mensal
 RAIS e CNPJ: universo de PMEs, razão de presença exportadora e associação com emprego formal
 Codificação documental das etapas e barreiras e roteiro de preparação para exportar
 Relatório final
Observações
Valores em US$ FOB correntes (nominais). O ano de 2026 é possivelmente parcial (extração em 22/10/2026) e não é comparado diretamente com anos completos.
O Comex Stat atribui a exportação ao município de domicílio fiscal da empresa, que pode diferir do local de produção.
O projeto usa apenas dados públicos e agregados, sem identificação de pessoas ou empresas (LGPD).
