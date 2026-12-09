// Conteúdo do Portal das PMEs. Baseado no relatório preliminar (E07, seção 2) e no
// material de apoio em docs/ (Incoterms, MRE "Exportação Passo a Passo", documentos básicos).
// A codificação documental final (frequência de barreiras por categoria) é parte da Entrega Final.

export interface Etapa {
  id: string;
  titulo: string;
  resumo: string;
  itens: string[];
  onde: { rotulo: string; url: string }[];
}

export const ETAPAS: Etapa[] = [
  {
    id: "radar",
    titulo: "Habilitação no Radar / Siscomex",
    resumo:
      "Antes da primeira venda, a empresa precisa estar habilitada para operar no comércio exterior junto à Receita Federal e ter acesso ao Portal Único Siscomex.",
    itens: [
      "Verificar a modalidade de habilitação adequada ao volume previsto (expressa, limitada ou ilimitada)",
      "Cadastrar o responsável legal e os representantes com certificado digital",
      "Conhecer a Declaração Única de Exportação (DU-E), registrada no Portal Único",
      "Decidir se a operação será direta ou por trading company/comercial exportadora",
    ],
    onde: [
      { rotulo: "Portal Único Siscomex", url: "https://www.gov.br/siscomex/pt-br" },
    ],
  },
  {
    id: "ncm",
    titulo: "Classificação fiscal (NCM / SH4)",
    resumo:
      "Todo produto exportado é identificado por um código NCM de 8 dígitos; os 4 primeiros formam a posição SH4, a mesma usada nas estatísticas do Comex Stat e neste painel.",
    itens: [
      "Identificar o código NCM do produto (e, portanto, sua posição SH4)",
      "Consultar no Comex Stat quem já exporta esse SH4 a partir da Paraíba e para onde",
      "Verificar tratamento tarifário e acordos comerciais no país de destino",
      "Checar se o produto exige licença, permissão ou certificado (LPCO) no Portal Único",
    ],
    onde: [
      { rotulo: "Comex Stat (MDIC)", url: "https://comexstat.mdic.gov.br" },
      { rotulo: "Portal Único Siscomex", url: "https://www.gov.br/siscomex/pt-br" },
    ],
  },
  {
    id: "adequacao",
    titulo: "Adequação sanitária e técnica",
    resumo:
      "Normas técnicas, sanitárias e fitossanitárias do país de destino costumam ser a maior parcela do custo fixo de entrada para alimentos, bebidas e produtos de origem vegetal ou animal.",
    itens: [
      "Levantar as exigências do órgão regulador do destino (rotulagem, embalagem, certificações)",
      "Para produtos agropecuários, verificar exigências de certificação sanitária ou fitossanitária",
      "Adaptar rotulagem e embalagem ao idioma e às normas do destino",
      "Obter o certificado de origem quando houver acordo preferencial aplicável",
    ],
    onde: [
      { rotulo: "ApexBrasil — estudos de mercado", url: "https://apexbrasil.com.br" },
    ],
  },
  {
    id: "logistica",
    titulo: "Logística e Incoterms",
    resumo:
      "O Incoterm define, no contrato, onde termina a responsabilidade do vendedor por custos e riscos. A escolha muda o preço a cotar e o trabalho logístico da empresa.",
    itens: [
      "Escolher o Incoterm 2020 adequado (ex.: EXW e FCA transferem cedo o risco; CIF e DAP exigem mais do vendedor)",
      "Definir o modal (marítimo, aéreo ou rodoviário) e o porto ou aeroporto de saída",
      "Contratar despachante aduaneiro e agente de carga; cotar seguro internacional",
      "Preparar os documentos: fatura proforma, fatura comercial, romaneio (packing list) e conhecimento de embarque",
    ],
    onde: [
      { rotulo: "Guia Incoterms (docs/ do repositório)", url: "https://github.com/thiagopapel-econ/projeto-tpae-II/tree/main/docs" },
    ],
  },
  {
    id: "cambio",
    titulo: "Câmbio e recebimento",
    resumo:
      "A receita em moeda estrangeira é convertida em reais por meio de um contrato de câmbio com instituição autorizada. A forma de pagamento define o risco de não recebimento.",
    itens: [
      "Escolher a modalidade de pagamento (pagamento antecipado, cobrança documentária ou carta de crédito)",
      "Abrir relacionamento com banco ou corretora autorizada a operar câmbio",
      "Avaliar linhas de financiamento e seguro de crédito à exportação",
      "Planejar a proteção contra a variação cambial entre a venda e o recebimento",
    ],
    onde: [
      { rotulo: "Sebrae — orientação ao pequeno negócio", url: "https://sebrae.com.br/sites/PortalSebrae/ufs/pb" },
    ],
  },
];

export interface Barreira {
  id: string;
  categoria: string;
  descricao: string;
  exemplos: string[];
  etapa: string; // id da etapa da trilha relacionada
}

/** Seis categorias definidas no relatório preliminar (E07, seção 2.2), com base em CNI (2025). */
export const BARREIRAS: Barreira[] = [
  {
    id: "burocratica",
    categoria: "Burocrático-documental",
    descricao: "Excesso de documentos, procedimentos aduaneiros e falta de janela única de inspeções.",
    exemplos: ["Burocracia aduaneira", "Excesso de documentos", "Ausência de janela única de inspeções"],
    etapa: "radar",
  },
  {
    id: "logistica",
    categoria: "Logística",
    descricao: "Custo e disponibilidade de transporte, infraestrutura portuária e acesso a rotas.",
    exemplos: ["Logística e infraestrutura", "Frete internacional", "Escolha de porto e modal"],
    etapa: "logistica",
  },
  {
    id: "financeira",
    categoria: "Financeira",
    descricao: "Custo do crédito, capital de giro durante o ciclo de exportação e risco cambial.",
    exemplos: ["Juros elevados", "Capital de giro", "Risco de câmbio e de não recebimento"],
    etapa: "cambio",
  },
  {
    id: "informacional",
    categoria: "Informacional",
    descricao: "Desconhecimento de mercados, compradores, etapas e instrumentos de apoio — a parcela do custo fixo que o CORECON-PB pode reduzir.",
    exemplos: ["Quais mercados demandam o produto", "Quais etapas cumprir", "Quais apoios existem"],
    etapa: "ncm",
  },
  {
    id: "regulatoria",
    categoria: "Regulatório-sanitária",
    descricao: "Normas técnicas, sanitárias e fitossanitárias e exigências de certificação no destino.",
    exemplos: ["Certificação sanitária/fitossanitária", "Rotulagem e embalagem", "Normas técnicas do destino"],
    etapa: "adequacao",
  },
  {
    id: "capacitacao",
    categoria: "Capacitação",
    descricao: "Falta de pessoal treinado em comércio exterior, negociação internacional e idiomas.",
    exemplos: ["Equipe sem experiência em comex", "Negociação internacional", "Gestão de contratos"],
    etapa: "logistica",
  },
];

export interface Instituicao {
  sigla: string;
  nome: string;
  papel: string;
  url: string;
}

export const INSTITUICOES: Instituicao[] = [
  {
    sigla: "CORECON-PB",
    nome: "Conselho Regional de Economia da Paraíba",
    papel:
      "Demandante do projeto. Atua na redução do custo informacional: priorização de municípios e setores, ações de capacitação e articulação entre as instituições de apoio.",
    url: "https://www.coreconpb.org.br",
  },
  {
    sigla: "Sebrae-PB",
    nome: "Serviço de Apoio às Micro e Pequenas Empresas da Paraíba",
    papel:
      "Orientação e capacitação de micro e pequenas empresas, incluindo preparação para o mercado externo e gestão do negócio.",
    url: "https://sebrae.com.br/sites/PortalSebrae/ufs/pb",
  },
  {
    sigla: "ApexBrasil",
    nome: "Agência Brasileira de Promoção de Exportações e Investimentos",
    papel:
      "Qualificação de empresas para exportar, estudos de oportunidades por mercado e promoção comercial (feiras e missões).",
    url: "https://apexbrasil.com.br",
  },
  {
    sigla: "Portal Único Siscomex",
    nome: "Governo Federal",
    papel:
      "Ambiente oficial onde se registram as operações (DU-E), licenças e certificados, com orientações para quem exporta pela primeira vez.",
    url: "https://www.gov.br/siscomex/pt-br",
  },
];
