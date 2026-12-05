import type { Metadata } from "next";
import { changePassword, saveProfile } from "@/server/content-actions";
import { Feedback, Field, PageHeader, SelectField, btnPrimary, panel } from "@/components/ui";
import { requireActor } from "@/lib/auth";
import { THEMES } from "@/lib/constants";
import { roleLabel } from "@/lib/format";
import { one } from "@/lib/validators";

export const metadata: Metadata = { title: "Profile", description: "Update your name, contact details, theme, and password." };

export default async function ProfilePage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const actor = await requireActor();
  const sp = await searchParams;
  return (
    <div className="grid max-w-3xl gap-8">
      <PageHeader kicker="Account" title="Profile" lede={`${actor.email} · ${roleLabel(actor.roleName)}`} />
      <Feedback notice={one(sp.notice)} error={one(sp.error)} />
      <form action={saveProfile} className={`${panel} grid gap-4 p-5`}>
        <h2 className="font-serif text-2xl">Details</h2>
        <Field label="Name" name="name" required defaultValue={actor.name} />
        <Field label="Title" name="title" defaultValue={actor.title} />
        <Field label="Department" name="department" defaultValue={actor.department} />
        <Field label="Phone" name="phone" defaultValue={actor.phone} />
        <SelectField label="Theme" name="theme" defaultValue={actor.theme}>
          {THEMES.map((theme) => (
            <option key={theme} value={theme}>{theme}</option>
          ))}
        </SelectField>
        <button type="submit" className={btnPrimary}>Save profile</button>
      </form>
      <form action={changePassword} className={`${panel} grid gap-4 p-5`}>
        <h2 className="font-serif text-2xl">Password</h2>
        <Field label="Current password" name="current" type="password" required autoComplete="current-password" />
        <Field label="New password" name="next" type="password" required autoComplete="new-password" />
        <Field label="Confirm new password" name="confirm" type="password" required autoComplete="new-password" />
        <button type="submit" className={btnPrimary}>Update password</button>
      </form>
    </div>
  );
}
