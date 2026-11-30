import os
import docx
from docx.shared import Inches, Pt, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.table import WD_TABLE_ALIGNMENT
from docx.oxml import parse_xml
from docx.oxml.ns import nsdecls


def set_cell_bg(cell, hex_color):
    tc_pr = cell._tc.get_or_add_tcPr()
    tc_pr.append(parse_xml(f'<w:shd {nsdecls("w")} w:fill="{hex_color}"/>'))


def set_cell_margins(cell, top=80, bottom=80, left=120, right=120):
    tc_pr = cell._tc.get_or_add_tcPr()
    tc_pr.append(
        parse_xml(
            f'<w:tcMar {nsdecls("w")}>'
            f'<w:top w:w="{top}" w:type="dxa"/>'
            f'<w:bottom w:w="{bottom}" w:type="dxa"/>'
            f'<w:left w:w="{left}" w:type="dxa"/>'
            f'<w:right w:w="{right}" w:type="dxa"/>'
            f'</w:tcMar>'
        )
    )


def set_borders(table, color="CBD5E1"):
    tbl_pr = table._tbl.tblPr
    tbl_pr.append(
        parse_xml(
            f'<w:tblBorders {nsdecls("w")}>'
            f'<w:top w:val="single" w:sz="4" w:space="0" w:color="{color}"/>'
            f'<w:bottom w:val="single" w:sz="4" w:space="0" w:color="{color}"/>'
            f'<w:insideH w:val="single" w:sz="4" w:space="0" w:color="{color}"/>'
            f'<w:insideV w:val="single" w:sz="4" w:space="0" w:color="{color}"/>'
            f'<w:left w:val="none"/><w:right w:val="none"/>'
            f'</w:tblBorders>'
        )
    )


def fmt(run, size=11, bold=False, italic=False, color=(15, 23, 42)):
    run.font.name = "Calibri"
    run.font.size = Pt(size)
    run.bold = bold
    run.italic = italic
    run.font.color.rgb = RGBColor(*color)
    return run


def build_report():
    doc = docx.Document()
    for s in doc.sections:
        s.top_margin = Inches(0.8)
        s.bottom_margin = Inches(0.8)
        s.left_margin = Inches(0.85)
        s.right_margin = Inches(0.85)

    normal = doc.styles["Normal"]
    normal.font.name = "Calibri"
    normal.font.size = Pt(11)
    normal.font.color.rgb = RGBColor(15, 23, 42)
    normal.paragraph_format.line_spacing = 1.15
    normal.paragraph_format.space_after = Pt(4)

    def h1(text):
        p = doc.add_paragraph()
        p.paragraph_format.space_before = Pt(10)
        p.paragraph_format.space_after = Pt(4)
        p.paragraph_format.keep_with_next = True
        fmt(p.add_run(text), size=13, bold=True, color=(30, 58, 138))

    def h2(text):
        p = doc.add_paragraph()
        p.paragraph_format.space_before = Pt(7)
        p.paragraph_format.space_after = Pt(2)
        p.paragraph_format.keep_with_next = True
        fmt(p.add_run(text), size=11.5, bold=True, color=(51, 65, 85))

    def bullet(label, text):
        p = doc.add_paragraph(style="List Bullet")
        p.paragraph_format.space_after = Pt(2)
        fmt(p.add_run(f"{label}: "), bold=True)
        fmt(p.add_run(text))

    def add_table(headers, rows, col_widths):
        t = doc.add_table(rows=1, cols=len(headers))
        t.alignment = WD_TABLE_ALIGNMENT.CENTER
        t.autofit = False
        for i, h in enumerate(headers):
            c = t.rows[0].cells[i]
            c.width = Inches(col_widths[i])
            fmt(c.paragraphs[0].add_run(h), size=10.5, bold=True)
            set_cell_bg(c, "F1F5F9")
            set_cell_margins(c)
        for row_data in rows:
            cells = t.add_row().cells
            for i, val in enumerate(row_data):
                cells[i].width = Inches(col_widths[i])
                fmt(cells[i].paragraphs[0].add_run(val), size=10)
                set_cell_margins(cells[i])
        set_borders(t)

    # Header Block
    p_title = doc.add_paragraph()
    p_title.paragraph_format.space_after = Pt(2)
    fmt(p_title.add_run("CSE 3206 – Software Engineering Sessional (Lab 6 Report)\n"), size=14, bold=True, color=(30, 58, 138))
    fmt(p_title.add_run("StockLedger: Smart Inventory & Billing System (MERN Stack)"), size=12, bold=True)

    p_meta = doc.add_paragraph()
    p_meta.paragraph_format.space_after = Pt(8)
    fmt(
        p_meta.add_run(
            "Student: Asif Sarker | Roll: 2203131 (22 Series) | RUET CSE\n"
            "GitHub Repository: https://github.com/asifsarker-dev/Lab_6_StockLedger"
        ),
        size=10,
        italic=True,
        color=(71, 85, 105),
    )

    def add_screenshot(filename, caption, width_in=6.2):
        img_path = os.path.join(os.path.dirname(__file__), "screenshots", filename)
        if not os.path.exists(img_path):
            return
        p_img = doc.add_paragraph()
        p_img.alignment = WD_ALIGN_PARAGRAPH.CENTER
        p_img.paragraph_format.space_before = Pt(4)
        p_img.paragraph_format.space_after = Pt(2)
        p_img.paragraph_format.keep_with_next = True
        p_img.add_run().add_picture(img_path, width=Inches(width_in))
        p_cap = doc.add_paragraph()
        p_cap.alignment = WD_ALIGN_PARAGRAPH.CENTER
        p_cap.paragraph_format.space_after = Pt(6)
        fmt(p_cap.add_run(caption), size=9.5, italic=True, color=(71, 85, 105))

    # 1. Overview & Process Model
    h1("1. Project Overview, Requirements & Process Model")
    doc.add_paragraph(
        "StockLedger is a persistent MERN (MongoDB, Express, React, Node.js) inventory and POS billing application "
        "with six functional modules: (1) Auth & RBAC (Admin, Manager, Cashier), (2) Product & SKU Catalog, "
        "(3) Stock Inventory & Reorder Guard, (4) Billing & Invoice Checkout, (5) Notifications & Low-Stock Alerts, "
        "and (6) Supplier Management."
    )
    bullet("Process Model (Agile / Iterative Sprints)", "Developed across 6 short sprints (Sprint 0 to Sprint 5) so each module was designed, tested with TDD, and merged incrementally.")
    bullet("Rejected Alternative (Waterfall)", "Waterfall freezes requirements upfront and delays testing until the end, which makes iterative TDD and feature-branch reviews harder.")
    bullet("Requirements & Prototype", "12 Functional Requirements (FR-1 to FR-12), 6 Non-Functional Requirements, 5 User Stories, and an interactive 4-screen HTML wireframe prototype (docs/wireframes/prototype.html).")
    add_screenshot("prototype html pos screen.png", "Figure 1: Interactive Sprint 0 UI Wireframe Prototype (POS Billing Screen)")
    add_screenshot("5173 envoice paid.png", "Figure 2: Live MERN Application — POS Checkout & Invoice Paid Receipt (Persisted in MongoDB)")

    # 2. Design Patterns
    h1("2. Design Patterns & UML Architecture")
    doc.add_paragraph("Three GoF design patterns across all three categories were applied (UML class diagram in docs/process-model-and-design-patterns.md):")
    add_table(
        ["Category & Pattern", "Problem Solved", "Alternative Rejected"],
        [
            ("Structural: Facade (CheckoutFacade)", "Coordinates stock check, billing, invoice save, and alerts behind one processCheckout() call.", "Direct controller orchestration (bloats routes and duplicates logic)."),
            ("Behavioral: Strategy (DiscountPricingStrategy)", "Swaps Regular, WholesaleBulk (10% off >=10 units), SeasonalPromo, and TaxExempt rules cleanly.", "Template Method (rigid inheritance makes runtime switching awkward)."),
            ("Creational: Factory (PaymentProcessorFactory)", "Creates Card, bKash, or Cash payment handlers without coupling BillingService to concrete classes.", "Singleton / direct new (global state complicates unit test mocking)."),
        ],
        [1.8, 2.7, 2.3],
    )

    # 3. Software Testing
    h1("3. Software Testing, Mocks & Coverage")
    bullet("TDD (Red-Green-Refactor)", "Unit tests were written and committed failing first before implementing services, patterns, and routes.")
    bullet("Mocks Used", "Mocked MongoDB repositories (jest.fn()), Nodemailer sendMail(), and PaymentProcessorFactory responses (including 402 payment failure).")
    bullet("Coverage Summary", "11/11 Jest test suites passed (43/43 tests). Overall coverage: 82.44% statements (CheckoutFacade 100%, Strategies 97.61%, BillingService 95.45%, NotificationService 95.23%, AuthService 93.93%).")
    bullet("Selenium E2E & CI", "Automated Chrome E2E flow in e2e/checkout.selenium.test.js (login -> add SKU -> POS checkout -> verify receipt). GitHub Actions (.github/workflows/ci.yml) runs ESLint, Jest coverage, and Vite React build on every push.")
    add_screenshot("run test coverage 1.png", "Figure 3: Jest TDD Unit & Integration Test Execution (11/11 Suites, 43/43 Passed)")
    add_screenshot("run test coverage 2.png", "Figure 4: Jest Coverage Summary Table (82.44% Overall Statements)")
    add_screenshot("solenium e2e test.png", "Figure 5: Selenium WebDriver Automated Chrome E2E Checkout Test Passing")
    add_screenshot("github workflow.png", "Figure 6: GitHub Actions CI Pipeline Passing (Backend Lint/Jest + Frontend Vite Build)")

    # 4. Configuration Management
    h1("4. Configuration Management (Git & GitHub)")
    bullet("Branching & PRs", "Used feature/* and docs/* branches with plain-English commits. Includes merged PRs (#1-#3), an initial naive billing draft reviewed before Strategy/Factory refactoring, and a real merge conflict.")
    bullet("Merge Conflict Resolution", "Merging feature/billing-engine into main conflicted in backend/src/app.js where both branches registered routes. Resolved manually by keeping both /api/products and /api/billing routes, re-running all 34 tests, and logging details in docs/merge-conflict-notes.md.")
    add_screenshot("pull requests.png", "Figure 7: GitHub Pull Requests History")
    add_screenshot("marge conflict resolutions.png", "Figure 8: Git Branch Graph & Merge Conflict Resolution Commit in app.js")

    # 5. New Tool & Learning Log
    h1("5. New Self-Directed Tool: Swagger / OpenAPI 3.0")
    doc.add_paragraph(
        "Swagger/OpenAPI 3.0 (swagger-jsdoc + swagger-ui-express) was chosen for live API documentation at /api-docs with JWT Bearer support. "
        "Unlike manual Markdown docs or static Postman exports that drift when routes change, @openapi comments live directly above Express handlers."
    )
    add_screenshot("auth api post req.png", "Figure 9: Interactive Swagger / OpenAPI 3.0 UI (/api-docs) Executing POST /api/auth/login")
    add_table(
        ["Date / Sprint", "Learning Activity", "Key Takeaway / Fix"],
        [
            ("2026-11-29 (Sprint 1)", "Set up swagger-jsdoc, JWT securityScheme, and /api-docs.", "Fixed empty paths by running server from backend/ so ./src/routes/*.js resolves."),
            ("2026-11-29 (Sprint 2-3)", "Documented Products, Billing, Checkout, Notifications, Suppliers.", "Shared schemas in swagger.js avoided duplication across routes."),
            ("2026-11-29 (Sprint 4-5)", "Aligned Swagger contracts with React Axios client and Supertest.", "Confirmed interactive Try-It-Out matches backend validation rules."),
        ],
        [1.5, 2.7, 2.6],
    )

    # 6. Reflection Essay (500-700 words)
    h1("6. Reflection Essay (Self-Directed Learning)")
    essay_paragraphs = [
        "Building StockLedger as a solo MERN stack project taught me how structured software engineering practices turn a simple CRUD app into a maintainable system. Early in the project, I had to decide how to keep our Express API contracts clear as new modules were added across six sprints. I chose Swagger (OpenAPI 3.0) using swagger-jsdoc and swagger-ui-express instead of writing manual Markdown tables or exporting static Postman collections. Manual documentation quickly becomes outdated whenever a developer renames a field, adds a required parameter, or changes an HTTP status code. Keeping OpenAPI annotations directly above each Express route handler meant the documentation stayed accurate alongside the code and gave me an interactive browser page at /api-docs to test JWT-protected endpoints immediately.",
        "Applying Test-Driven Development (TDD) and GoF design patterns together was one of the most valuable lessons. In Sprint 2, my initial billing draft used simple if-else conditions for discounts and payment methods. Reviewing that draft showed how easily it could break as new discount rules or gateways were added. Refactoring it into DiscountPricingStrategy and PaymentProcessorFactory made each rule small, independent, and easy to test with Boundary-Value Analysis. Similarly, wrapping stock deduction, payment, invoice saving, and notifications inside CheckoutFacade kept the Express route clean and allowed me to test all three execution paths using mocked repositories and a mocked Nodemailer transporter without needing a live database or email server during unit tests.",
        "I faced several practical challenges along the way. First, swagger-jsdoc initially rendered an empty endpoint list because its file glob resolves relative to the working directory, which I solved by standardizing execution from the backend folder. Second, merging parallel feature branches created a real Git merge conflict in app.js when two modules registered routes on the same lines. Resolving that conflict carefully and re-running the full Jest suite gave me confidence in handling multi-branch workflows. Third, designing React components with explicit data-testid attributes made writing the Selenium WebDriver end-to-end test much cleaner and less fragile during browser automation.",
        "Evaluating my learning resources, the official OpenAPI 3.0 specification and the swagger-jsdoc README were the most reliable references, especially for configuring Bearer JWT security schemes and reusable request schemas. The Jest documentation on mock functions was also clear and helped me isolate external dependencies cleanly, whereas random blog tutorials often skipped important error paths like payment failures, duplicate SKUs, or missing tokens. Overall, reading official documentation saved debugging time and prevented bad coding habits.",
        "Based on the lessons from this project, my next skill to learn is TypeScript combined with Docker Compose. While Swagger documented my JavaScript APIs at runtime, TypeScript will add compile-time type safety between my Express services, Mongoose models, and React frontend so contract mismatches are caught before tests even run. Containerizing the MERN stack and MongoDB with Docker Compose will also make local setup, database seeding, and Selenium end-to-end testing in GitHub Actions CI completely reproducible across different machines without manual environment configuration. Learning both tools together will prepare me for production-grade full-stack team workflows, faster debugging, and automated cloud deployments."
    ]
    word_count = sum(len(p.split()) for p in essay_paragraphs)
    for para in essay_paragraphs:
        doc.add_paragraph(para)

    p_wc = doc.add_paragraph()
    fmt(p_wc.add_run(f"[Reflection Essay Word Count: {word_count} words]"), size=9.5, italic=True, color=(71, 85, 105))

    # 7. AI Tools Disclosure
    h1("7. AI Tools Disclosure")
    doc.add_paragraph(
        "AI assistance (Antigravity coding assistant) was used to help structure sprint plans, draft boilerplate Express/React files, "
        "and format documentation. Every module, design pattern, Jest test, and Git workflow step was reviewed, executed, and verified "
        "by the student, who can explain all parts during the viva."
    )

    out_path = os.path.join(os.path.dirname(__file__), "StockLedger_Lab6_Report.docx")
    doc.save(out_path)
    print(f"Saved: {out_path} | Essay word count: {word_count}")


if __name__ == "__main__":
    build_report()
