"use client";

export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <article className="mx-auto max-w-xl px-4 py-24 text-center">
      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-copper">500</p>
      <h1 className="mt-2 font-serif text-4xl">The desk hit an unexpected error.</h1>
      <p className="mt-3 text-muted">Try the action again. If it keeps failing, an administrator can check the server log.</p>
      <button type="button" onClick={reset} className="mt-6 rounded-md bg-pine px-3.5 py-2 text-sm font-semibold text-onpine">
        Try again
      </button>
    </article>
  );
}
