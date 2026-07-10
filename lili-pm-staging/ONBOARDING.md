# Onboarding a new engineer to LiLi PM

This is the **complete** onboarding flow for a new engineer joining LiLi.
The whole thing takes about **3 minutes** end-to-end.

Two people are involved:
- **Admin** (you, or another LEAD on Phase-1a) — runs one CLI command to enroll the engineer.
- **Engineer** (the new hire) — installs a Claude Code plugin and drops in a config file.

---

## TL;DR

```bash
# ── Admin runs this once ─────────────────────────────────────────────
EMAIL=alice@lilisolutions.ai node infra/scripts/enroll-engineer.mjs
# → prints a `principal.json` snippet — DM it to Alice on Slack.

# ── Alice runs this once ─────────────────────────────────────────────
gcloud auth login                          # one-time per machine
# In Claude Code:
/plugin marketplace add lilisolutionsai/lili-pm-claude-plugin
/plugin install lili-pm-staging@lili
# Then paste the snippet you got into ~/.claude/plugins/lili-pm/principal.json
# Then in Claude Code:
/reload-plugins
```

That's it. Alice can now ask Claude Code things like *"submit my morning pulse"*
or *"what's on my plate today?"* and the action attributes to her in every audit line.

---

## What Alice is getting

After install, Alice has 4 new capabilities inside Claude Code:

| Capability | How she uses it |
|---|---|
| **31 MCP tools** wired to the LiLi PM backend | Just asks Claude in plain English — *"create a task for me"*, *"advance Phase-1a to handoff"*, etc. |
| **4 named skills** for daily rituals | `/lili-pm-staging:morning-pulse`, `/lili-pm-staging:evening-checkout`, `/lili-pm-staging:check-inbox`, `/lili-pm-staging:weekly-plan` |
| **Background notifications** | A monitor running in the plugin polls her inbox every 30 seconds. Missed-check-in reminders, blocker escalations, change-request decisions, and @-mentions surface inline in her Claude Code session — no Slack, no email. |
| **Per-engineer attribution** | Every action she takes records *her* `agent_id` in the audit line. Lakshita can pull *Alice's* pulses with one query. |

---

## Prerequisites

Alice needs:

1. **A `@lilisolutions.ai` Google account.** Onboarding only works for the company domain.
2. **`gcloud` CLI installed.**
   - **macOS:** `brew install --cask google-cloud-sdk`
   - **Linux:** [Google Cloud SDK install docs](https://cloud.google.com/sdk/docs/install#linux)
   - **Windows:** [Google Cloud SDK install docs](https://cloud.google.com/sdk/docs/install#windows). After install, open a *new* PowerShell or cmd window so `%PATH%` is refreshed; verify with `where gcloud.cmd`.
3. **Node.js ≥ 20 on `$PATH`.** Claude Code launches the plugin as a Node child process, so `node --version` must work in a fresh shell. Most Claude Code installs already include this, but check.
4. **Claude Code installed.** [download here](https://claude.com/code).
5. **Membership in `lili-pm-eng@lilisolutions.ai` Google Group.** This unlocks
   her ability to mint per-skill service-account tokens. The admin grants this
   in step 1.

She does **not** need:
- A Postgres install (the plugin talks to Cloud Run staging directly)
- A clone of the lili-pm-app repo (the plugin is fully self-contained)
- `npm install` of anything (the plugin's MCP server is zero-dependency Node built-ins)

The plugin works on **macOS, Linux, and Windows**. The only OS-specific bit is
where the principal file lives (`~` on POSIX, `%USERPROFILE%` on Windows) —
see Step 3 below.

---

## Step 1 — Admin: enroll the engineer

**Run-time: ~5 seconds. You only do this once per engineer.**

In a terminal on your machine (the admin's), with your `gcloud auth login` active:

```bash
# 1a. Add Alice to the lili-pm-eng@ Google Group (one-time per engineer):
gcloud identity groups memberships add \
  --group-email=lili-pm-eng@lilisolutions.ai \
  --member-email=alice@lilisolutions.ai

# 1b. Provision Alice's agent row + project grant:
cd ~/Downloads/lili-pm-app
EMAIL=alice@lilisolutions.ai node infra/scripts/enroll-engineer.mjs
```

The enroll script makes two real calls to lili-pm-app on Cloud Run:
- `pm-agents.create_agent` → creates Alice's `agents` row in the database
- `pm-agents.assign_project_role` → grants her `LEAD` on the Phase-1a demo project

It prints a snippet that looks like this:

```
═══════════════════════════════════════════════════════════════════════════════
Enrolled: alice@lilisolutions.ai  →  agent_id=1ee80418-31a6-43ec-8be2-a1c446cd7094  (LEAD on Phase-1a)
═══════════════════════════════════════════════════════════════════════════════

# Send Alice this principal.json snippet:
{"email":"alice@lilisolutions.ai","tenant_id":"11111111-1111-1111-1111-111111111111","agent_id":"1ee80418-31a6-43ec-8be2-a1c446cd7094","role":"LEAD"}
```

**Copy the JSON line and DM it to Alice on Slack.** That's the only thing she needs from you.

### Variations

- **Grant a different role:** `ROLE=COLLABORATOR EMAIL=alice@…` (also accepts `CONTRIBUTOR`, `ADVISOR`, `CUSTOMER`).
- **Re-run is safe:** the script is idempotent. Re-running for an already-enrolled engineer is a no-op.

---

## Step 2 — Engineer: install the plugin

**Run-time: ~1 minute. Alice does this once per machine.**

```bash
gcloud auth login                          # opens browser; sign in as alice@lilisolutions.ai
```

Then open Claude Code and run these two slash commands:

```text
/plugin marketplace add lilisolutionsai/lili-pm-claude-plugin
/plugin install lili-pm-staging@lili
```

The first command tells Claude Code about LiLi's plugin catalog. The second
installs `lili-pm-staging` from that catalog. Claude Code clones the plugin into a local
cache and loads its components.

---

## Step 3 — Engineer: drop in the principal file

**Run-time: ~30 seconds.**

The plugin needs Alice's identity. Take the snippet the admin DM'd you and
paste it into a file at this exact path:

**macOS / Linux:**
```bash
mkdir -p ~/.claude/plugins/lili-pm
nano ~/.claude/plugins/lili-pm/principal.json
```

**Windows (PowerShell — recommended):**
```powershell
$dir = "$env:USERPROFILE\.claude\plugins\lili-pm"
New-Item -ItemType Directory -Force -Path $dir | Out-Null
notepad "$dir\principal.json"
```

**Windows (cmd.exe):**
```cmd
mkdir "%USERPROFILE%\.claude\plugins\lili-pm" 2>nul
notepad "%USERPROFILE%\.claude\plugins\lili-pm\principal.json"
```

Paste the JSON snippet, save, and exit. The file's contents should look exactly
like the admin sent you:

```json
{"email":"alice@lilisolutions.ai","tenant_id":"11111111-1111-1111-1111-111111111111","agent_id":"1ee80418-31a6-43ec-8be2-a1c446cd7094","role":"LEAD"}
```

Then in Claude Code:

```text
/reload-plugins
```

The plugin re-reads the principal file. The background monitor starts polling
the notifications inbox. You're done.

---

## Step 4 — Verify it works

In Claude Code, try one of these:

> *"What's on my plate today?"* → the agent calls `pm-task-reader__list_tasks_due_today` and shows you a task list.

> *"Submit my morning pulse: priorities are finish onboarding, read PRD, pair with Marcelo. One thing: ship my first pulse. Energy 9."* → invokes `/lili-pm-staging:morning-pulse` automatically.

> *"What's in my inbox?"* → `/lili-pm-staging:check-inbox` lists unread notifications.

If any of those work, you're onboarded.

---

## What Alice can do now

### Daily rituals

| Slash command | What it does |
|---|---|
| `/lili-pm-staging:morning-pulse` | Submit the morning half of today's pulse — priorities (1–5), oneThing, energy (1–10), optional notes. |
| `/lili-pm-staging:evening-checkout` | Submit the evening half — completed task ids, blockers, commitments, optional reflection. |
| `/lili-pm-staging:check-inbox` | List unread lili-pm notifications, group them by category, mark-as-read on consent. |
| `/lili-pm-staging:weekly-plan` | Submit weekly plan (new policy — happens **Friday** for the following week, not Monday). |

### Conversational ops (no slash command needed)

Just ask Claude. The 31 wired tools cover:

- **Tasks** — list, create, transition status, attach blockers, assign to others, count
- **Pulses** — submit/read your own, read peers in tenant, read project-team rollup, skip with reason
- **Projects** — list, get full state, advance through the 6-stage gate FSM, record GAR health snapshots
- **OKRs** — list objectives, get + KRs, update KR confidence (the daily ritual)
- **Blockers** — capture, list, resolve, route to owner
- **Notifications** — list inbox, mark-as-read by id[]
- **Inbox capture** — drop a one-line "thing I want to come back to" idea

### Notifications (passive, no command needed)

The plugin runs `poll-inbox.mjs` in the background while Claude Code is open.
Every ~30 seconds it calls `pm-notifications.list_inbox?unreadOnly=true`. When
a new notification lands, it surfaces inline in Alice's session — she sees
something like:

```json
{"type":"lili-pm.notification","category":"pulse_reminder","title":"Submit your morning pulse","body":"You haven't checked in today. Run /lili-pm-staging:morning-pulse."}
```

…and Claude reads it as a session event. No Slack ping, no email — the
notification reaches her exactly where she's already working.

---

## Off-boarding

When Alice rotates off a project (or leaves the company), an admin can revoke
her access from inside Claude Code:

> *"Revoke Alice's LEAD grant on Phase-1a."* → calls `pm-agents.revoke_project_role`.

After this, Alice's principal is still valid for *reads* across the tenant, but
she can't write to that project anymore (RLS blocks her at the role-gated
INSERT policies).

For full account off-boarding, an admin would also remove her from
`lili-pm-eng@` and mark her agent row `status='retired'` — but that path
is part of the upcoming `pm-agents.offboard_agent` op (in flight as of 2026-06-02).

---

## Troubleshooting

### "lili-pm: principal not configured" in the monitor output

Alice hasn't created her principal file yet. Re-do Step 3.

The exact path is:
- macOS / Linux: `~/.claude/plugins/lili-pm/principal.json`
- Windows: `%USERPROFILE%\.claude\plugins\lili-pm\principal.json`

### Windows: tools fail with `'gcloud' is not recognized` or `ENOENT spawn gcloud`

The Google Cloud SDK installer didn't add itself to `%PATH%`. Open a *new*
PowerShell or cmd window (PATH isn't refreshed in existing sessions). If
still failing, add `C:\Program Files (x86)\Google\Cloud SDK\google-cloud-sdk\bin`
to your PATH manually. Verify with `where gcloud.cmd`.

### Windows: principal.json edits don't take effect

PowerShell can save files as UTF-16 by default, which the plugin can't parse.
Make sure you use `Set-Content -Encoding utf8` (as shown in Step 3), or open
the file in Notepad and re-save as UTF-8.

### "Reauthentication failed" or 401 from the plugin

Alice's `gcloud` session has expired. Run `gcloud auth login` again.

### "permission denied" or 403 from a tool call

Alice isn't in the `lili-pm-eng@lilisolutions.ai` Google Group, so she can't
mint service-account tokens. Admin re-runs the `gcloud identity groups
memberships add` command from Step 1.

### "new row violates row-level security policy for table agents"

The `principal.json` was edited and Alice's `agent_id` no longer matches a row
in the database. Easiest fix: admin re-runs `EMAIL=alice@… node enroll-engineer.mjs`
and sends Alice the fresh snippet. (The script is idempotent — re-running for
an existing engineer just confirms the grant.)

### `/plugin install` says "marketplace not found"

The repo URL changed or the network blocked it. Try `/plugin marketplace update lili` and re-run install.

### `/lili-pm-staging:morning-pulse` doesn't appear in `/help`

The plugin loaded but Claude Code hasn't picked up the skills. Run
`/reload-plugins` once, then try again.

### Background monitor not firing notifications

Two possibilities:
1. The principal file is missing or invalid → check Step 3.
2. There are no unread notifications to fire (most common). Test by asking an
   admin to seed one: *"Marcelo, dispatch a test notification to me."*

---

## How the auth model works (one paragraph)

When Alice asks Claude to *"submit my morning pulse"*, three things happen
behind the scenes:

1. **Plugin mints an SA token.** The plugin's MCP server runs
   `gcloud auth print-identity-token --impersonate-service-account=pm-pulse@lili-pm-staging`.
   This works because Alice is in `lili-pm-eng@`, which holds
   `roles/iam.serviceAccountTokenCreator` on every `pm-<skill>@` SA.

2. **Cloud Run verifies the token.** The Cloud Run service checks the token's
   signature, that the audience matches the service URL, and that the SA has
   `roles/run.invoker` on this service. If any of those fail, the call is
   rejected at ingress — the application never sees it.

3. **The server reads Alice's dev principal from the header.** The plugin
   passes `X-LiLiPM-Dev-Principal: {"email":"alice@…","agent_id":"1ee804…",…}`.
   The server uses this as the authenticated identity for the call. The row
   written into `pulses` lands with `agent_id = 1ee804…`. The audit line
   records the same. When Marcelo pulls `pm-pulse.get_pulses_for_user(agentId=…)`
   tomorrow, he sees Alice's pulse with her id on it.

The trust boundary: anyone in `lili-pm-eng@` *could* fake the dev principal to
attribute actions to a different engineer in the same group. This is fine for
the staging demo (everyone in the group is internally trusted). Production
will replace the dev-principal header with a real OIDC token from Google
Identity Platform — that's tracked as a separate work item.

---

## What changed recently

- **2026-06-02** — Plugin-based install replaces the previous `claude mcp add` +
  git-clone flow. Onboarding collapsed from 5 steps to 3.
- **2026-06-01** — `enroll-engineer.mjs` rewritten to call the running service
  through `pm-agents.create_agent` + `pm-agents.assign_project_role`. No more
  manual SQL.
- **2026-05-29** — Per-engineer attribution via `X-LiLiPM-Dev-Principal`.
  `lili-pm-eng@` group locked down via Terraform.

---

## Quick reference card

```
ADMIN ➜  EMAIL=alice@lilisolutions.ai node infra/scripts/enroll-engineer.mjs
         (send Alice the principal.json snippet on Slack)

ENGINEER ➜  gcloud auth login
         ➜  /plugin marketplace add lilisolutionsai/lili-pm-claude-plugin
         ➜  /plugin install lili-pm-staging@lili
         ➜  paste principal.json → ~/.claude/plugins/lili-pm/principal.json
         ➜  /reload-plugins
         ➜  "Submit my morning pulse: ..."

OFF-BOARDING ➜  "Revoke Alice's LEAD grant on Phase-1a"
              → pm-agents.revoke_project_role
```

If anything in this doc is wrong, ping Lakshita on Slack.
