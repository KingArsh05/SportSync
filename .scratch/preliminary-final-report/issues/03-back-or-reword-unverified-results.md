# 03: Back or Reword Unverified Results in Chapters 4 and 5

Type: task
Status: needs-triage
Blocked by: None

**Problem:**
Chapters 4 and 5 of `docs/final-report/latex/` (renumbered to the GNDEC format in `5e28b4d`) report measured results for features that do not exist in the codebase yet. As of commit `7fa374b` there is no Registration or Certificate model, no QR verification endpoint, no ExcelJS export, no test files (`server` has `"test": "node --test"` but no tests), and no benchmark or harness script in `scripts/`.

Claims that currently have nothing behind them:
- `ch4-implementation-testing.tex`: "twenty executed test scenarios (TC01 to TC20) ... All twenty core scenarios achieved passing status", including QR verification, certificate issuance and reporting cases.
- `ch4-implementation-testing.tex`: "500 simulated optical check-in cycles", "mean verification latency of 114 ms", field trials on iOS/Android in sunlight and the gymnasium.
- `ch5-results-discussion.tex`: latency percentile table (max 248 ms), "35.4 certificates per second", "5.65 seconds" batch, ExcelJS workbook in "784 ms".
- `ch5-results-discussion.tex`: "Administrative Validation and Client Feedback" attributing three specific assessments to Ms. Gunjan.
- `ch5-results-discussion.tex`: before/after table (e.g. "Approximately 8%" transcription error rate, "12% to 18%" proxy registrations).
- `ch5-results-discussion.tex`: objectives summary line "Sub-120 ms mean on-field attendance verification".
- `frontmatter.tex` (Abstract): "sub-120ms verification latency".

An examiner who asks to see the harness, the test run, or the client feedback will find nothing. This is an academic-integrity risk for all three authors.

**What to do (pick per claim):**
1. **Back it:** write and run the real test or benchmark, keep the script in the repo, and put the measured number in the report.
2. **Reword it:** turn it into a target, an acceptance criterion, or a planned evaluation ("will be measured once the QR endpoint is merged").
3. **Confirm it:** for the client feedback and the before/after baseline, check with Ms. Gunjan what she actually said or agreed to, then quote only that.

## Acceptance Criteria
- [ ] Every number, pass/fail result and quote in Ch 4 and Ch 5 is either backed by a script/log in the repo or a real conversation, or reworded as a target/plan.
- [ ] Ch 6 (Conclusion, `ch6-conclusion.tex`) and the Abstract in `frontmatter.tex` repeat no claim that was reworded.
- [ ] `TECHNICAL_ASSUMPTIONS_AUDIT.md` agrees with the final report.
- [ ] Report rebuilt and `main.pdf` committed.

## Comments
