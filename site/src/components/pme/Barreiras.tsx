import { BARREIRAS, ETAPAS } from "../../conteudo/pme";
import type { Dados, LinhaBarreira } from "../../lib/dados";
import { num, pct } from "../../lib/formato";

const REPO = "https://github.com/thiagopapel-econ/projeto-tpae-II/blob/main";

const ICONES: Record<string, string> = {
  burocratica: "M7 3h7l5 5v13H7zM14 3v5h5M10 13h6M10 17h6",
  logistica: "M3 7h11v9H3zM14 10h4l3 3v3h-7M7 19a2 2 0 100-4 2 2 0 000 4zM17 19a2 2 0 100-4 2 2 0 000 4z",
  financeira: "M12 3v18M16.5 7.5c0-1.7-2-3-4.5-3s-4.5 1.3-4.5 3 2 2.6 4.5 3 4.5 1.3 4.5 3-2 3-4.5 3-4.5-1.3-4.5-3",
  informacional: "M12 21a9 9 0 100-18 9 9 0 000 18zM12 11v5M12 8h.01",
  regulatoria: "M12 3l7 3v5c0 5-3 8.5-7 10-4-1.5-7-5-7-10V6zM9 12l2 2 4-4",
  capacitacao: "M3 9l9-5 9 5-9 5zM7 11v5c0 1.5 2.2 3 5 3s5-1.5 5-3v-5",
};

/** Marcador da base do percentual (as bases da CNI diferem e não são comparáveis). */
const MARCA_BASE: Record<string, string> = {
  "Total de empresas pesquisadas": "",
  "Empresas que enfrentaram barreiras nos mercados de destino": "¹",
  "Empresas que não utilizaram instrumentos de financiamento": "²",
};

function Medidor({ rotulo, valor, max, texto, cor }: { rotulo: string; valor: number; max: number; texto: string; cor: string }) {
  return (
    <div>
      <div className="flex justify-between text-xs"><span className="text-slate-600">{rotulo}</span>
        <span className="font-semibold tabular-nums text-slate-800">{texto}</span></div>
      <div className="mt-1 h-2 rounded-full bg-slate-100">
        <div className="h-2 rounded-full" style={{ width: `${(100 * valor) / max}%`, background: cor }} />
      </div>
    </div>
  );
}

function Registro({ r }: { r: LinhaBarreira }) {
  return (
    <li className="text-xs leading-snug">
      <details className="group">
        <summary className="cursor-pointer list-none text-slate-800 marker:hidden">
          <span className="mr-1 font-mono text-[10px] text-slate-400">{r.id_registro}</span>
          {r.barreira_ou_etapa}
          {r.percentual_citado != null && (
            <span className="ml-1 font-semibold tabular-nums text-marinho-900">{pct(r.percentual_citado)}{MARCA_BASE[r.base_do_percentual]}</span>
          )}
          <span aria-hidden="true" className="ml-1 text-royal group-open:hidden">+</span>
        </summary>
        <div className="mt-1.5 space-y-1 rounded-lg bg-slate-50 p-2 text-slate-600">
          <p><span className="font-semibold">Evidência:</span> “{r.trecho_evidencia}”</p>
          <p><span className="font-semibold">Onde:</span> {r.instituicao} · {r.localizacao_no_documento}</p>
          <p><span className="font-semibold">O que fazer:</span> {r.solucao_ou_ferramenta}</p>
          <p className="text-slate-500">{r.tipo_evidencia}{r.percentual_citado != null && ` · base: ${r.base_do_percentual.toLowerCase()}`}</p>
        </div>
      </details>
    </li>
  );
}

export function Barreiras({ dados }: { dados: Dados }) {
  const freq = new Map(dados.frequencia.map((f) => [f.categoria, f]));
  const f0 = dados.frequencia[0];
  const N = f0.total_mencoes, NF = f0.total_fontes_com_registro, ND = f0.total_documentos_analisados;
  const maxPart = Math.max(...dados.frequencia.map((f) => f.participacao_pct));
  const nCni = dados.barreiras.filter((b) => b.entra_na_frequencia === "Sim" && b.id_fonte === "CNI01").length;
  const semOcorrencia = dados.fontes.filter((f) => f.registros_codificados === 0).map((f) => f.id_fonte);

  return (
    <div>
      <div className="max-w-3xl">
        <h3 className="text-xl font-semibold text-marinho-950">Radar de barreiras documentadas</h3>
        <p className="mt-1 text-sm text-slate-600">
          Codificação de {ND} documentos do Sebrae, da ApexBrasil, do Siscomex e da CNI: {num(dados.barreiras.length)} registros,
          dos quais <strong>{N} barreiras e necessidades de preparação</strong> entram na contagem. As{" "}
          {dados.barreiras.length - N} etapas operacionais dos manuais do Siscomex ficam de fora, porque descrevem obrigações, não dificuldades.
          Clique em cada registro para ver a evidência e a solução indicada.
        </p>
      </div>

      <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {BARREIRAS.map((b) => {
          const f = freq.get(b.categoria);
          const etapa = ETAPAS.find((e) => e.id === b.etapa);
          const regs = dados.barreiras.filter((r) => r.categoria === b.categoria);
          const dentro = regs.filter((r) => r.entra_na_frequencia === "Sim");
          const etapas = regs.filter((r) => r.entra_na_frequencia === "Não");
          return (
            <li key={b.id} className="flex flex-col rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span aria-hidden="true" className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-royal-claro text-marinho-900">
                    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d={ICONES[b.id]} /></svg>
                  </span>
                  <h4 className="font-semibold text-marinho-950">{b.categoria}</h4>
                </div>
                {f && <span className="text-right text-2xl font-bold leading-none tabular-nums text-marinho-950">{pct(f.participacao_pct)}
                  <span className="block text-[11px] font-medium text-slate-500">{f.mencoes_documentadas} de {N} menções</span></span>}
              </div>
              <p className="mt-3 text-sm leading-relaxed text-slate-700">{b.descricao}</p>
              {f && (
                <div className="mt-3 space-y-2">
                  <Medidor rotulo="Participação nas menções" valor={f.participacao_pct} max={maxPart} texto={pct(f.participacao_pct)} cor="#1E3A8A" />
                  <Medidor rotulo={`Fontes que citam (${f.fontes_que_citam})`} valor={f.fontes_distintas} max={NF}
                    texto={`${f.fontes_distintas} de ${NF} · ${pct(f.frequencia_fontes_pct, 0)}`} cor="#2563EB" />
                  <p className="text-[11px] text-slate-500 tabular-nums">Menções por documento analisado (Quadro 1): {num(f.mencoes_por_documento, 3)}</p>
                </div>
              )}
              <ul className="mt-3 space-y-1.5 border-t border-slate-100 pt-3">
                {dentro.map((r) => <Registro key={r.id_registro} r={r} />)}
              </ul>
              <div className="mt-auto pt-3">
                {etapas.length > 0 && (
                  <p className="text-[11px] text-slate-500">
                    Etapa oficial relacionada (fora da contagem): {etapas.map((r) => r.barreira_ou_etapa).join("; ")}.
                  </p>
                )}
                {etapa && <p className="mt-2 text-xs text-slate-600">Na trilha: <strong>{etapa.titulo}</strong></p>}
              </div>
            </li>
          );
        })}
      </ul>

      <div className="mt-6 rounded-2xl bg-slate-50 p-5 text-xs leading-relaxed text-slate-600 ring-1 ring-slate-200">
        <p className="font-semibold text-slate-700">Nota metodológica</p>
        <ul className="mt-2 list-disc space-y-1 pl-4">
          <li><strong>Três medidas.</strong> Participação nas menções = menções da categoria ÷ {N}. Fontes que citam = documentos
            distintos ÷ {NF} fontes com registro na contagem. Menções por documento = menções ÷ {ND} documentos analisados,
            a fórmula do Quadro 1 do relatório preliminar. As diferenças entre categorias são de um ou dois registros e não formam hierarquia robusta.</li>
          <li><strong>Concentração da amostra.</strong> {nCni} dos {N} registros ({pct((100 * nCni) / N)}) vêm de uma única fonte, a pesquisa
            CNI (2025), com empresas exportadoras de todo o país e de todos os portes. Os percentuais <strong>não representam as PMEs paraibanas</strong>.</li>
          <li><strong>Bases diferentes.</strong> Percentuais sem marca se referem ao total de empresas da pesquisa CNI; ¹ apenas às empresas que
            enfrentaram barreiras nos mercados de destino; ² apenas às que não utilizaram instrumentos de financiamento. Não compare percentuais de bases diferentes.</li>
          <li><strong>Fontes sem ocorrências.</strong> {semOcorrencia.join(", ")} não geraram registros codificados e serviram de base para as soluções e para a trilha.</li>
        </ul>
        <details className="mt-3">
          <summary className="cursor-pointer font-medium text-royal">Ver as {ND} fontes analisadas</summary>
          <ul className="mt-2 space-y-1.5">
            {dados.fontes.map((f) => (
              <li key={f.id_fonte}>
                <span className="font-mono text-[10px] text-slate-400">{f.id_fonte}</span>{" "}
                <a href={f.url} target="_blank" rel="noopener noreferrer" className="font-medium text-royal hover:underline">{f.instituicao}: {f.titulo} ↗</a>
                <span className="text-slate-500"> · {f.registros_codificados} registro(s) · {f.uso_na_pesquisa}</span>
              </li>
            ))}
          </ul>
        </details>
        <p className="mt-3 flex flex-wrap gap-x-4 gap-y-1">
          <a className="font-medium text-royal hover:underline" href={`${import.meta.env.BASE_URL}dados/barreiras_codificadas.csv`} download>Base codificada (CSV)</a>
          <a className="font-medium text-royal hover:underline" href={`${import.meta.env.BASE_URL}dados/frequencia_barreiras.csv`} download>Frequência (CSV)</a>
          <a className="font-medium text-royal hover:underline" href={`${REPO}/relatorio/frente3/analise_frente3.docx`} target="_blank" rel="noopener noreferrer">Análise completa (DOCX) ↗</a>
          <a className="font-medium text-royal hover:underline" href={`${REPO}/relatorio/frente3/roteiro_exportacao.docx`} target="_blank" rel="noopener noreferrer">Roteiro para PMEs (DOCX) ↗</a>
        </p>
      </div>
    </div>
  );
}
