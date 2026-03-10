type Tip = {
  id: string;
  title: string;
  summary: string;
};

const TIPS: Tip[] = [
  {
    id: "cold",
    title: "How to treat a cold at home",
    summary:
      "Hydration, rest, and over-the-counter remedies can ease symptoms. Know when to see a doctor.",
  },
  {
    id: "immunity",
    title: "Best vitamins for immunity",
    summary:
      "Learn how Vitamin C, D, and Zinc support your immune system throughout the year.",
  },
];

export function HealthTips() {
  return (
    <section className="bg-gray-50 py-10">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <div className="mb-4 flex items-end justify-between gap-2">
          <div>
            <h2 className="text-xl font-semibold text-gray-900">
              Health Advice
            </h2>
            <p className="text-sm text-gray-600">
              Helpful guides to stay healthy and informed.
            </p>
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          {TIPS.map((tip) => (
            <article
              key={tip.id}
              className="rounded-xl bg-white p-4 shadow-sm ring-1 ring-gray-200 transition hover:-translate-y-0.5 hover:shadow-md"
            >
              <h3 className="mb-1 text-sm font-semibold text-gray-900">
                {tip.title}
              </h3>
              <p className="text-xs text-gray-600">{tip.summary}</p>
              <button className="mt-3 inline-flex items-center text-xs font-medium text-teal-700 hover:underline">
                Read more
              </button>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

