import { getDocuments } from "@/app/(dashboard)/action/documents/get-documents";
import { DocumentsList } from "./DocumentsList";

export default async function DocumentsPage() {
  const { documents } = await getDocuments();

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Tài liệu</h1>
          <p className="text-gray-600 mt-1">Quản lý tài liệu của bạn</p>
        </div>
      </div>

      <DocumentsList initialDocuments={documents} />
    </div>
  );
}
