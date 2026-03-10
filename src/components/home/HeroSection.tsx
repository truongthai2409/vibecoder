import Image from "next/image";
import Link from "next/link";

export function HeroSection() {
  return (
    <section className="relative min-h-150 overflow-hidden bg-linear-to-br from-teal-50 via-white to-blue-50">
      <div className="absolute inset-0 z-0">
        <Image
          src="https://images.unsplash.com/photo-1576091160550-2173dba999ef?w=1200&q=80"
          alt="Medical background"
          fill
          className="object-cover opacity-20"
          priority
        />
      </div>

      <div className="relative z-10 mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <h1 className="mb-6 text-4xl font-bold tracking-tight text-gray-900 sm:text-5xl lg:text-6xl">
            Your Trusted Online Pharmacy
          </h1>

          <p className="mb-8 text-lg text-gray-600 sm:text-xl">
            Fast, reliable delivery of quality medicines and health products.
            Shop with confidence from the comfort of your home.
          </p>

          <div className="flex flex-col gap-4 sm:flex-row">
            <Link
              href="/products"
              className="inline-flex items-center justify-center rounded-lg bg-teal-600 px-6 py-3 text-base font-medium text-white shadow-lg transition-colors hover:bg-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:ring-offset-2"
            >
              Shop Medicine
            </Link>

            <Link
              href="/prescription"
              className="inline-flex items-center justify-center rounded-lg border border-gray-300 bg-white px-6 py-3 text-base font-medium text-gray-700 shadow-sm transition-colors hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:ring-offset-2"
            >
              Upload Prescription
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
