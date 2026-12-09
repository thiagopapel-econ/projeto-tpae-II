import type { Indicadores } from "../lib/indicadores";
import { DATA_EXTRACAO, MUNICIPIOS_PB } from "../lib/indicadores";
import { num, pct, usd } from "../lib/formato";
import { Selo } from "./ui/Selos";

function Kpi({ rotulo, valor, detalhe, destaque = false }: { rotulo: string; valor: string; detalhe: React.ReactNode; destaque?: boolean }) {
  return (
    <div className={`rounded-2xl p-5 shadow-lg shadow-slate-900/10 ring-1 ${destaque ? "bg-royal text-white ring-royal" : "bg-white ring-slate-200"}`}>
      <p className={`text-sm font-medium ${destaque ? "text-blue-100" : "text-slate-600"}`}>{rotulo}</p>
      <p className={`mt-2 text-3xl font-bold tracking-tight tabular-nums ${destaque ? "text-white" : "text-marinho-950"}`}>{valor}</p>
      <p className={`mt-2 text-sm leading-snug ${destaque ? "text-blue-50" : "text-slate-600"}`}>{detalhe}</p>
    </div>
  );
}

export function Hero({ ind }: { ind: Indicadores }) {
  return (
    <>
      <div id="topo" className="relative overflow-hidden bg-marinho-950">
        <div aria-hidden="true" className="absolute inset-0 opacity-30"
          style={{ backgroundImage: "radial-gradient(60rem 30rem at 85% -10%, #2563EB 0%, transparent 60%), radial-gradient(40rem 20rem at 0% 110%, #1E3A8A 0%, transparent 60%)" }} />
        <div className="relative mx-auto max-w-7xl px-4 pb-24 pt-20 sm:px-6 sm:pt-24 lg:px-8 lg:pb-32 lg:pt-28">
          <div className="flex flex-wrap gap-2">
            <Selo tom="escuro">UFPB · Ciências Econômicas</Selo>
            <Selo tom="escuro">CORECON-PB</Selo>
            <Selo tom="escuro">Comex Stat 2021–2026</Selo>
            <Selo tom="escuro">Projeto de extensão · Equipe 03</Selo>
          </div>
          <h1 className="mt-6 max-w-4xl text-4xl font-bold tracking-tight text-white sm:text-5xl lg:text-6xl">
            Onde e o que a Paraíba exporta?
          </h1>
          <p className="mt-4 max-w-3xl text-lg leading-relaxed text-slate-300 sm:text-xl">
            Concentração municipal, setorial e de destinos das exportações paraibanas (2021–2026) como base para o apoio do
            CORECON-PB a pequenas e médias empresas.
          </p>
          <blockquote className="mt-8 max-w-3xl border-l-4 border-royal pl-4 text-slate-200">
            <p className="text-xs font-semibold uppercase tracking-wider text-blue-300">Pergunta de pesquisa</p>
            <p className="mt-1 leading-relaxed">
              Como se distribui a atividade exportadora da Paraíba entre municípios, produtos e destinos no período de 2021 a 2026,
              e quais etapas e barreiras à exportação por pequenas e médias empresas são documentadas nas fontes oficiais e institucionais?
            </p>
          </blockquote>
          <div className="mt-10 flex flex-wrap gap-3">
            <a href="#painel" className="rounded-lg bg-royal px-5 py-3 text-sm font-semibold text-white shadow hover:bg-blue-500">Explorar os dados</a>
            <a href="#pmes" className="rounded-lg bg-white/10 px-5 py-3 text-sm font-semibold text-white ring-1 ring-white/25 hover:bg-white/15">Sou empresário: quero exportar</a>
          </div>
        </div>
      </div>

      <section id="resumo" aria-labelledby="resumo-titulo" className="relative z-10 mx-auto -mt-12 max-w-7xl px-4 sm:px-6 lg:-mt-16 lg:px-8">
        <h2 id="resumo-titulo" className="sr-only">Resumo executivo</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Kpi destaque rotulo="Exportado 2021–2025" valor={usd(ind.total2125)}
            detalhe={<>FOB, dólares correntes. Em 2026: <strong>{usd(ind.total2026)}</strong> (parcial até {DATA_EXTRACAO}).</>} />
          <Kpi rotulo="Municípios exportadores" valor={`${ind.nMunicipios} de ${MUNICIPIOS_PB}`}
            detalhe={<>{pct(ind.pctMunicipiosPB)} dos municípios paraibanos registraram exportação entre 2021 e 2025.</>} />
          <Kpi rotulo="Alta concentração" valor={`CR3 ${pct(ind.municipios.cr3)}`}
            detalhe={<>Municipal (HHI {num(ind.municipios.hhi)}). Produtos: CR3 {pct(ind.produtos.cr3)} (HHI {num(ind.produtos.hhi)}).</>} />
          <Kpi rotulo="Margem extensiva frágil" valor={`${ind.margem.intermitentes.n} de ${ind.nMunicipios}`}
            detalhe={<>municípios exportam de forma intermitente, somando apenas {pct(ind.margem.intermitentes.pct)} do valor.</>} />
        </div>
        <p className="mt-3 text-xs text-slate-500">
          Todos os números desta página são calculados no navegador a partir das tabelas tratadas em <code>dados/tratados/</code> do repositório do projeto.
        </p>
      </section>
    </>
  );
}
