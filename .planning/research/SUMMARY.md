# Project Research Summary

**Project:** React 19 Web Application - Authentication
**Domain:** Next.js 16 / React 19 Authentication System
**Researched:** 2026-03-10
**Confidence:** HIGH

## Executive Summary

This research covers a Next.js 16 / React 19 authentication system with custom server actions using `useActionState`. Authentication in 2026 is treated as infrastructure, not a feature — the recommended approach uses defense-in-depth across multiple layers: middleware (proxy.ts), Server Components, Server Actions, and a Data Access Layer (DAL).

The recommended stack centers on Auth.js v5 (next-auth@beta) for session management, bcryptjs for password hashing, jose for JWT handling (Edge-compatible), and Zod for form validation. The architecture follows a four-layer pattern: Client Components → Server Actions → Session Layer → Protection Layer (middleware + DAL).

Key risks identified: CVE-2025-29927 middleware bypass vulnerability requires never relying solely on middleware for security; Server Actions are public HTTP endpoints despite feeling like internal functions; cookie misconfiguration exposes tokens to XSS/CSRF attacks. All critical pitfalls map to Phase 1 implementation, making security a first-principle concern from the start.

## Key Findings

### Recommended Stack

**Core technologies:**

- **Auth.js v5 (next-auth@beta)**: Authentication framework — unified `auth()` function works in Server Components, route handlers, and Server Actions. Recommended over v4 for Next.js 16 App Router.
- **bcryptjs** (^3.0.3): Password hashing — pure JavaScript, zero dependencies, works in Edge Runtime. Preferred over native `bcrypt` which requires node-gyp compilation.
- **jose** (^6.2.1): JWT handling — Edge-compatible using Web Crypto API. Required for middleware/proxy.ts JWT verification since jsonwebtoken uses Node.js crypto.
- **zod** (^4.3.6): Schema validation — TypeScript-first, zero dependencies, integrates with Server Actions. Use for all form validation.
- **server-only** (^0.0.1): Server code protection — prevents accidental client-side imports of session/DAL code. Build-time error if leaked.

### Expected Features

**Must have (table stakes):**

- Email/password registration — with server-side validation and duplicate prevention
- Email/password login — with generic error messages (never reveal if email exists)
- Session persistence (httpOnly cookies) — prevents XSS token theft
- Protected routes — middleware + Server Component validation
- Server-side form validation — Zod schemas in Server Actions
- Logout functionality — clears session completely
- Password hashing — bcrypt with proper salt
- Basic rate limiting — prevents brute-force attacks

**Should have (competitive):**

- OAuth/Social login (Google, GitHub) — reduces signup friction
- Password reset flow — essential for forgotten passwords
- Email verification — prevents spam accounts
- Session timeout/refresh — security for long-lived sessions

**Defer (v2+):**

- MFA/2FA, Passkeys, RBAC beyond simple roles, Enterprise SSO

### Architecture Approach

The recommended architecture uses a four-layer pattern with clear separation of concerns:

1. **Client Layer** — Form components using `useActionState` for form handling
2. **Server Action Layer** — Authentication logic (loginAction, registerAction, logoutAction) executing exclusively on server
3. **Session Layer** — Cookie-based JWT management with Jose encryption, httpOnly/secure/sameSite:lax settings
4. **Protection Layer** — Middleware for fast route-level checks + DAL (verifySession()) for data-level security

**Major components:**

1. `lib/session.ts` — encrypt/decrypt, createSession/deleteSession, server-only
2. `lib/dal.ts` — verifySession(), getUser(), centralized session verification
3. `actions/auth.ts` — loginAction, registerAction, logoutAction with Zod validation
4. `middleware.ts` — route protection patterns, Edge runtime compatible

### Critical Pitfalls

1. **CVE-2025-29927 Middleware Bypass** — Never rely solely on middleware for security. Middleware can be bypassed with `x-middleware-subrequest` header. Always verify auth in Server Components and Server Actions.

2. **Server Actions as Public Endpoints** — Server Actions appear to be internal functions but are HTTP POST endpoints. Always verify session at the start of every action.

3. **Cookie Security Misconfiguration** — Must set httpOnly:true, secure:true (production), sameSite:'lax', and expires. Never use localStorage for tokens.

4. **Authentication vs Authorization** — Verify not just that user is logged in, but check roles before mutations. Include roles in session payload.

5. **No Input Validation** — Never trust FormData directly. Use Zod schemas in every Server Action to prevent SQL injection, XSS, and weak passwords.

## Implications for Roadmap

Based on research, suggested phase structure:

### Phase 1: Authentication Core
**Rationale:** All security pitfalls map to Phase 1. Authentication is foundational — nothing else works without it. Must establish secure patterns from day one.

**Delivers:**
- User registration with Zod validation and bcrypt hashing
- User login with session creation and httpOnly cookies
- Protected routes via middleware + DAL
- Logout functionality

**Addresses:**
- All table stakes features from FEATURES.md
- All 10 critical pitfalls from PITFALLS.md

**Avoids:**
- CVE-2025-29927 by adding DAL verifySession() in Server Components
- Cookie vulnerabilities by setting proper flags
- Server Action exposure by adding auth checks to all actions
- Input validation gaps by using Zod schemas

### Phase 2: Protected Dashboard
**Rationale:** After auth core works, build the protected content area. Depends on Phase 1 for session management.

**Delivers:**
- Dashboard layout with user info from DAL
- Dashboard page with protected content
- Server Components that verify session before rendering

**Uses:**
- Stack: jose for session decryption, server-only for DAL
- Architecture: Server Component → DAL → verifySession() → database pattern

### Phase 3: Enhanced Auth Features
**Rationale:** OAuth and password reset are differentiators that require user validation before adding. Depends on Phase 1 working.

**Delivers:**
- OAuth providers (Google, GitHub) via Auth.js v5 integration
- Password reset flow with secure token-based mechanism
- Email verification

**Uses:**
- Stack: Auth.js v5 provider integration
- Architecture: Extends session layer, adds email sending infrastructure

### Phase Ordering Rationale

- **Phase 1 first**: Authentication is infrastructure, not a feature. All security pitfalls must be addressed from the start. The architecture depends on having session/DAL layers before building protected content.
- **Phase 2 second**: Protected pages require session verification to exist. Building these after Phase 1 validates the auth layer works end-to-end.
- **Phase 3 third**: Differentiators are valuable but add complexity. OAuth requires provider credentials and account linking logic. Better to validate core auth first.

### Research Flags

Phases likely needing deeper research during planning:

- **Phase 3 (Enhanced Auth):** OAuth provider setup requires understanding Auth.js v5 provider configuration and account linking logic. May need additional research on handling existing accounts when adding OAuth.

- **Real database integration:** When switching from mock to real database, research will need updating for Prisma/schema design.

Phases with standard patterns (skip research-phase):

- **Phase 1 (Auth Core):** Well-documented by Next.js official docs. Stack choices are confirmed compatible with Next.js 16.
- **Phase 2 (Protected Dashboard):** Standard Server Component patterns. No complex integrations.

## Confidence Assessment

| Area | Confidence | Notes |
|------|------------|-------|
| Stack | HIGH | Based on official Next.js docs, Auth.js v5, and CVE-2025-29927 advisory. All libraries verified for Edge/middleware compatibility. |
| Features | HIGH | Authentication feature taxonomy is well-established. Table stakes/differentiators framework widely accepted in industry. |
| Architecture | HIGH | Matches Next.js official authentication guide patterns exactly. Four-layer architecture is recommended approach for App Router. |
| Pitfalls | HIGH | CVE-2025-29927 is official NVD vulnerability. Other pitfalls based on Next.js security documentation and community best practices. |

**Overall confidence:** HIGH

### Gaps to Address

- **Real database integration:** Research assumes mock database. When adding Prisma/PostgreSQL, need to verify adapter integration with Auth.js v5.
- **OAuth account linking:** When adding OAuth to existing accounts (email + OAuth same user), research will need updating for Auth.js account linking patterns.
- **Production deployment:** Cookie security settings (secure:true) require HTTPS. Local development may need different configuration.

## Sources

### Primary (HIGH confidence)

- Next.js Official Documentation — Authentication Guide (2026-02-27): https://nextjs.org/docs/app/guides/authentication
- Auth.js v5 Documentation: https://authjs.dev/
- CVE-2025-29927: Next.js Middleware Authorization Bypass (NVD, March 2025)

### Secondary (HIGH confidence)

- WorkOS: Next.js App Router Authentication Guide (2026)
- bcryptjs npm documentation (v3.0.3)
- jose npm documentation (v6.2.1)
- Zod documentation: https://zod.dev/

### Tertiary (MEDIUM confidence)

- Checkmarx Zero: CVE-2025-29927 Research
- Makerkit: Next.js Server Actions Security — 5 Vulnerabilities
- Arcjet: Next.js Server Action Security

---

*Research completed: 2026-03-10*
*Ready for roadmap: yes*
