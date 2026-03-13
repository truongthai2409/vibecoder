import Link from "next/link";
import { getNote } from "../../action/notes/get-note";
import { NoteEditorClient } from "./NoteEditorClient";

type Props = {
  params: Promise<{ id: string }>;
};

export default async function EditNotePage({ params }: Props) {
  const { id } = await params;
  const note = await getNote(id);

  if (!note) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-600 mb-4">Không tìm thấy ghi chú</p>
          <Link href="/notes" className="text-blue-600 hover:underline">
            Quay lại
          </Link>
        </div>
      </div>
    );
  }

  return <NoteEditorClient note={note} />;
}
