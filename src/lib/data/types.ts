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
  group: "proposal" | "measure";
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
  publishedAt: string;
  link: string;
  card?: CardNote;
}

export interface CardNote {
  subject: string;
  outcome: string;
  collectedAt: string;
  relation?: string;
  law?: { title: string; link: string };
}

export interface EnactedMeasure extends LegislativeRecord {
  authorshipCitedInSummary: string[];
  alsoPublished?: Array<{ id: string; link: string; publishedAt: string }>;
}

export interface CollectionRun {
  collectedAt: string;
  mode: "full" | "incremental" | "sample";
  requests: number;
  durationMs: number;
  warnings: string[];
  diff?: CollectionDiff;
}

export interface CollectionDiff {
  previous: string;
  added: number;
  removed: number;
  changed: number;
  removedKeys: string[];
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
