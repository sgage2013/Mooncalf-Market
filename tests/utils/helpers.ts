import { expect, Page } from "@playwright/test";

export async function login(page: Page) {
  
  // Navigate to the landing page
  await page.goto("https://mooncalf-market.onrender.com/");

  // Wait for the home page to load by checking for the door image
  await page.getByAltText("Glowing Magical Door").waitFor();

  // Locate the image and click it to get to the log in page
  await page.getByAltText("Glowing Magical Door").click();

  // Wait for the URL to change to the login page
  await page.waitForURL("https://mooncalf-market.onrender.com/login");

  // Locate and click the demo login button
  await page.getByRole("button", { name: "Demo login" }).click();

  //Assert that the hero content is visible
  await expect(page.locator(".hero-content")).toBeVisible({ timeout: 10000 });
}

export async function clearCart(page: Page) {

//Start listening before navigating so the response isnt missed
   const cartLoaded = page.waitForResponse(
    (res) => res.url().includes("/api/cart") && res.request().method() === "GET"
  );

  // Navigate to the cart page
  await page.goto("https://mooncalf-market.onrender.com/cart");
  await cartLoaded;

// Check if the "Empty Knapsack" button is visible and click it if it is
  const emptyButton = page.getByRole("button", { name: "Empty Knapsack" });
if (await emptyButton.isVisible()) {
  await emptyButton.click();
}

  //Once the cart is emptied, click the link to return to the home page
  await page.getByRole('link', {name: "Time to visit the shops" }).click();


//Assert that the cart has 0 items
await expect(page.locator('.cart-badge')).toHaveText('0');
}