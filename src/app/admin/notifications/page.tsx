import { createNotification, deleteNotification } from "@/server/content-actions";
import { ConfirmSubmit } from "@/components/confirm-submit";
import { EmptyState, Feedback, Field, PageHeader, SelectField, TextArea, btnDanger, btnPrimary } from "@/components/ui";
import { can } from "@/lib/access";
import { requirePermission } from "@/lib/auth";
import { formatDateTime } from "@/lib/format";
import { prisma } from "@/lib/prisma";
import { one } from "@/lib/validators";

export default async function AdminNotificationsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const actor = await requirePermission("notifications.read_all");
  const sp = await searchParams;
  const [notes, users] = await Promise.all([
    prisma.notification.findMany({ orderBy: { createdAt: "desc" }, take: 100, include: { user: { select: { name: true, email: true } } } }),
    prisma.user.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true, email: true } }),
  ]);
  return (
    <div>
      <PageHeader title="Notifications" lede="In-app notices only. Nothing is emailed from this workspace." />
      <Feedback notice={one(sp.notice)} error={one(sp.error)} />
      {can(actor, "notifications.write") ? (
        <form action={createNotification} className="mb-6 grid max-w-2xl gap-3 rounded-lg border border-line bg-surface p-4">
          <h2 className="font-serif text-2xl">Send a notice</h2>
          <SelectField label="Recipient" name="userId" required>
            <option value="">Choose a person</option>
            {users.map((user) => <option key={user.id} value={user.id}>{user.name} ({user.email})</option>)}
          </SelectField>
          <Field label="Title" name="title" required />
          <TextArea label="Message" name="body" required rows={3} />
          <Field label="Link" name="href" hint="Optional path such as /contracts or /renewals." />
          <button type="submit" className={btnPrimary}>Send</button>
        </form>
      ) : null}
      {notes.length === 0 ? <EmptyState title="No notifications" body="Reviews and assignments create them." /> : (
        <ul className="space-y-3">
          {notes.map((note) => (
            <li key={note.id} className="rounded-lg border border-line bg-surface p-4 text-sm">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="font-semibold">{note.title}</p>
                <span className="text-xs text-muted">{formatDateTime(note.createdAt)} · {note.read ? "read" : "unread"}</span>
              </div>
              <p className="mt-1 text-muted">{note.user.name} · {note.user.email}</p>
              <p className="mt-2">{note.body}</p>
              {can(actor, "notifications.write") ? (
                <form action={deleteNotification} className="mt-3">
                  <input type="hidden" name="id" value={note.id} />
                  <ConfirmSubmit className={btnDanger} label="Delete" message="Delete this notification?" />
                </form>
              ) : null}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
