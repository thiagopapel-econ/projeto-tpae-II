import type { Indicadores } from "../../lib/indicadores";
import { num, pct, usd } from "../../lib/formato";
import { CartaoGrafico, FONTE_COMEX, TabelaSimples } from "../ui/CartaoGrafico";
import { BarrasHorizontais, COR } from "./BarrasHorizontais";

export function GraficoDestinos({ ind }: { ind: Indicadores }) {
  const d = ind.destinos;
  const regioes = d.porRegiao;
  return (
    <CartaoGrafico numero={4}
      titulo={`Em 2026, nenhum destino passa de 17% e o HHI de destinos é de apenas ${num(d.hhi)} pontos`}
      subtitulo={<>{usd(ind.total2026)} exportados para {d.n} países até {"22/10/2026"} · cinco maiores destinos = {pct(d.cr5)} · concentração baixa (HHI &lt; 1.500)</>}
      tabela={<TabelaSimples cabecalho={["País", "Região", "FOB 2026", "Participação"]}
        linhas={d.todos.map((p) => [p.pais, p.regiao, usd(p.fob), pct(p.pct)])} />}
      nota={<>Período parcial (extração em 22/10/2026), não comparável a anos completos. A base de 2026 não liga produto a
        destino. A diversificação depende sobretudo de Campina Grande ({pct(d.campinaGrande.pct)} do valor; {d.campinaGrande.nPaises} países);
        {" "}{d.municipiosUmPais} dos {ind.mun2026} municípios exportaram para um único país.</>}
      fonte={<>{FONTE_COMEX} n = {ind.nObsPais} observações município × país; {d.n} países; {ind.mun2026} municípios.</>}>
      <div className="grid gap-6 lg:grid-cols-5">
        <div className="lg:col-span-3">
          <BarrasHorizontais dados={d.ranking} rotuloTotal="do FOB 2026" larguraEixo={130} cor={COR.primaria}
            ariaLabel={`Destinos 2026: ${d.ranking.map((p) => `${p.rotulo} ${pct(p.pct)}`).join("; ")}`} />
        </div>
        <div className="lg:col-span-2">
          <h4 className="text-sm font-semibold text-slate-700">FOB 2026 por região de destino</h4>
          <ul className="mt-3 space-y-2.5">
            {regioes.map((r) => {
              const as = r.regiao === "América do Sul";
              return (
                <li key={r.regiao}>
                  <div className="flex justify-between text-sm">
                    <span className={as ? "font-semibold text-marinho-950" : "text-slate-700"}>{r.regiao}</span>
                    <span className="font-semibold tabular-nums text-slate-800">{pct(r.pct)}</span>
                  </div>
                  <div className="mt-1 h-2 rounded-full bg-slate-100">
                    <div className="h-2 rounded-full" style={{ width: `${(r.pct / regioes[0].pct) * 100}%`, background: as ? COR.destaque : COR.neutra }} />
                  </div>
                </li>
              );
            })}
          </ul>
          <div className="mt-4 rounded-xl border-l-4 border-marinho-900 bg-blue-50/60 p-3 text-sm text-slate-700">
            <strong className="text-marinho-950">América do Sul: {pct(d.americaDoSul)}.</strong> Mercados próximos já acessados por
            empresas paraibanas — porta de entrada natural para ações de primeira exportação.
          </div>
        </div>
      </div>
    </CartaoGrafico>
  );
}
