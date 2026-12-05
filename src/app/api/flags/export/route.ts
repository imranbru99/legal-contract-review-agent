import { NextResponse } from "next/server";
import { getActor } from "@/lib/auth";
import { csvEscape } from "@/lib/format";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const actor = await getActor();
  if (!actor) return new NextResponse("Sign in required.", { status: 401 });
  if (!actor.permissions.has("reports.export")) return new NextResponse("Forbidden.", { status: 403 });

  const flags = await prisma.riskFlag.findMany({
    include: { contract: true, clause: true },
    orderBy: { createdAt: "desc" },
  });
  const header = ["id", "contract", "counterparty", "clause", "severity", "ruleCode", "status", "explanation", "note", "createdAt"];
  const lines = [
    header.join(","),
    ...flags.map((flag) =>
      [
        flag.id,
        flag.contract.title,
        flag.contract.counterparty,
        flag.clause?.heading ?? "",
        flag.severity,
        flag.ruleCode,
        flag.status,
        flag.explanation,
        flag.note,
        flag.createdAt.toISOString(),
      ]
        .map(csvEscape)
        .join(","),
    ),
  ];

  return new NextResponse(lines.join("\n"), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": "attachment; filename=risk-flags.csv",
    },
  });
}
