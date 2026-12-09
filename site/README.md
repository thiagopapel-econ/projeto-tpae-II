# Portal "Onde e o que a Paraíba exporta?"

Aplicação web (SPA) do projeto de extensão UFPB × CORECON-PB. Tem duas frentes: um **painel analítico**
para gestores e pesquisadores e a **Trilha de Preparação para Exportar**, voltada a PMEs paraibanas.

**Stack:** React 19 + Vite + TypeScript + Tailwind CSS v4 + Recharts + PapaParse. Testes com Vitest.

## Fonte única de verdade

O site não tem números digitados à mão. `scripts/sync-dados.mjs` copia `../dados/tratados/*.csv` para
`public/dados/` (executado automaticamente antes de `dev`, `build` e `test`). O navegador lê esses CSVs e
`src/lib/indicadores.ts` recalcula todos os indicadores (participações, CR3, HHI, efeito coque, margem
extensiva, destinos), com a mesma lógica de `codigo/e07_figuras.py`.

O arquivo `src/lib/indicadores.test.ts` confere os valores calculados com os publicados no relatório E07
(totais FOB, CR3, HHI, 48/223 municípios, 28 intermitentes = 3,7%, HHI de destinos = 743, América do Sul = 17,6% etc.).

> Nota de fidelidade: o CR3 de produtos calculado sobre os valores exatos é **76,87% (76,9%)**. O E07 publica
> 76,8%, que é a soma das parcelas já arredondadas (32,1 + 26,7 + 18,0). O site mostra 76,9% e explica a diferença.

## Como rodar

```bash
cd site
npm install
npm run dev        # http://localhost:5173
npm test           # teste de fidelidade aos números do relatório
npm run build      # gera dist/ com base /projeto-tpae-II/ (GitHub Pages)
```

## Estrutura

```
site/
├── index.html
├── package.json · vite.config.ts · tsconfig.json
├── scripts/sync-dados.mjs           # copia dados/tratados → public/dados
└── src/
    ├── main.tsx · App.tsx · index.css   # tema: marinho #0F172A/#1E3A8A, royal #2563EB, fundo #F8FAFC
    ├── lib/
    │   ├── dados.ts                 # leitura tipada dos 3 CSVs (colunas = dicionario_dados.csv; SH4 como texto)
    │   ├── indicadores.ts           # CR3, HHI, trajetória, margem extensiva, destinos (espelha e07_figuras.py)
    │   ├── indicadores.test.ts      # teste de fidelidade ao relatório E07
    │   ├── regioes.ts               # país → região (para a América do Sul)
    │   └── formato.ts               # formatação pt-BR (US$ 1,02 bilhão; 2.215)
    ├── conteudo/pme.ts              # etapas da trilha, 6 categorias de barreira, instituições
    └── components/
        ├── Cabecalho · Hero (KPIs) · SecaoPMEs · Metodologia · Rodape
        ├── ui/ (Secao, Selos/EmAtualizacao, CartaoGrafico)
        ├── painel/ (GraficoMunicipios, GraficoProdutos [filtro do coque], GraficoMargem,
        │            GraficoDestinos, TabelaExploratoria, BarrasHorizontais)
        └── pme/ (Trilha [checklist salvo no navegador], Barreiras, Diretorio)
```

O radar de barreiras lê `barreiras_codificadas.csv`, `frequencia_barreiras.csv` e `fontes_pesquisa.csv`
(Frente 3); o teste recalcula a frequência a partir da base codificada.

## Escopo

O portal usa apenas Comex Stat (2021–2026), a malha municipal do IBGE e a codificação documental da Frente 3.
O cruzamento com RAIS e CNPJ foi retirado do escopo da Entrega Final e consta como agenda de continuidade na seção de Metodologia.

## Publicação

`.github/workflows/deploy.yml` roda os testes, compila `site/` e publica `site/dist/` no GitHub Pages
a cada push na `main` (também pode ser disparado manualmente). Pré-requisito único: em
*Settings → Pages*, definir **Source = GitHub Actions**. Endereço: `https://thiagopapel-econ.github.io/projeto-tpae-II/`.
