import { JOB_CONTRACT_REVIEW } from "./constants";
import { prisma } from "./prisma";
import { runContractReview } from "./review-engine";

export type JobResult = { id: string; status: string; error?: string };

type ReviewPayload = { contractId?: string; requestedBy?: string };

/**
 * CONTRACT_REVIEW runs the playbook keyword engine.
 * A future CLAUSE_CLASSIFY job can call a model adapter from this same switch
 * without a new queue table. Unknown types fail visibly so they are not dropped.
 */
export async function processPendingJobs(options?: { limit?: number; jobId?: string }) {
  const limit = options?.limit ?? 25;
  const results: JobResult[] = [];

  for (let index = 0; index < limit; index += 1) {
    const next = await prisma.job.findFirst({
      where: {
        status: "pending",
        // A short cushion keeps a job created this same millisecond from looking "not yet due"
        // when the database clock and the process clock disagree by a few milliseconds.
        runAt: { lte: new Date(Date.now() + 2000) },
        ...(options?.jobId ? { id: options.jobId } : {}),
      },
      orderBy: { createdAt: "asc" },
    });
    if (!next) break;

    const claimed = await prisma.job.updateMany({
      where: { id: next.id, status: "pending" },
      data: {
        status: "processing",
        startedAt: new Date(),
        attempts: { increment: 1 },
      },
    });
    if (claimed.count === 0) continue;

    try {
      if (next.type !== JOB_CONTRACT_REVIEW) {
        throw new Error(`Unknown job type ${next.type}.`);
      }
      const payload = JSON.parse(next.payload) as ReviewPayload;
      if (!payload.contractId) throw new Error("Job payload is missing contractId.");
      await runContractReview(payload.contractId, payload.requestedBy ?? null);
      await prisma.job.update({
        where: { id: next.id },
        data: { status: "completed", finishedAt: new Date(), lastError: "" },
      });
      results.push({ id: next.id, status: "completed" });
    } catch (error) {
      const message = error instanceof Error ? error.message : "Job failed.";
      await prisma.job.update({
        where: { id: next.id },
        data: { status: "failed", finishedAt: new Date(), lastError: message.slice(0, 1000) },
      });
      results.push({ id: next.id, status: "failed", error: message });
    }

    if (options?.jobId) break;
  }

  return results;
}
