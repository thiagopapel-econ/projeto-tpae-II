import { useEffect, useState } from "react";
import { ETAPAS } from "../../conteudo/pme";

const CHAVE = "tpae-trilha-v1";

/** Checklist interativo; o progresso fica salvo só neste navegador (localStorage), sem envio de dados. */
export function Trilha() {
  const [feitos, setFeitos] = useState<Record<string, boolean>>(() => {
    try { return JSON.parse(localStorage.getItem(CHAVE) ?? "{}"); } catch { return {}; }
  });
  const [aberta, setAberta] = useState<string>(ETAPAS[0].id);
  useEffect(() => { try { localStorage.setItem(CHAVE, JSON.stringify(feitos)); } catch { /* modo privado */ } }, [feitos]);

  const total = ETAPAS.reduce((s, e) => s + e.itens.length, 0);
  const marcados = Object.values(feitos).filter(Boolean).length;
  const progresso = Math.round((100 * marcados) / total);

  return (
    <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200 sm:p-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h3 className="text-xl font-semibold text-marinho-950">Checklist: do mercado interno à primeira exportação</h3>
          <p className="mt-1 text-sm text-slate-600">Marque o que sua empresa já resolveu. O progresso fica salvo apenas neste navegador.</p>
        </div>
        <div className="w-full sm:w-64">
          <div className="flex justify-between text-sm"><span className="font-medium text-slate-700">Seu progresso</span>
            <span className="font-semibold tabular-nums text-marinho-900">{marcados}/{total} · {progresso}%</span></div>
          <div className="mt-1 h-2.5 rounded-full bg-slate-100" role="progressbar" aria-valuenow={progresso} aria-valuemin={0} aria-valuemax={100} aria-label="Progresso da trilha">
            <div className="h-2.5 rounded-full bg-royal transition-all" style={{ width: `${progresso}%` }} />
          </div>
          {marcados > 0 && <button type="button" onClick={() => setFeitos({})} className="mt-1 text-xs text-slate-500 underline hover:text-slate-700">Reiniciar</button>}
        </div>
      </div>

      <ol className="mt-6 space-y-3">
        {ETAPAS.map((e, i) => {
          const feitosEtapa = e.itens.filter((_, j) => feitos[`${e.id}-${j}`]).length;
          const completa = feitosEtapa === e.itens.length;
          const expandida = aberta === e.id;
          return (
            <li key={e.id} className={`rounded-xl ring-1 ${completa ? "bg-blue-50/50 ring-blue-200" : "ring-slate-200"}`}>
              <h4>
                <button type="button" onClick={() => setAberta(expandida ? "" : e.id)} aria-expanded={expandida} aria-controls={`etapa-${e.id}`}
                  className="flex w-full items-center gap-4 p-4 text-left">
                  <span aria-hidden="true" className={`grid h-9 w-9 shrink-0 place-items-center rounded-full text-sm font-bold ${
                    completa ? "bg-royal text-white" : "bg-marinho-950 text-white"}`}>
                    {completa ? "✓" : i + 1}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-semibold text-marinho-950">{e.titulo}</span>
                    <span className="block text-xs text-slate-500 tabular-nums">{feitosEtapa} de {e.itens.length} itens</span>
                  </span>
                  <svg aria-hidden="true" viewBox="0 0 20 20" className={`h-5 w-5 text-slate-400 transition ${expandida ? "rotate-180" : ""}`} fill="currentColor"><path d="M5.3 7.3a1 1 0 011.4 0L10 10.6l3.3-3.3a1 1 0 111.4 1.4l-4 4a1 1 0 01-1.4 0l-4-4a1 1 0 010-1.4z" /></svg>
                </button>
              </h4>
              {expandida && (
                <div id={`etapa-${e.id}`} className="border-t border-slate-100 px-4 pb-4 pt-3 sm:pl-17">
                  <p className="text-sm leading-relaxed text-slate-700">{e.resumo}</p>
                  <ul className="mt-3 space-y-2">
                    {e.itens.map((item, j) => {
                      const k = `${e.id}-${j}`;
                      return (
                        <li key={k}>
                          <label className="flex cursor-pointer items-start gap-3 rounded-lg p-1.5 text-sm hover:bg-slate-50">
                            <input type="checkbox" checked={!!feitos[k]} onChange={(ev) => setFeitos((f) => ({ ...f, [k]: ev.target.checked }))}
                              className="mt-0.5 h-4 w-4 rounded border-slate-300 accent-royal" />
                            <span className={feitos[k] ? "text-slate-500 line-through" : "text-slate-800"}>{item}</span>
                          </label>
                        </li>
                      );
                    })}
                  </ul>
                  <p className="mt-3 flex flex-wrap gap-2 text-xs">
                    <span className="font-semibold text-slate-600">Onde buscar:</span>
                    {e.onde.map((o) => (
                      <a key={o.url} href={o.url} target="_blank" rel="noopener noreferrer" className="font-medium text-royal underline-offset-2 hover:underline">
                        {o.rotulo} ↗
                      </a>
                    ))}
                  </p>
                </div>
              )}
            </li>
          );
        })}
      </ol>
    </div>
  );
}
