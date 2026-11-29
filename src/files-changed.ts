import { execFile } from "node:child_process"
import { lstat } from "node:fs/promises"
import path from "node:path"
import { promisify } from "node:util"

const run = promisify(execFile)
const diffFlags = ["--no-ext-diff", "--no-textconv", "--no-color", "--no-renames"]
const previewFlags = [...diffFlags, "--unified=3", "--inter-hunk-context=0"]
const maxDiff = 256 * 1024
const oidPattern = /^(?:[a-f0-9]{40}|[a-f0-9]{64})$/
export type Branch = { name: string; oid: string }
export type ChangedFile = { status: string; file: string; untracked?: boolean }

async function git(cwd: string, args: string[], options: { different?: boolean; limit?: number } = {}) {
  try {
    return (await run("git", ["--no-pager", "--literal-pathspecs", "-c", "core.fsmonitor=false", ...args], {
      cwd, timeout: 10_000, maxBuffer: options.limit ?? 4 * 1024 * 1024,
      env: { ...process.env, GIT_OPTIONAL_LOCKS: "0", GIT_TERMINAL_PROMPT: "0", GIT_NO_LAZY_FETCH: "1" },
    })).stdout
  } catch (error) {
    const failure = error as { code?: number | string; stdout?: string }
    if (options.different && failure.code === 1) return failure.stdout ?? ""
    if (failure.code === "ERR_CHILD_PROCESS_STDIO_MAXBUFFER") throw Error("Git output exceeds the preview limit.")
    throw Error("Git could not read this comparison. Check the repository and selected branch.")
  }
}

export async function openComparison(directory: string) {
  if (!path.isAbsolute(directory)) throw Error("Open a local Git worktree first.")
  const root = (await git(directory, ["rev-parse", "--show-toplevel"])).replace(/\r?\n$/, "")
  if ((await git(root, ["rev-parse", "--is-inside-work-tree"])).trim() !== "true") throw Error("Open a Git worktree first.")
  const rows = await git(root, ["for-each-ref", "--format=%(objectname)%09%(refname)%09%(symref)", "refs/heads", "refs/remotes"])
  const branches = rows.split("\n").flatMap(row => {
    const [oid, ref, symbolic] = row.split("\t")
    return ref && !symbolic && oidPattern.test(oid) ? [{ name: ref.replace(/^refs\/(heads|remotes)\//, ""), oid }] : []
  })
  const upstream = await git(root, ["rev-parse", "--symbolic-full-name", "@{upstream}"]).catch(() => "")
  return { root, branches, upstream: upstream.trim().replace(/^refs\/(heads|remotes)\//, "") }
}

export async function listChanges(root: string, branch: Branch): Promise<ChangedFile[]> {
  if (!oidPattern.test(branch.oid)) throw Error("Invalid comparison target.")
  const [tracked, others] = await Promise.all([
    git(root, ["diff", ...diffFlags, "--name-status", "-z", branch.oid, "--"]),
    git(root, ["ls-files", "--others", "--exclude-standard", "-z"]),
  ])
  const fields = tracked.split("\0").slice(0, -1)
  const files = new Map<string, ChangedFile>()
  for (let i = 0; i + 1 < fields.length; i += 2) {
    files.set(fields[i + 1], { status: fields[i], file: fields[i + 1] })
  }
  for (const file of others.split("\0").filter(Boolean)) {
    const previous = files.get(file)
    files.set(file, { status: previous?.status === "D" ? "M" : "A", file, untracked: true })
  }
  return [...files.values()].sort((a, b) => a.file.localeCompare(b.file))
}

export async function previewChange(root: string, branch: Branch, change: ChangedFile) {
  if (!oidPattern.test(branch.oid)) throw Error("Invalid comparison target.")
  const file = path.resolve(root, change.file)
  const relative = path.relative(root, file)
  if (!relative || relative === ".." || relative.startsWith(`..${path.sep}`) || path.isAbsolute(relative)) throw Error("Invalid file path.")
  if (!change.untracked) return git(root, ["diff", ...previewFlags, branch.oid, "--", change.file], { limit: maxDiff })
  // Git reports this corner case as a tracked deletion plus an untracked addition.
  const addition = async () => {
    const info = await lstat(file)
    if (!info.isFile() && !info.isSymbolicLink()) return "File is not a regular file or symbolic link."
    return git(root, ["diff", ...previewFlags, "--no-index", "--", "/dev/null", change.file], { different: true, limit: maxDiff })
  }
  if (change.status === "M") {
    const before = await git(root, ["diff", ...previewFlags, branch.oid, "--", change.file], { limit: maxDiff })
    return before + await addition()
  }
  return addition()
}

export type PreviewRow = { kind: "hunk" | "add" | "remove" | "context" | "note"; text: string }
export type PreviewSection = { file: ChangedFile; rows: PreviewRow[] }

export function diffRows(diff: string): PreviewRow[] {
  const rows: PreviewRow[] = []
  let inHunk = false
  for (const line of diff.split("\n")) {
    if (line.startsWith("diff --git ")) inHunk = false
    else if (line.startsWith("@@ ")) { inHunk = true; rows.push({ kind: "hunk", text: line }) }
    else if (inHunk && line.startsWith("+")) rows.push({ kind: "add", text: line })
    else if (inHunk && line.startsWith("-")) rows.push({ kind: "remove", text: line })
    else if (inHunk && line.startsWith(" ")) rows.push({ kind: "context", text: line })
    else if (line.startsWith("Binary files ")) rows.push({ kind: "note", text: "Binary file: no line diff." })
    else if (line.startsWith("\\ No newline") || /^(old mode|new mode) /.test(line)) rows.push({ kind: "note", text: line })
  }
  return rows
}

export async function loadComparisonPreview(root: string, branch: Branch, active = () => true) {
  const files = await listChanges(root, branch)
  const sections: PreviewSection[] = []
  const deadline = Date.now() + 12_000
  let remaining = 1800
  for (const file of files.slice(0, 100)) {
    if (!active() || Date.now() >= deadline) break
    let rows: PreviewRow[] = []
    if (remaining > 0) {
      try { rows = diffRows(await previewChange(root, branch, file)) }
      catch (error) { rows = [{ kind: "note", text: error instanceof Error ? error.message : "Diff unavailable." }] }
    }
    const limit = Math.min(remaining, 180)
    const visible = rows.slice(0, limit)
    remaining -= visible.length
    if (rows.length > limit || limit === 0) visible.push({ kind: "note", text: "More lines omitted by the preview limit." })
    else if (!visible.length) visible.push({ kind: "note", text: "No textual changes to display." })
    sections.push({ file, rows: visible })
  }
  return { sections, total: files.length }
}

export function printable(text: string) {
  return text.replace(/[\x00-\x08\x0b-\x1f\x7f-\x9f]/g, "�")
}
