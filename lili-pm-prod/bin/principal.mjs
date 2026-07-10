/**
 * Shared dev-principal loader for the lili-pm plugin (MCP server + inbox poller).
 *
 * Why this exists: "whoami fails with a raw ENOENT" and "I created the file on
 * Windows but it still says not configured" were the two most common onboarding
 * failures. This module makes both impossible to misread:
 *   - clear, copy-pasteable setup message instead of a bare ENOENT;
 *   - decodes UTF-16 / BOM (PowerShell's Set-Content without -Encoding utf8
 *     writes UTF-16 LE, which JSON.parse can't read);
 *   - a reinstall-proof fallback location (Claude Code's managed data dir
 *     survives a cache wipe + reinstall);
 *   - a LILIPM_PRINCIPAL env override (inline JSON or a path) as an escape hatch.
 *
 * Zero dependencies — plugin dirs are copied to a cache without `npm install`.
 */
import { readFile } from "node:fs/promises";
import { homedir, platform } from "node:os";
import { join } from "node:path";
import { execFile } from "node:child_process";
import { promisify } from "node:util";

const execFileP = promisify(execFile);
const IS_WINDOWS = platform() === "win32";
const GCLOUD = IS_WINDOWS ? "gcloud.cmd" : "gcloud";
const GCLOUD_OPTS = IS_WINDOWS ? { shell: true, windowsHide: true } : {};

const BOM = /^﻿/;

// Documented, hand-created location (what onboarding tells engineers to use).
export const PRINCIPAL_PATH = join(homedir(), ".claude", "plugins", "lili-pm", "principal.json");

// Tried in order. The second is Claude Code's managed per-plugin data dir, which
// is NOT wiped by "delete cache + reinstall" — so identity survives a reinstall.
const CANDIDATE_PATHS = [
  PRINCIPAL_PATH,
  join(homedir(), ".claude", "plugins", "data", "lili-pm-lili", "principal.json"),
];

function decode(buf) {
  if (buf[0] === 0xff && buf[1] === 0xfe) return buf.toString("utf16le").replace(BOM, "");          // UTF-16 LE BOM
  if (buf[0] === 0xfe && buf[1] === 0xff) return buf.swap16().toString("utf16le").replace(BOM, ""); // UTF-16 BE BOM
  return buf.toString("utf8").replace(BOM, "");                                                     // UTF-8 (+ optional BOM)
}

/**
 * Returns { ok: true, principal, source } on success, or
 * { ok: false, reason: "missing" | "unparseable", path?, detail? } otherwise.
 * Never throws.
 */
export async function tryLoadPrincipal() {
  const env = process.env.LILIPM_PRINCIPAL?.trim();
  if (env) {
    try {
      if (env.startsWith("{")) return { ok: true, principal: JSON.parse(env), source: "$LILIPM_PRINCIPAL (inline)" };
      return { ok: true, principal: JSON.parse(decode(await readFile(env))), source: env };
    } catch (e) {
      return { ok: false, reason: "unparseable", path: "$LILIPM_PRINCIPAL", detail: e.message };
    }
  }
  let lastErr = null;
  for (const p of CANDIDATE_PATHS) {
    let buf;
    try {
      buf = await readFile(p);
    } catch (e) {
      if (e.code !== "ENOENT") lastErr = { reason: "unparseable", path: p, detail: e.message };
      continue; // not here — try the next candidate
    }
    try {
      return { ok: true, principal: JSON.parse(decode(buf)), source: p };
    } catch (e) {
      lastErr = { reason: "unparseable", path: p, detail: e.message };
    }
  }
  return lastErr ? { ok: false, ...lastErr } : { ok: false, reason: "missing", path: PRINCIPAL_PATH };
}

/** The active gcloud account email, or null if gcloud is unavailable/unset. */
export async function activeGcloudAccount() {
  try {
    const { stdout } = await execFileP(GCLOUD, ["config", "get-value", "account"], GCLOUD_OPTS);
    const email = stdout.trim();
    return email && email !== "(unset)" ? email : null;
  } catch {
    return null;
  }
}

/**
 * Identity with nothing to hand-configure: an explicit principal (file or
 * LILIPM_PRINCIPAL env) wins; otherwise derive { email, tenant_id } from the
 * engineer's active gcloud account. The server resolves agent_id from the email
 * within the tenant — so the engineer never writes a principal.json.
 *
 * Returns the same shape as tryLoadPrincipal(): { ok, principal, source } | { ok:false, ... }.
 */
export async function loadPrincipal({ tenant } = {}) {
  const res = await tryLoadPrincipal();
  if (res.ok) return res;
  // Only auto-derive when nothing is configured. A present-but-broken file
  // (reason "unparseable") should surface its error, not be silently bypassed.
  if (res.reason === "missing" && tenant) {
    const email = await activeGcloudAccount();
    if (email) return { ok: true, principal: { email, tenant_id: tenant }, source: `gcloud:${email}` };
  }
  return res;
}

/** A human-actionable message for a failed tryLoadPrincipal()/loadPrincipal() result. */
export function setupMessage(res) {
  if (res.reason === "unparseable") {
    return `lili-pm: found your principal at ${res.path} but it isn't valid JSON (${res.detail}). ` +
      `If you created it on Windows, re-save it as UTF-8 — PowerShell's default Set-Content / Notepad ` +
      `can write UTF-16, which breaks parsing: '<json>' | Set-Content -Encoding utf8 "${PRINCIPAL_PATH}".`;
  }
  return [
    `lili-pm: I can't identify you (whoami). The easiest fix is to sign in to gcloud —`,
    `the plugin derives your identity from your active account:  gcloud auth login`,
    `(then /reload-plugins). If you use a different account for LiLi, set one explicitly`,
    `by creating a principal at:`,
    `  ${PRINCIPAL_PATH}`,
    `with the JSON your admin sent (from enroll-engineer.mjs), e.g.:`,
    `  {"email":"you@lilisolutions.ai","tenant_id":"…","agent_id":"…","role":"LEAD"}`,
    ``,
    `Windows (PowerShell — must be utf8):`,
    `  $d="$env:USERPROFILE\\.claude\\plugins\\lili-pm"; New-Item -ItemType Directory -Force -Path $d | Out-Null`,
    `  '<json>' | Set-Content -Encoding utf8 "$d\\principal.json"`,
    `macOS / Linux:`,
    `  mkdir -p ~/.claude/plugins/lili-pm && printf '%s' '<json>' > ~/.claude/plugins/lili-pm/principal.json`,
    ``,
    `Then run /reload-plugins. (Escape hatch: set env LILIPM_PRINCIPAL to the JSON or a file path.)`,
  ].join("\n");
}
