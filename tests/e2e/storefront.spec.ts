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
