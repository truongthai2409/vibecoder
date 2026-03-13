# Phase 5: User Setup Required

**Generated:** 2026-03-13
**Phase:** 05-chat
**Status:** Incomplete

Complete these items for the AI chat feature to function. Claude automated everything possible; these items require human access to OpenAI.

## Environment Variables

| Status | Variable | Source | Add to |
|--------|----------|--------|--------|
| [ ] | `OPENAI_API_KEY` | OpenAI Dashboard → API Keys | `.env.local` |

## Account Setup

- [ ] **Get OpenAI API Key**
  - URL: https://platform.openai.com/api-keys
  - Create new secret key
  - Copy key immediately (shown only once)

## Database Setup

- [ ] **Run chat schema SQL**
  - Location: Supabase Dashboard → SQL Editor
  - Paste contents from: `.planning/phases/05-chat/sql/chat-schema.sql`
  - Run to create `chat_messages` table

## Verification

After completing setup:

```bash
# Check env var is set
grep OPENAI .env.local

# Verify build passes
npm run build
```

Expected: Build passes, chat feature functional.
