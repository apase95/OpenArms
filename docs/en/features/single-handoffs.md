# 08. Scout and `@single`: handoffs and independent verification

```text
Scout → evidence → Orchestrator → shared acceptance contract
                                          │
                     ┌────────────────────┴───────────────────┐
                     ▼                                        ▼
           Implementer: technical brief          Reviewer: behavior brief
                     │                                        │
                     └── patch ──→ Orchestrator ←── tests ────┘
                                        │
                                        ▼
                               Verify the combined result

Reviewer does not see the patch before the first test handoff.
```

[Tiếng Việt](../../vi/features/single-handoffs.vi.md) · [Area memory](../area-memory.md)

**Design, not implemented.** The Orchestrator owns a shared acceptance contract and gives the Implementer and Reviewer separate briefs. Treat the fields below as handoff guidance; mark relevant unknowns explicitly.

| Handoff | Include |
|---|---|
| Scout → Orchestrator | Assigned question, area and revision; confirmed findings versus hypotheses; file/symbol evidence; reproduction results if attempted; existing tests and gaps; reasons for crossing areas. |
| Orchestrator → Implementer | Shared contract, baseline revision, scope and compatibility constraints, Scout evidence, suggested entry points, and expected deliverables. |
| Implementer → Orchestrator | Diff, revision or worktree; changed behavior and files; acceptance criteria addressed; exact checks run and their outcomes; remaining issues. |
| Orchestrator → Reviewer | The same versioned acceptance contract: preconditions, input, public action, expected result and known edge cases; baseline revision, fixtures and relevant existing tests. Withhold the implementation plan, diff and report until the first test handoff. |
| Reviewer → Orchestrator | Criteria and tests covered or reused, test artifact, commands and observed results. For failures, include revision, fixture or environment, reproduction steps, expected versus actual result, baseline and integrated outcomes if checked, and what remains uncertain. |

The Reviewer may inspect the baseline and reuse sufficient checks. Choose the smallest test layer that verifies the behavior; reproduce the baseline failure when practical. After the first test handoff, the Reviewer may inspect the diff to diagnose failures. The Orchestrator distinguishes independently authored tests from changes made after seeing the diff and decides whether to fix behavior, correct a test, or revise the shared contract.

Save the shared contract and final verification result. Export the separate briefs when the user needs to inspect them or continue in another session. The storage layout remains open. Version the shared contract when acceptance criteria change and give both roles the same revision.
