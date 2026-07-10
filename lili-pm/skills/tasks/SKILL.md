---
name: tasks
description: View and manage your LiLi PM tasks — see what's due, create and assign tasks, mark them done or change status, attach a blocker or milestone, and bulk-edit. Use when the user says "what's on my plate", "create a task", "assign this to X", "mark it done", "what's due today", or similar.
---

# Tasks

Tasks are the day-to-day unit of work. Read before you write, confirm the target
task before you change it, and report back what changed in plain language.

## Phase 0 — ground

Call `pm-agents.whoami` if you don't yet know who's asking (and their tenant).
Task lists show **everyone's** tasks in the tenant, not just "mine" — so when the
user says "my tasks", filter by their own agent id, don't assume the list is
already theirs.

## Reading tasks

- `pm-task-reader.list_tasks_due_today` — today's plate.
- `pm-task-reader.list_tasks` — filter by status, owner, project, due date,
  milestone, or blocker. (There's no free-text search — filter structurally.)
- `pm-task-reader.get_task` / `count_tasks` — one task, or a count.
- `list_tasks_by_milestone` / `list_tasks_by_blocker` — tasks under a milestone
  or tied to a blocker.

## Creating and changing tasks

Confirm the details, then:
- **Create** — `pm-task-writer.create_task` `{ title, assigneeId?, ownerId?, doDate?, deadline?, projectId? }`. `doDate` = when you plan to work it; `deadline` = when it's due — they're different.
- **Change status** — always use `pm-task-writer.transition_status`, not a plain
  edit. Status moves along a set path: **todo → in progress / blocked / waiting →
  done / carried over**. Illegal jumps are rejected.
- **Edit fields** (title, dates, etc.) — `pm-task-writer.update_task`.
- **Reassign** — `pm-task-writer.assign_task`. The owner must be a person
  (carbon); the assignee can be a person or an AI agent.
- **Attach** — `attach_to_milestone` / `attach_blocker` (attaching a blocker
  flips the task to `blocked`).

## Guardrails

- Resolve real task ids from a read before any write — never invent them.
- **Bulk edits** (`bulk_update`) are admin-level, up to 100 tasks, all-or-nothing
  — one bad id aborts the whole batch. Confirm the full set first.
- **Deleting** a task is permanent and removes its blockers too — prefer a status
  change (e.g. `carried_over`) unless the user is sure.

Report the outcome (task id, new status/assignee) — don't dump raw JSON unless
asked.
