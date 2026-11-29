# Merge Conflict Resolution Log — StockLedger

**Course:** CSE 3206 – Software Engineering Sessional  
**Requirement:** At least one merge conflict, with a note on how you resolved it.

---

## Conflict Event: Merging `feature/billing-engine` into `main`
- **Branches Involved:** `main` (which had just merged `feature/product-inventory`) and `feature/billing-engine` (branched earlier from the same base commit on `main`).
- **Conflicting File:** `backend/src/app.js`
- **Cause:** Both feature branches independently imported their new Express route module (`productRoutes.js` vs. `billingRoutes.js`) and registered `app.use(...)` at the exact same lines in `createApp()`.
- **Conflict Markers Observed:**
  ```js
  <<<<<<< HEAD
  const createProductRouter = require('./routes/productRoutes');
  =======
  const createBillingRouter = require('./routes/billingRoutes');
  >>>>>>> feature/billing-engine
  ```
- **How It Was Resolved:**
  1. Inspected both `HEAD` (`main`) and incoming (`feature/billing-engine`) changes in `backend/src/app.js`.
  2. Kept **both** router imports (`createProductRouter` and `createBillingRouter`) and mounted both `/api/products` and `/api/billing` middleware blocks cleanly without dropping either module.
  3. Removed all Git conflict markers (`<<<<<<<`, `=======`, `>>>>>>>`).
  4. Re-ran `npm run lint` and `npm run test:coverage` to verify all unit and integration tests across Auth, Products/Inventory, and Billing passed together before committing the merge.
