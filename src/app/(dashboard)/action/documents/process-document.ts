"use server";

import { cookies } from "next/headers";
import { supabaseAdmin } from "@/lib/supabase";
import { extractText, chunkText } from "@/lib/rag/rag";
import {
  getOpenAiEmbedding,
  upsertKnowledgeVector,
} from "@/lib/ai/ai";

type ProcessDocumentState = {
  error?: string;
  success?: boolean;
  chunksProcessed?: number;
};

export async function processDocumentAction(
  prevState: ProcessDocumentState,
  formData: FormData
): Promise<ProcessDocumentState> {
  const documentId = formData.get("documentId") as string | null;

  if (!documentId) {
    return { error: "Thiếu ID tài liệu" };
  }

  const cookieStore = await cookies();
  const token = cookieStore.get("access_token")?.value;

  if (!token) {
    return { error: "Vui lòng đăng nhập" };
  }

  try {
    const res = await fetch(`${process.env.API_URL}/auth/me`, {
      headers: { Authorization: `Bearer ${token}` },
    });

    if (!res.ok) {
      return { error: "Phiên đăng nhập hết hạn" };
    }

    const user = await res.json();
    const userId = user.id || user.userId;

    const { data: docData, error: docError } = await supabaseAdmin
      .from("documents")
      .select("*")
      .eq("id", documentId)
      .eq("user_id", userId)
      .single();

    if (docError || !docData) {
      return { error: "Tài liệu không tồn tại" };
    }

    const { data: fileData, error: fileError } =
      await supabaseAdmin.storage
        .from("documents")
        .download(docData.file_path);

    if (fileError || !fileData) {
      return { error: "Không thể tải file" };
    }

    const arrayBuffer = await fileData.arrayBuffer();

    const text = await extractText(arrayBuffer, docData.file_type);

    if (!text || text.trim().length === 0) {
      return { error: "Không thể trích xuất văn bản từ tài liệu" };
    }

    const chunks = chunkText(text);

    if (chunks.length === 0) {
      return { error: "Không thể chia nhỏ văn bản" };
    }

    for (let i = 0; i < chunks.length; i++) {
      const chunk = chunks[i];

      const embedding = await getOpenAiEmbedding(chunk);

      if (!embedding) {
        continue;
      }

      const success = await upsertKnowledgeVector({
        embedding,
        metadata: {
          title: docData.file_name,
          text: chunk,
          sourceUrl: `document://${documentId}`,
          ownerId: userId,
        },
      });

      if (!success) {
        return { error: `Lỗi khi lưu chunk ${i + 1}` };
      }
    }

    await supabaseAdmin
      .from("documents")
      .update({ processed_at: new Date().toISOString() })
      .eq("id", documentId);

    return {
      success: true,
      chunksProcessed: chunks.length,
    };
  } catch {
    return { error: "Lỗi server" };
  }
}
