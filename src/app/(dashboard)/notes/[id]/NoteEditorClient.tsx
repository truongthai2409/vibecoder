"use client";

import { useActionState, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { updateNoteAction } from "../../action/notes/update-note";
import { deleteNoteAction } from "../../action/notes/delete-note";

type Note = {
  id: string;
  title: string;
  content: string;
  createdAt: string;
  updatedAt: string;
};

type Props = {
  note: Note;
};

const initialState = { error: undefined as string | undefined, success: false };

export function NoteEditorClient({ note }: Props) {
  const router = useRouter();
  const [title, setTitle] = useState(note.title);
  const [content, setContent] = useState(note.content);
  const [saveState, saveFormAction, isSavePending] = useActionState(
    updateNoteAction.bind(null, note.id),
    initialState
  );
  const [, deleteFormAction, isDeletePending] = useActionState(
    deleteNoteAction.bind(null, note.id),
    initialState
  );
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (saveState.success) {
      router.refresh();
    }
  }, [saveState.success, router]);

  const handleSave = async () => {
    setIsSaving(true);
    const formData = new FormData();
    formData.append("title", title);
    formData.append("content", content);
    await saveFormAction(formData);
    setIsSaving(false);
  };

  return (
    <div className="min-h-screen bg-gray-100">
      <header className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
          <div className="flex items-center gap-4">
            <Link href="/notes" className="text-gray-600 hover:text-gray-900">
              ← Quay lại
            </Link>
            <h1 className="text-xl font-bold text-gray-900">Chỉnh sửa</h1>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handleSave}
              disabled={isSaving || isSavePending}
              className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition disabled:opacity-50"
            >
              {isSaving || isSavePending ? "Đang lưu..." : "Lưu"}
            </button>
            <form action={deleteFormAction}>
              <button
                type="submit"
                disabled={isDeletePending}
                className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700 transition disabled:opacity-50"
              >
                {isDeletePending ? "Đang xóa..." : "Xóa"}
              </button>
            </form>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-8">
        {saveState.error && (
          <div className="mb-4 rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
            {saveState.error}
          </div>
        )}

        <div className="bg-white rounded-lg shadow p-6">
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Tiêu đề"
            className="w-full text-2xl font-bold border-none focus:outline-none focus:ring-0 mb-4 placeholder-gray-300"
          />
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Nội dung ghi chú..."
            className="w-full h-96 resize-none border-none focus:outline-none focus:ring-0 placeholder-gray-300"
          />
        </div>
      </main>
    </div>
  );
}
