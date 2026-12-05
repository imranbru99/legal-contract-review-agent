import type { Metadata } from "next";
import Link from "next/link";
import { btnPrimary } from "@/components/ui";

export const metadata: Metadata = {
  title: "Features",
  description: "Clause splitting, playbook flags, assignments, renewals, audit history, and a database-backed permission model.",
};

const features = [
  ["Paste intake", "Create a contract by pasting the full text. Title, counterparty, type, effective date, and renewal date stay with the original wording."],
  ["Clause split", "Run review breaks the text on numbered headings, article lines, and blank-line sections, then stores each clause with its position."],
  ["Playbook match", "Each active rule carries a keyword pattern, a severity, and guidance. A match writes a risk flag on that clause. Patterns may list alternatives separated by a vertical bar."],
  ["Decisions with a note", "Accept a risk or mark it resolved. The note is required, the person is stored, and the contract leaves the flagged state when nothing is still open."],
  ["Reviewer assignment", "Hand the file to counsel. They get an in-app notification, a due date, and a status they can move from pending to complete."],
  ["Renewal window", "The dashboard and renewal list use the window stored in settings, defaulting to 90 days, and they keep overdue dates visible."],
  ["Permissions in the database", "Administrator, counsel, and business user are roles with explicit permission keys. Counsel cannot edit roles or delete users."],
  ["Job queue", "Run review enqueues CONTRACT_REVIEW and processes that job. Operations can queue work and drain it with a button or with npm run jobs."],
  ["Playbook feature flag", "playbookEnabled stops new reviews without hiding contracts already on file."],
  ["Audit, export, and files", "Status changes and flag decisions are audited. Flags export to CSV. PDF, Word, text, and image files can be stored for the operations team."],
];

export default function FeaturesPage() {
  return (
    <article className="mx-auto max-w-3xl px-4 py-14">
      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-copper">Features</p>
      <h1 className="mt-2 font-serif text-4xl">The whole path from pasted text to a recorded position.</h1>
      <p className="mt-4 text-muted">
        Everything on this page is in the workspace. There is no separate “coming soon” control.
      </p>
      <ol className="mt-8 space-y-5">
        {features.map(([title, body], index) => (
          <li key={title} className="rounded-lg border border-line bg-surface p-5">
            <h2 className="font-serif text-2xl">
              {index + 1}. {title}
            </h2>
            <p className="mt-2 text-sm leading-6 text-muted">{body}</p>
          </li>
        ))}
      </ol>
      <Link href="/register" className={`${btnPrimary} mt-8`}>
        Create a business user account
      </Link>
    </article>
  );
}
