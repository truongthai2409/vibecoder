# Architecture Patterns: Next.js Authentication System

**Domain:** Next.js 16 / React 19 Authentication Web Application  
**Researched:** 2026-03-10  
**Confidence:** HIGH — Based on official Next.js documentation and current ecosystem patterns

---

## Executive Summary

Next.js authentication systems in App Router follow a layered architecture with clear separation between form handling, session management, route protection, and data access. The architecture leverages React Server Components and Server Actions as the primary mechanisms for secure credential handling, with middleware and a Data Access Layer (DAL) providing defense-in-depth protection.

For this project, the recommended architecture consists of four core layers: **Form Layer** (client components with useActionState), **Action Layer** (server actions for auth logic), **Session Layer** (encrypted cookie-based tokens), and **Protection Layer** (middleware + DAL verification).

---

## Recommended Architecture

### Layer Overview

```
┌─────────────────────────────────────────────────────────────────┐
│                        Client Layer                             │
│  ┌─────────────────┐    ┌─────────────────────────────────────┐ │
│  │  Login Form     │    │  Register Form                      │ │
│  │  (useActionState)   │    │  (useActionState)                  │ │
│  └────────┬────────┘    └──────────────┬──────────────────────┘ │
└───────────┼────────────────────────────┼─────────────────────────┘
            │                            │
            ▼                            ▼
┌─────────────────────────────────────────────────────────────────┐
│                      Server Action Layer                        │
│  ┌─────────────────┐    ┌─────────────────────────────────────┐ │
│  │  loginAction    │    │  registerAction                     │ │
│  │  - Validate    │    │  - Validate                          │ │
│  │  - Auth check  │    │  - Hash password                    │ │
│  │  - Create session   │  - Create user                      │ │
│  └────────┬────────┘    │  - Create session                   │ │
│           │             └──────────────┬──────────────────────┘ │
└───────────┼────────────────────────────┼─────────────────────────┘
            │                            │
            ▼                            ▼
┌─────────────────────────────────────────────────────────────────┐
│                      Session Layer                              │
│  ┌─────────────────────────────────────────────────────────────┐ │
│  │  Session Management (lib/session.ts)                      │ │
│  │  - encrypt() / decrypt() using Jose                       │ │
│  │  - createSession() / deleteSession()                      │ │
│  │  - httpOnly, secure, sameSite: lax cookies                │ │
│  └─────────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────────┘
            ▲
            │
            ▼
┌─────────────────────────────────────────────────────────────────┐
│                       Protection Layer                           │
│  ┌─────────────────────┐        ┌─────────────────────────────┐ │
│  │  Middleware         │        │  Data Access Layer (DAL)    │ │
│  │  (middleware.ts)   │        │  (lib/dal.ts)               │ │
│  │  - Route patterns  │        │  - verifySession()          │ │
│  │  - Redirect logic  │        │  - getUser()                │ │
│  │  - Edge runtime    │        │  - Server-side only         │ │
│  └─────────────────────┘        └─────────────────────────────┘ │
└─────────────────────────────────────────────────────────────────┘
```

---

## Component Boundaries

### 1. Form Components (Client Layer)

| Component | Responsibility | Communicates With |
|-----------|---------------|-------------------|
| `LoginForm` | Capture credentials, display validation errors, trigger loginAction | Server Action (via action prop) |
| `RegisterForm` | Capture credentials, display validation errors, trigger registerAction | Server Action (via action prop) |

**Boundary:** Client components only handle UI state and form submission. They never directly access session data or authentication logic.

### 2. Server Actions (Action Layer)

| Action | Responsibility | Communicates With |
|--------|---------------|-------------------|
| `loginAction` | Validate credentials, verify user, create session, redirect | Session Layer, Database (mock) |
| `registerAction` | Validate input, hash password, create user, create session, redirect | Session Layer, Database (mock) |
| `logoutAction` | Delete session, redirect to login | Session Layer |

**Boundary:** Server actions execute exclusively on the server. They handle all authentication logic and session management.

### 3. Session Management (Session Layer)

| Function | Responsibility | Communicates With |
|----------|---------------|-------------------|
| `encrypt(payload)` | Sign JWT with HS256, set expiration | Environment (SESSION_SECRET) |
| `decrypt(session)` | Verify and decode JWT | Environment (SESSION_SECRET) |
| `createSession(userId)` | Encrypt payload, set httpOnly cookie | Next.js cookies() API |
| `deleteSession()` | Clear session cookie | Next.js cookies() API |
| `updateSession()` | Extend session expiration | Next.js cookies() API |

**Boundary:** Session functions are server-only (use `server-only` package). They handle encryption/decryption but never contain business logic.

### 4. Data Access Layer (Protection Layer)

| Function | Responsibility | Communicates With |
|----------|---------------|-------------------|
| `verifySession()` | Validate session from cookie, return user context | Session Layer, cookies() |
| `getUser()` | Fetch user data with session verification | Database (mock), verifySession() |

**Boundary:** DAL functions are server-only. They provide centralized session verification for all data access points.

### 5. Middleware (Protection Layer)

| Responsibility | Details |
|---------------|---------|
| Route Protection | Define protected routes (`/dashboard/*`) and public routes (`/login`, `/register`) |
| Edge Runtime | Runs before any server component or route handler |
| Redirect Logic | Redirect unauthenticated users to login, authenticated users away from auth pages |

**Boundary:** Middleware performs optimistic checks (cookie-based). For sensitive operations, always verify with DAL.

---

## Data Flow

### Authentication Flow (Login/Register)

```
1. User fills form → Client Component
2. formAction={loginAction} → Server Action
3. Validate form data with Zod → Server Action
4. Verify credentials against database → Server Action
5. encrypt({ userId, expiresAt }) → Session Layer
6. cookies().set('session', encrypted, { httpOnly, secure, sameSite: 'lax' }) → Session Layer
7. redirect('/dashboard') → Server Action
8. Request hits middleware → Middleware
9. middleware reads cookie, verifies session → Middleware
10. Allow request to proceed → Middleware
```

### Protected Route Access Flow

```
1. User navigates to /dashboard → Browser
2. Request intercepted by middleware → Middleware
3. Middleware checks: protected route? authenticated? → Middleware
4. If unauthenticated → redirect('/login')
5. If authenticated → proceed to Server Component
6. Server Component calls verifySession() → DAL
7. DAL decrypts cookie, validates → DAL
8. DAL returns user context → Server Component
9. Server Component renders protected content
```

### Data Access Flow (Server Component)

```
1. Server Component needs user data
2. Call getUser() from DAL
3. DAL calls verifySession() first
4. verifySession() checks cookie, decrypts, validates expiration
5. If invalid → redirect('/login')
6. If valid → return { isAuth: true, userId }
7. DAL queries database with userId
8. Return user data (filtered via DTO pattern)
```

---

## Component Communication Diagram

```
┌──────────────┐     ┌──────────────┐     ┌──────────────┐
│  Client      │     │  Server      │     │  Session     │
│  Component   │────▶│  Action      │────▶│  Layer       │
└──────────────┘     └──────────────┘     └──────┬───────┘
                                                  │
                                                  ▼
┌──────────────┐     ┌──────────────┐     ┌──────────────┐
│  Server      │◀────│  DAL         │◀────│  Middleware   │
│  Component   │     │              │     │              │
└──────────────┘     └──────────────┘     └──────────────┘
```

---

## Build Order Recommendations

### Phase 1: Foundation (Forms + Actions)

Build these first because they are the entry point and must work for any authentication to function.

1. **Form validation schema** (`lib/definitions.ts`)
   - Define SignupFormSchema, LoginFormSchema with Zod
   - Define FormState types for useActionState

2. **Session management** (`lib/session.ts`)
   - Implement encrypt/decrypt with Jose
   - Implement createSession/deleteSession
   - Use `server-only` to ensure server-side execution

3. **Server actions** (`actions/auth.ts`)
   - Implement loginAction with credential validation
   - Implement registerAction with password hashing
   - Implement logoutAction

4. **Form components** (`ui/login-form.tsx`, `ui/register-form.tsx`)
   - Use useActionState hook
   - Display validation errors
   - Handle pending state

**Dependencies:** Session layer must exist before server actions (actions call session functions).

### Phase 2: Route Protection

Build middleware and DAL after forms work, because they depend on session existence.

1. **Middleware** (`middleware.ts`)
   - Define protectedRoutes and publicRoutes arrays
   - Implement cookie reading and decryption
   - Implement redirect logic

2. **Data Access Layer** (`lib/dal.ts`)
   - Implement verifySession() with React cache
   - Implement getUser() with DTO pattern

**Dependencies:** Both middleware and DAL require session layer to exist. DAL requires database access (mock for now).

### Phase 3: Protected Pages

Build protected pages after DAL is ready.

1. **Dashboard layout** (`app/(dashboard)/layout.tsx`)
   - Fetch user data via DAL
   - Display user info in navigation

2. **Dashboard page** (`app/(dashboard)/page.tsx`)
   - Verify session
   - Render protected content

**Dependencies:** Requires DAL to be functional.

---

## Route Structure

The project uses Next.js route groups to separate authentication and dashboard concerns.

```
app/
├── (login)/                    # Route group - public auth pages
│   ├── login/
│   │   └── page.tsx          # Login page
│   ├── register/
│   │   └── page.tsx          # Register page
│   └── layout.tsx            # Auth-specific layout (no header/footer)
│
├── (dashboard)/               # Route group - protected pages
│   ├── dashboard/
│   │   └── page.tsx          # Protected dashboard
│   └── layout.tsx            # Dashboard layout with auth nav
│
├── page.tsx                  # Landing page (public)
└── layout.tsx                # Root layout
```

**Why Route Groups:** Route groups allow separate layouts for auth and dashboard sections without affecting URL paths. This provides clean separation of concerns.

---

## Security Considerations

### Defense in Depth

| Layer | Check Type | Purpose |
|-------|-----------|---------|
| Middleware | Optimistic (cookie-based) | Fast route-level protection |
| DAL | Secure (database-validated) | Data-level protection |
| Server Actions | Secure | Mutation protection |
| Route Handlers | Secure | API protection |

### Cookie Security

```typescript
cookieStore.set('session', session, {
  httpOnly: true,    // Prevents XSS access
  secure: true,     // HTTPS only in production
  sameSite: 'lax',  // CSRF protection
  expires: expiresAt,
  path: '/',
})
```

### Server-Only Code

All session and DAL functions must use the `server-only` package:

```typescript
import 'server-only'

export async function encrypt(payload: SessionPayload) {
  // This file can only be imported by server code
}
```

---

## Scalability Considerations

| Concern | At MVP | At Scale |
|---------|--------|----------|
| Session Storage | Stateless (JWT in cookie) | Consider database sessions for better revocation |
| Middleware | Simple route arrays | Role-based route maps |
| User Data | Mock database | Real database with proper indexing |
| Password Hashing | bcrypt | Consider Argon2 for enhanced security |

---

## Alternative Patterns Considered

### Auth Libraries (NextAuth/Auth.js)

**Why not for MVP:** The project requirements specify using custom server actions with useActionState. Auth libraries add abstraction overhead and are better suited for OAuth-heavy requirements.

**Future consideration:** When adding OAuth providers (Google, GitHub), integrate Auth.js v5 for provider handling while keeping custom session management.

### Database Sessions

**Why not for MVP:** Stateless JWT sessions are simpler to implement and work well for single-instance deployments. Database sessions provide better session revocation but add complexity.

**Future consideration:** Switch to database sessions when:
- Need session revocation (logout everywhere)
- Multi-instance deployment
- Track active sessions per user

---

## Sources

- **Next.js Official Documentation** — Authentication guide (2026-02-27): https://nextjs.org/docs/app/guides/authentication
- **WorkOS** — Next.js App Router Authentication Guide (2026): https://workos.com/blog/nextjs-app-router-authentication-guide-2026
- **Next.js Launchpad** — Auth.js v5 complete guide (2026-02-09): https://nextjslaunchpad.com/article/nextjs-authentication-authjs-v5-complete-guide-sessions-providers-route-protection
- **HashBuilds** — Next.js Middleware Authentication (2025): https://www.hashbuilds.com/articles/next-js-middleware-authentication-protecting-routes-in-2025

---

## Confidence Assessment

| Area | Confidence | Notes |
|------|------------|-------|
| Component boundaries | HIGH | Official Next.js recommended patterns |
| Data flow | HIGH | Matches official docs exactly |
| Build order | HIGH | Logical dependencies between layers |
| Security patterns | HIGH | Based on official security guidance |
| Route structure | HIGH | Matches project requirements |

---

## Research Gaps

- **Real database integration:** Research will need updating when switching from mock to real database
- **OAuth integration:** Not in scope for MVP but will need additional research for Auth.js integration
- **Password reset/email verification:** Deferred features that will require additional architecture decisions
