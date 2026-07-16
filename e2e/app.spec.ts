import { test, expect } from "@playwright/test";

test.describe("Application", () => {
  test("homepage loads correctly", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("body")).toBeVisible();
  });

  test("products page is accessible", async ({ page }) => {
    await page.goto("/products");
    await expect(page.locator("body")).toBeVisible();
  });

  test("about page is accessible", async ({ page }) => {
    await page.goto("/about");
    await expect(page.locator("body")).toBeVisible();
  });

  test("contact page is accessible", async ({ page }) => {
    await page.goto("/contact");
    await expect(page.locator("body")).toBeVisible();
  });

  test("size guide page is accessible", async ({ page }) => {
    await page.goto("/size-guide");
    await expect(page.locator("body")).toBeVisible();
  });
});