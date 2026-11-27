export interface CouncilMember {
  slug: string;
  name: string;
  party: string;
  role: string;

  photo: string | null;
  photoSource: string;
  link: string;
}

export interface RecordType {
  contract: string;
  title: string;
  group: "proposicao" | "norma";
}

export interface LegislativeRecord {

  id: string;
  type: string;
  title: string;
  number: number | null;
  year: number | null;
  summary: string;

  authorship: string;

  authors: string[];

  memberAuthors: string[];

  data: string;
  link: string;
}

export interface EnactedMeasure extends LegislativeRecord {

  authorshipCitedInSummary: string[];
}

export interface CollectionRun {
  collectedAt: string;
  mode: "completo" | "incremental" | "amostra";
  requests: number;
  durationMs: number;
  warnings: string[];
}

export interface Dataset {
  source: {
    name: string;
    url: string;
    terms: string;
  };
  scope: { start: string; description: string };
  run: CollectionRun;
  members: CouncilMember[];
  types: RecordType[];
  proposals: LegislativeRecord[];
  measures: EnactedMeasure[];
}
