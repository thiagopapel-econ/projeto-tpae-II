// Região de destino de cada país (grafia exata da coluna `pais` do Comex Stat).
// Usado apenas para agregar o FOB de 2026 por grande região.
export type Regiao =
  | "América do Sul"
  | "América do Norte"
  | "América Central e Caribe"
  | "Europa"
  | "Ásia"
  | "África"
  | "Oriente Médio"
  | "Oceania";

const MAPA: Record<string, Regiao> = {
  Argentina: "América do Sul", Paraguai: "América do Sul", Colômbia: "América do Sul",
  Venezuela: "América do Sul", Uruguai: "América do Sul", Chile: "América do Sul",
  Equador: "América do Sul", Bolívia: "América do Sul", Peru: "América do Sul",
  Suriname: "América do Sul",
  "Estados Unidos": "América do Norte", México: "América do Norte", Canadá: "América do Norte",
  Panamá: "América Central e Caribe", "República Dominicana": "América Central e Caribe",
  "Costa Rica": "América Central e Caribe", Guatemala: "América Central e Caribe",
  Bahamas: "América Central e Caribe", "São Bartolomeu": "América Central e Caribe",
  "Turcas e Caicos, Ilhas": "América Central e Caribe", Aruba: "América Central e Caribe",
  Espanha: "Europa", Portugal: "Europa", Itália: "Europa", França: "Europa",
  "Países Baixos (Holanda)": "Europa", "Reino Unido": "Europa", Luxemburgo: "Europa",
  "Tcheca, República": "Europa", Alemanha: "Europa", Eslovênia: "Europa", Suíça: "Europa",
  Polônia: "Europa", Noruega: "Europa", Geórgia: "Europa", Turquia: "Europa",
  Filipinas: "Ásia", China: "Ásia", Indonésia: "Ásia", Tailândia: "Ásia",
  "Taiwan (Formosa)": "Ásia", "Hong Kong": "Ásia", Vietnã: "Ásia", Japão: "Ásia",
  Singapura: "Ásia", Camboja: "Ásia", "Coreia do Sul": "Ásia", Malásia: "Ásia", Índia: "Ásia",
  "Emirados Árabes Unidos": "Oriente Médio", Israel: "Oriente Médio", Líbano: "Oriente Médio",
  Nigéria: "África", Senegal: "África", "África do Sul": "África", "Cabo Verde": "África",
  Marrocos: "África", Maurício: "África", "Costa do Marfim": "África", Togo: "África",
  Moçambique: "África",
  Austrália: "Oceania", "Nova Zelândia": "Oceania", Fiji: "Oceania",
};

export function regiaoDe(pais: string): Regiao | "Não classificado" {
  return MAPA[pais] ?? "Não classificado";
}
