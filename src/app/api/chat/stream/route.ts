import { getSession } from "@/lib/session/session";
import { getOpenAiEmbedding, searchKnowledge, type KnowledgeRecord } from "@/lib/ai/ai";

const OPENAI_CHAT_URL = "https://api.openai.com/v1/chat/completions";
const OPENAI_MODEL = "gpt-3.5-turbo";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const question = searchParams.get("question");

  if (!question) {
    return new Response("Missing question parameter", { status: 400 });
  }

  const session = await getSession();

  if (!session) {
    return new Response("Unauthorized", { status: 401 });
  }

  try {
    const embedding = await getOpenAiEmbedding(question);

    if (!embedding) {
      return new Response(
        `data: ${JSON.stringify({ error: "Failed to process question" })}\n\n`,
        { headers: { "Content-Type": "text/event-stream" } }
      );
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
        stream: true,
      }),
    });

    if (!response.ok) {
      return new Response(
        `data: ${JSON.stringify({ error: "Failed to get response from AI" })}\n\n`,
        { headers: { "Content-Type": "text/event-stream" } }
      );
    }

    const reader = response.body?.getReader();
    const decoder = new TextDecoder();

    if (!reader) {
      return new Response(
        `data: ${JSON.stringify({ error: "Failed to read response" })}\n\n`,
        { headers: { "Content-Type": "text/event-stream" } }
      );
    }

    const encoder = new TextEncoder();
    const stream = new ReadableStream({
      async start(controller) {
        try {
          let buffer = "";

          while (true) {
            const { done, value } = await reader.read();

            if (done) {
              const sources = knowledgeResults.map((r: KnowledgeRecord) => ({
                title: r.title,
                snippet: r.snippet,
              }));
              controller.enqueue(
                encoder.encode(`data: ${JSON.stringify({ done: true, sources })}\n\n`)
              );
              break;
            }

            buffer += decoder.decode(value, { stream: true });

            const lines = buffer.split("\n");
            buffer = lines.pop() || "";

            for (const line of lines) {
              if (line.startsWith("data: ")) {
                const data = line.slice(6);

                if (data === "[DONE]") {
                  const sources = knowledgeResults.map((r: KnowledgeRecord) => ({
                    title: r.title,
                    snippet: r.snippet,
                  }));
                  controller.enqueue(
                    encoder.encode(`data: ${JSON.stringify({ done: true, sources })}\n\n`)
                  );
                  reader.cancel();
                  return;
                }

                try {
                  const parsed = JSON.parse(data);
                  const content = parsed.choices?.[0]?.delta?.content;

                  if (content) {
                    controller.enqueue(
                      encoder.encode(`data: ${JSON.stringify({ chunk: content })}\n\n`)
                    );
                  }
                } catch {
                  // Skip invalid JSON
                }
              }
            }
          }
        } catch (error) {
          controller.error(error);
        } finally {
          controller.close();
        }
      },
    });

    return new Response(stream, {
      headers: {
        "Content-Type": "text/event-stream",
        "Cache-Control": "no-cache",
        Connection: "keep-alive",
      },
    });
  } catch {
    return new Response(
      `data: ${JSON.stringify({ error: "An error occurred" })}\n\n`,
      { headers: { "Content-Type": "text/event-stream" } }
    );
  }
}
