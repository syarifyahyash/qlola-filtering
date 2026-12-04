---
name: data-integrity
description: Protect transaction correctness, import safety, matching uniqueness, and report accuracy in the QLOLA Filtering application.
---

# Data Integrity

## Non-negotiable principles
- Transaction correctness is more important than automatically producing a match.
- Never guess a recipient or infer a match from a similar-looking name.
- Preserve original imported values where the application currently stores them; normalization should not destroy source data.
- Keep matching decisions explainable and reproducible.
- Do not discard historical imported periods or overwrite existing records without explicit user authorization.

## Before changing data behavior
1. Identify the source of truth for each imported field.
2. Trace parsing, validation, normalization, persistence, matching, manual correction, and reporting.
3. Inspect uniqueness constraints and transaction identifiers in the existing implementation.
4. Determine how re-imports and duplicate rows are handled.
5. Use synthetic fixtures to test behavior.

## Validation checklist
- Missing or malformed nominal values are rejected or handled according to existing validation.
- Zero is not accidentally treated as missing.
- Numeric amounts are compared using a consistent representation; avoid floating-point surprises.
- Description normalization is deterministic and does not create accidental equivalence.
- Duplicate candidates are not silently resolved by arbitrary ordering.
- Manual corrections are not overwritten by automatic matching.
- Re-import does not create duplicate records or erase history unexpectedly.
- Reports include exactly the records defined by the business rule.
- Errors are visible and actionable without exposing sensitive data.

## Safe change policy
If a requested change could alter historical records, matching outcomes, recipient attribution, or report totals, explain the impact before applying it. For destructive migrations or bulk updates, propose a backup and rollback plan and wait for explicit approval.

## Required response
Explain the integrity risk, the safeguards added, the cases tested, and any assumptions requiring confirmation.
