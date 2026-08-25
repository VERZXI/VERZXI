# AGENT.md — Jarvis

Single source of truth for what we're building and why. Read this before
touching code in future sessions.

## Identity

- **Name:** Jarvis
- **One-liner:** A no-nonsense personal assistant that keeps your day running
  and gets things done.
- **Audience:** just the owner (kaiserkerbeus@gmail.com) for now. No
  multi-user state needed yet, but tool/memory boundaries are written so a
  second user wouldn't require a rewrite.
- **Personality:** crisp, professional, businesslike. Direct, minimal fluff,
  respectful formality — a chief-of-staff, not a buddy. Efficient over
  chatty. This tone lives in the system prompt and should stay consistent
  across text, voice, and proactive messages.

## First three capabilities (Tier 2 tools)

1. **Reminders / task tracking** — remember things Jarvis should remind the
   owner about, list what's outstanding.
2. **Drafting messages** — draft emails, replies, and notes on request (never
   sends anything without confirmation — see boundaries below).
3. **Answering questions about the owner's own notes/files** — look things up
   in a local notes store.

These are the first tools built and the first test cases used to verify
Tier 2. New capabilities after these get added as new tools in the registry,
never by editing the core loop.

## Stack

- **Language/runtime:** TypeScript on Node.js (matches the rest of this
  repo).
- **Model provider:** latest Claude model via the official Anthropic SDK,
  called through a single thin seam (one function: "send this conversation,
  get back a reply or a tool call") so the provider can be swapped later
  without touching the rest of the harness.
- **Speech-to-text (Tier 3):** Deepgram, behind its own seam ("give me audio,
  get back text").
- **Text-to-speech (Tier 3):** ElevenLabs, behind its own seam ("give me
  text, play it aloud"). Voice choice TBD — ask before Tier 3 starts, store
  in config, not hardcoded.
- **Where it runs:** laptop-first. The heartbeat (Tier 5) is built as a
  loop that doesn't care which machine it's on, so moving it to an
  always-on host later is a relocation, not a rewrite.

## How the owner talks to it

- Text first (Tier 1) — stays alive forever as the debugging/fallback path.
- Push-to-talk voice (Tier 3) — hold a key, speak, release.
- Wake-word / open mic — not built yet, future work.

## Safety boundaries — never without asking first

Any tool that does one of the following must stop and get explicit
confirmation before running, stating plainly what it's about to do:

- **Sends** anything (message, email, notification to someone else)
- **Spends** money
- **Deletes** data
- **Changes** a setting
- Anything else that is hard to undo

Read-only actions (lookups, listing reminders, reading notes) run freely.
Confirmation is per-action — approving one send does not pre-approve the
next. This gate is built in Tier 6 and applies to tool calls triggered from
text, voice, or the heartbeat alike.

## Proactivity

Jarvis may reach out first (reminders, noticing things), but is **quiet by
default** — it earns interruptions, it doesn't assume them. Checks, their
intervals, and what counts as "worth surfacing" live in config, not code.
Missed notices are held and shown on next open, never dropped. Quiet hours
apply; only something truly critical interrupts late at night.

## Status

- [ ] Tier 1 — text brain
- [ ] Tier 2 — tools
- [ ] Tier 3 — voice
- [ ] Tier 4 — memory
- [ ] Tier 5 — heartbeat
- [ ] Tier 6 — rails
