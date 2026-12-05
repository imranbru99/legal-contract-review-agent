import Link from "next/link";
import { CONTRACT_TYPES } from "@/lib/constants";
import { btnPrimary, btnSecondary, Field, SelectField, TextArea } from "./ui";

export function ContractForm({
  action,
  from,
  cancelHref,
  owners,
  contract,
}: {
  action: (formData: FormData) => Promise<void>;
  from: "admin" | "user";
  cancelHref: string;
  owners?: { id: string; name: string; email: string }[];
  contract?: {
    id: string;
    title: string;
    counterparty: string;
    type: string;
    rawText: string;
    effectiveDate: string;
    renewalDate: string;
    ownerId: string;
  };
}) {
  return (
    <form action={action} className="grid max-w-3xl gap-4">
      <input type="hidden" name="from" value={from} />
      {contract ? <input type="hidden" name="id" value={contract.id} /> : null}
      <Field label="Title" name="title" required defaultValue={contract?.title} autoComplete="off" />
      <Field label="Counterparty" name="counterparty" required defaultValue={contract?.counterparty} />
      <SelectField label="Type" name="type" required defaultValue={contract?.type || "NDA"}>
        {CONTRACT_TYPES.map((type) => (
          <option key={type} value={type}>
            {type}
          </option>
        ))}
      </SelectField>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Effective date" name="effectiveDate" type="date" defaultValue={contract?.effectiveDate} />
        <Field label="Renewal date" name="renewalDate" type="date" defaultValue={contract?.renewalDate} />
      </div>
      {from === "admin" && owners ? (
        <SelectField label="Owner" name="ownerId" required defaultValue={contract?.ownerId || owners[0]?.id}>
          {owners.map((owner) => (
            <option key={owner.id} value={owner.id}>
              {owner.name} ({owner.email})
            </option>
          ))}
        </SelectField>
      ) : null}
      <TextArea
        label="Contract text"
        name="rawText"
        required
        rows={16}
        mono
        defaultValue={contract?.rawText}
        hint="Separate sections with a blank line and a numbered heading such as 1. Termination. Run review splits on those headings."
      />
      <div className="flex gap-2">
        <button type="submit" className={btnPrimary}>
          {contract ? "Save contract" : "Create contract"}
        </button>
        <Link href={cancelHref} className={btnSecondary}>
          Cancel
        </Link>
      </div>
    </form>
  );
}
