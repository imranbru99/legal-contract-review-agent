"use server";

import { redirect } from "next/navigation";
import { can, canEditAccount } from "@/lib/access";
import { requireActor, requirePermission } from "@/lib/auth";
import { writeAudit } from "@/lib/audit";
import { FLAG_STATUSES, JOB_CONTRACT_REVIEW, PERMISSIONS, SEVERITIES } from "@/lib/constants";
import { processPendingJobs } from "@/lib/jobs";
import { hashPassword } from "@/lib/password";
import { prisma } from "@/lib/prisma";
import { redirectWith } from "@/lib/redirects";
import { isUniqueConstraint, readEnum, readInt, readText, validateEmail, validatePassword } from "@/lib/validators";

export async function savePlaybookRule(formData: FormData) {
  const actor = await requirePermission("playbook.write");
  const id = String(formData.get("id") || "");
  const back = id ? `/admin/playbook/${id}/edit` : "/admin/playbook/new";
  const code = readText(formData, "code", "Code", { required: true, max: 40, min: 3 });
  const title = readText(formData, "title", "Title", { required: true, max: 160, min: 3 });
  const pattern = readText(formData, "pattern", "Pattern", { required: true, max: 240, min: 2 });
  const guidance = readText(formData, "guidance", "Guidance", { required: true, max: 2000, min: 10 });
  const severity = readEnum(formData, "severity", "Severity", SEVERITIES);
  if ("error" in code) redirectWith(back, { error: code.error });
  if ("error" in title) redirectWith(back, { error: title.error });
  if ("error" in pattern) redirectWith(back, { error: pattern.error });
  if ("error" in guidance) redirectWith(back, { error: guidance.error });
  if ("error" in severity) redirectWith(back, { error: severity.error });
  const normalizedCode = code.value.toUpperCase().replace(/\s+/g, "-");
  if (!/^[A-Z0-9-]{3,40}$/.test(normalizedCode)) {
    redirectWith(back, { error: "Code must use letters, numbers, and hyphens." });
  }
  const data = {
    code: normalizedCode,
    title: title.value,
    pattern: pattern.value,
    guidance: guidance.value,
    severity: severity.value,
    active: formData.get("active") === "on",
  };
  try {
    if (id) {
      await prisma.playbookRule.update({ where: { id }, data });
    } else {
      await prisma.playbookRule.create({ data });
    }
  } catch (error) {
    if (isUniqueConstraint(error)) redirectWith(back, { error: "That rule code is already in use." });
    throw error;
  }
  await writeAudit({
    actorId: actor.id,
    action: id ? "playbook.update" : "playbook.create",
    entityType: "PlaybookRule",
    entityId: id || normalizedCode,
    metadata: { code: normalizedCode },
  });
  redirectWith("/admin/playbook", { notice: "Playbook rule saved." });
}

export async function deletePlaybookRule(formData: FormData) {
  const actor = await requirePermission("playbook.write");
  const id = String(formData.get("id") || "");
  const rule = await prisma.playbookRule.findUnique({ where: { id } });
  if (!rule) redirectWith("/admin/playbook", { error: "That rule is no longer on file." });
  await prisma.playbookRule.delete({ where: { id } });
  await writeAudit({
    actorId: actor.id,
    action: "playbook.delete",
    entityType: "PlaybookRule",
    entityId: id,
    metadata: { code: rule.code },
  });
  redirectWith("/admin/playbook", { notice: "Playbook rule deleted." });
}

export async function saveClause(formData: FormData) {
  const actor = await requirePermission("clauses.write");
  const id = String(formData.get("id") || "");
  const back = id ? `/admin/clauses/${id}/edit` : "/admin/clauses/new";
  const contractId = String(formData.get("contractId") || "");
  const heading = readText(formData, "heading", "Heading", { required: true, max: 160, min: 2 });
  const body = readText(formData, "body", "Body", { required: true, max: 20000, min: 2 });
  const position = readInt(formData, "position", "Position", 0, 10000);
  if ("error" in heading) redirectWith(back, { error: heading.error });
  if ("error" in body) redirectWith(back, { error: body.error });
  if ("error" in position) redirectWith(back, { error: position.error });
  const contract = await prisma.contract.findUnique({ where: { id: contractId }, select: { id: true } });
  if (!contract) redirectWith(back, { error: "Choose a contract." });
  const data = {
    contractId,
    heading: heading.value,
    body: body.value,
    position: position.value,
  };
  const saved = id
    ? await prisma.clause.update({ where: { id }, data })
    : await prisma.clause.create({ data });
  await writeAudit({
    actorId: actor.id,
    action: id ? "clause.update" : "clause.create",
    entityType: "Clause",
    entityId: saved.id,
    metadata: { contractId },
  });
  redirectWith("/admin/clauses", { notice: "Clause saved." });
}

export async function deleteClause(formData: FormData) {
  const actor = await requirePermission("clauses.write");
  const id = String(formData.get("id") || "");
  const clause = await prisma.clause.findUnique({ where: { id } });
  if (!clause) redirectWith("/admin/clauses", { error: "That clause is no longer on file." });
  await prisma.riskFlag.deleteMany({ where: { clauseId: id, status: "open" } });
  await prisma.clause.delete({ where: { id } });
  await writeAudit({
    actorId: actor.id,
    action: "clause.delete",
    entityType: "Clause",
    entityId: id,
    metadata: { heading: clause.heading, contractId: clause.contractId },
  });
  redirectWith("/admin/clauses", { notice: "Clause deleted." });
}

export async function saveFlag(formData: FormData) {
  const actor = await requirePermission("flags.write");
  const id = String(formData.get("id") || "");
  const back = id ? `/admin/flags/${id}/edit` : "/admin/flags/new";
  const contractId = String(formData.get("contractId") || "");
  const clauseIdRaw = String(formData.get("clauseId") || "");
  const ruleCode = readText(formData, "ruleCode", "Rule code", { required: true, max: 40, min: 2 });
  const explanation = readText(formData, "explanation", "Explanation", { required: true, max: 4000, min: 10 });
  const note = readText(formData, "note", "Note", { required: false, max: 2000 });
  const severity = readEnum(formData, "severity", "Severity", SEVERITIES);
  const status = readEnum(formData, "status", "Status", FLAG_STATUSES);
  if ("error" in ruleCode) redirectWith(back, { error: ruleCode.error });
  if ("error" in explanation) redirectWith(back, { error: explanation.error });
  if ("error" in note) redirectWith(back, { error: note.error });
  if ("error" in severity) redirectWith(back, { error: severity.error });
  if ("error" in status) redirectWith(back, { error: status.error });
  const contract = await prisma.contract.findUnique({ where: { id: contractId }, select: { id: true } });
  if (!contract) redirectWith(back, { error: "Choose a contract." });
  let clauseId: string | null = null;
  if (clauseIdRaw) {
    const clause = await prisma.clause.findFirst({ where: { id: clauseIdRaw, contractId } });
    if (!clause) redirectWith(back, { error: "That clause does not belong to the selected contract." });
    clauseId = clause.id;
  }
  const data = {
    contractId,
    clauseId,
    ruleCode: ruleCode.value.toUpperCase(),
    explanation: explanation.value,
    note: note.value,
    severity: severity.value,
    status: status.value,
    resolvedById: status.value === "open" ? null : actor.id,
  };
  const saved = id
    ? await prisma.riskFlag.update({ where: { id }, data })
    : await prisma.riskFlag.create({ data });
  await writeAudit({
    actorId: actor.id,
    action: id ? "flag.update" : "flag.create",
    entityType: "RiskFlag",
    entityId: saved.id,
    metadata: { contractId, ruleCode: data.ruleCode },
  });
  redirectWith("/admin/flags", { notice: "Risk flag saved." });
}

export async function deleteFlag(formData: FormData) {
  const actor = await requirePermission("flags.write");
  const id = String(formData.get("id") || "");
  const flag = await prisma.riskFlag.findUnique({ where: { id } });
  if (!flag) redirectWith("/admin/flags", { error: "That flag is no longer on file." });
  await prisma.riskFlag.delete({ where: { id } });
  await writeAudit({
    actorId: actor.id,
    action: "flag.delete",
    entityType: "RiskFlag",
    entityId: id,
    metadata: { ruleCode: flag.ruleCode, contractId: flag.contractId },
  });
  redirectWith("/admin/flags", { notice: "Risk flag deleted." });
}

async function resolveRoleId(actorRoleWrite: boolean, formData: FormData, existingRoleId: string | null, back: string) {
  if (!actorRoleWrite) {
    if (existingRoleId) return existingRoleId;
    const userRole = await prisma.role.findUnique({ where: { name: "USER" } });
    if (!userRole) throw new Error("USER role is missing.");
    return userRole.id;
  }
  const requested = String(formData.get("roleId") || "");
  const role = await prisma.role.findUnique({ where: { id: requested } });
  if (!role) redirectWith(back, { error: "Choose a role." });
  return role.id;
}

export async function saveUser(formData: FormData) {
  const actor = await requireActor();
  if (!can(actor, "users.write") && !can(actor, "roles.write")) redirect("/403");
  const id = String(formData.get("id") || "");
  const back = id ? `/admin/users/${id}/edit` : "/admin/users/new";
  const existing = id
    ? await prisma.user.findUnique({ where: { id }, include: { role: true } })
    : null;
  if (id && !existing) redirectWith("/admin/users", { error: "That account is no longer on file." });
  if (existing && !canEditAccount(actor, { id: existing.id, roleName: existing.role.name })) redirect("/403");
  if (!existing && !can(actor, "users.write")) redirect("/403");

  const name = readText(formData, "name", "Name", { required: true, max: 120, min: 2 });
  const emailResult = readText(formData, "email", "Email", { required: true, max: 160 });
  const title = readText(formData, "title", "Title", { required: false, max: 120 });
  const department = readText(formData, "department", "Department", { required: false, max: 120 });
  const phone = readText(formData, "phone", "Phone", { required: false, max: 40 });
  if ("error" in name) redirectWith(back, { error: name.error });
  if ("error" in emailResult) redirectWith(back, { error: emailResult.error });
  if ("error" in title) redirectWith(back, { error: title.error });
  if ("error" in department) redirectWith(back, { error: department.error });
  if ("error" in phone) redirectWith(back, { error: phone.error });
  const email = emailResult.value.toLowerCase();
  const emailError = validateEmail(email);
  if (emailError) redirectWith(back, { error: emailError });

  const password = String(formData.get("password") || "");
  if (!existing && !password) redirectWith(back, { error: "Password is required for a new account." });
  if (password) {
    const passwordError = validatePassword(password);
    if (passwordError) redirectWith(back, { error: passwordError });
  }

  const roleId = await resolveRoleId(can(actor, "roles.write"), formData, existing?.roleId ?? null, back);
  const data = {
    name: name.value,
    email,
    title: title.value,
    department: department.value,
    phone: phone.value,
    roleId,
    ...(password ? { passwordHash: await hashPassword(password) } : {}),
  };
  try {
    if (existing) {
      await prisma.user.update({ where: { id: existing.id }, data });
    } else if (data.passwordHash) {
      await prisma.user.create({ data: { ...data, passwordHash: data.passwordHash } });
    } else {
      redirectWith(back, { error: "Password is required for a new account." });
    }
  } catch (error) {
    if (isUniqueConstraint(error)) redirectWith(back, { error: "An account with that email already exists." });
    throw error;
  }
  await writeAudit({
    actorId: actor.id,
    action: existing ? "user.update" : "user.create",
    entityType: "User",
    entityId: existing?.id || email,
    metadata: { email },
  });
  redirectWith("/admin/users", { notice: "Account saved." });
}

export async function deleteUser(formData: FormData) {
  const actor = await requirePermission("users.delete");
  const id = String(formData.get("id") || "");
  if (id === actor.id) redirectWith("/admin/users", { error: "You cannot delete the account you are signed in with." });
  const user = await prisma.user.findUnique({ where: { id }, include: { role: true } });
  if (!user) redirectWith("/admin/users", { error: "That account is no longer on file." });
  if (user.role.name === "ADMIN") {
    const admins = await prisma.user.count({ where: { role: { name: "ADMIN" } } });
    if (admins <= 1) redirectWith("/admin/users", { error: "The workspace needs at least one administrator." });
  }
  const owned = await prisma.contract.count({ where: { ownerId: id } });
  if (owned > 0) {
    redirectWith("/admin/users", { error: "Reassign this person’s contracts before deleting the account." });
  }
  await prisma.reviewAssignment.deleteMany({ where: { OR: [{ assigneeId: id }, { assignerId: id }] } });
  await prisma.user.delete({ where: { id } });
  await writeAudit({
    actorId: actor.id,
    action: "user.delete",
    entityType: "User",
    entityId: id,
    metadata: { email: user.email },
  });
  redirectWith("/admin/users", { notice: "Account deleted." });
}

export async function saveRole(formData: FormData) {
  const actor = await requirePermission("roles.write");
  const id = String(formData.get("id") || "");
  const back = id ? `/admin/roles/${id}` : "/admin/roles/new";
  const name = readText(formData, "name", "Role name", { required: true, max: 40, min: 2 });
  const description = readText(formData, "description", "Description", { required: true, max: 400, min: 4 });
  if ("error" in name) redirectWith(back, { error: name.error });
  if ("error" in description) redirectWith(back, { error: description.error });
  const normalized = name.value.trim().toUpperCase().replace(/\s+/g, "_");
  if (!/^[A-Z][A-Z0-9_]{1,39}$/.test(normalized)) {
    redirectWith(back, { error: "Role name must start with a letter and use letters, numbers, or underscores." });
  }
  const existing = id ? await prisma.role.findUnique({ where: { id } }) : null;
  if (id && !existing) redirectWith("/admin/roles", { error: "That role is no longer on file." });
  if (existing?.system && existing.name !== normalized) {
    redirectWith(back, { error: "System role names stay fixed." });
  }
  const keys = formData.getAll("permission").map(String);
  const known = new Set(PERMISSIONS.map((item) => item.key));
  const selected = [...new Set(keys.filter((key) => known.has(key)))];
  if ((existing?.name || normalized) === "ADMIN") {
    for (const required of ["admin.access", "users.delete", "roles.write", "settings.write"]) {
      if (!selected.includes(required)) selected.push(required);
    }
  }
  if (selected.length === 0) redirectWith(back, { error: "Choose at least one permission." });

  try {
    const role = existing
      ? await prisma.role.update({
          where: { id: existing.id },
          data: { description: description.value, name: existing.system ? existing.name : normalized },
        })
      : await prisma.role.create({
          data: { name: normalized, description: description.value, system: false },
        });
    const permissions = await prisma.permission.findMany({ where: { key: { in: selected } } });
    await prisma.rolePermission.deleteMany({ where: { roleId: role.id } });
    await prisma.rolePermission.createMany({
      data: permissions.map((permission) => ({ roleId: role.id, permissionId: permission.id })),
    });
    await writeAudit({
      actorId: actor.id,
      action: existing ? "role.update" : "role.create",
      entityType: "Role",
      entityId: role.id,
      metadata: { name: role.name, permissions: selected },
    });
  } catch (error) {
    if (isUniqueConstraint(error)) redirectWith(back, { error: "A role with that name already exists." });
    throw error;
  }
  redirectWith("/admin/roles", { notice: "Role saved. Users pick up permission changes on the next request." });
}

export async function deleteRole(formData: FormData) {
  const actor = await requirePermission("roles.write");
  const id = String(formData.get("id") || "");
  const role = await prisma.role.findUnique({ where: { id }, include: { _count: { select: { users: true } } } });
  if (!role) redirectWith("/admin/roles", { error: "That role is no longer on file." });
  if (role.system) redirectWith("/admin/roles", { error: "System roles cannot be deleted." });
  if (role._count.users > 0) {
    redirectWith("/admin/roles", { error: "Move users off this role before deleting it." });
  }
  await prisma.role.delete({ where: { id } });
  await writeAudit({
    actorId: actor.id,
    action: "role.delete",
    entityType: "Role",
    entityId: id,
    metadata: { name: role.name },
  });
  redirectWith("/admin/roles", { notice: "Role deleted." });
}

export async function saveSettings(formData: FormData) {
  const actor = await requirePermission("settings.write");
  const orgName = readText(formData, "orgName", "Organization name", { required: true, max: 120, min: 2 });
  const supportEmail = readText(formData, "supportEmail", "Support email", { required: true, max: 160 });
  const window = readInt(formData, "renewalWindowDays", "Renewal window", 1, 3650);
  if ("error" in orgName) redirectWith("/admin/settings", { error: orgName.error });
  if ("error" in supportEmail) redirectWith("/admin/settings", { error: supportEmail.error });
  if ("error" in window) redirectWith("/admin/settings", { error: window.error });
  const emailError = validateEmail(supportEmail.value);
  if (emailError) redirectWith("/admin/settings", { error: emailError });
  const entries = [
    { key: "orgName", value: orgName.value },
    { key: "supportEmail", value: supportEmail.value },
    { key: "renewalWindowDays", value: String(window.value) },
    { key: "playbookEnabled", value: formData.get("playbookEnabled") === "on" ? "true" : "false" },
  ];
  for (const entry of entries) {
    await prisma.setting.upsert({
      where: { key: entry.key },
      update: { value: entry.value },
      create: entry,
    });
  }
  await writeAudit({
    actorId: actor.id,
    action: "settings.update",
    entityType: "Setting",
    metadata: Object.fromEntries(entries.map((entry) => [entry.key, entry.value])),
  });
  redirectWith("/admin/settings", { notice: "Settings saved." });
}

export async function enqueueReviewJob(formData: FormData) {
  const actor = await requirePermission("jobs.write");
  const contractId = String(formData.get("contractId") || "");
  const contract = await prisma.contract.findUnique({ where: { id: contractId }, select: { id: true, title: true } });
  if (!contract) redirectWith("/admin/jobs", { error: "Choose a contract." });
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
    metadata: { type: JOB_CONTRACT_REVIEW, contractId, title: contract.title },
  });
  redirectWith("/admin/jobs", { notice: "CONTRACT_REVIEW job queued. Process the queue to run it." });
}

export async function processJobsAction() {
  const actor = await requirePermission("jobs.write");
  const results = await processPendingJobs();
  await writeAudit({
    actorId: actor.id,
    action: "job.process",
    entityType: "Job",
    metadata: { count: results.length, failed: results.filter((item) => item.status === "failed").length },
  });
  if (results.length === 0) redirectWith("/admin/jobs", { notice: "No pending jobs." });
  const failed = results.filter((item) => item.status === "failed");
  if (failed.length > 0) {
    redirectWith("/admin/jobs", {
      error: `Processed ${results.length} job${results.length === 1 ? "" : "s"}. ${failed.length} failed.`,
    });
  }
  redirectWith("/admin/jobs", {
    notice: `Processed ${results.length} job${results.length === 1 ? "" : "s"}.`,
  });
}

export async function requeueJob(formData: FormData) {
  const actor = await requirePermission("jobs.write");
  const id = String(formData.get("jobId") || "");
  const job = await prisma.job.findUnique({ where: { id } });
  if (!job) redirectWith("/admin/jobs", { error: "That job is no longer on file." });
  if (job.status !== "failed") redirectWith("/admin/jobs", { error: "Only failed jobs can be requeued." });
  await prisma.job.update({
    where: { id },
    data: { status: "pending", lastError: "", startedAt: null, finishedAt: null },
  });
  await writeAudit({
    actorId: actor.id,
    action: "job.requeue",
    entityType: "Job",
    entityId: id,
  });
  redirectWith("/admin/jobs", { notice: "Job returned to the queue." });
}
