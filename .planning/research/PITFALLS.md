# Pitfalls Research

**Domain:** Next.js 16 / React 19 Authentication Web Application
**Researched:** 2026-03-10
**Confidence:** HIGH

## Critical Pitfalls

### Pitfall 1: CVE-2025-29927 Middleware Authorization Bypass

**What goes wrong:**
Next.js applications using middleware for authorization checks can be bypassed by attackers who include a specially-crafted `x-middleware-subrequest` header. This allows unauthorized access to protected routes that should require authentication, exposing sensitive administrative routes and user data.

**Why it happens:**
Developers rely solely on middleware for access control, not realizing that the `x-middleware-subrequest` header can be manipulated to skip middleware execution entirely. This vulnerability affects Next.js versions prior to 12.3.5, 13.5.9, 14.2.25, and 15.2.3.

**How to avoid:**
1. Upgrade to patched Next.js versions (15.2.3+, 14.2.25+, 13.5.9+, 12.3.5+)
2. Add authentication/authorization checks directly in protected routes using Server Components
3. Create a Data Access Layer (DAL) with `verifySession()` that checks authentication close to the data
4. Never rely solely on middleware for security — treat middleware as an optimization, not a security boundary

**Warning signs:**
- Using middleware alone for route protection
- No auth checks in Server Components or Server Actions
- Protected routes only redirect in middleware without verifying session

**Phase to address:**
Phase 1 (Authentication Core) — must implement route-level auth checks from the start

---

### Pitfall 2: Treating Server Actions as Internal Functions

**What goes wrong:**
Server Actions appear to be internal JavaScript functions because they're imported and called like regular functions. Developers forget they're actually public HTTP POST endpoints that bypass middleware and can be invoked by anyone with network access. This leads to unauthenticated users executing sensitive operations like password resets, account deletions, or data mutations.

**Why it happens:**
The syntactic sugar of Server Actions (`"use server"`) creates an illusion of internal function calls. The developer experience makes it feel like calling a local function, hiding the fact that it's a network boundary.

**How to avoid:**
1. Always treat Server Actions as public API endpoints
2. Import and use `server-only` package to ensure session logic stays on server
3. Add authentication verification at the start of every Server Action
4. Add authorization checks (role verification) before any data mutation

```typescript
// Every Server Action should verify session
'use server'
import { verifySession } from '@/app/lib/dal'

export async function sensitiveAction(formData: FormData) {
  const session = await verifySession()
  if (!session) {
    return { error: 'Unauthorized' }
  }
  // Proceed with action
}
```

**Warning signs:**
- Server Actions without session verification
- Actions that mutate data without checking user permissions
- No error handling for unauthenticated requests in Server Actions

**Phase to address:**
Phase 1 (Authentication Core) — Server Actions must include auth from initial implementation

---

### Pitfall 3: Cookie Security Misconfiguration

**What goes wrong:**
Authentication tokens stored in cookies are vulnerable to XSS attacks, CSRF attacks, or token leakage. Users get logged out unexpectedly, sessions don't persist, or attackers steal tokens to impersonate users.

**Why it happens:**
1. Missing `httpOnly: true` — allows JavaScript access to tokens
2. Missing `secure: true` in production — tokens sent over unencrypted connections
3. Incorrect `sameSite` settings — causes CSRF vulnerabilities or login failures
4. Missing `expires` or `maxAge` — cookies persist indefinitely
5. Using `localStorage` instead of cookies for token storage

**How to avoid:**
Follow Next.js official cookie recommendations:

```typescript
cookieStore.set('session', session, {
  httpOnly: true,        // Prevents JavaScript access
  secure: true,         // HTTPS only in production
  expires: expiresAt,   // Session expiration
  sameSite: 'lax',     // CSRF protection while allowing navigation
  path: '/',           // Available across all routes
})
```

Always set cookies on the server, never client-side.

**Warning signs:**
- Tokens visible in browser DevTools Application tab
- Users staying logged in after closing browser (no expiration)
- CSRF attacks possible due to missing sameSite
- localStorage usage for authentication tokens

**Phase to address:**
Phase 1 (Authentication Core) — Cookie security is foundational

---

### Pitfall 4: Only Checking Authentication, Not Authorization

**What goes wrong:**
A user who can access `/dashboard` assumes they can access all dashboard features. Without role-based authorization, regular users can access admin functions, view other users' data, or perform actions outside their permissions.

**Why it happens:**
Developers confuse authentication ("who are you?") with authorization ("what can you do?"). They verify a user is logged in but never check if the user has permission for the specific action or data.

**How to avoid:**
1. Include user roles in session payload
2. Check roles in every Server Action before mutations
3. Use Server Components to conditionally render based on roles
4. Create a Data Access Layer that verifies both session AND permissions

```typescript
// In Server Action or Server Component
const session = await verifySession()
if (session.userRole !== 'admin') {
  return { error: 'Forbidden' }
}
```

**Warning signs:**
- All authenticated users can access same features
- No role differentiation in session payload
- UI shows/hides elements but doesn't block actual access

**Phase to address:**
Phase 1 (Authentication Core) — Roles should be part of initial session design

---

### Pitfall 5: No Input Validation in Forms

**What goes wrong:**
Forms accept any input without validation. This leads to:
- SQL injection if inputs are used in queries
- XSS if inputs are rendered without sanitization
- Weak passwords accepted
- Invalid emails causing downstream errors
- Unnecessary API calls with bad data

**Why it happens:**
Developers rely solely on HTML5 validation (`type="email"`, `required`) which is easily bypassed. Server Actions receive `FormData` and process it without schema validation.

**How to avoid:**
Use Zod for schema validation in every Server Action:

```typescript
import * as z from 'zod'

const LoginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
})

export async function loginAction(prevState, formData) {
  const validated = LoginSchema.safeParse({
    email: formData.get('email'),
    password: formData.get('password'),
  })
  
  if (!validated.success) {
    return { errors: validated.error.flatten().fieldErrors }
  }
  // Proceed with validated data
}
```

**Warning signs:**
- No Zod/Yup validation in Server Actions
- Direct usage of `formData.get()` without validation
- Generic error messages that don't indicate which field failed

**Phase to address:**
Phase 1 (Authentication Core) — Form validation is part of initial auth implementation

---

### Pitfall 6: Storing Sensitive Data in JWT/Session Payload

**What goes wrong:**
JWT or encrypted session cookies contain PII (email, phone, address) or sensitive data. Even though the cookie is encrypted, exposing it reveals user data. Additionally, large payloads increase cookie size, affecting performance.

**Why it happens:**
Developers store complete user objects in sessions for convenience, avoiding database lookups. This seems efficient but creates security and privacy risks.

**How to avoid:**
Store minimum required data in session:
- User ID (required for lookups)
- Role (required for authorization)
- Expiration timestamp

Never include in session:
- Passwords or password hashes
- Email addresses (unless necessary)
- Phone numbers
- Physical addresses
- Payment information

Fetch additional user data from database when needed.

**Warning signs:**
- Session cookies larger than 2KB
- User PII visible if session is decrypted
- Database not queried for user data after login

**Phase to address:**
Phase 1 (Authentication Core) — Session design should be secure from start

---

### Pitfall 7: Missing Session Expiration/Refresh

**What goes wrong:**
Users stay logged in indefinitely. If a token is stolen, the attacker has permanent access. Users can't be "logged out" without changing passwords. Long-lived sessions increase attack window.

**Why it happens:**
1. No `expires` or `maxAge` on session cookies
2. No session refresh mechanism
3. No "remember me" distinction from regular sessions

**How to avoid:**
1. Set reasonable session expiration (7 days is common)
2. Implement session refresh on user activity
3. Consider "remember me" checkbox with longer expiration
4. Provide logout functionality that deletes session cookie

```typescript
export async function createSession(userId: string) {
  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
  // Create session with expiration
}
```

**Warning signs:**
- No session expiration in cookie settings
- No logout functionality
- Users stay logged in after browser restart

**Phase to address:**
Phase 1 (Authentication Core) — Session lifecycle management is foundational

---

### Pitfall 8: Race Conditions in Authentication

**What goes wrong:**
Concurrent login requests, double-clicks on submit, or rapid form submissions cause:
- Duplicate user accounts
- Multiple sessions created
- Race conditions in database operations
- Tokens created with stale data

**Why it happens:**
No idempotency checks in Server Actions. Users click multiple times or network retries cause duplicate operations.

**How to avoid:**
1. Add idempotency keys to form submissions
2. Use database unique constraints (email must be unique)
3. Check for existing users before creating new accounts
4. Disable submit button during pending state using `useActionState`

```typescript
// In login/register Server Action
export async function registerAction(prevState, formData) {
  const email = String(formData.get('email'))
  
  // Check if user exists before creating
  const existing = await getUserByEmail(email)
  if (existing) {
    return { error: 'Email already registered' }
  }
  // Proceed with registration
}
```

**Warning signs:**
- No duplicate email check in registration
- Submit button can be clicked multiple times
- No loading state handling in forms

**Phase to address:**
Phase 1 (Authentication Core) — Form handling with useActionState prevents double-submission

---

### Pitfall 9: Exposing Backend Errors to Users

**What goes wrong:**
Server-side errors (database connection failures, validation errors, caught exceptions) are exposed directly to users. This reveals:
- Database schema information
- Internal file paths
- Technology stack details
- Business logic

**Why it happens:**
1. No error handling in Server Actions
2. Propagating raw error messages
3. Missing try-catch blocks

**How to avoid:**
1. Always wrap database calls in try-catch
2. Return generic error messages to users
3. Log detailed errors server-side only

```typescript
export async function loginAction(prevState, formData) {
  try {
    // Login logic
  } catch (error) {
    console.error('Login error:', error)  // Log details server-side
    return { error: 'Invalid credentials' }  // Generic message to user
  }
}
```

**Warning signs:**
- Stack traces visible in UI
- Database errors shown to users
- Internal paths exposed in error messages

**Phase to address:**
Phase 1 (Authentication Core) — Error handling pattern should be established early

---

### Pitfall 10: Redirect Timing Issues with Cookies

**What goes wrong:**
User logs in successfully but is not redirected to dashboard, or redirected but shows as logged out on first request. The cookie isn't set before the redirect executes.

**Why it happens:**
1. Calling `redirect()` after `cookies().set()` without awaiting properly
2. Redirect happens before cookie is written to response
3. Race condition between cookie setting and redirect

**How to avoid:**
1. Ensure cookie is set before redirecting
2. Use proper async/await pattern
3. Consider using Next.js `redirect()` from `next/navigation` in client components as fallback

```typescript
// Server Action
await createSession(user.id)
redirect('/dashboard')  // Cookie should be set before this
```

In some cases, you may need to delay the redirect or use a client-side redirect after confirming the session cookie is set.

**Warning signs:**
- Users need to refresh after login to see authenticated state
- Console warnings about headers already sent
- Intermittent "not logged in" behavior after login

**Phase to address:**
Phase 1 (Authentication Core) — Testing should verify cookie persistence across redirects

---

## Technical Debt Patterns

| Shortcut | Immediate Benefit | Long-term Cost | When Acceptable |
|----------|-------------------|----------------|-----------------|
| Skip Zod validation, use basic checks | Faster initial development | Security vulnerabilities, hard to extend | Never — validation is essential |
| Store complete user in session | Avoid database calls | Security risk, large cookies | Never — use user ID only |
| Use middleware only for auth | Simpler code | CVE-2025-29927 vulnerability | Only with route-level checks |
| Skip password hashing | Faster testing | Critical security flaw | Never |
| Hardcode session secret | No env setup | Security risk, predictable tokens | Never — use environment variables |
| Skip logout functionality | Less code | Users can't end sessions | Only for MVP, add before production |

---

## Integration Gotchas

| Integration | Common Mistake | Correct Approach |
|-------------|----------------|------------------|
| Database | Not hashing passwords before storing | Use bcrypt/argon2 with proper salt rounds |
| Auth Library | Not verifying library is compatible with Next.js 16 | Check runtime compatibility (Node.js vs Edge) |
| Cookies | Setting in client components | Always set on server using `cookies()` API |
| Session | Not using encrypted storage | Use Jose or iron-session for encryption |

---

## Performance Traps

| Trap | Symptoms | Prevention | When It Breaks |
|------|----------|------------|----------------|
| Large session payload | Large cookies, slow requests | Store only userId and role | At scale (10k+ users) |
| No session caching | Slow database queries | Use React `cache()` for session verification | At scale |
| Blocking auth checks | Slow page loads | Use optimistic checks in middleware, secure in data layer | Every scale |
| No connection pooling | Database connection errors | Configure connection pool | At moderate scale |

---

## Security Mistakes

| Mistake | Risk | Prevention |
|---------|------|------------|
| Storing tokens in localStorage | XSS steals tokens | Use httpOnly cookies |
| No CSRF protection | Cross-site request forgery | Use sameSite cookies |
| No rate limiting on login | Brute force attacks | Implement rate limiting |
| Not validating form input | Injection attacks | Use Zod validation |
| Storing passwords in plain text | Complete account compromise | Use bcrypt hashing |
| No HTTPS in production | Token interception | Use secure cookies |

---

## UX Pitfalls

| Pitfall | User Impact | Better Approach |
|---------|-------------|-----------------|
| No loading state during login | User doesn't know if submit worked | Use useActionState pending state |
| Generic "login failed" message | User doesn't know what to fix | Show specific error (email vs password) |
| No logout button visible | User can't end session | Always show logout in authenticated UI |
| Session expires without warning | User loses work unexpectedly | Show session timeout warning |
| No "remember me" option | Users must login frequently | Offer persistent session option |

---

## "Looks Done But Isn't" Checklist

- [ ] **Authentication:** Often missing route-level auth checks beyond middleware — verify Server Components call `verifySession()`
- [ ] **Server Actions:** Often missing session verification — verify every action checks authentication
- [ ] **Cookies:** Often missing httpOnly or secure flags — verify cookie configuration
- [ ] **Forms:** Often missing Zod validation — verify schema validation in Server Actions
- [ ] **Authorization:** Often only checks auth, not roles — verify role checks in mutations
- [ ] **Error Handling:** Often exposes backend errors — verify generic messages to users
- [ ] **Session:** Often stores too much data — verify minimal session payload

---

## Recovery Strategies

| Pitfall | Recovery Cost | Recovery Steps |
|---------|---------------|-----------------|
| CVE-2025-29927 exploited | HIGH | Upgrade Next.js, audit logs, force password reset |
| Tokens stolen (localStorage) | HIGH | Implement httpOnly cookies, force re-login |
| Session cookies missing flags | MEDIUM | Update cookie configuration, deploy |
| Missing auth in Server Actions | MEDIUM | Add verifySession() to all actions, audit |
| Passwords not hashed | CRITICAL | Hash existing passwords, audit logs |

---

## Pitfall-to-Phase Mapping

| Pitfall | Prevention Phase | Verification |
|---------|------------------|--------------|
| CVE-2025-29927 Middleware Bypass | Phase 1: Auth Core | Verify route-level auth in Server Components |
| Server Actions as Public Endpoints | Phase 1: Auth Core | Verify all actions call verifySession() |
| Cookie Security Misconfiguration | Phase 1: Auth Core | Verify cookie settings in DevTools |
| Authentication vs Authorization | Phase 1: Auth Core | Verify role checks in mutations |
| No Input Validation | Phase 1: Auth Core | Verify Zod schemas in Server Actions |
| Sensitive Data in Session | Phase 1: Auth Core | Verify session payload size and contents |
| Missing Session Expiration | Phase 1: Auth Core | Verify cookie has expires setting |
| Race Conditions | Phase 1: Auth Core | Verify duplicate check before mutations |
| Exposing Backend Errors | Phase 1: Auth Core | Verify generic error messages in UI |
| Redirect Timing Issues | Phase 1: Auth Core | Verify auth state persists after redirect |

---

## Sources

- Next.js Official Documentation: Authentication Guide (2026-02-27)
- CVE-2025-29927: Next.js Middleware Authorization Bypass (NVD, 2025)
- Checkmarx Zero: Critical CVE-2025-29927 Research
- WorkOS: Next.js App Router Authentication Guide 2026
- Makerkit: Next.js Server Actions Security — 5 Vulnerabilities
- Arcjet: Next.js Server Action Security
- JavaScript in Plain English: Next.js Authentication Biggest Mistakes
- Clerk: Next.js Session Management Solving NextAuth Issues 2025

---

*Pitfalls research for: Next.js 16 / React 19 Authentication Web Application*
*Researched: 2026-03-10*
