import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  applyCatalogueOverrides,
  builtinProductIds,
  catalogueProducts,
  mergeCatalogue,
  productCategories,
  type ProductOverride,
} from "../src/data/pages.ts";

const builtins = mergeCatalogue([]);
const first = builtins[0];

describe("catalogue overrides", () => {
  it("has built-in products with unique ids and slugs", () => {
    assert.ok(builtins.length > 1);
    assert.equal(new Set(builtins.map((p) => p.id)).size, builtins.length);
    assert.equal(new Set(builtins.map((p) => p.slug)).size, builtins.length);
    assert.equal(builtinProductIds.size, builtins.length);
  });

  it("edits a built-in product in place without changing its position", () => {
    const merged = mergeCatalogue([{ ...first, title: "Edited title", price: 999 }]);
    assert.equal(merged.length, builtins.length);
    assert.equal(merged[0].title, "Edited title");
    assert.equal(merged[0].price, 999);
  });

  it("appends products added by admins", () => {
    const added: ProductOverride = { id: "admin-new", slug: "admin-new", title: "New", category: "Panels", description: "", image: "", price: 0 };
    const merged = mergeCatalogue([added]);
    assert.equal(merged.length, builtins.length + 1);
    assert.ok(merged.some((p) => p.id === "admin-new"));
  });

  it("keeps deleted items flagged for the dashboard", () => {
    const merged = mergeCatalogue([{ ...first, deleted: true }]);
    assert.equal(merged.find((p) => p.id === first.id)?.deleted, true);
  });

  it("applyCatalogueOverrides removes deleted + hidden products from the storefront and recomputes categories", () => {
    try {
      applyCatalogueOverrides([
        { ...first, deleted: true },
        { ...builtins[1], active: false },
        { id: "x-new", slug: "x-new", title: "X", category: "Brand New Category", description: "", image: "", price: 0 },
      ]);
      assert.ok(!catalogueProducts.some((p) => p.id === first.id));
      assert.ok(catalogueProducts.some((p) => p.id === "x-new"));
      assert.ok(productCategories.includes("Brand New Category"));
    } finally {
      applyCatalogueOverrides([]);
    }
    assert.equal(catalogueProducts.length, builtins.length);
    assert.ok(!productCategories.includes("Brand New Category"));
  });
});
