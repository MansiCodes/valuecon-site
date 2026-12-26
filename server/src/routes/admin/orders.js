import { Router } from "express";
import { requirePermission } from "../../middleware/auth.js";
import { User } from "../../models/User.js";
import { PERMISSIONS } from "../../rbac.js";
import { customerRef, flattenOrders, ORDER_STATUSES } from "../../services/customers.js";
import { applyOrderUpdate } from "../../services/tracking.js";

const router = Router();

router.get("/", requirePermission(PERMISSIONS.ORDERS_VIEW), async (_req, res) => {
  const users = await User.find({ "orders.0": { $exists: true } }, { name: 1, email: 1, phone: 1, orders: 1 }).lean();
  res.json({ orders: flattenOrders(users).slice(0, 2000), statuses: ORDER_STATUSES });
});

/** Update status, add a note for the customer and/or set courier tracking details. */
router.patch("/:orderId", requirePermission(PERMISSIONS.ORDERS_UPDATE), async (req, res) => {
  const { status, note, tracking } = req.body || {};
  if (status !== undefined && !ORDER_STATUSES.includes(status)) return res.status(400).json({ error: "Invalid order status" });

  const user = await User.findOne({ "orders.orderId": req.params.orderId });
  const order = user?.orders.find((o) => o.orderId === req.params.orderId);
  if (!order) return res.status(404).json({ error: "Order not found" });

  const result = applyOrderUpdate(order, { status, note, tracking });
  if (result.error) return res.status(400).json({ error: result.error });
  await user.save();
  res.json({ ok: true, status: order.status, order: { ...order.toObject(), customer: customerRef(user) } });
});

export default router;
