import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { ContractWorkspace } from "@/components/contract-workspace";
import { Feedback } from "@/components/ui";
import { can, canReadContract, canResolveFlag, canWriteContract } from "@/lib/access";
import { requireActor } from "@/lib/auth";
import { contractWorkspaceInclude } from "@/lib/contract-view";
import { roleLabel } from "@/lib/format";
import { prisma } from "@/lib/prisma";
import { getSetting } from "@/lib/settings";
import { one } from "@/lib/validators";

type Params = { params: Promise<{ id: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> };

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const contract = await prisma.contract.findUnique({ where: { id }, select: { title: true } });
  return { title: contract?.title || "Contract" };
}

export default async function ContractPage({ params, searchParams }: Params) {
  const actor = await requireActor();
  const { id } = await params;
  const sp = await searchParams;
  const contract = await prisma.contract.findUnique({ where: { id }, include: contractWorkspaceInclude });
  if (!contract) notFound();
  if (!canReadContract(actor, contract.ownerId)) redirect("/403");
  const reviewers = await prisma.user.findMany({
    where: { role: { permissions: { some: { permission: { key: "reviews.perform" } } } } },
    select: { id: true, name: true, email: true, role: { select: { name: true } } },
    orderBy: { name: "asc" },
  });
  return (
    <div>
      <Feedback notice={one(sp.notice)} error={one(sp.error)} />
      <ContractWorkspace
        contract={contract}
        actorId={actor.id}
        playbookEnabled={(await getSetting("playbookEnabled")) === "true"}
        canWrite={canWriteContract(actor, contract.ownerId)}
        canApprove={can(actor, "contracts.approve")}
        canResolve={canResolveFlag(actor, contract.ownerId)}
        canAssign={can(actor, "assignments.write")}
        canReopen={can(actor, "flags.resolve_all")}
        reviewers={reviewers.map((reviewer) => ({
          id: reviewer.id,
          name: reviewer.name,
          email: reviewer.email,
          roleName: roleLabel(reviewer.role.name),
        }))}
      />
    </div>
  );
}
