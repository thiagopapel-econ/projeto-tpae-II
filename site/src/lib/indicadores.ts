// Indicadores da pesquisa calculados diretamente das tabelas tratadas.
// Reproduz a lógica de codigo/e07_figuras.py (mesmos agrupamentos e recortes).
import type { Dados, LinhaProduto } from "./dados";
import { regiaoDe } from "./regioes";

export const MUNICIPIOS_PB = 223;
export const SH4_COQUE = "2713";
export const DATA_EXTRACAO = "22/10/2026";

/** Rótulos curtos usados nas figuras do relatório (e07_figuras.py). */
export const NOMES_SH4: Record<string, string> = {
  "2713": "Coque de petróleo",
  "6402": "Calçados de borracha/plástico",
  "1701": "Açúcar de cana",
  "2207": "Álcool etílico ≥ 80% vol",
  "2516": "Granito e pedras de cantaria",
  "0807": "Melões, melancias e mamões",
  "2009": "Sucos de frutas",
  "6404": "Calçados com parte superior têxtil",
};

export interface Parcela {
  chave: string;
  rotulo: string;
  fob: number;
  pct: number;
  outros?: boolean;
  destaque?: boolean;
}

const soma = (xs: number[]) => xs.reduce((a, b) => a + b, 0);

function agrupar<T>(linhas: T[], chave: (l: T) => string, valor: (l: T) => number) {
  const m = new Map<string, number>();
  for (const l of linhas) m.set(chave(l), (m.get(chave(l)) ?? 0) + valor(l));
  return [...m.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
}

/** Índice Hirschman-Herfindahl (0–10.000) a partir de participações em %. */
export const hhi = (pcts: number[]) => soma(pcts.map((p) => p * p));
/** Razão de concentração dos k maiores (em %). */
export const crk = (pcts: number[], k = 3) => soma([...pcts].sort((a, b) => b - a).slice(0, k));

export function faixaHHI(v: number): "baixa" | "moderada" | "alta" {
  return v < 1500 ? "baixa" : v <= 2500 ? "moderada" : "alta";
}

function ranking(pares: [string, number][], total: number, topo: number, sufixoOutros: string,
  rotulo: (k: string) => string = (k) => k, destaques = 3): Parcela[] {
  const top: Parcela[] = pares.slice(0, topo).map(([k, v], i) => ({
    chave: k, rotulo: rotulo(k), fob: v, pct: (100 * v) / total, destaque: i < destaques,
  }));
  const resto = pares.slice(topo);
  if (resto.length) {
    const v = soma(resto.map((p) => p[1]));
    top.push({ chave: "outros", rotulo: `Outros ${resto.length} ${sufixoOutros}`, fob: v,
      pct: (100 * v) / total, destaque: false, outros: true });
  }
  return top;
}

export function descricaoCurta(sh4: string, descricao: string) {
  return NOMES_SH4[sh4] ?? (descricao.length > 42 ? `${descricao.slice(0, 40).trim()}…` : descricao);
}

export function concentracaoProdutos(linhas: LinhaProduto[], excluirCoque: boolean) {
  const base = excluirCoque ? linhas.filter((l) => l.sh4 !== SH4_COQUE) : linhas;
  const total = soma(base.map((l) => l.valor_fob_usd));
  const descr = new Map(base.map((l) => [l.sh4, l.descricao_sh4]));
  const pares = agrupar(base, (l) => l.sh4, (l) => l.valor_fob_usd);
  const pcts = pares.map(([, v]) => (100 * v) / total);
  return {
    total,
    n: pares.length,
    cr3: crk(pcts),
    hhi: hhi(pcts),
    ranking: ranking(pares, total, 6, "produtos SH4",
      (k) => `${descricaoCurta(k, descr.get(k) ?? k)} (${k})`),
    descricoes: descr,
  };
}

export function calcularIndicadores(d: Dados) {
  const { produto, pais, consolidado } = d;
  const total2125 = soma(produto.map((l) => l.valor_fob_usd));
  const total2026 = soma(pais.map((l) => l.valor_fob_usd));

  // --- Municípios (Figura 1)
  const mun = agrupar(produto, (l) => l.municipio_nome, (l) => l.valor_fob_usd);
  const pctMun = mun.map(([, v]) => (100 * v) / total2125);
  const municipios = {
    n: mun.length,
    cr3: crk(pctMun),
    hhi: hhi(pctMun),
    ranking: ranking(mun, total2125, 7, "municípios"),
  };
  const mun2026 = new Set(pais.map((l) => l.municipio_chave)).size;

  // --- Produtos (Figura 2), com e sem coque
  const produtos = concentracaoProdutos(produto, false);
  const produtosSemCoque = concentracaoProdutos(produto, true);

  // --- Trajetória anual (Figura 3)
  const anos = [...new Set(produto.map((l) => l.ano))].sort();
  const trajetoria = anos.map((ano) => {
    const doAno = produto.filter((l) => l.ano === ano);
    const coque = soma(doAno.filter((l) => l.sh4 === SH4_COQUE).map((l) => l.valor_fob_usd));
    const total = soma(doAno.map((l) => l.valor_fob_usd));
    return { ano, coque, demais: total - coque, total };
  });
  const t0 = trajetoria[0], tN = trajetoria[trajetoria.length - 1];
  const variacaoSemCoque = 100 * (tN.demais / t0.demais - 1);
  const variacaoTotal = 100 * (tN.total / t0.total - 1);

  // --- Margem extensiva (Figura 4)
  const comRegistro = consolidado.filter((c) => c.fob_total_2021_2025 != null);
  const grupos = [
    { grupo: "1 ano", min: 1, max: 1 },
    { grupo: "2 anos", min: 2, max: 2 },
    { grupo: "3–4 anos", min: 3, max: 4 },
    { grupo: "5 anos", min: 5, max: 5 },
  ].map((g) => {
    const membros = comRegistro.filter((c) => {
      const a = c.anos_com_registro_2021_2025 ?? 0;
      return a >= g.min && a <= g.max;
    });
    const fob = soma(membros.map((c) => c.fob_total_2021_2025 ?? 0));
    return { ...g, n: membros.length, fob, pct: 0, membros };
  });
  const fobGrupos = soma(grupos.map((g) => g.fob));
  grupos.forEach((g) => (g.pct = (100 * g.fob) / fobGrupos));
  const intermitentes = grupos.filter((g) => g.max < 5);
  const regulares = grupos.find((g) => g.min === 5)!;
  const margem = {
    grupos,
    regulares: { n: regulares.n, pct: regulares.pct },
    intermitentes: {
      n: soma(intermitentes.map((g) => g.n)),
      pct: soma(intermitentes.map((g) => g.pct)),
      umOuDois: soma(grupos.filter((g) => g.max <= 2).map((g) => g.n)),
      semRegistro2026: comRegistro.filter((c) => (c.anos_com_registro_2021_2025 ?? 0) < 5 && c.fob_2026 == null).length,
      lista: comRegistro
        .filter((c) => (c.anos_com_registro_2021_2025 ?? 0) < 5)
        .sort((a, b) => (b.fob_total_2021_2025 ?? 0) - (a.fob_total_2021_2025 ?? 0)),
    },
    umProduto: comRegistro.filter((c) => c.n_produtos_sh4_2021_2025 === 1).length,
  };

  // --- Destinos 2026 (Figura 5)
  const dest = agrupar(pais, (l) => l.pais, (l) => l.valor_fob_usd);
  const pctDest = dest.map(([, v]) => (100 * v) / total2026);
  const porRegiao = agrupar(pais, (l) => regiaoDe(l.pais), (l) => l.valor_fob_usd)
    .map(([regiao, fob]) => ({ regiao, fob, pct: (100 * fob) / total2026 }));
  const cg = consolidado.find((c) => c.municipio_chave === "campina grande|pb");
  const nPaisesPorMun = consolidado.filter((c) => c.n_paises_2026 != null).map((c) => c.n_paises_2026!);
  const destinos = {
    n: dest.length,
    hhi: hhi(pctDest),
    cr5: crk(pctDest, 5),
    ranking: ranking(dest, total2026, 8, "países", (k) => k, 0),
    todos: dest.map(([p, v]) => ({ pais: p, fob: v, pct: (100 * v) / total2026, regiao: regiaoDe(p) })),
    porRegiao,
    americaDoSul: porRegiao.find((r) => r.regiao === "América do Sul")?.pct ?? 0,
    campinaGrande: { pct: cg?.part_estado_fob_2026_pct ?? 0, nPaises: cg?.n_paises_2026 ?? 0 },
    municipiosUmPais: nPaisesPorMun.filter((n) => n === 1).length,
  };

  return {
    total2125,
    total2026,
    nMunicipios: municipios.n,
    pctMunicipiosPB: (100 * municipios.n) / MUNICIPIOS_PB,
    mun2026,
    nObsProduto: produto.length,
    nObsPais: pais.length,
    municipios,
    produtos,
    produtosSemCoque,
    trajetoria,
    variacaoSemCoque,
    variacaoTotal,
    margem,
    destinos,
  };
}

export type Indicadores = ReturnType<typeof calcularIndicadores>;
