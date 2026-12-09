import { BARREIRAS, ETAPAS } from "../../conteudo/pme";
import { EmAtualizacao } from "../ui/Selos";

const ICONES: Record<string, string> = {
  burocratica: "M7 3h7l5 5v13H7zM14 3v5h5M10 13h6M10 17h6",
  logistica: "M3 7h11v9H3zM14 10h4l3 3v3h-7M7 19a2 2 0 100-4 2 2 0 000 4zM17 19a2 2 0 100-4 2 2 0 000 4z",
  financeira: "M12 3v18M16.5 7.5c0-1.7-2-3-4.5-3s-4.5 1.3-4.5 3 2 2.6 4.5 3 4.5 1.3 4.5 3-2 3-4.5 3-4.5-1.3-4.5-3",
  informacional: "M12 21a9 9 0 100-18 9 9 0 000 18zM12 11v5M12 8h.01",
  regulatoria: "M12 3l7 3v5c0 5-3 8.5-7 10-4-1.5-7-5-7-10V6zM9 12l2 2 4-4",
  capacitacao: "M3 9l9-5 9 5-9 5zM7 11v5c0 1.5 2.2 3 5 3s5-1.5 5-3v-5",
};

export function Barreiras() {
  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-xl font-semibold text-marinho-950">Radar de barreiras documentadas</h3>
          <p className="mt-1 max-w-3xl text-sm text-slate-600">
            Seis categorias de entraves definidas a partir da literatura e da pesquisa da CNI (2025) com empresas exportadoras.
            Os mais citados nacionalmente estão ligados a logística e infraestrutura e a juros elevados, seguidos da burocracia aduaneira.
          </p>
        </div>
        <EmAtualizacao texto="Frequência por categoria: Entrega Final" />
      </div>
      <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {BARREIRAS.map((b) => {
          const etapa = ETAPAS.find((e) => e.id === b.etapa);
          return (
            <li key={b.id} className="flex flex-col rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
              <div className="flex items-center gap-3">
                <span aria-hidden="true" className="grid h-10 w-10 place-items-center rounded-xl bg-royal-claro text-marinho-900">
                  <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d={ICONES[b.id]} /></svg>
                </span>
                <h4 className="font-semibold text-marinho-950">{b.categoria}</h4>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-slate-700">{b.descricao}</p>
              <ul className="mt-3 flex flex-wrap gap-1.5">
                {b.exemplos.map((x) => <li key={x} className="rounded-md bg-slate-100 px-2 py-0.5 text-xs text-slate-700">{x}</li>)}
              </ul>
              <div className="mt-auto pt-4">
                <div className="rounded-lg border border-dashed border-slate-300 px-3 py-2 text-xs text-slate-500">
                  Menções / documentos analisados: <span className="font-semibold">aguardando codificação</span>
                </div>
                {etapa && <p className="mt-2 text-xs text-slate-600">Etapa relacionada na trilha: <strong>{etapa.titulo}</strong></p>}
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
