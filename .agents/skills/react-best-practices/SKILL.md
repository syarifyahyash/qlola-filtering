---
name: react-best-practices
description: Make focused React UI and state changes in the QLOLA Filtering SPA while following the repository's actual React patterns and avoiding unnecessary rewrites.
---

# React Best Practices

## First inspect
- Check package.json to identify React version, build tooling, router, state libraries, UI libraries, and lint/test tools.
- Use Codebase Memory MCP to locate components, hooks, shared utilities, and their callers.
- Follow existing project conventions. Do not introduce a new state-management or component library without a clear need.

## Implementation rules
- Keep components focused and reusable when reuse is real; avoid abstraction for its own sake.
- Keep derived values derived instead of duplicating them in state.
- Keep state as close as practical to the components that own it.
- Use stable keys for rendered lists.
- Keep effects for synchronization with external systems; do not use effects for ordinary derived calculations or event handling.
- Avoid unnecessary re-renders, but do not add memoization without evidence or a clear expensive computation.
- Handle loading, empty, error, and success states for asynchronous workflows.
- Preserve keyboard accessibility, semantic controls, visible focus, and understandable validation messages.
- Keep formatting and numeric display consistent with existing project conventions, especially for transaction amounts.
- Do not silently change import, matching, correction, or report behavior while changing UI.

## Verification
- Test the changed UI path and relevant empty/error states.
- Run only scripts that exist in package.json.
- Inspect the final diff for unrelated changes.
