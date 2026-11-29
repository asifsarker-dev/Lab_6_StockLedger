# Design Patterns & UML Architecture — StockLedger

**Course:** CSE 3206 – Software Engineering Sessional  
**Requirement:** At least 3 GoF Design Patterns from at least 2 categories, UML Class Diagram, Problem Solved, and Rejected Alternative for each.

StockLedger applies **3 GoF Design Patterns spanning all 3 categories** (Structural, Behavioral, Creational):

---

## 1. Structural Pattern: **Facade (`CheckoutFacade`)**

- **Location:** `backend/src/patterns/facades/CheckoutFacade.js`
- **Problem It Solves:**  
  Completing a POS billing checkout requires coordinating four distinct subsystems in a strict order:
  1. `InventoryService` — verify stock availability for every cart item and deduct quantities atomically.
  2. `BillingService` — apply the selected `DiscountPricingStrategy`, compute tax, and invoke `PaymentProcessorFactory` to charge the customer.
  3. `InvoiceRepository` — persist the finalized invoice document in MongoDB.
  4. `NotificationService` — send the customer receipt email and emit `LOW_STOCK` alerts if any item falls at or below its reorder threshold.

  Without a Facade, the Express route controller (`POST /api/checkout`) would be tightly coupled to all four subsystems, duplicating orchestration logic and making isolated unit testing painful. `CheckoutFacade.processCheckout(checkoutInput)` exposes a single, clean entry point while keeping each subsystem independent and mockable.
- **Alternative Rejected:** **Direct Controller Orchestration (or Mediator Pattern)**  
  Putting multi-service orchestration directly inside Express controllers mixes HTTP transport concerns (`req`/`res`) with business workflows, violating Single Responsibility. Meanwhile, a full **Mediator** adds unnecessary bidirectional pub-sub indirection for a deterministic linear checkout pipeline.

---

## 2. Behavioral Pattern: **Strategy (`DiscountPricingStrategy`)**

- **Location:** `backend/src/patterns/strategies/`
  - `DiscountPricingStrategy.js` (base interface/contract)
  - `RegularPricingStrategy.js` (0% discount, standard 5% VAT)
  - `WholesaleBulkStrategy.js` (10% discount when total units `>= 10`, standard 5% VAT)
  - `SeasonalPromoStrategy.js` (15% promotional discount, standard 5% VAT)
  - `TaxExemptStrategy.js` (0% discount, 0% VAT for tax-exempt goods)
- **Problem It Solves:**  
  Inventory & billing systems frequently introduce or adjust promotional discounts, bulk-tier rules, and tax exemptions. Embedding `if/else` or `switch` branches inside `BillingService` violates the Open/Closed Principle and grows brittle over time. Strategy encapsulates each pricing algorithm behind a uniform `calculateTotal(lineItems)` method so `BillingService` can swap strategies dynamically at runtime.
- **Alternative Rejected:** **Template Method Pattern**  
  Template Method relies on class inheritance (`BillingService` subclasses overriding step hooks), which locks the pricing behavior at object-instantiation time and creates a rigid class hierarchy whenever discount and tax rules vary independently.

---

## 3. Creational Pattern: **Factory Method (`PaymentProcessorFactory`)**

- **Location:** `backend/src/patterns/factories/`
  - `PaymentProcessorFactory.js`
  - `CardPaymentProcessor.js`
  - `BkashPaymentProcessor.js`
  - `CashPaymentProcessor.js`
- **Problem It Solves:**  
  Customers pay via multiple methods (`card`, `bkash`, `cash`), each requiring different validation rules, transaction reference formats, and gateway calls. `PaymentProcessorFactory.createProcessor(method)` centralizes object creation and returns a standardized `PaymentProcessor` instance with a `.charge(amount, metadata)` method. Adding a new method (e.g., `NagadPaymentProcessor`) only requires adding one new class and one factory mapping—without touching `BillingService`.
- **Alternative Rejected:** **Singleton Pattern (or Direct `new` in `BillingService`)**  
  Using `new CardPaymentProcessor()` directly inside `BillingService` creates hard coupling to concrete classes, while a Singleton gateway registry introduces shared mutable global state that makes parallel Jest unit tests and mocking harder to isolate.

---

## 4. UML Class Diagram

```mermaid
classDiagram
    direction TB

    class CheckoutController {
        <<Express Route Handler>>
        +POST /api/checkout(req, res)
    }

    class CheckoutFacade {
        <<Facade>>
        -InventoryService inventoryService
        -BillingService billingService
        -InvoiceRepository invoiceRepo
        -NotificationService notificationService
        +processCheckout(cartItems, pricingType, paymentMethod, user) Promise~Invoice~
    }

    class InventoryService {
        +validateAndDeductStock(cartItems) Promise~DeductedItem[]~
        +getLowStockItems(items) Product[]
    }

    class BillingService {
        -DiscountPricingStrategy strategy
        -PaymentProcessorFactory paymentFactory
        +setStrategy(strategy) void
        +calculateAndCharge(items, pricingType, paymentMethod, meta) Promise~BillingResult~
    }

    class InvoiceRepository {
        +create(invoiceData) Promise~Invoice~
    }

    class NotificationService {
        -Transporter mailTransporter
        -NotificationRepository notificationRepo
        +sendReceipt(email, invoice) Promise~void~
        +sendLowStockAlert(products) Promise~void~
    }

    class DiscountPricingStrategy {
        <<Interface>>
        +calculate(items) PricingBreakdown
    }
    class RegularPricingStrategy {
        +calculate(items) PricingBreakdown
    }
    class WholesaleBulkStrategy {
        +calculate(items) PricingBreakdown
    }
    class SeasonalPromoStrategy {
        +calculate(items) PricingBreakdown
    }
    class TaxExemptStrategy {
        +calculate(items) PricingBreakdown
    }

    class PaymentProcessorFactory {
        <<Factory>>
        +createProcessor(method) PaymentProcessor
    }

    class PaymentProcessor {
        <<Interface>>
        +charge(amount, meta) Promise~PaymentResult~
    }
    class CardPaymentProcessor {
        +charge(amount, meta) Promise~PaymentResult~
    }
    class BkashPaymentProcessor {
        +charge(amount, meta) Promise~PaymentResult~
    }
    class CashPaymentProcessor {
        +charge(amount, meta) Promise~PaymentResult~
    }

    CheckoutController ..> CheckoutFacade : calls
    CheckoutFacade *--> InventoryService : orchestrates
    CheckoutFacade *--> BillingService : orchestrates
    CheckoutFacade *--> InvoiceRepository : persists via
    CheckoutFacade *--> NotificationService : notifies via

    BillingService o--> DiscountPricingStrategy : delegates pricing
    BillingService ..> PaymentProcessorFactory : requests handler

    DiscountPricingStrategy <|.. RegularPricingStrategy
    DiscountPricingStrategy <|.. WholesaleBulkStrategy
    DiscountPricingStrategy <|.. SeasonalPromoStrategy
    DiscountPricingStrategy <|.. TaxExemptStrategy

    PaymentProcessorFactory ..> PaymentProcessor : creates
    PaymentProcessor <|.. CardPaymentProcessor
    PaymentProcessor <|.. BkashPaymentProcessor
    PaymentProcessor <|.. CashPaymentProcessor
```
