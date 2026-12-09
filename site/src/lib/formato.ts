// Formatação numérica em pt-BR (vírgula decimal, ponto de milhar).
const nf = (casas: number) =>
  new Intl.NumberFormat("pt-BR", { minimumFractionDigits: casas, maximumFractionDigits: casas });

export const num = (v: number, casas = 0) => nf(casas).format(v);
export const pct = (v: number, casas = 1) => `${num(v, casas)}%`;

/** US$ 1,02 bilhão · US$ 88,2 milhões · US$ 539,3 mil · US$ 234 */
export function usd(v: number, casas?: number): string {
  const a = Math.abs(v);
  if (a >= 1e9) {
    const x = v / 1e9;
    return `US$ ${num(x, casas ?? 2)} ${x >= 2 ? "bilhões" : "bilhão"}`;
  }
  if (a >= 1e6) {
    const x = v / 1e6;
    return `US$ ${num(x, casas ?? 1)} ${x >= 2 ? "milhões" : "milhão"}`;
  }
  if (a >= 1e3) return `US$ ${num(v / 1e3, casas ?? 1)} mil`;
  return `US$ ${num(v)}`;
}

export const usdInteiro = (v: number) => `US$ ${num(v)}`;
export const milhoes = (v: number, casas = 1) => num(v / 1e6, casas);
