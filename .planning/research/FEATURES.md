# Feature Landscape

**Domain:** Authentication Web Application  
**Researched:** 2026-03-10  
**Project:** Next.js 16 / React 19 Authentication System

## Executive Summary

Authentication systems have a well-established feature taxonomy. **Table stakes** include email/password registration, login, session management via secure cookies, and protected routes. These are non-negotiable for any product that stores user data. **Differentiators** include OAuth/social logins, passwordless authentication, MFA, and enterprise features like SSO. **Anti-features** are features that appear tempting but cause security debt or scope creep: custom cryptography, client-only auth checks, or building auth from scratch instead of using established libraries.

The key insight from 2026 auth landscape research: authentication is **infrastructure, not a feature**. Building it yourself requires defense-in-depth across multiple layers (middleware, server components, data access layer). For a greenfield MVP, start with table stakes and defer differentiators until validated.

---

## Table Stakes

Features users expect. Missing these = product feels broken or insecure. These form the minimum viable authentication system.

| Feature | Why Expected | Complexity | Notes |
|---------|--------------|------------|-------|
| **Email/password registration** | Every auth system needs a way to create accounts | Medium | Requires password strength validation, email format validation, duplicate email prevention |
| **Email/password login** | Core authentication mechanism | Medium | Must handle failed attempts gracefully, provide clear error messages |
| **Session persistence (httpOnly cookies)** | Users expect to stay logged in across browser sessions | Low | httpOnly prevents XSS token theft; secure in production; sameSite: lax recommended |
| **Protected routes** | Users expect dashboard/content only accessible when logged in | Low | Must work at middleware level (proxy.ts in Next.js 16) for edge compatibility |
| **Server-side form validation** | Client validation is UX only; server validation is security | Low | Use Zod or similar for schema validation |
| **Logout functionality** | Users expect ability to end session | Low | Must clear session cookie completely |
| **Password hashing** | Never store plaintext passwords | Low | Use bcrypt or Argon2; never implement custom hashing |
| **Basic rate limiting** | Prevents brute-force attacks on login/register | Medium | Apply to auth endpoints; can start simple (e.g., in-memory for MVP) |
| **Session validation on every request** | Security boundary must be enforced server-side | Medium | Defense-in-depth: validate in middleware + server components + data access layer |

### Table Stakes Dependencies

```
Email/Password Registration → Password Hashing → User Record Creation
Email/Password Login → Session Creation → httpOnly Cookie Set
Session Cookie → Middleware Validation → Protected Routes Access
Protected Routes → Server Component Auth Check → Dashboard Content
```

---

## Differentiators

Features that set products apart. Not expected, but valued. These become relevant once table stakes are validated and the product has users who need advanced capabilities.

| Feature | Value Proposition | Complexity | Notes |
|---------|-------------------|------------|-------|
| **OAuth / Social login (Google, GitHub)** | Reduces friction; users avoid creating new passwords | Medium | Auth.js/NextAuth v5 simplifies implementation; requires provider credentials |
| **Passwordless / Magic link authentication** | Eliminates password fatigue; phishing-resistant | Medium | Requires email sending infrastructure (e.g., Resend, SendGrid) |
| **Multi-factor authentication (MFA/2FA)** | Security-critical for apps with sensitive data | High | TOTP apps, SMS (less secure), or backup codes |
| **Passkeys (WebAuthn)** | The 2026 standard for phishing-resistant authentication | High | Hardware-backed; supported by modern browsers; gaining mainstream adoption |
| **Email verification** | Confirms user owns the email address | Medium | Prevents spam accounts; required for many products |
| **Password reset flow** | Essential when users forget passwords | Medium | Requires secure token-based flow with expiration |
| **Account lockout** | Prevents brute-force attacks | Low | Lock after N failed attempts; require cooldown or password reset to unlock |
| **Multiple session management** | Users want to see/manage active sessions | Medium | List sessions, revoke individual sessions |
| **Session timeout / refresh** | Security practice for long-lived sessions | Medium | Refresh tokens for extended sessions; shorter access token lifetimes |
| **Role-based access control (RBAC)** | Different user types need different permissions | High | Admin, editor, viewer roles; requires database schema changes |
| **Activity logging / audit trails** | Compliance and security monitoring | Medium | Log login attempts, password changes, sensitive actions |
| **SSO / SAML for enterprise** | Required for B2B / enterprise sales | Very High | Complex integration; often deferred to third-party auth providers |
| **Directory sync (SCIM)** | Enterprise user provisioning | Very High | Usually handled by auth provider (Okta, WorkOS) |

### Differentiators Dependencies

```
OAuth Login → Requires Provider Credentials → May Need Account Linking Logic
MFA → Requires TOTP Library → Requires User Enrollment UI
Password Reset → Requires Email Infrastructure → Requires Token Generation + Expiration
RBAC → Requires Role Schema → Requires Permission Checks Throughout App
SSO → Requires SAML/OIDC → Usually Deferred to Auth Provider
```

---

## Anti-Features

Features to explicitly **NOT** build in an MVP. These either introduce security risks, scope creep, or are better handled by specialized tools.

| Anti-Feature | Why Avoid | What to Do Instead |
|--------------|-----------|-------------------|
| **Custom password hashing algorithms** | Crypto is hard to get right; rolling your own is a security risk | Use bcrypt, Argon2, or scrypt via established libraries |
| **Client-only authentication checks** | Easily bypassed; not a real security boundary | Always validate session on server; client checks are UX only |
| **Building auth from scratch** | Authentication has dozens of edge cases; reinventing causes security debt | Use Auth.js, WorkOS, or similar established library |
| **Storing tokens in localStorage** | Vulnerable to XSS attacks | Use httpOnly cookies exclusively |
| **No session expiration** | Session hijacking risk with no recourse | Implement reasonable session lifetimes; offer "remember me" carefully |
| **No rate limiting** | Exposes login/register to brute-force and abuse | Apply rate limits even if basic (e.g., 10 attempts per minute per IP) |
| **Email enumeration on login/register** | Reveals which emails exist in your system | Always return generic error messages ("Invalid credentials or email not found") |
| **Password requirements that are too complex** | Users hate complex rules; causes password reuse | Follow modern guidance: 8+ characters, allow all char types, don't mandate rotation |
| **Implementing your own OAuth flows** | OAuth has subtle security requirements; easy to get wrong | Use Auth.js or similar that handles OAuth securely |
| **Building a "password manager" feature** | Out of scope; dedicated password managers do this better | Recommend users use password managers |

---

## MVP Recommendation

For a greenfield Next.js 16 / React 19 authentication MVP, prioritize in this order:

### Phase 1: Table Stakes (Ship First)

1. **User registration** — Email/password with server-side validation
2. **User login** — With generic error messages (never reveal if email exists)
3. **Session management** — httpOnly cookies with JWT or database sessions
4. **Protected routes** — Middleware + server component validation
5. **Logout** — Clear session completely

**Skip for now:** Rate limiting can start basic; password reset is valuable but deferrable; email verification deferrable depending on product.

### Phase 2: Differentiators (After Validation)

Once the product has users and you've validated the core value proposition:

1. **OAuth (Google/GitHub)** — Lowers signup friction significantly
2. **Password reset flow** — Users will inevitably need it
3. **Email verification** — If your product requires verified emails

### Phase 3: Advanced (If Needed)

These are expensive to build and maintain; often better to use third-party providers:

- MFA/2FA
- Passkeys
- RBAC beyond simple roles
- Enterprise SSO

---

## Feature Dependencies Summary

```
┌─────────────────────────────────────────────────────────────────┐
│                      MVP AUTH FEATURES                          │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ┌──────────────┐     ┌──────────────┐     ┌──────────────┐    │
│  │  Registration │────▶│  Login      │────▶│  Protected   │    │
│  │  (email/pwd)  │     │  (email/pwd) │     │  Routes      │    │
│  └──────────────┘     └──────────────┘     └──────────────┘    │
│         │                    │                    │           │
│         ▼                    ▼                    ▼           │
│  ┌──────────────┐     ┌──────────────┐     ┌──────────────┐    │
│  │   Password   │     │   Session    │     │  Server      │    │
│  │   Hashing    │     │   Cookie     │     │  Validation  │    │
│  └──────────────┘     └──────────────┘     └──────────────┘    │
│                                                                 │
├─────────────────────────────────────────────────────────────────┤
│  DEFER TO V2:                                                  │
│  • OAuth/Social login                                          │
│  • Password reset                                              │
│  • Email verification                                          │
│  • MFA/Passkeys                                                │
│  • RBAC                                                        │
│  • Enterprise SSO                                              │
└─────────────────────────────────────────────────────────────────┘
```

---

## Sources

- Next.js Official Documentation: Authentication Guide (2026) — HIGH confidence
- Auth.js v5 Documentation — HIGH confidence
- WorkOS: Top 5 Authentication Solutions for Next.js (2026) — HIGH confidence
- Security Boulevard: Complete Guide to Authentication Implementation (2026) — MEDIUM confidence
- CVE-2025-29927 vulnerability advisory (Next.js middleware bypass) — HIGH confidence
- MVP Development: 10 Must-Haves (2026) — MEDIUM confidence
