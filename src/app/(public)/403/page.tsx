import type { Metadata } from "next";
import Link from "next/link";
import { btnPrimary, btnSecondary } from "@/components/ui";

export const metadata: Metadata = {
  title: "Forbidden",
  description: "You do not have permission to open this page.",
  robots: { index: false, follow: false },
};

export default function ForbiddenPage() {
  return (
    <article className="mx-auto max-w-xl px-4 py-20 text-center">
      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-copper">403</p>
      <h1 className="mt-2 font-serif text-4xl">This page is outside your role.</h1>
      <p className="mt-3 text-muted">
        The database permissions on your account do not include this action. If the work belongs to you, ask an administrator to adjust the role.
      </p>
      <div className="mt-6 flex justify-center gap-2">
        <Link href="/dashboard" className={btnPrimary}>Back to the desk</Link>
        <Link href="/" className={btnSecondary}>Home</Link>
      </div>
    </article>
  );
}
