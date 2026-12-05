import type { Prisma } from "@prisma/client";

export const contractWorkspaceInclude = {
  owner: { select: { id: true, name: true, email: true } },
  clauses: {
    orderBy: { position: "asc" as const },
    include: {
      flags: { orderBy: { createdAt: "asc" as const }, include: { resolvedBy: { select: { name: true } } } },
    },
  },
  flags: {
    orderBy: { createdAt: "desc" as const },
    include: { resolvedBy: { select: { name: true } } },
  },
  assignments: {
    orderBy: { createdAt: "desc" as const },
    include: {
      assignee: { select: { id: true, name: true, email: true } },
      assigner: { select: { name: true } },
    },
  },
} satisfies Prisma.ContractInclude;

export type ContractWorkspaceData = Prisma.ContractGetPayload<{ include: typeof contractWorkspaceInclude }>;

export type ReviewerOption = {
  id: string;
  name: string;
  email: string;
  roleName: string;
};
