import { notFound, redirect } from "next/navigation";
import { UserForm } from "@/components/admin-forms";
import { Feedback, PageHeader } from "@/components/ui";
import { can, canEditAccount } from "@/lib/access";
import { requireActor } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { saveUser } from "@/server/admin-actions";
import { one } from "@/lib/validators";

export default async function EditUserPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const actor = await requireActor();
  if (!can(actor, "users.write")) redirect("/403");
  const { id } = await params;
  const sp = await searchParams;
  const user = await prisma.user.findUnique({ where: { id }, include: { role: true } });
  if (!user) notFound();
  if (!canEditAccount(actor, { id: user.id, roleName: user.role.name })) redirect("/403");
  const roles = await prisma.role.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true } });
  return (
    <div>
      <PageHeader title={`Edit ${user.name}`} />
      <Feedback error={one(sp.error)} />
      <UserForm
        action={saveUser}
        roles={roles}
        canAssignRole={can(actor, "roles.write")}
        user={{
          id: user.id,
          name: user.name,
          email: user.email,
          title: user.title,
          department: user.department,
          phone: user.phone,
          roleId: user.roleId,
        }}
      />
    </div>
  );
}
