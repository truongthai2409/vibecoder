const OPENAI_EMBEDDING_URL = "https://api.openai.com/v1/embeddings";
const OPENAI_EMBEDDING_MODEL = "text-embedding-ada-002";

type OpenAiEmbeddingResponse = {
  data?: {
    embedding?: number[];
  }[];
};

export type KnowledgeRecord = {
  id: string;
  title: string;
  snippet: string;
  source_url?: string;
  score?: number;
};

export type KnowledgeMetadata = {
  title: string;
  text: string;
  sourceUrl?: string;
  ownerId: string;
};

export async function getOpenAiEmbedding(
  input: string
): Promise<number[] | undefined> {
  const apiKey = process.env.OPENAI_API_KEY;

  if (!apiKey) {
    return undefined;
  }

  try {
    const response = await fetch(OPENAI_EMBEDDING_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: OPENAI_EMBEDDING_MODEL,
        input,
      }),
    });

    if (!response.ok) {
      return undefined;
    }

    const body = (await response.json()) as OpenAiEmbeddingResponse;
    const embedding = body?.data?.[0]?.embedding;

    if (!Array.isArray(embedding)) {
      return undefined;
    }

    return embedding;
  } catch {
    return undefined;
  }
}

export async function upsertKnowledgeVector(params: {
  embedding: number[];
  metadata: KnowledgeMetadata;
}): Promise<boolean> {
  const supabaseUrl = process.env.SUPABASE_URL;
  const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseUrl || !supabaseKey) {
    return false;
  }

  const table = process.env.SUPABASE_VECTOR_TABLE ?? "knowledge";

  try {
    const response = await fetch(`${supabaseUrl}/rest/v1/${table}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        apikey: supabaseKey,
        Authorization: `Bearer ${supabaseKey}`,
        Prefer: "return=representation",
      },
      body: JSON.stringify([
        {
          embedding: params.embedding,
          metadata: params.metadata,
          owner_id: params.metadata.ownerId,
        },
      ]),
    });

    return response.ok;
  } catch {
    return false;
  }
}

export async function searchKnowledge(
  queryEmbedding: number[],
  ownerId: string,
  limit = 4
): Promise<KnowledgeRecord[]> {
  const supabaseUrl = process.env.SUPABASE_URL;
  const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseUrl || !supabaseKey) {
    return [];
  }

  try {
    const response = await fetch(`${supabaseUrl}/rpc/semantic_search`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        apikey: supabaseKey,
        Authorization: `Bearer ${supabaseKey}`,
      },
      body: JSON.stringify({
        query_embedding: queryEmbedding,
        match_count: limit,
        owner_id: ownerId,
      }),
    });

    if (!response.ok) {
      return [];
    }

    const results = (await response.json()) as KnowledgeRecord[];

    if (!Array.isArray(results)) {
      return [];
    }

    return results;
  } catch {
    return [];
  }
}
