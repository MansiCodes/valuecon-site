import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { can, canAll, isStaff, PERMISSIONS, ROLE_LABEL } from "../src/admin/access/permissions.ts";
import { passwordProblem } from "../src/admin/features/account/password.ts";
import { draftToProduct, toDraft } from "../src/admin/features/products/productDraft.ts";
import { pageLabel, productStatus, productTitle } from "../src/admin/lib/catalogue.ts";
import { toCsv } from "../src/admin/lib/csv.ts";
import { capitalize, customerLabel, inr, percent, slugify, timeAgo } from "../src/admin/lib/format.ts";
import { POLICY_TEMPLATES } from "../src/admin/features/policies/templates.ts";
import { mergeCatalogue } from "../src/data/pages.ts";
import { parsePolicyText } from "../src/shared/PolicyText/policyBlocks.ts";
import {
  hasTracking,
  isClosed,
  ORDER_STATUS_LABEL,
  ORDER_STATUS_MESSAGE,
  orderTimeline,
  statusLabel,
  TRACK_STEPS,
  trackStep,
} from "../src/shop/orderTracking.ts";

describe("admin RBAC helpers", () => {
  const limited = { role: "superadmin" as const, permissions: ["dashboard:view", "orders:view"] };

  it("checks permissions from the server payload, not the role name", () => {
    assert.equal(can(limited, PERMISSIONS.ORDERS_VIEW), true);
    assert.equal(can(limited, PERMISSIONS.PRODUCTS_WRITE), false);
    assert.equal(canAll(limited, [PERMISSIONS.DASHBOARD_VIEW, PERMISSIONS.ORDERS_VIEW]), true);
    assert.equal(canAll(limited, [PERMISSIONS.DASHBOARD_VIEW, PERMISSIONS.STAFF_MANAGE]), false);
  });

  it("denies when signed out or permissions are missing", () => {
    assert.equal(can(null, PERMISSIONS.DASHBOARD_VIEW), false);
    assert.equal(can({}, PERMISSIONS.DASHBOARD_VIEW), false);
    assert.equal(can({ permissions: [] }, PERMISSIONS.DASHBOARD_VIEW), false);
  });

  it("knows who is staff", () => {
    assert.equal(isStaff({ role: "user" }), false);
    assert.equal(isStaff({ role: "superadmin" }), true);
    assert.equal(isStaff(null), false);
  });

  it("has exactly two roles: customer and superadmin", () => {
    assert.deepEqual(Object.keys(ROLE_LABEL).sort(), ["superadmin", "user"]);
  });

  it("matches the server permission strings", () => {
    assert.deepEqual(Object.values(PERMISSIONS).sort(), [
      "customers:manage",
      "customers:view",
      "dashboard:view",
      "orders:update",
      "orders:view",
      "policies:manage",
      "products:delete",
      "products:view",
      "products:write",
      "staff:manage",
      "visitors:view",
    ]);
  });
});

describe("format helpers", () => {
  it("formats rupees and percentages", () => {
    assert.equal(inr(125000), "₹1,25,000");
    assert.equal(inr(0), "₹0");
    assert.equal(percent(1, 3), "33%");
    assert.equal(percent(5, 0), "500%");
  });

  it("formats relative time", () => {
    const now = Date.parse("2026-12-26T12:00:00Z");
    assert.equal(timeAgo(null), "—");
    assert.equal(timeAgo("2026-12-26T11:59:30Z", now), "just now");
    assert.equal(timeAgo("2026-12-26T11:15:00Z", now), "45m ago");
    assert.equal(timeAgo("2026-12-26T07:00:00Z", now), "5h ago");
    assert.equal(timeAgo("2026-12-20T12:00:00Z", now), "6d ago");
  });

  it("labels customers by best available identity", () => {
    assert.equal(customerLabel(null), "Guest");
    assert.equal(customerLabel({ name: "", email: "a@b.c" }), "a@b.c");
    assert.equal(customerLabel({ name: "Ravi", email: "a@b.c" }), "Ravi");
    assert.equal(customerLabel({}), "Customer");
  });

  it("slugifies and capitalizes", () => {
    assert.equal(slugify("  Fire Alarm Panel (8 Zone)! "), "fire-alarm-panel-8-zone");
    assert.equal(capitalize("mobile"), "Mobile");
    assert.equal(capitalize(""), "");
  });

  it("escapes CSV cells", () => {
    assert.equal(toCsv([["a", 'say "hi"', null, 3]]), '"a","say ""hi""","","3"');
  });
});

describe("product helpers", () => {
  const catalogue = mergeCatalogue([]);
  const first = catalogue[0];

  it("derives product status", () => {
    assert.equal(productStatus({}), "live");
    assert.equal(productStatus({ active: false }), "hidden");
    assert.equal(productStatus({ active: false, deleted: true }), "deleted");
  });

  it("resolves product titles and page labels", () => {
    assert.equal(productTitle(first.id), first.title);
    assert.equal(productTitle("unknown-id"), "unknown-id");
    assert.equal(pageLabel("/"), "Home");
    assert.equal(pageLabel(`/products/${first.slug}`), first.title);
    assert.equal(pageLabel("/cart"), "/cart");
  });

  it("round-trips an existing product through the editor draft", () => {
    const result = draftToProduct(toDraft(first), catalogue);
    assert.ok("product" in result);
    assert.equal(result.product.id, first.id);
    assert.equal(result.product.title, first.title);
    assert.deepEqual(result.product.features || [], first.features || []);
  });

  const filled = { ...toDraft(), category: "Panels", description: "A panel", image: "/p.png" };

  it("validates required fields", () => {
    assert.deepEqual(draftToProduct({ ...filled, title: "" }, catalogue), { error: "Title is required" });
    assert.deepEqual(draftToProduct({ ...filled, title: "X", category: "" }, catalogue), { error: "Category is required" });
    assert.deepEqual(draftToProduct({ ...filled, title: "X", description: " " }, catalogue), { error: "Description is required" });
    assert.deepEqual(draftToProduct({ ...filled, title: "X", image: "" }, catalogue), { error: "Main image is required" });
  });

  it("gives new products a unique id and parses numbers", () => {
    const draft = { ...filled, title: first.title, price: "1500", stock: "-3", gallery: "a.png\n\n b.png " };
    const result = draftToProduct(draft, catalogue);
    assert.ok("product" in result);
    assert.notEqual(result.product.id, first.id);
    assert.equal(result.product.slug, result.product.id);
    assert.equal(result.product.price, 1500);
    assert.equal(result.product.stock, 0);
    assert.deepEqual(result.product.gallery, ["a.png", "b.png"]);
  });

  it("treats empty stock as untracked", () => {
    const result = draftToProduct({ ...filled, title: "Thing" }, catalogue);
    assert.ok("product" in result);
    assert.equal(result.product.stock, null);
  });

  it("rejects a slug already used by another product", () => {
    const second = catalogue[1];
    const result = draftToProduct({ ...toDraft(first), slug: second.slug }, catalogue);
    assert.deepEqual(result, { error: "Another product already uses this URL slug" });
  });
});

describe("staff password rules", () => {
  it("mirrors the server rules", () => {
    assert.match(passwordProblem("short1"), /8 characters/);
    assert.match(passwordProblem("onlyletters"), /letters and numbers/);
    assert.match(passwordProblem("12345678"), /letters and numbers/);
    assert.equal(passwordProblem("Valuecon2026"), "");
  });
});

describe("order tracking", () => {
  it("maps statuses onto the progress steps", () => {
    assert.equal(TRACK_STEPS.length, 4);
    assert.equal(trackStep(undefined), 0);
    assert.equal(trackStep("enquiry"), 0);
    assert.equal(trackStep("paid"), 0);
    assert.equal(trackStep("processing"), 1);
    assert.equal(trackStep("shipped"), 2);
    assert.equal(trackStep("delivered"), 3);
    assert.equal(isClosed("cancelled"), true);
    assert.equal(isClosed("refunded"), true);
    assert.equal(isClosed("shipped"), false);
  });

  it("has a label and customer message for every status", () => {
    for (const s of Object.keys(ORDER_STATUS_LABEL)) {
      assert.ok(ORDER_STATUS_MESSAGE[s], `message for ${s}`);
      assert.equal(statusLabel(s), ORDER_STATUS_LABEL[s]);
    }
  });

  it("lists updates newest first and synthesizes one for old orders", () => {
    const timeline = orderTimeline({
      status: "shipped",
      at: "2026-12-01T10:00:00Z",
      history: [
        { status: "placed", at: "2026-12-01T10:00:00Z" },
        { status: "shipped", note: "Via Delhivery", at: "2026-12-03T10:00:00Z" },
        { status: "processing", at: "2026-12-02T10:00:00Z" },
      ],
    });
    assert.deepEqual(
      timeline.map((e) => e.status),
      ["shipped", "processing", "placed"],
    );
    assert.deepEqual(orderTimeline({ status: "paid", at: "2026-12-01T10:00:00Z" }), [{ status: "paid", at: "2026-12-01T10:00:00Z" }]);
  });

  it("only shows the courier box when there is something to show", () => {
    assert.equal(hasTracking({}), false);
    assert.equal(hasTracking({ tracking: { courier: "", number: "", url: "", eta: "" } }), false);
    assert.equal(hasTracking({ tracking: { courier: "Blue Dart", number: "", url: "", eta: "" } }), true);
  });
});

describe("policy text", () => {
  it("parses headings, paragraphs and bullet lists", () => {
    const blocks = parsePolicyText("## Returns\nWithin 7 days\nof delivery.\n\n- Damaged\n- Wrong item\r\n\nThanks");
    assert.deepEqual(blocks, [
      { type: "h", text: "Returns" },
      { type: "p", text: "Within 7 days of delivery." },
      { type: "ul", items: ["Damaged", "Wrong item"] },
      { type: "p", text: "Thanks" },
    ]);
  });

  it("returns nothing for empty content", () => {
    assert.deepEqual(parsePolicyText("  \n\n "), []);
  });

  it("ships templates with unique slugs that parse into content", () => {
    const slugs = POLICY_TEMPLATES.map((t) => t.slug);
    assert.equal(new Set(slugs).size, slugs.length);
    for (const t of POLICY_TEMPLATES) {
      assert.equal(slugify(t.slug), t.slug);
      assert.ok(parsePolicyText(t.content).some((b) => b.type === "h"), t.title);
    }
  });
});
