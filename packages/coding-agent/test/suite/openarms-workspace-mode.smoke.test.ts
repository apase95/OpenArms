import { existsSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fauxAssistantMessage, fauxToolCall } from "@earendil-works/pi-ai";
import { expect, it } from "vitest";
import { createHarness, getToolResult } from "./harness.ts";

it("allows the model to read in Plan and restores write in Build", async () => {
	const h = await createHarness();
	try {
		const path = join(h.tempDir, "fixture.txt");
		writeFileSync(path, "workspace-mode-read");
		expect(h.session.setWorkspaceMode("plan")).toBe(true);
		h.setResponses([
			fauxAssistantMessage([fauxToolCall("read", { path })], { stopReason: "toolUse" }),
			fauxAssistantMessage([{ type: "text", text: "Done" }]),
		]);
		await h.session.prompt("Read the fixture");
		expect(getToolResult(h, "read").content).toEqual(
			expect.arrayContaining([expect.objectContaining({ text: expect.stringContaining("workspace-mode-read") })]),
		);
		expect(h.session.setWorkspaceMode("build")).toBe(true);
		expect(h.session.getActiveToolNames()).toContain("write");
	} finally {
		h.cleanup();
	}
});

it("blocks write in Plan even when a model requests it", async () => {
	const h = await createHarness();
	try {
		const path = join(h.tempDir, "must-not-write.txt");
		expect(h.session.setWorkspaceMode("plan")).toBe(true);
		h.session.setActiveToolsByName(["read", "write"]);
		h.setResponses([
			fauxAssistantMessage([fauxToolCall("write", { path, content: "forbidden" })], { stopReason: "toolUse" }),
			fauxAssistantMessage([{ type: "text", text: "Done" }]),
		]);
		await h.session.prompt("Write the fixture");
		expect(h.session.getActiveToolNames()).not.toContain("write");
		expect(getToolResult(h, "write").isError).toBe(true);
		expect(existsSync(path)).toBe(false);
	} finally {
		h.cleanup();
	}
});
