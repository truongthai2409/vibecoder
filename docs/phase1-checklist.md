# Phase 1 – Env configuration checklist

| Task | Description |
| --- | --- |
| Document required variables | List every env var the app needs (e.g., `API_URL`, Supabase anon/service_role keys, storage URL) with a short explanation for each. |
| Provide `.env.local` guidance | Explain how to populate `.env.local` safely, referencing Supabase project settings and reminding contributors not to commit secrets. |
| Verify tooling after populating vars | Run `npm run dev` and `npm run build` once with the populated env file to catch missing values before release. |
| Sync README/AGENTS | Update README and AGENTS.md with the most current env expectations so onboarding stays aligned. |
| Capture blockers | Note any missing vars or permissions needed so the team can unblock the phase quickly. |

Use this checklist in your tracker or weekly status updates and mark each task as complete when validated.
