---
name: qlola-domain-rules
description: Apply the known QLOLA-to-BukuBank reconciliation rules when changing matching, correction, or unmatched-report behavior. Use for transaction matching, recipient assignment, duplicate handling, and reconciliation reports.
---

# QLOLA Filtering Domain Rules

## Purpose
Protect the business meaning of the QLOLA Filtering project. This skill is for changes involving DataQLOLA, BukuBank, matching, manual correction, and unmatched reporting.

## Known project rules
- The project compares transactions from **DataQLOLA** with transactions from **BukuBank**.
- Automatic matching is based on an exact nominal amount and an exact description after the project's existing description-normalization rules are applied.
- A user can manually correct a match by selecting the intended BukuBank transaction.
- The report's core purpose is to show DataQLOLA transactions that have no recipient/match.
- Historical periods should remain available; do not silently overwrite or discard previously imported periods.

## Mandatory safeguards
1. Before changing behavior, inspect the current implementation and the Codebase Memory graph. Treat the current source code and tests as authoritative for details not stated here.
2. Find and preserve the existing normalization function/rules. Do not invent new transformations, fuzzy matching, name inference, or substring matching.
3. Never assign a recipient based only on a similar name or description.
4. Do not let one BukuBank transaction be assigned to multiple DataQLOLA transactions unless the existing business rules explicitly allow it.
5. Treat duplicate nominal amounts as ambiguous. Require the existing deterministic rule or manual selection; never guess.
6. Manual corrections must remain distinguishable from automatic matches if the current data model supports that distinction. Do not erase user corrections during re-import or re-matching.
7. Do not change import-period retention, transaction identity, or report inclusion rules without explicit authorization.
8. Preserve the rule that an unmatched report contains DataQLOLA records that genuinely have no valid match/recipient. Verify edge cases before changing this definition.

## Before implementation
- Trace the import flow for both data sources.
- Trace the matching pipeline from normalization through match assignment.
- Identify how duplicates, already-claimed records, and manual corrections are represented.
- Trace how the unmatched report is produced.
- Identify affected components, functions, persistence, and tests using the knowledge graph.

## Required tests
Add or update tests for:
- Exact nominal + normalized exact description match.
- Same nominal but different normalized description: must not match automatically.
- Same description but different nominal: must not match automatically.
- Duplicate candidate transactions.
- One BukuBank transaction being considered for multiple QLOLA rows.
- Manual correction and persistence after refresh/re-import, where supported.
- A genuinely unmatched DataQLOLA row appearing in the report.
- A matched row not appearing in the unmatched report.

## Output
Summarize the rule changed, affected files, tests executed, and any unresolved ambiguity. If the source code conflicts with this skill, do not silently rewrite the business rule; explain the conflict and ask for confirmation.
