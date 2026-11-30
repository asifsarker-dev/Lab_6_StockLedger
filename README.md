# StockLedger — Smart Inventory & Billing Management System

> **Course:** CSE 3206 – Software Engineering Sessional (22 Series, RUET)  
> **Student:** Asif Sarker (Roll: 2203131)  
> **Stack:** MERN (MongoDB, Express.js, React, Node.js)  
> **Self-Directed Tool:** Swagger / OpenAPI 3.0 (`swagger-jsdoc` + `swagger-ui-express`)

---

## Overview
**StockLedger** is a modular, extensible Inventory and Point-of-Sale (POS) Billing web application built following the full Software Development Lifecycle (SDLC): Agile sprint planning, UML modeling, GoF Design Patterns, Test-Driven Development (TDD) with mocked external dependencies, Selenium E2E testing, GitHub Actions CI, and live OpenAPI documentation.

## Functional Modules
1. **Auth & Role-Based Access (`auth`)** — Register/Login for `Admin`, `Manager`, and `Cashier` (JWT + `bcryptjs`).
2. **Product & SKU Catalog (`products`)** — CRUD, SKU uniqueness, category filtering, and reorder threshold tracking.
3. **Stock Inventory & Reorder Guard (`inventory`)** — Stock-in/stock-out adjustments, low-stock detection, and oversell prevention.
4. **Billing & Invoice Checkout (`billing`)** — Multi-item invoice generation, dynamic discount/tax strategies, and multi-gateway payment processing.
5. **Notifications & Audit Log (`notifications`)** — Persistent low-stock alerts and invoice receipt emails (`nodemailer`, mocked in unit tests).
6. **Supplier & Restock Log (`suppliers`)** — Supplier directory and restock history (extensibility module).

## Design Patterns Applied
- **Structural — Facade (`CheckoutFacade`)**: Orchestrates stock validation/deduction, billing calculation, invoice persistence, and notification dispatch behind `processCheckout()`.
- **Behavioral — Strategy (`DiscountPricingStrategy`)**: Swappable pricing policies (`RegularPricingStrategy`, `WholesaleBulkStrategy`, `SeasonalPromoStrategy`, `TaxExemptStrategy`).
- **Creational — Factory Method (`PaymentProcessorFactory`)**: Instantiates `CardPaymentProcessor`, `BkashPaymentProcessor`, or `CashPaymentProcessor` cleanly without coupling `BillingService`.

## Project Structure
```text
stockledger/
├── .github/workflows/       # GitHub Actions CI pipeline
├── docs/                    # Requirements, UML & Design Patterns, Wireframes, Test Report, Learning Log
├── backend/                 # Express REST API, Mongoose models, Patterns, Jest TDD unit & mock tests
├── frontend/                # React (Vite) Inventory & POS Billing UI
└── e2e/                     # Selenium WebDriver E2E test suite
```

## Quick Start (Available from Sprint 1+)
```bash
# Backend
cd backend && npm install && npm run dev

# Run Jest TDD Unit & Mock Tests with Coverage
cd backend && npm test -- --coverage

# Frontend
cd frontend && npm install && npm run dev

# Open Interactive API Docs (Swagger UI)
# http://localhost:5000/api-docs
```

## Documentation Index
- [Requirements & User Stories](docs/requirements.md)
- [Process Model, Sprints & Design Patterns (UML)](docs/process-model-and-design-patterns.md)
- [Interactive UI Wireframe Prototype](docs/wireframes/prototype.html)
