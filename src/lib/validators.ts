export function readText(
  formData: FormData,
  key: string,
  label: string,
  options: { required?: boolean; max: number; min?: number },
) {
  const value = String(formData.get(key) ?? "").trim();
  const required = options.required !== false;
  if (!value && required) return { error: `${label} is required.` as const };
  if (value && options.min && value.length < options.min) {
    return { error: `${label} must be at least ${options.min} characters.` as const };
  }
  if (value.length > options.max) {
    return { error: `${label} must be ${options.max} characters or fewer.` as const };
  }
  return { value };
}

export function readEnum<T extends string>(
  formData: FormData,
  key: string,
  label: string,
  allowed: readonly T[],
) {
  const value = String(formData.get(key) ?? "").trim();
  if (!allowed.includes(value as T)) return { error: `${label} is not valid.` as const };
  return { value: value as T };
}

export function readDate(formData: FormData, key: string, label: string, required = false) {
  const value = String(formData.get(key) ?? "").trim();
  if (!value) {
    if (required) return { error: `${label} is required.` as const };
    return { value: null };
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return { error: `${label} must be a date.` as const };
  const date = new Date(`${value}T12:00:00.000Z`);
  if (Number.isNaN(date.getTime())) return { error: `${label} must be a date.` as const };
  return { value: date };
}

export function readInt(formData: FormData, key: string, label: string, min: number, max: number) {
  const raw = String(formData.get(key) ?? "").trim();
  if (!raw) return { error: `${label} is required.` as const };
  const value = Number(raw);
  if (!Number.isInteger(value) || value < min || value > max) {
    return { error: `${label} must be a whole number from ${min} to ${max}.` as const };
  }
  return { value };
}

export function validateEmail(email: string) {
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 160) {
    return "Enter a valid email address.";
  }
  return null;
}

export function validatePassword(password: string) {
  if (password.length < 8 || password.length > 72) return "Password must be 8 to 72 characters.";
  if (!/[A-Za-z]/.test(password) || !/[0-9]/.test(password)) {
    return "Password must include a letter and a number.";
  }
  return null;
}

export function safeNext(value: string | null | undefined, fallback = "/dashboard") {
  if (!value) return fallback;
  if (!value.startsWith("/") || value.startsWith("//") || value.includes("://") || value.includes("\\")) {
    return fallback;
  }
  if (value.startsWith("/login") || value.startsWith("/register")) return fallback;
  return value;
}

export function one(value: string | string[] | undefined) {
  if (Array.isArray(value)) return value[0];
  return value;
}

export function isUniqueConstraint(error: unknown) {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    (error as { code: string }).code === "P2002"
  );
}
