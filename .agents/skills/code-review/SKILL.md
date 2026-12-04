---
name: code-review
description: Review proposed changes in the QLOLA Filtering repository for correctness, regressions, maintainability, and scope. Use before committing or reporting a task complete.
---

# Code Review

## Review principles
- Understand the task and acceptance criteria before reviewing.
- Use Codebase Memory MCP first to locate relevant symbols, callers, imports, and related files. Read only the source files needed to verify the change.
- Review the diff, not just the final file. Check for unintended edits and generated files.
- Prefer small, localized changes consistent with existing project conventions.
- Do not refactor unrelated code while fixing a bug.
- Do not claim a defect without tracing the relevant execution path.

## Review checklist
1. Does the change satisfy the requested behavior?
2. Are callers, dependencies, and affected UI states accounted for?
3. Are loading, empty, error, and success states handled?
4. Are null, undefined, empty strings, zero values, and duplicate records handled correctly?
5. Could the change alter transaction matching, manual corrections, imports, or unmatched reports?
6. Is state updated immutably and consistently with the project's existing patterns?
7. Are user-visible labels and messages accurate?
8. Are secrets, personal data, and sensitive transaction details kept out of logs?
9. Are tests or a reproducible verification path included?
10. Is the diff limited to the requested scope?

## Severity
- Critical: data loss, incorrect transaction assignment, security exposure.
- High: core workflow broken or incorrect report output.
- Medium: feature works inconsistently or important edge cases fail.
- Low: maintainability, readability, or minor UI issue.

## Output format
Report findings first, ordered by severity. For each finding include file and symbol/line when available, impact, reproduction scenario, and a concrete fix. If no findings are found, state what was reviewed and what was not verified. Never say "bug-free".
