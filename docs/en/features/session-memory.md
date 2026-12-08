# 05. Session context and memory

```text
Source session
  ├── resume ─────────────────→ same session history
  ├── fork with a new ID ──────→ separate copy of active pins
  └── /compact_new_session ───→ handoff summary + active pins

Broader automatic inheritance: still open.
Scout area memory: separate, derived from code.
```

[Tiếng Việt](../../vi/features/session-memory.vi.md) · [Index](README.md)

**Research.** Preserve Pi's session format and resume behavior. Whether a new or forked session receives context from its parent, system guidance, or another source is unresolved. Decide after the [compaction research](context-compaction.md) yields evidence.

[The compaction design](context-compaction.md) defines explicit transfer with `/compact_new_session` and copying active pins when a fork creates a new session ID. Broader automatic context inheritance remains open.

**Open:** inheritance sources, when explicit user selection is needed, and how to inspect or discard selected context. The [Scout code map](../area-memory.md) is separate area documentation, not inherited session context.
