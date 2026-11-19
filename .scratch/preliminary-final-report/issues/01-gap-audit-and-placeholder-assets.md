# 01: Technical Ground-Truth Audit & Dimension-Accurate Placeholder Asset Pipeline

Type: task
Status: claimed
Blocked by: None

**What to build:**  
A complete technical foundation package for the final evaluation report:
1. A rigorous technical audit document (`docs/final-report/TECHNICAL_ASSUMPTIONS_AUDIT.md`) mapping every component of the SportSync system to its actual status: Live Implemented Code, Assumptions/Invariants, or Stubbed/Placeholder. Cites exact lines in the codebase and provides unambiguous answers for examiners and developers across all 3 core academic objectives and 10 functional requirements.
2. A procedural Python script (`scripts/generate_placeholders.py` using Pillow) that generates 10 clean, dimension-accurate placeholder images with subtle dashed borders, dark/neutral background, technical metadata watermark, aspect ratio tags, and exact resolution stamps (e.g. 1440x900 for desktop, 390x844 for mobile, 1200x850 for certificate) saved in `docs/final-report/latex/assets/placeholders/`.

## Acceptance Criteria
- [ ] Published at `docs/final-report/TECHNICAL_ASSUMPTIONS_AUDIT.md` covering all 3 core objectives, live vs stubbed controllers, session limits, cookie CHIPS flags, TTL indexes, and freshman provisional rules.
- [ ] Python script `scripts/generate_placeholders.py` created and runnable without errors.
- [ ] 10 PNG placeholder images generated in `docs/final-report/latex/assets/placeholders/`:
  - `placeholder_screen_01_student_dashboard.png` (1440x900)
  - `placeholder_screen_02_event_explorer.png` (1440x900)
  - `placeholder_screen_03_team_roster_builder.png` (1440x900)
  - `placeholder_screen_04_venue_projector_qr.png` (1440x900)
  - `placeholder_screen_05_mobile_qr_scanner.png` (390x844)
  - `placeholder_screen_06_official_pdf_certificate.png` (1200x850)
  - `placeholder_screen_07_admin_master_marks_table.png` (1440x900)
  - `placeholder_screen_08_excel_export_workbook.png` (1440x900)
  - `placeholder_screen_09_statutory_aiu_vault.png` (1440x900)
  - `placeholder_screen_10_freshman_provisional_desk.png` (1440x900)
- [ ] All placeholder images include exact dimension tags, aspect ratio, target subsystem name, and clear "PLACEHOLDER: Pending Production Screenshot" annotation.
