type Product = {
  id: string;
  name: string;
  price: number;
  rating: number;
  image: string;
};

// Placeholder data – later replace with real API call
const POPULAR_PRODUCTS: Product[] = [
  {
    id: "paracetamol",
    name: "Paracetamol 500mg",
    price: 4.99,
    rating: 4.7,
    image:
      "https://images.unsplash.com/photo-1587854692152-1c6209aee21d?w=400&q=80",
  },
  {
    id: "vitamin-c",
    name: "Vitamin C 1000mg",
    price: 9.99,
    rating: 4.9,
    image:
      "https://images.unsplash.com/photo-1584306670957-acf935f5030d?w=400&q=80",
  },
  {
    id: "cough-syrup",
    name: "Cough Syrup",
    price: 7.5,
    rating: 4.5,
    image:
      "https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=400&q=80",
  },
];

export function PopularProducts() {
  return (
    <section className="bg-white py-10">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <div className="mb-4 flex items-end justify-between gap-2">
          <div>
            <h2 className="text-xl font-semibold text-gray-900">
              Popular Medicines
            </h2>
            <p className="text-sm text-gray-600">
              Frequently ordered medicines from our customers.
            </p>
          </div>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 md:grid-cols-3">
          {POPULAR_PRODUCTS.map((product) => (
            <article
              key={product.id}
              className="flex flex-col overflow-hidden rounded-xl bg-white shadow-sm ring-1 ring-gray-200 transition hover:-translate-y-0.5 hover:shadow-md"
            >
              <div className="aspect-[4/3] overflow-hidden bg-gray-100">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={product.image}
                  alt={product.name}
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="flex flex-1 flex-col gap-2 p-4">
                <h3 className="text-sm font-medium text-gray-900">
                  {product.name}
                </h3>
                <div className="flex items-center justify-between text-sm">
                  <span className="font-semibold text-teal-700">
                    ${product.price.toFixed(2)}
                  </span>
                  <span className="flex items-center gap-1 text-xs text-amber-600">
                    ★ {product.rating.toFixed(1)}
                  </span>
                </div>
                <button className="mt-2 inline-flex items-center justify-center rounded-md bg-teal-600 px-3 py-1.5 text-xs font-medium text-white shadow-sm transition-colors hover:bg-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:ring-offset-2">
                  Add to cart
                </button>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

