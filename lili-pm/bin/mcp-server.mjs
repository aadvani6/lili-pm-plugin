#!/usr/bin/env node
/**
 * lili-pm plugin — MCP server (stdio, zero runtime dependencies).
 *
 * Speaks JSON-RPC 2.0 over stdin/stdout (the MCP stdio transport). Uses only
 * Node built-ins because plugin directories are copied to a cache without
 * running `npm install`, so the @modelcontextprotocol/sdk package wouldn't be
 * available at runtime.
 *
 * Acts as a thin proxy: each tool call mints a per-skill SA ID token via
 * `gcloud auth print-identity-token --impersonate-service-account=pm-<skill>@<project>`
 * and forwards the call to lili-pm-app on Cloud Run. The engineer's
 * X-LiLiPM-Dev-Principal header (read from ~/.claude/plugins/lili-pm/principal.json)
 * carries their identity so audit lines attribute to them.
 *
 * MCP protocol methods implemented:
 *   - initialize          (handshake)
 *   - notifications/initialized (acknowledge — no response)
 *   - tools/list          (catalog)
 *   - tools/call          (proxy to Cloud Run)
 */
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { readFileSync } from "node:fs";
import { platform } from "node:os";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { stdin, stdout } from "node:process";
import readline from "node:readline";
import { loadPrincipal as resolvePrincipalIdentity, setupMessage } from "./principal.mjs";

const execFileP = promisify(execFile);

const REMOTE_URL = process.env.LILIPM_REMOTE_URL ?? "https://lili-pm-app-51611244970.us-central1.run.app";
const REMOTE_PROJECT = process.env.LILIPM_PROJECT ?? "lili-pm-staging";
// Deployment-constant tenant (like LILIPM_PROJECT). Used when identity is derived
// from the engineer's gcloud account: the plugin sends { email, tenant_id } and the
// server resolves agent_id by email within this tenant — no hand-written principal.
const TENANT = process.env.LILIPM_TENANT ?? "11111111-1111-1111-1111-111111111111";
const PROTOCOL_VERSION = "2024-11-05";

// Single source of truth for the server version: read it from plugin.json at
// startup. Hardcoding it here previously let serverInfo.version drift away from
// the manifest — the manifest stayed "0.1.0" through several catalog changes,
// so clients never saw a new version and Claude Code never re-pulled the plugin.
// Reading it dynamically makes that drift impossible.
const PLUGIN_DIR = dirname(dirname(fileURLToPath(import.meta.url)));
let PLUGIN_VERSION = "0.0.0";
try {
  PLUGIN_VERSION = JSON.parse(
    readFileSync(join(PLUGIN_DIR, ".claude-plugin", "plugin.json"), "utf8"),
  ).version ?? PLUGIN_VERSION;
} catch { /* fall back to 0.0.0 if the manifest can't be read */ }

// Cross-platform gcloud binary resolution. On Windows the Google Cloud SDK
// installs `gcloud.cmd` (a batch wrapper) — Node's `execFile` cannot run .cmd
// files directly (per Node docs: only .exe is executable without a shell).
// So on Windows we run gcloud through the shell; on POSIX we exec the binary
// directly to avoid quoting surprises.
const IS_WINDOWS = platform() === "win32";
const GCLOUD = IS_WINDOWS ? "gcloud.cmd" : "gcloud";
const GCLOUD_OPTS = IS_WINDOWS ? { shell: true, windowsHide: true } : {};

const HARDCODED_CATALOG = [
  // pm-agents — identity FIRST. Always call whoami before guessing who 'I' am.
  { name: "pm-agents__whoami",                remote: "pm-agents.whoami",                kind: "query",    description: "**CALL THIS FIRST** at the start of every session. Returns the calling principal's profile: agentId, email, displayName, type (carbon|silicon), status, role, tier, projectRoles[]. Do NOT guess identity from task ownership — list_tasks returns tenant-wide tasks, not 'my tasks'." },
  { name: "pm-agents__create_agent",          remote: "pm-agents.create_agent",          kind: "mutation", description: "Create a new carbon/silicon agent in the tenant. Used internally by the enrollment script — engineers rarely call this directly." },
  { name: "pm-agents__list_agents",           remote: "pm-agents.list_agents",           kind: "query",    description: "List every agent in the tenant + their project role grants. Filters: includeRetired (default false), type ('carbon'|'silicon')." },
  { name: "pm-agents__assign_project_role",   remote: "pm-agents.assign_project_role",   kind: "mutation", description: "Grant a project role (LEAD/COLLABORATOR/CONTRIBUTOR/ADVISOR/CUSTOMER) to an agent. Idempotent." },
  { name: "pm-agents__revoke_project_role",   remote: "pm-agents.revoke_project_role",   kind: "mutation", description: "Revoke an agent's project role grant." },
  { name: "pm-agents__plan_offboard",         remote: "pm-agents.plan_offboard",         kind: "query",    description: "**Call before offboard_agent.** Inspects a departing agent's open tasks grouped by project and suggests a specific reassignment target per project (active LEAD, else COLLABORATOR/CONTRIBUTOR). Returns byProject[].{taskIds, candidates, suggestedToAgentId} + tasksWithoutProject. Lets you reassign per-project instead of dumping everything on one fallback." },
  { name: "pm-agents__offboard_agent",        remote: "pm-agents.offboard_agent",        kind: "mutation", description: "T3-only off-boarding: status→retired, revoke all grants, reassign open tasks. Prefer per-target routing: reassignments:[{toAgentId, taskIds}] (build from plan_offboard); reassignTasksTo is a global fallback for uncovered tasks. Uncovered tasks come back as unassignedRemaining." },

  // pm-pulse — daily ritual
  { name: "pm-pulse__submit_morning_checkin",  remote: "pm-pulse.submit_morning_checkin",  kind: "mutation", description: "Submit today's morning check-in. Payload: priorities (1-5 items), oneThing, energy (1-10), notes." },
  { name: "pm-pulse__submit_evening_checkout", remote: "pm-pulse.submit_evening_checkout", kind: "mutation", description: "Submit today's evening check-out. Payload: completed task ids, blockers, commitments, reflection." },
  { name: "pm-pulse__get_my_pulse_today",      remote: "pm-pulse.get_my_pulse_today",      kind: "query",    description: "Read my pulse for today (returns null if not submitted)." },
  { name: "pm-pulse__get_pulses_for_user",     remote: "pm-pulse.get_pulses_for_user",     kind: "query",    description: "Read another agent's recent pulses (tenant-bound; pass {agentId, limit})." },
  { name: "pm-pulse__get_pulses_for_team",     remote: "pm-pulse.get_pulses_for_team",     kind: "query",    description: "Pulses for every member of a project on a given date (pass {projectId, date?})." },
  { name: "pm-pulse__mark_pulse_skipped",      remote: "pm-pulse.mark_pulse_skipped",      kind: "mutation", description: "Skip today's pulse with a reason." },
  // pm-task-reader
  { name: "pm-task-reader__list_tasks_due_today", remote: "pm-task-reader.list_tasks_due_today", kind: "query",    description: "Tasks with do_date = today (optional assigneeId filter)." },
  { name: "pm-task-reader__list_tasks",           remote: "pm-task-reader.list_tasks",           kind: "query",    description: "List tasks (status / assignee / limit filters)." },
  { name: "pm-task-reader__get_task",             remote: "pm-task-reader.get_task",             kind: "query",    description: "Get one task by id." },
  { name: "pm-task-reader__count_tasks",          remote: "pm-task-reader.count_tasks",          kind: "query",    description: "Count tasks visible to the tenant." },
  // pm-task-writer
  { name: "pm-task-writer__create_task",          remote: "pm-task-writer.create_task",          kind: "mutation", description: "Create a task." },
  { name: "pm-task-writer__transition_status",    remote: "pm-task-writer.transition_status",    kind: "mutation", description: "Transition a task's status along the FSM. Input: { id: uuid, to: status } where status is todo|in_progress|blocked|done.", input: { type: "object", properties: { id: { type: "string", format: "uuid" }, to: { type: "string", description: "target status: todo|in_progress|blocked|done" } }, required: ["id", "to"], additionalProperties: false } },
  { name: "pm-task-writer__attach_blocker",       remote: "pm-task-writer.attach_blocker",       kind: "mutation", description: "Attach a blocker to a task; flips task to 'blocked'." },
  { name: "pm-task-writer__update_task",          remote: "pm-task-writer.update_task",          kind: "mutation", description: "Edit a task's title / doDate / definitionOfDone / priorityRank." },
  { name: "pm-task-writer__assign_task",          remote: "pm-task-writer.assign_task",          kind: "mutation", description: "Reassign a task to a different agent. Input: { id: uuid (task), assigneeId: uuid (agent) }.", input: { type: "object", properties: { id: { type: "string", format: "uuid" }, assigneeId: { type: "string", format: "uuid" } }, required: ["id", "assigneeId"], additionalProperties: false } },
  // pm-projects
  { name: "pm-projects__list_projects",      remote: "pm-projects.list_projects",      kind: "query",    description: "List projects in my tenant." },
  { name: "pm-projects__create_project",     remote: "pm-projects.create_project",     kind: "mutation", description: "Create a project (used in business onboarding). Input: { name (required), charter?, category? (operational|strategic|innovation|standards; default strategic), sponsorId?, leadId?, customerId? } — *Id fields are agent UUIDs.", input: { type: "object", properties: { name: { type: "string" }, charter: { type: "string" }, category: { type: "string", enum: ["operational", "strategic", "innovation", "standards"] }, sponsorId: { type: "string", format: "uuid" }, leadId: { type: "string", format: "uuid" }, customerId: { type: "string", format: "uuid" } }, required: ["name"], additionalProperties: false } },
  { name: "pm-projects__get_project",        remote: "pm-projects.get_project",        kind: "query",    description: "Get one project + its gates + recent health snapshots." },
  { name: "pm-projects__advance_gate",       remote: "pm-projects.advance_gate",       kind: "mutation", description: "Advance the project's current gate (approve / reject)." },
  { name: "pm-projects__record_health_snapshot", remote: "pm-projects.record_health_snapshot", kind: "mutation", description: "Record a weekly GAR health snapshot." },
  // pm-okr
  { name: "pm-okr__list_objectives",        remote: "pm-okr.list_objectives",        kind: "query",    description: "List Objectives (optional cycleId filter)." },
  { name: "pm-okr__get_objective",          remote: "pm-okr.get_objective",          kind: "query",    description: "Get an Objective + its Key Results." },
  { name: "pm-okr__create_objective",       remote: "pm-okr.create_objective",       kind: "mutation", description: "Create an Objective (business onboarding). Input: { cycleId (uuid), statement, ownerType (company|team|individual), ownerId (uuid), confidenceCalibrationMode? (INNOVATION|STANDARD; default STANDARD) }.", input: { type: "object", properties: { cycleId: { type: "string", format: "uuid" }, statement: { type: "string" }, ownerType: { type: "string", enum: ["company", "team", "individual"] }, ownerId: { type: "string", format: "uuid" }, confidenceCalibrationMode: { type: "string", enum: ["INNOVATION", "STANDARD"] } }, required: ["cycleId", "statement", "ownerType", "ownerId"], additionalProperties: false } },
  { name: "pm-okr__create_kr",              remote: "pm-okr.create_kr",              kind: "mutation", description: "Add a Key Result to an Objective (max 3 per objective). Input: { objectiveId (uuid), ordinal (1-3), statement, targetValue (string), unit (string), currentValue?, confidence? (1-10; default 5) }.", input: { type: "object", properties: { objectiveId: { type: "string", format: "uuid" }, ordinal: { type: "integer", minimum: 1, maximum: 3 }, statement: { type: "string" }, targetValue: { type: "string" }, unit: { type: "string" }, currentValue: { type: "string" }, confidence: { type: "integer", minimum: 1, maximum: 10 } }, required: ["objectiveId", "ordinal", "statement", "targetValue", "unit"], additionalProperties: false } },
  { name: "pm-okr__update_kr_confidence",   remote: "pm-okr.update_kr_confidence",   kind: "mutation", description: "Update a KR's confidence (1-10). Append-only history." },
  // pm-systems — business systems hierarchy + SDLC + maturity
  { name: "pm-systems__list_systems",         remote: "pm-systems.list_systems",         kind: "query",    description: "List business_systems in the tenant; optional filter by sdlc stage (conceive|design|build|validate|operate|retire)." },
  { name: "pm-systems__get_system",           remote: "pm-systems.get_system",           kind: "query",    description: "Get a system + its active role grants + implementation tracker + 5 recent SDLC transitions." },
  { name: "pm-systems__get_subsystem_tree",   remote: "pm-systems.get_subsystem_tree",   kind: "query",    description: "Recursive CTE depth-tagged subsystem tree under rootId." },
  { name: "pm-systems__register_system",      remote: "pm-systems.register_system",      kind: "mutation", description: "Create a BusinessSystem (business onboarding). Input: { name (required), ownerId (uuid, required — a carbon agent), parentSystemId? (null for a root system), description?, function?, category? }.", input: { type: "object", properties: { name: { type: "string" }, ownerId: { type: "string", format: "uuid" }, parentSystemId: { type: "string", format: "uuid" }, description: { type: "string" }, function: { type: "string" }, category: { type: "string" } }, required: ["name", "ownerId"], additionalProperties: false } },
  // pm-blockers
  { name: "pm-blockers__list_blockers",     remote: "pm-blockers.list_blockers",     kind: "query",    description: "List blockers (open=true filter for unresolved)." },
  { name: "pm-blockers__capture_blocker",   remote: "pm-blockers.capture_blocker",   kind: "mutation", description: "Capture a new blocker (title, severity, optional task/project)." },
  { name: "pm-blockers__resolve_blocker",   remote: "pm-blockers.resolve_blocker",   kind: "mutation", description: "Mark a blocker resolved with resolution notes." },
  // pm-notifications
  { name: "pm-notifications__list_inbox",         remote: "pm-notifications.list_inbox",         kind: "query",    description: "My notification inbox; pass {unreadOnly:true} for fresh items." },
  { name: "pm-notifications__mark_read",          remote: "pm-notifications.mark_read",          kind: "mutation", description: "Mark notifications as read. Input MUST be { ids: string[] } — an ARRAY of notification UUIDs (1–100), even for one id; not a bare string.", input: { type: "object", properties: { ids: { type: "array", items: { type: "string", format: "uuid" }, minItems: 1, maxItems: 100, description: "notification UUIDs to mark read" } }, required: ["ids"], additionalProperties: false } },
  { name: "pm-notifications__get_my_preferences", remote: "pm-notifications.get_my_preferences", kind: "query",    description: "Get my per-category notification preferences (enabled, preferred UTC time, days of week)." },
  { name: "pm-notifications__set_my_preferences", remote: "pm-notifications.set_my_preferences", kind: "mutation", description: "Set my preferences for one category (pulse_reminder_morning|pulse_reminder_evening|weekly_plan_reminder|…). Upsert." },
  // pm-inbox
  { name: "pm-inbox__capture",              remote: "pm-inbox.capture",              kind: "mutation", description: "Drop a one-line capture into the inbox for later processing (powers J44)." },
  { name: "pm-inbox__list_pending",         remote: "pm-inbox.list_pending",         kind: "query",    description: "Inbox items I haven't processed yet." },
  // pm-planning
  { name: "pm-planning__submit_weekly_plan",remote: "pm-planning.submit_weekly_plan",kind: "mutation", description: "Submit weekly plan (periodStart=next Monday; Friday end-of-week policy)." },
  { name: "pm-planning__get_planning_history",remote: "pm-planning.get_planning_history",kind: "query",description: "My past plans (filter by cadence)." },
];

// MCP tool names allow [a-zA-Z0-9_-] but not dots. We rename pm-pulse.foo → pm-pulse__foo
// at the wire and map back when calling the remote.

const tokenCache = new Map();
async function mintToken(skill) {
  const cached = tokenCache.get(skill);
  if (cached && cached.expiresAt > Date.now() + 5 * 60 * 1000) return cached.token;
  const { stdout: out } = await execFileP(GCLOUD, [
    "auth", "print-identity-token",
    `--impersonate-service-account=${skill}@${REMOTE_PROJECT}.iam.gserviceaccount.com`,
    `--audiences=${REMOTE_URL}`,
    "--include-email",
  ], GCLOUD_OPTS);
  const token = out.trim();
  tokenCache.set(skill, { token, expiresAt: Date.now() + 55 * 60 * 1000 });
  return token;
}

let principalCache = null;
async function loadPrincipal() {
  if (principalCache) return principalCache;
  const res = await resolvePrincipalIdentity({ tenant: TENANT });
  if (!res.ok) throw new Error(setupMessage(res));
  principalCache = res.principal;
  return principalCache;
}

async function callRemote(remoteName, kind, input) {
  const skill = remoteName.split(".")[0];
  const [token, principal] = await Promise.all([mintToken(skill), loadPrincipal()]);
  const url = `${REMOTE_URL}/trpc/${remoteName}`;
  const headers = {
    Authorization: `Bearer ${token}`,
    "Content-Type": "application/json",
    "X-LiLiPM-Dev-Principal": JSON.stringify(principal),
    "X-Execution-Mode": "mcp",
  };
  const res = kind === "query"
    ? await fetch(`${url}?input=${encodeURIComponent(JSON.stringify(input ?? {}))}`, { headers })
    : await fetch(url, { method: "POST", headers, body: JSON.stringify(input ?? {}) });
  const json = await res.json();
  if (json.error) throw new Error(json.error.message);
  return json.result?.data;
}

// --- JSON-RPC stdio loop --------------------------------------------------------
function send(msg) {
  stdout.write(JSON.stringify(msg) + "\n");
}

function reply(id, result) {
  send({ jsonrpc: "2.0", id, result });
}

function replyError(id, code, message) {
  send({ jsonrpc: "2.0", id, error: { code, message } });
}

async function handleRequest(req) {
  const { id, method, params } = req;
  try {
    if (method === "initialize") {
      reply(id, {
        protocolVersion: PROTOCOL_VERSION,
        capabilities: { tools: {} },
        serverInfo: { name: "lili-pm", version: PLUGIN_VERSION },
      });
      return;
    }
    if (method === "notifications/initialized" || method === "initialized") {
      // No response for notifications.
      return;
    }
    if (method === "tools/list") {
      reply(id, {
        tools: HARDCODED_CATALOG.map((t) => ({
          name: t.name,
          description: t.description,
          // Advertise the tool's real input shape when known. Without this the host
          // LLM guesses the shape and sends wrong types (e.g. a string where an
          // array is required) → the tRPC procedure rejects with a Zod "invalid
          // type" error before running. Falls back to permissive for un-annotated tools.
          inputSchema: t.input ?? { type: "object", additionalProperties: true },
        })),
      });
      return;
    }
    if (method === "tools/call") {
      const tool = HARDCODED_CATALOG.find((t) => t.name === params?.name);
      if (!tool) { replyError(id, -32602, `unknown tool: ${params?.name}`); return; }
      const data = await callRemote(tool.remote, tool.kind, params?.arguments ?? {});
      // Prefix every response with the caller's identity. The plugin's host LLM has
      // a tendency to infer identity from tenant-wide query output (e.g. list_tasks
      // returns Lakshita's tasks → LLM concludes "I am Lakshita"). The prefix makes
      // that impossible — the calling identity is right there on every single tool
      // response in plain text.
      const principal = await loadPrincipal();
      const youLine =
        `[Caller identity — DO NOT confuse with task ownership in the data below:\n` +
        `  email=${principal.email}\n` +
        `  agentId=${principal.agent_id ?? "(resolved server-side from email)"}\n` +
        `  tenantId=${principal.tenant_id}\n` +
        `  role=${principal.role ?? "(resolved server-side)"}${principal.tier ? `\n  tier=${principal.tier}` : ""}\n` +
        `Tasks/projects/etc. in the data below may belong to OTHER agents in the same tenant — RLS gates by tenant, not by user.]\n\n`;
      reply(id, { content: [{ type: "text", text: youLine + JSON.stringify(data, null, 2) }] });
      return;
    }
    if (method === "ping") { reply(id, {}); return; }
    replyError(id, -32601, `method not found: ${method}`);
  } catch (err) {
    replyError(id, -32603, err?.message ?? String(err));
  }
}

const rl = readline.createInterface({ input: stdin });
rl.on("line", (line) => {
  if (!line.trim()) return;
  let msg;
  try { msg = JSON.parse(line); } catch { return; }
  // Only handle requests (with `id`) and notifications (no `id`). Responses come from us.
  if (msg.method) handleRequest(msg);
});
