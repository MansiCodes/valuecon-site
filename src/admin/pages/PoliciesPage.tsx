import { useState } from "react";
import { FiEdit2, FiExternalLink, FiEye, FiEyeOff, FiPlus, FiTrash2 } from "react-icons/fi";
import { adminApi, type Policy } from "../../api/client";
import { Card } from "../components/Card";
import { PageHead } from "../components/PageHead";
import { Empty, ErrorBox, Loading } from "../components/States";
import { PolicyEditor } from "../features/policies/PolicyEditor";
import { POLICY_TEMPLATES, type PolicyTemplate } from "../features/policies/templates";
import { useAdminData } from "../hooks/useAdminData";
import { shortDate } from "../lib/format";

/** `null` = editor closed; no policy = adding (optionally from a template). */
type EditorState = { policy?: Policy; template?: PolicyTemplate } | null;

export function PoliciesPage() {
  const { data, setData, error, loading, reload } = useAdminData(adminApi.policies);
  const [editor, setEditor] = useState<EditorState>(null);
  const [actionError, setActionError] = useState("");

  const policies = data?.policies || [];
  const slugs = policies.map((p) => p.slug);
  const missingTemplates = POLICY_TEMPLATES.filter((t) => !slugs.includes(t.slug));
  const nextPosition = policies.reduce((n, p) => Math.max(n, p.position + 1), 0);

  const sync = async () => setData(await adminApi.policies());

  const run = async (fn: () => Promise<unknown>) => {
    setActionError("");
    try {
      await fn();
      await sync();
    } catch (err) {
      setActionError((err as Error).message);
    }
  };

  const togglePublished = (p: Policy) => run(() => adminApi.savePolicy(p.slug, { ...p, published: !p.published }));

  const remove = (p: Policy) => {
    if (!window.confirm(`Delete “${p.title}”? Customers will no longer see it.`)) return;
    void run(() => adminApi.deletePolicy(p.slug));
  };

  return (
    <>
      <PageHead
        title="Policies"
        subtitle="Shipping, returns, warranty, privacy and any other information customers need. Published policies appear on the store under Store Policies."
        actions={
          <button type="button" className="adm-btn adm-btn--primary" onClick={() => setEditor({})}>
            <FiPlus /> Add policy
          </button>
        }
      />
      {error ? <ErrorBox message={error} onRetry={reload} /> : null}
      {actionError ? <ErrorBox message={actionError} /> : null}

      {data && missingTemplates.length ? (
        <Card title="Quick start" actions={<small className="adm-muted">Pre-written outlines. Edit before publishing.</small>}>
          <div className="adm-template-row">
            {missingTemplates.map((t) => (
              <button key={t.slug} type="button" className="adm-btn adm-btn--sm" onClick={() => setEditor({ template: t })}>
                <FiPlus /> {t.title}
              </button>
            ))}
          </div>
        </Card>
      ) : null}

      <Card>
        {loading && !data ? (
          <Loading />
        ) : policies.length ? (
          <div className="adm-table-wrap">
            <table className="adm-table">
              <thead>
                <tr>
                  <th>Policy</th>
                  <th>Page</th>
                  <th>Status</th>
                  <th>Updated</th>
                  <th className="adm-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {policies.map((p) => (
                  <tr key={p.slug} className={p.published ? undefined : "is-muted"}>
                    <td>
                      <strong>{p.title}</strong>
                      {p.summary ? <small className="adm-block adm-muted">{p.summary}</small> : null}
                    </td>
                    <td>
                      <code>/policies/{p.slug}</code>
                    </td>
                    <td>
                      <span className={`adm-badge adm-badge--${p.published ? "live" : "hidden"}`}>{p.published ? "Published" : "Draft"}</span>
                    </td>
                    <td>{p.updatedAt ? shortDate(p.updatedAt) : "—"}</td>
                    <td>
                      <div className="adm-actions">
                        <button type="button" className="adm-icon-btn" title="Edit" aria-label={`Edit ${p.title}`} onClick={() => setEditor({ policy: p })}>
                          <FiEdit2 />
                        </button>
                        <button
                          type="button"
                          className="adm-icon-btn"
                          title={p.published ? "Unpublish" : "Publish"}
                          aria-label={`${p.published ? "Unpublish" : "Publish"} ${p.title}`}
                          onClick={() => togglePublished(p)}
                        >
                          {p.published ? <FiEyeOff /> : <FiEye />}
                        </button>
                        {p.published ? (
                          <a className="adm-icon-btn" href={`/policies/${p.slug}`} target="_blank" rel="noreferrer" title="View on store" aria-label={`View ${p.title} on store`}>
                            <FiExternalLink />
                          </a>
                        ) : null}
                        <button type="button" className="adm-icon-btn adm-icon-btn--danger" title="Delete" aria-label={`Delete ${p.title}`} onClick={() => remove(p)}>
                          <FiTrash2 />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <Empty>No policies yet. Add one, or start from a template above.</Empty>
        )}
      </Card>

      {editor ? (
        <PolicyEditor
          policy={editor.policy}
          template={editor.template}
          takenSlugs={slugs}
          nextPosition={nextPosition}
          onClose={() => setEditor(null)}
          onSaved={sync}
        />
      ) : null}
    </>
  );
}
