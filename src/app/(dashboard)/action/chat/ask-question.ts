"use server";

import { getSession } from "@/lib/session/session";
import { getOpenAiEmbedding, searchKnowledge, type KnowledgeRecord } from "@/lib/ai/ai";

type AskQuestionState = {
  answer?: string;
  sources?: Array<{
    title: string;
    snippet: string;
  }>;
  error?: string;
};

const OPENAI_CHAT_URL = "https://api.openai.com/v1/chat/completions";
const OPENAI_MODEL = "gpt-3.5-turbo";

export async function askQuestionAction(
  prevState: AskQuestionState,
  formData: FormData
): Promise<AskQuestionState> {
  const question = String(formData.get("question") ?? "").trim();

  if (!question) {
    return { error: "Please enter a question" };
  }

  const session = await getSession();

  if (!session) {
    return { error: "Unauthorized" };
  }

  try {
    const embedding = await getOpenAiEmbedding(question);

    if (!embedding) {
      return { error: "Failed to process question. Please check OpenAI API key." };
    }

    const knowledgeResults = await searchKnowledge(embedding, session.id, 4);

    const context = knowledgeResults
      .map((r) => `Source: ${r.title}\nContent: ${r.snippet}`)
      .join("\n\n");

    const systemPrompt = `You are a helpful AI assistant answering questions about the user's personal knowledge base. 
Use the provided context from the user's documents to answer questions accurately.
If the context doesn't contain relevant information to answer the question, say so clearly.

Context from knowledge base:
${context || "No relevant context found."}`;

    const response = await fetch(OPENAI_CHAT_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
      },
      body: JSON.stringify({
        model: OPENAI_MODEL,
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: question },
        ],
        temperature: 0.7,
      }),
    });

    if (!response.ok) {
      return { error: "Failed to get response from AI" };
    }

    const data = await response.json();
    const answer = data.choices?.[0]?.message?.content ?? "No answer generated";

    const sources = knowledgeResults.map((r: KnowledgeRecord) => ({
      title: r.title,
      snippet: r.snippet,
    }));

    const supabaseUrl = process.env.SUPABASE_URL;
    const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

    if (supabaseUrl && supabaseKey) {
      await fetch(`${supabaseUrl}/rest/v1/chat_messages`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          apikey: supabaseKey,
          Authorization: `Bearer ${supabaseKey}`,
          Prefer: "return=minimal",
        },
        body: JSON.stringify({
          user_id: session.id,
          question,
          answer,
          sources: JSON.stringify(sources),
        }),
      });
    }

    return { answer, sources };
  } catch {
    return { error: "An error occurred while processing your question" };
  }
}
