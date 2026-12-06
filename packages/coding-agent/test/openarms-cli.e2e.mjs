import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

const cli = fileURLToPath(new URL("../dist/bundle/cli.js", import.meta.url));
function fixture(t) {
	const home = mkdtempSync(join(tmpdir(), "openarms-e2e-"));
	t.after(() => rmSync(home, { recursive: true, force: true }));
	const bin = join(home, "openarms");
	symlinkSync(cli, bin);
	writeFileSync(join(home, "package.json"), JSON.stringify({ piConfig: { name: "pi", configDir: ".pi" } }));
	const invoke = (args, input) => spawnSync(bin, args, {
		cwd: home, env: { HOME: home, PATH: process.env.PATH, TERM: "dumb", PI_PACKAGE_DIR: home }, encoding: "utf8", timeout: 5000, input,
	});
	return { home, invoke, run: (...args) => invoke(args) };
}

test("bundled CLI advertises OpenArms and its own state path", (t) => {
	const { run } = fixture(t);
	const result = run("--help");
	assert.equal(result.status, 0, result.stderr);
	assert.match(result.stdout, /openarms - AI coding assistant/);
	assert.match(result.stdout, /~\/\.openarms\/agent/);
	assert.match(result.stdout, /text \(default\), json, or rpc/);
});

test("RPC opens an isolated session path", (t) => {
	const { home, invoke } = fixture(t);
	const result = invoke(["--offline", "--mode", "rpc"], '{"id":"state","type":"get_state"}\n');
	assert.equal(result.status, 0, result.stderr);
	const response = JSON.parse(result.stdout.trim());
	assert.equal(response.success, true);
	assert.ok(response.data.sessionFile.startsWith(join(home, ".openarms", "agent", "sessions") + "/"));
	assert.equal(existsSync(join(home, ".pi")), false);
});

test("RPC resumes a saved Pi-format session from the OpenArms directory", (t) => {
	const { home, invoke } = fixture(t);
	const args = ["--offline", "--mode", "rpc"];
	const request = '{"id":"state","type":"get_state"}\n';
	const opened = invoke(args, request);
	assert.equal(opened.status, 0, opened.stderr);
	const { sessionFile, sessionId } = JSON.parse(opened.stdout.trim()).data;
	const timestamp = new Date().toISOString();
	mkdirSync(join(sessionFile, ".."), { recursive: true });
	const rows = [
		{ type: "session", version: 3, id: sessionId, timestamp, cwd: home },
		{ type: "message", id: "aabbccdd", parentId: null, timestamp,
			message: { role: "user", content: "Local resume fixture", timestamp: Date.now() } },
	];
	writeFileSync(sessionFile, rows.map((row) => JSON.stringify(row)).join("\n") + "\n");
	const resumed = invoke([...args, "--continue"], request);
	assert.equal(resumed.status, 0, resumed.stderr);
	const data = JSON.parse(resumed.stdout.trim()).data;
	assert.equal(data.sessionId, sessionId);
	assert.equal(data.messageCount, 1);
});

test("source CLI refuses the stock self-update path", (t) => {
	const { run } = fixture(t);
	const result = run("update", "self");
	assert.equal(result.status, 1);
	assert.match(result.stderr, /Update OpenArms from its source checkout/);
});

test("MCP configuration ignores the stock Pi home", (t) => {
	const { home, run } = fixture(t);
	for (const [dir, name] of [[".pi", "stock-only"], [".openarms", "openarms-only"]]) {
		const agent = join(home, dir, "agent");
		mkdirSync(agent, { recursive: true });
		writeFileSync(join(agent, "mcp.json"), JSON.stringify({ mcpServers: { [name]: { command: "unused", enabled: false } } }));
	}
	const result = run("mcp", "list");
	assert.equal(result.status, 0, result.stderr || result.stdout);
	assert.match(result.stdout, /openarms-only/);
	assert.doesNotMatch(result.stdout, /stock-only/);
});
