#!/usr/bin/env node
/**
 * lili-pm plugin — PreToolUse gate.
 *
 * Purpose: the `mcp__lili-pm__*` tools talk to a live multi-tenant PM service and
 * every call is audit-logged against the caller. They must NOT fire from an
 * ordinary coding conversation where the model has no PM operating context. This
 * hook enforces "PM tools are reachable only after a lili-pm skill is invoked" —
 * i.e. the user ran `/lili-pm` (or a ritual skill) so `SKILL.md` grounded the
 * session first.
 *
 * Mechanism: Claude Code runs this before any tool matching `mcp__lili-pm__.*`
 * (see hooks.json). We read the session transcript and DENY the call unless a
 * lili-pm skill was invoked earlier in this session; otherwise we stay silent and
 * let the normal permission flow proceed.
 *
 * Zero runtime deps (Node built-ins only): plugin dirs are copied to a cache
 * without `npm install`, matching the convention in bin/mcp-server.mjs.
 *
 * Contract (Claude Code hooks):
 *   - stdin  : JSON { transcript_path, tool_name, session_id, ... }
 *   - allow  : exit 0 with no stdout (defers to normal permission flow)
 *   - deny   : exit 0 with a PreToolUse permissionDecision:"deny" payload on stdout
 *   - errors : fail OPEN (allow) so a transcript-schema change can never brick the
 *              plugin by denying even legitimate /lili-pm sessions.
 */
import { readFileSync } from "node:fs";
import { stdin } from "node:process";

// Skills shipped by this plugin. Any of them grounds the session enough to unlock
// the PM tools — the umbrella `lili-pm` context skill plus the ritual/setup skills
// that legitimately call PM tools on their own.
const LILI_SKILLS = new Set([
  "lili-pm",
  "morning-pulse",
  "evening-checkout",
  "check-inbox",
  "weekly-plan",
  "business-setup",
]);

// A skill id may arrive bare ("morning-pulse") or plugin-qualified
// ("lili-pm:morning-pulse", or the umbrella "lili-pm:lili-pm"). Accept either.
function isLiliSkillId(id) {
  if (!id) return false;
  const s = String(id).trim();
  if (LILI_SKILLS.has(s)) return true;
  const afterColon = s.slice(s.lastIndexOf(":") + 1);
  return LILI_SKILLS.has(afterColon);
}

// Is this tool name one of ours? MCP tool names are `mcp__<server>__<base>`.
// We own it if the server is `lili-pm` (Claude Code plugin install) OR the base
// name starts with `pm_`/`pm-` (the PM tool catalog — how the tools surface when
// the service is wired as a UUID-named connector, e.g. mcp__<uuid>__pm_agents_whoami).
// This lets the broad tool-name matcher stay safe: anything that isn't a lili-pm
// PM tool is ignored here and deferred to the normal permission flow.
function isLiliPmToolName(name) {
  const m = /^mcp__(.+?)__(.+)$/.exec(String(name || ""));
  if (!m) return false;
  const [, server, base] = m;
  return server.startsWith("lili-pm") || /^pm[-_]/.test(base);
}

// Recursively walk a parsed transcript entry looking for a Skill tool_use that
// targets one of our skills. Robust to transcript-shape variance (assistant
// content arrays, nested wrappers) because it doesn't assume a fixed path.
function entryInvokesLiliSkill(node) {
  if (!node || typeof node !== "object") return false;
  if (Array.isArray(node)) return node.some(entryInvokesLiliSkill);
  if (node.type === "tool_use" && node.name === "Skill") {
    const input = node.input || {};
    if (isLiliSkillId(input.skill) || isLiliSkillId(input.command) || isLiliSkillId(input.name)) {
      return true;
    }
  }
  for (const key of Object.keys(node)) {
    if (entryInvokesLiliSkill(node[key])) return true;
  }
  return false;
}

// Fallback for slash-command invocations that Claude Code records as a
// <command-name> marker rather than a Skill tool_use.
const COMMAND_MARKER =
  /<command-name>[^<]*\b(?:lili-pm|morning-pulse|evening-checkout|check-inbox|weekly-plan|business-setup)\b/;

function transcriptHasLiliSkill(transcriptPath) {
  const raw = readFileSync(transcriptPath, "utf8");
  for (const line of raw.split("\n")) {
    const trimmed = line.trim();
    if (!trimmed) continue;
    if (COMMAND_MARKER.test(trimmed)) return true;
    let parsed;
    try {
      parsed = JSON.parse(trimmed);
    } catch {
      continue; // not a JSON line — skip
    }
    if (entryInvokesLiliSkill(parsed)) return true;
  }
  return false;
}

function readStdin() {
  return new Promise((resolve) => {
    let buf = "";
    stdin.setEncoding("utf8");
    stdin.on("data", (chunk) => (buf += chunk));
    stdin.on("end", () => resolve(buf));
    stdin.on("error", () => resolve(buf));
  });
}

function deny(reason) {
  process.stdout.write(
    JSON.stringify({
      hookSpecificOutput: {
        hookEventName: "PreToolUse",
        permissionDecision: "deny",
        permissionDecisionReason: reason,
      },
    }),
  );
}

async function main() {
  let payload;
  try {
    payload = JSON.parse((await readStdin()) || "{}");
  } catch {
    return; // can't parse hook input → fail open
  }

  // Only gate genuine lili-pm PM tools. The tool-name matcher in hooks.json is
  // deliberately broad (server id is not stable — it can be a UUID connector), so
  // re-check here and defer anything that isn't ours to the normal permission flow.
  if (!isLiliPmToolName(payload.tool_name)) return;

  const transcriptPath = payload.transcript_path;
  if (!transcriptPath) return; // nothing to check against → fail open

  let unlocked = false;
  try {
    unlocked = transcriptHasLiliSkill(transcriptPath);
  } catch {
    return; // transcript unreadable / schema drift → fail open
  }

  if (unlocked) return; // a lili-pm skill was invoked this session → allow

  const tool = payload.tool_name || "This lili-pm tool";
  deny(
    `${tool} is gated: lili-pm tools may only be used inside a lili-pm session. ` +
      `Run /lili-pm first (or a ritual skill like /lili-pm:morning-pulse) to load PM ` +
      `operating context, then retry. This guard keeps audit-logged PM calls from ` +
      `firing in an ordinary coding conversation.`,
  );
}

main();
