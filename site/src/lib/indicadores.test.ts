// Teste de fidelidade: os indicadores calculados pelo site a partir de dados/tratados
// devem reproduzir os números publicados no relatório preliminar (E07) e no README.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { ARQUIVOS, parseDados } from "./dados";
import { calcularIndicadores } from "./indicadores";

const dir = join(__dirname, "..", "..", "..", "dados", "tratados");
const ler = (f: string) => readFileSync(join(dir, f), "utf8");
const dados = parseDados({
  produto: ler(ARQUIVOS.produto),
  pais: ler(ARQUIVOS.pais),
  consolidado: ler(ARQUIVOS.consolidado),
  ibge: ler(ARQUIVOS.ibge),
  barreiras: ler(ARQUIVOS.barreiras),
  frequencia: ler(ARQUIVOS.frequencia),
  fontes: ler(ARQUIVOS.fontes),
});
const ind = calcularIndicadores(dados);
const r1 = (x: number) => Math.round(x * 10) / 10;

describe("leitura das bases", () => {
  it("contagens de observações (E05)", () => {
    expect(dados.produto).toHaveLength(829);
    expect(dados.pais).toHaveLength(154);
    expect(dados.consolidado).toHaveLength(48);
  });
  it("SH4 preserva zero à esquerda", () => {
    expect(dados.produto.some((l) => l.sh4 === "0807")).toBe(true);
  });
});

describe("frente 1: ligação ao código IBGE", () => {
  it("223 municípios, códigos únicos e todos os exportadores ligados", () => {
    expect(dados.ibge).toHaveLength(223);
    expect(new Set(dados.ibge.map((m) => m.codigo_ibge)).size).toBe(223);
    expect(dados.ibge.every((m) => /^25\d{5}$/.test(m.codigo_ibge))).toBe(true);
    expect(dados.consolidado.every((c) => c.codigo_ibge != null)).toBe(true);
    expect(dados.ibge.filter((m) => m.exportador_2021_2025)).toHaveLength(48);
    expect(dados.ibge.filter((m) => m.exportador_2026)).toHaveLength(25);
    expect(dados.consolidado.find((c) => c.municipio_chave === "serido|pb")!.codigo_ibge).toBe("2515401");
  });
});

describe("frente 3: codificação documental das barreiras", () => {
  const freq = Object.fromEntries(dados.frequencia.map((f) => [f.categoria, f]));
  it("22 registros com id único; 18 na frequência; só SIS02 fica de fora", () => {
    expect(dados.barreiras).toHaveLength(22);
    expect(new Set(dados.barreiras.map((b) => b.id_registro)).size).toBe(22);
    const dentro = dados.barreiras.filter((b) => b.entra_na_frequencia === "Sim");
    expect(dentro).toHaveLength(18);
    expect([...new Set(dados.barreiras.filter((b) => b.entra_na_frequencia === "Não").map((b) => b.id_fonte))]).toEqual(["SIS02"]);
  });
  it("frequência recalculada a partir da base codificada bate com a tabela publicada", () => {
    const dentro = dados.barreiras.filter((b) => b.entra_na_frequencia === "Sim");
    for (const f of dados.frequencia) {
      const regs = dentro.filter((b) => b.categoria === f.categoria);
      expect(f.mencoes_documentadas).toBe(regs.length);
      expect(f.fontes_distintas).toBe(new Set(regs.map((b) => b.id_fonte)).size);
      expect(f.participacao_pct).toBeCloseTo((100 * regs.length) / 18, 1);
      expect(f.frequencia_fontes_pct).toBeCloseTo((100 * f.fontes_distintas) / 4, 1);
      expect(f.mencoes_por_documento).toBeCloseTo(regs.length / 8, 3);
    }
  });
  it("valores esperados por categoria", () => {
    expect(Object.keys(freq).sort()).toEqual(["Burocrático-documental", "Capacitação", "Financeira",
      "Informacional", "Logística", "Regulatório-sanitária"]);
    expect([freq["Financeira"].mencoes_documentadas, freq["Financeira"].participacao_pct]).toEqual([4, 22.2]);
    expect(freq["Regulatório-sanitária"].participacao_pct).toBe(11.1);
    expect(freq["Capacitação"].fontes_distintas).toBe(3);
    expect(freq["Logística"].fontes_distintas).toBe(1);
  });
  it("inventário: 8 fontes; SEB02, APX02 e SIS01 sem ocorrências", () => {
    expect(dados.fontes).toHaveLength(8);
    expect(dados.fontes.filter((f) => f.registros_codificados === 0).map((f) => f.id_fonte).sort())
      .toEqual(["APX02", "SEB02", "SIS01"]);
  });
});

describe("indicadores do relatório E07", () => {
  it("totais FOB", () => {
    expect(ind.total2125).toBe(1_021_021_321);
    expect(ind.total2026).toBe(88_177_849);
  });
  it("municípios", () => {
    expect(ind.nMunicipios).toBe(48);
    expect(r1(ind.pctMunicipiosPB)).toBe(21.5);
    expect(ind.mun2026).toBe(25);
    expect(r1(ind.municipios.cr3)).toBe(75.5);
    expect(Math.round(ind.municipios.hhi)).toBe(2215);
    expect(ind.municipios.ranking.map((p) => r1(p.pct)).slice(0, 3)).toEqual([32.9, 29.1, 13.5]);
    expect(ind.municipios.ranking.at(-1)!.rotulo).toBe("Outros 41 municípios");
    expect(r1(ind.municipios.ranking.at(-1)!.pct)).toBe(8.1);
  });
  it("produtos e efeito coque", () => {
    expect(ind.produtos.n).toBe(258);
    // Valor exato = 76,87%. O E07 publica 76,8% (soma das parcelas já arredondadas:
    // 32,1 + 26,7 + 18,0); o site exibe o valor calculado e explica a diferença.
    expect(r1(ind.produtos.cr3)).toBe(76.9);
    expect(Math.round(ind.produtos.hhi)).toBe(2114);
    expect(ind.produtos.ranking.map((p) => r1(p.pct)).slice(0, 3)).toEqual([32.1, 26.7, 18.0]);
    expect(Math.round(ind.produtosSemCoque.hhi)).toBe(2347);
    expect(ind.produtosSemCoque.ranking.map((p) => r1(p.pct)).slice(0, 2)).toEqual([39.4, 26.6]);
    expect(r1(ind.variacaoSemCoque)).toBe(10.3);
    expect(r1(ind.trajetoria[1].total / 1e6)).toBe(265.7);
    expect(r1(ind.trajetoria[4].total / 1e6)).toBe(141.4);
  });
  it("margem extensiva", () => {
    expect(ind.margem.regulares.n).toBe(20);
    expect(ind.margem.intermitentes.n).toBe(28);
    expect(r1(ind.margem.intermitentes.pct)).toBe(3.7);
    expect(r1(ind.margem.regulares.pct)).toBe(96.3);
    expect(ind.margem.intermitentes.umOuDois).toBe(22);
    expect(ind.margem.intermitentes.semRegistro2026).toBe(22);
    expect(ind.margem.umProduto).toBe(18);
  });
  it("destinos 2026", () => {
    expect(ind.destinos.n).toBe(64);
    expect(Math.round(ind.destinos.hhi)).toBe(743);
    expect(r1(ind.destinos.cr5)).toBe(54.4);
    expect(ind.destinos.ranking.slice(0, 5).map((p) => [p.rotulo, r1(p.pct)])).toEqual([
      ["Espanha", 16.3], ["Estados Unidos", 12.3], ["Filipinas", 9.0], ["China", 8.7], ["Argentina", 8.1],
    ]);
    expect(r1(ind.destinos.americaDoSul)).toBe(17.6);
    expect(ind.destinos.porRegiao.some((r) => r.regiao === "Não classificado")).toBe(false);
    expect(r1(ind.destinos.campinaGrande.pct)).toBe(58.9);
    expect(ind.destinos.campinaGrande.nPaises).toBe(44);
    expect(ind.destinos.municipiosUmPais).toBe(8);
  });
});
