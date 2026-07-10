---
name: integrations
description: Set up outbound webhook integrations in LiLi PM — register a webhook for chosen events (returns a one-time signing secret), list your subscriptions, and revoke one. Use when the user says "set up a webhook", "send events to Slack/Zapier", "list webhooks", "revoke a webhook", or similar. Admin/owner-managed.
---

# Integrations (webhooks)

Send LiLi PM events to an outside system (Slack, Zapier, your own service) via a
signed outbound webhook. This is an admin/owner action.

## What you can do

- `pm-webhooks.register_webhook` `{ url, events: [...] }` — subscribe an endpoint
  to a list of events.
  - **It returns a signing secret exactly once — surface it to the user
    immediately and tell them to store it safely.** It can't be retrieved again
    (only re-created). They use it to verify each delivery's signature.
- `pm-webhooks.list_webhooks` — see current subscriptions.
- `pm-webhooks.revoke_webhook` — turn one off.

## Good to know

- Each delivery is HMAC-signed, and the payload is trimmed to what that subscriber
  is entitled to see (sensitive fields stripped per their data agreement).
- A subscription that keeps failing is auto-disabled after repeated errors — if a
  webhook "stopped working", check whether it was disabled and re-register.

Confirm the endpoint URL and the event list before registering, and always hand
back the one-time secret clearly.
