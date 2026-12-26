import { Router } from "express";
import { requireAuth, requirePermission } from "../../middleware/auth.js";
import { PERMISSIONS } from "../../rbac.js";
import { buildOverview, buildVisitReport } from "../../services/analytics.js";
import customers from "./customers.js";
import orders from "./orders.js";
import policies from "./policies.js";
import products from "./products.js";
import uploads from "./uploads.js";

const router = Router();
router.use(requireAuth, requirePermission(PERMISSIONS.DASHBOARD_VIEW));

router.get("/stats", async (req, res) => res.json(await buildOverview(req.query.days)));
router.get("/visits", requirePermission(PERMISSIONS.VISITORS_VIEW), async (req, res) =>
  res.json(await buildVisitReport(req.query.days))
);
router.use("/orders", orders);
router.use("/users", customers);
router.use("/products", products);
router.use("/uploads", uploads);
router.use("/policies", policies);

export default router;
