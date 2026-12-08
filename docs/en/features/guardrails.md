# 03. Guardrails

```text
Tool request → Plan/Build policy (application layer)
                  ├── Allowed → dispatch
                  └── Denied  → no execution

Open design questions:
  Approval  → Is this action authorized?
  Isolation → What can the process actually access?
```

[Tiếng Việt](../../vi/features/guardrails.vi.md) · [Index](README.md)

**Research.** OpenArms currently has application-level Plan/Build controls. Proposals for process isolation, approvals, and integration permissions are not approved. See the [guardrails research note](../guardrails.md) for existing behavior and proposals.

**Decide before implementation:** which actions each mode allows, which boundaries require OS enforcement, and how to verify the relevant execution paths. Settle the necessary boundaries before granting child agents write access.
