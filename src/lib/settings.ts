import { prisma } from "./prisma";

export async function getSetting(key: string, fallback = "") {
  const row = await prisma.setting.findUnique({ where: { key } });
  return row?.value ?? fallback;
}

export async function getSettings(keys: string[]) {
  const rows = await prisma.setting.findMany({ where: { key: { in: keys } } });
  const map = new Map(rows.map((row) => [row.key, row.value]));
  return map;
}

export async function renewalWindowDays() {
  const raw = await getSetting("renewalWindowDays", "90");
  const value = Number(raw);
  if (!Number.isFinite(value) || value < 1 || value > 3650) return 90;
  return Math.round(value);
}

export function startOfUtcDay(date = new Date()) {
  return new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
}
