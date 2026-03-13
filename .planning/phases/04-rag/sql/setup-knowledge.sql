-- ============================================================
-- RAG Pipeline Database Setup
-- Run these SQL commands in Supabase SQL Editor
-- ============================================================

-- Step 1: Enable pgvector extension
-- This enables vector operations in PostgreSQL
CREATE EXTENSION IF NOT EXISTS vector;

-- Step 2: Create knowledge table for storing embeddings
-- This table stores vector embeddings of document chunks
CREATE TABLE IF NOT EXISTS knowledge (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    owner_id TEXT NOT NULL,
    embedding vector(1536),
    metadata JSONB,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Step 3: Create indexes for efficient queries
-- Index on owner_id for filtering user's data
CREATE INDEX IF NOT EXISTS idx_knowledge_owner ON knowledge(owner_id);

-- Index for vector similarity search (IVFFlat algorithm)
-- Lists parameter should be tuned based on table size (100 is good for <1M rows)
CREATE INDEX IF NOT EXISTS idx_knowledge_embedding 
ON knowledge USING ivfflat (embedding vector_cosine_ops) 
WITH (lists = 100);

-- Step 4: Enable Row Level Security
ALTER TABLE knowledge ENABLE ROW LEVEL SECURITY;

-- Step 5: Create RLS policies
-- Users can only see their own knowledge entries
CREATE POLICY "Users can read own knowledge" ON knowledge
    FOR SELECT USING (auth.uid()::text = owner_id);

-- Users can insert their own knowledge entries
CREATE POLICY "Users can insert own knowledge" ON knowledge
    FOR INSERT WITH CHECK (auth.uid()::text = owner_id);

-- Users can delete their own knowledge entries
CREATE POLICY "Users can delete own knowledge" ON knowledge
    FOR DELETE USING (auth.uid()::text = owner_id);

-- Users can update their own knowledge entries
CREATE POLICY "Users can update own knowledge" ON knowledge
    FOR UPDATE USING (auth.uid()::text = owner_id);

-- Step 6: Create semantic_search RPC function
-- This function performs vector similarity search
-- Returns matching records with cosine similarity score
CREATE OR REPLACE FUNCTION semantic_search(
    query_embedding vector(1536),
    match_count INT DEFAULT 4,
    owner_id_text TEXT
)
RETURNS TABLE (
    id UUID,
    title TEXT,
    snippet TEXT,
    source_url TEXT,
    score FLOAT
)
LANGUAGE plpgsql
AS $$
BEGIN
    RETURN QUERY
    SELECT
        k.id,
        (k.metadata->>'title')::TEXT,
        (k.metadata->>'text')::TEXT,
        (k.metadata->>'sourceUrl')::TEXT,
        1 - (k.embedding <=> query_embedding) AS score
    FROM knowledge k
    WHERE k.owner_id = owner_id_text
    ORDER BY k.embedding <=> query_embedding
    LIMIT match_count;
END;
$$;

-- Step 7: Add processed_at column to documents table (if not exists)
-- This tracks whether a document has been processed through RAG
ALTER TABLE documents 
ADD COLUMN IF NOT EXISTS processed_at TIMESTAMPTZ;

-- ============================================================
-- Verification Queries
-- ============================================================

-- Check if knowledge table exists:
-- SELECT * FROM knowledge LIMIT 1;

-- Check if semantic_search function exists:
-- SELECT proname FROM pg_proc WHERE proname = 'semantic_search';

-- Test semantic_search (after inserting some data):
-- SELECT * FROM semantic_search(
--   gen_random_uuid()::vector(1536),  -- Replace with actual query embedding
--   4,                                 -- Number of results
--   'user-id-here'                     -- Owner ID
-- );
