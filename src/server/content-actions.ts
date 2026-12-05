"use server";

import { mkdir, unlink, writeFile } from "fs/promises";
import path from "path";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { can } from "@/lib/access";
import { requireActor, requirePermission } from "@/lib/auth";
import { writeAudit } from "@/lib/audit";
import { THEMES } from "@/lib/constants";
import { hashPassword, verifyPassword } from "@/lib/password";
import { prisma } from "@/lib/prisma";
import { redirectWith } from "@/lib/redirects";
import { slugify } from "@/lib/format";
import { isUniqueConstraint, readEnum, readInt, readText, validateEmail, validatePassword } from "@/lib/validators";

const ALLOWED_MIME = new Set([
  "text/plain",
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "image/png",
  "image/jpeg",
]);

export async function sendContact(formData: FormData) {
  const name = readText(formData, "name", "Name", { required: true, max: 120, min: 2 });
  const emailResult = readText(formData, "email", "Email", { required: true, max: 160 });
  const company = readText(formData, "company", "Company", { required: false, max: 160 });
  const subject = readText(formData, "subject", "Subject", { required: true, max: 160, min: 3 });
  const message = readText(formData, "message", "Message", { required: true, max: 5000, min: 10 });
  if ("error" in name) redirectWith("/contact", { error: name.error });
  if ("error" in emailResult) redirectWith("/contact", { error: emailResult.error });
  if ("error" in company) redirectWith("/contact", { error: company.error });
  if ("error" in subject) redirectWith("/contact", { error: subject.error });
  if ("error" in message) redirectWith("/contact", { error: message.error });
  const emailError = validateEmail(emailResult.value);
  if (emailError) redirectWith("/contact", { error: emailError });
  await prisma.contactMessage.create({
    data: {
      name: name.value,
      email: emailResult.value.toLowerCase(),
      company: company.value,
      subject: subject.value,
      message: message.value,
    },
  });
  redirectWith("/contact", { notice: "Message received. The desk will reply by email." });
}

export async function deleteContactMessage(formData: FormData) {
  const actor = await requirePermission("messages.read");
  const id = String(formData.get("id") || "");
  await prisma.contactMessage.delete({ where: { id } });
  await writeAudit({ actorId: actor.id, action: "message.delete", entityType: "ContactMessage", entityId: id });
  redirectWith("/admin/messages", { notice: "Message deleted." });
}

export async function saveProfile(formData: FormData) {
  const actor = await requireActor();
  const name = readText(formData, "name", "Name", { required: true, max: 120, min: 2 });
  const title = readText(formData, "title", "Title", { required: false, max: 120 });
  const department = readText(formData, "department", "Department", { required: false, max: 120 });
  const phone = readText(formData, "phone", "Phone", { required: false, max: 40 });
  const theme = readEnum(formData, "theme", "Theme", THEMES);
  if ("error" in name) redirectWith("/profile", { error: name.error });
  if ("error" in title) redirectWith("/profile", { error: title.error });
  if ("error" in department) redirectWith("/profile", { error: department.error });
  if ("error" in phone) redirectWith("/profile", { error: phone.error });
  if ("error" in theme) redirectWith("/profile", { error: theme.error });
  await prisma.user.update({
    where: { id: actor.id },
    data: {
      name: name.value,
      title: title.value,
      department: department.value,
      phone: phone.value,
      theme: theme.value,
    },
  });
  const jar = await cookies();
  if (theme.value === "system") jar.delete("theme");
  else jar.set("theme", theme.value, { path: "/", maxAge: 60 * 60 * 24 * 365, sameSite: "lax" });
  await writeAudit({ actorId: actor.id, action: "profile.update", entityType: "User", entityId: actor.id });
  redirectWith("/profile", { notice: "Profile saved." });
}

export async function changePassword(formData: FormData) {
  const actor = await requireActor();
  const current = String(formData.get("current") || "");
  const next = String(formData.get("next") || "");
  const confirm = String(formData.get("confirm") || "");
  const user = await prisma.user.findUnique({ where: { id: actor.id } });
  if (!user || !(await verifyPassword(current, user.passwordHash))) {
    redirectWith("/profile", { error: "Current password is incorrect." });
  }
  const passwordError = validatePassword(next);
  if (passwordError) redirectWith("/profile", { error: passwordError });
  if (next !== confirm) redirectWith("/profile", { error: "New passwords do not match." });
  await prisma.user.update({ where: { id: actor.id }, data: { passwordHash: await hashPassword(next) } });
  await writeAudit({ actorId: actor.id, action: "profile.password", entityType: "User", entityId: actor.id });
  redirectWith("/profile", { notice: "Password updated." });
}

export async function markNotificationRead(formData: FormData) {
  const actor = await requireActor();
  if (!can(actor, "notifications.read_own") && !can(actor, "notifications.read_all")) redirect("/403");
  const id = String(formData.get("id") || "");
  const all = String(formData.get("all") || "") === "1";
  if (all) {
    await prisma.notification.updateMany({ where: { userId: actor.id, read: false }, data: { read: true } });
    redirectWith("/notifications", { notice: "All notifications marked read." });
  }
  const note = await prisma.notification.findUnique({ where: { id } });
  if (!note || (note.userId !== actor.id && !can(actor, "notifications.read_all"))) redirect("/403");
  await prisma.notification.update({ where: { id }, data: { read: true } });
  redirectWith(note.userId === actor.id ? "/notifications" : "/admin/notifications", { notice: "Notification marked read." });
}

export async function createNotification(formData: FormData) {
  const actor = await requirePermission("notifications.write");
  const userId = String(formData.get("userId") || "");
  const title = readText(formData, "title", "Title", { required: true, max: 160, min: 3 });
  const body = readText(formData, "body", "Message", { required: true, max: 2000, min: 3 });
  const href = readText(formData, "href", "Link", { required: false, max: 200 });
  if ("error" in title) redirectWith("/admin/notifications", { error: title.error });
  if ("error" in body) redirectWith("/admin/notifications", { error: body.error });
  if ("error" in href) redirectWith("/admin/notifications", { error: href.error });
  if (href.value && (!href.value.startsWith("/") || href.value.startsWith("//"))) {
    redirectWith("/admin/notifications", { error: "Link must be a path inside this workspace." });
  }
  const user = await prisma.user.findUnique({ where: { id: userId }, select: { id: true } });
  if (!user) redirectWith("/admin/notifications", { error: "Choose a recipient." });
  await prisma.notification.create({
    data: { userId, title: title.value, body: body.value, href: href.value },
  });
  await writeAudit({
    actorId: actor.id,
    action: "notification.create",
    entityType: "Notification",
    entityId: userId,
    metadata: { title: title.value },
  });
  redirectWith("/admin/notifications", { notice: "Notification sent." });
}

export async function deleteNotification(formData: FormData) {
  const actor = await requirePermission("notifications.write");
  const id = String(formData.get("id") || "");
  await prisma.notification.delete({ where: { id } });
  await writeAudit({ actorId: actor.id, action: "notification.delete", entityType: "Notification", entityId: id });
  redirectWith("/admin/notifications", { notice: "Notification deleted." });
}

export async function saveBlogPost(formData: FormData) {
  const actor = await requirePermission("blog.write");
  const id = String(formData.get("id") || "");
  const back = id ? `/admin/blog/${id}/edit` : "/admin/blog/new";
  const title = readText(formData, "title", "Title", { required: true, max: 180, min: 4 });
  const slugInput = readText(formData, "slug", "Slug", { required: true, max: 80, min: 3 });
  const excerpt = readText(formData, "excerpt", "Excerpt", { required: true, max: 300, min: 10 });
  const content = readText(formData, "content", "Content", { required: true, max: 50000, min: 40 });
  if ("error" in title) redirectWith(back, { error: title.error });
  if ("error" in slugInput) redirectWith(back, { error: slugInput.error });
  if ("error" in excerpt) redirectWith(back, { error: excerpt.error });
  if ("error" in content) redirectWith(back, { error: content.error });
  const slug = slugify(slugInput.value);
  if (!slug) redirectWith(back, { error: "Slug must contain letters or numbers." });
  const published = formData.get("published") === "on";
  const existing = id ? await prisma.blogPost.findUnique({ where: { id } }) : null;
  if (id && !existing) redirectWith("/admin/blog", { error: "That post is no longer on file." });
  try {
    await prisma.blogPost.upsert({
      where: { id: existing?.id || "missing" },
      update: {
        title: title.value,
        slug,
        excerpt: excerpt.value,
        content: content.value,
        published,
        publishedAt: published ? existing?.publishedAt || new Date() : null,
      },
      create: {
        title: title.value,
        slug,
        excerpt: excerpt.value,
        content: content.value,
        published,
        publishedAt: published ? new Date() : null,
        authorId: actor.id,
      },
    });
  } catch (error) {
    if (isUniqueConstraint(error)) redirectWith(back, { error: "That slug is already in use." });
    throw error;
  }
  await writeAudit({
    actorId: actor.id,
    action: existing ? "blog.update" : "blog.create",
    entityType: "BlogPost",
    entityId: existing?.id || slug,
  });
  redirectWith("/admin/blog", { notice: "Journal post saved." });
}

export async function deleteBlogPost(formData: FormData) {
  const actor = await requirePermission("blog.write");
  const id = String(formData.get("id") || "");
  await prisma.blogPost.delete({ where: { id } });
  await writeAudit({ actorId: actor.id, action: "blog.delete", entityType: "BlogPost", entityId: id });
  redirectWith("/admin/blog", { notice: "Journal post deleted." });
}

export async function saveTestimonial(formData: FormData) {
  const actor = await requirePermission("testimonials.write");
  const id = String(formData.get("id") || "");
  const back = id ? `/admin/testimonials/${id}/edit` : "/admin/testimonials/new";
  const quote = readText(formData, "quote", "Quote", { required: true, max: 600, min: 10 });
  const author = readText(formData, "author", "Author", { required: true, max: 120, min: 2 });
  const role = readText(formData, "role", "Role", { required: true, max: 120, min: 2 });
  const company = readText(formData, "company", "Company", { required: true, max: 120, min: 2 });
  const sortOrder = readInt(formData, "sortOrder", "Sort order", 0, 100);
  if ("error" in quote) redirectWith(back, { error: quote.error });
  if ("error" in author) redirectWith(back, { error: author.error });
  if ("error" in role) redirectWith(back, { error: role.error });
  if ("error" in company) redirectWith(back, { error: company.error });
  if ("error" in sortOrder) redirectWith(back, { error: sortOrder.error });
  const data = {
    quote: quote.value,
    author: author.value,
    role: role.value,
    company: company.value,
    sortOrder: sortOrder.value,
    published: formData.get("published") === "on",
  };
  if (id) await prisma.testimonial.update({ where: { id }, data });
  else await prisma.testimonial.create({ data });
  await writeAudit({ actorId: actor.id, action: id ? "testimonial.update" : "testimonial.create", entityType: "Testimonial", entityId: id || author.value });
  redirectWith("/admin/testimonials", { notice: "Testimonial saved." });
}

export async function deleteTestimonial(formData: FormData) {
  const actor = await requirePermission("testimonials.write");
  const id = String(formData.get("id") || "");
  await prisma.testimonial.delete({ where: { id } });
  await writeAudit({ actorId: actor.id, action: "testimonial.delete", entityType: "Testimonial", entityId: id });
  redirectWith("/admin/testimonials", { notice: "Testimonial deleted." });
}

export async function savePricingPlan(formData: FormData) {
  const actor = await requirePermission("pricing.write");
  const id = String(formData.get("id") || "");
  const back = id ? `/admin/pricing/${id}/edit` : "/admin/pricing/new";
  const name = readText(formData, "name", "Name", { required: true, max: 80, min: 2 });
  const description = readText(formData, "description", "Description", { required: true, max: 400, min: 10 });
  const features = readText(formData, "features", "Features", { required: true, max: 2000, min: 3 });
  const priceCents = readInt(formData, "priceCents", "Price in cents", 0, 100000000);
  const sortOrder = readInt(formData, "sortOrder", "Sort order", 0, 100);
  const interval = readEnum(formData, "interval", "Interval", ["month", "year", "custom"] as const);
  if ("error" in name) redirectWith(back, { error: name.error });
  if ("error" in description) redirectWith(back, { error: description.error });
  if ("error" in features) redirectWith(back, { error: features.error });
  if ("error" in priceCents) redirectWith(back, { error: priceCents.error });
  if ("error" in sortOrder) redirectWith(back, { error: sortOrder.error });
  if ("error" in interval) redirectWith(back, { error: interval.error });
  const data = {
    name: name.value,
    description: description.value,
    features: JSON.stringify(
      features.value
        .split("\n")
        .map((line) => line.trim())
        .filter(Boolean),
    ),
    priceCents: priceCents.value,
    sortOrder: sortOrder.value,
    interval: interval.value,
    highlighted: formData.get("highlighted") === "on",
  };
  if (id) await prisma.pricingPlan.update({ where: { id }, data });
  else await prisma.pricingPlan.create({ data });
  await writeAudit({ actorId: actor.id, action: id ? "pricing.update" : "pricing.create", entityType: "PricingPlan", entityId: id || name.value });
  redirectWith("/admin/pricing", { notice: "Pricing plan saved." });
}

export async function deletePricingPlan(formData: FormData) {
  const actor = await requirePermission("pricing.write");
  const id = String(formData.get("id") || "");
  await prisma.pricingPlan.delete({ where: { id } });
  await writeAudit({ actorId: actor.id, action: "pricing.delete", entityType: "PricingPlan", entityId: id });
  redirectWith("/admin/pricing", { notice: "Pricing plan deleted." });
}

export async function uploadMedia(formData: FormData) {
  const actor = await requirePermission("media.write");
  const file = formData.get("file");
  if (!(file instanceof File) || file.size === 0) {
    redirectWith("/admin/media", { error: "Choose a file to upload." });
  }
  if (file.size > 5 * 1024 * 1024) redirectWith("/admin/media", { error: "Files must be 5 MB or smaller." });
  if (!ALLOWED_MIME.has(file.type)) {
    redirectWith("/admin/media", { error: "Upload a PDF, Word document, text file, PNG, or JPEG." });
  }
  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_").slice(0, 80) || "upload";
  const id = crypto.randomUUID();
  const filename = `${id}-${safeName}`;
  const directory = path.join(process.cwd(), "storage", "uploads");
  await mkdir(directory, { recursive: true });
  const bytes = Buffer.from(await file.arrayBuffer());
  await writeFile(path.join(directory, filename), bytes);
  const asset = await prisma.mediaAsset.create({
    data: {
      filename: file.name.slice(0, 180),
      mimeType: file.type,
      sizeBytes: file.size,
      storagePath: filename,
      uploadedById: actor.id,
    },
  });
  await writeAudit({
    actorId: actor.id,
    action: "media.upload",
    entityType: "MediaAsset",
    entityId: asset.id,
    metadata: { filename: asset.filename, sizeBytes: asset.sizeBytes },
  });
  redirectWith("/admin/media", { notice: "File stored." });
}

export async function deleteMedia(formData: FormData) {
  const actor = await requirePermission("media.write");
  const id = String(formData.get("id") || "");
  const asset = await prisma.mediaAsset.findUnique({ where: { id } });
  if (!asset) redirectWith("/admin/media", { error: "That file is no longer on file." });
  const directory = path.resolve(process.cwd(), "storage", "uploads");
  const full = path.resolve(directory, path.basename(asset.storagePath));
  if (full.startsWith(directory)) {
    await unlink(full).catch(() => undefined);
  }
  await prisma.mediaAsset.delete({ where: { id } });
  await writeAudit({ actorId: actor.id, action: "media.delete", entityType: "MediaAsset", entityId: id });
  redirectWith("/admin/media", { notice: "File deleted." });
}
