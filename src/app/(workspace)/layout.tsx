import type { Metadata } from "next";
import type { ReactNode } from "react";
import { WorkspaceShell } from "@/components/workspace-shell";
import { requireActor } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getSetting } from "@/lib/settings";

export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

export default async function WorkspaceLayout({ children }: { children: ReactNode }) {
  const actor = await requireActor();
  const orgName = await getSetting("orgName", "Legal operations");
  const unread = await prisma.notification.count({ where: { userId: actor.id, read: false } });
  return (
    <WorkspaceShell actor={actor} orgName={orgName} unread={unread}>
      <main id="content">{children}</main>
    </WorkspaceShell>
  );
}
