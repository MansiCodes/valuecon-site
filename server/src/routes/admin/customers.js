import { Router } from "express";
import mongoose from "mongoose";
import { requirePermission } from "../../middleware/auth.js";
import { User } from "../../models/User.js";
import { Visit } from "../../models/Visit.js";
import { can, canManageAccount, isStaffRole, PERMISSIONS, ROLE_LIST, roleOf } from "../../rbac.js";
import { customerSummary } from "../../services/customers.js";
import { hashPassword, passwordProblem } from "../../services/password.js";

const router = Router();
router.use(requirePermission(PERMISSIONS.CUSTOMERS_VIEW));

router.get("/", async (_req, res) => {
  const users = await User.find({}).select("+passwordHash").sort({ createdAt: -1 }).limit(5000).lean();
  res.json({ users: users.map(customerSummary) });
});

/** Loads :id into req.target, answering 400/404 itself when it can't. */
async function loadTarget(req, res, next) {
  if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ error: "Invalid user id" });
  req.target = await User.findById(req.params.id).select("+passwordHash");
  if (!req.target) return res.status(404).json({ error: "User not found" });
  next();
}

function requireManageable(req, res, next) {
  if (!canManageAccount(req.user, req.target)) {
    return res.status(403).json({ error: "You can't change this account" });
  }
  next();
}

router.get("/:id", loadTarget, async (req, res) => {
  const user = req.target;
  const [visits, visitCount] = await Promise.all([
    Visit.find({ userId: user._id }, { _id: 0, path: 1, device: 1, browser: 1, referrer: 1, at: 1 })
      .sort({ at: -1 })
      .limit(100)
      .lean(),
    Visit.countDocuments({ userId: user._id }),
  ]);
  const u = user.toObject();
  res.json({
    customer: customerSummary(u),
    addresses: u.addresses || [],
    orders: (u.orders || []).map((o) => ({ ...o, status: o.status || "placed" })),
    cart: u.cart || [],
    wishlist: u.wishlist || [],
    recentViews: u.recentViews || [],
    visits,
    visitCount,
  });
});

router.patch("/:id", loadTarget, requireManageable, async (req, res) => {
  const { role, blocked } = req.body || {};
  if (role !== undefined) {
    if (!can(req.user, PERMISSIONS.STAFF_MANAGE)) return res.status(403).json({ error: "You can't change roles" });
    if (!ROLE_LIST.includes(role)) return res.status(400).json({ error: "Unknown role" });
    req.target.role = role;
  }
  if (blocked !== undefined) {
    if (!can(req.user, PERMISSIONS.CUSTOMERS_MANAGE)) return res.status(403).json({ error: "You can't block accounts" });
    req.target.blocked = Boolean(blocked);
  }
  await req.target.save();
  res.json({ customer: customerSummary(req.target.toObject()) });
});

router.put(
  "/:id/password",
  requirePermission(PERMISSIONS.STAFF_MANAGE),
  loadTarget,
  requireManageable,
  async (req, res) => {
    if (!isStaffRole(roleOf(req.target))) {
      return res.status(400).json({ error: "Give this account a staff role before setting a password" });
    }
    if (!req.target.email) return res.status(400).json({ error: "Staff accounts need an email address to sign in" });
    const problem = passwordProblem(req.body.password);
    if (problem) return res.status(400).json({ error: problem });
    req.target.passwordHash = await hashPassword(req.body.password);
    await req.target.save();
    res.json({ ok: true });
  }
);

router.delete("/:id", requirePermission(PERMISSIONS.CUSTOMERS_MANAGE), loadTarget, requireManageable, async (req, res) => {
  await Visit.updateMany({ userId: req.target._id }, { $set: { userId: null } });
  await req.target.deleteOne();
  res.json({ ok: true });
});

export default router;
