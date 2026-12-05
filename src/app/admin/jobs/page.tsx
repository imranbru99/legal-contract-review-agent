import { enqueueReviewJob, processJobsAction, requeueJob } from "@/server/admin-actions";
import { Badge, EmptyState, Feedback, PageHeader, btnPrimary, btnSecondary } from "@/components/ui";
import { can } from "@/lib/access";
import { requirePermission } from "@/lib/auth";
import { formatDateTime } from "@/lib/format";
import { prisma } from "@/lib/prisma";
import { one } from "@/lib/validators";

export default async function JobsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const actor = await requirePermission("jobs.read");
  const sp = await searchParams;
  const [jobs, contracts] = await Promise.all([
    prisma.job.findMany({ orderBy: { createdAt: "desc" }, take: 50 }),
    prisma.contract.findMany({ orderBy: { title: "asc" }, select: { id: true, title: true } }),
  ]);
  return (
    <div>
      <PageHeader
        title="Job queue"
        lede="CONTRACT_REVIEW runs the playbook engine. The same table is ready for a future clause-classifier job. npm run jobs drains pending work from the command line."
      />
      <Feedback notice={one(sp.notice)} error={one(sp.error)} />
      {can(actor, "jobs.write") ? (
        <div className="mb-6 grid gap-4 lg:grid-cols-2">
          <form action={enqueueReviewJob} className="rounded-lg border border-line bg-surface p-4">
            <h2 className="font-serif text-xl">Enqueue a review</h2>
            <label className="mt-3 block text-sm font-semibold" htmlFor="contractId">
              Contract
              <select id="contractId" name="contractId" required className="field mt-1">
                <option value="">Choose a contract</option>
                {contracts.map((contract) => (
                  <option key={contract.id} value={contract.id}>{contract.title}</option>
                ))}
              </select>
            </label>
            <button type="submit" className={`${btnSecondary} mt-3`}>Queue CONTRACT_REVIEW</button>
          </form>
          <form action={processJobsAction} className="rounded-lg border border-line bg-surface p-4">
            <h2 className="font-serif text-xl">Process pending jobs</h2>
            <p className="mt-2 text-sm text-muted">Runs every pending job whose time has arrived, including reviews queued above.</p>
            <button type="submit" className={`${btnPrimary} mt-3`}>Process queue</button>
          </form>
        </div>
      ) : null}
      {jobs.length === 0 ? <EmptyState title="Queue is empty" body="Enqueue a contract review to see it here." /> : (
        <div className="overflow-x-auto rounded-lg border border-line bg-surface">
          <table className="w-full min-w-[760px] text-left text-sm">
            <caption className="sr-only">Jobs</caption>
            <thead className="text-muted"><tr><th className="px-3 py-2">Type</th><th className="px-3 py-2">Status</th><th className="px-3 py-2">Attempts</th><th className="px-3 py-2">Created</th><th className="px-3 py-2">Error</th><th className="px-3 py-2"></th></tr></thead>
            <tbody>
              {jobs.map((job) => (
                <tr key={job.id} className="border-t border-line align-top">
                  <td className="px-3 py-2 font-semibold">{job.type}</td>
                  <td className="px-3 py-2"><Badge value={job.status} /></td>
                  <td className="px-3 py-2">{job.attempts}</td>
                  <td className="px-3 py-2">{formatDateTime(job.createdAt)}</td>
                  <td className="px-3 py-2 text-xs text-muted">{job.lastError || "—"}</td>
                  <td className="px-3 py-2">
                    {job.status === "failed" && can(actor, "jobs.write") ? (
                      <form action={requeueJob}>
                        <input type="hidden" name="jobId" value={job.id} />
                        <button type="submit" className={btnSecondary}>Requeue</button>
                      </form>
                    ) : null}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
