"use server";

import { cookies } from "next/headers";

type ChatMessage = {
  id: string;
  question: string;
  answer: string;
  sources: string;
  created_at: string;
};

export async function getChatHistory(): Promise<ChatMessage[]> {
  const cookieStore = await cookies();
  const token = cookieStore.get("access_token")?.value;

  if (!token) {
    return [];
  }

  try {
    const res = await fetch(`${process.env.API_URL}/chat/messages`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    if (!res.ok) {
      return [];
    }

    const messages = (await res.json()) as ChatMessage[];
    return messages.map((msg) => ({
      ...msg,
      sources: msg.sources || "[]",
    }));
  } catch {
    return [];
  }
}
