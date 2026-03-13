"use client";

import { useActionState, useEffect, useRef } from "react";
import { askQuestionAction } from "@/app/(dashboard)/action/chat/ask-question";

type Message = {
  id?: string;
  question: string;
  answer: string;
  sources?: Array<{ title: string; snippet: string }>;
  createdAt?: string;
};

type ChatState = {
  answer?: string;
  sources?: Array<{ title: string; snippet: string }>;
  error?: string;
};

const initialState: ChatState = {
  answer: undefined,
  sources: undefined,
  error: undefined,
};

export function ChatInterface() {
  const [state, formAction, isPending] = useActionState(askQuestionAction, initialState);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const [messages, setMessages] = React.useState<Message[]>([]);

  useEffect(() => {
    if (state.answer) {
      const question = inputRef.current?.value || "";
      setMessages((prev) => [
        ...prev,
        {
          question,
          answer: state.answer!,
          sources: state.sources,
        },
      ]);
      if (inputRef.current) {
        inputRef.current.value = "";
      }
    }
  }, [state.answer, state.sources]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  return (
    <div className="flex flex-col h-full max-w-4xl mx-auto w-full">
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.length === 0 && (
          <div className="flex items-center justify-center h-full">
            <p className="text-gray-500 text-center">
              Ask me anything about your knowledge base.
              <br />
              <span className="text-sm">
                I&apos;ll search your documents and provide answers with sources.
              </span>
            </p>
          </div>
        )}

        {messages.map((msg, idx) => (
          <div key={idx} className="space-y-3">
            <div className="flex justify-end">
              <div className="bg-blue-600 text-white rounded-lg px-4 py-2 max-w-[80%]">
                <p className="whitespace-pre-wrap">{msg.question}</p>
              </div>
            </div>

            <div className="flex justify-start">
              <div className="bg-gray-100 text-gray-900 rounded-lg px-4 py-2 max-w-[80%]">
                <p className="whitespace-pre-wrap">{msg.answer}</p>

                {msg.sources && msg.sources.length > 0 && (
                  <div className="mt-3 pt-2 border-t border-gray-200">
                    <p className="text-xs font-semibold text-gray-500 mb-2">Sources:</p>
                    <div className="space-y-2">
                      {msg.sources.map((source, sIdx) => (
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
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>

      <div className="border-t p-4 bg-white">
        <form action={formAction} className="flex gap-2">
          <input
            ref={inputRef}
            type="text"
            name="question"
            placeholder="Ask a question..."
            className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            disabled={isPending}
          />
          <button
            type="submit"
            disabled={isPending}
            className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isPending ? "..." : "Send"}
          </button>
        </form>

        {state?.error && (
          <p className="mt-2 text-sm text-red-600">{state.error}</p>
        )}
      </div>
    </div>
  );
}

import React from "react";
