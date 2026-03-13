"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";

type CreateNoteState = {
  error?: string;
  noteId?: string;
};

export async function createNoteAction(
  prevState: CreateNoteState,
  formData: FormData
): Promise<CreateNoteState> {
  const title = String(formData.get("title") ?? "");
  const content = String(formData.get("content") ?? "");

  if (!title.trim()) {
    return { error: "Tiêu đề là bắt buộc" };
  }

  const cookieStore = await cookies();
  const token = cookieStore.get("access_token")?.value;

  if (!token) {
    return { error: "Vui lòng đăng nhập" };
  }

  try {
    const res = await fetch(`${process.env.API_URL}/notes`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ title, content }),
    });

    if (!res.ok) {
      const data = await res.json();
      return { error: data.message || "Tạo ghi chú thất bại" };
    }

    const note = await res.json();
    redirect(`/notes/${note.id}`);
  } catch {
    return { error: "Lỗi server" };
  }
}
