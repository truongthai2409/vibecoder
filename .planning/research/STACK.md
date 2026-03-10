# Technology Stack

**Project:** React 19 Web Application - Authentication
**Researched:** March 2026
**Confidence:** HIGH

## Recommended Stack

### Core Authentication

| Technology | Version | Purpose | Why |
|------------|---------|---------|-----|
| **next-auth** (Auth.js v5) | `5.0.0-beta.28` | Authentication framework | App Router-native, single `auth()` function works everywhere (server components, route handlers, proxy, server actions). Beta but recommended over v4 for Next.js 16. |
| **bcryptjs** | `^3.0.3` | Password hashing | Pure JavaScript, zero dependencies, works in Edge Runtime. Preferred over native `bcrypt` package. |
| **jose** | `^6.2.1` | JWT handling | Edge-compatible, uses Web Crypto API. Required for middleware/proxy.ts JWT verification. |

### Form Validation

| Technology | Version | Purpose | Why |
|------------|---------|---------|-----|
| **zod** | `^4.3.6` | Schema validation | TypeScript-first, zero dependencies, integrates with Server Actions. Use v3.25.x for stability if v4 causes issues. |

### Server-Side Protection

| Technology | Version | Purpose | Why |
|------------|---------|---------|-----|
| **server-only** | `^0.0.1` | Server code protection | Marker package that prevents accidental client-side imports of server-only code. Build-time error if leaked. |

### Database Adapter (when needed)

| Technology | Version | Purpose | When to Use |
|------------|---------|---------|-------------|
| **@auth/prisma-adapter** | `^2.0.0` | Prisma integration | When using PostgreSQL/MySQL with Prisma ORM |
| **@auth/dynamodb-adapter** | `^2.0.0` | DynamoDB integration | When using AWS DynamoDB for session storage |

## Installation

```bash
# Core authentication packages
npm install next-auth@beta bcryptjs jose

# Form validation
npm install zod

# Server-side protection
npm install server-only

# Development dependencies
npm install -D @types/bcryptjs
```

## Environment Variables

```env
# Auth.js / NextAuth
AUTH_SECRET=your-random-secret-at-least-32-chars
AUTH_URL=http://localhost:3000

# Custom credentials auth (if not using OAuth)
JWT_SECRET=your-jwt-secret-key
JWT_REFRESH_SECRET=your-refresh-secret
ACCESS_TOKEN_EXPIRY=15m
REFRESH_TOKEN_EXPIRY=7d

# Database (when adding persistence)
DATABASE_URL=postgresql://user:password@localhost:5432/mydb
```

## Alternatives Considered

| Category | Recommended | Alternative | Why Not |
|----------|-------------|-------------|---------|
| Auth library | Auth.js v5 (next-auth@beta) | Custom JWT implementation | Auth.js provides OAuth, CSRF protection, session management out of the box. Custom JWT requires building all this from scratch. |
| Auth library | Auth.js v5 (next-auth@beta) | NextAuth v4 (stable) | v4 requires separate APIs (`getServerSession`, `useSession`, `SessionProvider`). v5's `auth()` is unified. |
| Password hashing | bcryptjs | bcrypt (native) | Native `bcrypt` requires node-gyp build, may fail in some environments. bcryptjs is pure JS with identical API. |
| JWT handling | jose | jsonwebtoken | jsonwebtoken uses Node.js crypto, incompatible with Edge Runtime (middleware/proxy.ts). jose uses Web Crypto API. |
| Form validation | zod | Yup / Joi | zod has first-class TypeScript support, integrates with Server Actions, zero dependencies. |

## What NOT to Use

### jsonwebtoken
- Uses Node.js `crypto` module, incompatible with Edge Runtime
- Middleware/proxy.ts runs in Edge Runtime — JWT verification will fail
- Use `jose` instead

### bcrypt (native)
- Requires native compilation (node-gyp)
- Causes build issues in some environments (Vercel, Docker)
- Use `bcryptjs` for identical API with pure JavaScript

### NextAuth v4
- Designed for Pages Router, not App Router
- Requires multiple APIs: `getServerSession`, `useSession`, `SessionProvider`
- Use v5 (beta) for unified `auth()` function

### Client-only auth checks
- `useSession()` is for UI (showing/hiding elements), not security
- Always verify in Server Components, Server Actions, or Data Access Layer
- Middleware/proxy.ts is optimization, not security boundary

## Architecture Notes

### Next.js 16 Specifics

1. **proxy.ts** — Middleware renamed in Next.js 16. Use for initial request interception, not heavy auth logic.

2. **Defense-in-depth** — Verify authentication at multiple layers:
   - proxy.ts (fast initial check)
   - Server Components (auth() call)
   - Server Actions (before mutations)
   - Data Access Layer (verifySession())

3. **React 19 Server Actions** — Use `useActionState` for form handling with auth flows.

4. **httpOnly cookies** — Required for secure token storage. Set in Server Actions after successful authentication.

### CVE-2025-29927 Mitigation
- March 2025 vulnerability bypassed middleware-only auth
- Always verify auth at data access layer, not just proxy
- Upgrade to Next.js 15.2.3+ if on older versions

## Sources

- Auth.js v5: https://authjs.dev/ (official docs)
- Next.js Authentication Guide: https://nextjs.org/docs/app/guides/authentication (official)
- bcryptjs npm: https://www.npmjs.com/package/bcryptjs (v3.0.3)
- jose npm: https://www.npmjs.com/package/jose (v6.2.1)
- Zod: https://zod.dev/ (v4.3.6)
- CVE-2025-29927: Next.js security advisory (March 2025)
