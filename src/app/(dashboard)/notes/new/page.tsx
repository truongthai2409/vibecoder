"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { createNoteAction } from "../../action/notes/create-note";

const initialState = { error: undefined as string | undefined, noteId: undefined };

export default function NewNotePage() {
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [state, formAction, isPending] = useActionState(createNoteAction, initialState);

  return (
    <div className="min-h-screen bg-gray-100">
      <header className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
          <div className="flex items-center gap-4">
            <Link href="/notes" className="text-gray-600 hover:text-gray-900">
              ← Quay lại
            </Link>
            <h1 className="text-xl font-bold text-gray-900">Tạo ghi chú mới</h1>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-8">
        {state.error && (
          <div className="mb-4 rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
            {state.error}
          </div>
        )}

        <form action={formAction} className="bg-white rounded-lg shadow p-6">
          <input
            type="text"
            name="title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Tiêu đề"
            className="w-full text-2xl font-bold border-none focus:outline-none focus:ring-0 mb-4 placeholder-gray-300"
          />
          <textarea
            name="content"
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Nội dung ghi chú..."
            className="w-full h-96 resize-none border-none focus:outline-none focus:ring-0 placeholder-gray-300"
          />
          <div className="flex justify-end gap-2 mt-4">
            <Link
              href="/notes"
              className="px-4 py-2 text-gray-700 hover:bg-gray-100 rounded transition"
            >
              Hủy
            </Link>
            <button
              type="submit"
              disabled={isPending}
              className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition disabled:opacity-50"
            >
              {isPending ? "Đang tạo..." : "Tạo"}
            </button>
          </div>
        </form>
      </main>
    </div>
  );
}
