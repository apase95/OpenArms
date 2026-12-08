# 09. `@parallel`: investigation handoff

```text
Root coordinator
  ├── Branch A → read-only Scouts → evidence A ─┐
  └── Branch B → read-only Scouts → evidence B ─┤
                                               ▼
                                    Compare and reconcile
                                               │
                                               ▼
                              .openarms/handoff/parallel/*.md

Investigation ends at the handoff → separate prompt to fix.
```

[Tiếng Việt](../../vi/features/parallel-handoff.vi.md) · [Workspace scopes](../workspace-scopes.md)

**Design, not implemented.** The root coordinator assigns investigation objectives to branch coordinators. Each branch chooses its Scouts and questions. Scouts use [area memory](../area-memory.md) and the [Scout report fields](single-handoffs.md). The branch coordinator consolidates evidence and preserves disagreements; the root coordinator decides whether a narrower follow-up is needed.

The root coordinator saves one Markdown report to `<repo-root>/.openarms/handoff/parallel/`. Name it `minute-hour-day-month-year.md`, for example `05-14-08-12-2026.md`; append `-02`, `-03`, and so on on collisions. Include the investigation question, revision and relevant uncommitted state, conclusions, source references, conflicting findings, and what remains unverified. Distinguish observations from hypotheses.

Investigation is read-only for Scouts and stops with the handoff. A separate user prompt starts implementation. If the report describes an older revision, verify the relevant evidence before using it to brief the next task.
