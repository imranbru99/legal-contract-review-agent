import { deleteContactMessage } from "@/server/content-actions";
import { ConfirmSubmit } from "@/components/confirm-submit";
import { EmptyState, Feedback, PageHeader, btnDanger } from "@/components/ui";
import { requirePermission } from "@/lib/auth";
import { formatDateTime } from "@/lib/format";
import { prisma } from "@/lib/prisma";
import { one } from "@/lib/validators";

export default async function MessagesPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requirePermission("messages.read");
  const sp = await searchParams;
  const messages = await prisma.contactMessage.findMany({ orderBy: { createdAt: "desc" } });
  return (
    <div>
      <PageHeader title="Contact messages" lede="Submissions from the public contact form." />
      <Feedback notice={one(sp.notice)} />
      {messages.length === 0 ? <EmptyState title="No messages" body="The contact form writes them here." /> : (
        <ul className="space-y-3">
          {messages.map((message) => (
            <li key={message.id} className="rounded-lg border border-line bg-surface p-4">
              <p className="font-semibold">{message.subject}</p>
              <p className="text-sm text-muted">{message.name} · {message.email}{message.company ? ` · ${message.company}` : ""} · {formatDateTime(message.createdAt)}</p>
              <p className="mt-2 whitespace-pre-wrap text-sm">{message.message}</p>
              <form action={deleteContactMessage} className="mt-3">
                <input type="hidden" name="id" value={message.id} />
                <ConfirmSubmit className={btnDanger} label="Delete" message="Delete this message?" />
              </form>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
