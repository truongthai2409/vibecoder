"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";

type DeleteNoteState = {
  error?: string;
  success?: boolean;
};

export async function deleteNoteAction(
  noteId: string,
  _prevState: DeleteNoteState
): Promise<DeleteNoteState> {
  const cookieStore = await cookies();
  const token = cookieStore.get("access_token")?.value;

  if (!token) {
    return { error: "Vui lòng đăng nhập", success: false };
  }

  try {
    const res = await fetch(`${process.env.API_URL}/notes/${noteId}`, {
      method: "DELETE",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    if (!res.ok) {
      const data = await res.json();
      return { error: data.message || "Xóa thất bại", success: false };
    }

    redirect("/notes");
  } catch {
    return { error: "Lỗi server", success: false };
  }
}
