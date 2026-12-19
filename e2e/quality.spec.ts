import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const ROUTES = [
  "/", "/vereadores", "/vereadores/marco-mayor", "/comparar?v=marco-mayor&v=ana-paula-goffi", "/bairros", "/proposicoes",
  "/proposicoes?q=sabesp", "/normas", "/metodologia", "/como-funciona", "/dados", "/correcoes", "/sobre", "/privacidade", "/termos", "/lacunas", "/comecar",
];

test.describe("accessibility (axe, WCAG 2.2 A/AA)", () => {
  for (const route of ROUTES) {
    for (const schema of ["light", "dark"] as const) {
      test(`${route} in ${schema} theme @cross`, async ({ page }) => {
        await page.emulateMedia({ colorScheme: schema });
        await page.goto(route);

        for (const d of await page.locator("details").all()) await d.evaluate((el) => ((el as HTMLDetailsElement).open = true));
        const r = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).analyze();
        const summary = r.violations.map((v) => `${v.id} (${v.impact}): ${v.nodes.slice(0, 3).map((n) => n.target.join(" ")).join(" | ")}`);
        expect(summary, summary.join("\n")).toEqual([]);
      });
    }
  }

  test("glossary links retain a usable touch target when panels open", async ({ page }) => {
    await page.goto("/como-funciona");
    for (const d of await page.locator("#tipos ~ .accordions details").all()) await d.evaluate((el) => ((el as HTMLDetailsElement).open = true));
    const links = page.locator(".accordion-list-link");
    expect(await links.count()).toBeGreaterThan(0);
    for (const link of await links.all()) {
      const box = await link.boundingBox();
      expect(box?.height).toBeGreaterThanOrEqual(44);
    }
  });

  test("keyboard: the skip link moves to the content and focus is visible", async ({ page }) => {
    await page.goto("/");
    await page.keyboard.press("Tab");
    const skip = page.getByRole("link", { name: "Pular para o conteúdo" });
    await expect(skip).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(page.locator("#conteudo")).toBeFocused();
    await page.keyboard.press("Tab");

    const outline = await page.evaluate(() => {
      const el = document.activeElement as Element;
      return getComputedStyle(el.closest(".search-field") ?? el).outlineStyle;
    });
    expect(outline).not.toBe("none");
  });

  test("one h1 per page and no skipped heading levels", async ({ page }) => {
    for (const route of ROUTES) {
      await page.goto(route);
      await expect(page.locator("h1"), route).toHaveCount(1);
      const levels = await page.locator("main h1, main h2, main h3, main h4").evaluateAll((hs) => hs.map((h) => Number(h.tagName[1])));
      for (let i = 1; i < levels.length; i++) expect(levels[i]! - levels[i - 1]!, `${route}: ${levels.join(",")}`).toBeLessThanOrEqual(1);
    }
  });

  test("200% zoom: no horizontal scrolling", async ({ page }) => {
    for (const route of ["/", "/vereadores/marco-mayor", "/proposicoes", "/comparar?v=marco-mayor&v=ana-paula-goffi", "/lacunas", "/comecar", "/bairros/araretama"]) {
      await page.goto(route);
      await page.evaluate(() => {
        document.documentElement.style.fontSize = "200%";
      });
      const remainder = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      expect(remainder, route).toBeLessThanOrEqual(1);
    }
  });

  test("400% zoom (320 px wide): content reflows without horizontal scrolling @cross", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 568 });
    for (const route of ["/", "/vereadores/marco-mayor", "/proposicoes", "/lacunas", "/metodologia", "/bairros", "/normas", "/comecar"]) {
      await page.goto(route);
      const remainder = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      expect(remainder, route).toBeLessThanOrEqual(1);
      const cut = await page.locator(".item-date").evaluateAll((els) => els.filter((el) => el.getBoundingClientRect().right > window.innerWidth).length);
      expect(cut, `${route}: dates cut at the edge`).toBe(0);
    }
  });

  test("reduced motion: no animation or transition runs longer than an instant @cross", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    for (const route of ["/", "/vereadores/marco-mayor", "/proposicoes"]) {
      await page.goto(route);
      const moving = await page.evaluate(() => {
        const seconds = (list: string) => Math.max(...list.split(",").map((v) => (v.trim().endsWith("ms") ? parseFloat(v) / 1000 : parseFloat(v))));
        return [...document.querySelectorAll("body *")]
          .filter((el) => {
            const s = getComputedStyle(el);
            return (s.animationName !== "none" && seconds(s.animationDuration) > 0.02) || seconds(s.transitionDuration) > 0.02;
          })
          .map((el) => `${el.tagName}.${el.getAttribute("class") ?? ""}`)
          .slice(0, 5);
      });
      expect(moving, route).toEqual([]);
    }
  });

  test("static pages never rebuild on a visit and stay at most five minutes in a shared cache", async ({ request }) => {
    for (const route of ["/", "/vereadores", "/vereadores/marco-mayor", "/bairros/araretama", "/lacunas", "/metodologia"]) {
      const res = await request.get(route);
      expect(res.headers()["cache-control"], route).toBe("s-maxage=300, stale-while-revalidate=60");
      expect(res.headers()["x-nextjs-cache"], route).toBe("HIT");
    }
  });

  test("official council member photos render in original colors (no grayscale filter)", async ({ page, request }) => {
    await page.goto("/");
    const leaves = await page.locator('link[rel="stylesheet"]').evaluateAll((els) =>
      els.map((e) => e.getAttribute("href")).filter((h): h is string => Boolean(h)),
    );
    expect(leaves.length).toBeGreaterThan(0);
    for (const href of leaves) {
      const css = await (await request.get(href)).text();
      expect(css).not.toMatch(/grayscale\s*\(/i);
    }
    const imgsHome = page.locator(".portrait-photo img");
    if ((await imgsHome.count()) > 0) {
      expect(await imgsHome.first().evaluate((img) => getComputedStyle(img).filter)).toBe("none");
    }
    await page.goto("/vereadores/marco-mayor");
    const profileImages = page.locator(".profile-photo img");
    if ((await profileImages.count()) > 0) {
      expect(await profileImages.first().evaluate((img) => getComputedStyle(img).filter)).toBe("none");
    }
  });

  test("app menu sets the theme (Claro, Escuro, Automático) with AA contrast and closes on Esc @cross", async ({ page }, info) => {
    test.slow();
    await page.goto("/");
    const openMenu = async () => {
      const mobileBtn = page.getByRole("button", { name: "Mais" });
      if (await mobileBtn.isVisible()) {
        await mobileBtn.click();
      } else {
        await page.getByRole("button", { name: "Menu" }).click();
      }
      await expect(page.locator("dialog.sheet[open]")).toBeVisible();
    };

    await openMenu();
    const dlg = page.locator("dialog.sheet");
    await expect(dlg.getByRole("link", { name: "Comparar vereadores" })).toHaveAttribute("href", "/comparar");
    await expect(dlg.getByRole("link", { name: "Leis e normas" })).toHaveAttribute("href", "/normas");
    await expect(dlg.getByRole("link", { name: "Metodologia e limites" })).toHaveAttribute("href", "/metodologia");

    await dlg.getByRole("button", { name: "Escuro" }).click();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
    expect(await page.evaluate(() => localStorage.getItem("asv-theme"))).toBe("dark");
    expect(await page.evaluate(() => getComputedStyle(document.body).backgroundColor)).toBe("rgb(11, 14, 10)");
    await page.waitForTimeout(280);
    await page.screenshot({ path: `e2e-artifacts/screenshots/${info.project.name}-menu-dark.png` });
    const axeDark = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).analyze();
    expect(axeDark.violations, axeDark.violations.map((v) => v.id).join(", ")).toEqual([]);

    await page.reload();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
    expect(await page.evaluate(() => getComputedStyle(document.body).backgroundColor)).toBe("rgb(11, 14, 10)");

    await openMenu();
    await dlg.getByRole("button", { name: "Claro" }).click();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
    expect(await page.evaluate(() => localStorage.getItem("asv-theme"))).toBe("light");
    expect(await page.evaluate(() => getComputedStyle(document.body).backgroundColor)).toBe("rgb(246, 247, 243)");
    await page.waitForTimeout(280);
    await page.screenshot({ path: `e2e-artifacts/screenshots/${info.project.name}-menu-light.png` });
    const axeLight = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).analyze();
    expect(axeLight.violations, axeLight.violations.map((v) => v.id).join(", ")).toEqual([]);

    await dlg.getByRole("button", { name: "Automático" }).click();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "system");
    expect(await page.evaluate(() => localStorage.getItem("asv-theme"))).toBeNull();

    await page.keyboard.press("Escape");
    await expect(page.locator("dialog.sheet[open]")).toHaveCount(0);
  });
});

test.describe("SEO, sharing and headers", () => {
  test("per-route metadata, absolute canonical and share image", async ({ page, request }) => {
    const titles = new Set<string>();
    for (const route of ["/", "/vereadores", "/vereadores/marco-mayor", "/bairros", "/metodologia", "/dados", "/lacunas", "/comecar"]) {
      await page.goto(route);
      const title = await page.title();
      expect(title).toContain("Acompanhe seu Vereador");
      titles.add(title);
      const canonical = await page.locator('link[rel="canonical"]').getAttribute("href");
      expect(canonical, route).toBe(`https://acompanhe-seu-vereador.vercel.app${route === "/" ? "" : route}`);
      expect(await page.locator('meta[name="description"]').getAttribute("content")).toBeTruthy();
      expect(await page.locator('meta[property="og:image"]').first().getAttribute("content")).toMatch(/^https:\/\//);
    }
    expect(titles.size).toBe(8);
    expect(await page.locator('meta[name="color-scheme"]').getAttribute("content")).toBe("light dark");
    const og = await request.get("/opengraph-image");
    expect(og.headers()["content-type"]).toContain("image/png");
  });

  test("robots, sitemap and manifest", async ({ request }) => {
    const robots = await (await request.get("/robots.txt")).text();
    expect(robots).toContain("Sitemap: https://acompanhe-seu-vereador.vercel.app/sitemap.xml");
    const sitemap = await (await request.get("/sitemap.xml")).text();
    expect(sitemap).toContain("<loc>https://acompanhe-seu-vereador.vercel.app/vereadores/marco-mayor</loc>");
    expect(sitemap).not.toContain("/api/");
    const manifest = (await (await request.get("/manifest.webmanifest")).json()) as { name: string; icons: Array<{ src: string; purpose?: string }> };
    expect(manifest.name).toContain("Acompanhe seu Vereador");
    for (const i of manifest.icons) expect((await request.get(i.src)).status(), i.src).toBe(200);
    expect(manifest.icons.some((i) => i.purpose === "maskable")).toBe(true);
  });

  test("structured data (JSON-LD) and citar.txt", async ({ page, request }) => {
    const blocksOf = async (route: string) => {
      await page.goto(route);
      const blocks = await page.locator('script[type="application/ld+json"]').allTextContents();
      return blocks.flatMap((b) => [JSON.parse(b)].flat() as Array<Record<string, unknown>>);
    };
    const types = async (route: string) => (await blocksOf(route)).map((x) => String(x["@type"] ?? ""));
    const start = await blocksOf("/");
    expect(start.map((x) => x["@type"])).toEqual(expect.arrayContaining(["NGO", "WebSite"]));
    const site = start.find((x) => x["@type"] === "WebSite");
    expect(site?.potentialAction).toMatchObject({ "@type": "SearchAction" });
    expect(await types("/dados")).toContain("Dataset");
    expect(await types("/vereadores/marco-mayor")).toEqual(expect.arrayContaining(["Person", "BreadcrumbList"]));
    expect(await types("/bairros/araretama")).toContain("BreadcrumbList");
    const citation = await request.get("/citar.txt");
    expect(citation.status()).toBe(200);
    const text = await citation.text();
    expect(text).toContain("# Acompanhe seu Vereador");
    expect(text).toContain("/vereadores/marco-mayor");
    expect(text).toMatch(/não faz ranking/);
  });

  test("security headers and no console errors @cross", async ({ page }) => {
    const errors: string[] = [];
    page.on("console", (m) => {
      if (m.type() === "error") errors.push(m.text());
    });
    page.on("pageerror", (e) => errors.push(e.message));
    const r = await page.goto("/vereadores/marco-mayor");
    const h = r!.headers();
    expect(h["content-security-policy"]).toContain("frame-ancestors 'none'");
    expect(h["x-content-type-options"]).toBe("nosniff");
    expect(h["strict-transport-security"]).toContain("max-age");
    expect(h["x-powered-by"]).toBeUndefined();
    await page.goto("/");
    await page.getByRole("searchbox").first().fill("rua");
    await page.waitForTimeout(600);
    expect(errors).toEqual([]);
  });

  test("API endpoints expose noindex and a cache policy without secrets", async ({ request }) => {
    const res = await request.get("/api/health");
    expect(res.status()).toBe(200);
    expect(res.headers()["cache-control"]).toContain("no-store");
    expect(res.headers()["x-robots-tag"]).toBe("noindex, nofollow");
    const body = (await res.json()) as Record<string, unknown>;
    expect(body.ok).toBe(true);
    expect(typeof body.version).toBe("string");
    expect(typeof body.sha).toBe("string");
    expect(String(body.sha).length).toBeGreaterThan(0);
    expect(typeof body.collectedAt).toBe("string");
    expect(Number(body.proposals)).toBeGreaterThan(0);

    const search = await request.get("/api/busca?q=rua");
    expect(search.status()).toBe(200);
    expect(search.headers()["cache-control"]).toContain("no-store");
    expect(search.headers()["x-robots-tag"]).toBe("noindex, nofollow");
  });
});

test.describe("screenshots per viewport", () => {
  for (const route of ["/", "/vereadores/marco-mayor", "/comparar?v=marco-mayor&v=ana-paula-goffi", "/bairros", "/proposicoes?bairro=araretama", "/metodologia", "/lacunas", "/comecar"]) {
    test(`screenshot ${route}`, async ({ page }, info) => {
      for (const schema of ["light", "dark"] as const) {
        await page.emulateMedia({ colorScheme: schema, reducedMotion: "reduce" });
        await page.goto(route);
        await page.waitForLoadState("networkidle");
        const remainder = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
        expect(remainder, `${route} transborda na horizontal`).toBeLessThanOrEqual(1);
        const name = `${info.project.name}-${schema}-${route.replace(/[^a-z0-9]+/gi, "_").replace(/^_|_$/g, "") || "inicio"}.png`;
        await page.screenshot({ path: `e2e-artifacts/screenshots/${name}`, fullPage: true });
      }
    });
  }
});
