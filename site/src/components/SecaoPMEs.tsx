import { Secao } from "./ui/Secao";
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
      </div>
    </Secao>
  );
}
