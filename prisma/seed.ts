import { PERMISSIONS, STAFF_EXCLUDED, USER_PERMISSIONS } from "../src/lib/constants";
import { processPendingJobs } from "../src/lib/jobs";
import { hashPassword } from "../src/lib/password";
import { prisma } from "../src/lib/prisma";

function day(iso: string) {
  return new Date(`${iso}T12:00:00.000Z`);
}

const rules = [
  {
    code: "LIAB-UNLIMITED",
    title: "Unlimited liability",
    pattern: "unlimited liability",
    severity: "high",
    guidance:
      "Playbook position: cap aggregate liability at fees paid in the prior twelve months. Unlimited liability stays flagged until counsel accepts a mutual carve-out for confidentiality, IP infringement, or willful misconduct.",
  },
  {
    code: "LIAB-CONSEQUENTIAL",
    title: "Consequential damages",
    pattern: "consequential damages",
    severity: "high",
    guidance:
      "Playbook position: require a mutual waiver of consequential, incidental, and lost-profits damages. Carve-outs, if any, should be listed and mutual.",
  },
  {
    code: "LIAB-INDEMNITY",
    title: "Broad indemnification",
    pattern: "indemnify and hold harmless",
    severity: "high",
    guidance:
      "Playbook position: limit indemnity to third-party claims caused by the indemnifying party's breach or negligence. Do not indemnify the other party for its own conduct.",
  },
  {
    code: "TERM-AUTO-RENEW",
    title: "Automatic renewal",
    pattern: "automatically renew",
    severity: "high",
    guidance:
      "Playbook position: keep a written non-renewal window of at least 30 days and name an owner on the renewal list before the clause is accepted.",
  },
  {
    code: "TERM-CONVENIENCE",
    title: "Termination for convenience",
    pattern: "termination for convenience",
    severity: "medium",
    guidance:
      "Playbook position: convenience termination should be mutual, with payment for work performed and a short wind-down for work in progress.",
  },
  {
    code: "PAY-NET90",
    title: "Extended payment terms",
    pattern: "net 90|net-90",
    severity: "medium",
    guidance:
      "Playbook position: standard collection is net 30. Net 90 needs a finance exception, late interest, and a right to pause work after 15 days past due.",
  },
  {
    code: "PAY-LATE-INTEREST",
    title: "Aggressive late interest",
    pattern: "1.5% per month",
    severity: "medium",
    guidance:
      "Playbook position: 1.5 percent per month is 18 percent a year. Accept only if it is mutual, simple rather than compound, and within the rate finance already approved.",
  },
  {
    code: "JUR-FOREIGN",
    title: "Non-home governing law",
    pattern: "laws of england",
    severity: "medium",
    guidance:
      "Playbook position: prefer Delaware or Illinois law. A foreign governing law clause needs counsel sign-off because enforcement cost sits outside the home forum.",
  },
  {
    code: "JUR-EXCLUSIVE",
    title: "Exclusive venue",
    pattern: "exclusive jurisdiction",
    severity: "low",
    guidance:
      "Playbook position: exclusive venue is acceptable in the company's home court. Flag a foreign exclusive venue for a venue edit.",
  },
  {
    code: "AMEND-UNILATERAL",
    title: "Unilateral amendment",
    pattern: "amend this agreement at any time",
    severity: "high",
    guidance:
      "Playbook position: amendments must be in a writing signed by both parties. Strike any right for one side to change terms by posting or notice alone.",
  },
  {
    code: "EMP-NONCOMPETE",
    title: "Employee non-compete",
    pattern: "non-compete|noncompete|non compete",
    severity: "high",
    guidance:
      "Playbook position: employment non-competes need a duration, geography, and role scope that employment counsel has already approved for that state.",
  },
  {
    code: "NDA-RESIDUALS",
    title: "Residuals clause",
    pattern: "residuals",
    severity: "medium",
    guidance:
      "Playbook position: reject residuals for source code, pricing, security detail, and customer lists. A narrow unaided-memory residual may be accepted for ordinary business discussions.",
  },
];

const helios = `1. Parties

This Mutual Non-Disclosure Agreement is entered into by Northwind Analytics, Inc. and Helios Manufacturing Ltd. Each party may disclose non-public product, pricing, and customer information solely to evaluate a supply arrangement.

2. Residuals

The receiving party may use Residuals for any purpose, including use in its own products. Residuals means information retained in the unaided memory of a person who had authorized access to the disclosing party's information.

3. Indemnity

Each party shall indemnify and hold harmless the other party and its officers from and against any third-party claim arising out of a breach of this agreement.

4. Term and renewal

This agreement remains in effect for one year and shall automatically renew for successive one-year terms unless either party gives written notice of non-renewal at least fifteen days before the end of the then-current term.

5. Governing law and venue

This agreement is governed by the laws of England and Wales, without regard to conflict-of-law rules. The courts of London shall have exclusive jurisdiction over disputes arising out of this agreement.`;

const brightline = `1. Services

Brightline Retail appoints Northwind Analytics to provide demand-forecasting software and related support under this Master Services Agreement.

2. Liability

Northwind's liability under this agreement is unlimited liability for every claim of any kind, whether in contract, tort, or otherwise. Neither party waives consequential damages, lost profits, or special damages.

3. Indemnity

Customer shall indemnify and hold harmless Northwind from claims brought by Customer's retail partners relating to the service.

4. Payment

Invoices are payable net 90 from the invoice date. Overdue amounts accrue interest at 1.5% per month or the highest lawful rate, whichever is lower.

5. Termination

Brightline may exercise termination for convenience on ten days' notice. Northwind may terminate only for an uncured material breach.

6. Changes

Brightline may amend this agreement at any time by posting an updated version to its vendor portal. Continued use of the service is acceptance of the updated terms.

7. Records

Northwind will keep service records for three years and will make them available on reasonable notice during that period.`;

const employment = `1. Role

Northwind Analytics employs the candidate as Senior Procurement Counsel, reporting to the General Counsel, based in Chicago, Illinois.

2. Compensation

Base salary is paid twice monthly. A discretionary bonus may be considered after the first year. This letter does not guarantee a bonus amount.

3. Restrictive covenant

During employment and for twelve months afterward, the employee agrees to a non-compete covering legal-operations software in the United States. The employee also agrees not to solicit Northwind clients the employee worked with during the last year.

4. Indemnity

The employee shall indemnify and hold harmless the company for losses arising from the employee's willful misconduct or fraud.

5. Liability

Except for unpaid wages, the employee waives claims for consequential damages arising from the end of employment.

6. At-will status

Employment is at will. Either party may end the relationship. This letter does not set a fixed term.`;

const cedar = `1. Scope

Northwind Analytics will configure a renewal calendar and a clause library for Cedar Health's procurement team. Work is described in the attached schedule and is billed on a time-and-materials basis.

2. Fees

The estimated professional fee is 18000 dollars. Cedar Health will pay invoices within thirty days of receipt. Expenses require written approval above 250 dollars.

3. Acceptance

Cedar Health has ten business days after delivery to review the configuration. Silence after that window is acceptance of the milestone.

4. Term

The engagement starts on the effective date and ends when the final milestone is accepted, unless the parties sign a change order.

5. General

Notices may be sent by email to the addresses listed in the signature block. This order form is the entire agreement for this engagement.`;

const oak = `1. Services

Oak Street Supplies provides packaging materials to Northwind Analytics under this short-form master agreement.

2. Liability

Oak Street's aggregate liability under this agreement is unlimited liability for all claims of any nature.

3. Term

The initial term is one year and shall automatically renew for successive one-year terms unless either party gives written notice sixty days before the end of the then-current term.

4. Operations

Orders are placed by email. Delivery windows are estimates and are confirmed on the order acknowledgement.`;

const pinnacle = `1. Project

Northwind Analytics will implement a vendor intake queue for Pinnacle Logistics, including a watchlist and a weekly exceptions report.

2. Fees

Implementation is a fixed fee of 42000 dollars, invoiced in three equal parts. Each invoice is due net 90.

3. Exit

Pinnacle may use termination for convenience if it pays for work performed through the stop date and for any third-party cost Northwind already committed and cannot cancel.

4. Coordination

Each party names a project lead. Weekly status meetings are held by video. Small changes that do not increase fees may be approved by the project leads in writing.`;

async function main() {
  await prisma.job.deleteMany();
  await prisma.auditLog.deleteMany();
  await prisma.notification.deleteMany();
  await prisma.reviewAssignment.deleteMany();
  await prisma.riskFlag.deleteMany();
  await prisma.clause.deleteMany();
  await prisma.contract.deleteMany();
  await prisma.mediaAsset.deleteMany();
  await prisma.blogPost.deleteMany();
  await prisma.contactMessage.deleteMany();
  await prisma.testimonial.deleteMany();
  await prisma.pricingPlan.deleteMany();
  await prisma.setting.deleteMany();
  await prisma.rolePermission.deleteMany();
  await prisma.user.deleteMany();
  await prisma.permission.deleteMany();
  await prisma.role.deleteMany();
  await prisma.playbookRule.deleteMany();

  await prisma.permission.createMany({
    data: PERMISSIONS.map((permission) => ({ key: permission.key, description: permission.description })),
  });

  const adminRole = await prisma.role.create({
    data: {
      name: "ADMIN",
      description: "Full operations access, including roles, user deletion, and workspace settings.",
      system: true,
    },
  });
  const staffRole = await prisma.role.create({
    data: {
      name: "STAFF",
      description: "Counsel access to the queue, playbook, and records. Cannot edit roles, delete users, or change settings.",
      system: true,
    },
  });
  const userRole = await prisma.role.create({
    data: {
      name: "USER",
      description: "Business user access to owned contracts, flag decisions, assignments, and notifications.",
      system: true,
    },
  });

  const permissions = await prisma.permission.findMany();
  const byKey = new Map(permissions.map((permission) => [permission.key, permission.id]));
  const excluded = new Set<string>(STAFF_EXCLUDED);

  async function grant(roleId: string, keys: readonly string[]) {
    await prisma.rolePermission.createMany({
      data: keys.map((key) => {
        const permissionId = byKey.get(key);
        if (!permissionId) throw new Error(`Missing permission ${key}`);
        return { roleId, permissionId };
      }),
    });
  }

  await grant(adminRole.id, PERMISSIONS.map((permission) => permission.key));
  await grant(
    staffRole.id,
    PERMISSIONS.map((permission) => permission.key).filter((key) => !excluded.has(key)),
  );
  await grant(userRole.id, USER_PERMISSIONS);

  const [adminHash, staffHash, userHash] = await Promise.all([
    hashPassword("Admin12345!"),
    hashPassword("Staff12345!"),
    hashPassword("User12345!"),
  ]);

  const admin = await prisma.user.create({
    data: {
      email: "admin@contractagent.test",
      name: "Avery Lang",
      passwordHash: adminHash,
      roleId: adminRole.id,
      title: "Director of Legal Operations",
      department: "Legal",
      phone: "312-555-0148",
    },
  });
  const staff = await prisma.user.create({
    data: {
      email: "staff@contractagent.test",
      name: "Samir Shah",
      passwordHash: staffHash,
      roleId: staffRole.id,
      title: "Commercial Counsel",
      department: "Legal",
      phone: "312-555-0172",
    },
  });
  const user = await prisma.user.create({
    data: {
      email: "user@contractagent.test",
      name: "Riley Chen",
      passwordHash: userHash,
      roleId: userRole.id,
      title: "Sales Operations Manager",
      department: "Revenue",
      phone: "312-555-0194",
    },
  });

  await prisma.setting.createMany({
    data: [
      { key: "orgName", value: "Northwind Analytics" },
      { key: "supportEmail", value: "counsel-desk@contractagent.test" },
      { key: "renewalWindowDays", value: "90" },
      { key: "playbookEnabled", value: "true" },
    ],
  });

  await prisma.playbookRule.createMany({ data: rules });

  const heliosContract = await prisma.contract.create({
    data: {
      title: "Helios mutual NDA",
      counterparty: "Helios Manufacturing Ltd.",
      type: "NDA",
      status: "draft",
      effectiveDate: day("2026-01-15"),
      renewalDate: day("2027-01-20"),
      rawText: helios,
      ownerId: user.id,
    },
  });
  const brightlineContract = await prisma.contract.create({
    data: {
      title: "Brightline retail MSA",
      counterparty: "Brightline Retail",
      type: "MSA",
      status: "draft",
      effectiveDate: day("2025-12-22"),
      renewalDate: day("2026-12-22"),
      rawText: brightline,
      ownerId: user.id,
    },
  });
  const employmentContract = await prisma.contract.create({
    data: {
      title: "Senior procurement counsel offer",
      counterparty: "Candidate, Senior Procurement Counsel",
      type: "Employment",
      status: "draft",
      effectiveDate: day("2026-10-01"),
      rawText: employment,
      ownerId: admin.id,
    },
  });
  const cedarContract = await prisma.contract.create({
    data: {
      title: "Cedar Health configuration order",
      counterparty: "Cedar Health",
      type: "SOW",
      status: "draft",
      effectiveDate: day("2026-06-01"),
      renewalDate: day("2027-09-01"),
      rawText: cedar,
      ownerId: staff.id,
    },
  });
  const oakContract = await prisma.contract.create({
    data: {
      title: "Oak Street packaging MSA",
      counterparty: "Oak Street Supplies",
      type: "MSA",
      status: "draft",
      effectiveDate: day("2026-02-01"),
      renewalDate: day("2027-01-05"),
      rawText: oak,
      ownerId: admin.id,
    },
  });
  const pinnacleContract = await prisma.contract.create({
    data: {
      title: "Pinnacle vendor intake SOW",
      counterparty: "Pinnacle Logistics",
      type: "SOW",
      status: "draft",
      effectiveDate: day("2026-11-01"),
      renewalDate: day("2027-02-15"),
      rawText: pinnacle,
      ownerId: staff.id,
    },
  });

  async function review(contractId: string) {
    const job = await prisma.job.create({
      data: {
        type: "CONTRACT_REVIEW",
        payload: JSON.stringify({ contractId, requestedBy: admin.id }),
        status: "pending",
        runAt: new Date(Date.now() - 1000),
      },
    });
    const results = await processPendingJobs({ jobId: job.id });
    if (results[0]?.status !== "completed") {
      throw new Error(results[0]?.error || `Review job failed for ${contractId}`);
    }
  }

  await review(heliosContract.id);
  await review(brightlineContract.id);
  await review(employmentContract.id);
  await review(cedarContract.id);
  await review(oakContract.id);

  async function codesFor(contractId: string) {
    const flags = await prisma.riskFlag.findMany({ where: { contractId } });
    return new Set(flags.map((flag) => flag.ruleCode));
  }

  async function expectCodes(contractId: string, expected: string[]) {
    const have = await codesFor(contractId);
    const missing = expected.filter((code) => !have.has(code));
    if (missing.length > 0) {
      throw new Error(`Contract ${contractId} missing ${missing.join(", ")}. Found ${[...have].join(", ") || "none"}.`);
    }
    const clauses = await prisma.clause.count({ where: { contractId } });
    if (clauses < 3) throw new Error(`Contract ${contractId} produced only ${clauses} clauses.`);
  }

  await expectCodes(heliosContract.id, ["NDA-RESIDUALS", "LIAB-INDEMNITY", "TERM-AUTO-RENEW", "JUR-FOREIGN", "JUR-EXCLUSIVE"]);
  await expectCodes(brightlineContract.id, [
    "LIAB-UNLIMITED",
    "LIAB-CONSEQUENTIAL",
    "LIAB-INDEMNITY",
    "PAY-NET90",
    "PAY-LATE-INTEREST",
    "TERM-CONVENIENCE",
    "AMEND-UNILATERAL",
  ]);
  await expectCodes(employmentContract.id, ["EMP-NONCOMPETE", "LIAB-INDEMNITY", "LIAB-CONSEQUENTIAL"]);
  await expectCodes(oakContract.id, ["LIAB-UNLIMITED", "TERM-AUTO-RENEW"]);
  const cedarFlags = await prisma.riskFlag.count({ where: { contractId: cedarContract.id } });
  if (cedarFlags !== 0) {
    const found = await codesFor(cedarContract.id);
    throw new Error(`Clean Cedar order produced flags: ${[...found].join(", ")}`);
  }

  await prisma.riskFlag.updateMany({
    where: { contractId: oakContract.id },
    data: {
      status: "accepted",
      note: "Accepted for a one-year packaging pilot. Renewal owner will revisit the cap before the next term.",
      resolvedById: admin.id,
    },
  });
  await prisma.contract.update({ where: { id: oakContract.id }, data: { status: "approved" } });
  await prisma.contract.update({ where: { id: employmentContract.id }, data: { status: "rejected" } });

  await prisma.job.create({
    data: {
      type: "CONTRACT_REVIEW",
      payload: JSON.stringify({ contractId: pinnacleContract.id, requestedBy: staff.id }),
      status: "pending",
    },
  });

  await prisma.reviewAssignment.create({
    data: {
      contractId: heliosContract.id,
      assigneeId: staff.id,
      assignerId: user.id,
      status: "pending",
      dueDate: day("2026-12-11"),
      note: "Please confirm the London venue and the residuals position before we send Helios a markup.",
    },
  });
  await prisma.reviewAssignment.create({
    data: {
      contractId: brightlineContract.id,
      assigneeId: admin.id,
      assignerId: user.id,
      status: "in-progress",
      dueDate: day("2026-12-18"),
      note: "Brightline paper. Payment terms and the unilateral amendment are the commercial blockers.",
    },
  });

  await prisma.notification.createMany({
    data: [
      {
        userId: staff.id,
        title: "Review requested: Helios mutual NDA",
        body: "Riley Chen assigned the Helios NDA. London venue and residuals need a position.",
        href: `/contracts/${heliosContract.id}`,
      },
      {
        userId: admin.id,
        title: "Review requested: Brightline retail MSA",
        body: "Riley Chen assigned the Brightline MSA. Net 90 and the amendment right are open.",
        href: `/contracts/${brightlineContract.id}`,
      },
      {
        userId: admin.id,
        title: "Playbook published for the current quarter",
        body: "Twelve positions are active, covering liability, payment, renewal, venue, and employment covenants.",
        href: "/admin/playbook",
        read: true,
      },
    ],
  });

  await prisma.blogPost.create({
    data: {
      slug: "playbook-flags-before-counsel",
      title: "Run the playbook before counsel opens the draft",
      excerpt: "A first-pass keyword review does not replace a redline. It stops the queue from handing counsel a contract nobody has read.",
      published: true,
      publishedAt: day("2026-11-12"),
      authorId: admin.id,
      content: `Legal operations teams lose days when the first person to read a vendor MSA is the lawyer who was asked to "just approve it."

## What the desk is for

The intake owner pastes the text, names the counterparty, and runs the review. The engine splits numbered sections and writes a flag where a playbook phrase appears. Counsel then starts from a list, not from a blank page.

## What a flag is

A flag is a match, with the clause, the rule code, and the position the company already wrote down. Accepting it requires a note. Resolving it requires a note. The audit log keeps both.

## What stays with counsel

Venue strategy, indemnity scope, and whether a non-compete is even usable in that state are still human calls. The queue makes those calls visible. It does not make them for you.

- Paste the full agreement, not a summary.
- Assign counsel before the signature thread starts.
- Re-run the review if the counterparty sends a new draft.`,
    },
  });

  await prisma.blogPost.create({
    data: {
      slug: "renewal-calendar-and-auto-renewal",
      title: "Put auto-renewal on the same list as the redlines",
      excerpt: "A renewal date that lives only inside a PDF is how a one-year pilot becomes a three-year spend.",
      published: true,
      publishedAt: day("2026-11-20"),
      authorId: staff.id,
      content: `Auto-renewal language and the renewal calendar fail in different systems, so they fail twice. The clause says the term rolls. The spreadsheet that was supposed to catch the notice window was last edited by someone who left.

## One record

On this desk the renewal date sits on the contract, next to the flag that matched "automatically renew." The dashboard uses the window in settings, which defaults to 90 days, and the renewal page keeps overdue dates in view.

## Who owns the date

The business user who loaded the contract can see the date. Counsel assigned to the file can see it too. Acceptance of an auto-renewal flag should name the person who will send notice, and that name belongs in the decision note.

## A practical cutoff

If the notice window is shorter than 30 days, the playbook treats the clause as high severity. Finance can still accept it. They should do that in writing on the flag, not in a side chat.`,
    },
  });

  await prisma.testimonial.createMany({
    data: [
      {
        quote: "We stopped sending counsel a PDF with no owner. The Helios NDA arrived with the venue and residuals already flagged, and the renewal date was on the record the same afternoon.",
        author: "Priya Raman",
        role: "Director of Legal Operations",
        company: "Northwind Analytics",
        sortOrder: 1,
        published: true,
      },
      {
        quote: "Brightline's net 90 and the right to rewrite the MSA by posting it were the two issues that mattered. Having them as open flags meant procurement did not bury them in a comment thread.",
        author: "Owen Clarke",
        role: "Commercial Counsel",
        company: "Brightline Retail",
        sortOrder: 2,
        published: true,
      },
      {
        quote: "The employment letter's non-compete was rejected in the desk with a note, which is what our hiring manager needed to see before they promised a start date.",
        author: "Helen Cho",
        role: "Employment Counsel",
        company: "Cedar Health",
        sortOrder: 3,
        published: true,
      },
    ],
  });

  await prisma.pricingPlan.createMany({
    data: [
      {
        name: "Bench",
        priceCents: 4900,
        interval: "month",
        description: "For a small team pasting contracts and running the published playbook.",
        features: JSON.stringify([
          "Contract intake by pasted text",
          "Playbook review and clause split",
          "Flag decisions with notes",
          "Renewal list",
        ]),
        highlighted: false,
        sortOrder: 1,
      },
      {
        name: "Counsel",
        priceCents: 8900,
        interval: "month",
        description: "For counsel who assign work, export flags, and keep an audit trail.",
        features: JSON.stringify([
          "Everything in Bench",
          "Reviewer assignments and notifications",
          "CSV export of flags",
          "Audit log and job queue",
        ]),
        highlighted: true,
        sortOrder: 2,
      },
      {
        name: "Firmwide",
        priceCents: 0,
        interval: "custom",
        description: "For a legal operations lead who wants the playbook and roles shaped to one company.",
        features: JSON.stringify([
          "Workspace settings and feature flag",
          "Role design with the operations team",
          "Onboarding working session",
          "Renewal window set to your notice practice",
        ]),
        highlighted: false,
        sortOrder: 3,
      },
    ],
  });

  await prisma.contactMessage.create({
    data: {
      name: "Marisol Vega",
      email: "marisol.vega@pinnaclelogistics.example",
      company: "Pinnacle Logistics",
      subject: "Four-person legal ops desk",
      message:
        "We review about thirty vendor SOWs a quarter and keep renewals in a spreadsheet. I want to see whether your playbook queue can sit in front of counsel without adding another signing tool. Happy to walk through two redacted contracts.",
    },
  });

  const openHigh = await prisma.riskFlag.count({ where: { severity: "high", status: "open" } });
  if (openHigh < 3) throw new Error(`Expected several open high flags, found ${openHigh}.`);
  console.log(`Seed complete. Open high flags: ${openHigh}. Pending jobs: 1.`);
}

main()
  .catch(async (error: unknown) => {
    console.error(error instanceof Error ? error.message : error);
    await prisma.$disconnect();
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
