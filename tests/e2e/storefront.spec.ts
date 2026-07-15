import { expect, test } from "@playwright/test";

test("storefront is navigable and does not publish review records", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Догляд");
  await page.getByRole("link", { name: "Переглянути каталог" }).click();
  await expect(page).toHaveURL(/\/catalog$/);
  await expect(page.getByText("Усі надані позиції мають статус NEEDS_REVIEW")).toBeVisible();
  await expect(page.locator(".admin-card")).toHaveCount(0);
});

test("cart and checkout remain disabled while catalog is unpublished", async ({ page }) => {
  await page.goto("/cart");
  await expect(page.getByRole("heading", { name: "Кошик порожній" })).toBeVisible();
  await expect(page.getByText("Оформити замовлення")).toHaveAttribute("aria-disabled", "true");
  await page.goto("/checkout");
  await expect(page.getByRole("heading", { name: "Немає доступних позицій" })).toBeVisible();
});

test("anonymous admin preview does not disclose draft cards", async ({ page }) => {
  await page.goto("/admin/catalog");
  await expect(page.getByRole("heading", { name: "Доступ закрито" })).toBeVisible();
  await expect(page.locator(".admin-card")).toHaveCount(0);
});

test("catalog filters are URL-synced without exposing review records", async ({ page }) => {
  await page.goto("/catalog");
  await page.getByLabel("Пошук").fill("крем");
  await page.getByLabel("Категорія").selectOption("cream");
  await page.getByRole("button", { name: "Застосувати" }).click();
  await expect(page).toHaveURL(/q=%D0%BA%D1%80%D0%B5%D0%BC/);
  await expect(page).toHaveURL(/category=cream/);
  await expect(page.getByText("Знайдено: 0")).toBeVisible();
  await expect(page.locator(".admin-card")).toHaveCount(0);
});

test("unpublished product URL does not reveal evidence", async ({ page }) => {
  await page.goto("/products/krem-spf-50-revitalizant");
  await expect(page.getByRole("heading", { name: "Сторінка товару недоступна" })).toBeVisible();
  await expect(page.getByText("SPF 50")).toHaveCount(0);
});
