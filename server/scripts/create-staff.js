/**
 * Create or update a superadmin account for the admin console.
 *
 *   npm run create-staff -- <email> <password> [name]
 *
 * Stop the API first when it uses the embedded database (server/.data).
 */
import "dotenv/config";
import { connectDb, disconnectDb } from "../src/db.js";
import { User } from "../src/models/User.js";
import { ROLES } from "../src/rbac.js";
import { hashPassword, passwordProblem } from "../src/services/password.js";

const [emailArg, password, ...nameParts] = process.argv.slice(2);
const email = String(emailArg || "").trim().toLowerCase();

function fail(msg) {
  console.error(`error: ${msg}`);
  console.error("usage: npm run create-staff -- <email> <password> [name]");
  process.exit(1);
}

if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) fail("enter a valid email");
if (passwordProblem(password)) fail(passwordProblem(password));

await connectDb(process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/valuecon");
try {
  const update = { role: ROLES.SUPERADMIN, passwordHash: await hashPassword(password), blocked: false };
  if (nameParts.length) update.name = nameParts.join(" ");
  const user = await User.findOneAndUpdate({ email }, { $set: update }, { upsert: true, new: true });
  console.log(`[staff] ${user.email} is now a superadmin. Sign in at /admin with this email and password.`);
} finally {
  await disconnectDb();
}
