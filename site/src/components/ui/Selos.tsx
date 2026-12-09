import type { ReactNode } from "react";

export function Selo({ children, tom = "claro" }: { children: ReactNode; tom?: "claro" | "escuro" }) {
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ring-1 ring-inset ${
      tom === "escuro" ? "bg-white/10 text-white ring-white/25" : "bg-royal-claro text-marinho-900 ring-blue-200"}`}>
      {children}
    </span>
  );
}

/** Selo para conteúdos que dependem de bases ainda em extração (RAIS, CNPJ, codificação documental). */
export function EmAtualizacao({ texto = "Em atualização — Entrega Final" }: { texto?: string }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-900 ring-1 ring-inset ring-amber-300">
      <svg aria-hidden="true" viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="1.8">
        <circle cx="8" cy="8" r="6.2" /><path d="M8 4.5V8l2.3 1.5" strokeLinecap="round" />
      </svg>
      {texto}
    </span>
  );
}
