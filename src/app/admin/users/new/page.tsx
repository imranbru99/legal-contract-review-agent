import { UserForm } from "@/components/admin-forms";
import { Feedback, PageHeader } from "@/components/ui";
import { can } from "@/lib/access";
import { requirePermission } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { saveUser } from "@/server/admin-actions";
import { one } from "@/lib/validators";

export default async function NewUserPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const actor = await requirePermission("users.write");
  const sp = await searchParams;
  const roles = await prisma.role.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true } });
  return (
    <div>
      <PageHeader title="New user" />
      <Feedback error={one(sp.error)} />
      <UserForm action={saveUser} roles={roles} canAssignRole={can(actor, "roles.write")} />
    </div>
  );
}
