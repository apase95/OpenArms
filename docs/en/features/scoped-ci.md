# 07. Workspace-scoped tests and CI/CD

```text
Changed files → owning packages → affected dependents
                                         │
                                         ▼
                             Same check commands: local + CI

Shared change or unclear impact → broaden checks
Release or deployment           → full OpenArms product pipeline
```

[Tiếng Việt](../../vi/features/scoped-ci.vi.md) · [Index](README.md)

**Design, not implemented.** Share verification commands between local and CI runs. Follow dependencies to cover changed and affected packages. Broaden checks for shared configuration, lockfile changes, or unclear impact. Releases and deployments run the full OpenArms product pipeline.

**First slice:** declare commands for one package and exercise an interface change with a consumer. Explain why each check was selected. The tracing mechanism and required checks remain open; see [workspace scopes](../workspace-scopes.md).
