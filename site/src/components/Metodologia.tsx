import type { Indicadores } from "../lib/indicadores";
import { DATA_EXTRACAO } from "../lib/indicadores";
import { num, usdInteiro } from "../lib/formato";
import { Secao } from "./ui/Secao";

const REPO = "https://github.com/thiagopapel-econ/projeto-tpae-II";

const PIPELINE = [
  { t: "Dados brutos", d: "Duas planilhas do Comex Stat/MDIC (exportação por município), apenas lidas e verificadas por hash SHA-256 antes e depois." },
  { t: "Tratamento (E05)", d: "Python + pandas: leitura como texto (preserva o SH4 \"0807\"), chave municipal padronizada, formato largo → longo, sem exclusões nem imputações." },
  { t: "57 testes", d: "Contagens, totais, chaves e consistência comparados às bases originais. O notebook interrompe a execução se algum falhar: 57/57 aprovados." },
  { t: "Indicadores (E07)", d: "e07_figuras.py lê apenas as tabelas tratadas e calcula participações, CR3, HHI, frequência de registro e diversificação." },
  { t: "Barreiras (Frente 3)", d: "e09_frente3_barreiras.py padroniza a codificação de 8 documentos (22 registros, 18 na contagem) e calcula a frequência por categoria (15 testes)." },
  { t: "Código IBGE", d: "e08_chave_ibge.py liga a chave municipal aos 223 códigos IBGE da PB (13 testes) e gera municipios_pb_ibge.csv, com os 223 municípios e sua presença exportadora." },
  { t: "Este portal", d: "Recalcula os mesmos indicadores no navegador a partir dos CSVs de dados/tratados/, com teste automatizado de fidelidade ao relatório." },
];

const INDICADORES = [
  ["Participação", "sᵢ = 100 × FOBᵢ ÷ FOB_PB", "Peso de cada município, produto ou destino no total estadual"],
  ["CR3", "Soma das três maiores participações", "Quanto mais perto de 100%, mais concentrado"],
  ["HHI", "Σ sᵢ², de 0 a 10.000", "< 1.500 baixa · 1.500–2.500 moderada · > 2.500 alta (DOJ/FTC, 2010)"],
  ["Frequência de registro", "Nº de anos 2021–2025 com FOB > 0", "5 = regular; 1–4 = intermitente (margem extensiva)"],
  ["Diversificação", "Nº de SH4 distintos e de países de destino", "Maior = pauta menos dependente de um produto ou mercado"],
  ["Preço médio implícito", "FOB ÷ kg líquido, se kg > 0", "US$/kg; comparável apenas dentro do mesmo SH4"],
  ["Frequência de barreiras", "Menções da categoria ÷ nº de documentos analisados (8)", "Barreiras mais documentadas → conteúdo prioritário do roteiro; acompanhada da participação nas menções (÷ 18) e da frequência por fontes distintas (÷ 4)"],
];

export function Metodologia({ ind }: { ind: Indicadores }) {
  return (
    <Secao id="metodologia" escura sobretitulo="Fundamentação, metodologia e reprodutibilidade" titulo="Por que e como medimos"
      intro="Pesquisa aplicada, descritiva e exploratória — sem pretensão de inferência causal — com dados públicos e agregados.">
      <div className="grid gap-6 lg:grid-cols-2">
        <article className="rounded-2xl bg-white/5 p-6 ring-1 ring-white/10">
          <p className="text-xs font-semibold uppercase tracking-wider text-blue-300">Melitz (2003)</p>
          <h3 className="mt-1 text-xl font-semibold text-white">Custo fixo de entrada e autosseleção</h3>
          <p className="mt-3 leading-relaxed text-slate-300">
            Vender no exterior exige arcar com um custo fixo que não depende do volume vendido. A firma só exporta quando o lucro esperado
            supera esse custo — e, por ser fixo, ele pesa mais sobre as menores. Quem está na margem da decisão são as PMEs de setores
            comercializáveis logo abaixo do limiar: para elas, reduzir a <strong className="text-white">parcela informacional</strong> do custo pode mudar a escolha.
          </p>
        </article>
        <article className="rounded-2xl bg-white/5 p-6 ring-1 ring-white/10">
          <p className="text-xs font-semibold uppercase tracking-wider text-blue-300">Hausmann &amp; Rodrik (2003)</p>
          <h3 className="mt-1 text-xl font-semibold text-white">Autodescoberta e transbordamento</h3>
          <p className="mt-3 leading-relaxed text-slate-300">
            Descobrir o que um território exporta com lucro gera conhecimento que transborda para outras firmas. O pioneiro arca com o custo e
            os seguidores aproveitam: o mercado subproduz essa informação. Por isso um roteiro sistematizado e ações focalizadas do CORECON-PB
            funcionam como <strong className="text-white">bem semipúblico</strong> — redução de custo de informação e coordenação, não subsídio direto.
          </p>
        </article>
      </div>

      <h3 className="mt-14 text-xl font-semibold text-white">Pipeline reprodutível</h3>
      <ol className="mt-5 grid gap-4 md:grid-cols-3 xl:grid-cols-4">
        {PIPELINE.map((p, i) => (
          <li key={p.t} className="relative rounded-2xl bg-white/5 p-5 ring-1 ring-white/10">
            <span className="grid h-8 w-8 place-items-center rounded-full bg-royal text-sm font-bold text-white">{i + 1}</span>
            <p className="mt-3 font-semibold text-white">{p.t}</p>
            <p className="mt-1 text-sm leading-relaxed text-slate-300">{p.d}</p>
          </li>
        ))}
      </ol>
      <div className="mt-5 flex flex-wrap gap-3 text-sm">
        <span className="inline-flex items-center gap-2 rounded-full bg-emerald-400/10 px-3 py-1 font-semibold text-emerald-300 ring-1 ring-emerald-400/30">✓ 57/57 testes de integridade aprovados</span>
        <span className="inline-flex items-center gap-2 rounded-full bg-white/5 px-3 py-1 text-slate-300 ring-1 ring-white/15">SHA-256 nos arquivos originais</span>
        <span className="inline-flex items-center gap-2 rounded-full bg-white/5 px-3 py-1 text-slate-300 ring-1 ring-white/15">Totais conferidos: {usdInteiro(ind.total2125)} (2021–2025) e {usdInteiro(ind.total2026)} (2026)</span>
      </div>
      <div className="mt-5 flex flex-wrap gap-3">
        {[
          ["Repositório no GitHub", REPO],
          ["Notebook E05 (tratamento + 57 testes)", `${REPO}/blob/main/codigo/E05_tratamento_dados.ipynb`],
          ["Script e07_figuras.py", `${REPO}/blob/main/codigo/e07_figuras.py`],
          ["Script e08_chave_ibge.py", `${REPO}/blob/main/codigo/e08_chave_ibge.py`],
          ["Script e09_frente3_barreiras.py", `${REPO}/blob/main/codigo/e09_frente3_barreiras.py`],
          ["Dicionário de dados", `${REPO}/blob/main/dados/tratados/dicionario_dados.csv`],
          ["Relatório preliminar (PDF)", `${REPO}/blob/main/relatorio/E07_equipe03_preliminar.pdf`],
        ].map(([r, u]) => (
          <a key={u} href={u} target="_blank" rel="noopener noreferrer"
            className="rounded-lg bg-white/10 px-4 py-2 text-sm font-medium text-white ring-1 ring-white/20 hover:bg-white/15">{r} ↗</a>
        ))}
      </div>

      <h3 className="mt-14 text-xl font-semibold text-white">Quadro de indicadores</h3>
      <div className="mt-5 overflow-x-auto rounded-2xl ring-1 ring-white/10">
        <table className="w-full min-w-[640px] text-left text-sm">
          <thead className="bg-white/5 text-xs uppercase tracking-wide text-slate-400">
            <tr><th scope="col" className="px-4 py-3">Indicador</th><th scope="col" className="px-4 py-3">Fórmula</th><th scope="col" className="px-4 py-3">Interpretação</th></tr>
          </thead>
          <tbody className="divide-y divide-white/10">
            {INDICADORES.map(([a, b, c]) => (
              <tr key={a}><td className="px-4 py-3 font-semibold text-white">{a}</td><td className="px-4 py-3 font-mono text-xs text-blue-200">{b}</td><td className="px-4 py-3 text-slate-300">{c}</td></tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-4 max-w-4xl rounded-xl bg-white/5 p-4 text-sm leading-relaxed text-slate-300 ring-1 ring-white/10">
        <strong className="text-white">Nota sobre o escopo.</strong> O quadro traz apenas os indicadores efetivamente calculados. O cruzamento
        com a <strong className="text-white">RAIS</strong> e o <strong className="text-white">cadastro aberto de CNPJ</strong> (universo de PMEs
        por município e setor, razão de presença exportadora, emprego e remuneração formais), previsto no plano como objetivo (ii), foi
        retirado do escopo da Entrega Final por indisponibilidade de acesso aos dados abertos da Receita Federal e pelo prazo operacional
        da equipe. Ele fica como agenda futura para o CORECON-PB; a tabela dos 223 municípios com código IBGE já está pronta para esse cruzamento.
        A pesquisa foi concluída com o Comex Stat (2021–2026), a malha municipal do IBGE e a sistematização documental das barreiras.
      </p>

      <div className="mt-14 grid gap-6 lg:grid-cols-2">
        <article className="rounded-2xl bg-white/5 p-6 ring-1 ring-white/10">
          <h3 className="text-lg font-semibold text-white">Limitações</h3>
          <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-relaxed text-slate-300">
            <li>O Comex Stat atribui a exportação ao <strong className="text-white">domicílio fiscal</strong> da empresa, que pode diferir do local de produção.</li>
            <li>Valores em US$ FOB <strong className="text-white">correntes</strong> (nominais), sem deflator nem ajuste cambial.</li>
            <li>2026 é <strong className="text-white">parcial</strong> (extração em {DATA_EXTRACAO}) e não é comparado diretamente a anos completos.</li>
            <li>A base de 2021–2025 é por produto e a de 2026 por país: não é possível dizer qual produto vai para qual destino.</li>
            <li>Não há informação de porte, CNPJ ou número de empresas; vendas via tradings de outros estados ficam fora. Sem o cruzamento com
              RAIS e CNPJ (retirado do escopo), a pesquisa não mede quantas PMEs existem nem quantas delas exportam.</li>
            <li>A frequência de barreiras é documental: 13 dos 18 registros vêm de uma única fonte nacional (CNI, 2025) e não representam as PMEs paraibanas.</li>
            <li>{num(52)} observações de 2021–2025 têm valor positivo e peso zero: o preço por kg fica indefinido.</li>
          </ul>
        </article>
        <article className="rounded-2xl bg-white/5 p-6 ring-1 ring-white/10">
          <h3 className="text-lg font-semibold text-white">Agenda de continuidade para o CORECON-PB</h3>
          <p className="mt-1 text-xs text-slate-400">Fora do escopo desta pesquisa, que foi concluída com Comex Stat, IBGE e documentos institucionais.</p>
          <ul className="mt-3 space-y-3 text-sm leading-relaxed text-slate-300">
            <li><strong className="text-white">RAIS e CNPJ:</strong> estimar o universo de PMEs em setores comercializáveis, a razão de presença exportadora e a associação com emprego formal, quando os dados abertos da Receita Federal estiverem acessíveis. Exige definir o critério de porte (Sebrae ou porte declarado no CNPJ).</li>
            <li><strong className="text-white">Comex Stat mensal:</strong> reextrair as bases com detalhamento mensal para comparar 2026 com anos anteriores.</li>
            <li><strong className="text-white">Validações:</strong> conferência com os painéis estaduais do MDIC; revisão periódica das datas, páginas e normas das fontes da codificação de barreiras.</li>
          </ul>
        </article>
      </div>
    </Secao>
  );
}
