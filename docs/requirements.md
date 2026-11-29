# Software Requirements Specification & Process Model — StockLedger

**Project:** StockLedger (Smart Inventory & Billing Management System)  
**Course:** CSE 3206 – Software Engineering Sessional  
**Author:** Asif Sarker (Roll: 2203131)

---

## 1. Chosen Process Model & Justification

### Selected Model: **Agile (Iterative Sprint-Based Scrum adapted for Solo Development)**
StockLedger is developed across 6 short, time-boxed sprints (Sprint 0 through Sprint 5/6), where each sprint delivers a tested, version-controlled vertical slice of functionality:
- **Incremental Delivery:** Core infrastructure (Auth + Swagger + CI) ships in Sprint 1, Inventory & Billing engines in Sprint 2, Checkout Facade & Notifications in Sprint 3, React UI in Sprint 4, and E2E/Coverage verification in Sprint 5.
- **Built-in Quality Gates:** Every sprint enforces Test-Driven Development (TDD), Git feature branching, Pull Request review checks, and automated GitHub Actions CI before merging into `main`.
- **Adaptability:** Pricing discount policies, tax rules, and supplier tracking can be added or refined between sprints without reworking the entire architecture.

### Rejected Alternative: **Waterfall Model**
Waterfall freezes all requirements and design specifications before writing code and defers integration and testing until late in the lifecycle. For a full-stack MERN application built with TDD and iterative PR reviews, Waterfall delays defect discovery in stock-concurrency checks, pricing edge cases, and frontend-backend API contracts.

---

## 2. Functional Requirements

| ID | Module | Requirement Description |
|---|---|---|
| **FR-1** | Auth | Users can register and log in with email and password; passwords must be hashed using `bcryptjs`, and sessions authenticated via JWT. |
| **FR-2** | Auth (RBAC) | The system enforces role-based permissions for `Admin` (full access), `Manager` (products, inventory, suppliers, reports), and `Cashier` (POS billing checkout & invoice view). |
| **FR-3** | Products | Authorized users (`Admin`/`Manager`) can create, read, update, and delete products with unique SKU, name, category, unit price (`>= 0`), tax rate, and reorder threshold. |
| **FR-4** | Products | Users can search products by name or SKU and filter by category or low-stock status. |
| **FR-5** | Inventory | Managers can record stock-in (restock) and manual stock-out adjustments with audit timestamps. |
| **FR-6** | Inventory | The system automatically prevents checkout or stock-out when requested quantity exceeds available stock (`requestedQty > currentStock`). |
| **FR-7** | Billing | Cashiers can create multi-item invoices by selecting products, quantities, a pricing strategy (`Regular`, `WholesaleBulk`, `SeasonalPromo`, `TaxExempt`), and a payment method (`Card`, `bKash`, `Cash`). |
| **FR-8** | Billing | The system calculates item subtotals, strategy discounts, taxes, and grand total deterministically and persists the finalized invoice in MongoDB. |
| **FR-9** | Billing (Facade) | Completing a checkout atomically validates & deducts inventory, processes payment via the selected payment handler, saves the invoice, and triggers notifications. |
| **FR-10** | Notifications | When stock drops at or below a product's reorder threshold after checkout, the system creates a persistent low-stock alert in MongoDB and dispatches an email alert. |
| **FR-11** | Notifications | Upon successful checkout, an invoice receipt email is dispatched to the customer/cashier email (mocked in unit tests). |
| **FR-12** | Suppliers | Managers can record supplier contacts and link restock entries to a supplier for traceability. |

---

## 3. Non-Functional Requirements

| ID | Category | Requirement Description |
|---|---|---|
| **NFR-1** | Security | Passwords are never stored in plaintext (`bcryptjs` cost factor `>= 10`); protected endpoints reject missing/expired JWTs with `401 Unauthorized` and insufficient roles with `403 Forbidden`. |
| **NFR-2** | Performance | Standard API read/write endpoints respond within `< 500 ms` under normal local/staging load. |
| **NFR-3** | Maintainability & Extensibility | Business logic follows GoF design patterns (Facade, Strategy, Factory Method) so new discount rules or payment gateways require adding a single class without modifying core checkout orchestration. |
| **NFR-4** | Testability & Reliability | Core domain services achieve `>= 80%` unit test coverage using Jest with mocked database, payment, and email dependencies, verified automatically by GitHub Actions CI. |
| **NFR-5** | Usability & Accessibility | The React UI reflows cleanly across desktop (`1440px`), tablet (`768px`), and mobile (`375px`) viewports with WCAG AA color contrast (`>= 4.5:1`) and clear validation errors. |
| **NFR-6** | API Documentation | All REST endpoints and request/response schemas are documented interactively using OpenAPI 3.0 (`/api-docs`). |

---

## 4. User Stories & Acceptance Criteria

### US-1: Role-Based Login (`Admin`, `Manager`, `Cashier`)
> **As a** store staff member, **I want to** log in securely with my credentials, **so that** I can access only the inventory or billing tools authorized for my role.
- **Acceptance Criteria:**
  - Valid credentials return `200 OK` with a signed JWT containing `userId` and `role`.
  - Invalid email or password returns `401 Unauthorized` without revealing which field failed.
  - A `Cashier` attempting `DELETE /api/products/:id` receives `403 Forbidden`.

### US-2: Manage Product Catalog & Reorder Thresholds
> **As a** store manager, **I want to** add and update products with unit prices and reorder thresholds, **so that** cashiers bill accurate prices and low stock is flagged early.
- **Acceptance Criteria:**
  - Duplicate SKU returns `409 Conflict`.
  - Negative price or negative initial stock returns `400 Bad Request`.
  - Products appear immediately in search results after creation and persist in MongoDB.

### US-3: Process Multi-Item POS Checkout with Discount Strategy
> **As a** cashier, **I want to** bill multiple items, apply an eligible pricing policy, and accept Card, bKash, or Cash payment, **so that** customer checkout is fast and error-free.
- **Acceptance Criteria:**
  - Selecting `WholesaleBulk` applies 10% discount when total item quantity `>= 10`.
  - Attempting to check out more units than available in stock aborts the transaction with `400 Insufficient Stock` and leaves inventory unchanged.
  - Successful payment deducts stock, saves an invoice ID, and returns a complete itemized receipt.

### US-4: Automated Low-Stock Alert
> **As a** store manager, **I want to** receive automatic alerts when a sale drops stock at or below its reorder level, **so that** I can restock before running out.
- **Acceptance Criteria:**
  - If `postCheckoutStock <= reorderLevel`, a `LOW_STOCK` notification record is saved in MongoDB and an email notification is triggered.

### US-5: Interactive API Exploration via Swagger
> **As a** frontend or QA developer, **I want to** inspect and test live API schemas in Swagger UI, **so that** integration issues are caught immediately.
- **Acceptance Criteria:**
  - Navigating to `/api-docs` renders the full OpenAPI 3.0 specification with Bearer JWT authorization support.

---

## 5. High-Level Use Case Summary

| Use Case ID | Name | Primary Actor | Trigger | Main Outcome |
|---|---|---|---|---|
| **UC-1** | Authenticate Staff | Admin / Manager / Cashier | User submits login form | JWT issued; dashboard unlocked by role |
| **UC-2** | Manage Inventory Item | Manager | Manager adds/updates/restocks SKU | Product persisted; stock log updated |
| **UC-3** | Execute Checkout | Cashier | Cashier submits cart & payment | Stock validated/deducted, payment verified, invoice & receipt created |
| **UC-4** | Trigger Reorder Alert | System (CheckoutFacade) | Post-sale stock `<= reorderLevel` | Alert saved & email dispatched to manager |
| **UC-5** | Record Supplier Restock | Manager | Shipment arrives from supplier | Stock increased & supplier restock note saved |
