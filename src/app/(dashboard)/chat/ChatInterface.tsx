"use client";

import React, { useState, useRef, useEffect, useCallback } from "react";

type Message = {
  id?: string;
  question: string;
  answer: string;
  sources?: Array<{ title: string; snippet: string }>;
  createdAt?: string;
  isStreaming?: boolean;
};

const MessageBubble = React.memo(function MessageBubble({
  message,
  isUser,
}: {
  message: Message;
  isUser: boolean;
}) {
  return (
    <div className={`flex ${isUser ? "justify-end" : "justify-start"}`}>
      <div
        className={`max-w-[80%] rounded-lg px-4 py-2 ${
          isUser
            ? "bg-blue-600 text-white"
            : "bg-gray-100 text-gray-900"
        }`}
      >
        <p className="whitespace-pre-wrap">
          {message.answer}
          {message.isStreaming && <span className="animate-pulse">▊</span>}
        </p>

        {!isUser && message.sources && message.sources.length > 0 && (
          <div className="mt-3 pt-2 border-t border-gray-200">
            <p className="text-xs font-semibold text-gray-500 mb-2">Sources:</p>
            <div className="space-y-2">
              {message.sources.map((source, sIdx) => (
                <div key={sIdx} className="text-xs bg-white rounded p-2">
                  <p className="font-medium text-gray-700">{source.title}</p>
                  <p className="text-gray-500 truncate">{source.snippet}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
});

const emptyState = (
  <div className="flex items-center justify-center h-full">
    <p className="text-gray-500 text-center">
      Ask me anything about your knowledge base.
      <br />
      <span className="text-sm">
        I&apos;ll search your documents and provide answers with sources.
      </span>
    </p>
  </div>
);

export function ChatInterface() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const abortControllerRef = useRef<AbortController | null>(null);

  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages, scrollToBottom]);

  const handleSubmit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();

      const question = input.trim();
      if (!question || isLoading) return;

      setInput("");
      setIsLoading(true);

      const userMessage: Message = {
        question,
        answer: question,
      };

      const assistantMessage: Message = {
        question,
        answer: "",
        isStreaming: true,
      };

      setMessages((prev) => [...prev, userMessage, assistantMessage]);

      abortControllerRef.current = new AbortController();

      try {
        const response = await fetch(
          `/api/chat/stream?question=${encodeURIComponent(question)}`,
          {
            signal: abortControllerRef.current.signal,
          }
        );

        if (!response.ok) {
          throw new Error("Failed to get response");
        }

        const reader = response.body?.getReader();
        const decoder = new TextDecoder();

        if (!reader) {
          throw new Error("Failed to read response");
        }

        let buffer = "";

        while (true) {
          const { done, value } = await reader.read();

          if (done) break;

          buffer += decoder.decode(value, { stream: true });

          const lines = buffer.split("\n");
          buffer = lines.pop() || "";

          for (const line of lines) {
            if (line.startsWith("data: ")) {
              const data = line.slice(6);

              try {
                const parsed = JSON.parse(data);

                if (parsed.chunk) {
                  setMessages((prev) => {
                    const newMessages = [...prev];
                    const lastMsg = newMessages[newMessages.length - 1];
                    if (lastMsg && lastMsg.isStreaming) {
                      lastMsg.answer += parsed.chunk;
                    }
                    return newMessages;
                  });
                } else if (parsed.done) {
                  setMessages((prev) => {
                    const newMessages = [...prev];
                    const lastMsg = newMessages[newMessages.length - 1];
                    if (lastMsg && lastMsg.isStreaming) {
                      lastMsg.isStreaming = false;
                      lastMsg.sources = parsed.sources;
                    }
                    return newMessages;
                  });
                } else if (parsed.error) {
                  throw new Error(parsed.error);
                }
              } catch {
                // Skip invalid JSON
              }
            }
          }
        }
      } catch (error) {
        setMessages((prev) => {
          const newMessages = [...prev];
          const lastMsg = newMessages[newMessages.length - 1];
          if (lastMsg && lastMsg.isStreaming) {
            lastMsg.isStreaming = false;
            lastMsg.answer = `Error: ${
              error instanceof Error ? error.message : "Failed to get response"
            }`;
          }
          return newMessages;
        });
      } finally {
        setIsLoading(false);
        abortControllerRef.current = null;
      }
    },
    [input, isLoading]
  );

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === "Enter" && !e.shiftKey) {
        e.preventDefault();
        handleSubmit(e as unknown as React.FormEvent);
      }
    },
    [handleSubmit]
  );

  return (
    <div className="flex flex-col h-full max-w-4xl mx-auto w-full">
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.length === 0 && emptyState}

        {messages.map((msg, idx) => (
          <div key={idx} className="space-y-3">
            <MessageBubble
              message={{ ...msg, answer: msg.question }}
              isUser={true}
            />
            {msg.answer && (
              <MessageBubble message={msg} isUser={false} />
            )}
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>

      <div className="border-t p-4 bg-white">
        <form onSubmit={handleSubmit} className="flex gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ask a question..."
            className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            disabled={isLoading}
          />
          <button
            type="submit"
            disabled={isLoading || !input.trim()}
            className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isLoading ? "..." : "Send"}
          </button>
        </form>
      </div>
    </div>
  );
}
