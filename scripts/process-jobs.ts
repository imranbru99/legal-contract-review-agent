import { processPendingJobs } from "../src/lib/jobs";
import { prisma } from "../src/lib/prisma";

async function main() {
  const results = await processPendingJobs();
  if (results.length === 0) {
    console.log("No pending jobs.");
  }
  for (const result of results) {
    if (result.status === "failed") console.error(`FAILED ${result.id}: ${result.error ?? "Job failed."}`);
    else console.log(`COMPLETED ${result.id}`);
  }
  const failed = results.filter((result) => result.status === "failed").length;
  await prisma.$disconnect();
  process.exit(failed > 0 ? 1 : 0);
}

main().catch(async (error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  await prisma.$disconnect();
  process.exit(1);
});
