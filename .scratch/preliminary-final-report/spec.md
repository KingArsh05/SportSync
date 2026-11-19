# Specification: SportSync Preliminary Final Report & Gap Analysis

**Feature Slug:** `preliminary-final-report`  
**Target Repository:** `/Users/balkrishan/Development/SportSync`  
**Target Output Directory:** `docs/final-report/latex/` and `.scratch/preliminary-final-report/`  
**Status:** `draft`  
**Authors:** Balkrishan Singh (`URN: 2302492`), Arshdeep Anand (`URN: 2302481`), Nishtha Jain (`URN: 2302627`)  
**Mentor:** Dr. Kapil Sharma, Associate Professor, CSE, GNDEC Ludhiana  
**Client:** Ms. Gunjan, Sports In-Charge, GNDEC Ludhiana  

---

## 1. Executive Summary & Objective

The primary objective of this effort is to scaffold and draft a **Preliminary Final Evaluation Report** for the SportSync minor project at Guru Nanak Dev Engineering College (GNDEC), while the development partner prepares the final codebase push. 

Following a strict adversarial audit against the live codebase and GNDEC examination standards:
1. **Exhaustive Gap Analysis & Ground-Truth Documentation:** A definitive demarcation of what is **Live Implemented Code**, what constitutes **Operational Assumptions / Design Invariants**, and what remains **Mocked / Stubbed / Awaiting Integration**. Identifies exact code deviations (e.g. commented college email regex in `User.model.js`, cookie clearance mismatch in `auth.middleware.js`, unmounted routes).
2. **Dimension-Accurate Visual Placeholders:** Clean, high-resolution procedural placeholder images (blank canvas, subtle framing, crisp technical typography stating exact feature name, target aspect ratio, and dimensions) for upcoming production UI screens and report figures, styled to ensure zero aspect-ratio overflow in LaTeX minipages.
3. **Comprehensive Final Report LaTeX Document:** A fully compiling LaTeX report (target 60–75+ pages) matching official GNDEC guidelines with formal front-matter (Certificate of Approval with Guide, HOD, and External Examiner, Candidate Declaration with CRNs and URNs, Acknowledgements, Abstract, List of Figures, List of Tables) and converted chapters reflecting honest test-harness verification, quantitative evaluation benchmarks, and future scope.

---

## 2. Technical Ground-Truth Matrix (Implemented vs. Assumptions vs. Placeholders)

The final report must not misrepresent what is running in the repo. The matrix below defines the ground truth:

| Module / Component | Implementation Status | Ground-Truth Reality & Code Evidence | Key Assumptions / Constraints / Code Quirks |
|---|---|---|---|
| **User Authentication & Passwords** | **LIVE / PRODUCTION READY** | `server/src/controllers/authLogin.controller.js`, `User.model.js`. Bcrypt hashing with salt 12, pre-save hook, email verification check, active status check. | Email domain regex `@gndec.ac.in` is currently commented out in `User.model.js#L22-L25` allowing general emails during dev. |
| **Session Lifecycle & Concurrency** | **LIVE / PRODUCTION READY** | `Session.model.js`, `authLogin.controller.js`. Stateful sessions in MongoDB. Concurrency: Manager (3 / 30d), Teacher (1 / 7d), Admin/Student (1 / 3d). Signed HTTP-only cookie (`sid`). | In production uses `partitioned: true`; in dev uses `sameSite: "lax"`. Note: `auth.middleware.js` clears cookie on invalid session without `partitioned: true`. |
| **Email OTP Dispatch & Verification** | **LIVE / PRODUCTION READY (Registration Only)** | `Otp.model.js`, `otp.controller.js`, `utils/generator.js`. 6-digit cryptographic OTP, timing-safe equality check (`crypto.timingSafeEqual`), 5-min TTL background index (`expireAfterSeconds: 300`), 3-attempt lockout. | Only `/registerOtpSender` and `/registerOtpVerifier` are mounted in `emailOtp.routes.js`. Password reset OTP endpoints are unmounted. |
| **Freshman Provisional Credentialing** | **LIVE / PRODUCTION READY (Backend)** | `teacher.controller.js`, `User.model.js`. Teacher/Manager exclusive privilege (`POST /api/v1/teacher/register-new-student`). Generates synthetic email handle and password with 3-month lifespan (`provisional_expires_at`). | Frontend form in `CreateNewStudent.jsx` currently targets unmounted `/user/register-new-student` rather than `/teacher/register-new-student`. |
| **Academic Curriculum Mapping** | **LIVE / PRODUCTION READY** | `academicData.js` in both `server/src/utils/` and `client/src/common/`. Validates GNDEC courses (B.Tech, M.Tech, MBA, MCA, B.Voc, B.Com, BBA, BCA, B.Arch) and year limits. | Assumes strict conformity to GNDEC branch taxonomy. |
| **GNDEC Merit Marks Matrix** | **LIVE / ENCODED** | `server/src/models/Events.js#L4-L29`. Encodes 4-tier matrix: International (60/58/56/55), National (55/53/51/50), State/University (50/48/46/45), Institute (45/43/41/15). | Locked to official Physical Education Department policy formulated with Ms. Gunjan. |
| **Event Creation & Scheduling** | **SCHEMA LIVE / CONTROLLER PENDING** | `Events.js` model is live with strict schema validation. REST endpoints (`/api/v1/events/*`) are defined in specs but pending controller implementation. | Assumes administrators schedule events with strict 24-hr `HH:mm` time format and category restrictions. |
| **Dynamic Time-Window QR Attendance** | **STUB / PENDING INCOMING PUSH** | Documented in Midterm Report and `AGENTS.md`. Venue QR payload: `{ eventId, sessionToken, expiresAt, signature }`. Scan verification rule: $t_{\text{scan}} \le \text{expiresAt}$. | Evaluated via simulated test harness in Chapter 5. |
| **Registrations & Team Rosters** | **MODEL SPECIFIED / PENDING INCOMING PUSH** | Planned model in `AGENTS.md#L334-L348`. Roster composition via `parent_id` referencing captain's registration. | Assumes team captain must be registered before teammates can be bound. |
| **Automated Certificate Issuance** | **MODEL SPECIFIED / PENDING INCOMING PUSH** | Planned model `Certificate.model.js`. Batch issuance upon event finalization. Dynamic PDF generation. | Evaluated via simulated batch issuance throughput harness in Chapter 6. |
| **Excel Workbook Generation** | **SPECIFIED / PENDING INCOMING PUSH** | Multi-sheet workbook formatted via `ExcelJS` categorized by department, study year, and merit points. | Evaluated via streaming workbook generation harness in Chapter 6. |
| **Statutory AIU Document Verification** | **SCHEMA LIVE / STORAGE PENDING** | `AthleteDocuments.model.js` is live with audit fields (`verification_status`, `rejection_reasons`). Cloud binary upload (Cloudinary/S3) is stubbed. | Assumes 12-digit Aadhaar pattern and file upload size caps (< 2MB). |
| **Frontend Client Portal Views** | **SHELL LIVE / INNER SCREENS PARTIAL** | `PortalLayout.jsx`, `HamburgerMenu.jsx`, `PortalHeader.jsx`, `UserControlCenter.jsx`, and `CreateNewStudent.jsx` are live. Inner views currently resolve to `PortalHome` title stub. | Existing 12 procedural mockups preserved in report; new views represented via dimensioned placeholders until production screenshot capture. |

---

## 3. Dimension-Accurate Placeholder Images Specification

All placeholder images must be procedurally generated via a Python script (`generate_placeholders.py`) and saved to `docs/final-report/latex/assets/placeholders/`.

### Dimensional & Styling Invariants:
1. **Desktop UI Placeholders (1440 × 900 px, 16:10 aspect ratio):**
   - Matches standard viewport for administrative consoles, venue screens, and dashboards.
   - Background: Dark slate (`#0B0D17`) or institutional neutral (`#F8FAFC`).
   - Border: 2px dashed accent stroke (`#4F46E5` / `#6366F1`) with inner margin padding.
   - Centered Technical Label Box: Displays Feature Name, Target Subsystem, Expected Data Fields, and Exact Dimensions (`1440x900`).
2. **Mobile Viewport Placeholders (390 × 844 px, 9:19.5 aspect ratio):**
   - Matches modern iOS/Android viewport for mobile athlete optical check-in.
   - Viewfinder targeting reticle overlay with dimensions (`390x844`).
3. **Official Certificate Asset (1200 × 850 px, Landscape Certificate):**
   - Formal border, watermark placeholder, GNDEC seal placement indicator, and dimensions (`1200x850`).

### List of Required Placeholder Assets:
1. `placeholder_screen_01_student_dashboard.png` (1440 × 900) — Student multi-year athletic summary ledger.
2. `placeholder_screen_02_event_explorer.png` (1440 × 900) — Tournament discovery portal with live badges.
3. `placeholder_screen_03_team_roster_builder.png` (1440 × 900) — Captain recruitment & squad drafting console.
4. `placeholder_screen_04_venue_projector_qr.png` (1440 × 900) — Venue high-contrast real-time QR token display.
5. `placeholder_screen_05_mobile_qr_scanner.png` (390 × 844) — Athlete optical camera check-in viewfinder.
6. `placeholder_screen_06_official_pdf_certificate.png` (1200 × 850) — Verifiable digital certificate with GNDEC seal & signature.
7. `placeholder_screen_07_admin_master_marks_table.png` (1440 × 900) — Sports In-Charge merit table with ExcelJS export.
8. `placeholder_screen_08_excel_export_workbook.png` (1440 × 900) — Rendered preview of exported `.xlsx` workbook.
9. `placeholder_screen_09_statutory_aiu_vault.png` (1440 × 900) — Aadhaar & academic marksheets verification console.
10. `placeholder_screen_10_freshman_provisional_desk.png` (1440 × 900) — Faculty provisional student credential manager.

---

## 4. Work Scope Allocation & Open Teammate Slots

To allow each teammate to independently scope, define, and execute their own work when they join:
1. **Balkrishan Singh (Current Scope — Tickets 01 & 02):**
   - Technical Ground-Truth & Assumptions Audit (`docs/final-report/TECHNICAL_ASSUMPTIONS_AUDIT.md`).
   - Procedural Dimension-Accurate Placeholder Asset Pipeline (`scripts/generate_placeholders.py`).
   - Preliminary Final Report LaTeX Scaffolding (`docs/final-report/latex/`) with official GNDEC front matter (Guide, HOD, External Examiner) and core baseline chapters (Ch 1–4) with compiling stubs and placeholders for Ch 5–9.
2. **Teammate Slot 1 (Open / Unassigned):**
   - Completely unprescribed. To be scoped, defined, and ticketed independently by teammate via `/to-tickets`.
3. **Teammate Slot 2 (Open / Unassigned):**
   - Completely unprescribed. To be scoped, defined, and ticketed independently by teammate via `/to-tickets`.

---

## 5. Final Evaluation Report LaTeX Scaffolding Specification

The final report must be established in `docs/final-report/latex/` with its own `main.tex`, standalone chapters, and asset directories, compiling cleanly via `pdflatex`.

### Key Structure & File Manifest:
```
docs/final-report/latex/
├── main.tex                       # Root LaTeX compiler configuration
├── assets/
│   ├── image.png                  # GNDEC Official Crest
│   └── placeholders/              # 10 dimension-accurate procedural PNGs
└── chapters/
    ├── frontmatter.tex            # Certificate of Approval, Declaration, Acknowledgements, Abstract
    ├── ch1-introduction.tex       # Background, GNDEC problem, 3 locked objectives, methodology
    ├── ch2-requirements.tex       # Hardware/software stack, statutory data schemas
    ├── ch3-sra.tex                # Problem definition, FR1-FR10, NFR1-NFR11, module decomposition
    ├── ch4-design.tex             # 15 native TikZ diagrams, DB schemas, deployment topology
    ├── ch5-testing-execution.tex  # Actual test execution (TC01-TC20 pass/fail), on-ground optical trials
    ├── ch6-results-evaluation.tex # Performance benchmarks, attendance latency, client feedback from Ms. Gunjan
    ├── ch7-system-screens.tex     # Complete screen walkthrough integrating live & placeholder UI assets
    ├── ch8-conclusion.tex         # Project synthesis, objective verification, future extensions
    └── ch9-references.tex         # 15+ IEEE citations
```

---

## 5. Acceptance Criteria
- [ ] Complete technical ground-truth documentation published and cross-referenced with codebase lines.
- [ ] Python script `generate_placeholders.py` generates all 10 placeholder PNGs with exact dimensions.
- [ ] Final Report LaTeX scaffolding compiles cleanly with `pdflatex` with 0 fatal errors.
- [ ] Front matter includes official GNDEC Certificate of Approval, Declaration, Acknowledgements, and Abstract.
- [ ] Chapters 5 and 6 present executed testing results and quantitative system evaluation rather than tentative proposals.
- [ ] Output screens in Chapter 7 accurately pair existing assets and dimensioned placeholders.
