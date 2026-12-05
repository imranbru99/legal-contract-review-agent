import { redirect } from "next/navigation";
import { prisma } from "./prisma";
import { clearSessionCookie, getSessionPayload } from "./session";

export type Actor = {
  id: string;
  email: string;
  name: string;
  title: string;
  department: string;
  phone: string;
  theme: string;
  roleId: string;
  roleName: string;
  permissions: Set<string>;
};

export async function getActor(): Promise<Actor | null> {
  const payload = await getSessionPayload();
  if (!payload?.sub || typeof payload.sub !== "string") return null;

  const user = await prisma.user.findUnique({
    where: { id: payload.sub },
    select: {
      id: true,
      email: true,
      name: true,
      title: true,
      department: true,
      phone: true,
      theme: true,
      roleId: true,
      role: {
        select: {
          name: true,
          permissions: { select: { permission: { select: { key: true } } } },
        },
      },
    },
  });

  if (!user) {
    await clearSessionCookie();
    return null;
  }

  return {
    id: user.id,
    email: user.email,
    name: user.name,
    title: user.title,
    department: user.department,
    phone: user.phone,
    theme: user.theme,
    roleId: user.roleId,
    roleName: user.role.name,
    permissions: new Set(user.role.permissions.map((item) => item.permission.key)),
  };
}

export async function requireActor() {
  const actor = await getActor();
  if (!actor) redirect("/login");
  return actor;
}

export async function requirePermission(key: string) {
  const actor = await requireActor();
  if (!actor.permissions.has(key)) redirect("/403");
  return actor;
}
