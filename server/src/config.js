import path from "node:path";
import { fileURLToPath } from "node:url";

const serverRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

export const uploadsDir = process.env.UPLOADS_DIR || path.join(serverRoot, "uploads");
export const TIMEZONE = "Asia/Kolkata";
