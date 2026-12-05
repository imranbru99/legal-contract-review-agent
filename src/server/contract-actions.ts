"use server";

import { redirect } from "next/navigation";
import { can, canReadContract, canResolveFlag, canWriteContract } from "@/lib/access";
import { requireActor } from "@/lib/auth";
import { writeAudit } from "@/lib/audit";
import {
  ASSIGNMENT_STATUSES,
  CONTRACT_TYPES,
  JOB_CONTRACT_REVIEW,
} from "@/lib/constants";
import { processPendingJobs } from "@/lib/jobs";
import { prisma } from "@/lib/prisma";
import { redirectWith } from "@/lib/redirects";
import { getSetting } from "@/lib/settings";
import { readDate, readEnum, readText, safeNext } from "@/lib/validators";

async function loadWritableContract(id: string) {
  const actor = await requireActor();
  const contract = await prisma.contract.findUnique({ where: { id } });
  if (!contract || !canWriteContract(actor, contract.ownerId)) redirect("/403");
  return { actor, contract };
}

export async function createContract(formData: FormData) {
  const actor = await requireActor();
  const fromAdmin = String(formData.get("from")) === "admin";
  const back = fromAdmin ? "/admin/contracts/new" : "/contracts/new";
  if (fromAdmin) {
    if (!can(actor, "contracts.write_all")) redirect("/403");
  } else if (!can(actor, "contracts.write_own") && !can(actor, "contracts.write_all")) {
    redirect("/403");
  }

  const title = readText(formData, "title", "Title", { required: true, max: 160, min: 3 });
  const counterparty = readText(formData, "counterparty", "Counterparty", { required: true, max: 160, min: 2 });
  const rawText = readText(formData, "rawText", "Contract text", { required: true, max: 100000, min: 40 });
  const type = readEnum(formData, "type", "Contract type", CONTRACT_TYPES);
  const effectiveDate = readDate(formData, "effectiveDate", "Effective date");
  const renewalDate = readDate(formData, "renewalDate", "Renewal date");
  if ("error" in title) redirectWith(back, { error: title.error });
  if ("error" in counterparty) redirectWith(back, { error: counterparty.error });
  if ("error" in rawText) redirectWith(back, { error: rawText.error });
  if ("error" in type) redirectWith(back, { error: type.error });
  if ("error" in effectiveDate) redirectWith(back, { error: effectiveDate.error });
  if ("error" in renewalDate) redirectWith(back, { error: renewalDate.error });

  let ownerId = actor.id;
  if (fromAdmin && can(actor, "contracts.write_all")) {
    const requested = String(formData.get("ownerId") || actor.id);
    const owner = await prisma.user.findUnique({ where: { id: requested }, select: { id: true } });
    if (!owner) redirectWith(back, { error: "Choose a valid owner." });
    ownerId = owner.id;
  }

  const contract = await prisma.contract.create({
    data: {
      title: title.value,
      counterparty: counterparty.value,
      type: type.value,
      rawText: rawText.value,
      effectiveDate: effectiveDate.value,
      renewalDate: renewalDate.value,
      ownerId,
      status: "draft",
    },
  });
  await writeAudit({
    actorId: actor.id,
    action: "contract.create",
    entityType: "Contract",
    entityId: contract.id,
    metadata: { title: contract.title, type: contract.type },
  });
  redirect(`/contracts/${contract.id}`);
}

export async function updateContract(formData: FormData) {
  const id = String(formData.get("id") || "");
  const fromAdmin = String(formData.get("from")) === "admin";
  const { actor, contract } = await loadWritableContract(id);
  const back = fromAdmin ? `/admin/contracts/${id}/edit` : `/contracts/${id}/edit`;

  const title = readText(formData, "title", "Title", { required: true, max: 160, min: 3 });
  const counterparty = readText(formData, "counterparty", "Counterparty", { required: true, max: 160, min: 2 });
  const rawText = readText(formData, "rawText", "Contract text", { required: true, max: 100000, min: 40 });
  const type = readEnum(formData, "type", "Contract type", CONTRACT_TYPES);
  const effectiveDate = readDate(formData, "effectiveDate", "Effective date");
  const renewalDate = readDate(formData, "renewalDate", "Renewal date");
  if ("error" in title) redirectWith(back, { error: title.error });
  if ("error" in counterparty) redirectWith(back, { error: counterparty.error });
  if ("error" in rawText) redirectWith(back, { error: rawText.error });
  if ("error" in type) redirectWith(back, { error: type.error });
  if ("error" in effectiveDate) redirectWith(back, { error: effectiveDate.error });
  if ("error" in renewalDate) redirectWith(back, { error: renewalDate.error });

  let ownerId = contract.ownerId;
  if (fromAdmin && can(actor, "contracts.write_all")) {
    const requested = String(formData.get("ownerId") || contract.ownerId);
    const owner = await prisma.user.findUnique({ where: { id: requested }, select: { id: true } });
    if (!owner) redirectWith(back, { error: "Choose a valid owner." });
    ownerId = owner.id;
  }

  await prisma.contract.update({
    where: { id },
    data: {
      title: title.value,
      counterparty: counterparty.value,
      type: type.value,
      rawText: rawText.value,
      effectiveDate: effectiveDate.value,
      renewalDate: renewalDate.value,
      ownerId,
    },
  });
  await writeAudit({
    actorId: actor.id,
    action: "contract.update",
    entityType: "Contract",
    entityId: id,
    metadata: { title: title.value },
  });
  redirectWith(`/contracts/${id}`, { notice: "Contract saved. Run the review again if the text changed." });
}

export async function deleteContract(formData: FormData) {
  const actor = await requireActor();
  if (!can(actor, "contracts.delete")) redirect("/403");
  const id = String(formData.get("id") || "");
  const contract = await prisma.contract.findUnique({ where: { id } });
  if (!contract) redirectWith("/admin/contracts", { error: "That contract is no longer on file." });
  await prisma.contract.delete({ where: { id } });
  await writeAudit({
    actorId: actor.id,
    action: "contract.delete",
    entityType: "Contract",
    entityId: id,
    metadata: { title: contract.title },
  });
  redirectWith("/admin/contracts", { notice: "Contract deleted." });
}

export async function runReview(formData: FormData) {
  const actor = await requireActor();
  const contractId = String(formData.get("contractId") || "");
  const contract = await prisma.contract.findUnique({ where: { id: contractId } });
  if (!contract || !canWriteContract(actor, contract.ownerId)) redirect("/403");

  const enabled = await getSetting("playbookEnabled");
  if (enabled !== "true") {
    redirectWith(`/contracts/${contractId}`, {
      error: "The playbook is turned off. An administrator can enable it in settings.",
    });
  }

  const job = await prisma.job.create({
    data: {
      type: JOB_CONTRACT_REVIEW,
      payload: JSON.stringify({ contractId, requestedBy: actor.id }),
      status: "pending",
    },
  });
  await writeAudit({
    actorId: actor.id,
    action: "job.enqueue",
    entityType: "Job",
    entityId: job.id,
    metadata: { type: JOB_CONTRACT_REVIEW, contractId },
  });
  const results = await processPendingJobs({ jobId: job.id });
  const result = results[0];
  if (!result || result.status === "failed") {
    redirectWith(`/contracts/${contractId}`, { error: result?.error || "Review failed." });
  }
  redirectWith(`/contracts/${contractId}`, {
    notice: "Review finished. Open flags are listed on the matching clauses.",
  });
}

export async function setContractStatus(formData: FormData) {
  const actor = await requireActor();
  const id = String(formData.get("contractId") || "");
  const decision = String(formData.get("decision") || "");
  const note = String(formData.get("note") || "").trim();
  const contract = await prisma.contract.findUnique({ where: { id } });
  if (!contract || !canReadContract(actor, contract.ownerId)) redirect("/403");

  if (decision === "draft") {
    if (!canWriteContract(actor, contract.ownerId)) redirect("/403");
    await prisma.contract.update({ where: { id }, data: { status: "draft" } });
  } else if (decision === "approved" || decision === "rejected") {
    if (!can(actor, "contracts.approve")) redirect("/403");
    if (decision === "rejected" && note.length < 3) {
      redirectWith(`/contracts/${id}`, { error: "Add a short note explaining the rejection." });
    }
    await prisma.contract.update({ where: { id }, data: { status: decision } });
  } else {
    redirectWith(`/contracts/${id}`, { error: "That status change is not available." });
  }

  await writeAudit({
    actorId: actor.id,
    action: `contract.${decision}`,
    entityType: "Contract",
    entityId: id,
    metadata: { note },
  });
  if (decision !== "draft" && contract.ownerId !== actor.id) {
    await prisma.notification.create({
      data: {
        userId: contract.ownerId,
        title: `${contract.title} marked ${decision}`,
        body: note || `Status is now ${decision}.`,
        href: `/contracts/${id}`,
      },
    });
  }
  redirectWith(`/contracts/${id}`, { notice: `Contract marked ${decision}.` });
}

export async function assignReviewer(formData: FormData) {
  const actor = await requireActor();
  if (!can(actor, "assignments.write")) redirect("/403");
  const contractId = String(formData.get("contractId") || "");
  const assigneeId = String(formData.get("assigneeId") || "");
  const note = readText(formData, "note", "Assignment note", { required: false, max: 1000 });
  const dueDate = readDate(formData, "dueDate", "Due date");
  if ("error" in note) redirectWith(`/contracts/${contractId}`, { error: note.error });
  if ("error" in dueDate) redirectWith(`/contracts/${contractId}`, { error: dueDate.error });

  const contract = await prisma.contract.findUnique({ where: { id: contractId } });
  if (!contract || !canReadContract(actor, contract.ownerId)) redirect("/403");
  const assignee = await prisma.user.findUnique({
    where: { id: assigneeId },
    include: { role: { include: { permissions: { include: { permission: true } } } } },
  });
  const canReview = assignee?.role.permissions.some((item) => item.permission.key === "reviews.perform");
  if (!assignee || !canReview) {
    redirectWith(`/contracts/${contractId}`, { error: "Choose a counsel reviewer." });
  }

  const open = await prisma.reviewAssignment.findFirst({
    where: { contractId, assigneeId, status: { in: ["pending", "in-progress"] } },
  });
  if (open) {
    redirectWith(`/contracts/${contractId}`, { error: "That reviewer already has an open assignment." });
  }

  const assignment = await prisma.reviewAssignment.create({
    data: {
      contractId,
      assigneeId,
      assignerId: actor.id,
      dueDate: dueDate.value,
      note: note.value,
      status: "pending",
    },
  });
  await prisma.notification.create({
    data: {
      userId: assigneeId,
      title: `Review requested: ${contract.title}`,
      body: note.value || `${actor.name} assigned this contract to you.`,
      href: `/contracts/${contractId}`,
    },
  });
  await writeAudit({
    actorId: actor.id,
    action: "assignment.create",
    entityType: "ReviewAssignment",
    entityId: assignment.id,
    metadata: { contractId, assigneeId },
  });
  redirectWith(`/contracts/${contractId}`, { notice: `Assigned to ${assignee.name}.` });
}

export async function updateAssignment(formData: FormData) {
  const actor = await requireActor();
  const id = String(formData.get("assignmentId") || "");
  const status = readEnum(formData, "status", "Assignment status", ASSIGNMENT_STATUSES);
  const assignment = await prisma.reviewAssignment.findUnique({
    where: { id },
    include: { contract: true },
  });
  if (!assignment || !canReadContract(actor, assignment.contract.ownerId)) redirect("/403");
  const allowed = assignment.assigneeId === actor.id || can(actor, "assignments.write");
  if (!allowed) redirect("/403");
  if ("error" in status) redirectWith(`/contracts/${assignment.contractId}`, { error: status.error });

  await prisma.reviewAssignment.update({ where: { id }, data: { status: status.value } });
  await writeAudit({
    actorId: actor.id,
    action: "assignment.update",
    entityType: "ReviewAssignment",
    entityId: id,
    metadata: { status: status.value },
  });
  redirectWith(`/contracts/${assignment.contractId}`, { notice: "Assignment updated." });
}

export async function decideFlag(formData: FormData) {
  const actor = await requireActor();
  const flagId = String(formData.get("flagId") || "");
  const decision = String(formData.get("decision") || "");
  const flag = await prisma.riskFlag.findUnique({ where: { id: flagId }, include: { contract: true } });
  if (!flag) redirect("/flags");
  const back = safeNext(String(formData.get("returnTo") || ""), `/contracts/${flag.contractId}`);
  if (!canResolveFlag(actor, flag.contract.ownerId)) redirect("/403");
  if (decision !== "accepted" && decision !== "resolved") {
    redirectWith(back, { error: "Choose accept or resolve." });
  }
  if (flag.status !== "open") {
    redirectWith(back, { error: "Reopen the flag before recording a new decision." });
  }
  const note = readText(formData, "note", "Decision note", { required: true, max: 2000, min: 3 });
  if ("error" in note) redirectWith(back, { error: note.error });

  await prisma.riskFlag.update({
    where: { id: flag.id },
    data: { status: decision, note: note.value, resolvedById: actor.id },
  });
  const openCount = await prisma.riskFlag.count({
    where: { contractId: flag.contractId, status: "open" },
  });
  if (openCount === 0 && flag.contract.status === "flagged") {
    await prisma.contract.update({ where: { id: flag.contractId }, data: { status: "in-review" } });
  }
  await writeAudit({
    actorId: actor.id,
    action: decision === "accepted" ? "flag.accept" : "flag.resolve",
    entityType: "RiskFlag",
    entityId: flag.id,
    metadata: { note: note.value, contractId: flag.contractId, ruleCode: flag.ruleCode },
  });
  if (actor.id !== flag.contract.ownerId) {
    await prisma.notification.create({
      data: {
        userId: flag.contract.ownerId,
        title: `Flag ${decision} on ${flag.contract.title}`,
        body: note.value,
        href: `/contracts/${flag.contractId}`,
      },
    });
  }
  redirectWith(back, {
    notice: decision === "accepted" ? "Risk accepted and recorded." : "Flag marked resolved.",
  });
}

export async function reopenFlag(formData: FormData) {
  const actor = await requireActor();
  if (!can(actor, "flags.resolve_all")) redirect("/403");
  const flagId = String(formData.get("flagId") || "");
  const flag = await prisma.riskFlag.findUnique({ where: { id: flagId }, include: { contract: true } });
  if (!flag) redirect("/admin/flags");
  const back = safeNext(String(formData.get("returnTo") || ""), `/contracts/${flag.contractId}`);
  await prisma.riskFlag.update({
    where: { id: flag.id },
    data: { status: "open", note: "", resolvedById: null },
  });
  if (flag.contract.status !== "rejected") {
    await prisma.contract.update({ where: { id: flag.contractId }, data: { status: "flagged" } });
  }
  await writeAudit({
    actorId: actor.id,
    action: "flag.reopen",
    entityType: "RiskFlag",
    entityId: flag.id,
    metadata: { contractId: flag.contractId },
  });
  redirectWith(back, { notice: "Flag reopened." });
}
