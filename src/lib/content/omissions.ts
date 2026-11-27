export interface WithheldRecord {
  key: string;
  since: string;
  reference: string;
}

export const WITHHELD_RECORDS: readonly WithheldRecord[] = [
  { key: "Requerimentos:130774", since: "2026-11-18", reference: "auditoria-lgpd-saude" },
  { key: "Requerimentos:132682", since: "2026-11-18", reference: "auditoria-lgpd-saude" },
  { key: "Requerimentos:134695", since: "2026-11-18", reference: "auditoria-lgpd-saude" },
];

export const WITHHELD_SUMMARY =
  "Ementa omitida neste portal para proteção de dados pessoais (LGPD). O documento oficial continua disponível no site da Câmara.";

export const WITHHELD_KEYS: ReadonlySet<string> = new Set(WITHHELD_RECORDS.map((o) => o.key));
