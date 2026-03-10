# AGENTS.md - Development Guidelines

## Commands

### Development
```bash
npm run dev        # Start development server
npm run build      # Production build
npm run start      # Start production server
```

### Linting
```bash
npm run lint       # Run ESLint on all files
```

### Testing
Currently no test framework is configured. To add tests:
```bash
npm install -D vitest @testing-library/react @testing-library/jest-dom
```

---

## Project Structure

```
src/
├── app/                    # Next.js App Router pages
│   ├── (login)/           # Route group - auth pages (no auth required)
│   │   ├── action/        # Server actions
│   │   ├── login.tsx      # Login page
│   │   └── register/      # Register page
│   ├── (dashboard)/       # Route group - authenticated pages
│   ├── page.tsx           # Homepage
│   └── layout.tsx         # Root layout
├── components/
│   ├── home/              # Homepage components (HeroSection, etc.)
│   └── ui/                # Shared UI components (AppButton, etc.)
└── types/                  # TypeScript type definitions
```

---

## Code Style Guidelines

### General
- Use **TypeScript** for all files (.ts, .tsx)
- Use **React 19** with `useActionState` for form handling
- Use **Next.js 16** App Router
- Use **TailwindCSS** for styling (preferred) + **MUI** for complex components
- **NO comments** unless explicitly requested

### Imports
- Use path aliases (`@/`) for internal imports
- Order imports: external → internal
- Example:
  ```typescript
  import { useState } from "react";
  import Image from "next/image";
  import Link from "next/link";
  import { HeroSection } from "@/components/home/HeroSection";
  ```

### Naming Conventions
- **Files**: camelCase for utilities, PascalCase for components
  - `heroSection.tsx` → `HeroSection.tsx`
  - `loginAction.ts` → stays camelCase (not a component)
- **Components**: PascalCase, named export preferred
  ```typescript
  export function HeroSection() { }
  ```
- **Server actions**: camelCase with `Action` suffix
  ```typescript
  export async function loginAction(prevState, formData) { }
  ```
- **Types**: PascalCase with `State`, `Props`, `Response` suffixes
  ```typescript
  type LoginState = { error?: string };
  type UserProps = { name: string };
  ```

### Server Actions
- Place in `app/(group)/action/` directory
- Use `"use server"` at top of file
- Return `{ error?: string }` for validation errors
- Use `redirect()` for successful navigation
- Example pattern:
  ```typescript
  "use server";
  import { redirect } from "next/navigation";

  type LoginState = { error?: string };

  export async function loginAction(
    prevState: LoginState,
    formData: FormData
  ): Promise<LoginState> {
    const email = String(formData.get("email") ?? "");
    // validate...

    try {
      const res = await fetch(`${process.env.API_URL}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      if (!res.ok) {
        return { error: "Invalid credentials" };
      }
    } catch {
      return { error: "Server error" };
    }

    redirect("/dashboard");
  }
  ```

### Forms with useActionState
- Client component with `"use client"`
- Use `useActionState(action, initialState)` pattern
- Handle `isPending` for loading state
- Display `state?.error` above form
- Example:
  ```typescript
  "use client";
  import { useActionState } from "react";
  import { loginAction } from "./action/login";

  const initialState = { error: undefined as string | undefined };

  export default function Login() {
    const [state, formAction, isPending] = useActionState(
      loginAction,
      initialState
    );

    return (
      <form action={formAction}>
        {state?.error && <p className="error">{state.error}</p>}
        <button disabled={isPending}>
          {isPending ? "Loading..." : "Submit"}
        </button>
      </form>
    );
  }
  ```

### TailwindCSS
- Use utility classes for layout, spacing, responsiveness
- Use `sm:`, `md:`, `lg:` breakpoints for responsive design
- Example: `className="flex flex-col gap-4 sm:flex-row"`
- Use semantic colors: `text-gray-900`, `bg-white`, `border-gray-300`
- Use `focus:ring-*` for accessibility

### Error Handling
- Never expose backend error details to UI
- Use generic messages: "Server error", "Invalid credentials"
- Log errors server-side only (never log passwords or tokens)
- Validate input before API calls

### Security
- Use httpOnly cookies for tokens
- Set `secure: true` when `NODE_ENV === "production"`
- Use `sameSite: "lax"` for cookies
- Never commit secrets - use environment variables

### Accessibility
- Use semantic HTML (`<section>`, `<label>`, `<button>`)
- Include `alt` text for images
- Use `focus:ring-*` for keyboard navigation
- Use `aria-label` where needed

---

## API Conventions

### Environment Variables
```env
API_URL=http://localhost:3000    # Backend API URL
```

### Cookie Names
- `access_token` - JWT access token
- `refresh_token` - JWT refresh token

### API Response Patterns
- Success: return data directly or redirect
- Error: `{ error: "User-friendly message" }`

---

## ESLint
The project uses ESLint with `eslint-config-next`. Run `npm run lint` before committing.
