import { FlagForm } from "@/components/admin-forms";
import { Feedback, PageHeader } from "@/components/ui";
import { requirePermission } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { saveFlag } from "@/server/admin-actions";
import { one } from "@/lib/validators";

export default async function NewFlagPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requirePermission("flags.write");
  const sp = await searchParams;
  const [contracts, clauses] = await Promise.all([
    prisma.contract.findMany({ orderBy: { title: "asc" }, select: { id: true, title: true } }),
    prisma.clause.findMany({ include: { contract: { select: { title: true } } }, orderBy: { position: "asc" } }),
  ]);
  return (
    <div>
      <PageHeader title="New flag" lede="Use this when a reviewer wants a flag the keyword rules did not raise." />
      <Feedback error={one(sp.error)} />
      <FlagForm
        action={saveFlag}
        contracts={contracts}
        clauses={clauses.map((clause) => ({ id: clause.id, heading: clause.heading, contractTitle: clause.contract.title }))}
      />
    </div>
  );
}
