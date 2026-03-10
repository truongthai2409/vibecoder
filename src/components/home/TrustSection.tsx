const TRUST_POINTS = [
  {
    title: "Licensed pharmacy",
    description: "Registered and regulated to dispense medicines safely.",
  },
  {
    title: "Certified medicines",
    description: "Sourced from verified suppliers and manufacturers.",
  },
  {
    title: "Secure payment",
    description: "Encrypted checkout with trusted payment providers.",
  },
  {
    title: "Fast delivery",
    description: "Reliable shipping with real-time tracking.",
  },
];

export function TrustSection() {
  return (
    <section className="bg-white py-10">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <div className="mb-6 text-center">
          <h2 className="text-xl font-semibold text-gray-900">
            Why Patients Trust Us
          </h2>
          <p className="mt-1 text-sm text-gray-600">
            We combine clinical standards with modern convenience.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          {TRUST_POINTS.map((item) => (
            <div
              key={item.title}
              className="rounded-xl bg-gray-50 p-4 shadow-sm ring-1 ring-gray-200"
            >
              <h3 className="text-sm font-semibold text-gray-900">
                {item.title}
              </h3>
              <p className="mt-1 text-xs text-gray-600">{item.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

