import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Privacy",
  description: "What the Review Agent workspace stores and who can see it.",
};

export default function PrivacyPage() {
  return (
    <article className="prose-desk mx-auto max-w-3xl px-4 py-14">
      <h1 className="font-serif text-4xl">Privacy</h1>
      <p>This notice describes the Review Agent workspace you are using. It is a single-organization desk backed by a SQLite database on the server that hosts it.</p>
      <h2>Accounts</h2>
      <p>We store your name, email, password hash, role, optional title, department, phone, and theme preference. Passwords are hashed with bcrypt. The session is a signed token in an httpOnly cookie named lcr_session. A separate theme cookie remembers light or dark mode.</p>
      <h2>Contract content</h2>
      <p>Contracts you paste, the clauses produced from them, risk flags, decision notes, assignments, and uploaded files stay in this workspace. People who can read a contract are its owner, or anyone whose role includes read-all access. Files sit on the server disk, not in a public folder.</p>
      <h2>Contact messages</h2>
      <p>The contact form stores your name, email, company, subject, and message so the operations team can reply. Do not send secrets you would not put in an ordinary business email.</p>
      <h2>Audit</h2>
      <p>Sign-in, reviews, flag decisions, and administrative edits are written to an audit log with the actor and a short metadata note.</p>
      <h2>Retention</h2>
      <p>Records remain until an administrator deletes them or the database file is removed. There is no third-party advertising exchange and no sale of workspace data.</p>
    </article>
  );
}
