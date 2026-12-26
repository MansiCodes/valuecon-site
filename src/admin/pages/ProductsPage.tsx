import { useMemo, useState } from "react";
import { FiPlus } from "react-icons/fi";
import { adminApi } from "../../api/client";
import { builtinProductIds, categoryOrder, LPCB_CATEGORY, mergeCatalogue, type ProductOverride } from "../../data/pages";
import { setCatalogueOverrides } from "../../shop/catalogueStore";
import { Can } from "../access/Can";
import { PERMISSIONS } from "../access/permissions";
import { Card } from "../components/Card";
import { PageHead } from "../components/PageHead";
import { Empty, ErrorBox, Loading } from "../components/States";
import { FilterChips, SearchBox, Toolbar } from "../components/Toolbar";
import { ProductEditor } from "../features/products/ProductEditor";
import { ProductRowActions } from "../features/products/ProductRowActions";
import { useAdminData } from "../hooks/useAdminData";
import { productStatus } from "../lib/catalogue";
import { inr, num } from "../lib/format";
import { PRODUCT_STATUS_LABEL } from "../lib/labels";

type Filter = "all" | "live" | "hidden" | "deleted" | "custom";

const FILTER_LABEL: Record<Filter, string> = {
  all: "All",
  live: "Live",
  hidden: "Hidden",
  deleted: "Deleted",
  custom: "Added by admin",
};

/** `null` = editor closed, `undefined` product = adding a new one. */
type EditorState = { product?: ProductOverride } | null;

export function ProductsPage() {
  const { data, setData, error, loading, reload } = useAdminData(adminApi.products);
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("All");
  const [filter, setFilter] = useState<Filter>("all");
  const [editor, setEditor] = useState<EditorState>(null);
  const [actionError, setActionError] = useState("");

  const overrides = useMemo(() => data?.products || [], [data]);
  const overrideIds = useMemo(() => new Set(overrides.map((o) => o.id)), [overrides]);
  const all = useMemo(() => mergeCatalogue(overrides), [overrides]);
  const categories = useMemo(
    () => [...new Set([...categoryOrder.filter((c) => c !== LPCB_CATEGORY), ...all.map((p) => p.category)])].filter(Boolean),
    [all]
  );

  const counts: Record<Filter, number> = {
    all: all.length,
    live: all.filter((p) => productStatus(p) === "live").length,
    hidden: all.filter((p) => productStatus(p) === "hidden").length,
    deleted: all.filter((p) => p.deleted).length,
    custom: all.filter((p) => !builtinProductIds.has(p.id)).length,
  };

  const needle = q.trim().toLowerCase();
  const rows = all.filter((p) => {
    if (cat !== "All" && p.category !== cat) return false;
    if (filter === "custom" ? builtinProductIds.has(p.id) : filter !== "all" && productStatus(p) !== filter) return false;
    return !needle || `${p.title} ${p.id} ${p.category}`.toLowerCase().includes(needle);
  });

  /** Keep the dashboard list and the live storefront catalogue in sync after every change. */
  const sync = async () => {
    const fresh = await adminApi.products();
    setData(fresh);
    setCatalogueOverrides(fresh.products);
  };

  const run = async (fn: () => Promise<unknown>) => {
    setActionError("");
    try {
      await fn();
      await sync();
    } catch (err) {
      setActionError((err as Error).message);
    }
  };

  const remove = (p: ProductOverride) => {
    if (!window.confirm(`Delete “${p.title}”? It will disappear from the store.`)) return;
    void run(() => adminApi.deleteProduct(p.id, builtinProductIds.has(p.id)));
  };

  const reset = (p: ProductOverride) => {
    const msg = p.deleted ? `Restore “${p.title}” to the store?` : `Discard your edits to “${p.title}” and restore the original?`;
    if (!window.confirm(msg)) return;
    void run(() => adminApi.resetProduct(p.id));
  };

  return (
    <>
      <PageHead
        title="Products"
        subtitle={`${num(counts.live)} live · ${num(counts.hidden)} hidden · ${num(counts.custom)} added by admins`}
        actions={
          <Can permission={PERMISSIONS.PRODUCTS_WRITE}>
            <button type="button" className="adm-btn adm-btn--primary" onClick={() => setEditor({})}>
              <FiPlus /> Add product
            </button>
          </Can>
        }
      />
      {error ? <ErrorBox message={error} onRetry={reload} /> : null}
      {actionError ? <ErrorBox message={actionError} /> : null}

      <Card>
        <Toolbar>
          <SearchBox value={q} onChange={setQ} placeholder="Search products…" />
          <select className="adm-select" value={cat} onChange={(e) => setCat(e.target.value)} aria-label="Category">
            <option value="All">All categories</option>
            {categories.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </Toolbar>
        <FilterChips
          value={filter}
          onChange={setFilter}
          options={(Object.keys(FILTER_LABEL) as Filter[]).map((k) => ({ key: k, label: FILTER_LABEL[k], count: counts[k] }))}
        />

        {loading && !data ? (
          <Loading />
        ) : rows.length ? (
          <div className="adm-table-wrap">
            <table className="adm-table adm-table--products">
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Category</th>
                  <th>Price</th>
                  <th>Stock</th>
                  <th>Status</th>
                  <th className="adm-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((p) => {
                  const status = productStatus(p);
                  const builtin = builtinProductIds.has(p.id);
                  const edited = builtin && overrideIds.has(p.id) && !p.deleted;
                  return (
                    <tr key={p.id} className={p.deleted ? "is-muted" : undefined}>
                      <td>
                        <div className="adm-prod">
                          {p.image ? <img src={p.image} alt="" loading="lazy" /> : <span className="adm-prod__ph" />}
                          <div>
                            <strong>{p.title}</strong>
                            <small>
                              {builtin ? "Built-in" : "Added by admin"}
                              {edited ? " · edited" : ""}
                            </small>
                          </div>
                        </div>
                      </td>
                      <td>{p.category}</td>
                      <td>{p.price ? inr(p.price) : "On request"}</td>
                      <td>
                        {p.stock == null ? (
                          <small>Not tracked</small>
                        ) : (
                          <span className={p.stock <= 5 ? "adm-stock adm-stock--low" : "adm-stock"}>{num(p.stock)}</span>
                        )}
                      </td>
                      <td>
                        <span className={`adm-badge adm-badge--${status}`}>{PRODUCT_STATUS_LABEL[status]}</span>
                      </td>
                      <td>
                        <div className="adm-actions">
                          <ProductRowActions
                            product={p}
                            edited={edited}
                            onEdit={() => setEditor({ product: p })}
                            onToggleActive={() => run(() => adminApi.saveProduct({ ...p, active: p.active === false }))}
                            onReset={() => reset(p)}
                            onDelete={() => remove(p)}
                          />
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <Empty>No products match these filters.</Empty>
        )}
      </Card>

      {editor ? (
        <ProductEditor product={editor.product} catalogue={all} categories={categories} onClose={() => setEditor(null)} onSaved={sync} />
      ) : null}
    </>
  );
}
