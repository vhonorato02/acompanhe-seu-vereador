import { z } from "zod";
import { councilOrigin } from "./origin";

const officialUrl = z.string().url().refine((url) => councilOrigin(url) !== null, "Link externo à origem oficial");

export const apiMember = z.object({
  nome: z.string().min(1),
  partido: z.string(),
  funcao: z.string(),
  imagem: z.string(),
  link: officialUrl,
});

export const typeSchema = z.object({
  contract: z.string().min(1),
  titulo: z.string().min(1),
  link: officialUrl,
});

export const proposalSchema = z.object({
  data: z.string().regex(/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/),
  titulo: z.string().min(1),
  ementa: z.string(),
  autoria: z.string(),
  link: officialUrl,
});

export const membersResponse = z.array(apiMember);
export const typesResponse = z.array(typeSchema);
export const proposalsResponse = z.array(proposalSchema);

export type CouncilMemberResponse = z.infer<typeof apiMember>;
export type ApiType = z.infer<typeof typeSchema>;
export type ApiProposal = z.infer<typeof proposalSchema>;

export const KNOWN_KEYS: Record<string, readonly string[]> = {
  member: Object.keys(apiMember.shape),
  type: Object.keys(typeSchema.shape),
  proposal: Object.keys(proposalSchema.shape),
};

export function unknownKeys(kind: keyof typeof KNOWN_KEYS, raw: unknown): string[] {
  if (!Array.isArray(raw)) return [];
  const known = new Set(KNOWN_KEYS[kind]);
  const extra = new Set<string>();
  for (const item of raw) {
    if (item && typeof item === "object") {
      for (const k of Object.keys(item)) if (!known.has(k)) extra.add(k);
    }
  }
  return [...extra].sort();
}
