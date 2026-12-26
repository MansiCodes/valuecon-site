import type { ApiUser } from "../api/client";

/** Phone sign-ins store a real number; email sign-ins may have put the email in `phone`. */
export function hasRealPhone(user: ApiUser | null): boolean {
  if (!user?.phone || user.phone.includes("@")) return false;
  return user.phone.replace(/\D/g, "").length >= 10;
}
