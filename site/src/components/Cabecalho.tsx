import { useEffect, useState } from "react";

const LINKS = [
  { href: "#resumo", rotulo: "Resumo" },
  { href: "#painel", rotulo: "Painel de dados" },
  { href: "#pmes", rotulo: "Trilha para PMEs" },
  { href: "#metodologia", rotulo: "Metodologia" },
];

export function Cabecalho() {
  const [aberto, setAberto] = useState(false);
  const [rolou, setRolou] = useState(false);
  useEffect(() => {
    const f = () => setRolou(window.scrollY > 8);
    f(); window.addEventListener("scroll", f, { passive: true });
    return () => window.removeEventListener("scroll", f);
  }, []);
  return (
    <header className={`sticky top-0 z-40 bg-marinho-950/95 backdrop-blur transition-shadow ${rolou ? "shadow-lg shadow-black/10" : ""}`}>
      <a href="#conteudo" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:rounded focus:bg-white focus:px-3 focus:py-2 focus:text-marinho-950">
        Pular para o conteúdo
      </a>
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <a href="#topo" className="flex items-center gap-3 text-white">
          <span aria-hidden="true" className="grid h-9 w-9 place-items-center rounded-lg bg-royal">
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="white" strokeWidth="2.4" strokeLinecap="round"><path d="M5 19v-6M10 19V7M15 19v-4M20 19V10" /></svg>
          </span>
          <span className="leading-tight">
            <span className="block text-sm font-bold">Onde e o que a Paraíba exporta?</span>
            <span className="block text-xs text-slate-400">UFPB · CORECON-PB</span>
          </span>
        </a>
        <nav aria-label="Seções" className="hidden md:block">
          <ul className="flex gap-1">
            {LINKS.map((l) => (
              <li key={l.href}><a href={l.href} className="rounded-lg px-3 py-2 text-sm font-medium text-slate-300 hover:bg-white/10 hover:text-white">{l.rotulo}</a></li>
            ))}
          </ul>
        </nav>
        <button type="button" className="rounded-lg p-2 text-slate-200 hover:bg-white/10 md:hidden" aria-expanded={aberto}
          aria-controls="menu-movel" aria-label={aberto ? "Fechar menu" : "Abrir menu"} onClick={() => setAberto((v) => !v)}>
          <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            {aberto ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
          </svg>
        </button>
      </div>
      {aberto && (
        <nav id="menu-movel" aria-label="Seções" className="border-t border-white/10 md:hidden">
          <ul className="space-y-1 px-4 py-3">
            {LINKS.map((l) => (
              <li key={l.href}><a href={l.href} onClick={() => setAberto(false)} className="block rounded-lg px-3 py-2 text-slate-200 hover:bg-white/10">{l.rotulo}</a></li>
            ))}
          </ul>
        </nav>
      )}
    </header>
  );
}
