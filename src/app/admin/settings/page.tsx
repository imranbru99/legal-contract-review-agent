import { saveSettings } from "@/server/admin-actions";
import { Checkbox, Feedback, Field, PageHeader, btnPrimary } from "@/components/ui";
import { can } from "@/lib/access";
import { requirePermission } from "@/lib/auth";
import { getSettings } from "@/lib/settings";
import { one } from "@/lib/validators";

export default async function SettingsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const actor = await requirePermission("settings.read");
  const sp = await searchParams;
  const settings = await getSettings(["orgName", "supportEmail", "renewalWindowDays", "playbookEnabled"]);
  const writable = can(actor, "settings.write");
  return (
    <div>
      <PageHeader
        title="Settings"
        lede="playbookEnabled is the feature flag for contract review. Counsel can read these values. Only an administrator can change them."
      />
      <Feedback notice={one(sp.notice)} error={one(sp.error)} />
      <form action={saveSettings} className="grid max-w-xl gap-4">
        <fieldset disabled={!writable} className="grid gap-4">
          <Field label="Organization name" name="orgName" required defaultValue={settings.get("orgName") || ""} />
          <Field label="Support email" name="supportEmail" type="email" required defaultValue={settings.get("supportEmail") || ""} />
          <Field label="Renewal window in days" name="renewalWindowDays" type="number" required defaultValue={settings.get("renewalWindowDays") || "90"} />
          <Checkbox
            label="Playbook enabled"
            name="playbookEnabled"
            defaultChecked={(settings.get("playbookEnabled") || "false") === "true"}
            hint="When this is off, Run review and CONTRACT_REVIEW jobs refuse to create flags."
          />
        </fieldset>
        {writable ? <button type="submit" className={btnPrimary}>Save settings</button> : <p className="text-sm text-muted">You can view settings. Saving is limited to administrators.</p>}
      </form>
    </div>
  );
}
