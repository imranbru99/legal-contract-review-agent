# Legal Contract Review & Risk Flagging Agent

A legal operations workspace for pasting contract text, running a rules-based playbook review, assigning counsel, and tracking renewals. It is a workflow tool. It does not give legal advice.

The stack is Next.js 15 (App Router), TypeScript, Tailwind CSS, Prisma with SQLite, bcryptjs password hashes, and httpOnly JWT sessions signed with `jose`. Permissions are rows in the database. Background work uses a `Job` table. There is no Redis and no paid API.

Website: https://imrandev.bd

## Features

- **Paste intake.** Create a contract by pasting the full text. Title, counterparty, type, effective date, and renewal date stay with the original wording.
- **Clause split.** Run review breaks the text on numbered headings, article lines, and blank-line sections, then stores each clause with its position.
- **Playbook match.** Each active rule carries a keyword pattern, a severity, and guidance. A match writes a risk flag on that clause. Patterns may list alternatives separated by a vertical bar.
- **Decisions with a note.** Accept a risk or mark it resolved. The note is required, the person is stored, and the contract leaves the flagged state when nothing is still open.
- **Reviewer assignment.** Hand the file to counsel. They get an in-app notification, a due date, and a status they can move from pending to complete.
- **Renewal window.** The dashboard and renewal list use the window stored in settings, defaulting to 90 days, and they keep overdue dates visible.
- **Permissions in the database.** Administrator, counsel, and business user are roles with explicit permission keys. Counsel cannot edit roles or delete users.
- **Job queue.** Run review enqueues CONTRACT_REVIEW and processes that job. Operations can queue work and drain it with a button or with npm run jobs.
- **Playbook feature flag.** playbookEnabled stops new reviews without hiding contracts already on file.
- **Audit, export, and files.** Status changes and flag decisions are audited. Flags export to CSV. PDF, Word, text, and image files can be stored for the operations team.

## Requirements

- Node.js 20 or newer
- npm

## Setup

From this directory:

```bash
npm install
npx prisma migrate dev
npx prisma db seed
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

Copy `.env.example` to `.env` if you are starting clean. `DATABASE_URL="file:./dev.db"` is resolved relative to the Prisma schema. `JWT_SECRET` must be at least 32 characters.

## Accounts

| Role | Email | Password |
| --- | --- | --- |
| Administrator | admin@contractagent.test | Admin12345! |
| Counsel | staff@contractagent.test | Staff12345! |
| Business user | user@contractagent.test | User12345! |

New registrations receive the business user role. Counsel cannot edit roles, delete users, or change workspace settings. Those checks are permission keys on the role, enforced in server actions.

## What the review does

`Run review` on a contract:

1. Enqueues a `CONTRACT_REVIEW` job.
2. Processes that job.
3. Splits the pasted text into clauses on numbered headings, article lines, and blank-line sections (`src/lib/review-engine.ts`).
4. Matches each active playbook rule. A pattern is a case-insensitive phrase. A vertical bar means “either phrase.”
5. Writes a `RiskFlag` on the matching clause. Re-running replaces open flags and keeps accepted or resolved decisions.
6. Sets the contract to `flagged` when anything is still open, or to `in-review` when a draft or flagged contract comes back clean. Approved and rejected contracts stay put unless new open flags appear.

Accept and resolve both require a note. When the last open flag is decided, a flagged contract moves to `in-review`.

The same processor is used by:

- the contract **Run review** button (that job only)
- **Operations → Jobs → Process queue** (every pending job)
- `npm run jobs`

`playbookEnabled` in settings is the feature flag. When it is off, reviews refuse to create flags. Counsel can read the flag. Only an administrator can change it.

The job switch in `src/lib/jobs.ts` is the extension point for a future clause classifier. Unknown job types fail visibly. No model is called today.

## Routes

Public: `/`, `/about`, `/features`, `/pricing`, `/blog`, `/blog/[slug]`, `/contact`, `/login`, `/register`, `/privacy`, `/terms`, `/403`.

Workspace: `/dashboard`, `/contracts`, `/contracts/new`, `/contracts/[id]`, `/contracts/[id]/edit`, `/flags`, `/renewals`, `/notifications`, `/profile`.

Operations: `/admin`, `/admin/contracts`, `/admin/clauses`, `/admin/flags`, `/admin/playbook`, `/admin/users`, `/admin/roles`, `/admin/jobs`, `/admin/audit`, `/admin/notifications`, `/admin/messages`, `/admin/media`, `/admin/settings`, `/admin/blog`, `/admin/testimonials`, `/admin/pricing`, plus `new` and `edit` routes for each record type.

Other: `/api/flags/export` (CSV, requires `reports.export`), `/api/media/[id]` (download, requires `media.write`), `/sitemap.xml`, `/robots.txt`. Missing routes render the 404 page. Permission failures render the 403 page. Unexpected failures render the 500 page.

## Models

`User`, `Role`, `Permission`, `RolePermission`, `Contract`, `Clause`, `RiskFlag`, `PlaybookRule`, `ReviewAssignment`, `Notification`, `AuditLog`, `MediaAsset`, `Setting`, `BlogPost`, `ContactMessage`, `Testimonial`, `PricingPlan`, `Job`.

Contract types are NDA, MSA, SOW, and Employment. Statuses are draft, in-review, flagged, approved, and rejected. Flag severity is low, medium, or high. Flag status is open, accepted, or resolved.

The seed loads 12 playbook rules and six contracts. Five are reviewed through the job queue so the flags come from the engine. The Pinnacle SOW is left as a pending `CONTRACT_REVIEW` job. `npm run jobs` will review it.

## Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Local server |
| `npm run build` | Production build |
| `npm start` | Serve the production build |
| `npm run lint` | ESLint |
| `npm run jobs` | Process pending jobs |
| `npx prisma migrate dev` | Apply migrations |
| `npx prisma db seed` | Reset sample data and accounts |

Seed deletes workspace rows and recreates them. Do not run it against a database you need to keep.

## Honest limits

- Keyword playbook, not a legal ontology and not a model classifier.
- Intake is pasted text. Uploads are stored files, not parsed documents.
- Notifications stay in the app. Nothing is emailed.
- One SQLite file. Not a multi-server deployment.
- No SSO, e-signature, or payment collection. Pricing is informational.
- The session cookie carries identity for the middleware gate. Every permission decision is read again from the database.

## Contact

Imran Ahmed
Email: me@imrandev.bd
GitHub: https://github.com/imranbru99
