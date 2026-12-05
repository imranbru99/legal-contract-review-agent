import { readFile } from "fs/promises";
import path from "path";
import { NextResponse } from "next/server";
import { getActor } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const ALLOWED_MIME = new Set([
  "text/plain",
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "image/png",
  "image/jpeg",
]);

export async function GET(_request: Request, context: { params: Promise<{ id: string }> }) {
  const actor = await getActor();
  if (!actor) return new NextResponse("Sign in required.", { status: 401 });
  if (!actor.permissions.has("media.write")) return new NextResponse("Forbidden.", { status: 403 });

  const { id } = await context.params;
  const asset = await prisma.mediaAsset.findUnique({ where: { id } });
  if (!asset) return new NextResponse("Not found.", { status: 404 });

  const directory = path.resolve(process.cwd(), "storage", "uploads");
  const full = path.resolve(directory, path.basename(asset.storagePath));
  const relative = path.relative(directory, full);
  if (relative.startsWith("..") || path.isAbsolute(relative)) {
    return new NextResponse("Invalid path.", { status: 400 });
  }

  try {
    const bytes = await readFile(full);
    const type = ALLOWED_MIME.has(asset.mimeType) ? asset.mimeType : "application/octet-stream";
    return new NextResponse(new Uint8Array(bytes), {
      headers: {
        "Content-Type": type,
        "Content-Disposition": `attachment; filename="${asset.filename.replace(/"/g, "")}"`,
      },
    });
  } catch {
    return new NextResponse("File missing on disk.", { status: 404 });
  }
}
