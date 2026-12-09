// Copia as tabelas tratadas da Entrega 5 (../dados/tratados) para public/dados.
// A pasta dados/tratados continua sendo a única fonte de verdade: nada é editado aqui.
import { copyFileSync, mkdirSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const raiz = dirname(dirname(fileURLToPath(import.meta.url)));
const origem = join(raiz, "..", "dados", "tratados");
const destino = join(raiz, "public", "dados");
mkdirSync(destino, { recursive: true });
const csvs = readdirSync(origem).filter((f) => f.endsWith(".csv"));
for (const f of csvs) copyFileSync(join(origem, f), join(destino, f));
console.log(`sync-dados: ${csvs.length} CSV copiados de dados/tratados → site/public/dados`);
