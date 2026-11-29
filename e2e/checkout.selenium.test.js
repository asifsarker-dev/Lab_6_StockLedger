const { Builder, By, until } = require('selenium-webdriver');
const assert = require('assert');

const FRONTEND_URL = process.env.FRONTEND_URL || 'http://localhost:5173';

async function runCheckoutE2ETest() {
  const driver = await new Builder().forBrowser('chrome').build();

  try {
    console.log('1. Opening StockLedger frontend:', FRONTEND_URL);
    await driver.get(FRONTEND_URL);

    // Switch to Register mode and create a temporary Manager account
    const toggleBtn = await driver.wait(
      until.elementLocated(By.css('[data-testid="auth-toggle"]')),
      10000
    );
    await toggleBtn.click();

    const uniqueEmail = `e2e_${Date.now()}@stockledger.local`;
    await driver.findElement(By.css('[data-testid="auth-name"]')).sendKeys('E2E Manager');
    await driver.findElement(By.css('[data-testid="auth-email"]')).sendKeys(uniqueEmail);
    await driver.findElement(By.css('[data-testid="auth-password"]')).sendKeys('password123');
    await driver.findElement(By.css('[data-testid="auth-submit"]')).click();

    // Wait for Inventory dashboard to load
    await driver.wait(until.elementLocated(By.css('[data-testid="prod-sku"]')), 10000);
    console.log('2. Logged in and Inventory tab loaded.');

    // Add a product SKU
    const sku = `E2E-${Date.now().toString().slice(-4)}`;
    await driver.findElement(By.css('[data-testid="prod-sku"]')).sendKeys(sku);
    await driver.findElement(By.css('[data-testid="prod-name"]')).sendKeys('Selenium Test Scanner');
    await driver.findElement(By.css('[data-testid="prod-price"]')).sendKeys('1000');
    await driver.findElement(By.css('[data-testid="prod-stock"]')).sendKeys('15');
    await driver.findElement(By.css('[data-testid="add-product-btn"]')).click();

    // Navigate to POS Billing tab
    await driver.sleep(800);
    await driver.findElement(By.css('[data-testid="nav-billing"]')).click();
    await driver.wait(until.elementLocated(By.css('[data-testid="add-to-cart-btn"]')), 10000);
    console.log('3. Switched to POS Billing tab.');

    // Add 2 units to cart and confirm checkout
    await driver.findElement(By.css('[data-testid="cart-qty"]')).clear();
    await driver.findElement(By.css('[data-testid="cart-qty"]')).sendKeys('2');
    await driver.findElement(By.css('[data-testid="add-to-cart-btn"]')).click();
    await driver.findElement(By.css('[data-testid="confirm-checkout-btn"]')).click();

    // Verify invoice receipt banner appears
    const receiptEl = await driver.wait(
      until.elementLocated(By.css('[data-testid="checkout-receipt"]')),
      10000
    );
    const receiptText = await receiptEl.getText();
    assert(receiptText.includes('INV-'), `Expected invoice number in receipt, got: ${receiptText}`);
    console.log('4. E2E Checkout Passed! Receipt:', receiptText);
  } finally {
    await driver.quit();
  }
}

runCheckoutE2ETest().catch((err) => {
  console.error('Selenium E2E Test Failed:', err);
  process.exit(1);
});
