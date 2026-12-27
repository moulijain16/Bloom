import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { requireAdmin } from "@/lib/supabase/auth";

export default async function AdminPage() {
  const { profile } = await requireAdmin();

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
        <span className="text-[#222222]">Admin</span>
      </nav>
      <section className="mt-8 max-w-2xl border border-[#B08D57]/45 bg-[#F1EADF] p-6 sm:p-8">
        <p className="text-xs uppercase tracking-[0.2em] text-[#6B1E2E]">
          Bloom administration
        </p>
        <h1 className="mt-2 font-serif text-3xl font-normal tracking-tight text-[#222222]">
          Admin
        </h1>
        <p className="mt-4 text-sm leading-relaxed text-[#5C5752]">
          You are signed in as an administrator ({profile.email}). This admin
          area is a placeholder.
        </p>
      </section>
    </div>
  );
}
