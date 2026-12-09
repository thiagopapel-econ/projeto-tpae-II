export function Rodape() {
  return (
    <footer className="border-t border-white/10 bg-marinho-950 text-slate-400">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 text-sm sm:px-6 md:grid-cols-3 lg:px-8">
        <div>
          <p className="font-semibold text-white">Equipe 03 · Ciências Econômicas · UFPB</p>
          <p className="mt-2">Thiago Fernandes Ferreira de Oliveira<br />Matheus Lima Fonseca<br />Matheus Guilherme da Silva Lima</p>
          <p className="mt-2">Orientação: Prof. Alessio Tony Cavalcanti de Almeida</p>
        </div>
        <div>
          <p className="font-semibold text-white">Projeto aplicado de extensão</p>
          <p className="mt-2">Técnicas de Pesquisa e Análise Econômica II (PSAE00320) · Turma 01 · 2026.2</p>
          <p className="mt-2">Demandante: Conselho Regional de Economia da Paraíba (CORECON-PB) — Eixo central 7 (Empreendedorismo e novas oportunidades de atuação de pequenos/médios negócios na Paraíba).</p>
        </div>
        <div>
          <p className="font-semibold text-white">Dados e privacidade</p>
          <p className="mt-2">Fonte: Comex Stat/MDIC, extração em 22/10/2026. Apenas dados públicos e agregados, sem identificação de pessoas ou empresas (LGPD).</p>
          <p className="mt-2"><a className="text-blue-300 hover:underline" href="https://github.com/thiagopapel-econ/projeto-tpae-II" target="_blank" rel="noopener noreferrer">github.com/thiagopapel-econ/projeto-tpae-II ↗</a></p>
        </div>
      </div>
    </footer>
  );
}
