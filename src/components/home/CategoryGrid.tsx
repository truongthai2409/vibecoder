const CATEGORIES = [
  { name: "Pain Relief", icon: "💊" },
  { name: "Cold & Flu", icon: "🤒" },
  { name: "Vitamins", icon: "🧬" },
  { name: "Skin Care", icon: "🧴" },
  { name: "Baby Care", icon: "🍼" },
  { name: "Digestive Health", icon: "🥛" },
];

export function CategoryGrid() {
  return (
    <section className="bg-gray-50 py-10">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <div className="mb-4 flex items-end justify-between gap-2">
          <div>
            <h2 className="text-xl font-semibold text-gray-900">
              Shop by Category
            </h2>
            <p className="text-sm text-gray-600">
              Browse by health needs and product types.
            </p>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3">
          {CATEGORIES.map((category) => (
            <div
              key={category.name}
              className="flex items-center gap-3 rounded-xl bg-white p-4 shadow-sm ring-1 ring-gray-200 transition hover:-translate-y-0.5 hover:shadow-md"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-teal-50 text-xl">
                <span aria-hidden="true">{category.icon}</span>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-900">
                  {category.name}
                </p>
                <p className="text-xs text-gray-500">View products</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

