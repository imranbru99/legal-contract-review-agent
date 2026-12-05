import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Terms",
  description: "Terms for using the Review Agent legal operations workspace.",
};

export default function TermsPage() {
  return (
    <article className="prose-desk mx-auto max-w-3xl px-4 py-14">
      <h1 className="font-serif text-4xl">Terms of use</h1>
      <p>Review Agent is a workflow tool. You may use it to store contracts your organization is allowed to process, run the published playbook, assign reviewers, and keep renewal dates.</p>
      <h2>Your content</h2>
      <p>You are responsible for the text you paste and the files you upload. Do not submit information you do not have a right to store on this server. Decision notes should describe the business position your team actually took.</p>
      <h2>The playbook</h2>
      <p>Flags are keyword matches against rules an administrator maintains. They are a queue for a human reviewer. Approving a contract in the desk is an internal status, not a signature and not a legal opinion.</p>
      <h2>Accounts</h2>
      <p>Keep your password private. Administrators can change roles. Counsel cannot delete users or rewrite the permission matrix. You may close your use of the desk by asking an administrator to remove the account after contracts are reassigned.</p>
      <h2>Availability</h2>
      <p>The workspace runs on a single database file. Back it up if the records matter. List prices on the pricing page are informational and this deployment does not bill a card.</p>
    </article>
  );
}
