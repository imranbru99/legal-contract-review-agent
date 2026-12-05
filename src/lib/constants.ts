export const APP_NAME = "Legal Contract Review & Risk Flagging Agent";
export const APP_SHORT = "Review Agent";

export const CONTRACT_TYPES = ["NDA", "MSA", "SOW", "Employment"] as const;
export const CONTRACT_STATUSES = ["draft", "in-review", "flagged", "approved", "rejected"] as const;
export const SEVERITIES = ["low", "medium", "high"] as const;
export const FLAG_STATUSES = ["open", "accepted", "resolved"] as const;
export const ASSIGNMENT_STATUSES = ["pending", "in-progress", "completed"] as const;
export const JOB_CONTRACT_REVIEW = "CONTRACT_REVIEW";
export const THEMES = ["system", "light", "dark"] as const;

export const ROLE_LABELS: Record<string, string> = {
  ADMIN: "Administrator",
  STAFF: "Counsel",
  USER: "Business user",
};

export type PermissionDefinition = {
  key: string;
  group: string;
  description: string;
};

export const PERMISSIONS: PermissionDefinition[] = [
  { key: "admin.access", group: "Console", description: "Open the operations console" },
  { key: "dashboard.view", group: "Console", description: "View the personal dashboard" },
  { key: "contracts.read_all", group: "Contracts", description: "Read every contract in the workspace" },
  { key: "contracts.read_own", group: "Contracts", description: "Read contracts the user owns" },
  { key: "contracts.write_all", group: "Contracts", description: "Create and edit every contract" },
  { key: "contracts.write_own", group: "Contracts", description: "Create and edit contracts the user owns" },
  { key: "contracts.delete", group: "Contracts", description: "Delete contracts" },
  { key: "contracts.approve", group: "Contracts", description: "Approve or reject a contract" },
  { key: "clauses.read", group: "Contracts", description: "Browse the clause register" },
  { key: "clauses.write", group: "Contracts", description: "Create, edit, and delete clauses" },
  { key: "assignments.write", group: "Contracts", description: "Assign a reviewer to a contract" },
  { key: "reviews.perform", group: "Contracts", description: "Receive review assignments" },
  { key: "flags.read_all", group: "Playbook", description: "Read every risk flag" },
  { key: "flags.read_own", group: "Playbook", description: "Read flags on contracts the user owns" },
  { key: "flags.write", group: "Playbook", description: "Create, edit, and delete risk flags" },
  { key: "flags.resolve_all", group: "Playbook", description: "Accept, resolve, or reopen any flag" },
  { key: "flags.resolve_own", group: "Playbook", description: "Accept or resolve flags on owned contracts" },
  { key: "playbook.read", group: "Playbook", description: "Read playbook rules" },
  { key: "playbook.write", group: "Playbook", description: "Edit playbook rules" },
  { key: "reports.export", group: "Playbook", description: "Export risk flags to CSV" },
  { key: "users.read", group: "People", description: "View user accounts" },
  { key: "users.write", group: "People", description: "Create and edit user accounts" },
  { key: "users.delete", group: "People", description: "Delete user accounts" },
  { key: "roles.read", group: "People", description: "View roles and their permissions" },
  { key: "roles.write", group: "People", description: "Create, edit, and delete roles" },
  { key: "notifications.read_own", group: "Operations", description: "Read the signed-in user notifications" },
  { key: "notifications.read_all", group: "Operations", description: "Read every notification" },
  { key: "notifications.write", group: "Operations", description: "Send and delete notifications" },
  { key: "audit.read", group: "Operations", description: "Read the audit log" },
  { key: "jobs.read", group: "Operations", description: "View the job queue" },
  { key: "jobs.write", group: "Operations", description: "Enqueue and process jobs" },
  { key: "settings.read", group: "Operations", description: "View workspace settings" },
  { key: "settings.write", group: "Operations", description: "Change workspace settings, including the playbook feature flag" },
  { key: "messages.read", group: "Operations", description: "Read contact form messages" },
  { key: "media.write", group: "Operations", description: "Upload and delete media files" },
  { key: "blog.write", group: "Site", description: "Publish and edit journal posts" },
  { key: "testimonials.write", group: "Site", description: "Edit testimonials" },
  { key: "pricing.write", group: "Site", description: "Edit pricing plans" },
];

export const STAFF_EXCLUDED = ["users.delete", "roles.write", "settings.write"] as const;

export const USER_PERMISSIONS = [
  "dashboard.view",
  "contracts.read_own",
  "contracts.write_own",
  "flags.read_own",
  "flags.resolve_own",
  "assignments.write",
  "notifications.read_own",
] as const;
