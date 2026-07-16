import { test, expect } from "@playwright/test";

test.describe("Admin Panel", () => {
  test("admin login page loads", async ({ page }) => {
    await page.goto("/admin/login");
    await expect(page.locator("body")).toBeVisible();
  });

  test("admin dashboard redirects unauthenticated users", async ({ page }) => {
    await page.goto("/admin/dashboard");
    await expect(page).toHaveURL(/\/admin\/login/);
  });

  test("admin products page requires auth", async ({ page }) => {
    await page.goto("/admin/products");
    await expect(page).toHaveURL(/\/admin\/login/);
  });

  test("admin coupons page requires auth", async ({ page }) => {
    await page.goto("/admin/coupons");
    await expect(page).toHaveURL(/\/admin\/login/);
  });
});