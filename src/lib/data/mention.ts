const fold = (c: string) => c.normalize("NFD").charAt(0).toLocaleLowerCase("pt-BR");

export function splitMention(text: string, term?: string): string[] {
  if (!term) return [text];
  const chars = [...text.normalize("NFC")];
  const needle = [...term.normalize("NFC")].map(fold).join("");
  const start = chars.map(fold).join("").indexOf(needle);
  if (start < 0) return [text];
  const end = start + needle.length;
  return [chars.slice(0, start).join(""), chars.slice(start, end).join(""), chars.slice(end).join("")];
}
