import { readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import ts from "typescript";
import { SITE } from "../src/lib/site";

const ROOTS = ["src", "scripts", "tests", "e2e"];
const ROOT_FILES = ["next.config.ts", "playwright.config.ts", "vitest.config.mts", "public/sw.js"];
const ALLOWED_EXT = /\.(ts|tsx|mjs)$/;
const COPY_SCOPE = /^src\//;
const COPY_HOME = /^src\/lib\/content\//;
const USER_FACING_ATTRIBUTES = new Set(["aria-label", "aria-description", "aria-roledescription", "aria-valuetext", "title", "alt", "placeholder", "label"]);
const USER_FACING_PROPERTIES = new Set(["label", "title", "description", "heading", "caption", "placeholder", "alt"]);
const LETTER = /\p{L}/u;
const ACCENTED_LETTER = /[À-ɏ]/u;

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

function staticText(node: ts.Node): string | null {
  if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) return node.text;
  if (ts.isTemplateExpression(node)) return [node.head.text, ...node.templateSpans.map((s) => s.literal.text)].join(" ");
  return null;
}

function insideJsxChildren(node: ts.Node): boolean {
  for (let n: ts.Node | undefined = node.parent; n; n = n.parent) {
    if (ts.isJsxAttribute(n)) return false;
    if (ts.isJsxExpression(n)) return ts.isJsxElement(n.parent) || ts.isJsxFragment(n.parent);
  }
  return false;
}

const EQUALITY = new Set([
  ts.SyntaxKind.EqualsEqualsEqualsToken,
  ts.SyntaxKind.ExclamationEqualsEqualsToken,
  ts.SyntaxKind.EqualsEqualsToken,
  ts.SyntaxKind.ExclamationEqualsToken,
]);

function isComparisonOperand(node: ts.Node): boolean {
  return ts.isBinaryExpression(node.parent) && EQUALITY.has(node.parent.operatorToken.kind);
}

function copyViolation(node: ts.Node): string | null {
  if (ts.isJsxText(node)) return LETTER.test(node.text) ? "user-facing text in JSX" : null;
  if (ts.isJsxAttribute(node) && USER_FACING_ATTRIBUTES.has(node.name.getText())) {
    const value = node.initializer && ts.isJsxExpression(node.initializer) ? node.initializer.expression : node.initializer;
    const literal = value ? staticText(value) : null;
    return literal !== null && LETTER.test(literal) ? `user-facing attribute \`${node.name.getText()}\`` : null;
  }
  const literal = staticText(node);
  if (literal === null || !LETTER.test(literal) || isComparisonOperand(node)) return null;
  if (ts.isPropertyAssignment(node.parent) && node.parent.initializer === node && USER_FACING_PROPERTIES.has(node.parent.name.getText())) {
    return `user-facing property \`${node.parent.name.getText()}\``;
  }
  if (insideJsxChildren(node)) return "user-facing text in JSX";
  if (ACCENTED_LETTER.test(literal)) return "natural-language string";
  return null;
}

function checkAst(file: string, text: string, errors: string[]): void {
  const kind = file.endsWith(".tsx") ? ts.ScriptKind.TSX : file.endsWith(".js") ? ts.ScriptKind.JS : ts.ScriptKind.TS;
  const sf = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true, kind);

  const reported = new Set<number>();
  const checkCopy = COPY_SCOPE.test(file) && !COPY_HOME.test(file);
  const visit = (node: ts.Node) => {
    if (checkCopy) {
      const violation = copyViolation(node);
      if (violation) errors.push(`${file}:${lineOf(sf, node.getStart(sf))}: ${violation} belongs in src/lib/content`);
    }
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
