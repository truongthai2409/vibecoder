"use server";

import { cookies } from "next/headers";
import { supabaseAdmin } from "@/lib/supabase";

type DeleteDocumentState = {
  error?: string;
  success?: boolean;
};

export async function deleteDocument(
  prevState: DeleteDocumentState,
  formData: FormData
): Promise<DeleteDocumentState> {
  const documentId = formData.get("documentId") as string;

  if (!documentId) {
    return { error: "Thiếu ID tài liệu", success: false };
  }

  const cookieStore = await cookies();
  const token = cookieStore.get("access_token")?.value;

  if (!token) {
    return { error: "Vui lòng đăng nhập", success: false };
  }

  try {
    const res = await fetch(`${process.env.API_URL}/auth/me`, {
      headers: { Authorization: `Bearer ${token}` },
    });

    if (!res.ok) {
      return { error: "Phiên đăng nhập hết hạn", success: false };
    }

    const user = await res.json();
    const userId = user.id || user.userId;

    const { data: doc, error: fetchError } = await supabaseAdmin
      .from("documents")
      .select("file_path")
      .eq("id", documentId)
      .eq("user_id", userId)
      .single();

    if (fetchError || !doc) {
      return { error: "Không tìm thấy tài liệu", success: false };
    }

    const { error: storageError } = await supabaseAdmin.storage
      .from("documents")
      .remove([doc.file_path]);

    if (storageError) {
      console.error("Storage delete error:", storageError);
    }

    const { error: deleteError } = await supabaseAdmin
      .from("documents")
      .delete()
      .eq("id", documentId)
      .eq("user_id", userId);

    if (deleteError) {
      return { error: "Xóa thất bại", success: false };
    }

    return { success: true };
  } catch {
    return { error: "Lỗi server", success: false };
  }
}
