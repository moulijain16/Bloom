import Link from "next/link";
import { ChevronRight } from "lucide-react";
import LoginForm from "@/components/LoginForm";
import { createPrivateMetadata } from "@/lib/seo";

export const metadata = createPrivateMetadata("Log in");

export default function LoginPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-10 lg:py-14">
      <nav
        aria-label="Breadcrumb"
        className="flex items-center gap-2 text-xs uppercase tracking-[0.16em] text-[#6E6860]"
      >
        <Link href="/" className="transition-colors hover:text-[#6B1E2E]">
          Home
        </Link>
        <ChevronRight className="h-3.5 w-3.5" strokeWidth={1.5} />
        <span className="text-[#222222]">Log in</span>
      </nav>
      <section className="mx-auto mt-8 max-w-md border border-[#B08D57]/45 bg-[#F1EADF] p-6 sm:p-8">
        <p className="text-xs uppercase tracking-[0.2em] text-[#6B1E2E]">
          Your Bloom account
        </p>
        <h1 className="mt-2 font-serif text-3xl font-normal tracking-tight text-[#222222]">
          Welcome back
        </h1>
        <LoginForm />
      </section>
    </div>
  );
}
