import { Bar, BarChart, Cell, LabelList, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import type { Indicadores } from "../../lib/indicadores";
import { num, pct, usd } from "../../lib/formato";
import { CartaoGrafico, FONTE_COMEX, TabelaSimples } from "../ui/CartaoGrafico";
import { COR } from "./BarrasHorizontais";

type G = Indicadores["margem"]["grupos"][number];

function Dica({ active, payload }: { active?: boolean; payload?: { payload: G }[] }) {
  if (!active || !payload?.length) return null;
  const g = payload[0].payload;
  return (
    <div className="max-w-xs rounded-lg bg-marinho-950 px-3 py-2 text-xs text-white shadow-lg tabular-nums">
      <p className="font-semibold">{g.grupo} com registro</p>
      <p className="mt-1">{g.n} municípios · {pct(g.pct)} do FOB · {usd(g.fob)}</p>
      <p className="mt-1 text-slate-300">{g.membros.slice(0, 6).map((m) => m.municipio_nome).join(", ")}{g.membros.length > 6 ? "…" : ""}</p>
    </div>
  );
}

function Painel({ dados, campo, titulo, fmt }: { dados: G[]; campo: "n" | "pct"; titulo: string; fmt: (v: number) => string }) {
  const max = Math.max(...dados.map((d) => d[campo]));
  return (
    <div>
      <h4 className="mb-1 text-sm font-semibold text-slate-700">{titulo}</h4>
      <div className="h-52">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={dados} layout="vertical" margin={{ top: 0, right: 48, bottom: 0, left: 0 }} barCategoryGap={8}>
            <XAxis type="number" hide domain={[0, max * 1.1]} />
            <YAxis type="category" dataKey="grupo" width={68} tickLine={false} axisLine={false} tick={{ fontSize: 12, fill: COR.texto }} />
            <Tooltip cursor={{ fill: "#F1F5F9" }} content={<Dica />} />
            <Bar dataKey={campo} radius={[0, 4, 4, 0]} isAnimationActive={false}>
              {dados.map((d) => <Cell key={d.grupo} fill={d.min === 5 ? COR.neutra : COR.primaria} />)}
              <LabelList dataKey={campo} position="right" formatter={(v: unknown) => fmt(Number(v))}
                style={{ fontSize: 12, fill: COR.texto, fontWeight: 600 }} />
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

export function GraficoMargem({ ind }: { ind: Indicadores }) {
  const m = ind.margem;
  return (
    <CartaoGrafico numero={3}
      titulo={`${m.intermitentes.n} dos ${ind.nMunicipios} municípios exportam de forma intermitente e somam apenas ${pct(m.intermitentes.pct)} do valor`}
      subtitulo="Anos com registro de exportação entre 2021 e 2025: número de municípios × participação no FOB do período"
      tabela={<TabelaSimples cabecalho={["Anos com registro", "Municípios", "FOB 2021–2025", "Participação"]}
        linhas={m.grupos.map((g) => [g.grupo, String(g.n), usd(g.fob), pct(g.pct)])} />}
      nota={<>“Anos com registro” conta os anos com valor FOB positivo. A base não informa porte nem número de empresas:
        a intermitência pode refletir uma única operação. Confirmar o perfil das empresas exigiria dados por empresa (RAIS e CNPJ), fora do escopo desta pesquisa.</>}
      fonte={<>{FONTE_COMEX} n = {ind.nMunicipios} municípios.</>}>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-xl bg-blue-50 p-4 ring-1 ring-blue-100">
          <p className="text-xs font-semibold uppercase tracking-wide text-marinho-900">Intermitentes (1 a 4 anos)</p>
          <p className="mt-1 text-3xl font-bold text-marinho-950 tabular-nums">{m.intermitentes.n} <span className="text-base font-medium text-slate-600">municípios</span></p>
          <p className="text-sm text-slate-700 tabular-nums">{pct(m.intermitentes.pct)} do valor exportado</p>
        </div>
        <div className="rounded-xl bg-slate-50 p-4 ring-1 ring-slate-200">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-600">Regulares (5 anos)</p>
          <p className="mt-1 text-3xl font-bold text-marinho-950 tabular-nums">{m.regulares.n} <span className="text-base font-medium text-slate-600">municípios</span></p>
          <p className="text-sm text-slate-700 tabular-nums">{pct(m.regulares.pct)} do valor exportado</p>
        </div>
      </div>
      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <Painel dados={m.grupos} campo="n" titulo="Nº de municípios" fmt={(v) => num(v)} />
        <Painel dados={m.grupos} campo="pct" titulo="Participação no FOB 2021–2025" fmt={(v) => pct(v)} />
      </div>
      <div className="mt-4 rounded-xl border-l-4 border-royal bg-blue-50/60 p-4 text-sm leading-relaxed text-slate-700">
        <p className="font-semibold text-marinho-950">Oportunidade de retenção de PMEs</p>
        <p className="mt-1">
          {m.intermitentes.umOuDois} municípios exportaram em apenas um ou dois anos, e {m.intermitentes.semRegistro2026} dos {m.intermitentes.n} intermitentes
          não têm registro em 2026 até a extração. {m.umProduto} municípios exportaram um único produto SH4. É o público natural
          para ações de <strong>manutenção no mercado externo</strong>, além das de primeira entrada.
        </p>
        <details className="mt-2">
          <summary className="cursor-pointer font-medium text-royal">Ver os {m.intermitentes.n} municípios intermitentes</summary>
          <ul className="mt-2 grid gap-x-4 gap-y-1 text-xs sm:grid-cols-2">
            {m.intermitentes.lista.map((c) => (
              <li key={c.municipio_chave} className="tabular-nums">
                <strong className="text-slate-800">{c.municipio_nome}</strong> — {c.anos_com_registro_2021_2025} ano(s), {usd(c.fob_total_2021_2025 ?? 0)}
                {c.produto_principal_sh4 && <span className="text-slate-500"> · SH4 {c.produto_principal_sh4}</span>}
              </li>
            ))}
          </ul>
        </details>
      </div>
    </CartaoGrafico>
  );
}
