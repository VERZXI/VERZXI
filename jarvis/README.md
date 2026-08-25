# Jarvis

A voice-first AI assistant, built tier by tier. See `AGENT.md` for the full
spec (who it's for, what it does, why decisions were made). This README is
just how to run what exists so far.

## Status

- [x] Tier 1 — the brain (text conversation loop)
- [ ] Tier 2 — the hands (tools)
- [ ] Tier 3 — the ears and mouth (voice)
- [ ] Tier 4 — the memory
- [ ] Tier 5 — the heartbeat
- [ ] Tier 6 — the rails

## Setup

```bash
cd jarvis
npm install
cp .env.example .env
# edit .env and set ANTHROPIC_API_KEY
```

## Run (text chat)

```bash
npm run chat
```

Type messages, press enter. It remembers the conversation until you quit
(`exit` or `quit`). Restarting forgets everything — that's expected until
Tier 4 adds durable memory.
