import { useId, useState, type ReactNode } from "react";

/** Moldura padrão de figura: título, subtítulo, controles, gráfico, tabela alternativa e fonte. */
export function CartaoGrafico({ numero, titulo, subtitulo, controles, children, tabela, nota, fonte }: {
  numero: number; titulo: string; subtitulo?: ReactNode; controles?: ReactNode; children: ReactNode;
  tabela?: ReactNode; nota?: ReactNode; fonte?: ReactNode;
}) {
  const [verTabela, setVerTabela] = useState(false);
  const id = useId();
  return (
    <figure className="flex h-full min-w-0 flex-col rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200 sm:p-6" aria-labelledby={`${id}-t`}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Gráfico {numero}</p>
          <h3 id={`${id}-t`} className="mt-1 text-lg font-semibold leading-snug text-marinho-950">{titulo}</h3>
          {subtitulo && <p className="mt-1 text-sm text-slate-600">{subtitulo}</p>}
        </div>
        {tabela && (
          <button type="button" onClick={() => setVerTabela((v) => !v)} aria-expanded={verTabela}
            className="shrink-0 rounded-lg px-3 py-1.5 text-sm font-medium text-royal ring-1 ring-slate-200 hover:bg-slate-50">
            {verTabela ? "Ver gráfico" : "Ver tabela"}
          </button>
        )}
      </div>
      {controles && <div className="mt-4">{controles}</div>}
      <div className="mt-4 flex-1">{verTabela && tabela ? tabela : children}</div>
      {(nota || fonte) && (
        <figcaption className="mt-4 space-y-1 border-t border-slate-100 pt-3 text-xs leading-relaxed text-slate-500">
          {nota && <p><span className="font-semibold text-slate-600">Nota: </span>{nota}</p>}
          {fonte && <p><span className="font-semibold text-slate-600">Fonte: </span>{fonte}</p>}
        </figcaption>
      )}
    </figure>
  );
}

export function TabelaSimples({ cabecalho, linhas }: { cabecalho: string[]; linhas: ReactNode[][] }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-sm">
        <thead><tr className="border-b border-slate-200 text-xs uppercase tracking-wide text-slate-500">
          {cabecalho.map((c, i) => <th key={c} scope="col" className={`py-2 pr-3 font-semibold ${i > 0 ? "text-right" : ""}`}>{c}</th>)}
        </tr></thead>
        <tbody>{linhas.map((l, i) => (
          <tr key={i} className="border-b border-slate-100 last:border-0">
            {l.map((c, j) => <td key={j} className={`py-2 pr-3 ${j > 0 ? "text-right tabular-nums" : "text-slate-800"}`}>{c}</td>)}
          </tr>))}
        </tbody>
      </table>
    </div>
  );
}

export const FONTE_COMEX = "Elaboração própria (Equipe 03/UFPB) com dados do Comex Stat/MDIC, extração em 22/10/2026, tratados na Entrega 5. Valores em US$ FOB correntes.";
