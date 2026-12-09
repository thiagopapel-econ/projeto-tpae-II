import type { Indicadores } from "../../lib/indicadores";
import { num, pct, usd } from "../../lib/formato";
import { CartaoGrafico, FONTE_COMEX, TabelaSimples } from "../ui/CartaoGrafico";
import { BarrasHorizontais } from "./BarrasHorizontais";

export function GraficoMunicipios({ ind }: { ind: Indicadores }) {
  const m = ind.municipios;
  return (
    <CartaoGrafico numero={1}
      titulo={`Três municípios concentram ${pct(m.cr3)} do valor exportado`}
      subtitulo={<>Participação no FOB acumulado da Paraíba, 2021–2025 · CR3 = {pct(m.cr3)} · HHI = {num(m.hhi)} pontos (concentração moderada, próxima do limiar de 2.500)</>}
      tabela={<TabelaSimples cabecalho={["Município", "FOB 2021–2025", "Participação"]}
        linhas={m.ranking.map((p) => [p.rotulo, usd(p.fob), pct(p.pct)])} />}
      nota={<>O Comex Stat atribui a exportação ao <strong>município de domicílio fiscal</strong> da empresa exportadora,
        que pode diferir do local de produção. O peso de Cabedelo reflete a função portuária e o registro de grandes empresas,
        não necessariamente a produção local.</>}
      fonte={<>{FONTE_COMEX} n = {m.n} municípios; {num(ind.nObsProduto)} observações município × produto × ano.</>}>
      <BarrasHorizontais dados={m.ranking} rotuloTotal="do FOB 2021–2025" larguraEixo={150}
        ariaLabel={`Ranking de municípios: ${m.ranking.map((p) => `${p.rotulo} ${pct(p.pct)}`).join("; ")}`} />
      <p className="mt-2 text-xs text-slate-500">
        <span className="mr-1 inline-block h-2.5 w-2.5 rounded-sm bg-marinho-900 align-middle" />Três maiores (CR3)
        <span className="ml-4 mr-1 inline-block h-2.5 w-2.5 rounded-sm bg-royal align-middle" />Demais municípios do top 7
        <span className="ml-4 mr-1 inline-block h-2.5 w-2.5 rounded-sm bg-neutro-barra align-middle" />Agregado
      </p>
    </CartaoGrafico>
  );
}
