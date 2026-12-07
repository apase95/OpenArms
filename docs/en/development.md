# Development and verification

[Tiếng Việt](../vi/development.vi.md)

## Build and test on Linux

Follow the [source build instructions](../../README.md). After changing coding-agent code, rebuild the workspace package and run the checks that match the change:

```sh
npm run build -w @earendil-works/pi-coding-agent
node --test packages/coding-agent/test/openarms-cli.e2e.mjs
python packages/coding-agent/test/openarms-tui.e2e.py
```

The CLI checks exercise the bundled executable with disposable state. The Python check requires `pexpect` and uses a Linux PTY to exercise mode switching, shell blocking, and saved transcript rendering, including checklist updates. It does not verify a live model provider or a live Herdr pane.

For runtime boundaries and state ownership, see [Architecture](architecture.md). Keep fixes scoped to OpenArms and follow the [engineering rules](../../RULES.md).
