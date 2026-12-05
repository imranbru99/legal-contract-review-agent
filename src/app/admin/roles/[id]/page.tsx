import { notFound } from "next/navigation";
import { RoleForm } from "@/components/admin-forms";
import { Feedback, PageHeader } from "@/components/ui";
import { can } from "@/lib/access";
import { requirePermission } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { saveRole } from "@/server/admin-actions";
import { one } from "@/lib/validators";

export default async function EditRolePage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const actor = await requirePermission("roles.read");
  const { id } = await params;
  const sp = await searchParams;
  const role = await prisma.role.findUnique({
    where: { id },
    include: { permissions: { include: { permission: true } } },
  });
  if (!role) notFound();
  return (
    <div>
      <PageHeader title={role.name} lede={role.description} />
      <Feedback error={one(sp.error)} />
      <RoleForm
        action={saveRole}
        role={role}
        readOnly={!can(actor, "roles.write")}
        selected={role.permissions.map((item) => item.permission.key)}
      />
    </div>
  );
}
