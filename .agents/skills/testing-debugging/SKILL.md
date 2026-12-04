---
name: testing-debugging
description: Reproduce and diagnose bugs, design focused tests, and verify fixes in the QLOLA Filtering React SPA without unnecessary repository-wide scanning.
---

# Testing and Debugging

## Workflow
1. Restate the expected and actual behavior.
2. Inspect the knowledge graph for the relevant component, function, imports, and callers.
3. Read the smallest set of source files needed to trace the behavior.
4. Reproduce the issue before changing code when practical.
5. Identify the root cause; distinguish it from symptoms.
6. Add a focused regression test or a repeatable manual test.
7. Implement the smallest safe fix.
8. Run the most relevant test, lint, type-check, or build scripts that actually exist in package.json.
9. Inspect the final diff and report verification honestly.

## Rules
- Do not assume a test framework is installed. Inspect package.json and existing test conventions first.
- Do not invent npm scripts. Use only scripts present in the repository.
- Do not change dependencies or configuration just to make a test pass unless required and explained.
- Avoid broad formatting or unrelated refactors.
- For transaction-related defects, include cases with duplicate amounts, different descriptions, missing values, zero values, and manual corrections where relevant.
- Never use production transaction data as test fixtures. Use synthetic, anonymized examples.
- If the bug cannot be reproduced, say so and describe the evidence collected.

## Completion report
Include root cause, files changed, test commands actually run, results, and remaining risks. Separate automated verification from manual verification.
