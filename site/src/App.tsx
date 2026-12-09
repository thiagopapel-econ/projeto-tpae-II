import { useEffect, useMemo, useState } from "react";
import { carregarDados, type Dados } from "./lib/dados";
import { calcularIndicadores } from "./lib/indicadores";
import { Cabecalho } from "./components/Cabecalho";
import { Hero } from "./components/Hero";
import { Secao } from "./components/ui/Secao";
import { GraficoMunicipios } from "./components/painel/GraficoMunicipios";
import { GraficoProdutos } from "./components/painel/GraficoProdutos";
import { GraficoMargem } from "./components/painel/GraficoMargem";
import { GraficoDestinos } from "./components/painel/GraficoDestinos";
import { TabelaExploratoria } from "./components/painel/TabelaExploratoria";
import { SecaoPMEs } from "./components/SecaoPMEs";
import { Metodologia } from "./components/Metodologia";
import { Rodape } from "./components/Rodape";

export default function App() {
  const [dados, setDados] = useState<Dados | null>(null);
  const [erro, setErro] = useState<string | null>(null);
  useEffect(() => { carregarDados().then(setDados).catch((e: Error) => setErro(e.message)); }, []);
  const ind = useMemo(() => (dados ? calcularIndicadores(dados) : null), [dados]);

  return (
    <>
      <Cabecalho />
      <main id="conteudo">
        {erro && <div role="alert" className="mx-auto mt-10 max-w-3xl rounded-xl bg-red-50 p-4 text-red-800 ring-1 ring-red-200">Não foi possível carregar as tabelas tratadas: {erro}</div>}
        {!ind && !erro && <div className="grid min-h-[60vh] place-items-center text-slate-500" aria-live="polite">Carregando as tabelas tratadas…</div>}
        {ind && dados && (
          <>
            <Hero ind={ind} />
            <Secao id="painel" sobretitulo="Painel interativo de dados" titulo="Onde e o que a Paraíba exporta"
              intro={<>Concentração por município, produto e destino. Passe o cursor sobre as barras para ver valores em US$, use <em>Ver tabela</em> para
                os números de cada gráfico e consulte as bases completas na tabela exploratória.</>}>
              <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
                <GraficoMunicipios ind={ind} />
                <GraficoMargem ind={ind} />
                <div className="min-w-0 xl:col-span-2"><GraficoProdutos ind={ind} /></div>
                <div className="min-w-0 xl:col-span-2"><GraficoDestinos ind={ind} /></div>
                <div className="min-w-0 xl:col-span-2"><TabelaExploratoria dados={dados} /></div>
              </div>
            </Secao>
            <div className="bg-white"><SecaoPMEs dados={dados} /></div>
            <Metodologia ind={ind} />
          </>
        )}
      </main>
      <Rodape />
    </>
  );
}
