---
phase: 03-documents
plan: 01
subsystem: documents
tags: [supabase, storage, upload, documents]

# Dependency graph
requires:
  - phase: 02-notes
    provides: Notes management system with server actions pattern
provides:
  - Document upload server action (PDF, TXT, DOCX)
  - Document list server action
  - Document delete server action
  - Documents list page UI
  - Upload modal with drag-and-drop
affects: [RAG pipeline, chat]

# Tech tracking
tech-stack:
  added: [prisma, @supabase/supabase-js, @supabase/ssr]
  patterns: [server actions with useActionState, Supabase Storage, Supabase client for DB]

key-files:
  created:
    - prisma/schema.prisma - Document model
    - src/lib/supabase.ts - Supabase admin client
    - src/app/(dashboard)/action/documents/upload-document.ts
    - src/app/(dashboard)/action/documents/get-documents.ts
    - src/app/(dashboard)/action/documents/delete-document.ts
    - src/app/(dashboard)/documents/page.tsx
    - src/app/(dashboard)/documents/DocumentsList.tsx
    - src/app/(dashboard)/documents/UploadModal.tsx

key-decisions:
  - "Using Supabase client directly instead of Prisma for DB operations"
  - "Storage bucket requires manual creation in Supabase dashboard"

requirements-completed: [DOC-01, DOC-02, DOC-03, DOC-04]

# Metrics
duration: 15min
completed: 2026-03-13
---

# Phase 3 Plan 1: Document Upload System Summary

**Document upload system with Supabase Storage for PDF/TXT/DOCX files, metadata stored in database, user ownership enforced**

## Performance

- **Duration:** 15 min
- **Started:** 2026-03-13T09:20:00Z
- **Completed:** 2026-03-13T09:35:00Z
- **Tasks:** 3
- **Files modified:** 11

## Accomplishments
- Document upload server action with Supabase Storage integration
- Document list and delete server actions with ownership validation
- Documents page UI with table view and upload modal
- Drag-and-drop file upload with type validation (PDF, TXT, DOCX)
- Vietnamese UI text for all user-facing messages

## Task Commits

1. **Task 1: Add Document model to database schema** - Installed Prisma and configured Supabase client
2. **Task 2: Create document server actions** - Created upload, get, delete actions
3. **Task 3: Create documents list page** - Created UI with UploadModal and DocumentsList

**Plan metadata:** 06b1361 (feat(03-01): add document upload system)

## Files Created/Modified
- `prisma/schema.prisma` - Document model with user relation
- `prisma.config.ts` - Prisma configuration for Supabase
- `src/lib/supabase.ts` - Supabase admin client singleton
- `src/app/(dashboard)/action/documents/upload-document.ts` - Upload action
- `src/app/(dashboard)/action/documents/get-documents.ts` - List documents action
- `src/app/(dashboard)/action/documents/delete-document.ts` - Delete action
- `src/app/(dashboard)/documents/page.tsx` - Documents page server component
- `src/app/(dashboard)/documents/DocumentsList.tsx` - Client list component
- `src/app/(dashboard)/documents/UploadModal.tsx` - Upload modal with drag-drop

## Decisions Made
- Used Supabase client directly instead of Prisma for database operations due to Prisma connection issues with Supabase PostgreSQL connection pooler
- Storage bucket needs to be created manually in Supabase dashboard

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 3 - Blocking] Prisma database connection failed**
- **Found during:** Task 1 (Database schema setup)
- **Issue:** Prisma db push failed with "Tenant or user not found" - couldn't connect to Supabase PostgreSQL pooler
- **Fix:** Switched to using Supabase client directly (@supabase/supabase-js) for database and storage operations
- **Files modified:** Added src/lib/supabase.ts, modified server actions to use Supabase client
- **Verification:** Server actions compile and lint passes
- **Committed in:** 06b1361

---

**Total deviations:** 1 auto-fixed (1 blocking)
**Impact on plan:** Changed from Prisma to Supabase client approach. Core functionality preserved - document upload, list, delete all implemented. Storage bucket requires manual setup.

## Issues Encountered
- Supabase storage bucket creation blocked by RLS policy - requires manual creation in Supabase dashboard
- Database table creation requires manual SQL execution in Supabase dashboard

## User Setup Required

**Supabase manual configuration required.** See below:

### 1. Create Storage Bucket
- Go to Supabase Dashboard → Storage
- Create new bucket named `documents`
- Set as private (not public)
- Allowed MIME types: application/pdf, text/plain, application/vnd.openxmlformats-officedocument.wordprocessingml.document
- File size limit: 50MB

### 2. Create Database Table
Run in Supabase SQL Editor:
```sql
CREATE TABLE IF NOT EXISTS documents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id TEXT NOT NULL,
  file_name TEXT NOT NULL,
  file_path TEXT NOT NULL,
  file_type TEXT NOT NULL,
  file_size INTEGER,
  uploaded_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_documents_user_id ON documents(user_id);
```

### 3. Configure RLS Policies
```sql
-- Enable RLS
ALTER TABLE documents ENABLE ROW LEVEL SECURITY;

-- Users can only see their own documents
CREATE POLICY "Users can view own documents" ON documents
  FOR SELECT USING (auth.uid()::text = user_id);

-- Users can insert their own documents  
CREATE POLICY "Users can insert own documents" ON documents
  FOR INSERT WITH CHECK (auth.uid()::text = user_id);

-- Users can delete their own documents
CREATE POLICY "Users can delete own documents" ON documents
  FOR DELETE USING (auth.uid()::text = user_id);
```

## Next Phase Readiness
- Document upload system implemented, awaiting Supabase manual configuration
- Ready for RAG pipeline phase (documents will be embedded)
- Storage bucket and table setup required before full functionality

---
*Phase: 03-documents*
*Completed: 2026-03-13*
