const PROMOTIONS = [
  {
    id: "vitamins",
    title: "20% off vitamins",
    description: "Boost your immunity with top-rated vitamins.",
  },
  {
    id: "delivery",
    title: "Free delivery over $50",
    description: "Fast, tracked delivery on qualifying orders.",
  },
];

export function PromotionSlider() {
  return (
    <section className="bg-teal-600 py-8">
      <div className="mx-auto flex max-w-5xl flex-col gap-4 px-4 text-white sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
        <div>
          <h2 className="text-lg font-semibold">Today&apos;s Promotions</h2>
          <p className="text-sm text-teal-100">
            Save more on essential health products.
          </p>
        </div>
        <div className="flex flex-1 flex-wrap justify-end gap-3">
          {PROMOTIONS.map((promo) => (
            <button
              key={promo.id}
              type="button"
              className="min-w-[220px] rounded-lg bg-white/10 px-4 py-3 text-left text-sm shadow-sm ring-1 ring-white/20 transition hover:bg-white/15"
            >
              <div className="font-medium">{promo.title}</div>
              <div className="text-xs text-teal-100">{promo.description}</div>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}

