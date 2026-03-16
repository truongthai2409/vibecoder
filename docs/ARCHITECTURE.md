# 🏗 Architecture Documentation

This document provides a technical overview of Personal Knowledge AI's system architecture.

---

## System Overview

Personal Knowledge AI is a full-stack web application built on Next.js 16 with App Router, using Supabase for backend services (database, authentication, storage) and pgvector for AI-powered semantic search.

### High-Level Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                         Browser (Client)                         │
│  ┌───────────────┐  ┌───────────────┐  ┌───────────────────────┐ │
│  │   React 19    │  │  TailwindCSS  │  │    MUI Components    │ │
│  │  useActionState │ │   Styling   │  │   UI Library         │ │
│  └───────┬───────┘  └───────────────┘  └───────────────────────┘ │
└──────────┼────────────────────────────────────────────────────────┘
           │ Server Actions / RSC
           ▼
┌─────────────────────────────────────────────────────────────────┐
│                    Next.js 16 App Router                         │
│  ┌──────────────────┐  ┌──────────────────┐  ┌────────────────┐ │
│  │  Server Actions  │  │  Server Components │  │  Middleware   │ │
│  │  (Form Handler)  │  │  (Data Fetching)  │  │  (Auth Guard)  │ │
│  └────────┬─────────┘  └────────┬─────────┘  └────────┬───────┘ │
│           │                     │                      │         │
└───────────┼─────────────────────┼──────────────────────┼─────────┘
            │                     │                      │
            ▼                     ▼                      ▼
┌─────────────────────────────────────────────────────────────────┐
│                        Supabase Backend                          │
│  ┌──────────────┐  ┌──────────────┐  ┌────────────────────────┐ │
│  │  PostgreSQL  │  │  Supabase   │  │      pgvector          │ │
│  │  Database    │  │  Auth       │  │  Vector Search         │ │
│  └──────────────┘  └──────────────┘  └────────────────────────┘ │
│  ┌────────────────────────────────────────────────────────────┐ │
│  │                  Supabase Storage                          │ │
│  │              (Document Storage: PDF, TXT, DOCX)            │ │
│  └────────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────────┘
            │
            ▼
┌─────────────────────────────────────────────────────────────────┐
│                      External Services                           │
│  ┌─────────────────────────┐  ┌──────────────────────────────┐  │
│  │   OpenAI / LLM API      │  │   Embedding Service          │  │
│  │   (AI Responses)        │  │   (Vector Embeddings)       │  │
│  └─────────────────────────┘  └──────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────┘
```

### Request Flow

```
User Action
    │
    ▼
Form Submit (useActionState)
    │
    ▼
Server Action (validates input + auth)
    │
    ▼
API Call via httpOnly Cookie Auth
    │
    ▼
Supabase Backend (Database/Auth/Storage)
    │
    ▼
Response (redirect or error)
    │
    ▼
UI Update (error display or navigation)
```

---

## Frontend Architecture

### Next.js App Router Structure

```
src/app/
├── (login)/                 # Route group - public routes
│   ├── action/              # Server actions for auth
│   │   ├── login.ts         # Login server action
│   │   ├── register.ts      # Registration server action
│   │   └── logout.ts        # Logout server action
│   ├── login.tsx            # Login page (client component)
│   └── register/            # Register page directory
│       └── page.tsx         # Registration page
│
├── (dashboard)/             # Route group - protected routes
│   ├── action/notes/        # Notes server actions
│   │   ├── create-note.ts   # Create note action
│   │   ├── update-note.ts   # Update note action
│   │   ├── delete-note.ts   # Delete note action
│   │   ├── get-note.ts      # Fetch single note
│   │   └── get-notes.ts     # Fetch all notes
│   ├── dashboard/           # Dashboard pages
│   │   ├── page.tsx         # Main dashboard
│   │   └── settings/        # Settings page
│   ├── notes/               # Notes pages
│   │   ├── page.tsx         # Notes list
│   │   ├── new/             # Create new note
│   │   └── [id]/            # Dynamic note editor
│   └── layout.tsx           # Dashboard layout with sidebar
│
├── layout.tsx              # Root layout (fonts, metadata)
└── page.tsx                # Homepage (public)
```

### Route Groups

#### `(login)` Group — Public Routes

- **No authentication required**
- Contains login and registration pages
- Uses server actions for form handling
- Redirects authenticated users to dashboard

#### `(dashboard)` Group — Protected Routes

- **Requires authentication**
- All child routes protected by middleware
- Contains notes management, settings, etc.
- Layout fetches user session for display

### Server Components vs Client Components

| Type | When to Use | Example |
|------|-------------|---------|
| **Server Component** | Data fetching, static content, auth checks | Notes list, note page, layout |
| **Client Component** | Form state, interactivity, event handlers | Login form, note editor form |

**Server Component Pattern:**

```tsx
// Direct data fetching
import { getNotes } from "./action/notes/get-notes";

export default async function NotesPage() {
  const notes = await getNotes();
  return <NotesList notes={notes} />;
}
```

**Client Component Pattern:**

```tsx
"use client";
import { useActionState } from "react";
import { updateNoteAction } from "./action/notes/update-note";

export default function NoteEditor({ noteId }: { noteId: string }) {
  const [state, formAction, isPending] = useActionState(
    updateNoteAction.bind(null, noteId),
    { error: undefined }
  );
  // Interactive form handling
}
```

### useActionState Pattern

React 19's `useActionState` hook for form handling:

```tsx
const [state, formAction, isPending] = useActionState(
  serverAction,
  initialState
);

// state - return value from action (error/success)
// formAction - action to pass to <form action={formAction}>
// isPending - boolean for loading state
```

---

## Backend Architecture

### Server Actions Pattern

All mutations use Next.js Server Actions with the `"use server"` directive:

```tsx
"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";

export async function myAction(
  prevState: MyState,
  formData: FormData
): Promise<MyState> {
  // 1. Validate input
  const value = formData.get("field");
  if (!value) return { error: "Required" };

  // 2. Authenticate
  const cookieStore = await cookies();
  const token = cookieStore.get("access_token")?.value;
  if (!token) return { error: "Unauthorized" };

  // 3. Call backend API
  const res = await fetch(`${process.env.API_URL}/endpoint`, {
    method: "POST",
    headers: { 
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ value }),
  });

  // 4. Handle response
  if (!res.ok) {
    return { error: "Failed" };
  }

  // 5. Redirect on success
  redirect("/success");
}
```

### Supabase Integration

Personal Knowledge AI uses Supabase for:

| Service | Purpose |
|---------|---------|
| **Auth** | Email/password authentication, JWT tokens |
| **Database** | PostgreSQL for users, notes, documents |
| **Storage** | File uploads (PDF, TXT, DOCX) |
| **pgvector** | Vector embeddings for semantic search |

**Database Connection Flow:**

```
Server Action → API_URL/auth/me (token) → Supabase Auth
                                           → Validates JWT
                                           → Returns user data
```

### Authentication Flow

```
┌──────────────────────────────────────────────────────────────┐
│                    LOGIN FLOW                                 │
├──────────────────────────────────────────────────────────────┤
│  1. User submits login form                                   │
│     ↓                                                         │
│  2. loginAction validates email/password                      │
│     ↓                                                         │
│  3. Backend API authenticates with Supabase                    │
│     ↓                                                         │
│  4. Backend returns accessToken + refreshToken               │
│     ↓                                                         │
│  5. Server action sets httpOnly cookies:                      │
│     - access_token (httpOnly, secure, sameSite: lax)        │
│     - refresh_token (httpOnly, secure, sameSite: lax)        │
│     ↓                                                         │
│  6. Redirect to /dashboard                                    │
└──────────────────────────────────────────────────────────────┘

┌──────────────────────────────────────────────────────────────┐
│                 PROTECTED ROUTE FLOW                          │
├──────────────────────────────────────────────────────────────┤
│  1. User navigates to /dashboard/notes                        │
│     ↓                                                         │
│  2. Middleware checks for access_token cookie                │
│     ↓                                                         │
│  3. If missing → redirect to /login                     │
│     If present → allow request to proceed                    │
│     ↓                                                         │
│  4. Dashboard layout fetches user session                     │
│     ↓                                                         │
│  5. Server actions verify token via API                       │
│     ↓                                                         │
│  6. Render protected content                                  │
└──────────────────────────────────────────────────────────────┘
```

**Middleware Implementation:**

```typescript
// middleware.ts
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export function middleware(request: NextRequest) {
  const protectedRoutes = ["/dashboard", "/profile", "/admin"];
  const { pathname } = request.nextUrl;

  const isProtected = protectedRoutes.some((route) =>
    pathname.startsWith(route)
  );

  const token = request.cookies.get("access_token");

  if (isProtected && !token) {
    return NextResponse.redirect(
      new URL("/login", request.url)
    );
  }

  return NextResponse.next();
}
```

---

## Database Schema

### PostgreSQL Tables

#### Users

```sql
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email VARCHAR(255) UNIQUE NOT NULL,
  full_name VARCHAR(255),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

#### Notes

```sql
CREATE TABLE notes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  title VARCHAR(255) NOT NULL,
  content TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  
  INDEX idx_notes_user_id (user_id),
  INDEX idx_notes_created_at (created_at DESC)
);
```

#### Documents

```sql
CREATE TABLE documents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  file_name VARCHAR(255) NOT NULL,
  file_path VARCHAR(500) NOT NULL,
  file_type VARCHAR(50) NOT NULL,
  uploaded_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  
  INDEX idx_documents_user_id (user_id)
);
```

#### Document Chunks (for RAG)

```sql
CREATE TABLE document_chunks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  document_id UUID REFERENCES documents(id) ON DELETE CASCADE,
  content TEXT NOT NULL,
  embedding vector(1536), -- OpenAI ada-002 dimensions
  
  INDEX idx_chunks_document_id (document_id)
);
```

### Future: Vector Search

When the RAG pipeline is implemented:

```sql
-- Enable pgvector extension
CREATE EXTENSION IF NOT EXISTS vector;

-- Create index for similarity search
CREATE INDEX ON document_chunks 
USING ivfflat (embedding vector_cosine_ops)
WITH (lists = 100);

-- Semantic search query
SELECT content, 
       1 - (embedding <=> query_vector) as similarity
FROM document_chunks
ORDER BY embedding <=> query_vector
LIMIT 5;
```

---

## Authentication & Authorization

### Session Management

**Token Storage: httpOnly Cookies**

```typescript
// Set on login
cookieStore.set("access_token", data.accessToken, {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax",
  path: "/",
});

cookieStore.set("refresh_token", data.refreshToken, {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax",
  path: "/",
});
```

**Security Properties:**

| Property | Value | Purpose |
|----------|-------|---------|
| `httpOnly` | `true` | Prevents JavaScript access (XSS protection) |
| `secure` | `true` in production | HTTPS only |
| `sameSite` | `"lax"` | CSRF protection |
| `path` | `"/"` | Available on all routes |

### Session Verification

**middleware.ts** — Route-level protection

```typescript
const token = request.cookies.get("access_token");
if (isProtected && !token) {
  return NextResponse.redirect(new URL("/auth/login", request.url));
}
```

**lib/session.ts** — Action-level verification

```typescript
export async function getSession(): Promise<SessionUser | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get("access_token")?.value;
  if (!token) return null;

  const res = await fetch(`${process.env.API_URL}/auth/me`, {
    headers: { Authorization: `Bearer ${token}` },
  });

  return res.ok ? await res.json() : null;
}
```

---

## Data Flow

### Authentication Data Flow

```
┌─────────────────────────────────────────────────────────────────┐
│                   LOGIN FORM SUBMIT                             │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  Browser                                                         │
│    │                                                             │
│    │ FormData: { email, password }                              │
│    ▼                                                             │
│  Server Action (loginAction)                                    │
│    │                                                             │
│    │ 1. Validate: email && password required                    │
│    │ 2. POST to API: { email, password }                        │
│    ▼                                                             │
│  Backend API (/auth/login)                                      │
│    │                                                             │
│    │ 3. Supabase Auth verifies credentials                      │
│    │ 4. Returns: { accessToken, refreshToken }                  │
│    ▼                                                             │
│  Server Action                                                   │
│    │                                                             │
│    │ 5. Set httpOnly cookies                                    │
│    │ 6. redirect("/dashboard")                                  │
│    ▼                                                             │
│  Browser → Dashboard (protected route)                          │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

### Notes CRUD Data Flow

```
┌─────────────────────────────────────────────────────────────────┐
│                    CREATE NOTE                                   │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  Form Submit (useActionState)                                   │
│    │                                                             │
│    │ FormData: { title, content }                               │
│    ▼                                                             │
│  Server Action (createNoteAction)                               │
│    │                                                             │
│    │ 1. Validate: title required                               │
│    │ 2. Get token from httpOnly cookie                          │
│    │ 3. POST to API with Authorization header                    │
│    ▼                                                             │
│  Backend API (/notes)                                           │
│    │                                                             │
│    │ 4. Verify JWT token                                        │
│    │ 5. Create note in database                                 │
│    │ 6. Return: { id, title, content, createdAt, updatedAt }   │
│    ▼                                                             │
│  Server Action                                                   │
│    │                                                             │
│    │ 7. redirect(`/notes/${note.id}`)                          │
│    ▼                                                             │
│  Browser → Note Editor Page                                     │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

**READ Notes Flow:**

```
Server Component (notes/page.tsx)
    │
    │ await getNotes()
    ▼
Server Action (get-notes.ts)
    │
    │ 1. Get token from cookie
    │ 2. GET /notes with Authorization header
    ▼
Backend API → Database
    │
    │ Returns: Note[]
    ▼
Server Component renders Note[]
```

---

## Future Architecture

### RAG Pipeline (Phase 4)

```
┌─────────────────────────────────────────────────────────────────┐
│                    DOCUMENT UPLOAD                               │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  1. User uploads PDF/TXT/DOCX                                   │
│     ↓                                                           │
│  2. Store in Supabase Storage                                   │
│     ↓                                                           │
│  3. Trigger processing pipeline:                                │
│     a. Extract text from document                               │
│     b. Split into chunks (500-1000 tokens)                     │
│     c. Generate embeddings (OpenAI ada-002)                    │
│     d. Store chunks + embeddings in pgvector                   │
│     ↓                                                           │
│  4. Document ready for RAG queries                              │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│                    AI CHAT QUERY                                 │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  1. User asks question                                          │
│     ↓                                                           │
│  2. Generate embedding for question                             │
│     ↓                                                           │
│  3. Semantic search in pgvector                                 │
│     - Find similar document chunks                              │
│     - Include user's notes                                      │
│     ↓                                                           │
│  4. Construct prompt:                                           │
│     System: "Answer based on user's knowledge base"            │
│     Context: [retrieved chunks]                                │
│     User: [question]                                            │
│     ↓                                                           │
│  5. Send to LLM (OpenAI)                                        │
│     ↓                                                           │
│  6. Stream response to chat UI                                 │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

### Vector Search Architecture

```
User Question
    │
    ▼
Embedding Service (OpenAI)
    │
    ▼
Vector (1536 dimensions)
    │
    ▼
pgvector Similarity Search
    │
    ├── SELECT FROM document_chunks
    │   WHERE embedding <=> query_vector
    │   ORDER BY similarity
    │   LIMIT 5
    │
    ▼
Retrieved Context (top-k chunks)
    │
    ▼
Prompt Construction
    │
    ▼
LLM Response
```

---

## Performance Considerations

### Server-Side Rendering

- Server Components fetch data directly
- No client-side fetching for initial loads
- Reduces client bundle size

### Caching Strategy

| Data Type | Cache Strategy |
|-----------|----------------|
| User notes | Fresh per request (dynamic) |
| Static assets | Edge caching |
| Embeddings | Cached in pgvector |

### Bundle Optimization

- TailwindCSS for minimal CSS bundle
- MUI components loaded as needed
- Server Components reduce client JS

---

## Related Documentation

- [API Reference](./API.md) — Server actions documentation
- [README](../README.md) — Project overview and setup
- [AGENTS.md](../AGENTS.md) — Development guidelines

## Semantic AI Pipeline

The dashboard stores semantic vectors in Supabase pgvector so knowledge chat and other AI-assisted experiences can reason about user uploads and notes. Server actions in src/app/(dashboard)/action/notes pair with the helpers in src/lib/ai.ts to implement this pipeline end to end:

1. embedDocumentAction validates the payload, creates an OpenAI embedding (getOpenAiEmbedding), and writes the vector plus metadata into the table defined by SUPABASE_VECTOR_TABLE (default knowledge). Each insert also stores owner_id so queries remain scoped to the authenticated user.
2. searchKnowledge invokes the Supabase semantic_search RPC, passing the query embedding, a match_count, and the owner_id of the current session. Results are typed as KnowledgeRecord (title, snippet, optional source_url, ranking score) and returned by queryKnowledgeAction.
3. The UI uses useActionState to call these actions, display loading states, and surface either state?.error or the retrieved snippets.

Required environment variables:

| Variable | Purpose |
|----------|---------|
| OPENAI_API_KEY | OpenAI key used for creating embeddings |
| SUPABASE_URL | Base URL of the Supabase project |
| SUPABASE_SERVICE_ROLE_KEY | Service role key for writing/searching pgvector data |
| SUPABASE_VECTOR_TABLE | Table that holds embedding rows (defaults to knowledge) |

The Supabase table should expose at least embedding, metadata, owner_id, and created_at columns, and the semantic_search RPC should accept { query_embedding, match_count, owner_id } to limit results to the requesting user.
