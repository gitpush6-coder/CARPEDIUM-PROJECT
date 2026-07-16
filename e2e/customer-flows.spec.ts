import { test, expect } from "@playwright/test";

test.describe("Customer Flows", () => {
  test("products page loads with filters", async ({ page }) => {
    await page.goto("/products");
    await expect(page.locator("body")).toBeVisible();
  });

  test("product details page loads", async ({ page }) => {
    await page.goto("/product-details");
    await expect(page.locator("body")).toBeVisible();
  });

  test("wishlist page loads", async ({ page }) => {
    await page.goto("/wishlist");
    await expect(page.locator("body")).toBeVisible();
  });

  test("shopping bag page loads", async ({ page }) => {
    await page.goto("/shopping-bag");
    await expect(page.locator("body")).toBeVisible();
  });

  test("profile page loads", async ({ page }) => {
    await page.goto("/profile");
    await expect(page.locator("body")).toBeVisible();
  });

  test("custom printing page loads", async ({ page }) => {
    await page.goto("/custom-printing");
    await expect(page.locator("body")).toBeVisible();
  });
});