import { expect, test } from "@playwright/test";

const internalMarker = /NEEDS_REVIEW|SUPER_ADMIN|ORDER_MANAGER|DATABASE_URL|BETTER_AUTH|AUTH_NOT_CONFIGURED|webhook|mock|sandbox|staging|preview-середовище/i;

test("public pages expose only customer-facing copy and navigation", async ({ page }) => {
  test.setTimeout(60_000);
  for (const route of ["/", "/catalog", "/sets", "/courses", "/certificates", "/favorites", "/cart", "/checkout", "/account", "/delivery", "/returns", "/privacy", "/orders/status"]) {
    await page.goto(route);
    await expect(page.locator("body")).not.toContainText(internalMarker);
    await expect(page.locator('a[href^="/admin"]')).toHaveCount(0);
  }
});

test("anonymous admin receives a safe 404 without admin HTML", async ({ page }) => {
  const response = await page.goto("/admin/catalog");
  expect(response?.status()).toBe(404);
  await expect(page.getByRole("heading", { name: "Сторінку не знайдено" })).toBeVisible();
  await expect(page.locator("body")).not.toContainText(/Admin|NEEDS_REVIEW|SUPER_ADMIN|ORDER_MANAGER|Review flags/i);
  await expect(page.locator(".evidence-card")).toHaveCount(0);
});

test("catalog API and direct product URLs do not disclose unpublished evidence", async ({ page, request }) => {
  const catalog = await request.get("/api/catalog");
  expect(catalog.status()).toBe(200);
  const catalogBody = await catalog.text();
  expect(JSON.parse(catalogBody)).toEqual({ products: [] });
  expect(catalogBody).not.toMatch(/NEEDS_REVIEW|missing_fields|review_flags|price_status/i);

  const response = await page.goto("/products/krem-spf-50-revitalizant");
  expect(response?.status()).toBe(404);
  await expect(page.getByText("SPF 50")).toHaveCount(0);
  await expect(page.locator("body")).not.toContainText(/NEEDS_REVIEW|spf50|120000|OWNER_CONFIRMED/i);
});

test("catalog filters remain URL-synced without exposing private records", async ({ page }) => {
  await page.goto("/catalog");
  await page.getByLabel("Пошук").fill("крем");
  await page.getByLabel("Категорія").selectOption("cream");
  await page.getByRole("button", { name: "Застосувати" }).click();
  await expect(page).toHaveURL(/q=%D0%BA%D1%80%D0%B5%D0%BC/);
  await expect(page).toHaveURL(/category=cream/);
  await expect(page.getByText("Знайдено: 0")).toBeVisible();
  await expect(page.locator(".evidence-card")).toHaveCount(0);
});

test("order status query parameters cannot disclose or reflect customer data", async ({ page }) => {
  await page.goto("/orders/status?publicId=1&email=victim%40example.com&phone=380000000000");
  await expect(page.getByRole("heading", { name: "Статус замовлення" })).toBeVisible();
  await expect(page.getByText("victim@example.com")).toHaveCount(0);
  await expect(page.getByText("380000000000")).toHaveCount(0);
  await expect(page.locator("body")).not.toContainText(/orderId|payment|customerEmail|customerPhone/i);
});

test("internal documents and private indexing surfaces are not served", async ({ request }) => {
  for (const route of ["/SECURITY.md", "/HANDOFF_SOL.md", "/HANDOFF_TERRA.md", "/LUNA_FINDINGS.md", "/MISSING_DATA.md", "/media/review/README.md", "/sitemap.xml"]) {
    const response = await request.get(route);
    expect(response.status(), route).toBe(404);
  }
});

test("public API errors are neutral and do not return stack details", async ({ request }) => {
  const response = await request.get("/api/auth/get-session");
  expect(response.status()).toBe(503);
  const body = await response.text();
  expect(body).toContain("Сервіс тимчасово недоступний");
  expect(body).not.toMatch(/AUTH_|DATABASE|SECRET|Prisma|postgres|stack|C:\\Users\\/i);
});

test("cart and checkout remain non-transactional before catalog launch", async ({ page }) => {
  await page.goto("/cart");
  await expect(page.getByRole("heading", { name: "Кошик порожній" })).toBeVisible();
  await expect(page.getByText("Оформити замовлення")).toHaveAttribute("aria-disabled", "true");
  await page.goto("/checkout");
  await expect(page.getByRole("heading", { name: "Немає доступних позицій" })).toBeVisible();
});
