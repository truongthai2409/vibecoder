"use server";

import { getSession } from "@/lib/session/session";
import { getOpenAiEmbedding, searchKnowledge, type KnowledgeRecord } from "@/lib/ai/ai";

export type SearchResult = {
  id: string;
  title: string;
  snippet: string;
  source_url?: string;
  score?: number;
};

export async function searchAction(
  prevState: { results?: SearchResult[]; error?: string },
  formData: FormData
): Promise<{ results?: SearchResult[]; error?: string }> {
  const query = String(formData.get("query") ?? "").trim();

  if (!query) {
    return { results: [], error: undefined };
  }

  const session = await getSession();

  if (!session) {
    return { error: "Unauthorized" };
  }

  try {
    const embedding = await getOpenAiEmbedding(query);

    if (!embedding) {
      return { error: "Failed to process query. Please check OpenAI API key." };
    }

    const results = await searchKnowledge(embedding, session.id, 10);

    return {
      results: results.map((r: KnowledgeRecord) => ({
        id: r.id,
        title: r.title,
        snippet: r.snippet,
        source_url: r.source_url,
        score: r.score,
      })),
    };
  } catch {
    return { error: "An error occurred while searching" };
  }
}
