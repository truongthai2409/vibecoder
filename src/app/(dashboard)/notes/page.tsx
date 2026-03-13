import Link from "next/link";
import { getNotes } from "../action/notes/get-notes";
import { logoutAction } from "../../(login)/action/logout";

export default async function NotesPage() {
  const notes = await getNotes();

  return (
    <div className="min-h-screen bg-gray-100">
      <header className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
          <div className="flex items-center gap-6">
            <h1 className="text-2xl font-bold text-gray-900">Ghi chú</h1>
            <Link
              href="/notes/new"
              className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition"
            >
              + Ghi chú mới
            </Link>
          </div>
          <div className="flex items-center gap-4">
            <Link href="/dashboard" className="text-gray-600 hover:text-gray-900">
              Dashboard
            </Link>
            <form action={logoutAction}>
              <button
                type="submit"
                className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700 transition"
              >
                Logout
              </button>
            </form>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8">
        {notes.length === 0 ? (
          <div className="bg-white rounded-lg shadow p-12 text-center">
            <p className="text-gray-500 mb-4">Chưa có ghi chú nào</p>
            <Link
              href="/notes/new"
              className="inline-block px-6 py-3 bg-blue-600 text-white rounded hover:bg-blue-700 transition"
            >
              Tạo ghi chú đầu tiên
            </Link>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {notes.map((note) => (
              <Link
                key={note.id}
                href={`/notes/${note.id}`}
                className="block bg-white rounded-lg shadow p-6 hover:shadow-md transition note-card"
                style={{ containIntrinsicHeight: 150, contentVisibility: "auto" as const }}
              >
                <h2 className="text-lg font-semibold text-gray-900 mb-2 line-clamp-1">
                  {note.title}
                </h2>
                <p className="text-gray-600 text-sm mb-4 line-clamp-3">
                  {note.content || "Không có nội dung"}
                </p>
                <p className="text-gray-400 text-xs">
                  {new Date(note.updatedAt).toLocaleDateString("vi-VN", {
                    day: "2-digit",
                    month: "2-digit",
                    year: "numeric",
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </p>
              </Link>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
