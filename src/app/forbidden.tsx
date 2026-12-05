import Link from "next/link";

export default function Forbidden() {
  return (
    <article className="mx-auto max-w-xl px-4 py-24 text-center">
      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-copper">403</p>
      <h1 className="mt-2 font-serif text-4xl">This page is outside your role.</h1>
      <p className="mt-3 text-muted">Your permissions do not include this action.</p>
      <p className="mt-6">
        <Link href="/dashboard" className="font-semibold text-pine">Back to the desk</Link>
      </p>
    </article>
  );
}
