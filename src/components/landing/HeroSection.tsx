import { AppButton } from "@/components/ui/AppButton";
import Link from "next/link";

export function HeroSection() {
  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-indigo-900 via-purple-900 to-indigo-800 text-white">
      {/* Background decoration */}
      <div className="absolute inset-0 opacity-20" />

      <div className="relative mx-auto max-w-7xl px-4 py-24 sm:px-6 lg:px-8 lg:py-32">
        <div className="grid items-center gap-12 lg:grid-cols-2">
          <div className="text-center lg:text-left">
            <span className="inline-block rounded-full bg-indigo-500/20 px-4 py-1.5 text-sm font-medium text-indigo-200 backdrop-blur-sm">
              Your Personal AI Assistant
            </span>
            <h1 className="mt-6 text-4xl font-bold tracking-tight sm:text-5xl lg:text-6xl">
              Your Knowledge,{" "}
              <span className="bg-gradient-to-r from-indigo-300 to-purple-300 bg-clip-text text-transparent">
                Supercharged
              </span>{" "}
              with AI
            </h1>
            <p className="mt-6 text-lg text-indigo-100/80 sm:text-xl">
              Store notes, upload documents, and chat with an AI that truly
              understands your personal knowledge base. Get insights from your
              own data in seconds.
            </p>
            <div className="mt-10 flex flex-col gap-4 sm:flex-row sm:justify-center lg:justify-start">
              <Link href="/register">
                <AppButton
                  size="large"
                  sx={{
                    bgcolor: "white",
                    color: "indigo.900",
                    px: 4,
                    py: 1.5,
                    fontSize: "1rem",
                    "&:hover": { bgcolor: "indigo.50" },
                  }}
                >
                  Get Started Free
                </AppButton>
              </Link>
              <Link href="/login">
                <AppButton
                  variant="outlined"
                  size="large"
                  sx={{
                    borderColor: "rgba(255,255,255,0.3)",
                    color: "white",
                    px: 4,
                    py: 1.5,
                    fontSize: "1rem",
                    "&:hover": {
                      borderColor: "white",
                      bgcolor: "rgba(255,255,255,0.1)",
                    },
                  }}
                >
                  Sign In
                </AppButton>
              </Link>
            </div>
          </div>

          {/* Hero illustration */}
          <div className="relative hidden lg:block">
            <div className="relative mx-auto w-full max-w-lg">
              {/* Main card */}
              <div className="rounded-2xl bg-white/10 p-6 backdrop-blur-xl">
                <div className="mb-4 flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-indigo-400 to-purple-400">
                    <svg className="h-5 w-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
                    </svg>
                  </div>
                  <span className="text-lg font-medium text-white">AI Chat</span>
                </div>
                <div className="space-y-3">
                  <div className="rounded-lg bg-white/5 p-3">
                    <p className="text-sm text-indigo-100">
                      "What did I note about React 19 features?"
                    </p>
                  </div>
                  <div className="rounded-lg bg-gradient-to-r from-indigo-500/30 to-purple-500/30 p-3">
                    <p className="text-sm text-white">
                      Based on your notes from March 5th, React 19 introduces
                      new hooks like useActionState for form handling...
                    </p>
                  </div>
                </div>
              </div>

              {/* Floating elements */}
              <div className="absolute -right-4 -top-4 rounded-xl bg-white p-3 shadow-xl">
                <div className="flex items-center gap-2">
                  <div className="h-8 w-8 rounded-full bg-green-100 flex items-center justify-center">
                    <svg className="h-4 w-4 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                  </div>
                  <span className="text-sm font-medium text-gray-700">Document Processed</span>
                </div>
              </div>

              <div className="absolute -bottom-4 -left-4 rounded-xl bg-white p-3 shadow-xl">
                <div className="flex items-center gap-2">
                  <div className="h-8 w-8 rounded-full bg-purple-100 flex items-center justify-center">
                    <svg className="h-4 w-4 text-purple-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                  </div>
                  <span className="text-sm font-medium text-gray-700">3 Notes Found</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}