import { writeAudit } from "./audit";
import { prisma } from "./prisma";
import { getSetting } from "./settings";

export type ClauseDraft = {
  heading: string;
  body: string;
  position: number;
};

function isHeading(line: string) {
  const text = line.trim();
  if (!text || text.length > 90) return false;
  if (/^#{1,6}\s+\S+/.test(text)) return true;
  if (/^(ARTICLE|SECTION)\s+\S+/i.test(text)) return true;
  if (/^\d+(?:\.\d+)*[.)]\s+\S+/.test(text) && !/[.!?]$/.test(text)) return true;
  if (/^[A-Z][A-Za-z0-9 /&-]{2,70}:$/.test(text)) return true;
  const letters = text.replace(/[^A-Za-z]/g, "");
  if (
    letters.length >= 3 &&
    text === text.toUpperCase() &&
    /[A-Z]/.test(text) &&
    !/[.!?]$/.test(text) &&
    text.split(/\s+/).length <= 8
  ) {
    return true;
  }
  return false;
}

function cleanHeading(value: string) {
  return value
    .replace(/^#{1,6}\s+/, "")
    .replace(/:$/, "")
    .trim();
}

export function splitIntoClauses(rawText: string): ClauseDraft[] {
  const lines = rawText.replace(/\r\n/g, "\n").split("\n");
  const chunks: { heading: string; lines: string[] }[] = [];
  let current: { heading: string; lines: string[] } | null = null;

  const push = () => {
    if (!current) return;
    const body = current.lines.join("\n").trim();
    if (!current.heading && !body) return;
    chunks.push({ heading: current.heading, lines: current.lines });
  };

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) {
      if (current) current.lines.push("");
      continue;
    }
    if (isHeading(line)) {
      push();
      current = { heading: cleanHeading(line), lines: [] };
      continue;
    }
    if (!current) current = { heading: "Preamble", lines: [] };
    current.lines.push(rawLine.trim());
  }
  push();

  return chunks
    .map((chunk) => ({
      heading: chunk.heading || "Clause",
      body: chunk.lines.join("\n").replace(/\n{3,}/g, "\n\n").trim(),
    }))
    .filter((chunk) => chunk.body.length > 0 || chunk.heading.length > 0)
    .map((chunk, position) => ({
      heading: chunk.heading,
      body: chunk.body || chunk.heading,
      position,
    }));
}

export function patternMatches(pattern: string, text: string) {
  const haystack = text.toLowerCase();
  const parts = pattern
    .split("|")
    .map((part) => part.trim().toLowerCase())
    .filter(Boolean);
  return parts.some((part) => haystack.includes(part));
}

export function firstPhrase(pattern: string) {
  return pattern.split("|")[0]?.trim() || pattern;
}

export async function runContractReview(contractId: string, actorId?: string | null) {
  const enabled = await getSetting("playbookEnabled");
  if (enabled !== "true") {
    throw new Error("Playbook is disabled. Turn playbookEnabled on in settings before running a review.");
  }

  const contract = await prisma.contract.findUnique({ where: { id: contractId } });
  if (!contract) throw new Error("Contract not found.");
  if (!contract.rawText.trim()) throw new Error("Add contract text before running a review.");

  const rules = await prisma.playbookRule.findMany({ where: { active: true }, orderBy: { code: "asc" } });
  const drafts = splitIntoClauses(contract.rawText);
  if (drafts.length === 0) throw new Error("The review could not find any clauses in this text.");

  const preserved = await prisma.riskFlag.findMany({
    where: { contractId, status: { in: ["accepted", "resolved"] } },
  });

  await prisma.riskFlag.deleteMany({ where: { contractId, status: "open" } });
  await prisma.clause.deleteMany({ where: { contractId } });

  await prisma.clause.createMany({
    data: drafts.map((clause) => ({
      contractId,
      heading: clause.heading,
      body: clause.body,
      position: clause.position,
    })),
  });

  const storedClauses = await prisma.clause.findMany({
    where: { contractId },
    orderBy: { position: "asc" },
  });

  const flagRows: {
    contractId: string;
    clauseId: string;
    severity: string;
    ruleCode: string;
    explanation: string;
    status: string;
  }[] = [];

  for (const clause of storedClauses) {
    const haystack = `${clause.heading}\n${clause.body}`;
    for (const rule of rules) {
      if (!patternMatches(rule.pattern, haystack)) continue;
      const marker = `Clause ${clause.position + 1}: ${clause.heading} matched`;
      const alreadyKept = preserved.some(
        (flag) => flag.ruleCode === rule.code && flag.explanation.startsWith(marker),
      );
      if (alreadyKept) continue;
      flagRows.push({
        contractId,
        clauseId: clause.id,
        severity: rule.severity,
        ruleCode: rule.code,
        status: "open",
        explanation: `${marker} playbook rule ${rule.code} (${rule.title}) on “${firstPhrase(rule.pattern)}”. ${rule.guidance}`,
      });
    }
  }

  if (flagRows.length > 0) {
    await prisma.riskFlag.createMany({ data: flagRows });
  }

  for (const flag of preserved) {
    const rule = rules.find((item) => item.code === flag.ruleCode);
    if (!rule) continue;
    const match = storedClauses.find((clause) =>
      patternMatches(rule.pattern, `${clause.heading}\n${clause.body}`),
    );
    if (match) {
      await prisma.riskFlag.update({
        where: { id: flag.id },
        data: { clauseId: match.id },
      });
    }
  }

  const openCount = await prisma.riskFlag.count({ where: { contractId, status: "open" } });
  let status = contract.status;
  if (openCount > 0) status = "flagged";
  else if (status === "draft" || status === "flagged") status = "in-review";

  await prisma.contract.update({ where: { id: contractId }, data: { status } });

  if (actorId) {
    await writeAudit({
      actorId,
      action: "contract.review",
      entityType: "Contract",
      entityId: contractId,
      metadata: {
        clauseCount: storedClauses.length,
        newFlags: flagRows.length,
        openCount,
        status,
      },
    });
  }

  if (openCount > 0) {
    const assignments = await prisma.reviewAssignment.findMany({
      where: { contractId, status: { not: "completed" } },
      select: { assigneeId: true },
    });
    const recipients = new Set<string>([contract.ownerId, ...assignments.map((item) => item.assigneeId)]);
    await prisma.notification.createMany({
      data: [...recipients].map((userId) => ({
        userId,
        title: `Playbook review: ${contract.title}`,
        body: `${openCount} open flag${openCount === 1 ? "" : "s"} need a decision.`,
        href: `/contracts/${contract.id}`,
      })),
    });
  }

  return {
    clauseCount: storedClauses.length,
    flagCount: flagRows.length,
    openCount,
    status,
  };
}
