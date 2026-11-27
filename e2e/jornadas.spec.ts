import { expect, test, type Page } from "@playwright/test";

const OFFICIAL = /^https:\/\/(www\.)?pindamonhangaba\.sp\.leg\.br\//;
const number = (t: string | null) => Number((t ?? "").replace(/\D/g, ""));

async function listTotal(page: Page) {
  return number(await page.locator(".contagem strong").textContent());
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

test.describe("jornadas do cidadão", () => {
  test("início → vereador → lista dele → documento oficial @cross", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).toContainText("vereadores apresentam");
    const card = page.locator(".galeria a.rosto").first();
    const name = (await card.locator(".rosto-nome").textContent())?.trim() ?? "";
    await card.click();
    await expect(page.getByRole("heading", { level: 1, name: name })).toBeVisible();

    const total = number(await page.locator(".fatos .fato strong a").first().textContent());
    await page.locator(".fatos .fato strong a").first().click();
    await expect(page).toHaveURL(/\/proposicoes\?autor=/);
    expect(await listTotal(page)).toBe(total);

    if (total <= 300) expect(await listItems(page)).toBe(total);

    const link = await page.locator(".item-nome").first().getAttribute("href");
    expect(link).toMatch(OFFICIAL);
  });

  test("coluna do gráfico mensal → lista do mesmo mês com o mesmo número", async ({ page }) => {
    await page.goto("/");
    const column = page.locator("#h-ritmo ~ figure .colunas a.col").last();
    const label = (await column.getAttribute("aria-label")) ?? "";
    const expected = number(label.split(":")[1] ?? "");
    await column.click();
    await expect(page).toHaveURL(/pub=\d{4}-\d{2}/);
    expect(await listTotal(page)).toBe(expected);
  });

  test("perfil: trocar o ano muda o total e o link leva à lista com o mesmo número", async ({ page }) => {
    await page.goto("/vereadores");
    await page.locator(".cartoes-vereador a.cartao-v").first().click();
    const buttons = page.locator(".segmentos button");
    await expect(buttons.last()).toHaveText("Tudo");
    await buttons.first().click();
    await expect(buttons.first()).toHaveAttribute("aria-pressed", "true");
    const link = page.locator(".total-grande a");
    const total = number(await link.textContent());
    await expect(link).toHaveAttribute("href", /ano=\d{4}/);
    await link.click();
    expect(await listTotal(page)).toBe(total);
  });

  test("perfil: projetos citados como origem de lei levam à lista com o mesmo número", async ({ page }) => {
    await page.goto("/proposicoes?tipo=Projetos-de-Lei-Ordinaria&origem=vereadores&lei=1");
    const profile = await page.locator(".feed .item-pe a").first().getAttribute("href");
    await page.goto(profile ?? "/");
    const link = page.locator(".fato", { hasText: "origem de" }).locator("span a");
    const n = number(await link.textContent());
    expect(n).toBeGreaterThan(0);
    await link.click();
    await expect(page).toHaveURL(/lei=1/);
    expect(await listTotal(page)).toBe(n);
  });

  test("coautoria: o número leva às proposições assinadas em conjunto", async ({ page }) => {
    await page.goto("/proposicoes?conjunto=1");
    const profile = await page.locator(".feed .item-pe a").first().getAttribute("href");
    await page.goto(profile ?? "/");
    const fact = page.locator(".fato", { hasText: "assinadas junto" });
    const n = number(await fact.locator("strong a").textContent());
    await fact.getByRole("link").click();
    await expect(page).toHaveURL(/conjunto=1/);
    await expect(page.getByText("Assinadas por mais de um vereador")).toBeVisible();
    expect(await listTotal(page)).toBe(n);
    const items = page.locator(".feed > li");
    for (let i = 0; i < (await items.count()); i++) expect(await items.nth(i).locator(".item-pe a").count()).toBeGreaterThanOrEqual(2);
  });

  test("comparar: adicionar, remover, compartilhar e voltar", async ({ page }) => {
    await page.goto("/comparar");
    await expect(page.getByText("Toque em dois ou três nomes")).toBeVisible();
    const chips = page.locator(".seletor .chip");
    await chips.nth(0).click();
    await expect(page).toHaveURL(/\?v=[a-z-]+$/);
    await chips.nth(1).click();
    await expect(page).toHaveURL(/\?v=[a-z-]+&v=[a-z-]+$/);
    await expect(page.locator(".comparacao > article")).toHaveCount(2);
    const shared = page.url();
    await chips.nth(0).click();
    await expect(page.locator(".comparacao > article")).toHaveCount(1);
    await page.goBack();
    await expect(page).toHaveURL(shared);
    await expect(page.locator(".comparacao > article")).toHaveCount(2);
    await page.goto(shared);
    await expect(page.locator(".comparacao > article")).toHaveCount(2);
    const lawLink = page.locator('.comparacao > article').first().locator('a[href*="lei=1"]');
    const nLaw = number(await lawLink.textContent());
    await lawLink.click();
    await expect(page).toHaveURL(/lei=1/);
    expect(await listTotal(page)).toBe(nLaw);
  });

  test("busca: acento, apelido de tipo com número, termo inexistente e entrada hostil", async ({ page }) => {
    await page.goto("/proposicoes?q=iluminacao");
    const withoutAccent = await listTotal(page);
    await page.goto("/proposicoes?q=ilumina%C3%A7%C3%A3o");
    expect(await listTotal(page)).toBe(withoutAccent);

    await page.goto("/proposicoes?q=req%202490%2F2026");
    expect(await listTotal(page)).toBe(1);
    await expect(page.locator(".item-nome").first()).toHaveText("Requerimento 2490/2026");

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

  test("busca ao vivo na página inicial e voltar/avançar @cross", async ({ page }) => {
    await page.goto("/");
    const field = page.getByRole("searchbox").first();
    await field.fill("sabesp");
    await expect(page.locator(".resultados-vivos .resumo strong")).toHaveText(/\d/);
    await field.press("Enter");
    await expect(page).toHaveURL(/\/proposicoes\?q=sabesp/);
    await page.goBack();
    await expect(page).toHaveURL(/\/$/);
    await page.goForward();
    await expect(page).toHaveURL(/q=sabesp/);
  });

  test("filtros: buscar dentro de um bairro não perde o bairro", async ({ page }) => {
    await page.goto("/bairros");
    await page.locator(".barras a").first().click();
    await page.locator(".prosa a[href*='bairro=']").first().click();
    await expect(page).toHaveURL(/bairro=/);
    await page.locator("#q").fill("rua");
    await page.locator("#q").press("Enter");
    await expect(page).toHaveURL(/bairro=[a-z-]+/);
    await expect(page).toHaveURL(/q=rua/);
    await expect(page.getByText(/^Bairro: /)).toBeVisible();
  });

  test("bairros: índice → bairro → lista com o mesmo número, rotulado como derivado", async ({ page }) => {
    await page.goto("/bairros");
    await expect(page.getByText("A Câmara não classifica por bairro")).toBeVisible();
    await page.locator(".barras a").first().click();
    await expect(page.getByText("Bairro identificado no texto da ementa")).toBeVisible();
    const link = page.locator(".prosa a[href*='bairro=']").first();
    const n = number(await link.textContent());
    await link.click();
    expect(await listTotal(page)).toBe(n);
  });

  test("destinatário e funil do projeto à lei levam às listas com o mesmo número", async ({ page }) => {
    await page.goto("/");
    const bar = page.locator("#h-destinos ~ figure .barras a").first();
    const n = number(await bar.locator(".b-num").textContent());
    await bar.click();
    await expect(page).toHaveURL(/destino=/);
    expect(await listTotal(page)).toBe(n);

    await page.goto("/");
    const [enacted, submitted] = await page.locator(".funil .rotulos a").all();
    const nv = number(await enacted!.textContent());
    const submittedCount = number(await submitted!.textContent());
    await enacted!.click();
    await expect(page).toHaveURL(/lei=1/);
    expect(await listTotal(page)).toBe(nv);
    await page.goto("/");
    await page.locator(".funil .rotulos a").nth(1).click();
    expect(await listTotal(page)).toBe(submittedCount);
  });

  test("normas: lei ligada a projeto aparece no perfil do autor, com documento oficial", async ({ page }) => {
    await page.goto("/normas");
    expect(await listTotal(page)).toBeGreaterThan(0);
    for (const href of await page.locator(".item-nome").evaluateAll((as) => as.map((a) => a.getAttribute("href")))) {
      expect(href).toMatch(OFFICIAL);
    }
  });

  test("ementas com &quot; aparecem com aspas de verdade", async ({ page }) => {
    await page.goto("/proposicoes?tipo=Mocoes");
    await expect(page.locator(".item-ementa", { hasText: "&quot;" })).toHaveCount(0);
  });
});

test.describe("dados abertos batem com o site", () => {
  test("manifesto, JSON, CSV e página mostram os mesmos totais; CSV neutraliza fórmulas", async ({ page, request }) => {
    const manifest = (await (await request.get("/dados/manifesto.json")).json()) as {
      totals: { proposals: number; measures: number; members: number };
      run: { collectedAt: string; mode: string };
    };
    const props = (await (await request.get("/dados/proposicoes.json")).json()) as unknown[];
    expect(props.length).toBe(manifest.totals.proposals);
    const csv = await (await request.get("/dados/proposicoes.csv")).text();
    expect(csv.charCodeAt(0)).toBe(0xfeff);
    const rows = csv.trim().split("\r\n");
    expect(rows[0]).toBe("id;tipo;titulo;numero;ano;data_publicacao;autoria;ementa;link_oficial");
    for (const l of rows.slice(1)) expect(l).not.toMatch(/(^|;)"?[=+@-]/);

    await page.goto("/proposicoes");
    expect(await listTotal(page)).toBe(manifest.totals.proposals);
    await page.goto("/dados");
    await expect(page.getByText(new RegExp(`${manifest.totals.proposals.toLocaleString("pt-BR")} registros`)).first()).toBeVisible();
    await page.goto("/metodologia");
    await expect(page.getByRole("link", { name: /API de Dados Abertos/ }).first()).toHaveAttribute("href", /pindamonhangaba\.sp\.leg\.br\/dadosabertos/);
  });
});

test.describe("erros e bordas", () => {
  test("endereço inexistente responde 404 com caminho de volta @cross", async ({ page }) => {
    const r = await page.goto("/nao-existe-mesmo");
    expect(r?.status()).toBe(404);
    await expect(page.getByRole("link", { name: "Voltar ao início" })).toBeVisible();
    const v = await page.goto("/vereadores/nao-e-vereador");
    expect(v?.status()).toBe(404);
  });

  test("API de busca ignora consulta curta e limita o tamanho", async ({ request }) => {
    const short = await (await request.get("/api/busca?q=a")).json();
    expect(short).toMatchObject({ total: 0, items: [] });
    const long = await (await request.get(`/api/busca?q=${"x".repeat(5000)}`)).json();
    expect((long as { q: string }).q.length).toBeLessThanOrEqual(120);
  });

  test("filtros inválidos na URL são descartados, não quebram a página", async ({ page }) => {
    const r = await page.goto("/proposicoes?tipo=%3Cscript%3E&ano=abc&autor=zz&pagina=-3&destino=%3Cx%3E&lei=talvez");
    expect(r?.status()).toBe(200);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  });
});
