// Converte relatorio/fonte/E10_equipe03_final.html em PDF (Chromium headless via Playwright), grava a cópia com o
// nome exigido no SIGAA e confere se o corpo do texto (Introdução a Considerações finais) tem de 12 a 20 páginas.
// Uso: python codigo/e10_relatorio_final.py && node codigo/e10_html_para_pdf.mjs   (a conferência usa o pdftotext, do poppler)
import { createRequire } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { copyFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import path from 'node:path';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const html = path.join(raiz, 'relatorio', 'fonte', 'E10_equipe03_final.html');
const pdf = path.join(raiz, 'relatorio', 'E10_equipe03_final.pdf');
const copiaSigaa = path.join(raiz, 'relatorio', 'E07_equipe03_relatorio_final.pdf');

const browser = await chromium.launch();
const page = await browser.newPage();
await page.goto(pathToFileURL(html).href, { waitUntil: 'networkidle' });
await page.pdf({ path: pdf, preferCSSPageSize: true, printBackground: true, tagged: true, outline: true });
await browser.close();
copyFileSync(pdf, copiaSigaa);

// Extensão do corpo do texto: da página da "1 INTRODUÇÃO" até a anterior às "REFERÊNCIAS" (que começam em nova página).
const paginas = execFileSync('pdftotext', ['-layout', pdf, '-'], { encoding: 'utf8' }).split('\f');
const achar = (re) => paginas.findIndex((t) => re.test(t));
const ini = achar(/^\s*1 INTRODUÇÃO\s*$/m);
const fim = achar(/^\s*REFERÊNCIAS\s*$/m);
if (ini < 0 || fim < 0) throw new Error('Não encontrei a Introdução ou as Referências no PDF.');
const corpo = fim - ini;
console.log(`PDF gravado em ${path.relative(raiz, pdf)} e ${path.relative(raiz, copiaSigaa)}; ` +
  `${paginas.filter((t) => t.trim()).length} páginas no total; corpo do texto: ${corpo} páginas (p. ${ini + 1}–${fim}).`);
if (corpo < 12 || corpo > 20) {
  console.error('Corpo do texto fora do intervalo de 12 a 20 páginas exigido pelo guia.');
  process.exit(1);
}
