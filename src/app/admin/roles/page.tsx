import Link from "next/link";
import { deleteRole } from "@/server/admin-actions";
import { ConfirmSubmit } from "@/components/confirm-submit";
import { Feedback, PageHeader, btnDanger, btnPrimary, btnSecondary } from "@/components/ui";
import { can } from "@/lib/access";
import { requirePermission } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { one } from "@/lib/validators";

export default async function RolesPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const actor = await requirePermission("roles.read");
  const sp = await searchParams;
  const roles = await prisma.role.findMany({ include: { _count: { select: { users: true, permissions: true } } }, orderBy: { name: "asc" } });
  return (
    <div>
      <PageHeader
        title="Roles"
        lede="Permissions are stored on the role. Counsel can read this list and cannot save changes."
        actions={can(actor, "roles.write") ? <Link href="/admin/roles/new" className={btnPrimary}>New role</Link> : null}
      />
      <Feedback notice={one(sp.notice)} error={one(sp.error)} />
      <div className="overflow-x-auto rounded-lg border border-line bg-surface">
        <table className="w-full min-w-[640px] text-left text-sm">
          <caption className="sr-only">Roles</caption>
          <thead className="text-muted"><tr><th className="px-3 py-2">Role</th><th className="px-3 py-2">Users</th><th className="px-3 py-2">Permissions</th><th className="px-3 py-2"></th></tr></thead>
          <tbody>
            {roles.map((role) => (
              <tr key={role.id} className="border-t border-line">
                <td className="px-3 py-2">
                  <p className="font-semibold">{role.name}</p>
                  <p className="text-xs text-muted">{role.description}</p>
                </td>
                <td className="px-3 py-2">{role._count.users}</td>
                <td className="px-3 py-2">{role._count.permissions}</td>
                <td className="px-3 py-2">
                  <div className="flex gap-2">
                    <Link className={btnSecondary} href={`/admin/roles/${role.id}`}>{can(actor, "roles.write") ? "Edit" : "View"}</Link>
                    {can(actor, "roles.write") && !role.system ? (
                      <form action={deleteRole}>
                        <input type="hidden" name="id" value={role.id} />
                        <ConfirmSubmit className={btnDanger} label="Delete" message="Delete this role?" />
                      </form>
                    ) : null}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
