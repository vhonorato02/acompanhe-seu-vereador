import { readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { parse } from "@babel/parser";
import * as t from "@babel/types";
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

function staticText(node: t.Node): string {
  if (t.isStringLiteral(node)) return node.value;
  if (t.isTemplateLiteral(node)) return node.quasis.map((q) => q.value.cooked ?? q.value.raw).join(" ");
  return "";
}

function checkAst(file: string, text: string, errors: string[]): void {
  const ast = parse(text, { sourceType: "module", plugins: file.endsWith(".tsx") ? ["typescript", "jsx"] : ["typescript"] });
  for (const c of ast.comments ?? []) errors.push(file + ":" + c.loc?.start.line + ": comments are not allowed in source files");
  const checkCopy = COPY_SCOPE.test(file) && !COPY_HOME.test(file);
  t.traverse(ast, (node, ancestors) => {
    const report = (message: string) => errors.push(file + ":" + node.loc?.start.line + ": " + message);
    if (t.isTSAnyKeyword(node)) report("explicit any is forbidden");
    if (t.isCatchClause(node) && !node.body.body.length) report("empty catch block");
    if (!checkCopy) return;
    const copy = () => report("user-facing text belongs in src/lib/content");
    if (t.isJSXText(node) && LETTER.test(node.value)) copy();
    if (t.isJSXAttribute(node) && t.isJSXIdentifier(node.name) && USER_FACING_ATTRIBUTES.has(node.name.name)) {
      const v = t.isJSXExpressionContainer(node.value) ? node.value.expression : node.value;
      if (v && LETTER.test(staticText(v))) copy();
    }
    const literal = staticText(node);
    const parent = ancestors.at(-1)?.node;
    if (!LETTER.test(literal) || (t.isBinaryExpression(parent) && ["===", "!==", "==", "!="].includes(parent.operator))) return;
    if (t.isObjectProperty(parent) && parent.value === node && t.isIdentifier(parent.key) && USER_FACING_PROPERTIES.has(parent.key.name)) copy();
    for (let i = ancestors.length - 1; i >= 0; i--) {
      const a = ancestors[i]?.node;
      if (t.isJSXAttribute(a)) break;
      if (t.isJSXExpressionContainer(a)) {
        const outer = ancestors[i - 1]?.node;
        if (t.isJSXElement(outer) || t.isJSXFragment(outer)) copy();
        break;
      }
    }
    if (ACCENTED_LETTER.test(literal)) copy();
  });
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
