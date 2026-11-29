# Software Testing & Coverage Report — StockLedger

**Course:** CSE 3206 – Software Engineering Sessional  
**Student:** Asif Sarker (Roll: 2203131)

---

## 1. Testing Approach
- **TDD (Red → Green → Refactor):** Unit tests were written and run first (failing Red commits) before implementing `AuthService`, `ProductService`, `InventoryService`, `DiscountPricingStrategy`, `PaymentProcessorFactory`, `NotificationService`, and `CheckoutFacade`.
- **Mocking External Dependencies:**
  - **Database Repositories:** `UserRepository`, `ProductRepository`, `InvoiceRepository`, `NotificationRepository`, and `SupplierRepository` mocked via `jest.fn()`.
  - **Email Service:** `nodemailer` transporter (`sendMail`) mocked in `notificationService.test.js`.
  - **Payment Gateways:** `PaymentProcessorFactory` mocked in `billingEngine.test.js` (testing both `PAID` and `402 FAILED` paths).
- **Black-Box & White-Box Techniques:**
  - **BVA / EP:** Tested negative prices (`-0.01`), zero stock/price, wholesale bulk threshold (`9` vs `10` units), and password length (`< 6`).
  - **Basis-Path Testing:** Tested all 3 independent execution paths of `CheckoutFacade.processCheckout()` (stock failure, payment failure, happy path + low-stock alert).

## 2. Jest Test & Coverage Summary (`npm run test:coverage`)
- **Test Suites:** `11 passed, 11 total`
- **Test Cases:** `43 passed, 43 total`
- **Overall Coverage:** `82.44%` Statements | `62.21%` Branches | `68.29%` Functions | `82.62%` Lines
- **Core Pattern & Service Coverage:**
  - `CheckoutFacade.js`: `100%` statements
  - `DiscountPricingStrategy` classes: `97.61%` statements
  - `PaymentProcessorFactory.js`: `100%` statements
  - `AuthService.js`: `93.93%` statements
  - `BillingService.js`: `95.45%` statements
  - `NotificationService.js`: `95.23%` statements
  - `SupplierService.js`: `100%` statements
  - `InventoryService.js`: `87.50%` statements

## 3. Selenium WebDriver E2E Test
- **File:** `e2e/checkout.selenium.test.js`
- **Flow Verified:** Launches Chrome → Registers a Manager user → Adds a new Product SKU → Navigates to POS Billing → Adds 2 units to cart → Confirms checkout → Asserts `INV-` receipt banner appears in DOM.
