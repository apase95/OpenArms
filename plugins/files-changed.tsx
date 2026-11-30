/** @jsxImportSource @opentui/solid */
import { useTerminalDimensions } from "@opentui/solid"
import { For, Show, createMemo, onCleanup } from "solid-js"
import type { TuiPluginApi } from "@opencode-ai/plugin/tui"
import type { DialogFrame } from "../src/native-skills.ts"
import type { SkillListRenderer } from "../src/skill-list.ts"
import { loadComparisonPreview, openComparison, printable, type ComparisonSource, type PreviewSection } from "../src/files-changed.ts"
import { colorDiffRows, githubDiffPalette, syntaxColor } from "../src/diff-syntax.ts"

export function installFilesChanged(api: TuiPluginApi, frame: DialogFrame, list: SkillListRenderer) {
  const dialog = api.ui.dialog as TuiPluginApi["ui"]["dialog"] & { setFullscreen?: () => void }
  const fullscreen = typeof dialog.setFullscreen === "function"
  let view = 0, disposed = false
  type Render = () => ReturnType<TuiPluginApi["ui"]["DialogAlert"]>
  const close = () => { ++view; api.ui.dialog.clear() }
  const open = async (onBack = close) => {
    if (disposed) return
    const directory = api.state.path.directory
    const route = () => JSON.stringify(api.route.current)
    const originalRoute = route()
    const current = (token: number) => !disposed && token === view && directory === api.state.path.directory && route() === originalRoute
    const show = (render: Render, back: () => void = close, expanded = false) => {
      const token = ++view
      dialog.replace(() => expanded ? render() : frame(render, {
        back: () => { if (current(token)) back() }, done: () => { if (current(token)) close() },
      }), () => { if (token === view) ++view })
      if (expanded) {
        if (fullscreen) dialog.setFullscreen?.()
        else dialog.setSize("xlarge")
      }
      return token
    }
    const notice = (title: string, message: string, back = onBack) => show(() => api.ui.DialogAlert({ title, message }), back)
    const fail = (error: unknown, back = onBack) => notice("Files changed", error instanceof Error ? error.message : "Comparison failed.", back)
    const token = notice("Files changed", "Reading local Git branches…")
    try {
      const { root, branches, upstream, headOid } = await openComparison(directory)
      if (!current(token)) return
      if (!branches.length) { notice("Files changed", "No local or remote-tracking branches found."); return }
      const modes: { source: ComparisonSource; title: string }[] = [
        { source: { mode: "workspace" }, title: "Workspace · current files, including untracked" },
      ]
      if (headOid) modes.push({ source: { mode: "head", oid: headOid }, title: "HEAD commit · compare committed snapshots" })
      const chooseMode = () => {
        const active = show(() => list({ title: "Files changed · Compare from…", placeholder: "Filter modes", offValues: new Set(),
          initialSelected: 0,
          options: modes.map(({ title }, value) => ({ value, title })),
          onSelect: option => { if (current(active) && modes[option.value]) chooseBranch(modes[option.value].source) },
        }), onBack)
      }
      const isUpstream = (branch: typeof branches[number]) => branch.name === upstream || branch.aliases?.includes(upstream)
      const chooseBranch = (source: ComparisonSource) => {
        const active = show(() => list({ title: "Files changed · Compare with…", placeholder: "Filter branches", offValues: new Set(),
          initialSelected: Math.max(0, branches.findIndex(isUpstream)),
          options: branches.map((branch, value) => ({ value,
            title: branch.name + (isUpstream(branch) ? " (upstream)" : ""),
          })),
          onSelect: option => { if (current(active)) void compare(option.value, source) },
        }), headOid ? chooseMode : onBack)
      }
      const compare = async (index: number, source: ComparisonSource) => {
        const branch = branches[index]
        if (!branch) return
        const from = source.mode === "head" ? `HEAD ${source.oid.slice(0, 7)}` : "Workspace"
        const title = `${from} ↔ ${branch.name} ${branch.oid.slice(0, 7)}`
        const back = () => chooseBranch(source)
        const preview = (state: Pick<Parameters<typeof DiffPreview>[0], "result" | "error"> = {}) =>
          show(() => <DiffPreview api={api} title={title} close={close} back={back} fullscreen={fullscreen} {...state} />, back, true)
        const loading = preview()
        try {
          const result = await loadComparisonPreview(root, branch, () => current(loading), source)
          if (current(loading)) preview({ result })
        } catch (error) {
          if (current(loading)) preview({ error: error instanceof Error ? error.message : "Comparison failed." })
        }
      }
      if (headOid) chooseMode()
      else chooseBranch(modes[0].source)
    } catch (error) { if (current(token)) fail(error) }
  }
  const unregister = api.keymap.registerLayer({ commands: [{ name: "openarms.files-changed", title: "Files changed", namespace: "palette",
    slashName: "files-changed", desc: "Compare workspace files or the HEAD commit with a Git branch", run: () => void open() }], bindings: [] })
  api.lifecycle.onDispose(() => { disposed = true; ++view; unregister() })
  return { open }
}

function DiffPreview(props: { api: TuiPluginApi; title: string; close: () => void; back: () => void; fullscreen: boolean; error?: string;
  result?: { sections: PreviewSection[]; total: number } }) {
  const dimensions = useTerminalDimensions()
  const theme = () => props.api.theme.current
  const palette = () => githubDiffPalette[props.api.theme.mode()]
  const canvas = () => props.api.theme.mode() === "dark" ? "#0c0c0c" : theme().backgroundPanel
  const bar = () => props.api.theme.mode() === "dark" ? "#161616" : theme().backgroundElement
  const sections = createMemo(() => (props.result?.sections ?? []).map(section => ({
    ...section, syntax: colorDiffRows(section.file.file, section.rows),
  })))
  const unregister = props.api.keymap.registerLayer({ mode: "modal", bindings: [
    { key: "pageup", cmd: props.close, desc: "Close files changed" },
    { key: "alt+left", cmd: props.back, desc: "Change comparison branch" },
  ] })
  onCleanup(unregister)
  return <box width="100%" height={props.fullscreen ? "100%" : undefined} flexDirection="column" backgroundColor={canvas()}>
    <box flexDirection="row" justifyContent="space-between" paddingLeft={1} paddingRight={1} flexShrink={0}
      backgroundColor={bar()}>
      <text fg={theme().text} wrapMode="none">{props.title}{props.result ? ` · ${props.result.total} files` : ""}</text>
      <text fg={theme().textMuted} wrapMode="none">PgUp / Esc to close</text>
    </box>
    <scrollbox focused flexGrow={props.fullscreen ? 1 : 0} flexShrink={1} minHeight={1}
      viewportOptions={{ backgroundColor: canvas() }} contentOptions={{ backgroundColor: canvas(), paddingLeft: 1, paddingRight: 1 }}
      height={props.fullscreen ? undefined : Math.max(1, Math.floor(dimensions().height * 0.6))}>
      <Show when={props.result} fallback={<text fg={props.error ? theme().error : theme().textMuted}>{props.error ?? "Reading file changes…"}</text>}>
        {result => <>
          <Show when={!result().total}><text fg={theme().textMuted}>No changes against this branch.</text></Show>
          <For each={sections()}>{section => <box border borderStyle="single" borderColor={palette().border} backgroundColor={palette().surface} marginTop={1} flexShrink={0}>
            <box paddingLeft={1} paddingRight={1} backgroundColor={palette().header}>
              <text wrapMode="char" fg={palette().text}>
                <span style={{ fg: section.file.status === "A" ? palette().add : section.file.status === "D" ? palette().remove : palette().modified }}>
                  {section.file.status}
                </span>{"  " + printable(section.file.file).replace(/[\n\t]/g, " ")}
              </text>
            </box>
            <For each={section.rows}>{row => <box paddingLeft={1} paddingRight={1} backgroundColor={row.kind === "add" ? palette().addBg
              : row.kind === "remove" ? palette().removeBg : row.kind === "hunk" ? palette().hunk : undefined}>
              <text wrapMode="char" fg={row.kind === "hunk" || row.kind === "note" ? palette().muted : palette().text}>
                {row.kind === "hunk" || row.kind === "note" ? printable(row.text) : <>
                  <span style={{ fg: row.kind === "add" ? palette().add : row.kind === "remove" ? palette().remove : palette().muted }}>{row.text[0]}</span>
                  <For each={section.syntax.get(row) ?? [{ text: printable(row.text.slice(1)), scope: undefined }]}>{token =>
                    <span style={{ fg: syntaxColor(token.scope, palette()) }}>{token.text}</span>
                  }</For>
                </>}
              </text>
            </box>}</For>
          </box>}</For>
          <Show when={result().sections.length < result().total}>
            <text fg={theme().warning}>Showing {result().sections.length} of {result().total} files.</text>
          </Show>
        </>}
      </Show>
    </scrollbox>
    <box flexDirection="row" justifyContent="space-between" paddingLeft={1} paddingRight={1} flexShrink={0}
      backgroundColor={bar()}>
      <text fg={theme().textMuted} onMouseUp={props.back}>Back · Alt+←</text>
      <text fg={theme().textMuted} onMouseUp={props.close}>Done</text>
    </box>
  </box>
}
