import assert from "node:assert/strict";
import { afterEach, describe, it } from "node:test";
import {
  can,
  canManageAccount,
  isStaffRole,
  PERMISSIONS as P,
  permissionsOf,
  ROLE_LIST,
  ROLE_PERMISSIONS,
  roleOf,
  ROLES,
} from "../src/rbac.js";
import { period } from "../src/services/analytics.js";
import { flattenOrders, isRevenueOrder } from "../src/services/customers.js";
import { createLoginThrottle } from "../src/services/loginThrottle.js";
import { hashPassword, passwordProblem, verifyPassword } from "../src/services/password.js";
import { sanitizeProduct } from "../src/services/products.js";
import { cleanList, parseUserAgent, slugify } from "../src/services/text.js";
import { sanitizePolicy } from "../src/services/policies.js";
import { applyOrderUpdate, sanitizeTracking } from "../src/services/tracking.js";

describe("rbac", () => {
  afterEach(() => {
    delete process.env.SUPERADMIN_EMAILS;
    delete process.env.SUPERADMIN_PHONES;
  });

  it("customers have no admin permissions", () => {
    assert.deepEqual(permissionsOf({ role: "user" }), []);
    assert.equal(can({ role: "user" }, P.DASHBOARD_VIEW), false);
  });

  it("only two roles exist and superadmin has every permission", () => {
    assert.deepEqual(ROLE_LIST, ["user", "superadmin"]);
    assert.deepEqual([...ROLE_PERMISSIONS.superadmin].sort(), Object.values(P).sort());
    for (const p of Object.values(P)) assert.ok(can({ role: "superadmin" }, p), p);
  });

  it("unknown or retired stored roles fall back to user", () => {
    assert.equal(roleOf({ role: "hacker" }), ROLES.USER);
    assert.equal(roleOf({ role: "manager" }), ROLES.USER);
    assert.equal(roleOf({ role: "support" }), ROLES.USER);
    assert.equal(roleOf(null), ROLES.USER);
  });

  it("env lists promote accounts to superadmin", () => {
    process.env.SUPERADMIN_EMAILS = "Boss@Example.com, other@x.com";
    process.env.SUPERADMIN_PHONES = "9876543210";
    assert.equal(roleOf({ role: "user", email: "boss@example.com" }), ROLES.SUPERADMIN);
    assert.equal(roleOf({ role: "user", phone: "919876543210" }), ROLES.SUPERADMIN);
    assert.equal(roleOf({ role: "user", email: "nobody@example.com" }), ROLES.USER);
  });

  it("isStaffRole", () => {
    assert.deepEqual(ROLE_LIST.filter(isStaffRole), ["superadmin"]);
  });

  it("canManageAccount: superadmins manage others, never themselves; customers manage nobody", () => {
    const boss = { _id: "1", role: "superadmin" };
    const boss2 = { _id: "2", role: "superadmin" };
    const cust = { _id: "4", role: "user" };
    assert.equal(canManageAccount(boss, boss), false);
    assert.equal(canManageAccount(boss, boss2), true);
    assert.equal(canManageAccount(boss, cust), true);
    assert.equal(canManageAccount(cust, boss), false);
  });
});

describe("password", () => {
  it("hashes and verifies", async () => {
    const hash = await hashPassword("Secret123");
    assert.match(hash, /^scrypt\$[0-9a-f]{32}\$[0-9a-f]{128}$/);
    assert.equal(await verifyPassword("Secret123", hash), true);
    assert.equal(await verifyPassword("secret123", hash), false);
  });

  it("uses a fresh salt each time", async () => {
    assert.notEqual(await hashPassword("Secret123"), await hashPassword("Secret123"));
  });

  it("rejects malformed stored hashes", async () => {
    assert.equal(await verifyPassword("x", ""), false);
    assert.equal(await verifyPassword("x", "md5$abc$def"), false);
  });

  it("enforces a minimum strength", () => {
    assert.ok(passwordProblem("short1"));
    assert.ok(passwordProblem("onlyletters"));
    assert.ok(passwordProblem("12345678"));
    assert.equal(passwordProblem("letters123"), null);
  });
});

describe("login throttle", () => {
  it("locks after max failures and unlocks after the window", () => {
    let t = 0;
    const th = createLoginThrottle({ maxFailures: 3, windowMs: 1000, now: () => t });
    th.fail("k");
    th.fail("k");
    assert.equal(th.retryAfter("k"), 0);
    th.fail("k");
    assert.equal(th.retryAfter("k"), 1000);
    t = 400;
    assert.equal(th.retryAfter("k"), 600);
    t = 1001;
    assert.equal(th.retryAfter("k"), 0);
  });

  it("reset clears failures; keys are independent", () => {
    const th = createLoginThrottle({ maxFailures: 1 });
    th.fail("a");
    assert.ok(th.retryAfter("a") > 0);
    assert.equal(th.retryAfter("b"), 0);
    th.reset("a");
    assert.equal(th.retryAfter("a"), 0);
  });
});

describe("text helpers", () => {
  it("slugify", () => {
    assert.equal(slugify("  NF5109 Panel — (Red)! "), "nf5109-panel-red");
    assert.equal(slugify(""), "");
    assert.equal(slugify("a".repeat(200)).length, 90);
  });

  it("cleanList accepts arrays or newline text", () => {
    assert.deepEqual(cleanList("a\n\n b \n", 5), ["a", "b"]);
    assert.deepEqual(cleanList([" x ", "", "y", "z"], 2), ["x", "y"]);
  });

  it("parseUserAgent", () => {
    assert.deepEqual(
      parseUserAgent("Mozilla/5.0 (iPhone; CPU iPhone OS 17_0) AppleWebKit Version/17.0 Mobile Safari/604.1"),
      { device: "mobile", browser: "Safari" }
    );
    assert.deepEqual(parseUserAgent("Mozilla/5.0 (Windows NT 10.0) Chrome/130 Safari/537 Edg/130"), {
      device: "desktop",
      browser: "Edge",
    });
    assert.deepEqual(parseUserAgent(""), { device: "desktop", browser: "Other" });
  });
});

describe("sanitizeProduct", () => {
  it("requires a title", () => {
    assert.ok(sanitizeProduct("x", {}).error);
  });

  it("normalises fields", () => {
    const { doc } = sanitizeProduct("My Panel", {
      title: " My Panel ",
      price: "1299.6",
      stock: "-4",
      features: "a\nb",
      gallery: ["/1.png", " "],
      active: false,
    });
    assert.equal(doc.id, "my-panel");
    assert.equal(doc.slug, "my-panel");
    assert.equal(doc.title, "My Panel");
    assert.equal(doc.price, 1300);
    assert.equal(doc.stock, 0);
    assert.deepEqual(doc.features, ["a", "b"]);
    assert.deepEqual(doc.gallery, ["/1.png"]);
    assert.equal(doc.active, false);
    assert.equal(doc.deleted, false);
  });

  it("empty stock means not tracked", () => {
    assert.equal(sanitizeProduct("p", { title: "P", stock: "" }).doc.stock, null);
  });
});

describe("orders & analytics helpers", () => {
  it("revenue excludes enquiries, cancellations, refunds and zero totals", () => {
    assert.ok(isRevenueOrder({ status: "paid", total: 10 }));
    assert.ok(isRevenueOrder({ total: 10 }));
    for (const status of ["enquiry", "cancelled", "refunded"]) assert.ok(!isRevenueOrder({ status, total: 10 }));
    assert.ok(!isRevenueOrder({ status: "paid", total: 0 }));
  });

  it("flattenOrders tags customers and sorts newest first", () => {
    const users = [
      { _id: "a1", name: "A", orders: [{ orderId: "1", at: "2026-01-01" }] },
      { _id: "b2", name: "B", orders: [{ orderId: "2", at: "2026-03-01", status: "paid" }] },
    ];
    const out = flattenOrders(users);
    assert.deepEqual(
      out.map((o) => [o.orderId, o.status, o.customer.name]),
      [
        ["2", "paid", "B"],
        ["1", "placed", "A"],
      ]
    );
  });

  it("period clamps days and lists calendar days", () => {
    const now = Date.UTC(2026, 11, 26, 6, 0);
    const p = period(3, now);
    assert.equal(p.days, 3);
    assert.deepEqual(p.keys, ["2026-12-24", "2026-12-25", "2026-12-26"]);
    assert.equal(period(0).days, 30);
    assert.equal(period(9999).days, 365);
    assert.equal(period("abc").days, 30);
  });
});

describe("order tracking", () => {
  const at = new Date("2026-12-01T10:00:00Z");

  it("records status changes and notes in history, seeding the original status", () => {
    const order = { status: "placed", at, history: [] };
    applyOrderUpdate(order, { status: "shipped", note: " Dispatched from Noida " });
    assert.equal(order.status, "shipped");
    assert.deepEqual(
      order.history.map((h) => [h.status, h.note]),
      [
        ["placed", ""],
        ["shipped", "Dispatched from Noida"],
      ]
    );
    assert.equal(order.history[0].at, at);
  });

  it("adds a note without changing status, and ignores no-op updates", () => {
    const order = { status: "processing", at, history: [{ status: "processing", note: "", at }] };
    applyOrderUpdate(order, { note: "Packed" });
    applyOrderUpdate(order, { status: "processing" });
    assert.equal(order.history.length, 2);
    assert.equal(order.history[1].note, "Packed");
  });

  it("sets courier details and validates them", () => {
    const order = { status: "shipped", at, history: [] };
    applyOrderUpdate(order, { tracking: { courier: "Delhivery", number: "AWB123", url: "https://track.example/AWB123", eta: "2026-12-30" } });
    assert.deepEqual(order.tracking, { courier: "Delhivery", number: "AWB123", url: "https://track.example/AWB123", eta: "2026-12-30" });
    assert.equal(order.history.length, 0);
    assert.match(sanitizeTracking({ url: "javascript:alert(1)" }).error, /http/);
    assert.match(sanitizeTracking({ eta: "next week" }).error, /date/);
    assert.ok(sanitizeTracking(null).error);
  });

  it("rejects unknown statuses without touching the order", () => {
    const order = { status: "placed", at, history: [] };
    assert.equal(applyOrderUpdate(order, { status: "lost" }).error, "Invalid order status");
    assert.equal(order.status, "placed");
  });
});

describe("policies", () => {
  it("requires a title and derives the URL from it", () => {
    assert.equal(sanitizePolicy("", {}).error, "Title is required");
    const { doc } = sanitizePolicy("", { title: "Shipping & Delivery Policy", content: "Line one\r\nLine two" });
    assert.equal(doc.slug, "shipping-delivery-policy");
    assert.equal(doc.content, "Line one\nLine two");
    assert.equal(doc.published, true);
  });

  it("keeps an explicit slug, unpublishes and clamps position", () => {
    const { doc } = sanitizePolicy("Returns", { title: "Returns", published: false, position: 5000 });
    assert.equal(doc.slug, "returns");
    assert.equal(doc.published, false);
    assert.equal(doc.position, 999);
  });
});
