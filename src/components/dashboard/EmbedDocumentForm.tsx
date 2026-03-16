"use client";

import { useActionState } from "react";
import { embedDocumentAction } from "@/app/(dashboard)/action/notes/embed-document";

const initialState = { error: undefined as string | undefined, success: false };

export function EmbedDocumentForm() {
  const [state, formAction, isPending] = useActionState(
    embedDocumentAction,
    initialState
  );

  return (
    <form
      action={formAction}
      className="space-y-4 rounded-lg border border-gray-200 bg-white p-6 shadow"
    >
      <h2 className="text-xl font-semibold text-gray-900">Upload/document embed</h2>
      {state?.error && (
        <p className="rounded bg-red-50 px-4 py-2 text-sm font-medium text-red-700">
          {state.error}
        </p>
      )}
      {state?.success && (
        <p className="rounded bg-emerald-50 px-4 py-2 text-sm font-medium text-emerald-700">
          Đã lưu vào kho tri thức
        </p>
      )}
      <div>
        <label className="block text-sm font-medium text-gray-700">Title</label>
        <input
          name="title"
          className="mt-1 w-full rounded border border-gray-300 px-3 py-2 text-sm text-gray-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200"
          placeholder="Document title (optional)"
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700">Text</label>
        <textarea
          name="text"
          required
          rows={6}
          className="mt-1 w-full rounded border border-gray-300 px-3 py-2 text-sm text-gray-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200"
          placeholder="Paste your document text here"
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700">
          Source URL
        </label>
        <input
          name="sourceUrl"
          type="url"
          className="mt-1 w-full rounded border border-gray-300 px-3 py-2 text-sm text-gray-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200"
          placeholder="https://example.com"
        />
      </div>
      <button
        type="submit"
        disabled={isPending}
        className="w-full rounded bg-blue-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:opacity-50"
      >
        {isPending ? "Embedding..." : "Save document"}
      </button>
    </form>
  );
}
