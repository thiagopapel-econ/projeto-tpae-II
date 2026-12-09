import type { ReactNode } from "react";

export function Secao({ id, sobretitulo, titulo, intro, children, escura = false }: {
  id: string; sobretitulo: string; titulo: string; intro?: ReactNode; children: ReactNode; escura?: boolean;
}) {
  return (
    <section id={id} aria-labelledby={`${id}-titulo`}
      className={escura ? "bg-marinho-950 text-slate-200" : ""}>
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
        <p className={`text-sm font-semibold uppercase tracking-wider ${escura ? "text-blue-300" : "text-royal"}`}>
          {sobretitulo}
        </p>
        <h2 id={`${id}-titulo`}
          className={`mt-2 text-3xl font-bold tracking-tight sm:text-4xl ${escura ? "text-white" : "text-marinho-950"}`}>
          {titulo}
        </h2>
        {intro && <div className={`mt-4 max-w-3xl text-lg leading-relaxed ${escura ? "text-slate-300" : "text-slate-600"}`}>{intro}</div>}
        <div className="mt-10">{children}</div>
      </div>
    </section>
  );
}
