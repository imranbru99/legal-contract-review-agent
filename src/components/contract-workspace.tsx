import Link from "next/link";
import { assignReviewer, decideFlag, reopenFlag, runReview, setContractStatus, updateAssignment } from "@/server/contract-actions";
import type { ContractWorkspaceData, ReviewerOption } from "@/lib/contract-view";
import { ASSIGNMENT_STATUSES } from "@/lib/constants";
import { formatDate } from "@/lib/format";
import { Badge, btnPrimary, btnSecondary, panel } from "./ui";

export function ContractWorkspace({
  contract,
  reviewers,
  playbookEnabled,
  canWrite,
  canApprove,
  canResolve,
  canAssign,
  canReopen,
  actorId,
}: {
  contract: ContractWorkspaceData;
  reviewers: ReviewerOption[];
  playbookEnabled: boolean;
  canWrite: boolean;
  canApprove: boolean;
  canResolve: boolean;
  canAssign: boolean;
  canReopen: boolean;
  actorId: string;
}) {
  const looseFlags = contract.flags.filter((flag) => !flag.clauseId);
  const openCount = contract.flags.filter((flag) => flag.status === "open").length;

  return (
    <div className="space-y-6">
      <section className={`${panel} p-5`}>
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-copper">{contract.type}</p>
            <h1 className="mt-1 font-serif text-3xl">{contract.title}</h1>
            <p className="mt-2 text-muted">
              {contract.counterparty} · Owner {contract.owner.name}
            </p>
          </div>
          <Badge value={contract.status} />
        </div>
        <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-3">
          <div>
            <dt className="text-muted">Effective</dt>
            <dd className="font-semibold">{formatDate(contract.effectiveDate)}</dd>
          </div>
          <div>
            <dt className="text-muted">Renewal</dt>
            <dd className="font-semibold">{formatDate(contract.renewalDate)}</dd>
          </div>
          <div>
            <dt className="text-muted">Open flags</dt>
            <dd className="font-semibold">{openCount}</dd>
          </div>
        </dl>
        <div className="mt-4 flex flex-wrap gap-2">
          {canWrite ? (
            <Link href={`/contracts/${contract.id}/edit`} className={btnSecondary}>
              Edit text
            </Link>
          ) : null}
          {canWrite ? (
            <form action={runReview}>
              <input type="hidden" name="contractId" value={contract.id} />
              <button type="submit" className={btnPrimary}>
                Run review
              </button>
            </form>
          ) : null}
        </div>
        {!playbookEnabled ? (
          <p className="mt-3 text-sm text-copper" role="status">
            The playbook feature flag is off. Run review will not create flags until an administrator turns it on.
          </p>
        ) : null}
      </section>

      {canApprove || canWrite ? (
        <section className={`${panel} p-5`}>
          <h2 className="font-serif text-2xl">Status</h2>
          <div className="mt-3 flex flex-wrap gap-4">
            {canApprove ? (
              <form action={setContractStatus} className="flex flex-wrap items-end gap-2">
                <input type="hidden" name="contractId" value={contract.id} />
                <input type="hidden" name="decision" value="approved" />
                <button type="submit" className={btnPrimary}>Approve</button>
              </form>
            ) : null}
            {canApprove ? (
              <form action={setContractStatus} className="flex flex-col gap-2 sm:flex-row sm:items-end">
                <input type="hidden" name="contractId" value={contract.id} />
                <input type="hidden" name="decision" value="rejected" />
                <div>
                  <label htmlFor="reject-note" className="text-sm font-semibold">Rejection note</label>
                  <input id="reject-note" name="note" required minLength={3} className="field mt-1" />
                </div>
                <button type="submit" className={btnSecondary}>Reject</button>
              </form>
            ) : null}
            {canWrite && contract.status !== "draft" ? (
              <form action={setContractStatus}>
                <input type="hidden" name="contractId" value={contract.id} />
                <input type="hidden" name="decision" value="draft" />
                <button type="submit" className={btnSecondary}>Return to draft</button>
              </form>
            ) : null}
          </div>
        </section>
      ) : null}

      <section className={`${panel} p-5`}>
        <h2 className="font-serif text-2xl">Reviewers</h2>
        {contract.assignments.length === 0 ? (
          <p className="mt-2 text-sm text-muted">No reviewer is assigned yet.</p>
        ) : (
          <ul className="mt-3 space-y-3">
            {contract.assignments.map((assignment) => (
              <li key={assignment.id} className="rounded-md border border-line p-3 text-sm">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p>
                    <span className="font-semibold">{assignment.assignee.name}</span>
                    <span className="text-muted"> · assigned by {assignment.assigner.name}</span>
                  </p>
                  <Badge value={assignment.status} />
                </div>
                <p className="mt-1 text-muted">Due {formatDate(assignment.dueDate)}</p>
                {assignment.note ? <p className="mt-1">{assignment.note}</p> : null}
                {canAssign || assignment.assigneeId === actorId ? (
                <form action={updateAssignment} className="mt-2 flex flex-wrap items-end gap-2">
                  <input type="hidden" name="assignmentId" value={assignment.id} />
                  <label className="text-xs font-semibold" htmlFor={`assignment-${assignment.id}`}>
                    Update status
                    <select id={`assignment-${assignment.id}`} name="status" defaultValue={assignment.status} className="field mt-1">
                      {ASSIGNMENT_STATUSES.map((status) => (
                        <option key={status} value={status}>{status}</option>
                      ))}
                    </select>
                  </label>
                  <button type="submit" className={btnSecondary}>Save</button>
                </form>
                ) : null}
              </li>
            ))}
          </ul>
        )}
        {canAssign && reviewers.length > 0 ? (
          <form action={assignReviewer} className="mt-4 grid gap-3 border-t border-line pt-4 sm:grid-cols-2">
            <input type="hidden" name="contractId" value={contract.id} />
            <label className="text-sm font-semibold" htmlFor="assigneeId">
              Assign counsel
              <select id="assigneeId" name="assigneeId" required className="field mt-1">
                <option value="">Choose a reviewer</option>
                {reviewers.map((reviewer) => (
                  <option key={reviewer.id} value={reviewer.id}>
                    {reviewer.name} ({reviewer.roleName})
                  </option>
                ))}
              </select>
            </label>
            <label className="text-sm font-semibold" htmlFor="dueDate">
              Due date
              <input id="dueDate" name="dueDate" type="date" className="field mt-1" />
            </label>
            <label className="text-sm font-semibold sm:col-span-2" htmlFor="assignment-note">
              Note
              <textarea id="assignment-note" name="note" rows={3} className="field mt-1" />
            </label>
            <button type="submit" className={btnPrimary}>Assign reviewer</button>
          </form>
        ) : null}
      </section>

      <section className="space-y-4">
        <h2 className="font-serif text-2xl">Clauses</h2>
        {contract.clauses.length === 0 ? (
          <p className="text-sm text-muted">Run a review to split this text into clauses and match the playbook.</p>
        ) : null}
        {contract.clauses.map((clause) => (
          <article key={clause.id} className={`${panel} p-5`}>
            <h3 className="font-serif text-xl">
              {clause.position + 1}. {clause.heading}
            </h3>
            <p className="mt-2 whitespace-pre-wrap text-sm leading-6">{clause.body}</p>
            <div className="mt-4 space-y-3">
              {clause.flags.map((flag) => (
                <FlagCard
                  key={flag.id}
                  flag={flag}
                  returnTo={`/contracts/${contract.id}`}
                  canResolve={canResolve}
                  canReopen={canReopen}
                />
              ))}
            </div>
          </article>
        ))}
      </section>

      {looseFlags.length > 0 ? (
        <section className="space-y-3">
          <h2 className="font-serif text-2xl">Flags without a clause</h2>
          {looseFlags.map((flag) => (
            <FlagCard
              key={flag.id}
              flag={flag}
              returnTo={`/contracts/${contract.id}`}
              canResolve={canResolve}
              canReopen={canReopen}
            />
          ))}
        </section>
      ) : null}
    </div>
  );
}

function FlagCard({
  flag,
  returnTo,
  canResolve,
  canReopen,
}: {
  flag: {
    id: string;
    severity: string;
    status: string;
    ruleCode: string;
    explanation: string;
    note: string;
    resolvedBy: { name: string } | null;
  };
  returnTo: string;
  canResolve: boolean;
  canReopen: boolean;
}) {
  return (
    <div className="rounded-md border border-line p-3">
      <div className="flex flex-wrap items-center gap-2">
        <Badge value={flag.severity} />
        <Badge value={flag.status} />
        <span className="text-sm font-semibold">{flag.ruleCode}</span>
      </div>
      <p className="mt-2 text-sm leading-6">{flag.explanation}</p>
      {flag.note ? <p className="mt-2 text-sm text-muted">Note: {flag.note}</p> : null}
      {flag.resolvedBy ? <p className="mt-1 text-xs text-muted">Recorded by {flag.resolvedBy.name}</p> : null}
      {flag.status === "open" && canResolve ? (
        <form action={decideFlag} className="mt-3 grid gap-2">
          <input type="hidden" name="flagId" value={flag.id} />
          <input type="hidden" name="returnTo" value={returnTo} />
          <label className="text-sm font-semibold" htmlFor={`note-${flag.id}`}>
            Decision note
            <textarea id={`note-${flag.id}`} name="note" required minLength={3} rows={3} className="field mt-1" />
          </label>
          <div className="flex flex-wrap gap-2">
            <button type="submit" name="decision" value="accepted" className={btnSecondary}>
              Accept risk
            </button>
            <button type="submit" name="decision" value="resolved" className={btnPrimary}>
              Mark resolved
            </button>
          </div>
        </form>
      ) : null}
      {flag.status !== "open" && canReopen ? (
        <form action={reopenFlag} className="mt-3">
          <input type="hidden" name="flagId" value={flag.id} />
          <input type="hidden" name="returnTo" value={returnTo} />
          <button type="submit" className={btnSecondary}>Reopen flag</button>
        </form>
      ) : null}
    </div>
  );
}
