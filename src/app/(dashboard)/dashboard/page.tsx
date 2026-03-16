import { EmbedDocumentForm } from "@/components/dashboard/EmbedDocumentForm";
import { KnowledgeChat } from "@/components/dashboard/KnowledgeChat";

export default async function DashboardPage() {
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>

      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-lg font-semibold mb-2">
          Welcome to your Personal Knowledge AI
        </h2>
        <p className="text-gray-600">
          Start by creating notes or uploading documents to build your knowledge base.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white rounded-lg shadow p-4">
          <h3 className="font-medium text-gray-900">Notes</h3>
          <p className="text-2xl font-bold text-gray-900 mt-2">0</p>
        </div>
        <div className="bg-white rounded-lg shadow p-4">
          <h3 className="font-medium text-gray-900">Documents</h3>
          <p className="text-2xl font-bold text-gray-900 mt-2">0</p>
        </div>
        <div className="bg-white rounded-lg shadow p-4">
          <h3 className="font-medium text-gray-900">Chat Sessions</h3>
          <p className="text-2xl font-bold text-gray-900 mt-2">0</p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <EmbedDocumentForm />
        <KnowledgeChat />
      </div>
    </div>
  );
}
