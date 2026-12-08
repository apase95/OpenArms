# 02. Workflow hooks

```text
Tool finishes → tool_execution_end → collect observed result
                                            │
Run settles   → agent_settled ───────────────┘
                       │
                       ├── Run status: Finished / Stopped
                       └── Verification: passed / failed / not verified
```

[Tiếng Việt](../../vi/features/workflow-hooks.vi.md) · [Index](README.md)

**Proposal.** Trial evidence collection using Pi events. `tool_execution_end` supplies the final tool outcome; `agent_settled` is the reporting point after the run, including retries, has settled. Keep `Finished` as a run state and report verification separately.

**Open:** how to identify a check and what evidence qualifies as a pass. Checks that did not run, were blocked, or have an unknown outcome must not be reported as passed. The stale-memory hook has a separate [area memory design](../area-memory.md).
