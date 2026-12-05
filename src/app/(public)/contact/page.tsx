import type { Metadata } from "next";
import { sendContact } from "@/server/content-actions";
import { Feedback, Field, TextArea, btnPrimary } from "@/components/ui";
import { one } from "@/lib/validators";

export const metadata: Metadata = {
  title: "Contact",
  description: "Write the Review Agent desk about a workspace rollout, a playbook workshop, or a product question.",
};

export default async function ContactPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  return (
    <article className="mx-auto grid max-w-6xl gap-10 px-4 py-14 lg:grid-cols-2">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-copper">Contact</p>
        <h1 className="mt-2 font-serif text-4xl">Tell the desk what the queue looks like.</h1>
        <p className="mt-4 text-muted">
          Share the team size, the contract types you see most, and whether renewals or first-pass review is the louder problem. Messages are stored in the workspace and read by operations.
        </p>
        <p className="mt-4 text-sm text-muted">Desk mail for the sample workspace: counsel-desk@contractagent.test</p>
      </div>
      <form action={sendContact} className="grid gap-4 rounded-lg border border-line bg-surface p-5">
        <Feedback notice={one(sp.notice)} error={one(sp.error)} />
        <Field label="Name" name="name" required autoComplete="name" />
        <Field label="Work email" name="email" type="email" required autoComplete="email" />
        <Field label="Company" name="company" autoComplete="organization" />
        <Field label="Subject" name="subject" required />
        <TextArea label="Message" name="message" required rows={6} />
        <button type="submit" className={btnPrimary}>
          Send message
        </button>
      </form>
    </article>
  );
}
