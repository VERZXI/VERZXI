# Jarvis — Agent Spec

Single source of truth for what we're building and why. Written from the Tier 0
interview on 2026-08-25. Update this file whenever a real decision changes —
future sessions should be able to read this and pick up where we left off.

## Identity and intent

- **Name:** Jarvis
- **One-line description:** A crisp, professional AI business partner —
  handles Shopify store questions, brainstorms business ideas, and drafts
  design/marketing/content work, by voice or text.
- **Who it's for:** Just the owner for now (default — no per-user state needed
  yet, but the harness shouldn't make multi-user support hard to add later).
- **Personality/tone:** Crisp and professional. Efficient, minimal small talk,
  gets to the point. Keep this consistent in the system prompt and in every
  surface (text, voice, proactive notices).

## First three capabilities

Chosen from the interview ("shopify, business partner, designing, marketing
and video editing"), narrowed to three concrete, buildable starting points:

1. **Shopify store lookups** — answer questions about the store: recent
   orders, product info, inventory. Read-only to start.
2. **Business partner / idea capture** — record business ideas, notes, and
   decisions; recall them later. Doubles as the seed of the Tier 4 memory
   store.
3. **Marketing & design drafting** — draft marketing copy, captions, video
   scripts, and design briefs on request.

Design and video editing themselves (producing actual images/video files)
are out of scope for the first build — start with drafting the *content* for
those (briefs, scripts, copy), and wire in real design/video tool calls later
as dedicated tools once the harness is proven.

Tier 2 will implement tools for (1) and (2) first, since they're the most
concrete and testable. (3) is mostly the model itself, using Jarvis's own
voice — no tool needed to prove it works.

## Stack and model

- **Language/runtime:** Node.js + TypeScript. Matches the tooling already in
  this repo (tsconfig, oxlint) and is a boring, well-supported choice with
  good HTTP and audio library support. Lives in its own `jarvis/` directory,
  independent of the existing PulseFit app at the repo root.
- **Model provider:** Anthropic, via the official `@anthropic-ai/sdk`, latest
  capable Claude model. Kept behind a single thin seam
  (`src/provider/anthropic.ts`) so the provider can be swapped without
  touching the rest of the harness.
- **Where it runs:** Laptop-first. The heartbeat (Tier 5) is built so it
  doesn't care which machine it's on, so it can move to an always-on host
  later without a rewrite.

## Voice and boundaries

- **Interaction mode:** Text first (Tiers 1-2). Push-to-talk in Tier 3, using
  Deepgram for speech-to-text and ElevenLabs for text-to-speech, both behind
  their own seams. Wake-word/open-mic is a later stretch goal, not part of
  the baseline.
- **Never without asking (hard confirmation gate, built in Tier 6):**
  - Sending any message (email, SMS, social post, etc.)
  - Spending money or creating discounts/orders
  - Deleting data
  - Changing a setting (in Shopify or elsewhere)
  - Anything else hard to undo
  These are the only categories gated by default. Read-only lookups (Shopify
  queries, note recall, drafting text for review) run freely.
- **Proactive behavior:** Yes, but quiet by default (Tier 5). It surfaces
  things worth attention — e.g. a noteworthy Shopify signal — into a calm log
  or an interruption depending on how noteworthy it is, and never fires
  silently into the void or blocks forever waiting on a response.

## Build order

Tier 0 (this file) → Tier 1 brain (text loop) → Tier 2 hands (Shopify lookup
+ idea capture tools) → Tier 3 ears/mouth (push-to-talk voice) → Tier 4
memory (durable facts/ideas across restarts) → Tier 5 heartbeat (proactive
checks) → Tier 6 rails (confirmation gate, audit log, kill switch).

Each tier must run and be verified before the next one starts. The text
interface from Tier 1 stays alive through every later tier — it's the
fallback and the debugging tool for everything built on top of it.
