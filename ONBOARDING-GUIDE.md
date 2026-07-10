# LiLi PM — onboarding walkthrough

Get from nothing → connected → running your business in LiLi PM, inside Claude Code.

> **Two audiences, one guide.** *Owners / non-developers* want browser login and a
> guided business setup. *Engineers* want the full skill + tool set. The paths
> differ at **Step 1 (Connect)**; everything after is the same.

> **Status:** the gcloud-free login now runs on the **production** server
> (`lili-pm-mcp-server-398875279074…`, OAuth client + secrets in Secret Manager).
> URLs below are production. A staging server also exists for testing.

---

## What you need first (everyone)

- A Claude Code client (desktop app, IDE extension, or CLI).
- A **`@lilisolutions.ai` Google account.**
- An admin has **enrolled you** once (created your agent + granted a role). If you
  haven't been enrolled, ask an admin — see [Admin: enrolling people](#admin--enrolling-people).

---

## Concepts in 20 seconds

- **Tools** = the functions the agent calls (`whoami`, `list_tasks`, `create_task`…). Delivered by an **MCP server**.
- **Skills** = guided playbooks (`business-setup`, `morning-pulse`…). Delivered by the **plugin**.
- **Tenant** = one business (its data is fully isolated). You act in one tenant at a time.

---

## Step 1 — Connect

### Path A — gcloud-free login (recommended for owners / non-developers)

Browser sign-in, no command-line tools to install on an ongoing basis, no GCP setup.

1. Install the Claude Code CLI once (only needed to register the server):
   ```bash
   npm install -g @anthropic-ai/claude-code
   claude --version
   ```
2. Add the hosted LiLi PM server (paste the client secret when prompted):
   ```bash
   claude mcp add --transport http \
     --client-id <OAUTH_CLIENT_ID> --client-secret --callback-port 8080 \
     --scope user \
     lili-pm-cloud https://lili-pm-mcp-server-398875279074.us-central1.run.app/mcp
   ```
   (`--scope user` makes it available in every project, not just the current folder.)
3. Authenticate — start Claude Code and run:
   ```
   /mcp        → select lili-pm-cloud → Authenticate
   ```
   Your browser opens **Google's consent screen** → sign in with your
   `@lilisolutions.ai` account → approve → "you can close this tab."
4. Confirm: `/mcp` shows `lili-pm-cloud` **connected**.

> Path A gives you the **tools**. The guided **business-setup skill** currently
> ships with the plugin (Path B) — until that skill is added to the hosted server,
> owners can still do setup conversationally ("create a project called…", "add
> Ada as a contributor"), or use Path B.

### Path B — plugin (engineers; gives skills + rituals + tools)

1. Sign in to gcloud as your LiLi email (identity is derived from it — no file needed):
   ```bash
   gcloud auth login          # sign in as you@lilisolutions.ai
   ```
2. In Claude Code:
   ```
   /plugin marketplace add lilisolutionsai/lili-pm-claude-plugin
   /plugin install lili-pm-prod@lili
   /reload-plugins
   ```
3. Confirm: a skill list shows `/lili-pm-prod:business-setup`, `/lili-pm-prod:morning-pulse`, etc.

---

## Step 2 — Confirm who you are

Ask the agent: **"who am I?"** (runs `pm-agents.whoami`). You should see your name,
email, tenant, and roles. If it says you're not enrolled, go to
[Admin: enrolling people](#admin--enrolling-people).

---

## Step 3 — Set up your business

If you installed the plugin (Path B), run:
```
/lili-pm-prod:business-setup
```
…or just say **"set up my business."** It guides you, one decision at a time:

1. **Business systems** — your areas of operation (e.g. "Clinical Ops", "Engineering"). Each gets a named owner.
2. **Projects** — your initiatives (name, optional charter, category, sponsor/lead).
3. **People & roles** — add teammates (by email) and grant project roles (LEAD / COLLABORATOR / CONTRIBUTOR / ADVISOR / CUSTOMER).
4. **OKRs** *(optional)* — objectives + key results, if you have a quarterly cycle.

On Path A (no plugin yet), do the same conversationally — the agent has the
underlying tools (`register_system`, `create_project`, `create_agent`,
`assign_project_role`, `create_objective`/`create_kr`).

---

## Step 4 — Daily use

- **Morning:** "morning check-in" → `/lili-pm-prod:morning-pulse` — it loads your tasks, blockers, and last night's commitments, then captures today's plan.
- **Anytime:** "what's on my plate today?", "create a task…", "what's in my inbox?" (`/lili-pm-prod:check-inbox`).
- **End of week (Friday):** `/lili-pm-prod:weekly-plan` — plan next week.
- **Evening:** `/lili-pm-prod:evening-checkout` — log what got done.

---

## Offboarding (when someone leaves or rotates off)

Don't bulk-dump their work. The agent uses the two-step flow:
1. **Preview** — `pm-agents.plan_offboard` inspects their open tasks grouped by project and suggests a new owner per project.
2. **Commit** — `pm-agents.offboard_agent` retires them, revokes grants, and routes tasks per the plan; anything uncovered is reported, not silently orphaned.

Say: **"offboard <person>"** and review the plan before confirming.

---

## Admin — enrolling people

Each person needs an agent row + a role in the tenant before they can log in.

- **Script:** `EMAIL=newperson@lilisolutions.ai node infra/scripts/enroll-engineer.mjs` (prints a ready-to-send welcome). Idempotent on email — re-running returns the existing agent, no duplicates.
- **Admin panel:** add an engineer / create agent / grant role / off-board, all from the UI.

---

## Troubleshooting

| Symptom | Fix |
|---|---|
| `command not found: claude` | Install the CLI: `npm install -g @anthropic-ai/claude-code`, or add `~/.claude/local` to PATH. |
| Browser: `redirect_uri_mismatch` | Claude Code used a port other than 8080. Re-run with `--callback-port 8080`, or have the admin add that port to the OAuth client's redirect URIs. |
| `does not support dynamic client registration` | Harmless — we use a pre-registered client; that's why you pass `--client-id/--client-secret`. |
| "your dev principal isn't configured" (plugin) | Sign in to gcloud as your `@lilisolutions.ai` account (`gcloud auth login`); identity derives from it. |
| `whoami` says "not enrolled" / ambiguous | Not enrolled yet, or you're signed in as the wrong Google account. Ask an admin to enroll your exact email. |
| Tool error "invalid type" | Update the plugin (`/plugin update lili-pm-prod@lili`) — fixed in v0.3.1. |
| `ETIMEDOUT …:3307` | The staging database is paused. Ask cloud-ops to resume it. |

---

## What's still in flight (so you're not surprised)

- **Production is live** (browser-login path, OAuth client + secrets in Secret Manager). The multi-org identity decision is still open (see below).
- **Skills on the gcloud-free path:** the business-setup + ritual skills currently ship with the plugin (gcloud). Unifying them onto the hosted (browser-login) server so non-developers get **both** is the next step.
- **One person, multiple businesses** (e.g. working across two tenants): under design — see the cross-tenant / federated-identity proposal.
