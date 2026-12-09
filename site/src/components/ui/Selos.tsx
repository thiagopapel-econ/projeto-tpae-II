import type { ReactNode } from "react";

export function Selo({ children, tom = "claro" }: { children: ReactNode; tom?: "claro" | "escuro" }) {
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ring-1 ring-inset ${
      tom === "escuro" ? "bg-white/10 text-white ring-white/25" : "bg-royal-claro text-marinho-900 ring-blue-200"}`}>
      {children}
    </span>
  );
}

