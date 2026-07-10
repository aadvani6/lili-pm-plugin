# lili-pm-staging — Claude Code plugin

LiLi project management, inside Claude Code. Wires the 130+ tools of the
[lili-pm-app](https://github.com/lilisolutionsai/lili-pm-spec/tree/main/apps/lili-pm-app)
service (tasks, pulses, projects, OKRs, systems, blockers, change requests, …)
as namespaced MCP tools, ships a PM operating-context skill plus 4 high-leverage
ritual skills, and surfaces unread notifications inline via a background monitor.

## ⚠️ This is the STAGING plugin — for testing only

`lili-pm-staging` is identical to **`lili-pm-prod`** except it talks to the
**staging** backend (`lili-pm-mcp-server-51611244970…`, synthetic data). Production
(`lili-pm-prod`) is auto-enabled org-wide and is what you should run day-to-day.

**Switching model — one backend live at a time.** To test against staging:

1. `/plugin` → **enable `lili-pm-staging`** and **disable `lili-pm-prod`** for the session.
2. Do your testing. Staging tools surface as `mcp__lili-pm-staging__…` (prod tools
   are `mcp__lili-pm-prod__…`), so you can always see which backend a call will hit.
3. When done, **re-enable `lili-pm-prod`** and disable `lili-pm-staging`.

Don't run both at once — the two plugins expose the same `pm_*` tools and the same
skills, so having both enabled is ambiguous and risks acting on the wrong environment.

## Install

**Prerequisite:** your admin has enrolled you (see lili-pm-app's
`infra/scripts/enroll-engineer.mjs`) and sent you a JSON snippet that looks
like:
```json
{"email":"you@lilisolutions.ai","tenant_id":"…","agent_id":"…","role":"LEAD"}
```

**Step 1 — add the marketplace (one-time per machine):**
```
/plugin marketplace add lilisolutionsai/lili-pm-claude-plugin
```

**Step 2 — install lili-pm:**
```
/plugin install lili-pm-staging@lili
```

**Step 3 — identity (usually nothing to do):**
As of v0.3.0 the plugin derives your identity from your **active gcloud account**
(the email from `gcloud config get-value account`) — so if you signed in as your
`@lilisolutions.ai` address in Step 1, you're done. An admin still has to have
enrolled that email once (`enroll-engineer.mjs`).

Only create a `principal.json` if you need to **override** the gcloud account —
e.g. you sign in to gcloud with a different email, or you need an explicit
tenant/role for admin ops. It wins over the derived identity. Do not commit it.

**macOS / Linux:**
```bash
mkdir -p ~/.claude/plugins/lili-pm
cat > ~/.claude/plugins/lili-pm/principal.json <<'EOF'
{"email":"you@lilisolutions.ai","tenant_id":"…","agent_id":"…","role":"LEAD"}
EOF
```

**Windows (PowerShell):**
```powershell
$dir = "$env:USERPROFILE\.claude\plugins\lili-pm"
New-Item -ItemType Directory -Force -Path $dir | Out-Null
@'
{"email":"you@lilisolutions.ai","tenant_id":"…","agent_id":"…","role":"LEAD"}
'@ | Set-Content -Encoding utf8 "$dir\principal.json"
```

**Windows (cmd.exe):**
```cmd
mkdir "%USERPROFILE%\.claude\plugins\lili-pm" 2>nul
notepad "%USERPROFILE%\.claude\plugins\lili-pm\principal.json"
```
(Paste the JSON snippet, save, close Notepad.)

**Step 4 — ensure you're authenticated to GCP:**
```
gcloud auth login   # one-time per machine; same command on all OSes
```

You must be in the `lili-pm-eng@lilisolutions.ai` Google group (the group
holds `serviceAccountTokenCreator` on every per-skill SA). If not, ask the
admin to add you.

Then run `/reload-plugins` and try a skill: `/lili-pm-staging:morning-pulse`.

## Platform requirements

| Item | macOS / Linux | Windows |
|---|---|---|
| Node | ≥ 20 | ≥ 20 (the plugin runs as a Node child of Claude Code) |
| `gcloud` CLI | on `$PATH` as `gcloud` | on `%PATH%` as `gcloud.cmd` (default Google Cloud SDK installer) |
| Principal file | `~/.claude/plugins/lili-pm/principal.json` | `%USERPROFILE%\.claude\plugins\lili-pm\principal.json` |

The plugin auto-detects Windows and routes `gcloud.cmd` through the shell so
Node's `execFile` (which can't run `.cmd` files directly) doesn't fail.

## What you get

### MCP tools (130+)
Namespaced as `pm-<skill>.<op>` — visible after install in the MCP tools
list. Examples: `pm-task-reader.list_tasks_due_today`,
`pm-pulse.submit_morning_checkin`, `pm-projects.advance_gate`,
`pm-okr.update_kr_confidence`.

### Skills (6)
- `lili-pm` — **operating context**, auto-invoked at the start of a session so the
  agent is grounded in the PM domain (entities, identity-first rule, tool map)
  before any `pm-*` call, instead of treating the session as a coding task.
- `business-setup` — guided **owner onboarding**: register business systems,
  create projects, add people, assign roles (+ optional OKRs; + offboarding).
  Distinct from the engineer plugin-install flow.
- `/lili-pm-staging:morning-pulse` — daily morning check-in (priorities, oneThing, energy)
- `/lili-pm-staging:evening-checkout` — daily evening check-out (completed, blockers, commitments)
- `/lili-pm-staging:check-inbox` — review pending notifications
- `/lili-pm-staging:weekly-plan` — submit weekly plan (Friday-end-of-week policy)

### Background monitor
The plugin runs `bin/poll-inbox.mjs` in the background while Claude Code is
open. It polls `pm-notifications.list_inbox?unreadOnly=true` every 30s; new
items surface inline in your session (no Slack, no email).

## How auth works

| Layer | What it does |
|---|---|
| 1. SA-token ingress | Every HTTP call carries a Bearer ID token minted via `gcloud auth print-identity-token --impersonate-service-account=pm-<skill>@lili-pm-staging`. Cloud Run verifies the token + the SA's `roles/run.invoker` binding. Only members of `lili-pm-eng@` can mint these tokens. |
| 2. Per-engineer attribution | Your identity travels in the `X-LiLiPM-Dev-Principal` header so audit lines record the action against **your** agent row, not a shared default. By default it's derived from your gcloud account email (`{email, tenant_id}`) and the server resolves your `agent_id` by email within the tenant under RLS. A `principal.json` / `LILIPM_PRINCIPAL` overrides this when present. |

This is the same model lili-pm-app uses for the `claude mcp add` flow; the
plugin just packages it.

## Configuration

`.mcp.json` reads two env vars with sensible defaults:
- `LILIPM_REMOTE_URL` — the lili-pm-app Cloud Run URL (default: staging)
- `LILIPM_PROJECT` — the GCP project (default: `lili-pm-staging`)

Override either in your shell before launching Claude Code if you want to
point at a different deployment.

## Troubleshooting

**Monitor prints "setup_required" / tools say your principal isn't configured:** create `principal.json` (Step 3 above), then run `/reload-plugins`. The message tells you the exact path and command. If you're on Windows and it says the file "isn't valid JSON", you saved it as UTF-16 — re-save with `Set-Content -Encoding utf8`. Escape hatch: set the `LILIPM_PRINCIPAL` env var to the JSON (or a path to it) before launching Claude Code. The plugin also reads `~/.claude/plugins/data/lili-pm-lili/principal.json`, which survives an uninstall/reinstall.

**Tools fail with "Reauthentication failed":** run `gcloud auth login`.

**Tools fail with 403 / "permission denied":** you're not in `lili-pm-eng@`. Ask the admin.

**Tools fail with "new row violates row-level security policy":** your `agent_id` in `principal.json` doesn't match an `agents` row in the tenant. Re-run enroll.

**Windows: tools fail with `'gcloud' is not recognized` or `ENOENT spawn gcloud`:**
The Google Cloud SDK installer didn't add itself to `%PATH%`. Open a new PowerShell window after install (PATH isn't refreshed in existing sessions) or add `C:\Program Files (x86)\Google\Cloud SDK\google-cloud-sdk\bin` to your PATH manually. Verify with `where gcloud.cmd`.

**Windows: principal file not picked up:**
Confirm the path is `%USERPROFILE%\.claude\plugins\lili-pm\principal.json` (not `~/.claude/...` which is a Unix path). PowerShell can't expand `~` by default.

## Authors

LiLi Solutions engineering — engineering@lilisolutions.ai
