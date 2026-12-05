import { prisma } from "./prisma";

export async function writeAudit(entry: {
  actorId?: string | null;
  action: string;
  entityType: string;
  entityId?: string | null;
  metadata?: Record<string, unknown>;
}) {
  await prisma.auditLog.create({
    data: {
      actorId: entry.actorId || null,
      action: entry.action,
      entityType: entry.entityType,
      entityId: entry.entityId || "",
      metadata: entry.metadata ? JSON.stringify(entry.metadata) : "",
    },
  });
}
