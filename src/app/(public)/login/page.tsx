import type { Metadata } from "next";
import Link from "next/link";
import { login } from "@/server/auth-actions";
import { Feedback, Field, btnPrimary } from "@/components/ui";
import { one, safeNext } from "@/lib/validators";

export const metadata: Metadata = {
  title: "Sign in",
  description: "Sign in to the Legal Contract Review and Risk Flagging Agent.",
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const next = safeNext(one(sp.next));
  return (
    <article className="mx-auto max-w-md px-4 py-14">
      <h1 className="font-serif text-4xl">Sign in</h1>
      <p className="mt-2 text-sm text-muted">Use the workspace account issued for your role.</p>
      <form action={login} className="mt-6 grid gap-4">
        <Feedback notice={one(sp.notice)} error={one(sp.error)} />
        <input type="hidden" name="next" value={next} />
        <Field label="Email" name="email" type="email" required autoComplete="username" />
        <Field label="Password" name="password" type="password" required autoComplete="current-password" />
        <button type="submit" className={btnPrimary}>
          Sign in
        </button>
      </form>
      <p className="mt-4 text-sm">
        New to the desk? <Link href="/register" className="font-semibold text-pine">Create a business user account</Link>
      </p>
    </article>
  );
}
