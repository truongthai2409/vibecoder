# System Architecture

Frontend:
Next.js App Router

Backend:
Supabase (Auth + Database + Storage)

AI Stack:
LangChain
OpenAI Embeddings
Supabase pgvector

---

## RAG Pipeline

User Upload Document
        ↓
Text Extraction
        ↓
Chunking
        ↓
Embedding Generation
        ↓
Vector Storage (pgvector)
        ↓
User Question
        ↓
Vector Search
        ↓
Context Retrieval
        ↓
LLM Response