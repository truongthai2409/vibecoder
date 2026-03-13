"use server";

import { cookies } from "next/headers";

type UpdateNoteState = {
  error?: string;
  success?: boolean;
};

export async function updateNoteAction(
  noteId: string,
  prevState: UpdateNoteState,
  formData: FormData
): Promise<UpdateNoteState> {
  const title = String(formData.get("title") ?? "");
  const content = String(formData.get("content") ?? "");

  if (!title.trim()) {
    return { error: "Tiêu đề là bắt buộc", success: false };
  }

  const cookieStore = await cookies();
  const token = cookieStore.get("access_token")?.value;

  if (!token) {
    return { error: "Vui lòng đăng nhập", success: false };
  }

  try {
    const res = await fetch(`${process.env.API_URL}/notes/${noteId}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ title, content }),
    });

    if (!res.ok) {
      const data = await res.json();
      return { error: data.message || "Cập nhật thất bại", success: false };
    }

    return { success: true };
  } catch {
    return { error: "Lỗi server", success: false };
  }
}
