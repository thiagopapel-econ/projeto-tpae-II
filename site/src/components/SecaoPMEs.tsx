import { Secao } from "./ui/Secao";
import { EmAtualizacao } from "./ui/Selos";
import { Trilha } from "./pme/Trilha";
import { Barreiras } from "./pme/Barreiras";
import { Diretorio } from "./pme/Diretorio";
import type { Dados } from "../lib/dados";

export function SecaoPMEs({ dados }: { dados: Dados }) {
  return (
    <Secao id="pmes" sobretitulo="Portal das PMEs" titulo="Trilha de Preparação para Exportar"
      intro={<>Exportar tem um <strong>custo fixo de entrada</strong> que não depende do volume vendido: habilitação, adequação a normas,
        busca de compradores, logística e câmbio. Ele pesa mais sobre empresas menores. Boa parte desse custo é
        <strong> informação</strong> — saber quais etapas cumprir, quais documentos reunir e quais apoios existem. Esta trilha reúne isso em um só lugar.</>}>
      <div className="space-y-16">
        <Trilha />
        <Barreiras dados={dados} />
        <Diretorio />
        <div className="rounded-2xl border border-dashed border-amber-300 bg-amber-50/40 p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 className="text-lg font-semibold text-marinho-950">Universo de PMEs por município e setor</h3>
            <EmAtualizacao />
          </div>
          <p className="mt-2 max-w-3xl text-sm leading-relaxed text-slate-700">
            Nesta área serão publicados, após o cruzamento com a <strong>RAIS</strong> e o <strong>cadastro aberto de CNPJ</strong>:
            o número de PMEs em setores comercializáveis por município, a <strong>razão de presença exportadora</strong> e os
            indicadores de emprego e remuneração formais — somente em contagens agregadas, sem identificar empresas (LGPD).
          </p>
          <div className="mt-4 grid gap-3 sm:grid-cols-3" aria-hidden="true">
            {["PMEs em setores comercializáveis", "Razão de presença exportadora", "Vínculos formais e remuneração"].map((t) => (
              <div key={t} className="rounded-xl bg-white p-4 ring-1 ring-slate-200">
                <p className="text-xs font-medium text-slate-500">{t}</p>
                <div className="mt-3 h-7 w-24 animate-pulse rounded bg-slate-200 motion-reduce:animate-none" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </Secao>
  );
}
