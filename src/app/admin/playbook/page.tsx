import Link from "next/link";
import { deletePlaybookRule } from "@/server/admin-actions";
import { ConfirmSubmit } from "@/components/confirm-submit";
import { Badge, EmptyState, Feedback, PageHeader, btnDanger, btnPrimary, btnSecondary } from "@/components/ui";
import { can } from "@/lib/access";
import { requirePermission } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getSetting } from "@/lib/settings";
import { one } from "@/lib/validators";

export default async function PlaybookPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const actor = await requirePermission("playbook.read");
  const sp = await searchParams;
  const rules = await prisma.playbookRule.findMany({ orderBy: { code: "asc" } });
  const enabled = (await getSetting("playbookEnabled")) === "true";
  return (
    <div>
      <PageHeader
        title="Playbook"
        lede={enabled ? "The playbook is on. Reviews will match these rules." : "The playbook feature flag is off. Reviews will not create flags."}
        actions={can(actor, "playbook.write") ? <Link href="/admin/playbook/new" className={btnPrimary}>New rule</Link> : null}
      />
      <Feedback notice={one(sp.notice)} error={one(sp.error)} />
      {rules.length === 0 ? <EmptyState title="No rules" body="Add a keyword rule before running review." /> : (
        <div className="overflow-x-auto rounded-lg border border-line bg-surface">
          <table className="w-full min-w-[760px] text-left text-sm">
            <caption className="sr-only">Playbook rules</caption>
            <thead className="text-muted"><tr><th className="px-3 py-2">Code</th><th className="px-3 py-2">Title</th><th className="px-3 py-2">Pattern</th><th className="px-3 py-2">Severity</th><th className="px-3 py-2">Active</th><th className="px-3 py-2"></th></tr></thead>
            <tbody>
              {rules.map((rule) => (
                <tr key={rule.id} className="border-t border-line">
                  <td className="px-3 py-2 font-semibold">{rule.code}</td>
                  <td className="px-3 py-2">{rule.title}</td>
                  <td className="px-3 py-2">{rule.pattern}</td>
                  <td className="px-3 py-2"><Badge value={rule.severity} /></td>
                  <td className="px-3 py-2">{rule.active ? "Yes" : "No"}</td>
                  <td className="px-3 py-2">
                    <div className="flex gap-2">
                      {can(actor, "playbook.write") ? <Link className={btnSecondary} href={`/admin/playbook/${rule.id}/edit`}>Edit</Link> : null}
                      {can(actor, "playbook.write") ? (
                        <form action={deletePlaybookRule}>
                          <input type="hidden" name="id" value={rule.id} />
                          <ConfirmSubmit className={btnDanger} label="Delete" message="Delete this playbook rule?" />
                        </form>
                      ) : null}
                    </div>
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
