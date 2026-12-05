import type { Metadata } from "next";
import type { ReactNode } from "react";
import Link from "next/link";
import { AdminNav } from "@/components/admin-shell";
import { ThemeToggle } from "@/components/theme-toggle";
import { requirePermission } from "@/lib/auth";
import { logout } from "@/server/auth-actions";

export const metadata: Metadata = {
  title: "Operations",
  robots: { index: false, follow: false },
};

export default async function AdminLayout({ children }: { children: ReactNode }) {
  const actor = await requirePermission("admin.access");
  return (
    <div className="min-h-screen">
      <header className="border-b border-line bg-surface">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-copper">Operations</p>
            <p className="font-serif text-xl leading-none">Review Agent</p>
          </div>
          <div className="flex items-center gap-2">
            <span className="hidden text-sm text-muted sm:inline">{actor.name}</span>
            <ThemeToggle />
            <Link href="/dashboard" className="rounded-md border border-line px-3 py-2 text-sm font-semibold">
              Desk
            </Link>
            <form action={logout}>
              <button type="submit" className="rounded-md bg-pine px-3 py-2 text-sm font-semibold text-onpine">
                Sign out
              </button>
            </form>
          </div>
        </div>
        <div className="mx-auto max-w-6xl px-4 pb-4">
          <AdminNav />
        </div>
      </header>
      <main id="content" className="mx-auto max-w-6xl px-4 py-8">
        {children}
      </main>
    </div>
  );
}
