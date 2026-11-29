import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { TextDecoder } from "node:util";

const files = execFileSync("git", ["ls-files", "-z"], { encoding: "utf8" }).split("\0").filter(Boolean);
const utf8 = new TextDecoder("utf-8", { fatal: true });
const sources = new Set(files);
const errors: string[] = [];

function checkLinks(file: string, text: string) {
  for (const match of text.matchAll(/\[[^\]\n]*\]\(([^)\s]+)\)/g)) {
    const link = match[1]!.split("#")[0]!;
    if (!link || link.startsWith("/") || /^[a-z]+:/i.test(link)) continue;
    const target = path.posix.normalize(path.posix.join(path.posix.dirname(file), link));
    if (!sources.has(target) && !files.some((entry) => entry.startsWith(target.replace(/\/$/, "") + "/"))) {
      errors.push(`${file}: missing documentation target ${target}`);
    }
  }
}

for (const file of files) {
  if (!existsSync(file)) {
    errors.push(`${file}: missing from checkout`);
    continue;
  }
  const bytes = readFileSync(file);
  try {
    if (file.endsWith(".png")) {
      if (bytes.readUInt32BE(0) !== 0x89504e47 || bytes.readUInt32BE(4) !== 0x0d0a1a0a) throw new Error("invalid PNG header");
      continue;
    }
    if (file.endsWith(".jpg")) {
      if (bytes.readUInt16BE(0) !== 0xffd8 || bytes.readUInt16BE(bytes.length - 2) !== 0xffd9) throw new Error("invalid JPEG markers");
      continue;
    }
    const text = utf8.decode(bytes);
    if (file.endsWith(".json")) JSON.parse(text);
    if (file.endsWith(".md")) checkLinks(file, text);
    if (text.includes("\u0000")) throw new Error("unexpected binary content");
  } catch (error) {
    errors.push(`${file}: ${error instanceof Error ? error.message : String(error)}`);
  }
}

if (errors.length) throw new Error(errors.join("\n"));
console.log(`Verified ${files.length} tracked paths, text encodings, JSON documents, PNG and JPEG markers and local documentation links.`);
