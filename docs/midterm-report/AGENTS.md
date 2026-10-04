# SportSync — Midterm Report Operations Manual & Context Reference (AGENTS.md)

> **Document Status:** Complete, Verified & Synced with 52-Page Compiled LaTeX Report  
> **Last Updated:** October 2026  
> **Location:** `docs/midterm-report/AGENTS.md`  
> **Target Audience:** Future AI Agents (Antigravity/Gemini/Claude), Developers, and Academic Authors.  
> **Document Purpose:** Master operational manual and reference guide for the academic Midterm Progress Report for the Minor Project at Guru Nanak Dev Engineering College (GNDEC). Contains all institutional metadata, student/client credentials, formal report specifications, chapter-by-chapter layouts, TikZ diagram specifications, and deep-dive UI screen documentation for Chapter 7.

---

## 1. Institutional Context & Project Metadata

| Parameter | Specification |
|---|---|
| **Project Title** | **College Sports Participation & Performance Record System** (SportSync) |
| **Alternative System Alias** | *AreNova* (referenced in backend models, DB name, and mail templates) |
| **Academic Program** | Bachelor of Technology (B.Tech), Computer Science & Engineering |
| **Target Institution** | **Guru Nanak Dev Engineering College (GNDEC)**, Gill Park, Ludhiana – 141006, Punjab, India |
| **Department** | Department of Computer Science & Engineering |
| **Project Mentor / Guide** | **Dr. Kapil Sharma**, Associate Professor, Department of Computer Science & Engineering |
| **Primary Client / End-User** | **Ms. Gunjan**, Sports In-Charge, Department of Physical Education & Sports |
| **Student Development Team** | • **Arshdeep Anand** (URN: `2302481` / CRN: `2315025`)<br>• **Nishtha Jain** (URN: `2302627` / CRN: `2315172`)<br>• **Balkrishan Singh** (URN: `2302492` / CRN: `2315036`) |
| **Project Type** | Final Year Minor Project (Midterm Evaluation Stage) |
| **Evaluation Date / Term** | October 2026 |

---

## 2. Core Project Objectives (Exact Locked Formulation)

These three objectives are the **exact academic statements** submitted in the project synopsis and must be cited verbatim across the report (specifically in Chapter 1, Chapter 3, Chapter 4, Chapter 6, and Chapter 7):

1. **Objective 1:** To build a consolidated, per-student record of participation across intra- and inter-college sports events.
2. **Objective 2:** To implement QR-code, time-window based registration that verifies physical presence and prevents proxy registration.
3. **Objective 3:** To automate certificate issuance within the student portal and generate an Excel-based participation report for the Sports In-Charge.

---

## 3. Academic Problem Context & Validated Workflow

### 3.1 Existing Administrative Dilemma
GNDEC manages two primary categories of sports events:
1. **Intra-College Events:** Inter-branch tournaments (cricket, football, basketball, volleyball, badminton, table tennis, chess, weightlifting, cross-country, and annual athletics meet).
2. **Inter-College / University Level:** Official college teams representing GNDEC at I.K. Gujral Punjab Technical University (IKGPTU) tournaments, North-Zone Inter-University, All-India Inter-University (AIU), and National Games.

Direct consultations with Sports In-Charge **Ms. Gunjan** established three primary administrative pain points:
- **Record Dispersal:** Participation data is currently fragmented across paper scoresheets, departmental registers, and ad-hoc spreadsheets. At the conclusion of the academic year, compiling a single student's sporting history for journal/fitness marks or institutional accreditation is arduous and error-prone.
- **Proxy Registration:** Open digital survey links allow absent students to be registered remotely by peers from classrooms or hostels, inflating brackets and compromising official attendance logs used for academic credit allocation.
- **Manual Certificate Production:** Hand-drafting and signing hundreds of certificates following tournaments creates severe administrative delays.
- **Freshman ID Lag:** First-year students lacking permanent University Roll Numbers (URN) and College Roll Numbers (CRN) are locked out of standard digital registrations during early trials.

### 3.2 Official GNDEC Sports Merit Marks Matrix
Discovered in `server/src/models/Events.js`, the college awards specific internal marks and sports grades according to the following official matrix:

| Event Level | 1st Position | 2nd Position | 3rd Position | Verified Participation |
|---|---|---|---|---|
| **International Level** | 60 Marks | 58 Marks | 56 Marks | 55 Marks |
| **National Level / Inter-University Level** | 55 Marks | 53 Marks | 51 Marks | 50 Marks |
| **State Level / University Level (PTU)** | 50 Marks | 48 Marks | 46 Marks | 45 Marks |
| **Institute Level (Intra-College)** | 45 Marks | 43 Marks | 41 Marks | 15 Marks |

The system automatically calculates recommended sports marks according to this exact matrix in Chapter 3, Chapter 4, and Chapter 7.

---

## 4. Formal Report Format Specifications (Official GNDEC Guidelines)

Source: `format/Mid Term File Format for Final Year Minor Project(03-10-23).pdf`

| Criteria | Formal Specification |
|---|---|
| **Binding & Cover** | Spiral bound with white cover page |
| **Page Length** | **Minimum 35 pages** (Current compiled length: **52 pages**, 0 errors) |
| **Title Page Typography** | Project Title: **24pt bold** (`SportSync`), Subtitle: **14pt bold**<br>Degree Line: **12pt bold**<br>Degree Name (BACHELOR OF TECHNOLOGY): **14pt bold**<br>Branch: **14pt regular**<br>Student Names: **13pt bold**; URN/CRN: **11pt**<br>Guide Name: **14pt**<br>Institution Name: **16pt bold** |
| **Crest / Logo** | Official GNDEC crest located at `docs/midterm-report/latex/assets/image.png` (height: 3.5cm) |
| **Page Geometry** | A4 paper, 1-inch margins on all sides (top, bottom, left, right) |
| **Line Spacing & Paragraphs** | 1.15 line stretch, 6pt parskip, 0pt parindent |
| **Headings & Fonts** | Latin Modern (`lmodern`), T1 font encoding |
| **Headers/Footers** | Running header: Document title (left), Group identifier (right); Footer: page number centered |

### Writing Style Guidelines (Strict Rules)
1. **No Em Dashes:** Never use `—` or `--` as punctuation dashes. Use colons, parentheses, or separate sentences.
2. **Strict Objectives Formulation:** Objectives must be cited verbatim without adding sub-bullets or explanatory paragraphs beneath them.
3. **Attribution:** Reference Ms. Gunjan, Dr. Kapil Sharma, and specific GNDEC departments rather than vague "stakeholders".

---

## 5. Chapter-by-Chapter Structure & Page Map (Live Verified Report)

The compiled report comprises **52 pages** structured as follows:

| Chapter | Title | PDF Pages | Page Count | Status | Key Contents & Layout Highlights |
|---|---|---|---|---|---|
| — | **Title Page** | Page 1 | 1 | `[x]` | Exact font sizes, GNDEC crest, team roll numbers, guide info. Fits on 1 page. |
| — | **Table of Contents** | Pages 2–3 | 2 | `[x]` | Dynamic hyperlinked index. References sits cleanly on Page 3. Exactly 2 pages. |
| **Ch. 1** | **Introduction** | Pages 4–9 | 6 | `[x]` | Section 1.1 Overview (P4), 1.2 Problem Statement (P5), **1.3 Objectives on dedicated Page 6**, 1.4 Methodology (P7), Merit Matrix Table 1.1 (P8), 1.5 Organization (P9). |
| **Ch. 2** | **System Requirements** | Pages 10–14 | 5 | `[x]` | Hardware specs (Table 2.1 & 2.2), Software stack (Table 2.4), Data requirements across 5 domains. Ends cleanly on P14 with zero spillover. |
| **Ch. 3** | **Software Requirement Analysis** | Pages 15–19 | 5 | `[x]` | Section 3.1 Problem Definition (P15), **Section 3.2 + Table 3.1 (all 10 FRs) on P16**, **Section 3.3 + Table 3.2 (all 11 NFRs) on P17**, Section 3.4 Module Architecture (P18–19). Zero empty pages. |
| **Ch. 4** | **Software Design** | Pages 20–34 | 15 | `[x]` | Block Diagram (Fig 4.1), DFD 0 & 1 (Fig 4.2–4.3), Use Cases (Fig 4.4–4.5), Sequence Diagrams (Fig 4.6–4.8), **Activity Diagrams (Fig 4.9 & 4.10 single-page workflows)**, State Diagrams (Fig 4.11–4.12), ER Diagram (Fig 4.13), Database Schema Tables 4.1–4.8, **Deployment Topology (Fig 4.14 card layout on P34)**. |
| **Ch. 5** | **Testing Module** | Pages 35–39 | 5 | `[x]` | Testing strategies, Comprehensive 20-test-case matrix (Table 5.1), Edge Case Mitigation Matrix (Table 5.2). |
| **Ch. 6** | **Performance So Far** | Pages 40–44 | 5 | `[x]` | Detailed progress tracked strictly against Objectives 1, 2, and 3; technical hurdles overcome; development roadmap to final evaluation (Table 6.1). |
| **Ch. 7** | **Output Screens** | Pages 45–50 | 6 | `[x]` | **Exactly 6 balanced, self-contained pages** (2 screens per page). Thematic groupings with zero stray spillovers. |
| **Ch. 8** | **References** | Pages 51–52 | 2 | `[x]` | 15 IEEE citations covering published QR systems, MERN platforms, and cloud verification. |
| **Total** | | **52 Pages** | **52** | `[x]` | **Zero errors, zero orphaned headings, zero empty pages.** |

---

## 6. Diagram Catalog & Progress Tracker (Chapter 4)

All architectural and behavioral models are rendered natively in LaTeX using TikZ:

| ID | Diagram Type | Figure | Page | System Process / Subject | Design Rules Enforced |
|---|---|---|---|---|---|
| **D1** | Architecture Block Diagram | Fig 4.1 | P21 | 3-tier MERN stack with QR validator & Excel export | Card containers with distinct tier headers |
| **D2** | Level 0 Context DFD | Fig 4.2 | P22 | Student, In-Charge, Admin, and DB interactions | Standard DFD circles and data stores |
| **D3** | Level 1 Functional DFD | Fig 4.3 | P23 | Decomposed into 4 modules: Auth, QR, Records, Certs | Explicit data store links (`D1`–`D4`) |
| **D4** | Use Case — Student Actor | Fig 4.4 | P23 | Registration, QR attendance, certificate retrieval | Actor stick figure with clean ellipse boundaries |
| **D5** | Use Case — Admin / In-Charge | Fig 4.5 | P24 | Event setup, venue QR launch, captain assignment, Excel | Actor stick figure with clean ellipse boundaries |
| **D6** | Sequence — QR Registration Flow | Fig 4.6 | P25 | Mobile scan -> window check -> attendance update | Lifelines with synchronous call arrows |
| **D7** | Sequence — Batch Certification | Fig 4.7 | P25 | Event completed -> batch generation -> student vault | Lifelines with loop/verification frames |
| **D8** | Sequence — Team Captain Flow | Fig 4.8 | P26 | Admin designates captain -> captain selects teammates | Lifelines with roster lock verification |
| **D9** | Activity — Student Lifecycle | Fig 4.9 | P26 | Signup -> OTP -> browse -> ground scan -> certificate | **Positioning `below=0.65cm of scan` guarantees downward arrows; "Yes" label padded right** |
| **D10** | Activity — Admin Lifecycle | Fig 4.10 | P27 | Event setup -> window -> QR display -> rankings -> Excel | **Clearance `right=1.2cm of team` prevents captain node collisions; downward arrows** |
| **D11** | State — Event Lifecycle | Fig 4.11 | P28 | `upcoming` -> `active` -> `completed` / `cancelled` | Rounded state nodes with transition labels |
| **D12** | State — Registration Status | Fig 4.12 | P29 | `pending` -> `present` (QR verified) / `absent` | Rounded state nodes with conditional labels |
| **D13** | Entity-Relationship (ER) | Fig 4.13 | P30 | Users, AthleteProfiles, Documents, Events, Regs, Certs | Clean cardinality annotations (1:1, 1:N, self-ref) |
| **D14** | Database Schema Tables | Tab 4.1–4.8 | P30–34 | 8 collections with BSON types, constraints, descriptions | Formatted via `longtable` spanning 8 collections |
| **D15** | Deployment Topology Diagram | Fig 4.14 | P34 | Client, Application Server, DB Cluster, External Services | **Card containers with title bar and nested white component boxes; zero text overlap** |

---

## 7. Test Case Master Table (Chapter 5)

Chapter 5 documents twenty comprehensive test cases (TC01 to TC20) and five critical edge cases:

| Test ID | Test Category | Scenario Tested | Key Verification Criterion |
|---|---|---|---|
| **TC01–TC05** | Authentication & Session | Registration, OTP validation, TTL expiry, role session limits, concurrency pruning | Max 1 session for students/teachers, max 3 for managers; 5-min OTP TTL; session lifecycle states: `logged_in`, `logged_out`, `expired` |
| **TC06–TC08** | QR Attendance Engine | Inside time window, outside time window, idempotent duplicate scan prevention | Atomic check: $\text{window\_start} \le t_{\text{scan}} \le \text{window\_end}$; unique index |
| **TC09–TC10** | Tournament & Team | Team event creation, captain assignment, roster drafting, roster capacity limits | `parent_id` linking to captain's registration record |
| **TC11–TC12** | Certification Engine | Event completion trigger, automated batch issuance, student vault retrieval | Unique ID (`CERT-GNDEC-2026-XXXX`), dynamic PDF endpoint |
| **TC13–TC14** | Reporting & Analytics | Consolidated sports bio compilation, styled Excel (.xlsx) export | Multi-departmental filtering with auto-calculated merit marks |
| **TC15** | Provisional Freshmen | Temporary registration without URN/CRN, authorization by faculty | `is_provisional: true`, sparse database indices |
| **TC16–TC20** | Profile & Validation | Aadhaar validation, marksheet upload, session termination, password recovery | Statutory pattern matching, secure cloud asset storage |

---

## 8. Output Screens Deep Dive & Chapter 7 Architecture (Crucial Section)

Chapter 7 documents the user interfaces and administrative consoles implemented in the SportSync client application. To prevent visual fragmentation, orphaned headings, and awkward spillovers, Chapter 7 is structured into **exactly 6 self-contained pages** (Pages 45 to 50 in `main.pdf`). Each page features a thematic section with two paired screens and concise, non-redundant technical text mapped directly to the core project objectives:

```
Chapter 7 Page Map:
├── Page 45: Section 7.1 — Authentication and Account Onboarding (Figures 7.1 & 7.2)
├── Page 46: Section 7.2 — Student Athletic Dashboard and Event Discovery (Figures 7.3 & 7.4)
├── Page 47: Section 7.3 — Tournament Details and Team Roster Drafting (Figures 7.5 & 7.6)
├── Page 48: Section 7.4 — On-Field Verification and Venue Projector Screen (Figures 7.7 & 7.8)
├── Page 49: Section 7.5 — Digital Certification and Statutory Verification (Figures 7.9 & 7.10)
└── Page 50: Section 7.6 — Sports In-Charge Marks Table and Freshman Desk (Figures 7.11 & 7.12)
```

### Detailed Breakdown of the 6 Output Pages

#### Page 45: Section 7.1 — Authentication and Account Onboarding
- **Layout:** Side-by-side using two `minipage[t]{0.48\textwidth}` blocks beneath the Chapter 7 title and Section 7.1 heading.
- **Figures:**
  - **Figure 7.1 (`screen_01_login.png`):** SportSync central login interface supporting signed session persistence. Shows institutional/registered email field, password, role select, and "Remember this device for 30 days" toggle.
  - **Figure 7.2 (`screen_02_register_otp.png`):** Cryptographic email OTP verification card with TTL countdown. Shows 6 distinct numeric boxes (`4 8 1 9 2 7`), progress indicator, and failed attempts warning ("Maximum 3 attempts permitted before lockout").
- **Technical Narrative:** Explains salt-hashed password persistence (bcrypt work factor 12), stateful session establishment with signed HTTP-only cookies (`sid`), role concurrency limits, and 5-minute MongoDB TTL background disposal for authentication tokens.

#### Page 46: Section 7.2 — Student Athletic Dashboard and Event Discovery
- **Layout:** Stacked layout with two centered figures at `width=0.58\textwidth`.
- **Figures:**
  - **Figure 7.3 (`screen_03_student_dashboard.png`):** Consolidated student athletic dashboard displaying multi-year participation ledger. Features metric cards (Total Tournaments: 7, Intra-College: 5, Inter-College PTU: 2, Sports Merit Marks: 142) and verified participation history.
  - **Figure 7.4 (`screen_04_event_explorer.png`):** Filterable tournament discovery catalogue categorized by sport, gender, and level. Shows active tournament cards with badges (`Active QR Window`, `Registration Open`, `Trials Tomorrow`, `Captain Assigned`).
- **Technical Narrative:** Maps directly to **Objective 1**. Documents how an athlete's multi-year athletic record is aggregated into a unified sports bio, replacing fragmented paper scoresheets.

#### Page 47: Section 7.3 — Tournament Details and Team Roster Drafting
- **Layout:** Stacked layout with two centered figures at `width=0.58\textwidth`.
- **Figures:**
  - **Figure 7.5 (`screen_05_event_detail.png`):** Tournament detail view displaying ground rules, scoring tiers, and check-in timer. Shows event metadata (Oval Track, Ms. Gunjan In-Charge, GNDEC marks matrix: 45M/43M/41M/15M) and a synchronized countdown timer (`00:41:22`).
  - **Figure 7.6 (`screen_07_team_builder.png`):** Team captain squad nomination console showing roster capacity and player recruitment. Shows team capacity (e.g., 5/7 players selected), active squad list, and unassigned registered player pool.
- **Technical Narrative:** Details ground rules, merit mark point allocations, active countdown windows, and the captain recruitment workflow utilizing `parent_id` database references to bind squad members to the captain's registration.

#### Page 48: Section 7.4 — On-Field Verification and Venue Projector Screen
- **Layout:** Side-by-side using `minipage[t]{0.38\textwidth}` (mobile portrait) and `minipage[t]{0.58\textwidth}` (projector landscape).
- **Figures:**
  - **Figure 7.7 (`screen_06_qr_scanner_mobile.png`):** Mobile optical check-in interface on athlete smartphone. Shows optical camera viewfinder with targeting reticle, "Attendance Verified!" success badge, and participant timestamp details.
  - **Figure 7.8 (`screen_09_venue_qr_display.png`):** Full-screen venue projector interface with dynamic QR code and live ticker. Features high-contrast dark layout, large centered QR token, active window timer (`00:28:44`), and live arriving attendee stream.
- **Technical Narrative:** Directly fulfills **Objective 2**. Demonstrates physical on-ground attendance verification, pairing dynamic venue tokens displayed on outdoor screens with student camera scans strictly within the interval $\text{window\_start} \le t_{\text{scan}} \le \text{window\_end}$ to eliminate remote proxy signups.

#### Page 49: Section 7.5 — Digital Certification and Statutory Verification
- **Layout:** Stacked layout with two centered figures at `width=0.58\textwidth`.
- **Figures:**
  - **Figure 7.9 (`screen_08_certificate_vault.png`):** Student digital certificate repository displaying issued credentials with unalterable IDs. Shows verified accomplishment cards with certificate IDs (`CERT-GNDEC-2026-0189`), merit marks badges, and "Download PDF" actions.
  - **Figure 7.10 (`screen_12_govt_profile.png`):** Statutory document verification console managing Aadhaar and academic marksheets. Displays 12-digit Aadhaar input, matriculation certificate upload, 10+2 marksheet upload, university DMC, and specimen signature dropzones with verification status badges.
- **Technical Narrative:** Directly fulfills **Objective 3**. Documents automatic certificate issuance upon tournament completion, dynamic PDF generation, and government identity compliance required by the Association of Indian Universities (AIU).

#### Page 50: Section 7.6 — Sports In-Charge Marks Table and Freshman Desk
- **Layout:** Stacked layout with two centered figures at `width=0.58\textwidth`.
- **Figures:**
  - **Figure 7.11 (`screen_10_admin_marks_table.png`):** Sports In-Charge master marks consolidation table with automated GNDEC merit calculation. Displays master student ledger, branch filters, intra/inter event tallies, auto-calculated merit marks, and a green "Export XLSX Workbook" CTA button.
  - **Figure 7.12 (`screen_11_provisional_desk.png`):** Administrative desk for provisioning temporary participation credentials for freshmen. Shows modal form to provision 1st-year students without permanent roll numbers, setting provisional boundaries alongside an active registry table.
- **Technical Narrative:** Fulfills **Objective 3** (Excel reporting) and solves the institutional freshman onboarding bottleneck. Documents automatic marks computation via the official college matrix, styled `.xlsx` generation using ExcelJS, and teacher-provisioned temporary trial profiles.

### Technical UI Image Specifications
- **Directory:** `docs/midterm-report/latex/assets/screens/`
- **Generator Script:** `generate_screens.py` (Python Pillow-based procedural mockup generator).
- **Design System:** Pixel-accurate representation of the client React application using Tailwind CSS v4 design tokens:
  - Background: `#0A0B14`, Card Surface: `#13162B`, Border: `#252840`
  - Primary Indigo: `#6366F1`, Accent Cyan: `#06B6D4`, Success Green: `#22C55E`, Warning Amber: `#F59E0B`
  - Typography: Clean sans-serif with GNDEC institutional branding.
- **Resolution:** Desktop mockups: 1440x900px; Mobile scanner: 390x844px.

---

## 9. References & Bibliography (Chapter 8)

Chapter 8 occupies **Pages 51–52** and formats 15 citations strictly adhering to standard IEEE bibliography standards:
1. RSIS International Journal: Quick Response (QR) Code Based Students Attendance System in University (2023).
2. IRJMETS: QR Code Based Attendance System (2023).
3. IRJMETS: Digital Event Registration Platform with Automated Certificate Generation using MERN Stack (2025).
4. IJCA: Automated QR-based Certificate Generation and Verification System with Dual Cloud Storage (2025).
5. IEEE Xplore: Dynamic Time-Window Cryptographic Token Verification for Academic Presence (2024).
6. IEEE Transactions on Education: Automated Co-Curricular Credit and Participation Tracking Frameworks (2023).
7. Express.js Official Architecture Reference and REST API Specifications (2026).
8. MongoDB Atlas: Distributed Document Database and Compound Index Optimization Guide (2026).
9. React 19 Documentation: Server Components, Concurrent Features, and SPA Optimization (2026).
10. Tailwind CSS v4: High-Performance Utility-First Design Engine Architecture (2026).
11. ExcelJS: Structured Spreadsheet Generation and Formatting for Node.js Runtimes (2025).
12. I.K. Gujral Punjab Technical University (IKGPTU): Sports Merit Grading Guidelines (2024).
13. Guru Nanak Dev Engineering College: Academic Assessment and Sports Merit Matrix Regulations.
14. Association of Indian Universities (AIU): Inter-University Sports Eligibility Rules and Identity Verification Standards (2024).
15. Discussions with Dr. Kapil Sharma and Ms. Gunjan, GNDEC Ludhiana.

---

## 10. Operational Guidelines for Future AI Agents & Authors

When maintaining or updating the LaTeX document or backend/frontend code, follow these verified practices:

1. **Compilation Command:**
   ```bash
   # From root directory:
   cd docs/midterm-report/latex && pdflatex -interaction=nonstopmode main.tex && pdflatex -interaction=nonstopmode main.tex
   ```
   Always compile twice to ensure table of contents, list of figures, and internal hyperlinks resolve correctly.
2. **Page Budget & Table Positioning:**
   - To keep tables from separating from section headings: use `\footnotesize`, `\renewcommand{\arraystretch}{1.08}`, and wrap in `\begin{table}[H]`.
   - Always ensure Chapter 3 fits across exactly 5 pages (Section 3.1 on P15, Table 3.1 on P16, Table 3.2 on P17, Module Architecture on P18–19).
3. **TikZ Activity Diagram Clearance Rules:**
   - Never place decision diamonds too close to adjacent nodes; use `below=0.65cm of ...` and `right=1.2cm of ...` to guarantee positive edge lengths.
   - Negative line lengths in TikZ will flip `-Stealth` arrowheads backwards.
4. **Chapter 7 Screen Sizing:**
   - For stacked screens (Sections 7.2, 7.3, 7.5, 7.6): use `width=0.58\textwidth` to guarantee that two figures plus captions plus narrative fit comfortably on a single page.
   - For side-by-side screens (Section 7.1): use two `minipage[t]{0.48\textwidth}` blocks.
   - For optical scanner + projector (Section 7.4): use `0.38\textwidth` (mobile) and `0.58\textwidth` (projector).
5. **Preserving Academic Objectives:**
   - Never alter the exact wording of the 3 objectives in Section 2. They are formally locked with the academic examination board.

---

*End of Midterm Report AGENTS.md — Maintained for GNDEC Minor Project Evaluation*
