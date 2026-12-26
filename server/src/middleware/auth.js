import jwt from "jsonwebtoken";
import { User } from "../models/User.js";
import { can } from "../rbac.js";

const secret = () => process.env.JWT_SECRET || "dev-secret";

export function signToken(user) {
  return jwt.sign({ sub: user._id.toString() }, secret(), { expiresIn: "30d" });
}

function bearer(req) {
  const header = req.headers.authorization || "";
  return header.startsWith("Bearer ") ? header.slice(7) : null;
}

export async function requireAuth(req, res, next) {
  try {
    const token = bearer(req);
    if (!token) return res.status(401).json({ error: "Sign in required" });
    const user = await User.findById(jwt.verify(token, secret()).sub);
    if (!user) return res.status(401).json({ error: "User not found" });
    if (user.blocked) return res.status(403).json({ error: "This account has been blocked. Contact support." });
    req.user = user;
    next();
  } catch {
    return res.status(401).json({ error: "Invalid or expired session" });
  }
}

export async function optionalAuth(req, _res, next) {
  try {
    const token = bearer(req);
    if (token) req.user = await User.findById(jwt.verify(token, secret()).sub);
  } catch {
    /* ignore */
  }
  next();
}

/** Allow the request only if the signed-in user holds every listed permission. Use after requireAuth. */
export function requirePermission(...permissions) {
  return (req, res, next) => {
    if (!req.user || !permissions.every((p) => can(req.user, p))) {
      return res.status(403).json({ error: "You don't have permission to do this" });
    }
    next();
  };
}
