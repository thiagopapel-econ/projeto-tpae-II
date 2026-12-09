import { useMemo, useState } from "react";
import { ARQUIVOS, type Dados } from "../../lib/dados";
import { num, usdInteiro } from "../../lib/formato";

type Aba = "produto" | "pais" | "consolidado" | "ibge";

interface Coluna { chave: string; rotulo: string; tipo: "texto" | "usd" | "num" | "pct" | "dec" | "bool" }

const COLUNAS: Record<Aba, Coluna[]> = {
  produto: [
    { chave: "municipio_nome", rotulo: "Município", tipo: "texto" },
    { chave: "sh4", rotulo: "SH4", tipo: "texto" },
    { chave: "descricao_sh4", rotulo: "Descrição SH4", tipo: "texto" },
    { chave: "ano", rotulo: "Ano", tipo: "texto" },
    { chave: "valor_fob_usd", rotulo: "FOB (US$)", tipo: "usd" },
    { chave: "kg_liquido", rotulo: "Kg líquido", tipo: "num" },
    { chave: "preco_medio_usd_kg", rotulo: "US$/kg", tipo: "dec" },
    { chave: "part_produto_no_municipio_ano_pct", rotulo: "% no município/ano", tipo: "pct" },
  ],
  pais: [
    { chave: "municipio_nome", rotulo: "Município", tipo: "texto" },
    { chave: "pais", rotulo: "País", tipo: "texto" },
    { chave: "valor_fob_usd", rotulo: "FOB 2026 (US$)", tipo: "usd" },
    { chave: "kg_liquido", rotulo: "Kg líquido", tipo: "num" },
    { chave: "preco_medio_usd_kg", rotulo: "US$/kg", tipo: "dec" },
    { chave: "part_pais_no_municipio_pct", rotulo: "% no município", tipo: "pct" },
    { chave: "part_no_total_estado_2026_pct", rotulo: "% no estado", tipo: "pct" },
  ],
  consolidado: [
    { chave: "rank_fob_2021_2025", rotulo: "Rank", tipo: "texto" },
    { chave: "municipio_nome", rotulo: "Município", tipo: "texto" },
    { chave: "codigo_ibge", rotulo: "Cód. IBGE", tipo: "texto" },
    { chave: "fob_total_2021_2025", rotulo: "FOB 2021–2025 (US$)", tipo: "usd" },
    { chave: "part_estado_fob_2021_2025_pct", rotulo: "% estado", tipo: "pct" },
    { chave: "anos_com_registro_2021_2025", rotulo: "Anos c/ registro", tipo: "texto" },
    { chave: "n_produtos_sh4_2021_2025", rotulo: "Nº SH4", tipo: "texto" },
    { chave: "produto_principal_sh4", rotulo: "SH4 principal", tipo: "texto" },
    { chave: "fob_2026", rotulo: "FOB 2026 (US$)", tipo: "usd" },
    { chave: "n_paises_2026", rotulo: "Nº países 2026", tipo: "texto" },
    { chave: "pais_principal_2026", rotulo: "País principal 2026", tipo: "texto" },
  ],
  ibge: [
    { chave: "codigo_ibge", rotulo: "Cód. IBGE", tipo: "texto" },
    { chave: "municipio_nome_ibge", rotulo: "Município (IBGE)", tipo: "texto" },
    { chave: "municipio_nome_comex", rotulo: "Nome no Comex Stat", tipo: "texto" },
    { chave: "exportador_2021_2025", rotulo: "Exportou 2021–2025", tipo: "bool" },
    { chave: "exportador_2026", rotulo: "Exportou 2026", tipo: "bool" },
    { chave: "fob_total_2021_2025", rotulo: "FOB 2021–2025 (US$)", tipo: "usd" },
    { chave: "anos_com_registro_2021_2025", rotulo: "Anos c/ registro", tipo: "texto" },
    { chave: "fob_2026", rotulo: "FOB 2026 (US$)", tipo: "usd" },
  ],
};

const ABAS: { id: Aba; rotulo: string; descricao: string }[] = [
  { id: "produto", rotulo: "Município × SH4 × ano (2021–2025)", descricao: "Uma linha por município, produto SH4 e ano com registro." },
  { id: "pais", rotulo: "Município × país (2026)", descricao: "Uma linha por município e país de destino em 2026 (período parcial)." },
  { id: "consolidado", rotulo: "Consolidado por município", descricao: "Uma linha por município exportador. Vazio = sem registro (não é zero)." },
  { id: "ibge", rotulo: "Todos os 223 municípios (IBGE)", descricao: "Uma linha por município paraibano, com código IBGE e presença exportadora — pronta para futuros cruzamentos com outras bases municipais." },
];

const BUSCA: Record<Aba, string[]> = {
  produto: ["municipio_nome", "sh4", "descricao_sh4"],
  pais: ["municipio_nome", "pais"],
  consolidado: ["municipio_nome", "codigo_ibge", "produto_principal_sh4", "produto_principal_descricao", "pais_principal_2026"],
  ibge: ["municipio_nome_ibge", "municipio_nome_comex", "codigo_ibge"],
};

const POR_PAGINA = 15;
const normalizar = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

function formatar(v: unknown, tipo: Coluna["tipo"]) {
  if (tipo !== "bool" && (v == null || v === "")) return <span className="text-slate-400" title="Sem registro">—</span>;
  const n = Number(v);
  switch (tipo) {
    case "usd": return usdInteiro(n);
    case "num": return num(n);
    case "pct": return `${num(n, 2)}%`;
    case "dec": return num(n, 2);
    case "bool": return v === true
      ? <span className="font-semibold text-marinho-900">Sim</span>
      : <span className="text-slate-400">Não</span>;
    default: return String(v);
  }
}

export function TabelaExploratoria({ dados }: { dados: Dados }) {
  const [aba, setAba] = useState<Aba>("produto");
  const [busca, setBusca] = useState("");
  const [ordem, setOrdem] = useState<{ chave: string; desc: boolean }>({ chave: "valor_fob_usd", desc: true });
  const [pagina, setPagina] = useState(0);
  const [ano, setAno] = useState<string>("todos");

  const cols = COLUNAS[aba];
  const linhas = dados[aba] as unknown as Record<string, unknown>[];

  const filtradas = useMemo(() => {
    const q = normalizar(busca.trim());
    let r = linhas;
    if (aba === "produto" && ano !== "todos") r = r.filter((l) => String(l.ano) === ano);
    if (q) r = r.filter((l) => BUSCA[aba].some((k) => l[k] != null && normalizar(String(l[k])).includes(q)));
    const { chave, desc } = ordem;
    return [...r].sort((a, b) => {
      const x = a[chave], y = b[chave];
      if (x == null && y == null) return 0;
      if (x == null) return 1;
      if (y == null) return -1;
      const c = typeof x === "number" && typeof y === "number" ? x - y : String(x).localeCompare(String(y), "pt-BR");
      return desc ? -c : c;
    });
  }, [linhas, busca, ordem, aba, ano]);

  const paginas = Math.max(1, Math.ceil(filtradas.length / POR_PAGINA));
  const pag = Math.min(pagina, paginas - 1);
  const visiveis = filtradas.slice(pag * POR_PAGINA, (pag + 1) * POR_PAGINA);
  const somaFob = filtradas.reduce((s, l) => s + (Number(l[aba === "consolidado" || aba === "ibge" ? "fob_total_2021_2025" : "valor_fob_usd"]) || 0), 0);

  const trocarAba = (a: Aba) => {
    setAba(a); setPagina(0); setAno("todos");
    setOrdem(a === "ibge" ? { chave: "codigo_ibge", desc: false }
      : { chave: a === "consolidado" ? "fob_total_2021_2025" : "valor_fob_usd", desc: true });
  };
  const ordenar = (chave: string) => {
    setOrdem((o) => ({ chave, desc: o.chave === chave ? !o.desc : true })); setPagina(0);
  };

  return (
    <div className="min-w-0 rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Tabela exploratória</p>
          <h3 className="mt-1 text-lg font-semibold text-marinho-950">Consulte as bases tratadas por município, código SH4 ou país</h3>
          <p className="mt-1 text-sm text-slate-600">{ABAS.find((a) => a.id === aba)!.descricao}</p>
        </div>
        <a href={`${import.meta.env.BASE_URL}dados/${ARQUIVOS[aba]}`} download
          className="inline-flex items-center gap-2 rounded-lg bg-marinho-900 px-3 py-2 text-sm font-semibold text-white hover:bg-marinho-950">
          <svg aria-hidden="true" viewBox="0 0 20 20" className="h-4 w-4" fill="currentColor"><path d="M10 3a1 1 0 011 1v7.6l2.3-2.3a1 1 0 111.4 1.4l-4 4a1 1 0 01-1.4 0l-4-4a1 1 0 111.4-1.4L9 11.6V4a1 1 0 011-1zM4 15a1 1 0 011 1v1h10v-1a1 1 0 112 0v2a1 1 0 01-1 1H4a1 1 0 01-1-1v-2a1 1 0 011-1z" /></svg>
          Baixar CSV
        </a>
      </div>

      <div role="tablist" aria-label="Base de dados" className="mt-5 flex flex-wrap gap-2">
        {ABAS.map((a) => (
          <button key={a.id} role="tab" type="button" aria-selected={aba === a.id} onClick={() => trocarAba(a.id)}
            className={`rounded-full px-4 py-1.5 text-sm font-medium ring-1 transition ${
              aba === a.id ? "bg-royal text-white ring-royal" : "bg-white text-slate-700 ring-slate-200 hover:bg-slate-50"}`}>
            {a.rotulo}
          </button>
        ))}
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-3">
        <label className="relative min-w-0 flex-1 basis-60">
          <span className="sr-only">Buscar</span>
          <svg aria-hidden="true" viewBox="0 0 20 20" className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" fill="currentColor"><path fillRule="evenodd" d="M9 3.5a5.5 5.5 0 103.4 9.8l3.1 3.2a.8.8 0 101.1-1.1l-3.1-3.2A5.5 5.5 0 009 3.5zM5 9a4 4 0 118 0 4 4 0 01-8 0z" clipRule="evenodd" /></svg>
          <input type="search" value={busca} onChange={(e) => { setBusca(e.target.value); setPagina(0); }}
            placeholder={aba === "pais" ? "Ex.: Campina Grande, Espanha…" : aba === "ibge" ? "Ex.: Patos, 2504009…" : "Ex.: Cabedelo, 0807, calçado…"}
            className="w-full rounded-lg border-0 py-2 pl-9 pr-3 text-sm text-slate-800 ring-1 ring-slate-300 placeholder:text-slate-400 focus:ring-2 focus:ring-royal" />
        </label>
        {aba === "produto" && (
          <label className="text-sm text-slate-700">
            <span className="mr-2">Ano</span>
            <select value={ano} onChange={(e) => { setAno(e.target.value); setPagina(0); }}
              className="rounded-lg border-0 py-2 pl-3 pr-8 text-sm ring-1 ring-slate-300 focus:ring-2 focus:ring-royal">
              <option value="todos">Todos</option>
              {[2021, 2022, 2023, 2024, 2025].map((a) => <option key={a} value={a}>{a}</option>)}
            </select>
          </label>
        )}
        <p className="text-sm text-slate-600 tabular-nums" aria-live="polite">
          {num(filtradas.length)} linha(s) · FOB somado: {usdInteiro(somaFob)}
        </p>
      </div>

      <div className="mt-4 overflow-x-auto">
        <table className="w-full min-w-[720px] text-left text-sm">
          <thead>
            <tr className="border-b border-slate-200">
              {cols.map((c) => {
                const ativo = ordem.chave === c.chave;
                return (
                  <th key={c.chave} scope="col" aria-sort={ativo ? (ordem.desc ? "descending" : "ascending") : "none"}
                    className={`py-2 pr-3 text-xs font-semibold uppercase tracking-wide text-slate-500 ${c.tipo !== "texto" ? "text-right" : ""}`}>
                    <button type="button" onClick={() => ordenar(c.chave)} className="inline-flex items-center gap-1 hover:text-marinho-900">
                      {c.rotulo}<span aria-hidden="true" className={ativo ? "text-royal" : "text-slate-300"}>{ativo ? (ordem.desc ? "▼" : "▲") : "↕"}</span>
                    </button>
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {visiveis.map((l, i) => (
              <tr key={i} className="border-b border-slate-100 hover:bg-slate-50">
                {cols.map((c) => (
                  <td key={c.chave} className={`py-2 pr-3 ${c.tipo !== "texto" ? "text-right tabular-nums" : ""} ${
                    c.chave === "descricao_sh4" ? "max-w-xs truncate" : "whitespace-nowrap"} ${c.chave === "municipio_nome" ? "font-medium text-slate-800" : ""}`}
                    title={c.chave === "descricao_sh4" ? String(l[c.chave]) : undefined}>
                    {formatar(l[c.chave], c.tipo)}
                  </td>
                ))}
              </tr>
            ))}
            {!visiveis.length && (
              <tr><td colSpan={cols.length} className="py-8 text-center text-slate-500">Nenhum registro encontrado para “{busca}”.</td></tr>
            )}
          </tbody>
        </table>
      </div>

      <nav aria-label="Paginação" className="mt-4 flex items-center justify-between text-sm">
        <button type="button" disabled={pag === 0} onClick={() => setPagina(pag - 1)}
          className="rounded-lg px-3 py-1.5 font-medium text-royal ring-1 ring-slate-200 disabled:cursor-not-allowed disabled:opacity-40">← Anterior</button>
        <span className="text-slate-600 tabular-nums">Página {pag + 1} de {paginas}</span>
        <button type="button" disabled={pag >= paginas - 1} onClick={() => setPagina(pag + 1)}
          className="rounded-lg px-3 py-1.5 font-medium text-royal ring-1 ring-slate-200 disabled:cursor-not-allowed disabled:opacity-40">Próxima →</button>
      </nav>
    </div>
  );
}
