import { describe, expect, it } from "vitest";
import { topicsOf } from "@/lib/content/topics";

describe("topics: false positives from the real corpus", () => {
  it("'posterior' is not a street light", () => {
    expect(topicsOf("a realização de estudos técnicos e a posterior adoção de providências")).not.toContain("iluminacao");
    expect(topicsOf("troca de lâmpada no poste da Rua X")).toContain("iluminacao");
  });

  it("'aguardar' is not 'água'", () => {
    expect(topicsOf("munícipes que necessitam aguardar o ônibus na região")).not.toContain("agua-esgoto-drenagem");
    expect(topicsOf("vazamento de água na Rua X")).toContain("agua-esgoto-drenagem");
  });

  it("the surname 'Matos' is not 'mato'", () => {
    expect(topicsOf("tapa buraco na Rua Geraldino de Oliveira Matos")).not.toContain("limpeza-e-meio-ambiente");
    expect(topicsOf("roçada do mato alto no terreno")).toContain("limpeza-e-meio-ambiente");
  });

  it("'Petrobras' and 'garrafa pet' are not animals", () => {
    expect(topicsOf("convênio com a Petrobras")).not.toContain("animais");
    expect(topicsOf("coleta de garrafas pet para reciclagem")).not.toContain("animais");
    expect(topicsOf("Institui o programa Farmácia Pet Solidária")).toContain("animais");
  });

  it("'medição de obra' is not health", () => {
    expect(topicsOf("não apresentou os relatórios de medição e execução contratual")).not.toContain("saude");
    expect(topicsOf("falta de médicos na UBS")).toContain("saude");
  });

  it("'igreja Quadrangular' is not sport", () => {
    expect(topicsOf("em frente à Igreja do Evangelho Quadrangular")).not.toContain("esporte-lazer-cultura");
    expect(topicsOf("reforma da quadra de esportes")).toContain("esporte-lazer-cultura");
  });

  it("'consulta pública' is not health", () => {
    expect(topicsOf("realização de consulta pública sobre o plano diretor")).not.toContain("saude");
    expect(topicsOf("demora para agendar consultas na UBS")).toContain("saude");
  });
});

describe("topicsOf", () => {
  it("does not read a street name as a subject", () => {
    expect(topicsOf("Lombada na Rua Professora Idalina Cesar")).toEqual(["transito-e-transporte"]);
  });

  it("does not read a neighborhood name as a subject", () => {
    expect(topicsOf("Capina no bairro Morumbi Água Preta", ["Morumbi Água Preta"])).toEqual(["limpeza-e-meio-ambiente"]);
  });

  it("ignores the department that receives a copy when the text has its own subject", () => {
    expect(topicsOf("Com cópia à Secretaria de Meio Ambiente, informações sobre câmeras")).toEqual(["seguranca"]);
  });

  it("falls back to the department when nothing else names a subject", () => {
    expect(topicsOf("À Secretaria de Saúde, informações sobre a fila")).toEqual(["saude"]);
  });
});
