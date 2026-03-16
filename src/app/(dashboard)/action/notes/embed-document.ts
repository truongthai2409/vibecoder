"use server";

import { getSession } from "@/lib/session/session";
import {
  KnowledgeMetadata,
  getOpenAiEmbedding,
  upsertKnowledgeVector,
} from "@/lib/ai/ai";

type EmbedDocumentState = {
  error?: string;
  success?: boolean;
};

export async function embedDocumentAction(
  prevState: EmbedDocumentState,
  formData: FormData
): Promise<EmbedDocumentState> {
  const body = String(formData.get("text") ?? "");

  if (!body.trim()) {
    return { error: "Nội dung là bắt buộc" };
  }

  const title = String(formData.get("title") ?? "").trim();
  const sourceUrl = String(formData.get("sourceUrl") ?? "").trim();
  const user = await getSession();

  if (!user) {
    return { error: "Vui lòng đăng nhập" };
  }

  const embedding = await getOpenAiEmbedding(body);

  if (!embedding) {
    return { error: "Lỗi server" };
  }

  const metadata: KnowledgeMetadata = {
    title: title || "Untitled document",
    text: body,
    sourceUrl: sourceUrl || undefined,
    ownerId: user.id,
  };

  const saved = await upsertKnowledgeVector({
    embedding,
    metadata,
  });

  if (!saved) {
    return { error: "Lỗi server" };
  }

  return { success: true };
}
