import { deleteMedia, uploadMedia } from "@/server/content-actions";
import { ConfirmSubmit } from "@/components/confirm-submit";
import { EmptyState, Feedback, PageHeader, btnDanger, btnPrimary } from "@/components/ui";
import { requirePermission } from "@/lib/auth";
import { formatDateTime } from "@/lib/format";
import { prisma } from "@/lib/prisma";
import { one } from "@/lib/validators";

export default async function MediaPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requirePermission("media.write");
  const sp = await searchParams;
  const assets = await prisma.mediaAsset.findMany({
    orderBy: { createdAt: "desc" },
    include: { uploadedBy: { select: { name: true } } },
  });
  return (
    <div>
      <PageHeader title="Media" lede="Store a PDF, Word file, text file, PNG, or JPEG up to 5 MB. Downloads require an operations login." />
      <Feedback notice={one(sp.notice)} error={one(sp.error)} />
      <form action={uploadMedia} className="mb-6 flex flex-wrap items-end gap-3 rounded-lg border border-line bg-surface p-4">
        <label className="text-sm font-semibold" htmlFor="file">
          File
          <input id="file" name="file" type="file" required className="mt-1 block text-sm" />
        </label>
        <button type="submit" className={btnPrimary}>Upload</button>
      </form>
      {assets.length === 0 ? <EmptyState title="No files" body="Upload a contract exhibit or a playbook PDF." /> : (
        <ul className="space-y-3">
          {assets.map((asset) => (
            <li key={asset.id} className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-line bg-surface p-4 text-sm">
              <div>
                <a className="font-semibold text-pine" href={`/api/media/${asset.id}`}>{asset.filename}</a>
                <p className="text-xs text-muted">
                  {asset.mimeType} · {Math.ceil(asset.sizeBytes / 1024)} KB · {asset.uploadedBy?.name || "Unknown"} · {formatDateTime(asset.createdAt)}
                </p>
              </div>
              <form action={deleteMedia}>
                <input type="hidden" name="id" value={asset.id} />
                <ConfirmSubmit className={btnDanger} label="Delete" message="Delete this file?" />
              </form>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
