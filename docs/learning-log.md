# Self-Directed Learning Log — StockLedger (Swagger / OpenAPI 3.0)

**Course:** CSE 3206 – Software Engineering Sessional  
**Student:** Asif Sarker (Roll: 2203131)  
**Selected New Tool:** Swagger / OpenAPI 3.0 (`swagger-jsdoc` + `swagger-ui-express`)

---

## Entry 1 — Sprint 1: Setting Up OpenAPI 3.0 & Comparing Documentation Approaches
- **Date:** 2026-11-29
- **What I Learned:**
  - Configured `swagger-jsdoc` to scan `@openapi` JSDoc blocks inside Express route files (`./src/routes/*.js`) and serve an interactive Swagger UI at `/api-docs` via `swagger-ui-express`.
  - Defined reusable `components.schemas` and a Bearer JWT `securityScheme` so protected routes can be authorized and tested directly inside the browser.
- **Comparison with Alternative (Manual Markdown Docs / Static Postman Collections):**
  - Writing manual Markdown tables or exporting static Postman collections quickly drifts out of sync when routes, validation rules, or response fields change.
  - Keeping OpenAPI annotations directly above each Express route ensures the API documentation is version-controlled alongside the code and stays accurate as modules evolve.
- **Challenge Faced:**
  - Initially `swagger-jsdoc` returned an empty `paths` object because the `apis` glob path is resolved relative to the current working directory (`backend/`). Verified that running `node src/server.js` from `backend/` resolves `./src/routes/*.js` cleanly.
