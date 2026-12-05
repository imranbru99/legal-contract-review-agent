import Link from "next/link";
import { deleteUser } from "@/server/admin-actions";
import { ConfirmSubmit } from "@/components/confirm-submit";
import { EmptyState, Feedback, PageHeader, btnDanger, btnPrimary, btnSecondary } from "@/components/ui";
import { can } from "@/lib/access";
import { requirePermission } from "@/lib/auth";
import { roleLabel } from "@/lib/format";
import { prisma } from "@/lib/prisma";
import { one } from "@/lib/validators";

export default async function UsersPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const actor = await requirePermission("users.read");
  const sp = await searchParams;
  const users = await prisma.user.findMany({ include: { role: true }, orderBy: { name: "asc" } });
  return (
    <div>
      <PageHeader
        title="Users"
        lede="Counsel can edit business users. Only an administrator can delete an account or change a role."
        actions={can(actor, "users.write") ? <Link href="/admin/users/new" className={btnPrimary}>New user</Link> : null}
      />
      <Feedback notice={one(sp.notice)} error={one(sp.error)} />
      {users.length === 0 ? <EmptyState title="No users" body="Seed the workspace or create an account." /> : (
        <div className="overflow-x-auto rounded-lg border border-line bg-surface">
          <table className="w-full min-w-[720px] text-left text-sm">
            <caption className="sr-only">Users</caption>
            <thead className="text-muted"><tr><th className="px-3 py-2">Name</th><th className="px-3 py-2">Email</th><th className="px-3 py-2">Role</th><th className="px-3 py-2"></th></tr></thead>
            <tbody>
              {users.map((user) => {
                const editable = can(actor, "roles.write") || user.role.name === "USER" || user.id === actor.id;
                return (
                  <tr key={user.id} className="border-t border-line">
                    <td className="px-3 py-2 font-semibold">{user.name}</td>
                    <td className="px-3 py-2">{user.email}</td>
                    <td className="px-3 py-2">{roleLabel(user.role.name)}</td>
                    <td className="px-3 py-2">
                      <div className="flex gap-2">
                        {can(actor, "users.write") && editable ? <Link className={btnSecondary} href={`/admin/users/${user.id}/edit`}>Edit</Link> : null}
                        {can(actor, "users.delete") && user.id !== actor.id ? (
                          <form action={deleteUser}>
                            <input type="hidden" name="id" value={user.id} />
                            <ConfirmSubmit className={btnDanger} label="Delete" message="Delete this account?" />
                          </form>
                        ) : null}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
