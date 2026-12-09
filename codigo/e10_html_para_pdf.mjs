// Converte relatorio/fonte/E10_equipe03_final.html em relatorio/E10_equipe03_final.pdf (Chromium headless via Playwright).
// Uso: python codigo/e10_relatorio_final.py && node codigo/e10_html_para_pdf.mjs
import { createRequire } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';
import path from 'node:path';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const html = path.join(raiz, 'relatorio', 'fonte', 'E10_equipe03_final.html');
const pdf = path.join(raiz, 'relatorio', 'E10_equipe03_final.pdf');

const browser = await chromium.launch();
const page = await browser.newPage();
await page.goto(pathToFileURL(html).href, { waitUntil: 'networkidle' });
await page.pdf({ path: pdf, preferCSSPageSize: true, printBackground: true, tagged: true, outline: true });
await browser.close();
console.log(`PDF gravado em ${path.relative(raiz, pdf)}`);
