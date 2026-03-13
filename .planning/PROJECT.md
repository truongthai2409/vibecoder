# Personal Knowledge AI

## What This Is

Personal Knowledge AI is a knowledge management web application that allows users to store notes, upload documents, and interact with an AI assistant that can answer questions based on their personal knowledge base.

The application combines note-taking functionality with Retrieval-Augmented Generation (RAG) to enable contextual AI conversations using the user's own data.

Inspired by tools like Notion AI and ChatGPT with document memory.

---

## Core Value

Provide users with a private AI assistant that understands their personal notes and documents.

Users can:

- Write and organize notes
- Upload documents (PDF, TXT, DOCX)
- Ask AI questions based on their knowledge base
- Retrieve insights from stored information

---

## Key Features

### Notes System

Users can create, edit, delete, and organize personal notes.

### Document Upload

Users can upload documents which will be processed and stored for AI retrieval.

### AI Knowledge Chat

Users can ask questions and the AI will answer using their notes and uploaded documents as context.

### Semantic Search

Content is embedded and stored in a vector database to enable semantic search.

---

## Tech Stack

Frontend:

- Next.js (App Router)
- React 19
- TypeScript
- TailwindCSS
- MUI

Backend:

- Supabase (Database + Auth + Storage)
- Supabase pgvector (Vector database)

AI Stack:

- LangChain
- OpenAI / compatible LLM
- Embedding models

---

## System Architecture

User Data Flow:

User Note / Document  
↓  
Text Chunking  
↓  
Embedding Generation  
↓  
Vector Storage (pgvector)  
↓  
User Question  
↓  
Semantic Retrieval  
↓  
Context + Prompt  
↓  
LLM Response

---

## Requirements

### Active

- User authentication
- Notes CRUD system
- Document upload system
- Document text extraction
- Text chunking pipeline
- Embedding generation
- Vector storage using pgvector
- Semantic search
- AI chat interface
- RAG pipeline

### Out of Scope (Phase Later)

- Real-time collaboration
- Public knowledge sharing
- Mobile app
- Team workspace

---

## Context

- Next.js 16 App Router
- React 19 with useActionState
- TypeScript
- TailwindCSS (utility styling) + MUI (complex components)
- Server actions pattern for form handling
- httpOnly cookies for token storage
- Route groups: (login) for auth pages, (dashboard) for protected pages

## Constraints

- Next.js App Router only
- Cookie Security: httpOnly, secure in production, sameSite: lax — Required
- Supabase for backend services
- pgvector for embeddings
- RAG pipeline must support note + document sources

---

## Key Decisions


| Decision  | Reason                                 |
| --------- | -------------------------------------- |
| Supabase  | Simplifies database, auth, and storage |
| pgvector  | Native vector search                   |
| LangChain | Simplifies RAG pipeline                |
| Next.js   | Fullstack React framework              |


