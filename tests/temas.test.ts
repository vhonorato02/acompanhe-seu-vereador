import { describe, expect, it } from "vitest";
import { topicsOf } from "@/lib/data/topics";

describe("assuntos: falsos positivos do corpus real", () => {
  it("'posterior' não é poste de iluminação", () => {
    expect(topicsOf("a realização de estudos técnicos e a posterior adoção de providências")).not.toContain("iluminacao");
    expect(topicsOf("troca de lâmpada no poste da Rua X")).toContain("iluminacao");
  });

  it("'aguardar' não é água", () => {
    expect(topicsOf("munícipes que necessitam aguardar o ônibus na região")).not.toContain("agua-esgoto-drenagem");
    expect(topicsOf("vazamento de água na Rua X")).toContain("agua-esgoto-drenagem");
  });

  it("sobrenome Matos não é mato", () => {
    expect(topicsOf("tapa buraco na Rua Geraldino de Oliveira Matos")).not.toContain("limpeza-e-meio-ambiente");
    expect(topicsOf("roçada do mato alto no terreno")).toContain("limpeza-e-meio-ambiente");
  });

  it("Petrobras e garrafa pet não são animais", () => {
    expect(topicsOf("convênio com a Petrobras")).not.toContain("animais");
    expect(topicsOf("coleta de garrafas pet para reciclagem")).not.toContain("animais");
    expect(topicsOf("Institui o programa Farmácia Pet Solidária")).toContain("animais");
  });

  it("medição de obra não é saúde", () => {
    expect(topicsOf("não apresentou os relatórios de medição e execução contratual")).not.toContain("saude");
    expect(topicsOf("falta de médicos na UBS")).toContain("saude");
  });

  it("igreja Quadrangular não é esporte", () => {
    expect(topicsOf("em frente à Igreja do Evangelho Quadrangular")).not.toContain("esporte-lazer-cultura");
    expect(topicsOf("reforma da quadra de esportes")).toContain("esporte-lazer-cultura");
  });

  it("consulta pública não é saúde", () => {
    expect(topicsOf("realização de consulta pública sobre o plano diretor")).not.toContain("saude");
    expect(topicsOf("demora para agendar consultas na UBS")).toContain("saude");
  });
});
