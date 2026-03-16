"use server";

import { getSession } from "@/lib/session/session";
import { getOpenAiEmbedding, KnowledgeRecord, searchKnowledge } from "@/lib/ai/ai";

type SemanticSearchState = {
  error?: string;
  hits?: KnowledgeRecord[];
};

export async function queryKnowledgeAction(
  prevState: SemanticSearchState,
  formData: FormData
): Promise<SemanticSearchState> {
  const prompt = String(formData.get("prompt") ?? "");

  if (!prompt.trim()) {
    return { error: "Nhập câu hỏi" };
  }

  const user = await getSession();

  if (!user) {
    return { error: "Vui lòng đăng nhập" };
  }

  const embedding = await getOpenAiEmbedding(prompt);

  if (!embedding) {
    return { error: "Lỗi server" };
  }

  const hits = await searchKnowledge(embedding, user.id);

  return { hits };
}
