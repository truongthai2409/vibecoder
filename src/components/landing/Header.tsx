import Link from "next/link";
import { AppButton } from "@/components/ui/AppButton";

export function Header() {
  return (
    <header className="sticky top-0 z-50 border-b border-gray-100 bg-white/80 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-600 to-purple-600">
            <svg
              className="h-5 w-5 text-white"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z"
              />
            </svg>
          </div>
          <span className="text-xl font-bold text-gray-900">KnowledgeAI</span>
        </Link>

        {/* Navigation */}
        <nav className="hidden items-center gap-8 md:flex">
          <Link
            href="#features"
            className="text-sm font-medium text-gray-600 hover:text-indigo-600 transition-colors"
          >
            Features
          </Link>
          <Link
            href="#how-it-works"
            className="text-sm font-medium text-gray-600 hover:text-indigo-600 transition-colors"
          >
            How It Works
          </Link>
          <Link
            href="#"
            className="text-sm font-medium text-gray-600 hover:text-indigo-600 transition-colors"
          >
            Pricing
          </Link>
        </nav>

        {/* Auth buttons */}
        <div className="flex items-center gap-3">
          <Link href="/login">
            <AppButton
              variant="text"
              sx={{ color: "gray.700", "&:hover": { bgcolor: "gray.100" } }}
            >
              Sign In
            </AppButton>
          </Link>
          <Link href="/register" className="hidden sm:block">
            <AppButton
              sx={{
                background: "linear-gradient(to right, #4F46E5, #7C3AED)",
                "&:hover": {
                  background: "linear-gradient(to right, #4338CA, #6D28D9)",
                },
              }}
            >
              Get Started
            </AppButton>
          </Link>
        </div>
      </div>
    </header>
  );
}