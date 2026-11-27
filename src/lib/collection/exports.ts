import path from "node:path";
import type { Dataset, LegislativeRecord } from "../data/types";
import { csv } from "../data/csv";
import type { StagedFiles } from "./staged-files";

export async function writeExports(output: StagedFiles, dir: string, d: Dataset) {
  const columns = ["id", "tipo", "titulo", "numero", "ano", "data_publicacao", "autoria", "ementa", "link_oficial"];
  const row = (r: LegislativeRecord) => [r.id, r.type, r.title, r.number, r.year, r.data, r.authorship, r.summary, r.link];
  await output.write(path.join(dir, "proposicoes.csv"), csv([columns, ...d.proposals.map(row)]));
  await output.write(path.join(dir, "normas.csv"), csv([columns, ...d.measures.map(row)]));
  await output.write(path.join(dir, "proposicoes.json"), JSON.stringify(d.proposals));
  await output.write(path.join(dir, "normas.json"), JSON.stringify(d.measures));
  await output.write(path.join(dir, "vereadores.json"), JSON.stringify(d.members));

  await output.write(path.join(dir, "tipos.json"), JSON.stringify(d.types));
  await output.write(
    path.join(dir, "manifesto.json"),
    JSON.stringify(
      {
        source: d.source,
        scope: d.scope,
        run: d.run,
        totals: { proposals: d.proposals.length, measures: d.measures.length, members: d.members.length },
      },
      null,
      2,
    ),
  );
}
