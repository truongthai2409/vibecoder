# React 19 Web Application

## What This Is

A Next.js 16 web application with React 19 using App Router. Features authentication (login/register), server actions with useActionState for form handling, TailwindCSS for styling, and MUI for complex components. Uses TypeScript throughout.

## Core Value

Full-stack authentication system with modern React patterns and clean separation between authenticated and public routes.

## Requirements

### Validated

(None yet — ship to validate)

### Active

- [ ] User can register with email/password
- [ ] User can login with email/password
- [ ] Session persists via httpOnly cookies
- [ ] Protected dashboard routes
- [ ] Server-side form validation with useActionState

### Out of Scope

 (Google, Git- OAuthHub) — defer to future
- Email verification — defer to future
- Password reset — defer to future
- Database integration — mock for now

## Context

- Next.js 16 App Router
- React 19 with useActionState
- TypeScript
- TailwindCSS (utility styling) + MUI (complex components)
- Server actions pattern for form handling
- httpOnly cookies for token storage
- Route groups: (login) for auth pages, (dashboard) for protected pages

## Constraints

- **Tech Stack**: Next.js 16, React 19, TypeScript, TailwindCSS, MUI — Required
- **Auth Pattern**: Server actions with useActionState — Required
- **Cookie Security**: httpOnly, secure in production, sameSite: lax — Required

## Key Decisions

| Decision | Rationale | Outcome |
|----------|-----------|---------|
| Server actions for forms | React 19 best practice | — Pending |
| Route groups structure | Separate auth/dashboard concerns | — Pending |
| TailwindCSS + MUI | Utility classes for layout, MUI for complex components | — Pending |

---
*Last updated: 2026-03-10 after initialization*
