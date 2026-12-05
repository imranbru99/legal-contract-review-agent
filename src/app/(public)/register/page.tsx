import type { Metadata } from "next";
import Link from "next/link";
import { register } from "@/server/auth-actions";
import { Feedback, Field, btnPrimary } from "@/components/ui";
import { one } from "@/lib/validators";

export const metadata: Metadata = {
  title: "Register",
  description: "Create a business user account on the contract review desk.",
};

export default async function RegisterPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  return (
    <article className="mx-auto max-w-md px-4 py-14">
      <h1 className="font-serif text-4xl">Open a desk account</h1>
      <p className="mt-2 text-sm text-muted">
        New accounts receive the business user role. Counsel and administrator access is granted from the operations console.
      </p>
      <form action={register} className="mt-6 grid gap-4">
        <Feedback error={one(sp.error)} />
        <Field label="Name" name="name" required autoComplete="name" />
        <Field label="Email" name="email" type="email" required autoComplete="email" />
        <Field label="Password" name="password" type="password" required autoComplete="new-password" hint="At least 8 characters, with a letter and a number." />
        <Field label="Confirm password" name="confirm" type="password" required autoComplete="new-password" />
        <button type="submit" className={btnPrimary}>
          Create account
        </button>
      </form>
      <p className="mt-4 text-sm">
        Already registered? <Link href="/login" className="font-semibold text-pine">Sign in</Link>
      </p>
    </article>
  );
}
