import Link from "next/link";
import { FLAG_STATUSES, PERMISSIONS, SEVERITIES } from "@/lib/constants";
import { Checkbox, Field, SelectField, TextArea, btnPrimary, btnSecondary } from "./ui";

export function PlaybookForm({
  action,
  rule,
}: {
  action: (formData: FormData) => Promise<void>;
  rule?: { id: string; code: string; title: string; pattern: string; severity: string; guidance: string; active: boolean };
}) {
  return (
    <form action={action} className="grid max-w-2xl gap-4">
      {rule ? <input type="hidden" name="id" value={rule.id} /> : null}
      <Field label="Code" name="code" required defaultValue={rule?.code} hint="Letters, numbers, and hyphens. Stored in uppercase." />
      <Field label="Title" name="title" required defaultValue={rule?.title} />
      <Field label="Pattern" name="pattern" required defaultValue={rule?.pattern} hint="Case-insensitive phrase. Separate alternatives with a vertical bar." />
      <SelectField label="Severity" name="severity" required defaultValue={rule?.severity || "medium"}>
        {SEVERITIES.map((severity) => (
          <option key={severity} value={severity}>{severity}</option>
        ))}
      </SelectField>
      <TextArea label="Guidance" name="guidance" required rows={5} defaultValue={rule?.guidance} />
      <Checkbox label="Active" name="active" defaultChecked={rule?.active ?? true} hint="Inactive rules are skipped by the review engine." />
      <div className="flex gap-2">
        <button type="submit" className={btnPrimary}>Save rule</button>
        <Link href="/admin/playbook" className={btnSecondary}>Cancel</Link>
      </div>
    </form>
  );
}

export function ClauseForm({
  action,
  clause,
  contracts,
}: {
  action: (formData: FormData) => Promise<void>;
  clause?: { id: string; contractId: string; heading: string; body: string; position: number };
  contracts: { id: string; title: string }[];
}) {
  return (
    <form action={action} className="grid max-w-2xl gap-4">
      {clause ? <input type="hidden" name="id" value={clause.id} /> : null}
      <SelectField label="Contract" name="contractId" required defaultValue={clause?.contractId || contracts[0]?.id}>
        {contracts.map((contract) => (
          <option key={contract.id} value={contract.id}>{contract.title}</option>
        ))}
      </SelectField>
      <Field label="Heading" name="heading" required defaultValue={clause?.heading} />
      <Field label="Position" name="position" type="number" required defaultValue={clause?.position ?? 0} />
      <TextArea label="Body" name="body" required rows={8} defaultValue={clause?.body} />
      <div className="flex gap-2">
        <button type="submit" className={btnPrimary}>Save clause</button>
        <Link href="/admin/clauses" className={btnSecondary}>Cancel</Link>
      </div>
    </form>
  );
}

export function FlagForm({
  action,
  flag,
  contracts,
  clauses,
}: {
  action: (formData: FormData) => Promise<void>;
  flag?: {
    id: string;
    contractId: string;
    clauseId: string | null;
    severity: string;
    ruleCode: string;
    explanation: string;
    status: string;
    note: string;
  };
  contracts: { id: string; title: string }[];
  clauses: { id: string; heading: string; contractTitle: string }[];
}) {
  return (
    <form action={action} className="grid max-w-2xl gap-4">
      {flag ? <input type="hidden" name="id" value={flag.id} /> : null}
      <SelectField label="Contract" name="contractId" required defaultValue={flag?.contractId || contracts[0]?.id}>
        {contracts.map((contract) => (
          <option key={contract.id} value={contract.id}>{contract.title}</option>
        ))}
      </SelectField>
      <SelectField label="Clause" name="clauseId" defaultValue={flag?.clauseId || ""}>
        <option value="">No clause</option>
        {clauses.map((clause) => (
          <option key={clause.id} value={clause.id}>{clause.contractTitle}: {clause.heading}</option>
        ))}
      </SelectField>
      <Field label="Rule code" name="ruleCode" required defaultValue={flag?.ruleCode} />
      <SelectField label="Severity" name="severity" required defaultValue={flag?.severity || "medium"}>
        {SEVERITIES.map((severity) => <option key={severity} value={severity}>{severity}</option>)}
      </SelectField>
      <SelectField label="Status" name="status" required defaultValue={flag?.status || "open"}>
        {FLAG_STATUSES.map((status) => <option key={status} value={status}>{status}</option>)}
      </SelectField>
      <TextArea label="Explanation" name="explanation" required rows={5} defaultValue={flag?.explanation} />
      <TextArea label="Note" name="note" rows={3} defaultValue={flag?.note} />
      <div className="flex gap-2">
        <button type="submit" className={btnPrimary}>Save flag</button>
        <Link href="/admin/flags" className={btnSecondary}>Cancel</Link>
      </div>
    </form>
  );
}

export function UserForm({
  action,
  user,
  roles,
  canAssignRole,
}: {
  action: (formData: FormData) => Promise<void>;
  user?: { id: string; name: string; email: string; title: string; department: string; phone: string; roleId: string };
  roles: { id: string; name: string }[];
  canAssignRole: boolean;
}) {
  return (
    <form action={action} className="grid max-w-2xl gap-4">
      {user ? <input type="hidden" name="id" value={user.id} /> : null}
      <Field label="Name" name="name" required defaultValue={user?.name} />
      <Field label="Email" name="email" type="email" required defaultValue={user?.email} />
      <Field label="Title" name="title" defaultValue={user?.title} />
      <Field label="Department" name="department" defaultValue={user?.department} />
      <Field label="Phone" name="phone" defaultValue={user?.phone} />
      {canAssignRole ? (
        <SelectField label="Role" name="roleId" required defaultValue={user?.roleId || roles.find((role) => role.name === "USER")?.id}>
          {roles.map((role) => (
            <option key={role.id} value={role.id}>{role.name}</option>
          ))}
        </SelectField>
      ) : (
        <p className="text-sm text-muted">Role changes are limited to administrators. New accounts you create stay business users.</p>
      )}
      <Field
        label={user ? "Password" : "Password"}
        name="password"
        type="password"
        required={!user}
        hint={user ? "Leave blank to keep the current password." : "At least 8 characters, with a letter and a number."}
        autoComplete="new-password"
      />
      <div className="flex gap-2">
        <button type="submit" className={btnPrimary}>Save account</button>
        <Link href="/admin/users" className={btnSecondary}>Cancel</Link>
      </div>
    </form>
  );
}

export function RoleForm({
  action,
  role,
  selected,
  readOnly,
}: {
  action: (formData: FormData) => Promise<void>;
  role?: { id: string; name: string; description: string; system: boolean };
  selected: string[];
  readOnly?: boolean;
}) {
  const groups = [...new Set(PERMISSIONS.map((permission) => permission.group))];
  return (
    <form action={action} className="grid max-w-3xl gap-4">
      {role ? <input type="hidden" name="id" value={role.id} /> : null}
      <Field label="Role name" name="name" required defaultValue={role?.name} hint={role?.system ? "System role names cannot change." : "Stored in uppercase."} />
      <TextArea label="Description" name="description" required defaultValue={role?.description} />
      {groups.map((group) => (
        <fieldset key={group} className="rounded-md border border-line p-3" disabled={readOnly}>
          <legend className="px-1 text-sm font-semibold">{group}</legend>
          <div className="grid gap-2 sm:grid-cols-2">
            {PERMISSIONS.filter((permission) => permission.group === group).map((permission) => (
              <label key={permission.key} className="flex gap-2 text-sm">
                <input type="checkbox" name="permission" value={permission.key} defaultChecked={selected.includes(permission.key)} />
                <span>
                  <span className="font-semibold">{permission.key}</span>
                  <span className="block text-xs text-muted">{permission.description}</span>
                </span>
              </label>
            ))}
          </div>
        </fieldset>
      ))}
      {readOnly ? (
        <p className="text-sm text-muted">You can read this matrix. Editing roles is limited to administrators.</p>
      ) : (
        <div className="flex gap-2">
          <button type="submit" className={btnPrimary}>Save role</button>
          <Link href="/admin/roles" className={btnSecondary}>Cancel</Link>
        </div>
      )}
    </form>
  );
}

export function BlogForm({
  action,
  post,
}: {
  action: (formData: FormData) => Promise<void>;
  post?: { id: string; title: string; slug: string; excerpt: string; content: string; published: boolean };
}) {
  return (
    <form action={action} className="grid max-w-3xl gap-4">
      {post ? <input type="hidden" name="id" value={post.id} /> : null}
      <Field label="Title" name="title" required defaultValue={post?.title} />
      <Field label="Slug" name="slug" required defaultValue={post?.slug} />
      <TextArea label="Excerpt" name="excerpt" required rows={3} defaultValue={post?.excerpt} />
      <TextArea label="Content" name="content" required rows={14} defaultValue={post?.content} hint="Separate paragraphs with a blank line. Start a line with ## for a heading or - for a list." />
      <Checkbox label="Published" name="published" defaultChecked={post?.published ?? false} />
      <div className="flex gap-2">
        <button type="submit" className={btnPrimary}>Save post</button>
        <Link href="/admin/blog" className={btnSecondary}>Cancel</Link>
      </div>
    </form>
  );
}

export function TestimonialForm({
  action,
  item,
}: {
  action: (formData: FormData) => Promise<void>;
  item?: { id: string; quote: string; author: string; role: string; company: string; sortOrder: number; published: boolean };
}) {
  return (
    <form action={action} className="grid max-w-2xl gap-4">
      {item ? <input type="hidden" name="id" value={item.id} /> : null}
      <TextArea label="Quote" name="quote" required rows={4} defaultValue={item?.quote} />
      <Field label="Author" name="author" required defaultValue={item?.author} />
      <Field label="Role" name="role" required defaultValue={item?.role} />
      <Field label="Company" name="company" required defaultValue={item?.company} />
      <Field label="Sort order" name="sortOrder" type="number" required defaultValue={item?.sortOrder ?? 0} />
      <Checkbox label="Published" name="published" defaultChecked={item?.published ?? true} />
      <div className="flex gap-2">
        <button type="submit" className={btnPrimary}>Save testimonial</button>
        <Link href="/admin/testimonials" className={btnSecondary}>Cancel</Link>
      </div>
    </form>
  );
}

export function PricingForm({
  action,
  plan,
}: {
  action: (formData: FormData) => Promise<void>;
  plan?: { id: string; name: string; priceCents: number; interval: string; description: string; features: string; highlighted: boolean; sortOrder: number };
}) {
  return (
    <form action={action} className="grid max-w-2xl gap-4">
      {plan ? <input type="hidden" name="id" value={plan.id} /> : null}
      <Field label="Name" name="name" required defaultValue={plan?.name} />
      <Field label="Price in cents" name="priceCents" type="number" required defaultValue={plan?.priceCents ?? 0} hint="Use 0 with interval custom for a quoted plan." />
      <SelectField label="Interval" name="interval" required defaultValue={plan?.interval || "month"}>
        <option value="month">month</option>
        <option value="year">year</option>
        <option value="custom">custom</option>
      </SelectField>
      <TextArea label="Description" name="description" required rows={3} defaultValue={plan?.description} />
      <TextArea label="Features" name="features" required rows={6} defaultValue={plan?.features} hint="One feature per line." />
      <Field label="Sort order" name="sortOrder" type="number" required defaultValue={plan?.sortOrder ?? 0} />
      <Checkbox label="Highlight on the pricing page" name="highlighted" defaultChecked={plan?.highlighted ?? false} />
      <div className="flex gap-2">
        <button type="submit" className={btnPrimary}>Save plan</button>
        <Link href="/admin/pricing" className={btnSecondary}>Cancel</Link>
      </div>
    </form>
  );
}
