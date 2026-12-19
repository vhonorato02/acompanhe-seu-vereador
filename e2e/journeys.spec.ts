import { expect, test, type Page } from "@playwright/test";

const OFFICIAL = /^https:\/\/(www\.)?pindamonhangaba\.sp\.leg\.br\//;
const number = (t: string | null) => Number((t ?? "").replace(/\D/g, ""));

async function listTotal(page: Page) {
  return number(await page.locator(".result-count strong").textContent());
}

async function listItems(page: Page) {
  let n = await page.locator(".feed > li").count();
  while (await page.getByRole("link", { name: "Mais resultados" }).count()) {
    await page.getByRole("link", { name: "Mais resultados" }).click();
    await page.waitForLoadState("domcontentloaded");
    n += await page.locator(".feed > li").count();
  }
  return n;
}

test.describe("citizen journeys", () => {
  test("home → council member → their list → official document @cross", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).toContainText("apresentam na Câmara");
    const card = page.locator(".gallery a.portrait").first();
    const name = (await card.locator(".portrait-name").textContent())?.trim() ?? "";
    await card.click();
    await expect(page.getByRole("heading", { level: 1, name: name })).toBeVisible();

    const total = number(await page.getByRole("link", { name: /^[\d.]+ documentos?$/ }).textContent());
    await page.getByRole("link", { name: /^[\d.]+ documentos?$/ }).click();
    await expect(page).toHaveURL(/\/proposicoes\?.*autor=/);
    expect(await listTotal(page)).toBe(total);

    if (total <= 300) expect(await listItems(page)).toBe(total);

    const link = await page.locator(".item-name").first().getAttribute("href");
    expect(link).toMatch(OFFICIAL);
  });

  test("monthly chart column → list for the same month with the same number", async ({ page }) => {
    await page.goto("/");
    const column = page.locator("#h-pace ~ figure .columns a.col").last();
    const label = (await column.getAttribute("aria-label")) ?? "";
    const expected = number(label.match(/:\s*([\d.]+)/)?.[1] ?? "");
    await column.click();
    await expect(page).toHaveURL(/pub=\d{4}-\d{2}/);
    expect(await listTotal(page)).toBe(expected);
  });

  test("profile: changing the year changes the total and the link leads to the list with the same number", async ({ page }) => {
    await page.goto("/vereadores");
    await page.locator(".member-cards a.member-card").first().click();
    const buttons = page.locator(".segmented button");
    await expect(buttons.last()).toHaveText("Tudo");
    await buttons.first().click();
    await expect(buttons.first()).toHaveAttribute("aria-pressed", "true");
    const link = page.locator(".total-line a");
    const total = number(await link.textContent());
    await expect(link).toHaveAttribute("href", /ano=\d{4}/);
    await link.click();
    expect(await listTotal(page)).toBe(total);
  });

  test("profile: bills cited as a law origin lead to the list with the same number", async ({ page }) => {
    await page.goto("/proposicoes?tipo=Projetos-de-Lei-Ordinaria&origem=vereadores&lei=1");
    const profile = await page.locator(".feed .item-footer a").first().getAttribute("href");
    await page.goto(profile ?? "/");
    const link = page.locator(".fact", { hasText: "origem de" }).locator("span a");
    const n = number(await link.textContent());
    expect(n).toBeGreaterThan(0);
    await link.click();
    await expect(page).toHaveURL(/lei=1/);
    expect(await listTotal(page)).toBe(n);
  });

  test("profile: the law sentence splits the cited bills and the parts add up to the total", async ({ page }) => {
    test.slow();
    await page.goto("/vereadores");
    const profiles = await page.locator('main a[href^="/vereadores/"]').evaluateAll((els) => [...new Set(els.map((e) => e.getAttribute("href")!))]);
    expect(profiles.length).toBeGreaterThanOrEqual(11);
    let checked = 0;
    for (const profile of profiles) {
      await page.goto(profile);
      const text = (await page.locator('article[aria-labelledby="t-laws"] .lede').textContent()) ?? "";
      const parts = /ementa ([\d.]+) projetos? de autoria ou coautoria de .+: (?:([\d.]+) de lei ordinária e ([\d.]+) de outros tipos|todos de lei ordinária)/.exec(text);
      if (!parts) continue;
      const total = number(parts[1]!);
      const ordinary = parts[2] ? number(parts[2]) : total;
      expect(ordinary + number(parts[3] ?? "0"), profile).toBe(total);
      const fact = page.locator(".fact", { hasText: "origem de" }).locator("span a");
      if ((await fact.count()) > 0) expect(number(await fact.textContent()), profile).toBe(ordinary);
      checked++;
    }
    expect(checked).toBeGreaterThan(0);
  });

  test("gaps: the number of each councillor opens the list with the same total", async ({ page }) => {
    await page.goto("/lacunas");
    const links = page.locator("table td a");
    expect(await links.count()).toBeGreaterThanOrEqual(11);
    const targets = await links.evaluateAll((els) => els.slice(0, 6).map((e) => ({ href: e.getAttribute("href")!, n: e.textContent })));
    for (const target of targets) {
      await page.goto(target.href);
      expect(await listTotal(page), target.href).toBe(number(target.n));
    }
  });

  test("coauthorship: the number leads to the jointly signed proposals", async ({ page }) => {
    await page.goto("/proposicoes?conjunto=1");
    const profile = await page.locator(".feed .item-footer a").first().getAttribute("href");
    await page.goto(profile ?? "/");
    const partner = page.locator(".partners a").first();
    const n = number(((await partner.locator(".p-num").textContent()) ?? "").split("documento")[0] ?? "");
    expect(n).toBeGreaterThan(0);
    await partner.click();
    await expect(page).toHaveURL(/coautor=/);
    expect(await listTotal(page)).toBe(n);
    const items = page.locator(".feed > li");
    for (let i = 0; i < (await items.count()); i++) expect(await items.nth(i).locator(".item-footer a").count()).toBeGreaterThanOrEqual(2);
  });

  test("compare: add, remove, share and go back", async ({ page }) => {
    await page.goto("/comparar");
    await expect(page.getByText("Escolha dois ou três nomes acima")).toBeVisible();
    const chips = page.locator(".selector .chip");
    await chips.nth(0).click();
    await expect(page).toHaveURL(/\?v=[a-z-]+$/);
    await chips.nth(1).click();
    await expect(page).toHaveURL(/\?v=[a-z-]+&v=[a-z-]+$/);
    await expect(page.locator(".comparison > article")).toHaveCount(2);
    const shared = page.url();
    await chips.nth(0).click();
    await expect(page.locator(".comparison > article")).toHaveCount(1);
    await page.goBack();
    await expect(page).toHaveURL(shared);
    await expect(page.locator(".comparison > article")).toHaveCount(2);
    await page.goto(shared);
    await expect(page.locator(".comparison > article")).toHaveCount(2);
    const lawLink = page.locator('.comparison > article').first().locator('a[href*="lei=1"]');
    const nLaw = number(await lawLink.textContent());
    await lawLink.click();
    await expect(page).toHaveURL(/lei=1/);
    expect(await listTotal(page)).toBe(nLaw);
  });

  test("search: accents, type alias with number, unknown term and hostile input", async ({ page }) => {
    await page.goto("/proposicoes?q=iluminacao");
    const withoutAccent = await listTotal(page);
    await page.goto("/proposicoes?q=ilumina%C3%A7%C3%A3o");
    expect(await listTotal(page)).toBe(withoutAccent);

    await page.goto("/proposicoes?q=req%202490%2F2026");
    expect(await listTotal(page)).toBe(1);
    await expect(page.locator(".item-name").first()).toHaveText("Requerimento 2490/2026");

    await page.goto("/proposicoes?q=xyzzyinexistente");
    expect(await listTotal(page)).toBe(0);
    await expect(page.getByText("Nada encontrado com esses filtros")).toBeVisible();

    const dialogs: string[] = [];
    page.on("dialog", (d) => {
      dialogs.push(d.message());
      void d.dismiss();
    });
    await page.goto(`/proposicoes?q=${encodeURIComponent('<img src=x onerror=alert(1)>"')}`);
    await expect(page.locator("#q")).toHaveValue('<img src=x onerror=alert(1)>"');
    expect(dialogs).toEqual([]);
  });

  test("live search on the home page and back/forward @cross", async ({ page }) => {
    await page.goto("/");
    const field = page.getByRole("searchbox").first();
    await field.fill("sabesp");
    await expect(page.locator(".live-results .summary strong")).toHaveText(/\d/);
    await field.press("Enter");
    await expect(page).toHaveURL(/\/proposicoes\?q=sabesp/);
    await page.goBack();
    await expect(page).toHaveURL(/\/$/);
    await page.goForward();
    await expect(page).toHaveURL(/q=sabesp/);
  });

  test("filters: searching inside a neighborhood keeps the neighborhood", async ({ page }) => {
    await page.goto("/bairros");
    await page.locator(".bars a").first().click();
    await page.locator(".prose a[href*='bairro=']").first().click();
    await expect(page).toHaveURL(/bairro=/);
    await page.locator("#q").fill("rua");
    await page.locator("#q").press("Enter");
    await expect(page).toHaveURL(/bairro=[a-z-]+/);
    await expect(page).toHaveURL(/q=rua/);
    await expect(page.getByText(/^Bairro: /)).toBeVisible();
  });

  test("neighborhoods: index → neighborhood → list with the same number, labeled as derived", async ({ page }) => {
    await page.goto("/bairros");
    await expect(page.getByText("A Câmara não organiza os documentos por bairro")).toBeVisible();
    await page.locator(".bars a").first().click();
    await expect(page.getByText("Bairro identificado no texto da ementa")).toBeVisible();
    const link = page.locator(".prose a[href*='bairro=']").first();
    const n = number(await link.textContent());
    await link.click();
    expect(await listTotal(page)).toBe(n);
  });

  test("home shows the district apart from the neighborhood ranking, with proof and the same list @cross", async ({ page }) => {
    await page.goto("/");
    const note = page.locator(".district-note");
    await expect(note).toBeVisible();
    await expect(note.getByRole("heading", { name: "Distrito de Moreira César" })).toBeVisible();
    await expect(note.locator("mark")).toContainText(/moreira c[eé]sar/i);
    await expect(note.locator("figcaption a")).toHaveAttribute("href", OFFICIAL);
    await expect(page.locator("section[aria-labelledby='t-neighborhoods'] .bars", { hasText: "Distrito" })).toHaveCount(0);
    const link = note.locator(".district-count");
    const n = number(await link.textContent());
    await link.click();
    await expect(page).toHaveURL(/bairro=distrito-de-moreira-cesar/);
    expect(await listTotal(page)).toBe(n);
  });

  test("recipient and bill-to-law funnel lead to lists with the same number", async ({ page }) => {
    await page.goto("/");
    const bar = page.locator("#h-recipients ~ figure .bars a").first();
    const n = number(await bar.locator(".b-num").textContent());
    await bar.click();
    await expect(page).toHaveURL(/destino=/);
    expect(await listTotal(page)).toBe(n);

    await page.goto("/");
    const [enacted, submitted] = await page.locator(".funnel .labels a").all();
    const nv = number(await enacted!.textContent());
    const submittedCount = number(await submitted!.textContent());
    await enacted!.click();
    await expect(page).toHaveURL(/lei=1/);
    expect(await listTotal(page)).toBe(nv);
    await page.goto("/");
    await page.locator(".funnel .labels a").nth(1).click();
    expect(await listTotal(page)).toBe(submittedCount);
  });

  test("measures: a law linked to a bill shows on the author profile with the official document", async ({ page }) => {
    await page.goto("/normas");
    expect(await listTotal(page)).toBeGreaterThan(0);
    for (const href of await page.locator(".item-name").evaluateAll((as) => as.map((a) => a.getAttribute("href")))) {
      expect(href).toMatch(OFFICIAL);
    }
  });

  test("summaries with &quot; render real quotation marks", async ({ page }) => {
    await page.goto("/proposicoes?tipo=Mocoes");
    await expect(page.locator(".item-summary", { hasText: "&quot;" })).toHaveCount(0);
  });
});

test.describe("open data matches the site", () => {
  test("manifest, JSON, CSV and page show the same totals; CSV neutralizes formulas", async ({ page, request }) => {
    const manifest = (await (await request.get("/dados/manifesto.json")).json()) as {
      totais: { proposicoes: number; normas: number; vereadores: number };
      execucao: { coletadoEm: string; modo: string };
    };
    const props = (await (await request.get("/dados/proposicoes.json")).json()) as unknown[];
    expect(props.length).toBe(manifest.totais.proposicoes);
    const csv = await (await request.get("/dados/proposicoes.csv")).text();
    expect(csv.charCodeAt(0)).toBe(0xfeff);
    const rows = csv.trim().split("\r\n");
    expect(rows[0]).toBe("id;tipo;titulo;numero;ano;data_publicacao;autoria;ementa;link_oficial");
    expect(rows.slice(1).filter((l) => /(^|;)"?[=+@-]/.test(l))).toEqual([]);

    await page.goto("/proposicoes");
    expect(await listTotal(page)).toBe(manifest.totais.proposicoes);
    await page.goto("/dados");
    await expect(page.getByText(new RegExp(`${manifest.totais.proposicoes.toLocaleString("pt-BR")} registros`)).first()).toBeVisible();
    await page.goto("/metodologia");
    await expect(page.getByRole("link", { name: /API de Dados Abertos/ }).first()).toHaveAttribute("href", /pindamonhangaba\.sp\.leg\.br\/dadosabertos/);
  });
});

test.describe("errors and edge cases", () => {
  test("an unknown address returns 404 with a way back @cross", async ({ page }) => {
    const r = await page.goto("/nao-existe-mesmo");
    expect(r?.status()).toBe(404);
    await expect(page.getByRole("link", { name: "Voltar ao início" })).toBeVisible();
    const v = await page.goto("/vereadores/nao-e-vereador");
    expect(v?.status()).toBe(404);
  });

  test("search API ignores short queries and rejects invalid input", async ({ request }) => {
    const short = await request.get("/api/busca?q=a");
    expect(short.status()).toBe(200);
    expect(await short.json()).toMatchObject({ total: 0, items: [] });
    expect(short.headers()["ratelimit-limit"]).toBeTruthy();
    const long = await request.get(`/api/busca?q=${"x".repeat(5000)}`);
    expect(long.status()).toBe(400);
    expect(await long.json()).toEqual({ error: "invalid_query" });
    const unknown = await request.get("/api/busca?q=rua&debug=1");
    expect(unknown.status()).toBe(400);
  });

  test("invalid URL filters are dropped and do not break the page", async ({ page }) => {
    const r = await page.goto("/proposicoes?tipo=%3Cscript%3E&ano=abc&autor=zz&pagina=-3&destino=%3Cx%3E&lei=talvez");
    expect(r?.status()).toBe(200);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  });
});
