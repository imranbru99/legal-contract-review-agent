import Link from "next/link";
import { btnPrimary, btnSecondary } from "@/components/ui";

export default function NotFound() {
  return (
    <article className="mx-auto max-w-xl px-4 py-24 text-center">
      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-copper">404</p>
      <h1 className="mt-2 font-serif text-4xl">That page is not on the desk.</h1>
      <p className="mt-3 text-muted">The link may be old, or the record was removed.</p>
      <div className="mt-6 flex justify-center gap-2">
        <Link href="/" className={btnPrimary}>Home</Link>
        <Link href="/dashboard" className={btnSecondary}>Desk</Link>
      </div>
    </article>
  );
}
