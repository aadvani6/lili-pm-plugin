#!/usr/bin/env node
/**
 * lili-pm plugin — background notifications monitor.
 *
 * Polls pm-notifications.list_inbox?unreadOnly=true every POLL_INTERVAL_MS and
 * prints each new notification as a single line to stdout. Claude Code's monitor
 * infrastructure delivers every stdout line to the model as a notification, so
 * fresh items surface inline in the engineer's session without an out-of-band
 * channel (no Slack / no email).
 *
 * Auth: same per-engineer dev principal stored in ~/.claude/plugins/lili-pm/principal.json
 * (gitignored). If the file is missing the monitor prints a one-time setup hint
 * and exits 0 so Claude Code doesn't keep restarting it.
 */
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { platform } from "node:os";
import { loadPrincipal as resolvePrincipalIdentity, setupMessage } from "./principal.mjs";

const execFileP = promisify(execFile);

const REMOTE_URL = process.env.LILIPM_REMOTE_URL ?? "https://lili-pm-app-51611244970.us-central1.run.app";
const REMOTE_PROJECT = process.env.LILIPM_PROJECT ?? "lili-pm-staging";
const POLL_INTERVAL_MS = Number(process.env.LILIPM_POLL_INTERVAL_MS ?? 30_000);
const TENANT = process.env.LILIPM_TENANT ?? "11111111-1111-1111-1111-111111111111";

// On Windows the Google Cloud SDK installs `gcloud.cmd` (a batch wrapper).
// Node's `execFile` cannot run `.cmd` files directly — must go via the shell.
const IS_WINDOWS = platform() === "win32";
const GCLOUD = IS_WINDOWS ? "gcloud.cmd" : "gcloud";
const GCLOUD_OPTS = IS_WINDOWS ? { shell: true, windowsHide: true } : {};

let tokenCache = null;
async function mintToken() {
  if (tokenCache && tokenCache.expiresAt > Date.now() + 5 * 60 * 1000) return tokenCache.token;
  const { stdout } = await execFileP(GCLOUD, [
    "auth", "print-identity-token",
    `--impersonate-service-account=pm-notifications@${REMOTE_PROJECT}.iam.gserviceaccount.com`,
    `--audiences=${REMOTE_URL}`, "--include-email",
  ], GCLOUD_OPTS);
  const token = stdout.trim();
  tokenCache = { token, expiresAt: Date.now() + 55 * 60 * 1000 };
  return token;
}

async function listUnread(principal) {
  const token = await mintToken();
  const url = `${REMOTE_URL}/trpc/pm-notifications.list_inbox?input=${encodeURIComponent(JSON.stringify({ unreadOnly: true }))}`;
  const res = await fetch(url, {
    headers: {
      Authorization: `Bearer ${token}`,
      "X-LiLiPM-Dev-Principal": JSON.stringify(principal),
    },
  });
  const json = await res.json();
  if (json.error) throw new Error(json.error.message);
  return json.result?.data ?? [];
}

const res = await resolvePrincipalIdentity({ tenant: TENANT });
if (!res.ok) {
  console.log(JSON.stringify({ type: "lili-pm.setup_required", message: setupMessage(res) }));
  process.exit(0);
}
const principal = res.principal;

const seen = new Set();
console.log(JSON.stringify({ type: "lili-pm.monitor_started", agent: principal.email, polling_ms: POLL_INTERVAL_MS }));

while (true) {
  try {
    const inbox = await listUnread(principal);
    for (const n of inbox) {
      if (seen.has(n.id)) continue;
      seen.add(n.id);
      // One line per notification — Claude Code delivers each as a session notification.
      console.log(JSON.stringify({
        type: "lili-pm.notification",
        id: n.id,
        category: n.category,
        title: n.title,
        body: n.body,
        context: n.context,
        createdAt: n.createdAt,
      }));
    }
  } catch (err) {
    // Print errors but don't exit — transient network / token refresh failures are common.
    console.error(`lili-pm monitor error: ${err.message}`);
  }
  await new Promise((r) => setTimeout(r, POLL_INTERVAL_MS));
}
