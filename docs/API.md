# 📖 API Reference — Server Actions

This document provides a complete reference for all server actions in Personal Knowledge AI.

## Overview

This application uses Next.js Server Actions with React 19's `useActionState` hook for form handling. All server actions are defined with `"use server"` directive and handle both success and error states.

---

## Authentication Actions

### `loginAction`

Authenticates a user and sets session cookies.

**File:** `src/app/(login)/action/login.ts`

#### Purpose

Validates user credentials against the backend API, sets httpOnly cookies for session management, and redirects to the dashboard on success.

#### Input Parameters (FormData)

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `email` | string | ✅ Yes | User email address |
| `password` | string | ✅ Yes | User password |

#### Return Type

```typescript
type LoginState = {
  error?: string;
};

// On success: redirects to /dashboard
// On error: returns { error: "message" }
```

#### Error Cases

| Error Message | Condition |
|---------------|-----------|
| `"Lỗi cấu hình server"` | Missing `API_URL` environment variable |
| `"Email và mật khẩu là bắt buộc"` | Empty email or password fields |
| `"Invalid credentials"` | Backend returns 401/403 |
| `"Server error"` | Network or server-side error |

#### Usage Example

```tsx
"use client";
import { useActionState } from "react";
import { loginAction } from "./action/login";

const initialState = { error: undefined as string | undefined };

export default function LoginPage() {
  const [state, formAction, isPending] = useActionState(
    loginAction,
    initialState
  );

  return (
    <form action={formAction}>
      {state?.error && <p className="error">{state.error}</p>}
      <input name="email" type="email" required />
      <input name="password" type="password" required />
      <button type="submit" disabled={isPending}>
        {isPending ? "Logging in..." : "Login"}
      </button>
    </form>
  );
}
```

---

### `registerAction`

Creates a new user account.

**File:** `src/app/(login)/action/register.ts`

#### Purpose

Registers a new user, validates input, and redirects to login page on success.

#### Input Parameters (FormData)

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `fullName` | string | ✅ Yes | User's full name |
| `email` | string | ✅ Yes | User email address |
| `password` | string | ✅ Yes | Password (min 6 characters) |
| `confirmPassword` | string | ✅ Yes | Must match password |

#### Return Type

```typescript
type RegisterState = {
  error?: string;
};

// On success: redirects to /login?registered=true
// On error: returns { error: "message" }
```

#### Error Cases

| Error Message | Condition |
|---------------|-----------|
| `"Lỗi cấu hình server"` | Missing `API_URL` environment variable |
| `"Tất cả trường là bắt buộc"` | Any field is empty |
| `"Mật khẩu không khớp"` | Password and confirmPassword don't match |
| `"Mật khẩu phải có ít nhất 6 ký tự"` | Password length < 6 |
| `"Đăng ký thất bại. Vui lòng thử lại."` | Backend registration failed |
| `"Lỗi server"` | Network or server error |

#### Usage Example

```tsx
"use client";
import { useActionState } from "react";
import { registerAction } from "./action/register";

const initialState = { error: undefined as string | undefined };

export default function RegisterPage() {
  const [state, formAction, isPending] = useActionState(
    registerAction,
    initialState
  );

  return (
    <form action={formAction}>
      {state?.error && <p className="error">{state.error}</p>}
      <input name="fullName" required />
      <input name="email" type="email" required />
      <input name="password" type="password" required minLength={6} />
      <input name="confirmPassword" type="password" required />
      <button type="submit" disabled={isPending}>
        {isPending ? "Creating account..." : "Register"}
      </button>
    </form>
  );
}
```

---

### `logoutAction`

Clears session cookies and redirects to login page.

**File:** `src/app/(login)/action/logout.ts`

#### Purpose

Deletes access_token and refresh_token cookies, then redirects to the login page.

#### Input Parameters

None — this action requires no parameters.

#### Return Type

```typescript
// Always redirects to /login
// No return value
```

#### Usage Example

```tsx
import { logoutAction } from "./action/logout";

// In a Server Component, use as form action:
<form action={logoutAction}>
  <button type="submit">Logout</button>
</form>

// In a Client Component with useActionState:
"use client";
import { useActionState } from "react";
import { logoutAction } from "./action/logout";

export function LogoutButton() {
  const [, formAction] = useActionState(logoutAction, {});
  return (
    <form action={formAction}>
      <button type="submit">Logout</button>
    </form>
  );
}
```

---

## Notes Actions

### `createNoteAction`

Creates a new note for the authenticated user.

**File:** `src/app/(dashboard)/action/notes/create-note.ts`

#### Purpose

Validates input, authenticates user, creates note via backend API, and redirects to the note editor page.

#### Input Parameters (FormData)

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `title` | string | ✅ Yes | Note title (cannot be empty) |
| `content` | string | ❌ No | Note content/body |

#### Return Type

```typescript
type CreateNoteState = {
  error?: string;
  noteId?: string;
};

// On success: redirects to /notes/{noteId}
// On error: returns { error: "message" }
```

#### Error Cases

| Error Message | Condition |
|---------------|-----------|
| `"Tiêu đề là bắt buộc"` | Empty or whitespace-only title |
| `"Vui lòng đăng nhập"` | Missing access_token cookie |
| `"Tạo ghi chú thất bại"` | Backend returned error |
| `"Lỗi server"` | Network or server error |

#### Usage Example

```tsx
"use client";
import { useActionState } from "react";
import { createNoteAction } from "./action/notes/create-note";

const initialState = { error: undefined as string | undefined };

export default function NewNotePage() {
  const [state, formAction, isPending] = useActionState(
    createNoteAction,
    initialState
  );

  return (
    <form action={formAction}>
      {state?.error && <p className="error">{state.error}</p>}
      <input name="title" placeholder="Note title" required />
      <textarea name="content" placeholder="Note content..." />
      <button type="submit" disabled={isPending}>
        {isPending ? "Creating..." : "Create Note"}
      </button>
    </form>
  );
}
```

---

### `updateNoteAction`

Updates an existing note's title and content.

**File:** `src/app/(dashboard)/action/notes/update-note.ts`

#### Purpose

Validates input, authenticates user, updates note via backend API.

#### Input Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `noteId` | string | ✅ Yes | Note ID to update (passed as first argument) |
| `title` (FormData) | string | ✅ Yes | Updated title |
| `content` (FormData) | string | ❌ No | Updated content |

#### Return Type

```typescript
type UpdateNoteState = {
  error?: string;
  success?: boolean;
};

// On success: returns { success: true }
// On error: returns { error: "message", success: false }
```

#### Error Cases

| Error Message | Condition |
|---------------|-----------|
| `"Tiêu đề là bắt buộc"` | Empty or whitespace-only title |
| `"Vui lòng đăng nhập"` | Missing access_token cookie |
| `"Cập nhật thất bại"` | Backend returned error |
| `"Lỗi server"` | Network or server error |

#### Usage Example

```tsx
"use client";
import { useActionState } from "react";
import { updateNoteAction } from "./action/notes/update-note";

const initialState = { error: undefined as string | undefined };

export default function NoteEditor({ noteId }: { noteId: string }) {
  const [state, formAction, isPending] = useActionState(
    updateNoteAction.bind(null, noteId),
    initialState
  );

  return (
    <form action={formAction}>
      {state?.error && <p className="error">{state.error}</p>}
      {state?.success && <p className="success">Saved!</p>}
      <input name="title" defaultValue="Previous title" required />
      <textarea name="content" defaultValue="Previous content" />
      <button type="submit" disabled={isPending}>
        {isPending ? "Saving..." : "Save"}
      </button>
    </form>
  );
}
```

**Note:** Use `.bind(null, noteId)` to pass the noteId to the server action.

---

### `deleteNoteAction`

Deletes a note from the user's collection.

**File:** `src/app/(dashboard)/action/notes/delete-note.ts`

#### Purpose

Authenticates user, deletes note via backend API, and redirects to notes list.

#### Input Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `noteId` | string | ✅ Yes | Note ID to delete (first argument) |
| `_prevState` | DeleteNoteState | - | Previous state (unused) |

#### Return Type

```typescript
type DeleteNoteState = {
  error?: string;
  success?: boolean;
};

// On success: redirects to /notes
// On error: returns { error: "message", success: false }
```

#### Error Cases

| Error Message | Condition |
|---------------|-----------|
| `"Vui lòng đăng nhập"` | Missing access_token cookie |
| `"Xóa thất bại"` | Backend returned error |
| `"Lỗi server"` | Network or server error |

#### Usage Example

```tsx
"use client";
import { useActionState } from "react";
import { deleteNoteAction } from "./action/notes/delete-note";

export function DeleteNoteButton({ noteId }: { noteId: string }) {
  const [state, formAction, isPending] = useActionState(
    deleteNoteAction.bind(null, noteId),
    {}
  );

  return (
    <form action={formAction}>
      {state?.error && <p className="error">{state.error}</p>}
      <button 
        type="submit" 
        disabled={isPending}
        onClick={(e) => {
          if (!confirm("Are you sure?")) e.preventDefault();
        }}
      >
        {isPending ? "Deleting..." : "Delete"}
      </button>
    </form>
  );
}
```

---

### `getNote`

Fetches a single note by ID.

**File:** `src/app/(dashboard)/action/notes/get-note.ts`

#### Purpose

Server-side data fetching for a specific note. Used in Server Components.

#### Input Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `noteId` | string | ✅ Yes | Note ID to fetch |

#### Return Type

```typescript
type Note = {
  id: string;
  title: string;
  content: string;
  createdAt: string;
  updatedAt: string;
};

// On success: returns Note object
// On error: returns null
```

#### Behavior

- Returns `null` if user is not authenticated
- Returns `null` if note doesn't exist or user lacks access
- Returns `null` on network errors

#### Usage Example

```tsx
// In a Server Component (page.tsx)
import { getNote } from "./action/notes/get-note";

export default async function NotePage({ params }: { params: { id: string } }) {
  const note = await getNote(params.id);

  if (!note) {
    return <div>Note not found</div>;
  }

  return (
    <div>
      <h1>{note.title}</h1>
      <p>{note.content}</p>
    </div>
  );
}
```

---

### `getNotes`

Fetches all notes for the authenticated user.

**File:** `src/app/(dashboard)/action/notes/get-notes.ts`

#### Purpose

Server-side data fetching for all user notes. Used in Server Components for list views.

#### Input Parameters

None — automatically filters by authenticated user.

#### Return Type

```typescript
type Note = {
  id: string;
  title: string;
  content: string;
  createdAt: string;
  updatedAt: string;
};

// On success: returns Note[]
// On error: returns []
```

#### Behavior

- Returns empty array `[]` if user is not authenticated
- Returns notes ordered by most recent first (backend implementation)
- Returns empty array on network errors

#### Usage Example

```tsx
// In a Server Component (page.tsx)
import { getNotes } from "./action/notes/get-notes";

export default async function NotesPage() {
  const notes = await getNotes();

  if (notes.length === 0) {
    return <div>No notes yet. Create your first note!</div>;
  }

  return (
    <ul>
      {notes.map((note) => (
        <li key={note.id}>
          <a href={`/notes/${note.id}`}>
            <h2>{note.title}</h2>
            <span>{new Date(note.createdAt).toLocaleDateString()}</span>
          </a>
        </li>
      ))}
    </ul>
  );
}
```

---

## Semantic AI Actions

This feature set ships helper utilities in `src/lib/ai.ts` to call OpenAI embeddings, persist them into Supabase pgvector, and query the `semantic_search` RPC referenced in `docs/ARCHITECTURE.md`.

### `embedDocumentAction`

Creates an embedding for a note or uploaded document and upserts it into the pgvector table.

**File:** `src/app/(dashboard)/action/notes/embed-document.ts`

#### Purpose

Uses `getOpenAiEmbedding` to convert the submitted text into a dense vector, then writes the vector + metadata into the Supabase vector table (`SUPABASE_VECTOR_TABLE`, default `knowledge`) scoped by `owner_id`.

#### Input Parameters (FormData)

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `title` | string | ❌ No | Friendly label for the document |
| `text` | string | ✅ Yes | Full text that should be embedded |
| `sourceUrl` | string | ❌ No | Optional reference URL for the document |

#### Return Type

```typescript
type EmbedDocumentState = {
  error?: string;
  success?: boolean;
};

// On success: { success: true }
// On error: { error: "message" }
```

#### Error Cases

| Error Message | Condition |
|----------------|-----------|
| `"Nội dung là bắt buộc"` | `text` field is empty |
| `"Vui lòng đăng nhập"` | Session is missing |
| `"Lỗi server"` | Any OpenAI or Supabase request fails |

#### Usage Example

```tsx
"use client";
import { useActionState } from "react";
import { embedDocumentAction } from "./action/notes/embed-document";

const initial = { error: undefined as string | undefined };

export function DocumentUploader() {
  const [state, formAction, isPending] = useActionState(
    embedDocumentAction,
    initial
  );

  return (
    <form action={formAction}>
      {state?.error && <p className="error">{state.error}</p>}
      <input name="title" placeholder="Document title" />
      <textarea name="text" placeholder="Paste document text..." required />
      <input name="sourceUrl" placeholder="Source URL" />
      <button type="submit" disabled={isPending}>
        {isPending ? "Embedding..." : "Save to vector store"}
      </button>
    </form>
  );
}
```

### `queryKnowledgeAction`

Embeds a query string and calls the Supabase `semantic_search` RPC to surface semantic matches scoped to the current user.

**File:** `src/app/(dashboard)/action/notes/query-knowledge.ts`

#### Purpose

Translates the prompt into a vector (`getOpenAiEmbedding`) and fetches `KnowledgeRecord[]` hits via `searchKnowledge`. Results are returned verbatim so the dashboard can render snippets, titles, and source URLs.

#### Input Parameters (FormData)

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `prompt` | string | ✅ Yes | Free-text question or search query |

#### Return Type

```typescript
type SemanticSearchState = {
  error?: string;
  hits?: KnowledgeRecord[];
};

type KnowledgeRecord = {
  id: string;
  title: string;
  snippet: string;
  source_url?: string;
  score?: number;
};

// On success: { hits: KnowledgeRecord[] }
// On error: { error: "message" }
```

#### Error Cases

| Error Message | Condition |
|---------------|-----------|
| `"Nhập câu hỏi"` | Empty prompt |
| `"Vui lòng đăng nhập"` | Session missing |
| `"Lỗi server"` | Embedding or Supabase RPC fails |

#### Usage Example

```tsx
"use client";
import { useActionState } from "react";
import { queryKnowledgeAction } from "./action/notes/query-knowledge";

const initial = { error: undefined as string | undefined };

export function KnowledgeChat() {
  const [state, formAction, isPending] = useActionState(
    queryKnowledgeAction,
    initial
  );

  return (
    <form action={formAction}>
      {state?.error && <p className="error">{state.error}</p>}
      <input name="prompt" placeholder="Ask about your documents" required />
      <button type="submit" disabled={isPending}>
        {isPending ? "Searching..." : "Search"}
      </button>
      {state?.hits?.map((hit) => (
        <article key={hit.id}>
          <h3>{hit.title}</h3>
          <p>{hit.snippet}</p>
          {hit.source_url && <a href={hit.source_url}>{hit.source_url}</a>}
        </article>
      ))}
    </form>
  );
}
```

## Session Utilities

### `getSession`

Validates the current session and returns user info.

**File:** `src/lib/session.ts`

#### Purpose

Server-side utility to check if a user is authenticated and get their profile.

#### Return Type

```typescript
interface SessionUser {
  id: string;
  email: string;
  fullName?: string;
}

// On success: returns SessionUser
// On error: returns null
```

#### Usage Example

```tsx
import { getSession } from "@/lib/session";

export default async function ProfilePage() {
  const user = await getSession();

  if (!user) {
    redirect("/login");
  }

  return (
    <div>
      <h1>Welcome, {user.fullName || user.email}</h1>
    </div>
  );
}
```

---

### `requireSession`

Throws if user is not authenticated. Use for required auth flows.

**File:** `src/lib/session.ts`

#### Purpose

Server-side utility that enforces authentication. Throws "Unauthorized" error if not authenticated.

#### Return Type

```typescript
// On success: returns SessionUser
// On error: throws Error("Unauthorized")
```

#### Usage Example

```tsx
import { requireSession } from "@/lib/session";

export default async function ProtectedPage() {
  // This will throw if not authenticated
  const user = await requireSession();

  return <div>Protected content for {user.email}</div>;
}
```

---

### `getToken`

Returns the current access token for direct API calls.

**File:** `src/lib/session.ts`

#### Purpose

Get the raw JWT token for custom API calls or WebSocket authentication.

#### Return Type

```typescript
// On success: returns string (JWT token)
// On error: returns null
```

#### Usage Example

```tsx
import { getToken } from "@/lib/session";

export default async function CustomApiCall() {
  const token = await getToken();

  if (!token) {
    return null;
  }

  const res = await fetch("/api/custom", {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  return res.json();
}
```

---

## Error Handling Best Practices

### Client Components

Always display errors to the user with clear messaging:

```tsx
const [state, formAction, isPending] = useActionState(loginAction, initialState);

// Display error above form
{state?.error && (
  <div className="p-4 bg-red-100 text-red-700 rounded" role="alert">
    {state.error}
  </div>
)}
```

### Server Components

Use graceful fallbacks instead of throwing:

```tsx
const notes = await getNotes();

// Handle empty state gracefully
if (notes.length === 0) {
  return <EmptyState />;
}
```

---

## Security Notes

1. **Never expose tokens to client code** — All token handling is server-side only
2. **httpOnly cookies** — Tokens stored in httpOnly cookies prevent XSS attacks
3. **Secure in production** — `secure: true` flag set when `NODE_ENV === "production"`
4. **sameSite: lax** — Protects against CSRF attacks
5. **Server-side validation** — All actions validate authentication before processing
