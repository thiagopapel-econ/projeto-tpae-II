import { Bar, BarChart, Cell, LabelList, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import type { Parcela } from "../../lib/indicadores";
import { pct, usd, usdInteiro } from "../../lib/formato";

export const COR = {
  destaque: "#1E3A8A",
  primaria: "#2563EB",
  neutra: "#94A3B8",
  coque: "#EA580C",
  grade: "#E2E8F0",
  texto: "#334155",
};

function Dica({ active, payload, total }: {
  active?: boolean; payload?: { payload: Parcela }[]; total: string;
}) {
  if (!active || !payload?.length) return null;
  const p = payload[0].payload;
  return (
    <div className="max-w-xs rounded-lg bg-marinho-950 px-3 py-2 text-xs text-white shadow-lg">
      <p className="font-semibold">{p.rotulo}</p>
      <p className="mt-1 tabular-nums">{pct(p.pct)} {total}</p>
      <p className="tabular-nums text-slate-300">{usd(p.fob)} · {usdInteiro(p.fob)}</p>
    </div>
  );
}

/** Barras horizontais de participação (%), com rótulo direto ao fim de cada barra. */
export function BarrasHorizontais({ dados, rotuloTotal, larguraEixo = 190, corDestaque = COR.destaque, cor = COR.primaria,
  ariaLabel }: {
  dados: Parcela[]; rotuloTotal: string; larguraEixo?: number; corDestaque?: string; cor?: string; ariaLabel: string;
}) {
  const max = Math.max(...dados.map((d) => d.pct));
  return (
    <div role="img" aria-label={ariaLabel} style={{ height: Math.max(220, dados.length * 38 + 30) }}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={dados} layout="vertical" margin={{ top: 0, right: 56, bottom: 0, left: 0 }} barCategoryGap={6}>
          <XAxis type="number" hide domain={[0, max * 1.08]} />
          <YAxis type="category" dataKey="rotulo" width={larguraEixo} tickLine={false} axisLine={false}
            tick={{ fontSize: 12, fill: COR.texto }} interval={0} />
          <Tooltip cursor={{ fill: "#F1F5F9" }} content={<Dica total={rotuloTotal} />} />
          <Bar dataKey="pct" radius={[0, 4, 4, 0]} isAnimationActive={false}>
            {dados.map((d) => (
              <Cell key={d.chave} fill={d.outros ? COR.neutra : d.destaque ? corDestaque : cor} />
            ))}
            <LabelList dataKey="pct" position="right" formatter={(v: unknown) => pct(Number(v))}
              style={{ fontSize: 12, fill: COR.texto, fontWeight: 600 }} />
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
