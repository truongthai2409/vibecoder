"use client";

import { useActionState, useEffect, useRef } from "react";
import { searchAction, type SearchResult } from "@/app/(dashboard)/action/search/search";

type SearchState = {
  results?: SearchResult[];
  error?: string;
};

const initialState: SearchState = {
  results: undefined,
  error: undefined,
};

export function SearchInterface() {
  const [state, formAction, isPending] = useActionState(searchAction, initialState);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  return (
    <div className="space-y-6">
      <form action={formAction} className="flex gap-2">
        <input
          ref={inputRef}
          type="text"
          name="query"
          placeholder="Search your knowledge base..."
          className="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-lg"
          disabled={isPending}
        />
        <button
          type="submit"
          disabled={isPending}
          className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isPending ? "Searching..." : "Search"}
        </button>
      </form>

      {state?.error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
          {state.error}
        </div>
      )}

      {state?.results !== undefined && state.results.length === 0 && (
        <div className="text-center py-12">
          <p className="text-gray-500 text-lg">No results found for your search.</p>
          <p className="text-gray-400 text-sm mt-2">
            Try different keywords or add more documents to your knowledge base.
          </p>
        </div>
      )}

      {state?.results && state.results.length > 0 && (
        <div className="space-y-4">
          <p className="text-sm text-gray-500">
            Found {state.results.length} result{state.results.length !== 1 ? "s" : ""}
          </p>
          {state.results.map((result) => (
            <div
              key={result.id}
              className="bg-white border border-gray-200 rounded-lg p-4 hover:border-blue-300 transition-colors"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <h3 className="text-lg font-semibold text-gray-900 truncate">
                    {result.title}
                  </h3>
                  <p className="mt-2 text-gray-600 line-clamp-3">{result.snippet}</p>
                  {result.source_url && (
                    <a
                      href={result.source_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-2 inline-flex items-center text-sm text-blue-600 hover:text-blue-800"
                    >
                      View source
                      <svg
                        className="ml-1 w-4 h-4"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"
                        />
                      </svg>
                    </a>
                  )}
                </div>
                {result.score !== undefined && (
                  <div className="flex-shrink-0 text-xs text-gray-400">
                    {Math.round(result.score * 100)}% match
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
