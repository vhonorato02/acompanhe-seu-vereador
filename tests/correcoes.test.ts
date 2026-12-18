import { describe, expect, it } from "vitest";
import { lawUnits } from "../src/lib/data/analysis";
import { originatingBill } from "../src/lib/data/extraction";
import { diffAgainst, fingerprint, recordKey } from "@/lib/collection/exports";
import type { LegislativeRecord } from "@/lib/data/types";
import { isKnownPlace } from "../src/lib/data/gazetteer";
import { substituteOf, uniqueMeasures } from "../src/lib/data/norms";
import type { EnactedMeasure } from "../src/lib/data/types";

const law = (id: string, summary: string, publishedAt: string): EnactedMeasure =>
  ({ id, type: "Leis-Ordinarias", number: 7134, year: 2026, summary, publishedAt, link: `https://x/${id}`, authorshipCitedInSummary: [] }) as unknown as EnactedMeasure;

describe("normas publicadas duas vezes", () => {
  it("conta uma vez e guarda a outra publicação", () => {
    const [one, ...rest] = uniqueMeasures([law("1", "Denomina a Rua A.", "2026-01-01"), law("2", "DENOMINA a rua A.", "2026-02-01")]);
    expect(rest).toHaveLength(0);
    expect(one?.id).toBe("2");
    expect(one?.alsoPublished?.map((p) => p.id)).toEqual(["1"]);
  });

  it("mantém normas com ementa diferente", () => {
    expect(uniqueMeasures([law("1", "Denomina a Rua A.", "2026-01-01"), law("2", "Institui o programa B.", "2026-01-01")])).toHaveLength(2);
  });

  it("lê o substitutivo como relação", () => {
    expect(substituteOf("Substitutivo n° 47/2026 ao Projeto de Lei n° 183/2026")).toEqual({ substitute: "47/2026", bill: "183/2026" });
  });
});

describe("leis e projetos como unidades diferentes", () => {
  it("separa leis de projetos citados", () => {
    const bill = { id: "p1", type: "Projetos-de-Lei-Ordinaria" };
    const units = lawUnits([
      { law: { id: "l1", type: "Leis-Ordinarias" }, bill },
      { law: { id: "l2", type: "Leis-Ordinarias" }, bill },
    ]);
    expect([units.laws.length, units.bills, units.ordinary]).toEqual([2, 1, 1]);
  });

  it("reconhece o projeto citado como lei ordinária", () => {
    expect(originatingBill("Projeto de Lei Ordinária n° 12/2026")).toMatchObject({ number: 12, year: 2026 });
  });
});

describe("bairros conferidos", () => {
  it("aceita nome do mapa e recusa trecho que não é lugar", () => {
    expect(isKnownPlace("Araretama")).toBe(true);
    expect(isKnownPlace("Quadra Coberta")).toBe(false);
    expect(isKnownPlace("Types")).toBe(false);
  });
});

describe("collection diff", () => {
  const record = (id: string, title: string) => ({ id, type: "PLO", title }) as unknown as LegislativeRecord;

  it("counts added, removed and changed records against the published set", () => {
    const published = [record("1", "a"), record("2", "b")];
    const records = new Map(published.map((r) => [recordKey(r), fingerprint(r)]));
    const diff = diffAgainst({ collectedAt: "2026-12-18T00:00:00.000Z", records }, [record("1", "changed"), record("3", "c")]);
    expect(diff).toMatchObject({ added: 1, removed: 1, changed: 1, removedKeys: ["PLO:2"] });
  });
});
