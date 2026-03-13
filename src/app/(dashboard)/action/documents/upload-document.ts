"use server";

import { cookies } from "next/headers";
import { supabaseAdmin } from "@/lib/supabase";

type UploadDocumentState = {
  error?: string;
  documentId?: string;
};

export async function uploadDocument(
  prevState: UploadDocumentState,
  formData: FormData
): Promise<UploadDocumentState> {
  const file = formData.get("file") as File | null;

  if (!file || file.size === 0) {
    return { error: "Vui lòng chọn file" };
  }

  const allowedTypes = ["application/pdf", "text/plain", "application/vnd.openxmlformats-officedocument.wordprocessingml.document"];
  if (!allowedTypes.includes(file.type)) {
    return { error: "Chỉ chấp nhận file PDF, TXT, DOCX" };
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

    const fileBuffer = Buffer.from(await file.arrayBuffer());
    const filePath = `${userId}/${Date.now()}-${file.name}`;

    const { data: uploadData, error: uploadError } = await supabaseAdmin.storage
      .from("documents")
      .upload(filePath, fileBuffer, {
        contentType: file.type,
        upsert: false,
      });

    if (uploadError) {
      return { error: "Tải lên thất bại: " + uploadError.message };
    }

    const { data: docData, error: docError } = await supabaseAdmin
      .from("documents")
      .insert({
        user_id: userId,
        file_name: file.name,
        file_path: uploadData.path,
        file_type: file.type,
        file_size: file.size,
      })
      .select()
      .single();

    if (docError) {
      await supabaseAdmin.storage.from("documents").remove([filePath]);
      return { error: "Lưu thông tin thất bại" };
    }

    return { documentId: docData.id };
  } catch {
    return { error: "Lỗi server" };
  }
}
