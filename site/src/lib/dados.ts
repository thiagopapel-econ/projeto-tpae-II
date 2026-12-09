// Leitura das tabelas tratadas da Entrega 5 (dados/tratados/*.csv).
// Nomes de colunas idênticos aos do dicionario_dados.csv.
import Papa from "papaparse";

export interface LinhaProduto {
  uf_sigla: string;
  municipio_nome: string;
  municipio_chave: string;
  sh4: string; // texto de 4 dígitos (preserva o zero à esquerda, ex.: "0807")
  descricao_sh4: string;
  capitulo_sh2: string;
  ano: number;
  valor_fob_usd: number;
  kg_liquido: number;
  preco_medio_usd_kg: number | null;
  part_produto_no_municipio_ano_pct: number;
}

export interface LinhaPais {
  uf_sigla: string;
  municipio_nome: string;
  municipio_chave: string;
  pais: string;
  ano: number;
  valor_fob_usd: number;
  kg_liquido: number;
  preco_medio_usd_kg: number | null;
  part_pais_no_municipio_pct: number;
  part_no_total_estado_2026_pct: number;
  periodo_possivelmente_parcial: boolean;
}

export interface LinhaConsolidado {
  uf_sigla: string;
  municipio_nome: string;
  municipio_chave: string;
  presenca_bases: string;
  fob_2021: number | null;
  fob_2022: number | null;
  fob_2023: number | null;
  fob_2024: number | null;
  fob_2025: number | null;
  fob_total_2021_2025: number | null;
  kg_total_2021_2025: number | null;
  preco_medio_2021_2025_usd_kg: number | null;
  part_estado_fob_2021_2025_pct: number | null;
  rank_fob_2021_2025: number | null;
  anos_com_registro_2021_2025: number | null;
  n_produtos_sh4_2021_2025: number | null;
  produto_principal_sh4: string | null;
  produto_principal_descricao: string | null;
  part_produto_principal_pct: number | null;
  fob_2026: number | null;
  kg_2026: number | null;
  part_estado_fob_2026_pct: number | null;
  rank_fob_2026: number | null;
  n_paises_2026: number | null;
  pais_principal_2026: string | null;
  part_pais_principal_pct: number | null;
}

/** Frente 1: os 223 municípios da PB ligados ao código IBGE (codigo/e08_chave_ibge.py). */
export interface LinhaIbge {
  codigo_ibge: string;
  municipio_nome_ibge: string;
  municipio_chave: string;
  municipio_nome_comex: string | null;
  nome_diverge_comex: boolean;
  exportador_2021_2025: boolean;
  exportador_2026: boolean;
  fob_total_2021_2025: number | null;
  anos_com_registro_2021_2025: number | null;
  n_produtos_sh4_2021_2025: number | null;
  fob_2026: number | null;
  n_paises_2026: number | null;
}

/** Frente 3: codificação documental das barreiras (codigo/e09_frente3_barreiras.py). */
export interface LinhaBarreira {
  id_registro: string;
  id_fonte: string;
  instituicao: string;
  categoria: string;
  tipo_evidencia: string;
  entra_na_frequencia: "Sim" | "Não";
  barreira_ou_etapa: string;
  trecho_evidencia: string;
  percentual_citado: number | null;
  base_do_percentual: string;
  localizacao_no_documento: string;
  solucao_ou_ferramenta: string;
  natureza_da_evidencia: string;
}

export interface LinhaFrequencia {
  categoria: string;
  mencoes_documentadas: number;
  fontes_distintas: number;
  participacao_pct: number;
  frequencia_fontes_pct: number;
  mencoes_por_documento: number;
  fontes_que_citam: string;
  total_mencoes: number;
  total_fontes_com_registro: number;
  total_documentos_analisados: number;
}

export interface LinhaFonte {
  id_fonte: string;
  instituicao: string;
  titulo: string;
  tipo: string;
  data_ano: string;
  url: string;
  escopo_e_observacao: string;
  registros_codificados: number;
  registros_na_frequencia: number;
  uso_na_pesquisa: string;
}

export interface Dados {
  produto: LinhaProduto[];
  pais: LinhaPais[];
  consolidado: (LinhaConsolidado & { codigo_ibge: string | null })[];
  ibge: LinhaIbge[];
  barreiras: LinhaBarreira[];
  frequencia: LinhaFrequencia[];
  fontes: LinhaFonte[];
}

export const ARQUIVOS = {
  produto: "exportacoes_municipio_produto_2021_2025.csv",
  pais: "exportacoes_municipio_pais_2026.csv",
  consolidado: "exportacoes_municipio_consolidado.csv",
  ibge: "municipios_pb_ibge.csv",
  barreiras: "barreiras_codificadas.csv",
  frequencia: "frequencia_barreiras.csv",
  fontes: "fontes_pesquisa.csv",
} as const;

// Tabelas da Frente 3: só estas colunas são numéricas; as demais são texto.
const NUMERICAS = new Set(["percentual_citado", "mencoes_documentadas", "fontes_distintas", "participacao_pct",
  "frequencia_fontes_pct", "mencoes_por_documento", "total_mencoes", "total_fontes_com_registro",
  "total_documentos_analisados", "registros_codificados", "registros_na_frequencia"]);

function lerCSVTexto<T>(texto: string): T[] {
  const r = Papa.parse<Record<string, string>>(texto.replace(/^\uFEFF/, ""), { header: true, skipEmptyLines: true });
  return r.data.map((linha) => {
    const o: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(linha)) {
      o[k] = v === "" ? null : NUMERICAS.has(k) ? Number(v) : v;
    }
    return o as T;
  });
}

// Colunas que são códigos (texto) mesmo parecendo números.
const TEXTO = new Set(["sh4", "capitulo_sh2", "produto_principal_sh4", "codigo_ibge",
  "municipio_nome_ibge", "municipio_nome_comex"]);

function lerCSV<T>(texto: string): T[] {
  const r = Papa.parse<Record<string, string>>(texto.replace(/^﻿/, ""), {
    header: true,
    skipEmptyLines: true,
  });
  return r.data.map((linha) => {
    const o: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(linha)) {
      if (TEXTO.has(k) || k.endsWith("_nome") || k.endsWith("_chave") || k === "uf_sigla"
          || k === "pais" || k === "presenca_bases" || k.endsWith("_descricao") || k === "descricao_sh4"
          || k === "pais_principal_2026") {
        o[k] = v === "" ? null : v;
      } else if (v === "True" || v === "False") {
        o[k] = v === "True";
      } else {
        // vazio = sem registro (não é zero), conforme o dicionário de dados
        o[k] = v === "" ? null : Number(v);
      }
    }
    return o as T;
  });
}

export function parseDados(textos: Record<keyof typeof ARQUIVOS, string>): Dados {
  const ibge = lerCSV<LinhaIbge>(textos.ibge);
  const codigo = new Map(ibge.map((m) => [m.municipio_chave, m.codigo_ibge]));
  return {
    produto: lerCSV<LinhaProduto>(textos.produto),
    pais: lerCSV<LinhaPais>(textos.pais),
    consolidado: lerCSV<LinhaConsolidado>(textos.consolidado)
      .map((c) => ({ ...c, codigo_ibge: codigo.get(c.municipio_chave) ?? null })),
    ibge,
    barreiras: lerCSVTexto<LinhaBarreira>(textos.barreiras),
    frequencia: lerCSVTexto<LinhaFrequencia>(textos.frequencia),
    fontes: lerCSVTexto<LinhaFonte>(textos.fontes),
  };
}

export async function carregarDados(base = `${import.meta.env.BASE_URL}dados/`): Promise<Dados> {
  const buscar = async (f: string) => {
    const r = await fetch(base + f);
    if (!r.ok) throw new Error(`Falha ao carregar ${f} (${r.status})`);
    return r.text();
  };
  const chaves = Object.keys(ARQUIVOS) as (keyof typeof ARQUIVOS)[];
  const textos = await Promise.all(chaves.map((k) => buscar(ARQUIVOS[k])));
  return parseDados(Object.fromEntries(chaves.map((k, i) => [k, textos[i]])) as Record<keyof typeof ARQUIVOS, string>);
}
