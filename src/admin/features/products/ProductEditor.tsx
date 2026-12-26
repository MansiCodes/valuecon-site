import { useState, type FormEvent } from "react";
import { FiUpload } from "react-icons/fi";
import { adminApi } from "../../../api/client";
import type { ProductOverride } from "../../../data/pages";
import { ComboBox } from "../../components/ComboBox";
import { Modal } from "../../components/Modal";
import { slugify } from "../../lib/format";
import { draftToProduct, toDraft, type ProductDraft } from "./productDraft";

const IMAGE_TYPES = "image/png,image/jpeg,image/webp,image/gif";

function readFile(file: File) {
  return new Promise<string>((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(String(r.result));
    r.onerror = () => reject(new Error("Could not read the file"));
    r.readAsDataURL(file);
  });
}

/** Add / edit product dialog. `product` undefined = new product. */
export function ProductEditor({
  product,
  catalogue,
  categories,
  onClose,
  onSaved,
}: {
  product?: ProductOverride;
  catalogue: { id: string; slug: string }[];
  categories: string[];
  onClose: () => void;
  onSaved: () => Promise<void>;
}) {
  const [draft, setDraft] = useState<ProductDraft>(() => toDraft(product));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const set = <K extends keyof ProductDraft>(key: K, value: ProductDraft[K]) => setDraft((d) => ({ ...d, [key]: value }));

  const upload = async (file: File | undefined, target: "image" | "gallery") => {
    if (!file) return;
    setError("");
    setBusy(true);
    try {
      const { url } = await adminApi.upload(await readFile(file));
      setDraft((d) => (target === "image" ? { ...d, image: url } : { ...d, gallery: [d.gallery.trim(), url].filter(Boolean).join("\n") }));
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  };

  const save = async (e: FormEvent) => {
    e.preventDefault();
    const result = draftToProduct(draft, catalogue);
    if ("error" in result) return setError(result.error);
    setBusy(true);
    setError("");
    try {
      await adminApi.saveProduct(result.product);
      await onSaved();
      onClose();
    } catch (err) {
      setError((err as Error).message);
      setBusy(false);
    }
  };

  return (
    <Modal
      title={draft.isNew ? "Add product" : "Edit product"}
      onClose={onClose}
      busy={busy}
      onSubmit={save}
      footer={
        <>
          <button type="button" className="adm-btn" onClick={onClose} disabled={busy}>
            Cancel
          </button>
          <button type="submit" className="adm-btn adm-btn--primary" disabled={busy}>
            {busy ? "Saving…" : draft.isNew ? "Add product" : "Save changes"}
          </button>
        </>
      }
    >
      <div className="adm-form">
        <label className="adm-field adm-field--full">
          <span>Title *</span>
          <input value={draft.title} onChange={(e) => set("title", e.target.value)} required maxLength={200} />
        </label>
        <label className="adm-field">
          <span>Category *</span>
          <ComboBox value={draft.category} onChange={(v) => set("category", v)} options={categories} placeholder="Pick or type a category" required />
        </label>
        <label className="adm-field">
          <span>URL slug</span>
          <input value={draft.slug} onChange={(e) => set("slug", e.target.value)} placeholder={slugify(draft.title) || "auto from title"} />
        </label>
        <label className="adm-field">
          <span>Price (₹)</span>
          <input type="number" min={0} value={draft.price} onChange={(e) => set("price", e.target.value)} placeholder="Empty = price on request" />
        </label>
        <label className="adm-field">
          <span>Stock</span>
          <input type="number" min={0} value={draft.stock} onChange={(e) => set("stock", e.target.value)} placeholder="Empty = not tracked" />
        </label>
        <label className="adm-field adm-field--full">
          <span>Description *</span>
          <textarea rows={4} value={draft.description} onChange={(e) => set("description", e.target.value)} required />
        </label>
        <label className="adm-field adm-field--full">
          <span>Key features (one per line)</span>
          <textarea rows={5} value={draft.features} onChange={(e) => set("features", e.target.value)} />
        </label>

        <div className="adm-field adm-field--full">
          <span>Main image *</span>
          <div className="adm-image-row">
            {draft.image ? <img src={draft.image} alt="" /> : <span className="adm-prod__ph" />}
            <input
              value={draft.image}
              onChange={(e) => set("image", e.target.value)}
              placeholder="/assets/products/… or https://…"
              aria-label="Main image URL"
            />
            <label className="adm-btn adm-btn--sm">
              <FiUpload /> Upload
              <input type="file" accept={IMAGE_TYPES} hidden onChange={(e) => upload(e.target.files?.[0], "image")} />
            </label>
          </div>
        </div>
        <div className="adm-field adm-field--full">
          <span>Gallery images (one URL per line)</span>
          <textarea rows={3} value={draft.gallery} onChange={(e) => set("gallery", e.target.value)} aria-label="Gallery image URLs" />
          <label className="adm-btn adm-btn--sm adm-self-start">
            <FiUpload /> Upload to gallery
            <input type="file" accept={IMAGE_TYPES} hidden onChange={(e) => upload(e.target.files?.[0], "gallery")} />
          </label>
        </div>
        <label className="adm-field adm-field--full">
          <span>Video URL (optional)</span>
          <input value={draft.video} onChange={(e) => set("video", e.target.value)} placeholder="/assets/videos/… or https://…" />
        </label>
        <label className="adm-check adm-field--full">
          <input type="checkbox" checked={draft.active} onChange={(e) => set("active", e.target.checked)} />
          Visible on the store
        </label>
      </div>
      <p className="adm-muted adm-form-note">* Required. Price empty means “price on request” (customers send an enquiry).</p>
      {error ? <p className="adm-form-error">{error}</p> : null}
    </Modal>
  );
}
