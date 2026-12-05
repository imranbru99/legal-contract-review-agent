import type { ReactNode } from "react";
import Link from "next/link";

export const btnPrimary =
  "inline-flex items-center justify-center rounded-md bg-pine px-3.5 py-2 text-sm font-semibold text-onpine hover:opacity-90";
export const btnSecondary =
  "inline-flex items-center justify-center rounded-md border border-line bg-surface px-3.5 py-2 text-sm font-semibold text-ink hover:bg-paper";
export const btnDanger =
  "inline-flex items-center justify-center rounded-md bg-[#7f1d1d] px-3.5 py-2 text-sm font-semibold text-white hover:opacity-90";
export const panel = "rounded-lg border border-line bg-surface shadow-[var(--shadow)]";

const tones: Record<string, string> = {
  high: "bg-[#7f1d1d] text-white",
  medium: "bg-[#92400e] text-white",
  low: "bg-[#14532d] text-white",
  open: "bg-[#7f1d1d] text-white",
  accepted: "bg-[#92400e] text-white",
  resolved: "bg-[#14532d] text-white",
  draft: "bg-[#4b5563] text-white",
  "in-review": "bg-[#1e4d7b] text-white",
  flagged: "bg-[#7f1d1d] text-white",
  approved: "bg-[#14532d] text-white",
  rejected: "bg-[#4b5563] text-white",
  pending: "bg-[#92400e] text-white",
  "in-progress": "bg-[#1e4d7b] text-white",
  completed: "bg-[#14532d] text-white",
  failed: "bg-[#7f1d1d] text-white",
  processing: "bg-[#1e4d7b] text-white",
  true: "bg-[#14532d] text-white",
  false: "bg-[#4b5563] text-white",
};

export function Badge({ value }: { value: string }) {
  return (
    <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-semibold capitalize ${tones[value] ?? "bg-[#4b5563] text-white"}`}>
      {value}
    </span>
  );
}

export function PageHeader({
  kicker,
  title,
  lede,
  actions,
}: {
  kicker?: string;
  title: string;
  lede?: string;
  actions?: ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div className="max-w-3xl">
        {kicker ? <p className="text-xs font-semibold uppercase tracking-[0.16em] text-copper">{kicker}</p> : null}
        <h1 className="mt-1 font-serif text-3xl text-ink md:text-4xl">{title}</h1>
        {lede ? <p className="mt-2 text-muted">{lede}</p> : null}
      </div>
      {actions ? <div className="flex flex-wrap gap-2">{actions}</div> : null}
    </div>
  );
}

export function Feedback({ notice, error }: { notice?: string; error?: string }) {
  if (!notice && !error) return null;
  const isError = Boolean(error);
  return (
    <div
      role={isError ? "alert" : "status"}
      className={`mb-4 rounded-md border px-3 py-2 text-sm ${
        isError
          ? "border-[#7f1d1d] bg-[#fff1f1] text-[#7f1d1d] dark:bg-[#3a1717] dark:text-[#fecaca]"
          : "border-[#14532d] bg-[#f0fdf4] text-[#14532d] dark:bg-[#13281d] dark:text-[#bbf7d0]"
      }`}
    >
      {error || notice}
    </div>
  );
}

export function EmptyState({ title, body, action }: { title: string; body: string; action?: ReactNode }) {
  return (
    <div className="rounded-lg border border-dashed border-line bg-surface px-4 py-10 text-center">
      <h2 className="font-serif text-2xl">{title}</h2>
      <p className="mx-auto mt-2 max-w-lg text-sm text-muted">{body}</p>
      {action ? <div className="mt-4">{action}</div> : null}
    </div>
  );
}

export function Field({
  label,
  name,
  type = "text",
  required,
  defaultValue,
  hint,
  autoComplete,
}: {
  label: string;
  name: string;
  type?: string;
  required?: boolean;
  defaultValue?: string | number | null;
  hint?: string;
  autoComplete?: string;
}) {
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={name} className="text-sm font-semibold text-ink">
        {label}
      </label>
      <input
        id={name}
        name={name}
        type={type}
        required={required}
        defaultValue={defaultValue ?? ""}
        autoComplete={autoComplete}
        className="field"
      />
      {hint ? <p className="text-xs text-muted">{hint}</p> : null}
    </div>
  );
}

export function TextArea({
  label,
  name,
  required,
  defaultValue,
  rows = 6,
  hint,
  mono,
}: {
  label: string;
  name: string;
  required?: boolean;
  defaultValue?: string;
  rows?: number;
  hint?: string;
  mono?: boolean;
}) {
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={name} className="text-sm font-semibold text-ink">
        {label}
      </label>
      <textarea
        id={name}
        name={name}
        required={required}
        rows={rows}
        defaultValue={defaultValue}
        className={`field ${mono ? "font-mono text-sm" : ""}`}
      />
      {hint ? <p className="text-xs text-muted">{hint}</p> : null}
    </div>
  );
}

export function SelectField({
  label,
  name,
  defaultValue,
  required,
  children,
  hint,
}: {
  label: string;
  name: string;
  defaultValue?: string;
  required?: boolean;
  children: ReactNode;
  hint?: string;
}) {
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={name} className="text-sm font-semibold text-ink">
        {label}
      </label>
      <select id={name} name={name} defaultValue={defaultValue} required={required} className="field">
        {children}
      </select>
      {hint ? <p className="text-xs text-muted">{hint}</p> : null}
    </div>
  );
}

export function Checkbox({
  label,
  name,
  defaultChecked,
  hint,
}: {
  label: string;
  name: string;
  defaultChecked?: boolean;
  hint?: string;
}) {
  return (
    <label className="flex items-start gap-2 text-sm text-ink">
      <input type="checkbox" name={name} defaultChecked={defaultChecked} className="mt-1" />
      <span>
        <span className="font-semibold">{label}</span>
        {hint ? <span className="mt-0.5 block text-xs text-muted">{hint}</span> : null}
      </span>
    </label>
  );
}

export function TextLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link href={href} className="font-semibold text-pine underline-offset-2 hover:underline">
      {children}
    </Link>
  );
}
