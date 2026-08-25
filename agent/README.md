# Jarvis

Voice-first AI assistant, built tier by tier. See `AGENT.md` for the spec
and design decisions.

## Status: Tier 1 (text brain) done

## Setup

```
cd agent
npm install
cp .env.example .env   # then add your ANTHROPIC_API_KEY
```

## Run

```
npm run chat
```

Type a message, get a streamed reply. `/exit` to quit. Conversation history
is in-memory only for now — nothing persists across restarts until Tier 4.
