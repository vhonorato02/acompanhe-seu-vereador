import { describe, expect, it } from "vitest";
import { byNeighborhood } from "@/lib/data/analysis";
import { neighborhoodsOf } from "@/lib/data/extraction";
import { countBy } from "@/lib/data/query";
import type { LegislativeRecord } from "@/lib/data/types";

describe("bairros citados na ementa (informação derivada)", () => {
  it("reconhece 'Bairro' com maiúscula, que era ignorado", () => {
    expect(neighborhoodsOf("solicitando estudos e providências para limpeza da área do parque localizado na Rua Papa João XXIII, no Bairro Alto do Cardoso.")).toEqual(["Alto do Cardoso"]);
    expect(neighborhoodsOf("A colocação de um novo portão e cobertura no campo do Bairro Cidade Nova.")).toEqual(["Cidade Nova"]);
  });

  it("pula o artigo depois de 'bairro' e aceita nome em minúsculas", () => {
    expect(neighborhoodsOf("Ao Executivo Municipal solicito poda das árvores na Praça Dr. Emilio Ribas, no Bairro do São Benedito.")).toEqual(["São Benedito"]);
    expect(neighborhoodsOf("implantação do asfalta na Travessa Domingos Cesário Quirino, Bairro das campinas.")).toEqual(["Campinas"]);
    expect(neighborhoodsOf("reparos da calçada em torno de toda a Praça Getúlio Vargas no bairro Santa luzia.")).toEqual(["Santa Luzia"]);
  });

  it("para no fim do nome do lugar", () => {
    expect(neighborhoodsOf("no bairro Residencial das Américas/Araretama.")).toEqual(["Residencial das Américas"]);
    expect(neighborhoodsOf("Rua José Portes,no bairro Residencial e Comercial Portal dos Eucaliptos, localizado no Distrito de Moreira César.")).toEqual([
      "Residencial e Comercial Portal dos Eucaliptos",
      "Distrito de Moreira César",
    ]);
    expect(neighborhoodsOf("Rua Inácio Ribeiro Aguiar, bairro Bosque.")).toEqual(["Bosque"]);
    expect(neighborhoodsOf("no bairro CDHU. Sendo no primeiro terreno da avenida")).toEqual(["CDHU"]);
  });

  it("separa listas de bairros", () => {
    expect(neighborhoodsOf("Implementação de uma linha direta para os bairros Pasin e Mantiqueira.")).toEqual(["Pasin", "Mantiqueira"]);
    expect(neighborhoodsOf("nos bairros Feital, Vista Alegre e Terra Nova.")).toEqual(["Feital", "Vista Alegre", "Terra Nova"]);
    expect(neighborhoodsOf("nos bairros Morumbi I e Morumbi II")).toEqual(["Morumbi I", "Morumbi II"]);
  });

  it("ignora 'bairro' sem nome de lugar depois", () => {
    expect(neighborhoodsOf("atendendo aos moradores do bairro, que reclamam")).toEqual([]);
    expect(neighborhoodsOf("melhorias no referido bairro em questão")).toEqual([]);
    expect(neighborhoodsOf("no bairro onde moram")).toEqual([]);
    expect(neighborhoodsOf("Pede melhorias na cidade.")).toEqual([]);
  });

  it("unifica grafias diferentes do mesmo bairro", () => {
    expect(neighborhoodsOf("no bairro Shangri-lá")).toEqual(["Shangrilá"]);
    expect(neighborhoodsOf("no bairro Shangrila")).toEqual(["Shangrilá"]);
    expect(neighborhoodsOf("no Bairro Bonsucesso")).toEqual(["Bom Sucesso"]);
    expect(neighborhoodsOf("no bairro Alto Cardoso")).toEqual(["Alto do Cardoso"]);
    expect(neighborhoodsOf("no bairro Jardim Eloina")).toEqual(["Jardim Eloyna"]);
    expect(neighborhoodsOf("no Loteamento Jardim Imperial no Bairro Campo Alegre.")).toEqual(["Campo Alegre"]);
    expect(neighborhoodsOf("bairro Moreira César")).toEqual(["Distrito de Moreira César"]);
  });

  it("mantém o distrito com o prefixo", () => {
    expect(neighborhoodsOf("no distrito de Moreira César. A população pede")).toEqual(["Distrito de Moreira César"]);
  });

  it("não repete o mesmo bairro citado duas vezes", () => {
    expect(neighborhoodsOf("no bairro Araretama e de novo no Bairro Araretama")).toEqual(["Araretama"]);
  });
});

describe("nome exibido do bairro", () => {
  let seq = 0;
  const record = (summary: string): LegislativeRecord => {
    seq++;
    return {
      id: String(seq), type: "Indicacoes", title: `INDICAÇÃO N.º ${seq}/2026`, number: seq, year: 2026, summary,
      authorship: "", authors: [], memberAuthors: [], data: "2026-03-10 10:00:00", link: `https://x/${seq}`,
    };
  };

  it("usa a grafia mais frequente e o número bate com a lista", () => {
    const records = [record("no bairro Santa Cecilia"), record("no bairro Santa Cecília"), record("no bairro Santa Cecília")];
    const [b] = byNeighborhood(records, {}, 1);
    expect(b).toMatchObject({ slug: "santa-cecilia", name: "Santa Cecília", n: 3 });
    expect(b?.n).toBe(countBy(records, b!.filter));
  });
});

describe("ruído encontrado no corpus de 05/11/2026", () => {
  it("aceita o fim do nome em minúsculas", () => {
    expect(neighborhoodsOf("Ribeirão, no bairro Ouro verde.")).toEqual(["Ouro Verde"]);
    expect(neighborhoodsOf("Mello, no Bairro Quadra coberta.")).toEqual(["Quadra Coberta"]);
    expect(neighborhoodsOf("No Bairro Terra dos ipês 2.")).toEqual(["Terra dos Ipês II"]);
    expect(neighborhoodsOf("no Bairro Liberdade, Distrito de Moreira césar.")).toEqual(["Liberdade", "Distrito de Moreira César"]);
  });

  it("não trata cidade, município ou zona como bairro", () => {
    expect(neighborhoodsOf("Saúde dos bairros de Pindamonhangaba e dá outras providências.")).toEqual([]);
    expect(neighborhoodsOf("ruas dos bairros do município, as quais")).toEqual([]);
    expect(neighborhoodsOf("dos bairros da zona leste da cidade.")).toEqual([]);
  });

  it("não para em verbo depois do nome", () => {
    expect(neighborhoodsOf("no bairro Araretama solicitando a limpeza")).toEqual(["Araretama"]);
  });
});
