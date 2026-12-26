import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { FiArrowLeft, FiChevronRight, FiFileText } from "react-icons/fi";
import { publicApi, type Policy } from "../api/client";
import { PolicyText } from "../shared/PolicyText/PolicyText";
import "./shared-page.css";
import "./ShopPages.css";
import "./PoliciesPage.css";

/** Fetch on mount and whenever `key` changes; results for an outdated key are dropped. */
function useLoad<T>(load: (key: string) => Promise<T>, key: string) {
  const [state, setState] = useState<{ key?: string; data?: T; error?: string }>({});
  useEffect(() => {
    let live = true;
    load(key).then(
      (data) => live && setState({ key, data }),
      (err: Error) => live && setState({ key, error: err.message }),
    );
    return () => {
      live = false;
    };
  }, [load, key]);
  return state.key === key ? state : {};
}

export function PoliciesPage() {
  const { data, error } = useLoad(publicApi.policies, "all");

  return (
    <main className="page shop-page policies">
      <section className="shop-page__head">
        <span className="eyebrow">Information</span>
        <h1>Store Policies</h1>
        <p className="shop-page__phone">
          Shipping, returns, warranty and more. Questions? <Link to="/support">Help &amp; Support</Link>
        </p>
      </section>
      <section className="shop-page__body">
        {error ? <p className="shop-empty">{error}</p> : null}
        {!data && !error ? <p className="shop-empty">Loading…</p> : null}
        {data && !data.policies.length ? <p className="shop-empty">No policies published yet.</p> : null}
        {data?.policies.length ? (
          <ul className="policies__list">
            {data.policies.map((p) => (
              <li key={p.slug}>
                <Link to={`/policies/${p.slug}`} className="policies__card">
                  <FiFileText aria-hidden="true" />
                  <span>
                    <strong>{p.title}</strong>
                    {p.summary ? <small>{p.summary}</small> : null}
                  </span>
                  <FiChevronRight aria-hidden="true" />
                </Link>
              </li>
            ))}
          </ul>
        ) : null}
      </section>
    </main>
  );
}

export function PolicyPage() {
  const { slug = "" } = useParams();
  const { data, error } = useLoad<{ policy: Policy }>(publicApi.policy, slug);
  const policy = data?.policy;

  useEffect(() => {
    if (policy) document.title = `${policy.title} · VALUECON`;
    return () => {
      document.title = "VALUECON";
    };
  }, [policy]);

  return (
    <main className="page shop-page policies">
      <section className="shop-page__head">
        <Link to="/policies" className="policies__back">
          <FiArrowLeft aria-hidden="true" /> All policies
        </Link>
        <h1>{policy?.title || (error ? "Policy not found" : "Loading…")}</h1>
        {policy?.updatedAt ? (
          <p className="shop-page__phone">
            Last updated {new Date(policy.updatedAt).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })}
          </p>
        ) : null}
      </section>
      <section className="shop-page__body">
        {error ? (
          <p className="shop-empty">
            This policy isn’t available. <Link to="/policies">See all policies</Link>
          </p>
        ) : null}
        {policy ? <PolicyText content={policy.content} className="policy-text policies__doc" /> : null}
      </section>
    </main>
  );
}
