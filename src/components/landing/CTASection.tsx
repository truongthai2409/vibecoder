import { AppButton } from "@/components/ui/AppButton";
import Link from "next/link";

export function CTASection() {
  return (
    <section className="bg-gradient-to-r from-indigo-600 to-purple-600 py-20 sm:py-28">
      <div className="mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-8">
        <h2 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
          Ready to supercharge your knowledge?
        </h2>
        <p className="mt-4 text-lg text-indigo-100">
          Join thousands of users who have transformed how they manage and
          retrieve their personal knowledge with AI.
        </p>
        <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:justify-center">
          <Link href="/register">
            <AppButton
              size="large"
              sx={{
                bgcolor: "white",
                color: "indigo.600",
                px: 6,
                py: 1.5,
                fontSize: "1rem",
                fontWeight: 600,
                "&:hover": { bgcolor: "indigo.50" },
              }}
            >
              Start Free Today
            </AppButton>
          </Link>
          <Link href="/login">
            <AppButton
              variant="outlined"
              size="large"
              sx={{
                borderColor: "white",
                color: "white",
                px: 6,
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
        <p className="mt-6 text-sm text-indigo-200">
          No credit card required. Free tier available.
        </p>
      </div>
    </section>
  );
}