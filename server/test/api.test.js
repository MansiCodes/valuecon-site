import assert from "node:assert/strict";
import { after, before, describe, it } from "node:test";
import { hashPassword } from "../src/services/password.js";
import { startTestApi, TINY_PNG } from "./helpers.js";

let api;
const tokens = {};
const accounts = {};

before(async () => {
  api = await startTestApi();
  for (const role of ["user", "superadmin"]) {
    const { user, token } = await api.makeUser({ role, name: role });
    accounts[role] = user;
    tokens[role] = token;
  }
});

after(() => api.stop());

describe("health & public", () => {
  it("health check", async () => {
    const r = await api.call("/health");
    assert.equal(r.status, 200);
    assert.equal(r.body.ok, true);
  });

  it("catalog is public", async () => {
    const r = await api.call("/catalog");
    assert.equal(r.status, 200);
    assert.ok(Array.isArray(r.body.products));
  });
});

describe("customer sign-in (email OTP, dev mode) and session", () => {
  it("requests and verifies a code, then /me returns a customer with no permissions", async () => {
    const email = `otp-${Date.now()}@test.com`;
    const req = await api.call("/auth/email/otp/request", { method: "POST", body: { email } });
    assert.equal(req.status, 200);
    assert.match(req.body.devCode, /^\d{6}$/);

    const bad = await api.call("/auth/email/otp/verify", { method: "POST", body: { email, code: "000000" } });
    assert.equal(bad.status, 400);

    const ok = await api.call("/auth/email/otp/verify", { method: "POST", body: { email, code: req.body.devCode } });
    assert.equal(ok.status, 200);
    const me = await api.call("/auth/me", { token: ok.body.token });
    assert.equal(me.body.user.email, email);
    assert.equal(me.body.user.role, "user");
    assert.deepEqual(me.body.user.permissions, []);
  });

  it("rejects missing and forged tokens", async () => {
    assert.equal((await api.call("/auth/me")).status, 401);
    assert.equal((await api.call("/auth/me", { token: "not-a-jwt" })).status, 401);
  });

  it("/me exposes role permissions for staff", async () => {
    const me = await api.call("/auth/me", { token: tokens.superadmin });
    assert.equal(me.body.user.role, "superadmin");
    assert.ok(me.body.user.permissions.includes("products:write"));
    assert.ok(me.body.user.permissions.includes("staff:manage"));
  });
});

describe("shop smoke", () => {
  it("cart and wishlist round-trip", async () => {
    const { token } = await api.makeUser();
    let r = await api.call("/shop/cart/add", { token, method: "POST", body: { productId: "p1", qty: 2 } });
    assert.equal(r.status, 200);
    assert.deepEqual(r.body.user.cart, [{ productId: "p1", qty: 2 }]);
    r = await api.call("/shop/wishlist/toggle", { token, method: "POST", body: { productId: "p1" } });
    assert.deepEqual(r.body.user.wishlist, ["p1"]);
    r = await api.call("/shop/checkout", { token, method: "POST", body: {} });
    assert.equal(r.status, 200);
    assert.equal(r.body.order.status, "enquiry");
    assert.deepEqual(r.body.user.cart, []);
  });

  it("shop requires sign-in", async () => {
    assert.equal((await api.call("/shop/state")).status, 401);
  });
});

describe("staff password sign-in", () => {
  it("signs in staff with the right password only", async () => {
    const email = `staff-${Date.now()}@test.com`;
    await api.makeUser({ email, role: "superadmin", passwordHash: await hashPassword("Admin1234") });

    const wrong = await api.call("/auth/staff/login", { method: "POST", body: { email, password: "Nope12345" } });
    assert.equal(wrong.status, 401);

    const ok = await api.call("/auth/staff/login", { method: "POST", body: { email: email.toUpperCase(), password: "Admin1234" } });
    assert.equal(ok.status, 200);
    assert.equal(ok.body.user.role, "superadmin");
    assert.ok(ok.body.token);
    assert.equal(JSON.stringify(ok.body).includes("scrypt"), false, "never leaks the hash");
  });

  it("customers can't use password sign-in even with a hash", async () => {
    const email = `cust-${Date.now()}@test.com`;
    await api.makeUser({ email, role: "user", passwordHash: await hashPassword("Customer123") });
    const r = await api.call("/auth/staff/login", { method: "POST", body: { email, password: "Customer123" } });
    assert.equal(r.status, 401);
  });

  it("blocked staff are refused", async () => {
    const email = `blocked-${Date.now()}@test.com`;
    await api.makeUser({ email, role: "superadmin", blocked: true, passwordHash: await hashPassword("Admin1234") });
    const r = await api.call("/auth/staff/login", { method: "POST", body: { email, password: "Admin1234" } });
    assert.equal(r.status, 403);
  });

  it("locks out after 5 failed attempts", async () => {
    const email = `lock-${Date.now()}@test.com`;
    await api.makeUser({ email, role: "superadmin", passwordHash: await hashPassword("Correct123") });
    for (let i = 0; i < 5; i++) {
      await api.call("/auth/staff/login", { method: "POST", body: { email, password: "Wrong12345" } });
    }
    const r = await api.call("/auth/staff/login", { method: "POST", body: { email, password: "Correct123" } });
    assert.equal(r.status, 429);
  });

  it("staff can change their own password", async () => {
    const email = `chg-${Date.now()}@test.com`;
    const { token } = await api.makeUser({ email, role: "superadmin", passwordHash: await hashPassword("OldPass123") });
    const body = (currentPassword, newPassword) => ({ token, method: "PUT", body: { currentPassword, newPassword } });
    assert.equal((await api.call("/auth/staff/password", body("bad", "NewPass123"))).status, 400);
    assert.equal((await api.call("/auth/staff/password", body("OldPass123", "weak"))).status, 400);
    assert.equal((await api.call("/auth/staff/password", body("OldPass123", "NewPass123"))).status, 200);
    const r = await api.call("/auth/staff/login", { method: "POST", body: { email, password: "NewPass123" } });
    assert.equal(r.status, 200);
  });

  it("customers can't set a staff password", async () => {
    const r = await api.call("/auth/staff/password", { token: tokens.user, method: "PUT", body: { newPassword: "Abcdef123" } });
    assert.equal(r.status, 403);
  });
});

describe("RBAC matrix", () => {
  const ALL = ["user", "superadmin"];
  const expectedFor = (role) => (role === "superadmin" ? 200 : 403);

  const cases = [
    ["view dashboard", () => ({ path: "/admin/stats?days=7" })],
    ["view visitor analytics", () => ({ path: "/admin/visits?days=7" })],
    ["list orders", () => ({ path: "/admin/orders" })],
    ["list products", () => ({ path: "/admin/products" })],
    ["edit a product", () => ({ path: "/admin/products/rbac-prod", method: "PUT", body: { title: "RBAC", category: "Panels" } })],
    ["delete a product", () => ({ path: "/admin/products/rbac-prod", method: "DELETE" })],
    ["upload an image", () => ({ path: "/admin/uploads", method: "POST", body: { dataUrl: TINY_PNG } })],
    ["list customers", () => ({ path: "/admin/users" })],
  ];

  for (const [label, build] of cases) {
    for (const role of ALL) {
      it(`${role} → ${label} → ${expectedFor(role)}`, async () => {
        const { path, method, body } = build();
        const r = await api.call(path, { token: tokens[role], method, body });
        assert.equal(r.status, expectedFor(role), JSON.stringify(r.body));
      });
    }
  }

  it("retired roles (manager/support) in old records get no access", async () => {
    for (const role of ["manager", "support"]) {
      const { user, token } = await api.makeUser();
      await api.User.collection.updateOne({ _id: user._id }, { $set: { role } });
      const me = await api.call("/auth/me", { token });
      assert.equal(me.body.user.role, "user");
      assert.deepEqual(me.body.user.permissions, []);
      assert.equal((await api.call("/admin/stats", { token })).status, 403);
    }
  });

  const targetCases = [
    ["change a role", (id) => ({ path: `/admin/users/${id}`, method: "PATCH", body: { role: "superadmin" } })],
    ["block a customer", (id) => ({ path: `/admin/users/${id}`, method: "PATCH", body: { blocked: true } })],
    ["set a staff password", (id) => ({ path: `/admin/users/${id}/password`, method: "PUT", body: { password: "Staff1234" } })],
    ["delete a customer", (id) => ({ path: `/admin/users/${id}`, method: "DELETE" })],
  ];

  for (const [label, build] of targetCases) {
    for (const role of ALL) {
      const expected = role === "superadmin" ? 200 : 403;
      it(`${role} → ${label} → ${expected}`, async () => {
        const { user } = await api.makeUser({ role: label === "set a staff password" ? "superadmin" : "user" });
        const { path, ...opts } = build(user._id);
        const r = await api.call(path, { token: tokens[role], ...opts });
        assert.equal(r.status, expected, JSON.stringify(r.body));
      });
    }
  }

  it("anonymous requests are rejected with 401", async () => {
    assert.equal((await api.call("/admin/stats")).status, 401);
  });
});

describe("account safety rules", () => {
  it("superadmin can't change or delete their own account", async () => {
    const id = accounts.superadmin._id;
    const t = tokens.superadmin;
    assert.equal((await api.call(`/admin/users/${id}`, { token: t, method: "PATCH", body: { role: "user" } })).status, 403);
    assert.equal((await api.call(`/admin/users/${id}`, { token: t, method: "PATCH", body: { blocked: true } })).status, 403);
    assert.equal((await api.call(`/admin/users/${id}`, { token: t, method: "DELETE" })).status, 403);
  });

  it("rejects unknown or retired roles and bad ids", async () => {
    const { user } = await api.makeUser();
    const t = tokens.superadmin;
    for (const role of ["god", "manager", "support"]) {
      assert.equal((await api.call(`/admin/users/${user._id}`, { token: t, method: "PATCH", body: { role } })).status, 400, role);
    }
    assert.equal((await api.call("/admin/users/not-an-id", { token: t })).status, 400);
    assert.equal((await api.call("/admin/users/64b000000000000000000000", { token: t })).status, 404);
  });

  it("can't set a password on a customer account", async () => {
    const { user } = await api.makeUser();
    const r = await api.call(`/admin/users/${user._id}/password`, {
      token: tokens.superadmin,
      method: "PUT",
      body: { password: "Abcdef123" },
    });
    assert.equal(r.status, 400);
  });

  it("promoting + setting a password lets the new staff member sign in", async () => {
    const email = `promo-${Date.now()}@test.com`;
    const { user } = await api.makeUser({ email });
    const t = tokens.superadmin;
    await api.call(`/admin/users/${user._id}`, { token: t, method: "PATCH", body: { role: "superadmin" } });
    await api.call(`/admin/users/${user._id}/password`, { token: t, method: "PUT", body: { password: "Admin1234" } });
    const r = await api.call("/auth/staff/login", { method: "POST", body: { email, password: "Admin1234" } });
    assert.equal(r.status, 200);
    assert.equal(r.body.user.role, "superadmin");
  });

  it("blocked accounts lose their session", async () => {
    const { user, token } = await api.makeUser();
    await api.call(`/admin/users/${user._id}`, { token: tokens.superadmin, method: "PATCH", body: { blocked: true } });
    assert.equal((await api.call("/auth/me", { token })).status, 403);
  });
});

describe("orders admin", () => {
  it("lists every customer's orders and updates status", async () => {
    const { token } = await api.makeUser({ name: "Buyer" });
    await api.call("/shop/cart/add", { token, method: "POST", body: { productId: "p9", qty: 1 } });
    const { body } = await api.call("/shop/checkout", { token, method: "POST", body: {} });
    const orderId = body.order.orderId;

    const list = await api.call("/admin/orders", { token: tokens.superadmin });
    const found = list.body.orders.find((o) => o.orderId === orderId);
    assert.equal(found.customer.name, "Buyer");
    assert.ok(list.body.statuses.includes("shipped"));

    const r = await api.call(`/admin/orders/${orderId}`, { token: tokens.superadmin, method: "PATCH", body: { status: "shipped" } });
    assert.equal(r.status, 200);
    const again = await api.call("/admin/orders", { token: tokens.superadmin });
    assert.equal(again.body.orders.find((o) => o.orderId === orderId).status, "shipped");
  });

  it("full tracking: superadmin updates status, note and courier; the customer sees the timeline", async () => {
    const { token } = await api.makeUser({ name: "Tracker" });
    await api.call("/shop/cart/add", { token, method: "POST", body: { productId: "p3", qty: 1 } });
    const { body } = await api.call("/shop/checkout", { token, method: "POST", body: {} });
    const orderId = body.order.orderId;
    assert.deepEqual(body.order.history.map((h) => h.status), ["enquiry"]);

    const t = tokens.superadmin;
    let r = await api.call(`/admin/orders/${orderId}`, { token: t, method: "PATCH", body: { status: "processing", note: "Confirmed on call" } });
    assert.equal(r.status, 200);
    r = await api.call(`/admin/orders/${orderId}`, {
      token: t,
      method: "PATCH",
      body: { status: "shipped", tracking: { courier: "Blue Dart", number: "BD99", url: "https://bluedart.example/BD99", eta: "2026-12-31" } },
    });
    assert.equal(r.body.order.customer.name, "Tracker");

    const bad = await api.call(`/admin/orders/${orderId}`, { token: t, method: "PATCH", body: { tracking: { url: "ftp://x" } } });
    assert.equal(bad.status, 400);

    const me = await api.call("/auth/me", { token });
    const mine = me.body.user.orders.find((o) => o.orderId === orderId);
    assert.equal(mine.status, "shipped");
    assert.deepEqual(mine.history.map((h) => h.status), ["enquiry", "processing", "shipped"]);
    assert.equal(mine.history[1].note, "Confirmed on call");
    assert.equal(mine.tracking.courier, "Blue Dart");
    assert.equal(mine.tracking.eta, "2026-12-31");

    const customer = await api.call(`/admin/orders/${orderId}`, { token, method: "PATCH", body: { status: "delivered" } });
    assert.equal(customer.status, 403);
  });

  it("validates status and order id", async () => {
    const t = tokens.superadmin;
    assert.equal((await api.call("/admin/orders/x", { token: t, method: "PATCH", body: { status: "lost" } })).status, 400);
    assert.equal((await api.call("/admin/orders/NOPE", { token: t, method: "PATCH", body: { status: "paid" } })).status, 404);
  });
});

describe("products admin", () => {
  const t = () => tokens.superadmin;

  it("creates, edits, hides and deletes custom products", async () => {
    let r = await api.call("/admin/products/smoke-panel", {
      token: t(),
      method: "PUT",
      body: { title: "Smoke Panel", category: "Panels", price: 5000, stock: 2, features: ["x"] },
    });
    assert.equal(r.status, 200);
    assert.equal(r.body.product.slug, "smoke-panel");

    r = await api.call("/admin/products/smoke-panel", { token: t(), method: "PUT", body: { title: "Smoke Panel", active: false } });
    assert.equal(r.body.product.active, false);

    let cat = await api.call("/catalog");
    assert.ok(cat.body.products.some((p) => p.id === "smoke-panel" && p.active === false));

    await api.call("/admin/products/smoke-panel", { token: t(), method: "DELETE" });
    cat = await api.call("/catalog");
    assert.ok(!cat.body.products.some((p) => p.id === "smoke-panel"));
  });

  it("tombstones built-ins and resets them", async () => {
    await api.call("/admin/products/nf5260-addressable-loop-isolator?builtin=1", { token: t(), method: "DELETE" });
    let cat = await api.call("/catalog");
    assert.ok(cat.body.products.some((p) => p.id === "nf5260-addressable-loop-isolator" && p.deleted));
    await api.call("/admin/products/nf5260-addressable-loop-isolator/reset", { token: t(), method: "POST" });
    cat = await api.call("/catalog");
    assert.ok(!cat.body.products.some((p) => p.id === "nf5260-addressable-loop-isolator"));
  });

  it("rejects products without a title", async () => {
    assert.equal((await api.call("/admin/products/x", { token: t(), method: "PUT", body: {} })).status, 400);
  });

  it("serves uploaded images and rejects SVG", async () => {
    const up = await api.call("/admin/uploads", { token: t(), method: "POST", body: { dataUrl: TINY_PNG } });
    assert.equal(up.status, 200);
    const img = await fetch(api.base.replace(/\/api$/, "") + up.body.url);
    assert.equal(img.status, 200);
    assert.equal(img.headers.get("content-type"), "image/png");
    const svg = await api.call("/admin/uploads", {
      token: t(),
      method: "POST",
      body: { dataUrl: "data:image/svg+xml;base64,PHN2Zz4=" },
    });
    assert.equal(svg.status, 400);
  });
});

describe("visit tracking & reports", () => {
  it("tracks guests and signed-in users, skips admin pages", async () => {
    const { user, token } = await api.makeUser({ name: "Visitor" });
    await api.call("/track", { method: "POST", body: { visitorId: "g1", path: "/products/nf5109", referrer: "https://www.google.com/x" } });
    await api.call("/track", { token, method: "POST", body: { visitorId: "u1", path: "/" } });
    await api.call("/track", { method: "POST", body: { visitorId: "g2", path: "/admin/orders" } });

    const rep = await api.call("/admin/visits?days=7", { token: tokens.superadmin });
    assert.equal(rep.status, 200);
    assert.equal(rep.body.totals.visits, 2);
    assert.equal(rep.body.totals.visitors, 2);
    assert.equal(rep.body.totals.signedIn, 1);
    assert.deepEqual(rep.body.referrers, [{ referrer: "www.google.com", count: 1 }]);
    assert.deepEqual(rep.body.products, [{ slug: "nf5109", views: 1 }]);
    assert.equal(rep.body.hours.length, 24);
    assert.equal(rep.body.series.length, 7);

    const detail = await api.call(`/admin/users/${user._id}`, { token: tokens.superadmin });
    assert.equal(detail.body.visitCount, 1);
    assert.ok(detail.body.customer.lastSeenAt);
  });

  it("overview stats include revenue, carts and series", async () => {
    const r = await api.call("/admin/stats?days=30", { token: tokens.superadmin });
    assert.equal(r.status, 200);
    assert.equal(r.body.series.length, 30);
    for (const key of ["revenue", "orders", "customers", "visitors", "conversionRate", "pendingOrders"]) {
      assert.equal(typeof r.body.totals[key], "number", key);
    }
  });
});

describe("policies", () => {
  const t = () => tokens.superadmin;

  it("superadmin creates, edits, unpublishes and deletes policies; the public sees published ones", async () => {
    let r = await api.call("/admin/policies/shipping-policy", {
      token: t(),
      method: "PUT",
      body: { title: "Shipping Policy", summary: "How we ship", content: "## Delivery\nWithin 7 days\n- Pan India" },
    });
    assert.equal(r.status, 200);
    assert.equal(r.body.policy.slug, "shipping-policy");

    let list = await api.call("/policies");
    assert.deepEqual(list.body.policies.map((p) => p.slug), ["shipping-policy"]);
    assert.equal(list.body.policies[0].content, "", "list omits full text");
    const one = await api.call("/policies/shipping-policy");
    assert.match(one.body.policy.content, /## Delivery/);

    r = await api.call("/admin/policies/shipping-policy", { token: t(), method: "PUT", body: { title: "Shipping Policy", published: false } });
    assert.equal(r.body.policy.published, false);
    assert.equal((await api.call("/policies/shipping-policy")).status, 404);
    list = await api.call("/admin/policies", { token: t() });
    assert.equal(list.body.policies.length, 1);

    assert.equal((await api.call("/admin/policies/shipping-policy", { token: t(), method: "DELETE" })).status, 200);
    assert.equal((await api.call("/admin/policies/shipping-policy", { token: t(), method: "DELETE" })).status, 404);
  });

  it("renames a policy URL and refuses duplicates", async () => {
    await api.call("/admin/policies/a-policy", { token: t(), method: "PUT", body: { title: "A" } });
    await api.call("/admin/policies/b-policy", { token: t(), method: "PUT", body: { title: "B" } });
    const dup = await api.call("/admin/policies/a-policy", { token: t(), method: "PUT", body: { title: "A", newSlug: "b-policy" } });
    assert.equal(dup.status, 409);
    const ok = await api.call("/admin/policies/a-policy", { token: t(), method: "PUT", body: { title: "A", newSlug: "a-renamed" } });
    assert.equal(ok.body.policy.slug, "a-renamed");
    assert.equal((await api.call("/policies/a-policy")).status, 404);
  });

  it("validates input and blocks customers", async () => {
    assert.equal((await api.call("/admin/policies/x", { token: t(), method: "PUT", body: {} })).status, 400);
    assert.equal((await api.call("/admin/policies", { token: tokens.user })).status, 403);
    assert.equal((await api.call("/admin/policies/x", { token: tokens.user, method: "PUT", body: { title: "X" } })).status, 403);
  });
});
