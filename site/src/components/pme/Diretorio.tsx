import { INSTITUICOES } from "../../conteudo/pme";

export function Diretorio() {
  return (
    <div>
      <h3 className="text-xl font-semibold text-marinho-950">Diretório de apoio institucional</h3>
      <p className="mt-1 max-w-3xl text-sm text-slate-600">
        Os instrumentos existem, mas estão fragmentados entre instituições. Comece por aqui.
      </p>
      <ul className="mt-6 grid gap-4 md:grid-cols-2">
        {INSTITUICOES.map((i) => (
          <li key={i.sigla}>
            <a href={i.url} target="_blank" rel="noopener noreferrer"
              className="group flex h-full flex-col rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200 transition hover:ring-royal">
              <span className="flex items-baseline justify-between gap-3">
                <span className="text-lg font-bold text-marinho-950">{i.sigla}</span>
                <span aria-hidden="true" className="text-royal transition group-hover:translate-x-0.5">↗</span>
              </span>
              <span className="text-xs text-slate-500">{i.nome}</span>
              <span className="mt-3 text-sm leading-relaxed text-slate-700">{i.papel}</span>
              <span className="mt-3 truncate text-xs font-medium text-royal">{i.url.replace(/^https?:\/\//, "")}</span>
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
