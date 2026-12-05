import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "About",
  description: "How a legal operations team uses Review Agent to move contracts from intake to a recorded decision.",
};

export default function AboutPage() {
  return (
    <article className="mx-auto max-w-3xl px-4 py-14">
      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-copper">About the desk</p>
      <h1 className="mt-2 font-serif text-4xl">Built for the person who owns the contract queue, not the billable hour.</h1>
      <div className="prose-desk mt-6 text-base">
        <p>
          Most contract delays are not mysterious. A sales lead forwards vendor paper on Thursday, nobody knows who owns the renewal date, and counsel sees the draft for the first time on Monday with a signature request already in the thread.
        </p>
        <p>
          Review Agent is the queue in front of that moment. A business user pastes the text, names the counterparty, and runs the company playbook. Counsel receives an assignment with the flags already attached to clauses. Accepted risk stays on the record with a note. Resolved issues stay on the record too.
        </p>
        <h2>Who sits at the desk</h2>
        <ul>
          <li>Business users load NDAs, MSAs, statements of work, and employment letters they are responsible for.</li>
          <li>Counsel reviews flags, accepts a position, or sends the contract back with a recorded rejection.</li>
          <li>Administrators keep the playbook, roles, and the renewal window honest.</li>
        </ul>
        <h2>What it leaves alone</h2>
        <p>
          The desk does not sign documents, negotiate by itself, or replace outside counsel. It stores the text you paste, the clauses it split, the flags a rule produced, and the decision a person made. A later clause classifier can join the same job queue. Today the queue runs the playbook.
        </p>
        <p>
          Northwind Analytics uses the seeded workspace as a working example: Helios paper with a London venue, Brightline retail terms with a net 90 invoice, and an employment letter with a non-compete. Those records are sample files, not a client list.
        </p>
      </div>
    </article>
  );
}
