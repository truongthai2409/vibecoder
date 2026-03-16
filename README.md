# 🧠 Personal Knowledge AI

A personal knowledge workspace where you can securely store notes and documents, then use AI to query, recall, and reason over your own data with fast, reliable responses.

## ✨ Key Features

- 📝 **Notes Management** — Create, edit, delete, and organize personal notes
- 📄 **Document Upload** — Upload PDF, TXT, DOCX documents for AI processing
- 🤖 **AI Knowledge Chat** — Ask questions about your knowledge base with RAG-powered answers
- 🔍 **Semantic Search** — Find information using natural language queries
- 🔐 **Secure Authentication** — Session-based auth with httpOnly cookies

## 🛠 Tech Stack

| Category | Technology |
|----------|-------------|
| **Framework** | Next.js 16 (App Router) |
| **Frontend** | React 19, TypeScript |
| **Styling** | TailwindCSS, MUI |
| **Backend** | Supabase (Auth, Database, Storage) |
| **AI** | OpenAI / LangChain, pgvector |
| **Vector DB** | Supabase pgvector |

## 📦 Prerequisites

- Node.js 18+
- npm or yarn or pnpm
- Supabase account (for backend services)

## 🚀 Quick Start

### 1. Clone and Install

```bash
git clone <repository-url>
cd react-19
npm install
```

### 2. Environment Variables

Create a `.env.local` file in the root directory:

```env
API_URL=http://localhost:3000/api
```

| Variable | Description | Required |
|----------|-------------|----------|
| `API_URL` | Backend API URL | ✅ Yes |
| `OPENAI_API_KEY` | OpenAI key for embeddings and LLM calls | ✅ Yes |
| `SUPABASE_URL` | Supabase project URL (for pgvector writes/reads) | ✅ Yes |
| `SUPABASE_SERVICE_ROLE_KEY` | Service role key used by server actions to write vectors | ✅ Yes |
| `SUPABASE_VECTOR_TABLE` | Table name for storing embeddings (defaults to `knowledge`) | ⚪ Recommended |

### 3. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to view the application.

## 📁 Project Structure

```
src/
├── app/                          # Next.js App Router
│   ├── (login)/                  # Route group - public auth pages
│   │   ├── action/               # Authentication server actions
│   │   │   ├── login.ts          # Login action
│   │   │   ├── register.ts       # Registration action
│   │   │   └── logout.ts         # Logout action
│   │   ├── login.tsx             # Login page
│   │   └── register/             # Register page
│   ├── (dashboard)/              # Route group - protected pages
│   │   ├── action/notes/         # Notes server actions
│   │   │   ├── create-note.ts    # Create note
│   │   │   ├── update-note.ts    # Update note
│   │   │   ├── delete-note.ts    # Delete note
│   │   │   ├── get-note.ts       # Get single note
│   │   │   └── get-notes.ts      # Get all notes
│   │   ├── dashboard/            # Dashboard pages
│   │   ├── notes/                # Notes pages
│   │   └── layout.tsx            # Dashboard layout with sidebar
│   ├── layout.tsx               # Root layout
│   └── page.tsx                 # Homepage
├── components/                   # React components
│   ├── home/                     # Homepage components
│   └── ui/                       # Shared UI components
├── lib/                          # Utility libraries
│   └── session.ts                # Session verification utilities
└── types/                        # TypeScript type definitions

middleware.ts                     # Route protection middleware
```

## 📜 Available Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start development server (localhost:3000) |
| `npm run build` | Create production build |
| `npm run start` | Start production server |
| `npm run lint` | Run ESLint on all files |

## 🏗 Architecture

For detailed technical architecture, see [docs/ARCHITECTURE.md](./docs/ARCHITECTURE.md).

### Route Groups

- **(login)** — Public routes for authentication (no auth required)
- **(dashboard)** — Protected routes requiring authentication

### Authentication Flow

```
Login Form → loginAction → API → httpOnly Cookies
                                            ↓
                               Middleware → Session Verify
                                            ↓
                                 Protected Routes
```

### Server Actions Pattern

This project uses React 19's `useActionState` for form handling:

```tsx
"use client";
import { useActionState } from "react";
import { loginAction } from "./action/login";

const [state, formAction, isPending] = useActionState(loginAction, initialState);
```

## 📚 API Reference

For complete server actions documentation, see [docs/API.md](./docs/API.md).

### Authentication Actions

| Action | Purpose |
|--------|---------|
| `loginAction` | Authenticate user, set session cookies |
| `registerAction` | Create new user account |
| `logoutAction` | Clear session, redirect to login |

### Notes Actions

| Action | Purpose |
|--------|---------|
| `createNoteAction` | Create a new note |
| `updateNoteAction` | Update existing note |
| `deleteNoteAction` | Delete a note |
| `getNote` | Fetch single note by ID |
| `getNotes` | Fetch all notes for user |

## 🔒 Security

- **httpOnly cookies** for token storage (prevents XSS)
- **secure flag** in production (HTTPS only)
- **sameSite: lax** for CSRF protection
- **Middleware protection** for all dashboard routes

## 🤝 Contributing

See [AGENTS.md](./AGENTS.md) for development guidelines and code style conventions.

### Code Style

- TypeScript for all files
- React 19 with `useActionState` for forms
- TailwindCSS preferred for styling
- Server Actions with `"use server"` directive
- Named exports preferred for components

### Branch Naming

```
feature/description
fix/description
docs/description
```

### Commit Convention

```
feat: add new feature
fix: fix bug description
docs: update documentation
refactor: code cleanup
```

## 📄 License

MIT License — see LICENSE file for details.

---

Built with ❤️ using Next.js, React 19, and Supabase.
