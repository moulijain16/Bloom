import { requireAdmin } from "@/lib/supabase/auth";
import AdminNavigation from "@/app/admin/AdminNavigation";
import type { Metadata } from "next";
import { createPrivateMetadata } from "@/lib/seo";

export const metadata: Metadata = createPrivateMetadata("Admin");

export default async function AdminLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  await requireAdmin();

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-10 lg:py-12">
      <p className="text-xs uppercase tracking-[0.2em] text-[#6B1E2E]">
        Bloom administration
      </p>
      <div className="mt-5 grid min-w-0 gap-7 lg:grid-cols-[200px_minmax(0,1fr)] lg:gap-10">
        <aside className="hidden border-r border-[#B08D57]/45 pr-5 lg:block">
          <AdminNavigation />
        </aside>
        <div className="min-w-0">
          <div className="mb-6 lg:hidden">
            <AdminNavigation />
          </div>
          {children}
        </div>
      </div>
    </div>
  );
}
