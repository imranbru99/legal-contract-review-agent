import type { Metadata } from "next";
import Link from "next/link";
import { markNotificationRead } from "@/server/content-actions";
import { EmptyState, Feedback, PageHeader, btnSecondary } from "@/components/ui";
import { requireActor } from "@/lib/auth";
import { formatDateTime } from "@/lib/format";
import { prisma } from "@/lib/prisma";
import { one } from "@/lib/validators";

export const metadata: Metadata = { title: "Notifications", description: "Assignments and review results for your account." };

export default async function NotificationsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const actor = await requireActor();
  const sp = await searchParams;
  const notes = await prisma.notification.findMany({
    where: { userId: actor.id },
    orderBy: { createdAt: "desc" },
  });
  const unread = notes.some((note) => !note.read);
  return (
    <div>
      <PageHeader
        kicker="Inbox"
        title="Notifications"
        lede="Assignments and finished reviews show up here. Mail is not sent from this workspace."
        actions={
          unread ? (
            <form action={markNotificationRead}>
              <input type="hidden" name="all" value="1" />
              <button type="submit" className={btnSecondary}>Mark all read</button>
            </form>
          ) : null
        }
      />
      <Feedback notice={one(sp.notice)} />
      {notes.length === 0 ? (
        <EmptyState title="No notifications" body="A review or an assignment will land here." />
      ) : (
        <ul className="space-y-3">
          {notes.map((note) => (
            <li key={note.id} className="rounded-lg border border-line bg-surface p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-semibold">{note.title}</h2>
                <span className="text-xs text-muted">{formatDateTime(note.createdAt)}{note.read ? " · read" : " · unread"}</span>
              </div>
              <p className="mt-2 text-sm">{note.body}</p>
              <div className="mt-3 flex gap-3 text-sm">
                {note.href ? <Link href={note.href} className="font-semibold text-pine">Open</Link> : null}
                {!note.read ? (
                  <form action={markNotificationRead}>
                    <input type="hidden" name="id" value={note.id} />
                    <button type="submit" className="font-semibold text-pine">Mark read</button>
                  </form>
                ) : null}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
