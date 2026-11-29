# Self-Directed Learning Log — StockLedger (Swagger / OpenAPI 3.0)

**Course:** CSE 3206 – Software Engineering Sessional  
**Student:** Asif Sarker (Roll: 2203131)  
**Selected New Tool:** Swagger / OpenAPI 3.0 (`swagger-jsdoc` + `swagger-ui-express`)

---

## Entry 1 — Sprint 1: OpenAPI 3.0 Setup & Documentation Comparison
- **Date:** 2026-11-29
- **Activity:** Configured `swagger-jsdoc` and `swagger-ui-express` in `backend/src/config/swagger.js` and mounted `/api-docs` with Bearer JWT authentication.
- **Comparison:** Compared OpenAPI 3.0 against manual Markdown API docs and static Postman collections. Manual docs go stale whenever routes change, while code-adjacent `@openapi` JSDoc blocks stay version-controlled with the Express handlers.
- **Issue Solved:** `swagger-jsdoc` initially produced empty `paths` because `./src/routes/*.js` resolves from `backend/` rather than the repo root. Running from `backend/` fixed path discovery.

## Entry 2 — Sprint 2 & 3: Documenting Products, Billing, Checkout & Suppliers
- **Date:** 2026-11-29
- **Activity:** Added `@openapi` schemas and route specs across `productRoutes.js`, `billingRoutes.js`, `checkoutRoutes.js`, `notificationRoutes.js`, and `supplierRoutes.js`.
- **Key Takeaway:** Defining shared schemas (`ProductRequest`, `AuthResponse`, `ErrorResponse`) in `swagger.js` avoided repeating payload shapes across endpoints and made frontend Axios integration faster.

## Entry 3 — Sprint 4 & 5: Live Verification & Test Alignment
- **Date:** 2026-11-29
- **Activity:** Verified that Swagger specs align with Supertest integration tests and React frontend API calls, and planned next-step skills (TypeScript + Docker Compose) to enforce compile-time type safety alongside OpenAPI.
