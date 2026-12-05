import { BarList } from "@/components/charts";
import { PageHeader } from "@/components/ui";
import { requirePermission } from "@/lib/auth";
import { CONTRACT_STATUSES, SEVERITIES } from "@/lib/constants";
import { formatDateTime } from "@/lib/format";
import { prisma } from "@/lib/prisma";

export default async function AdminHomePage() {
  await requirePermission("admin.access");
  const [flagGroups, contractGroups, recent] = await Promise.all([
    prisma.riskFlag.groupBy({ by: ["severity"], _count: { _all: true } }),
    prisma.contract.groupBy({ by: ["status"], _count: { _all: true } }),
    prisma.auditLog.findMany({ orderBy: { createdAt: "desc" }, take: 8, include: { actor: { select: { name: true } } } }),
  ]);
  const flagMap = new Map(flagGroups.map((row) => [row.severity, row._count._all]));
  const statusMap = new Map(contractGroups.map((row) => [row.status, row._count._all]));

  return (
    <div>
      <PageHeader
        kicker="Operations"
        title="Workspace picture"
        lede="Flag volume by severity and contracts by status. Counts include open, accepted, and resolved flags."
      />
      <div className="grid gap-4 lg:grid-cols-2">
        <BarList
          title="Flags by severity"
          description="Every risk flag currently stored."
          rows={SEVERITIES.map((severity) => ({ label: severity, value: flagMap.get(severity) ?? 0 }))}
        />
        <BarList
          title="Contracts by status"
          description="Draft, in review, flagged, approved, and rejected."
          rows={CONTRACT_STATUSES.map((status) => ({ label: status, value: statusMap.get(status) ?? 0 }))}
        />
      </div>
      <section className="mt-8">
        <h2 className="font-serif text-2xl">Recent audit</h2>
        <ul className="mt-3 space-y-2 text-sm">
          {recent.map((entry) => (
            <li key={entry.id} className="rounded-md border border-line bg-surface px-3 py-2">
              <span className="font-semibold">{entry.action}</span>
              <span className="text-muted"> · {entry.actor?.name || "System"} · {formatDateTime(entry.createdAt)}</span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
