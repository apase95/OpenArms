# 10. `@multitask` execution

```text
Root coordinator → independent tasks
  ├── Task A → worktree A → one writer → diff + checks A ─┐
  └── Task B → worktree B → one writer → diff + checks B ─┤
                                                         ▼
                                         Review and integrate by dependency
                                                         │
                                                         ▼
                                             Test the combined result
```

[Tiếng Việt](../../vi/features/multitask.vi.md) · [Index](README.md)

**Design, not implemented.** Run tasks with independent deliverables in parallel. Each writing task owns its worktree, with one responsible writer at a time. The root coordinator reviews diffs, integrates in dependency order, and tests the combined result. Five-role configuration and directive precedence are in [workspace scopes](../workspace-scopes.md).

**First slice:** after [`@single`](single-handoffs.md) and [`@parallel`](parallel-handoff.md) are established, trial two independent writing tasks. Verify integration and affected-area checks even when Git reports no conflict. Settle worktree cleanup and interruption handling before implementation.
