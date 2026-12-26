import crypto from "node:crypto";
import { promisify } from "node:util";

const scrypt = promisify(crypto.scrypt);
const KEY_LEN = 64;

export const MIN_PASSWORD_LENGTH = 8;

export function passwordProblem(password) {
  const p = String(password || "");
  if (p.length < MIN_PASSWORD_LENGTH) return `Password must be at least ${MIN_PASSWORD_LENGTH} characters`;
  if (!/[a-z]/i.test(p) || !/\d/.test(p)) return "Password must contain letters and numbers";
  return null;
}

/** Returns "scrypt$<salt>$<hash>" (hex). */
export async function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = await scrypt(String(password), salt, KEY_LEN);
  return `scrypt$${salt}$${hash.toString("hex")}`;
}

export async function verifyPassword(password, stored) {
  const [scheme, salt, hex] = String(stored || "").split("$");
  if (scheme !== "scrypt" || !salt || !hex) return false;
  const expected = Buffer.from(hex, "hex");
  const actual = await scrypt(String(password || ""), salt, expected.length);
  return crypto.timingSafeEqual(actual, expected);
}
