"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";

const SUGGESTIONS = [
  "Paracetamol",
  "Ibuprofen",
  "Vitamin C",
  "Vitamin D",
  "Cough syrup",
  "Allergy relief",
];

export function MedicineSearch() {
  const router = useRouter();
  const [query, setQuery] = useState("");

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim();
    if (!trimmed) return;
    router.push(`/search?query=${encodeURIComponent(trimmed)}`);
  };

  const filtered =
    query.length === 0
      ? SUGGESTIONS.slice(0, 4)
      : SUGGESTIONS.filter((item) =>
          item.toLowerCase().includes(query.toLowerCase())
        ).slice(0, 5);

  return (
    <section className="bg-white py-10">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <div className="mb-4">
          <h2 className="text-xl font-semibold text-gray-900">
            Search Medicines
          </h2>
          <p className="text-sm text-gray-600">
            Find medicines by name, symptoms, or brand.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="flex flex-col gap-3 rounded-xl border border-gray-200 bg-gray-50 p-4 shadow-sm sm:flex-row sm:items-center"
        >
          <div className="flex-1">
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by medicine, symptom, or brand..."
              className="block w-full rounded-md border border-gray-300 px-3 py-2 text-sm shadow-sm focus:border-teal-500 focus:outline-none focus:ring-1 focus:ring-teal-500"
            />
            {filtered.length > 0 && (
              <div className="mt-2 flex flex-wrap gap-2 text-xs text-gray-600">
                {filtered.map((item) => (
                  <button
                    key={item}
                    type="button"
                    onClick={() => setQuery(item)}
                    className="rounded-full bg-white px-3 py-1 shadow-sm ring-1 ring-gray-200 hover:bg-teal-50"
                  >
                    {item}
                  </button>
                ))}
              </div>
            )}
          </div>

          <button
            type="submit"
            className="inline-flex items-center justify-center rounded-md bg-teal-600 px-5 py-2.5 text-sm font-medium text-white shadow-sm transition-colors hover:bg-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:ring-offset-2"
          >
            Search
          </button>
        </form>
      </div>
    </section>
  );
}

