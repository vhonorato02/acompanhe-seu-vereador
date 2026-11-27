type Level = "info" | "warn" | "error";
type Field = string | number | boolean | undefined;

const WRITERS: Record<Level, (line: string) => void> = {
  info: (line) => console.log(line),
  warn: (line) => console.warn(line),
  error: (line) => console.error(line),
};

export function logEvent(level: Level, event: string, fields: Record<string, Field> = {}): void {
  WRITERS[level](JSON.stringify({ time: new Date().toISOString(), level, event, ...fields }));
}
