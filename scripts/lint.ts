import { readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import ts from "typescript";
import { SITE } from "../src/lib/site";

const ROOTS = ["src", "scripts", "tests", "e2e"];
const ROOT_FILES = ["next.config.ts", "playwright.config.ts", "vitest.config.mts", "public/sw.js"];
const ALLOWED_EXT = /\.(ts|tsx|mjs)$/;

function collectFiles(dir: string): string[] {
  const out: string[] = [];
  for (const name of readdirSync(dir)) {
    const full = path.join(dir, name);
    if (statSync(full).isDirectory()) out.push(...collectFiles(full));
    else if (ALLOWED_EXT.test(name)) out.push(full);
  }
  return out;
}

function lineOf(source: ts.SourceFile, position: number): number {
  return source.getLineAndCharacterOfPosition(position).line + 1;
}

function checkAst(file: string, text: string, errors: string[]): void {
  const kind = file.endsWith(".tsx") ? ts.ScriptKind.TSX : file.endsWith(".js") ? ts.ScriptKind.JS : ts.ScriptKind.TS;
  const sf = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true, kind);

  const reported = new Set<number>();
  const visit = (node: ts.Node) => {
    if (node.kind !== ts.SyntaxKind.JsxText) {
      for (const range of [...(ts.getLeadingCommentRanges(text, node.getFullStart()) ?? []), ...(ts.getTrailingCommentRanges(text, node.getFullStart()) ?? [])]) {
        if (reported.has(range.pos)) continue;
        reported.add(range.pos);
        errors.push(`${file}:${lineOf(sf, range.pos)}: comments are not allowed in source files`);
      }
    }
    if (node.kind === ts.SyntaxKind.AnyKeyword) {
      errors.push(`${file}:${lineOf(sf, node.getStart(sf))}: explicit \`any\` is forbidden`);
    }
    if (ts.isCatchClause(node) && node.block.statements.length === 0) {
      const inner = text.slice(node.block.getStart(sf) + 1, node.block.getEnd() - 1).trim();
      if (inner === "") {
        errors.push(`${file}:${lineOf(sf, node.getStart(sf))}: empty catch block`);
      }
    }
    for (const child of node.getChildren(sf)) visit(child);
  };
  visit(sf);
}

function main() {
  const root = process.cwd();
  const errors: string[] = [];

  const pkg = JSON.parse(readFileSync(path.join(root, "package.json"), "utf8")) as { version?: string };
  if (pkg.version !== SITE.version) {
    errors.push(`package.json version (${pkg.version ?? "?"}) !== SITE.version (${SITE.version})`);
  }

  const files = [...ROOTS.flatMap((dir) => collectFiles(path.join(root, dir))), ...ROOT_FILES.map((f) => path.join(root, f))];
  for (const abs of files) {
    const rel = path.relative(root, abs).replace(/\\/g, "/");
    const text = readFileSync(abs, "utf8");
    checkAst(rel, text, errors);
  }

  if (errors.length > 0) {
    console.error(`[lint] ${errors.length} violation(s) found:\n` + errors.map((e) => `  - ${e}`).join("\n"));
    process.exit(1);
  }
  console.log(`[lint] OK (${files.length} files checked; version ${SITE.version})`);
}

main();
