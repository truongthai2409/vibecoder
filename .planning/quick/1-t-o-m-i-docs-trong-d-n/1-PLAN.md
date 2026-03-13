---
phase: quick-docs
plan: 01
type: execute
wave: 1
depends_on: []
files_modified: [README.md, docs/API.md, docs/ARCHITECTURE.md]
autonomous: true
requirements: []
user_setup: []
must_haves:
  truths:
    - "Developer can read README.md and understand what the project does"
    - "Developer can setup the project locally by following README instructions"
    - "New contributor can understand the architecture from docs/ARCHITECTURE.md"
    - "Developer knows what server actions exist from docs/API.md"
  artifacts:
    - path: "README.md"
      provides: "Project overview and setup guide"
      min_lines: 80
    - path: "docs/API.md"
      provides: "Server actions API reference"
      exports: ["Authentication actions", "Notes actions"]
    - path: "docs/ARCHITECTURE.md"
      provides: "Technical architecture documentation"
      contains: "Route groups, auth flow, RAG pipeline"
---

<objective>
Create essential project documentation for Personal Knowledge AI: comprehensive README, API reference, and architecture overview.

Purpose: Enable developers to setup, understand, and contribute to the project quickly.
Output: README.md (setup guide), docs/API.md (server actions reference), docs/ARCHITECTURE.md (technical architecture).
</objective>

<execution_context>
@./.opencode/get-shit-done/workflows/execute-plan.md
@./.opencode/get-shit-done/templates/summary.md
</execution_context>

<context>
@.planning/PROJECT.md
@.planning/ROADMAP.md
@.planning/STATE.md
@.agents/skills/vercel-react-best-practices/SKILL.md
@AGENTS.md

<interfaces>
<!-- Extracted from existing codebase structure -->
From src/app structure:
- Route groups: (login) for auth, (dashboard) for protected
- Server actions pattern: action/*.ts files with "use server"
- Auth utilities: src/lib/session.ts

From .planning/STATE.md:
- Phase 1 complete: Login/register with useActionState, session persistence via httpOnly cookies, protected routes via middleware
- Phase 2 in progress: Notes CRUD with server actions
</interfaces>
</context>

<tasks>

<task type="auto">
  <name>Task 1: Create comprehensive README.md</name>
  <files>README.md</files>
  <action>
Replace the default Next.js boilerplate README with project-specific documentation.
    
Structure:
1. Project title and description (from PROJECT.md)
2. Key features with emojis
3. Tech stack table
4. Quick start section with prerequisites, installation, and development commands
5. Project structure overview (app router structure, route groups)
6. Available scripts (dev, build, start, lint)
7. Environment variables (.env.local required variables)
8. Architecture overview (link to docs/ARCHITECTURE.md)
9. Contributing guidelines (follow AGENTS.md)
10. License (MIT)

Content sources:
- PROJECT.md for description and features
- ROADMAP.md for architecture overview
- AGENTS.md for development guidelines

Style: Use emojis for visual appeal, include code blocks for commands, use tables for tech stack.

Verify setup instructions match package.json scripts.
  </action>
  <verify>
    <automated>grep -q "Personal Knowledge AI" README.md && grep -q "Quick Start" README.md && grep -q "npm run dev" README.md</automated>
  </verify>
  <done>
README.md contains project description, features list, tech stack, setup instructions, project structure overview, and links to detailed docs. No Next.js boilerplate remains.
  </done>
</task>

<task type="auto">
  <name>Task 2: Create docs/API.md with server actions reference</name>
  <files>docs/API.md</files>
  <action>
Create docs directory if needed, then create comprehensive API documentation for all server actions.

Document each action with:
1. File path
2. Purpose
3. Input parameters (FormData fields)
4. Return type (success/error)
5. Usage example (code block)

Actions to document:
- Authentication: loginAction, registerAction, logoutAction
- Notes: createNote, updateNote, deleteNote, getNote, getNotes

For each action include:
- Server action file path
- FormData parameters with types
- Success redirect or return value
- Error cases and messages
- TypeScript interfaces used

Reference AGENTS.md for code style and patterns (useActionState for forms, error handling patterns).
  </action>
  <verify>
    <automated>test -f docs/API.md && grep -q "loginAction" docs/API.md && grep -q "createNote" docs/API.md</automated>
  </verify>
  <done>
docs/API.md exists with complete reference for all authentication and notes server actions, including parameters, return types, and usage examples.
  </done>
</task>

<task type="auto">
  <name>Task 3: Create docs/ARCHITECTURE.md with technical architecture</name>
  <files>docs/ARCHITECTURE.md</files>
  <action>
Create comprehensive architecture documentation explaining how the system works.

Sections:
1. **System Overview**
   - High-level architecture diagram (text-based)
   - Request flow from user to response
   
2. **Frontend Architecture**
   - Next.js App Router structure
   - Route groups: (login) vs (dashboard)
   - Server Components vs Client Components
   - useActionState form pattern
   
3. **Backend Architecture**
   - Server Actions pattern
   - Supabase integration (Auth, Database, Storage)
   - Authentication flow (cookies, middleware, session)
   
4. **Database Schema**
   - Users table
   - Notes table (from ROADMAP.md)
   - Future: Documents, embeddings
   
5. **Authentication & Authorization**
   - Session management (httpOnly cookies)
   - Middleware for protected routes
   - Session verification utilities
   
6. **Data Flow**
   - Auth: Login → Cookie → Middleware → Session Verify
   - Notes: Form → useActionState → Server Action → Supabase → Response
   
7. **Future Architecture**
   - RAG Pipeline overview
   - Document processing flow
   - Vector search architecture

Use diagrams in text (Mermaid syntax or ASCII) for visual clarity.
Link to relevant files (middleware, session utilities, server action patterns).
  </action>
  <verify>
    <automated>test -f docs/ARCHITECTURE.md && grep -q "Route groups" docs/ARCHITECTURE.md && grep -q "Authentication" docs/ARCHITECTURE.md</automated>
  </verify>
  <done>
docs/ARCHITECTURE.md exists with complete technical architecture, including frontend/backend structure, auth flow, database schema, and future RAG pipeline overview.
  </done>
</task>

</tasks>

<verification>
- All three documentation files exist and contain substantive content
- README.md is project-specific (not Next.js boilerplate)
- API.md documents all server actions found in codebase
- ARCHITECTURE.md explains system architecture with diagrams
- Documentation follows project conventions from AGENTS.md
- Links between documents are correct
</verification>

<success_criteria>
- [ ] README.md: Project-specific, comprehensive, setup instructions work
- [ ] docs/API.md: All server actions documented with examples
- [ ] docs/ARCHITECTURE.md: Complete architecture with diagrams
- [ ] Cross-references between documents work
- [ ] Documentation follows AGENTS.md conventions
</success_criteria>

<output>
After completion, create `.planning/quick/1-t-o-m-i-docs-trong-d-n/1-SUMMARY.md`
</output>