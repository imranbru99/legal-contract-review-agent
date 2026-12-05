import { EmptyState, PageHeader } from "@/components/ui";
import { requirePermission } from "@/lib/auth";
import { formatDateTime } from "@/lib/format";
import { prisma } from "@/lib/prisma";

export default async function AuditPage() {
  await requirePermission("audit.read");
  const entries = await prisma.auditLog.findMany({
    orderBy: { createdAt: "desc" },
    take: 200,
    include: { actor: { select: { name: true, email: true } } },
  });
  return (
    <div>
      <PageHeader title="Audit log" lede="The latest 200 workspace events. Metadata is the JSON stored with the action." />
      {entries.length === 0 ? <EmptyState title="No events yet" body="Sign-in, reviews, and edits will appear here." /> : (
        <div className="overflow-x-auto rounded-lg border border-line bg-surface">
          <table className="w-full min-w-[860px] text-left text-sm">
            <caption className="sr-only">Audit log</caption>
            <thead className="text-muted"><tr><th className="px-3 py-2">When</th><th className="px-3 py-2">Actor</th><th className="px-3 py-2">Action</th><th className="px-3 py-2">Entity</th><th className="px-3 py-2">Metadata</th></tr></thead>
            <tbody>
              {entries.map((entry) => (
                <tr key={entry.id} className="border-t border-line align-top">
                  <td className="px-3 py-2 whitespace-nowrap">{formatDateTime(entry.createdAt)}</td>
                  <td className="px-3 py-2">{entry.actor?.name || "System"}</td>
                  <td className="px-3 py-2 font-semibold">{entry.action}</td>
                  <td className="px-3 py-2">{entry.entityType}</td>
                  <td className="px-3 py-2 max-w-sm break-words text-xs text-muted">{entry.metadata || "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
