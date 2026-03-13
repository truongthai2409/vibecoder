"use server";

import { cookies } from "next/headers";
import { supabaseAdmin } from "@/lib/supabase";

type Document = {
  id: string;
  user_id: string;
  file_name: string;
  file_path: string;
  file_type: string;
  file_size: number | null;
  uploaded_at: string;
};

export async function getDocuments(): Promise<{ documents: Document[]; error?: string }> {
  const cookieStore = await cookies();
  const token = cookieStore.get("access_token")?.value;

  if (!token) {
    return { documents: [], error: "Vui lòng đăng nhập" };
  }

  try {
    const res = await fetch(`${process.env.API_URL}/auth/me`, {
      headers: { Authorization: `Bearer ${token}` },
    });

    if (!res.ok) {
      return { documents: [] };
    }

    const user = await res.json();
    const userId = user.id || user.userId;

    const { data: documents, error } = await supabaseAdmin
      .from("documents")
      .select("*")
      .eq("user_id", userId)
      .order("uploaded_at", { ascending: false });

    if (error) {
      return { documents: [], error: error.message };
    }

    return { documents: documents || [] };
  } catch {
    return { documents: [], error: "Lỗi server" };
  }
}
