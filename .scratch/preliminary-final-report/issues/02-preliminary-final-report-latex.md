# 02: Preliminary Final Evaluation Report (LaTeX Scaffolding, Core Chapters & Compiling Build)

Type: task
Status: ready-for-agent
Blocked by: 01

**What to build:**  
The preliminary foundation and core compilation package for the GNDEC Final Evaluation Report at `docs/final-report/latex/`:
1. **Institutional Front Matter (`frontmatter.tex`):**
   - Formal Certificate of Approval with signature blocks for **Dr. Kapil Sharma** (Project Guide), **Dr. Parminder Singh** (Head of Department), and **External Examiner** (mandatory for GNDEC final degree evaluations).
   - Candidate's Declaration by Balkrishan Singh (`URN: 2302492`, `CRN: 2315036`), Arshdeep Anand (`URN: 2302481`, `CRN: 2315025`), and Nishtha Jain (`URN: 2302627`, `CRN: 2315172`).
   - Formal Acknowledgements attributing Dr. Kapil Sharma, Sports In-Charge Ms. Gunjan, and the Department of Physical Education & Sports.
   - 250-word structured Abstract, dynamically generated Table of Contents, List of Figures, and List of Tables.
2. **Core Foundation Chapters (Ch 1 to Ch 4):**
   - **Ch 1: Introduction:** Institutional context, GNDEC sports taxonomy (Intra vs Inter-College/PTU), the 3 locked academic objectives verbatim, merit marks matrix, and project methodology.
   - **Ch 2: System Requirements:** Rigorous hardware, software, and statutory data schema specifications.
   - **Ch 3: Software Requirement Analysis:** Functional requirements (FR1–FR10), non-functional requirements (NFR1–NFR11), and module architecture.
   - **Ch 4: Software Design:** 15 native TikZ architectural diagrams (D1–D15) from midterm report, complete database schema tables (Tables 4.1–4.8), and deployment topology.
3. **Preliminary Draft Stubs & Compiling Scaffold for Chapters 5 to 9:**
   - **Ch 5: Testing Execution:** Honest demarcation between live executed unit tests (Auth, Sessions, Concurrency pruning, OTP TTL, Provisional student generation) and simulated harness verification, leaving open slots for teammates' production test logs.
   - **Ch 6: Results & Evaluation:** Preliminary benchmark evaluations, sub-second latency verification, and formal sports department evaluation with Ms. Gunjan.
   - **Ch 7: System Screens:** Structured visual walkthrough pairing the 12 existing UI screens with the dimension-accurate placeholder figures (from Ticket 01), bounded with safe aspect-ratio constraints (`keepaspectratio`) so teammates can swap in production screenshots.
   - **Ch 8: Conclusion & Future Scope:** Preliminary achievement synthesis and future scope.
   - **Ch 9: References:** 15+ standard IEEE citations.
4. **Compilation & Quality Assurance:**
   - Standalone directory structure with `docs/final-report/latex/main.tex` and copied GNDEC crest asset (`image.png`).
   - Dual-pass compilation via `pdflatex` exiting with code 0 and producing `docs/final-report/latex/main.pdf` (60+ pages, 0 fatal errors, 0 orphaned headings).

**Open Slots Reserved for Teammates (Future Tickets):**
- **Teammate Slot 1 (Open):** Scope and tasks to be decided, ticketed, and owned independently by teammate.
- **Teammate Slot 2 (Open):** Scope and tasks to be decided, ticketed, and owned independently by teammate.

## Acceptance Criteria
- [ ] Directory `docs/final-report/latex/` established with root `main.tex`, `chapters/`, and `assets/`.
- [ ] `frontmatter.tex` contains complete Certificate of Approval (Guide, HOD, External Examiner), Candidate Declaration with CRNs/URNs, Acknowledgements, Abstract, LoF, and LoT.
- [ ] Chapters 1 through 4 fully migrated and refined without interim wording.
- [ ] Chapters 5 through 9 scaffolded with honest technical ground-truth and locked academic objectives.
- [ ] Chapter 7 embeds existing screens and dimension-accurate placeholders using safe `keepaspectratio` bounds.
- [ ] `cd docs/final-report/latex && pdflatex -interaction=nonstopmode main.tex && pdflatex -interaction=nonstopmode main.tex` compiles with exit code 0.
- [ ] Output PDF `docs/final-report/latex/main.pdf` generated with clean pagination and formatting.
