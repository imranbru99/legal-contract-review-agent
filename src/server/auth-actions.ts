"use server";

import { redirect } from "next/navigation";
import { writeAudit } from "@/lib/audit";
import { hashPassword, verifyPassword } from "@/lib/password";
import { prisma } from "@/lib/prisma";
import { redirectWith } from "@/lib/redirects";
import { clearSessionCookie, setSessionCookie, signSession } from "@/lib/session";
import { getActor } from "@/lib/auth";
import { readText, safeNext, validateEmail, validatePassword } from "@/lib/validators";

export async function login(formData: FormData) {
  const next = safeNext(String(formData.get("next") || ""));
  const emailResult = readText(formData, "email", "Email", { required: true, max: 160 });
  const password = String(formData.get("password") || "");
  if ("error" in emailResult || !password) {
    redirectWith("/login", { error: "Email or password is incorrect.", next });
  }
  const email = "error" in emailResult ? "" : emailResult.value.toLowerCase();
  const user = await prisma.user.findUnique({
    where: { email },
    include: { role: true },
  });
  const valid = user ? await verifyPassword(password, user.passwordHash) : false;
  if (!user || !valid) {
    redirectWith("/login", { error: "Email or password is incorrect.", next });
  }
  const token = await signSession({
    sub: user.id,
    email: user.email,
    role: user.role.name,
    name: user.name,
  });
  await setSessionCookie(token);
  await writeAudit({
    actorId: user.id,
    action: "auth.login",
    entityType: "User",
    entityId: user.id,
  });
  redirect(next);
}

export async function register(formData: FormData) {
  const name = readText(formData, "name", "Name", { required: true, max: 120, min: 2 });
  const emailResult = readText(formData, "email", "Email", { required: true, max: 160 });
  const password = String(formData.get("password") || "");
  const confirm = String(formData.get("confirm") || "");
  if ("error" in name) redirectWith("/register", { error: name.error });
  if ("error" in emailResult) redirectWith("/register", { error: emailResult.error });
  const emailError = validateEmail(emailResult.value.toLowerCase());
  if (emailError) redirectWith("/register", { error: emailError });
  const passwordError = validatePassword(password);
  if (passwordError) redirectWith("/register", { error: passwordError });
  if (password !== confirm) redirectWith("/register", { error: "Passwords do not match." });

  const email = emailResult.value.toLowerCase();
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) redirectWith("/register", { error: "An account with that email already exists." });
  const role = await prisma.role.findUnique({ where: { name: "USER" } });
  if (!role) redirectWith("/register", { error: "The workspace is not ready for new accounts yet." });

  const user = await prisma.user.create({
    data: {
      name: name.value,
      email,
      passwordHash: await hashPassword(password),
      roleId: role.id,
    },
  });
  const token = await signSession({
    sub: user.id,
    email: user.email,
    role: role.name,
    name: user.name,
  });
  await setSessionCookie(token);
  await writeAudit({
    actorId: user.id,
    action: "auth.register",
    entityType: "User",
    entityId: user.id,
  });
  redirect("/dashboard");
}

export async function logout() {
  const actor = await getActor();
  if (actor) {
    await writeAudit({
      actorId: actor.id,
      action: "auth.logout",
      entityType: "User",
      entityId: actor.id,
    });
  }
  await clearSessionCookie();
  redirect("/");
}
