import { useState, type FormEvent } from "react";
import { adminApi, type Policy } from "../../../api/client";
import { PolicyText } from "../../../shared/PolicyText/PolicyText";
import { Modal } from "../../components/Modal";
import { Segmented } from "../../components/Segmented";
import { slugify } from "../../lib/format";
import type { PolicyTemplate } from "./templates";

const MODES = [
  ["write", "Write"],
  ["preview", "Preview"],
] as const;

/** Add / edit a store policy. `policy` undefined = new policy, optionally prefilled from a template. */
export function PolicyEditor({
  policy,
  template,
  takenSlugs,
  nextPosition,
  onClose,
  onSaved,
}: {
  policy?: Policy;
  template?: PolicyTemplate;
  takenSlugs: string[];
  nextPosition: number;
  onClose: () => void;
  onSaved: () => Promise<void>;
}) {
  const start = policy || template;
  const [title, setTitle] = useState(start?.title || "");
  const [slug, setSlug] = useState(start?.slug || "");
  const [summary, setSummary] = useState(start?.summary || "");
  const [content, setContent] = useState(start?.content || "");
  const [published, setPublished] = useState(policy ? policy.published : true);
  const [position, setPosition] = useState(String(policy?.position ?? nextPosition));
  const [mode, setMode] = useState<(typeof MODES)[number][0]>("write");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const save = async (e: FormEvent) => {
    e.preventDefault();
    const finalSlug = slugify(slug || title);
    if (!title.trim()) return setError("Title is required");
    if (!finalSlug) return setError("URL slug is required");
    if (finalSlug !== policy?.slug && takenSlugs.includes(finalSlug)) return setError("Another policy already uses this URL");
    setBusy(true);
    setError("");
    try {
      const body = { title, summary, content, published, position: Number(position) || 0 };
      await adminApi.savePolicy(policy?.slug || finalSlug, policy ? { ...body, newSlug: finalSlug } : body);
      await onSaved();
      onClose();
    } catch (err) {
      setError((err as Error).message);
      setBusy(false);
    }
  };

  return (
    <Modal
      title={policy ? "Edit policy" : "Add policy"}
      onClose={onClose}
      busy={busy}
      onSubmit={save}
      footer={
        <>
          <button type="button" className="adm-btn" onClick={onClose} disabled={busy}>
            Cancel
          </button>
          <button type="submit" className="adm-btn adm-btn--primary" disabled={busy}>
            {busy ? "Saving…" : policy ? "Save changes" : "Add policy"}
          </button>
        </>
      }
    >
      <div className="adm-form">
        <label className="adm-field adm-field--full">
          <span>Title *</span>
          <input value={title} onChange={(e) => setTitle(e.target.value)} required maxLength={120} />
        </label>
        <label className="adm-field">
          <span>URL slug</span>
          <input value={slug} onChange={(e) => setSlug(e.target.value)} placeholder={slugify(title) || "auto from title"} />
          <small className="adm-muted">/policies/{slugify(slug || title) || "…"}</small>
        </label>
        <label className="adm-field">
          <span>Order in list</span>
          <input type="number" min={0} max={999} value={position} onChange={(e) => setPosition(e.target.value)} />
        </label>
        <label className="adm-field adm-field--full">
          <span>Short summary</span>
          <input value={summary} onChange={(e) => setSummary(e.target.value)} maxLength={300} placeholder="One line shown in the policies list" />
        </label>
        <div className="adm-field adm-field--full">
          <div className="adm-field__row">
            <span>Content</span>
            <Segmented small label="Editor mode" value={mode} options={MODES} onChange={setMode} />
          </div>
          {mode === "write" ? (
            <>
              <textarea rows={14} value={content} onChange={(e) => setContent(e.target.value)} aria-label="Policy content" />
              <small className="adm-muted">Start a line with “## ” for a heading and “- ” for a bullet. Leave a blank line between paragraphs.</small>
            </>
          ) : (
            <div className="adm-policy-preview">
              {content.trim() ? <PolicyText content={content} /> : <p className="adm-muted">Nothing written yet.</p>}
            </div>
          )}
        </div>
        <label className="adm-check adm-field--full">
          <input type="checkbox" checked={published} onChange={(e) => setPublished(e.target.checked)} />
          Published (visible to customers)
        </label>
      </div>
      {error ? <p className="adm-form-error">{error}</p> : null}
    </Modal>
  );
}
