import type { Actor } from "./auth";

export function can(actor: Actor, key: string) {
  return actor.permissions.has(key);
}

export function canReadContract(actor: Actor, ownerId: string) {
  if (can(actor, "contracts.read_all")) return true;
  return can(actor, "contracts.read_own") && actor.id === ownerId;
}

export function canWriteContract(actor: Actor, ownerId: string) {
  if (can(actor, "contracts.write_all")) return true;
  return can(actor, "contracts.write_own") && actor.id === ownerId;
}

export function canReadFlags(actor: Actor, ownerId: string) {
  if (can(actor, "flags.read_all")) return true;
  return can(actor, "flags.read_own") && actor.id === ownerId;
}

export function canResolveFlag(actor: Actor, ownerId: string) {
  if (can(actor, "flags.resolve_all")) return true;
  return can(actor, "flags.resolve_own") && actor.id === ownerId;
}

export function ownedContractWhere(actor: Actor) {
  if (can(actor, "contracts.read_all")) return {};
  return { ownerId: actor.id };
}

export function canEditAccount(actor: Actor, target: { id: string; roleName: string }) {
  if (actor.id === target.id) return true;
  if (!can(actor, "users.write")) return false;
  if (can(actor, "roles.write")) return true;
  return target.roleName === "USER";
}
