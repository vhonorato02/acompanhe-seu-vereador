import { expect, test } from "@playwright/test";

test.describe("PWA (ADR 0006)", () => {
  test("installable manifest with shortcuts, screenshots and a maskable icon", async ({ request }) => {
    const m = await (await request.get("/manifest.webmanifest")).json();
    expect(m.display).toBe("standalone");
    expect(m.id).toBe("/");
    expect(m.orientation).toBeUndefined();
    expect(m.launch_handler).toEqual({ client_mode: "navigate-existing" });
    expect(m.shortcuts.map((s: { url: string }) => s.url)).toEqual(["/vereadores", "/bairros", "/buscar"]);
    expect(m.shortcuts.every((s: { description?: string }) => Boolean(s.description))).toBe(true);
    expect(m.icons.some((i: { purpose?: string }) => i.purpose === "maskable")).toBe(true);
    const factors = m.screenshots.map((s: { form_factor: string }) => s.form_factor);
    expect(factors).toContain("wide");
    expect(factors).toContain("narrow");
    for (const shot of m.screenshots as { src: string }[]) {
      const res = await request.get(shot.src);
      expect(res.status(), shot.src).toBe(200);
      expect(res.headers()["content-type"]).toContain("image/jpeg");
    }
    const sw = await request.get("/sw.js");
    expect(sw.status()).toBe(200);
    expect(sw.headers()["cache-control"]).toContain("no-cache");
  });

  test("offline: a visited page opens from the device with a dated notice; unvisited pages and data do not", async ({ page, context }) => {
    await page.goto("/");
    await page.evaluate(async () => {
      await navigator.serviceWorker.ready;
    });
    await page.reload();
    await expect.poll(() => page.evaluate(() => Boolean(navigator.serviceWorker.controller))).toBe(true);

    await page.goto("/vereadores");
    await expect(page.getByRole("heading", { level: 1, name: "Vereadores em exercício" })).toBeVisible();
    await expect
      .poll(() => page.evaluate(async () => Boolean(await caches.match(location.href))), { timeout: 15_000 })
      .toBe(true);

    await context.setOffline(true);
    await page.goto("/vereadores");
    await expect(page.getByRole("heading", { level: 1, name: "Vereadores em exercício" })).toBeVisible();
    await expect(page.getByRole("status").filter({ hasText: "cópia da página salva neste aparelho em" })).toBeVisible();

    await page.goto("/vereadores?offline-check=1", { waitUntil: "commit" });
    await expect(page.getByRole("heading", { level: 1, name: "Sem conexão" })).toBeVisible();
    await expect(page.getByRole("heading", { level: 2, name: "Páginas salvas neste aparelho" })).toBeVisible();
    await expect(page.getByRole("link", { name: "Vereadores", exact: true })).toHaveAttribute("href", "/vereadores");

    const datum = await page.evaluate(async () => {
      try {
        await fetch("/dados/manifesto.json", { cache: "no-store" });
        return "respondeu";
      } catch {
        return "falhou";
      }
    });
    expect(datum).toBe("falhou");

    await context.setOffline(false);
    await page.goto("/vereadores");
    await expect(page.getByRole("heading", { level: 1, name: "Vereadores em exercício" })).toBeVisible();
    await expect(page.getByRole("status").filter({ hasText: "Sem conexão" })).toHaveCount(0);
  });
});
