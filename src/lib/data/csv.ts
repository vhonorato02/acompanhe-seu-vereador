export function csv(rows: ReadonlyArray<ReadonlyArray<string | number | null>>): string {
  const encodeCell = (value: string | number | null): string => {
    let text = value === null ? "" : String(value);

    if (typeof value === "string" && /^[\u0000-\u0020\u007f\u00a0\u2000-\u200f\u2028\u2029\u2060\ufeff]*[=+\-@]/u.test(text)) {
      text = `'${text}`;
    }
    return /[";\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
  };
  return "\ufeff" + rows.map((row) => row.map(encodeCell).join(";")).join("\r\n") + "\r\n";
}
