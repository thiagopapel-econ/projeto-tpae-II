import { useState } from "react";
import { Bar, BarChart, CartesianGrid, LabelList, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import type { Indicadores } from "../../lib/indicadores";
import { milhoes, num, pct, usd } from "../../lib/formato";
import { CartaoGrafico, FONTE_COMEX, TabelaSimples } from "../ui/CartaoGrafico";
import { BarrasHorizontais, COR } from "./BarrasHorizontais";

function DicaAno({ active, payload, label, semCoque }: {
  active?: boolean; label?: number; semCoque: boolean;
  payload?: { payload: { demais: number; coque: number; total: number } }[];
}) {
  if (!active || !payload?.length) return null;
  const d = payload[0].payload;
  return (
    <div className="rounded-lg bg-marinho-950 px-3 py-2 text-xs text-white shadow-lg tabular-nums">
      <p className="font-semibold">{label}</p>
      <p className="mt-1"><span className="mr-1 inline-block h-2 w-2 rounded-sm bg-royal" />Demais produtos: {usd(d.demais)}</p>
      {!semCoque && <>
        <p><span className="mr-1 inline-block h-2 w-2 rounded-sm bg-coque" />Coque (SH4 2713): {usd(d.coque)}</p>
        <p className="mt-1 border-t border-white/20 pt-1 font-semibold">Total: {usd(d.total)}</p>
      </>}
    </div>
  );
}

export function GraficoProdutos({ ind }: { ind: Indicadores }) {
  const [semCoque, setSemCoque] = useState(false);
  const c = semCoque ? ind.produtosSemCoque : ind.produtos;
  const t0 = ind.trajetoria[0], tN = ind.trajetoria[ind.trajetoria.length - 1];
  const serie = ind.trajetoria.map((t) => ({ ...t, rotuloTopo: semCoque ? milhoes(t.demais) : milhoes(t.total) }));
  const minDemais = Math.min(...ind.trajetoria.map((t) => t.demais));
  const maxDemais = Math.max(...ind.trajetoria.map((t) => t.demais));

  const controle = (
    <div className="flex flex-wrap items-center gap-3">
      <div role="radiogroup" aria-label="Recorte setorial da pauta" className="inline-flex rounded-full bg-slate-100 p-1 ring-1 ring-slate-200">
        {([[false, "Total Estadual (com Coque)"], [true, "Ex-Coque (Núcleo Produtivo Local)"]] as const).map(([v, r]) => (
          <button key={r} type="button" role="radio" aria-checked={semCoque === v} onClick={() => setSemCoque(v)}
            className={`rounded-full px-4 py-1.5 text-sm font-semibold transition ${semCoque === v
              ? (v ? "bg-coque text-white shadow" : "bg-marinho-900 text-white shadow")
              : "text-slate-700 hover:bg-white"}`}>
            {r}
          </button>
        ))}
      </div>
      <span className="text-sm text-slate-600 tabular-nums">
        {c.n} produtos SH4 · CR3 {pct(c.cr3)} · HHI {num(c.hhi)}
      </span>
    </div>
  );

  return (
    <CartaoGrafico numero={2}
      titulo={semCoque
        ? `Sem o coque, a pauta é estável e cresceu ${pct(ind.variacaoSemCoque)} entre ${t0.ano} e ${tN.ano}`
        : `Coque de petróleo, calçados e açúcar somam ${pct(ind.produtos.cr3)} da pauta`}
      subtitulo={semCoque
        ? <>Excluído o SH4 2713, as exportações ficam entre US$ {milhoes(minDemais)} e {milhoes(maxDemais)} milhões por ano — mas a concentração por produto <em>aumenta</em> (HHI {num(ind.produtosSemCoque.hhi)}).</>
        : <>A queda do total desde 2022 ({usd(ind.trajetoria[1].total)} → {usd(tN.total)}) é, em grande parte, a trajetória de um único produto registrado em Cabedelo.</>}
      controles={controle}
      tabela={<div className="space-y-6">
        <TabelaSimples cabecalho={["Produto (SH4)", "FOB 2021–2025", "Participação"]}
          linhas={c.ranking.map((p) => [p.rotulo, usd(p.fob), pct(p.pct)])} />
        <TabelaSimples cabecalho={["Ano", "Demais produtos", "Coque (2713)", "Total"]}
          linhas={ind.trajetoria.map((t) => [String(t.ano), usd(t.demais), usd(t.coque), usd(t.total)])} />
      </div>}
      nota={<>A visão <strong>Ex-Coque (Núcleo Produtivo Local)</strong> é um recorte setorial: exclui o SH4 2713 (coque de
        petróleo), registrado inteiramente em Cabedelo e ligado à operação portuária, para isolar a dinâmica do restante da pauta.
        Em ambas as visões, todos os valores monetários estão em <strong>US$ FOB correntes (nominais)</strong>, sem deflator nem ajuste cambial.{" "}
        CR3 de produtos calculado sobre os valores exatos das tabelas tratadas ({pct(ind.produtos.cr3, 2)}); o relatório
        preliminar informa 76,8%, que corresponde à soma das parcelas já arredondadas (32,1 + 26,7 + 18,0).</>}
      fonte={<>{FONTE_COMEX} n = {ind.produtos.n} posições SH4 com registro.</>}>
      <div className="grid gap-6 lg:grid-cols-2">
        <div>
          <h4 className="mb-2 text-sm font-semibold text-slate-700">
            Participação no FOB 2021–2025 {semCoque && <span className="font-normal text-slate-500">(recalculada sem o coque)</span>}
          </h4>
          <BarrasHorizontais dados={c.ranking} rotuloTotal="do FOB 2021–2025" larguraEixo={200}
            ariaLabel={`Ranking de produtos SH4: ${c.ranking.map((p) => `${p.rotulo} ${pct(p.pct)}`).join("; ")}`} />
        </div>
        <div>
          <h4 className="mb-2 text-sm font-semibold text-slate-700">Trajetória anual (US$ milhões FOB)</h4>
          <div role="img" className="h-72" aria-label={`Trajetória anual: ${ind.trajetoria.map((t) =>
            `${t.ano}: demais ${milhoes(t.demais)}, coque ${milhoes(t.coque)} milhões`).join("; ")}`}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={serie} margin={{ top: 22, right: 8, bottom: 0, left: -8 }}>
                <CartesianGrid vertical={false} stroke={COR.grade} />
                <XAxis dataKey="ano" tickLine={false} axisLine={{ stroke: "#CBD5E1" }} tick={{ fontSize: 12, fill: COR.texto }} />
                <YAxis tickLine={false} axisLine={false} tick={{ fontSize: 11, fill: "#64748B" }}
                  tickFormatter={(v: number) => num(v / 1e6)} domain={[0, semCoque ? 200e6 : 300e6]} />
                <Tooltip cursor={{ fill: "#F1F5F9" }} content={<DicaAno semCoque={semCoque} />} />
                <Legend verticalAlign="bottom" iconType="square" wrapperStyle={{ fontSize: 12 }} />
                <Bar dataKey="demais" name="Demais produtos" stackId="a" fill={COR.primaria} stroke="#fff" strokeWidth={1}
                  isAnimationActive={false} radius={semCoque ? [4, 4, 0, 0] : [0, 0, 0, 0]}>
                  {semCoque && <LabelList dataKey="rotuloTopo" position="top" style={{ fontSize: 11, fill: COR.texto, fontWeight: 600 }} />}
                </Bar>
                {!semCoque && (
                  <Bar dataKey="coque" name="Coque de petróleo (SH4 2713)" stackId="a" fill={COR.coque} stroke="#fff" strokeWidth={1}
                    radius={[4, 4, 0, 0]} isAnimationActive={false}>
                    <LabelList dataKey="rotuloTopo" position="top" style={{ fontSize: 11, fill: COR.texto, fontWeight: 600 }} />
                  </Bar>
                )}
              </BarChart>
            </ResponsiveContainer>
          </div>
          <p className="mt-2 rounded-lg bg-slate-50 px-3 py-2 text-sm text-slate-700">
            {semCoque
              ? <>Demais produtos: {usd(t0.demais)} em {t0.ano} → {usd(tN.demais)} em {tN.ano} (<strong className="text-marinho-900">+{pct(ind.variacaoSemCoque)}</strong>).</>
              : <>Total: {usd(t0.total)} em {t0.ano} → {usd(tN.total)} em {tN.ano} ({pct(ind.variacaoTotal)}). Coque em 2022: {usd(ind.trajetoria[1].coque)}; em {tN.ano}: {usd(tN.coque)}.</>}
          </p>
        </div>
      </div>
    </CartaoGrafico>
  );
}
