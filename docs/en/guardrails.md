# Guardrails for a personal OpenArms harness

[Tiếng Việt](../vi/guardrails.vi.md)

Keep Plan as an execution-time tool gate. Use OS isolation when running code that must not be able to change the original workspace. These notes reflect a source review on 2026-12-07, not a runtime assessment.

## Decided and existing

- **Decided:** [OpenArms rules](../../RULES.md#cli-and-modes) require Plan for new and resumed sessions, explicit user action to enter Build, and a disposable isolated copy with no write access to the original for any write-producing test or build in Plan.
- **Existing in this checkout:** The [TUI](../../packages/coding-agent/src/modes/interactive/interactive-mode.ts#L2183) sets Plan on an unset session. In Plan, [`AgentSession`](../../packages/coding-agent/src/core/agent-session.ts#L1600) limits tool selection to eligible built-in `read`, `grep`, `find`, and `ls` definitions and [checks again before execution](../../packages/coding-agent/src/core/agent-session.ts#L739), before extension `tool_call` handlers. Both the [TUI shell path](../../packages/coding-agent/src/modes/interactive/interactive-mode.ts#L7244) and [session shell executor](../../packages/coding-agent/src/core/agent-session.ts#L4098) reject shell commands in Plan.
- **Limits:** These checks are application policy. The tool allowlist checks tool identity, not filesystem containment. An unset mode preserves Pi's programmatic behavior; don't assume the TUI default applies to print, JSON, or RPC. The [isolated Plan runner](architecture.md#architecture-and-mode-design) is not available yet.

## What the upstream sources establish

- [Pi v1.8.0: Run Pi safely](https://raw.githubusercontent.com/earendil-works/pi/v1.8.0/packages/coding-agent/docs/security.md): Tools and extensions can act with the launching account's permissions. Project trust controls loading of most project resources; it does not confine tool execution. Pi's [permission-gate example](https://raw.githubusercontent.com/earendil-works/pi/v1.8.0/packages/coding-agent/examples/extensions/permission-gate.ts) shows how a `tool_call` hook can prompt or block for selected shell patterns, including blocking those patterns when no UI is available.
- [OpenAI Codex: Agent approvals & security](https://developers.openai.com/codex/agent-approvals-security#sandbox-and-approvals): OS-enforced sandboxing limits what execution can do; approval policy determines when to ask. Treat command network access and connector permissions as separate controls.
- [MCP 2025-11-25: Security Best Practices](https://modelcontextprotocol.io/specification/2025-11-25/basic/security_best_practices#local-mcp-server-compromise): One-click local server setup requires consent before execution, with the full startup command and a cancel option. The spec recommends sandboxing local servers with minimal privileges and [starting with narrow authorization scopes](https://modelcontextprotocol.io/specification/2025-11-25/basic/security_best_practices#scope-minimization).

## Proposed for OpenArms

1. **Enforce capability limits at execution.** Keep Plan's built-in read allowlist and check the intended workspace scope. Verify direct and delegated calls (including CodeMode and MCP) against the same policy. Define a separate, explicit policy for print, JSON, and RPC; deny actions needing consent when no approver is available.
2. **Isolate write-producing Plan checks first on Linux.** Run in a disposable copy under OS-enforced restrictions. Give the runner no write access to the original, no unnecessary credentials, and no network by default. Verify a harmless write succeeds in the copy and is denied against the original before advertising isolation.
3. **Keep Build approvals narrow.** Treat selecting Build as a mode change, not blanket consent. Ask for a specific action and target before expanding access or making consequential external changes. Make MCP server startup an explicit opt-in, show the full startup command for local servers, and scope server access separately from shell access.
