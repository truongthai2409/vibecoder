# Requirements: Personal Knowledge AI
**Defined:** 2026-03-10

---

## Phase 1 — Authentication

AUTH-01 User can register with email/password  
AUTH-02 User can login with credentials  
AUTH-03 Session persists via cookies  
AUTH-04 Protected routes require authentication  
AUTH-05 User can logout

---

## Phase 2 — Notes System

NOTE-01 User can create notes  
NOTE-02 User can edit notes  
NOTE-03 User can delete notes  
NOTE-04 Notes belong to a user  
NOTE-05 Notes list loads quickly

---

## Phase 3 — Document System

DOC-01 User can upload documents  
DOC-02 Files stored in Supabase Storage  
DOC-03 Document metadata saved in database  
DOC-04 Documents linked to user

---

## Phase 4 — RAG Pipeline

RAG-01 Documents converted to text  
RAG-02 Text chunking pipeline  
RAG-03 Embeddings generated  
RAG-04 Embeddings stored in vector DB  
RAG-05 Semantic retrieval works

---

## Phase 5 — AI Chat

CHAT-01 User can ask AI questions  
CHAT-02 System retrieves relevant chunks  
CHAT-03 Context sent to LLM  
CHAT-04 AI generates response  
CHAT-05 Chat history stored

---

## Phase 6 — Improvements

UX-01 Streaming responses  
UX-02 Semantic search  
UX-03 Performance optimization