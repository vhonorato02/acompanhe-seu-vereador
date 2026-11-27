import { chromium } from "@playwright/test";
import { mkdirSync } from "node:fs";

const base = process.argv[2] ?? "http://localhost:3100";
const out = process.argv[3] ?? "e2e-artifacts/design";
const routes = (process.argv[4] ?? "/,/vereadores,/vereadores/{first},/bairros,/buscar?q=buraco,/proposicoes,/como-funciona")
  .split(",")
  .filter(Boolean);
const viewports = [
  { name: "360", width: 360, height: 760, mobile: true },
  { name: "412", width: 412, height: 915, mobile: true },
  { name: "1440", width: 1440, height: 900, mobile: false },
];
const schemes = ["light", "dark"];

mkdirSync(out, { recursive: true });
const browser = await chromium.launch();
let firstMember = null;
for (const scheme of schemes) {
  for (const viewport of viewports) {
    const ctx = await browser.newContext({
      viewport: { width: viewport.width, height: viewport.height },
      deviceScaleFactor: 1,
      isMobile: viewport.mobile,
      hasTouch: viewport.mobile,
      colorScheme: scheme,
      locale: "pt-BR",
    });
    const page = await ctx.newPage();
    const broken = [];
    page.on("response", (res) => {
      const type = res.request().resourceType();
      if ((type === "stylesheet" || type === "script") && res.status() >= 400) broken.push(`${res.status()} ${res.url()}`);
    });
    for (const template of routes) {
      let route = template;
      if (route.includes("{first}")) {
        if (!firstMember) {
          await page.goto(new URL("/vereadores", base).href, { waitUntil: "networkidle" });
          firstMember = await page.locator('a[href^="/vereadores/"]').first().getAttribute("href");
        }
        route = firstMember ?? "/vereadores";
      }
      const response = await page.goto(new URL(route, base).href, { waitUntil: "networkidle" });
      if (response && response.url() !== new URL(route, base).href) console.warn(`warning: ${route} redirected to ${response.url()}`);
      if (broken.length > 0) {
        console.error(`CSS/JS failed on ${route} (stale server on the port?): ${broken.join(" | ")}`);
        process.exit(1);
      }
      const file = `${out}/${viewport.name}-${scheme}${route.replace(/[/?=&]+/g, "_") || "_"}.png`;
      await page.screenshot({ path: file, fullPage: true });
      const height = await page.evaluate(() => document.documentElement.scrollHeight);
      const slice = viewport.height * 2;
      for (let y = 0, i = 1; y < height && i <= 4; y += slice, i++) {
        await page.screenshot({
          path: file.replace(".png", `-p${i}.png`),
          fullPage: true,
          clip: { x: 0, y, width: viewport.width, height: Math.min(slice, height - y) },
        });
      }
      console.log(file, height);
    }
    await ctx.close();
  }
}
await browser.close();
