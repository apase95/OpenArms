import { createConnection } from "node:net";
import { truncateToWidth } from "@earendil-works/pi-tui";
import { Type } from "typebox";
import type { ExtensionAPI, ExtensionContext } from "../core/extensions/types.ts";

const checklist = "openarms-checklist";
const snapshot = "openarms-checklist-update";
const timing = "openarms-turn-timing";
type Task = { title: string; status: "pending" | "in_progress" | "completed" };
type Checklist = { id: string; tasks: Task[] };
const clean = (text: string) => text.replace(/[\p{Cc}\p{Zl}\p{Zp}]+/gu, " ").trim();
const elapsed = (start: number) => {
	const seconds = Math.floor((performance.now() - start) / 1000);
	return seconds < 60 ? `${seconds}s` : `${Math.floor(seconds / 60)}m ${seconds % 60}s`;
};
const empty = () => ({ invalidate() {}, render: () => [] });
let sequence = Date.now() * 1000;

function reportHerdr(ctx: ExtensionContext, state: "working" | "idle"): void {
	const { HERDR_ENV, HERDR_SOCKET_PATH, HERDR_PANE_ID } = process.env;
	if (ctx.mode !== "tui" || HERDR_ENV !== "1" || !HERDR_SOCKET_PATH || !HERDR_PANE_ID) return;
	const seq = ++sequence;
	const socket = createConnection(HERDR_SOCKET_PATH);
	socket.once("error", () => socket.destroy());
	socket.setTimeout(500, () => socket.destroy());
	socket.once("data", () => socket.destroy());
	socket.once("connect", () => socket.write(`${JSON.stringify({
		id: `herdr:openarms:${seq}`, method: "pane.report_agent",
		params: { pane_id: HERDR_PANE_ID, source: "herdr:openarms", agent: "pi", seq, state },
	})}\n`));
	socket.unref();
}

export default function openArmsSession(pi: ExtensionAPI): void {
	let context: ExtensionContext | undefined;
	let runId: string | undefined;
	let started: number | undefined;
	let clock: ReturnType<typeof setInterval> | undefined;
	let toolTimer: ReturnType<typeof setInterval> | undefined;
	function clearTool(ctx: ExtensionContext) {
		clearInterval(toolTimer);
		if (ctx.mode === "tui") ctx.ui.setWidget("openarms-tool-progress", undefined);
	}
	pi.on("session_start", (_event, ctx) => {
		if (ctx.mode !== "tui") return;
		context = ctx;
		ctx.ui.setHiddenThinkingLabel("");
		reportHerdr(ctx, "idle");
	});
	pi.registerEntryRenderer<Checklist>(checklist, (entry, _options, theme) => ({
		invalidate() {},
		render(width) {
			if (width < 8 || !entry.data) return [];
			const latest = context?.sessionManager.getBranch().findLast((item) =>
				item.type === "custom" && item.customType === snapshot && (item.data as Checklist | undefined)?.id === entry.data?.id,
			);
			const tasks = latest?.type === "custom" ? (latest.data as Checklist).tasks : entry.data.tasks;
			const row = (text: string, active = false) => ` ${theme.fg("accent", "▌")}${theme.bg("userMessageBg", (active ? theme.fg("accent", truncateToWidth(text, width - 3, "…", true)) : theme.fg("muted", truncateToWidth(text, width - 3, "…", true))))} `;
			return [row("  # Todos"), row(""), ...tasks.map(({ title, status }) => row(`  [${status === "completed" ? "✓" : status === "in_progress" ? "•" : " "}] ${title}`, status === "in_progress"))];
		},
	}));
	pi.registerEntryRenderer<string>(timing, (entry, _options, theme) => ({
		invalidate() {},
		render(width) {
			return ["", theme.fg("accent", " ▣  ") + theme.fg("text", truncateToWidth(entry.data ?? "", Math.max(0, width - 5)))];
		},
	}));
	pi.registerTool({
		name: "openarms_checklist", label: "Todos", description: "Update one progress checklist for the current multi-step task. Send all items each time; keep titles stable and mark each item completed only after it finishes.",
		parameters: Type.Object({ tasks: Type.Array(Type.Object({ title: Type.String({ minLength: 1, maxLength: 160 }), status: Type.Union([Type.Literal("pending"), Type.Literal("in_progress"), Type.Literal("completed")]) }), { minItems: 1, maxItems: 8 }) }),
		async execute(_id, { tasks }, _signal, _update, ctx) {
			if (ctx.mode === "tui") {
				const data = { id: runId ?? crypto.randomUUID(), tasks: tasks.map((task) => ({ ...task, title: clean(task.title) })) };
				pi.appendEntry(runId ? snapshot : checklist, data);
				runId = data.id;
			}
			return { content: [{ type: "text", text: "Checklist updated." }], details: {} };
		},
	});
	pi.registerToolRenderer((name) => {
		if (name === "codemode") return undefined;
		return {
			renderShell: "self",
			renderCall: empty,
			renderResult(result, options, theme, ctx) {
				if (options.isPartial) return empty();
				const path = (ctx.args as { path?: unknown } | undefined)?.path;
				const text = ctx.isError ? result.content.flatMap((part) => part.type === "text" ? [clean(part.text)] : []).join(" ") :
					(name === "edit" || name === "write") && typeof path === "string" ? clean(path) : "";
				return text ? { invalidate() {}, render: (width: number) => [theme.fg(ctx.isError ? "error" : "muted", truncateToWidth(` ${text}`, width))] } : empty();
			},
		};
	});
	pi.on("before_agent_start", (event, ctx) => {
		if (ctx.mode !== "tui") return;
		runId = undefined;
		return { systemPrompt: `${event.systemPrompt}\n\nKeep tool narration brief. For multi-step work use openarms_checklist when available; update the same list as items finish.` };
	});
	pi.on("agent_start", (_event, ctx) => {
		if (ctx.mode !== "tui" || started !== undefined) return;
		const start = started = performance.now();
		reportHerdr(ctx, "working");
		const refresh = () => ctx.ui.setWorkingMessage(`Working… ${elapsed(start)}`);
		refresh();
		clock = setInterval(refresh, 1000);
	});
	pi.on("tool_execution_start", (event, ctx) => {
		if (ctx.mode !== "tui" || event.toolName === "openarms_checklist") return;
		clearTool(ctx);
		const start = performance.now();
		const detail = event.args?.command ?? event.args?.path ?? event.args?.pattern;
		const label = clean(`${event.toolName}${typeof detail === "string" ? ` ${detail}` : ""}`);
		const refresh = () => {
			if (performance.now() - start >= 10_000) return clearTool(ctx);
			ctx.ui.setWidget("openarms-tool-progress", () => ({ invalidate() {}, render: (width) => [truncateToWidth(`${label} · ${elapsed(start)}`, width)] }));
		};
		refresh();
		toolTimer = setInterval(refresh, 1000);
	});
	pi.on("agent_settled", (event, ctx) => {
		if (started === undefined) return;
		const duration = elapsed(started);
		started = undefined;
		clearInterval(clock);
		clearTool(ctx);
		ctx.ui.setWorkingMessage();
		reportHerdr(ctx, "idle");
		const time = new Intl.DateTimeFormat("en-US", { hour: "numeric", minute: "2-digit" }).format(new Date());
		pi.appendEntry(timing, `${event.aborted ? "Stopped" : "Finished"} · ${ctx.model?.id ?? "Unknown model"} · ${duration} · ${time}`);
	});
	pi.on("session_shutdown", (_event, ctx) => {
		clearInterval(clock);
		clearTool(ctx);
		context = undefined;
		started = runId = undefined;
	});
}
