export function FooterCTA() {
  return (
    <section className="bg-teal-700 py-10">
      <div className="mx-auto max-w-5xl px-4 text-center text-white sm:px-6 lg:px-8">
        <h2 className="text-xl font-semibold">
          Need help choosing the right medicine?
        </h2>
        <p className="mt-2 text-sm text-teal-100">
          Our pharmacists are here to answer your questions and guide your
          treatment.
        </p>
        <div className="mt-5 flex flex-col items-center justify-center gap-3 sm:flex-row sm:gap-4">
          <button className="inline-flex items-center justify-center rounded-md bg-white px-5 py-2.5 text-sm font-medium text-teal-700 shadow-sm transition hover:bg-teal-50 focus:outline-none focus:ring-2 focus:ring-white focus:ring-offset-2 focus:ring-offset-teal-700">
            Chat with pharmacist
          </button>
          <button className="inline-flex items-center justify-center rounded-md border border-white/70 bg-transparent px-5 py-2.5 text-sm font-medium text-white shadow-sm transition hover:bg-white/10 focus:outline-none focus:ring-2 focus:ring-white focus:ring-offset-2 focus:ring-offset-teal-700">
            Contact support
          </button>
        </div>
      </div>
    </section>
  );
}

