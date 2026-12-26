import { FiEdit2, FiExternalLink, FiEye, FiEyeOff, FiRotateCcw, FiTrash2 } from "react-icons/fi";
import type { ProductOverride } from "../../../data/pages";
import { PERMISSIONS } from "../../access/permissions";
import { usePermissions } from "../../hooks/usePermissions";
import { productStatus } from "../../lib/catalogue";

export function ProductRowActions({
  product: p,
  edited,
  onEdit,
  onToggleActive,
  onReset,
  onDelete,
}: {
  product: ProductOverride;
  edited: boolean;
  onEdit: () => void;
  onToggleActive: () => void;
  onReset: () => void;
  onDelete: () => void;
}) {
  const { can } = usePermissions();
  const canWrite = can(PERMISSIONS.PRODUCTS_WRITE);
  const canDelete = can(PERMISSIONS.PRODUCTS_DELETE);

  if (p.deleted) {
    return canWrite ? (
      <button type="button" className="adm-btn adm-btn--sm" onClick={onReset}>
        <FiRotateCcw /> Restore
      </button>
    ) : null;
  }

  return (
    <>
      {productStatus(p) === "live" ? (
        <a className="adm-icon-btn" href={`/products/${p.slug}`} target="_blank" rel="noreferrer" title="View on store">
          <FiExternalLink />
        </a>
      ) : null}
      {canWrite ? (
        <>
          <button type="button" className="adm-icon-btn" title="Edit" onClick={onEdit}>
            <FiEdit2 />
          </button>
          <button
            type="button"
            className="adm-icon-btn"
            title={p.active === false ? "Show on store" : "Hide from store"}
            onClick={onToggleActive}
          >
            {p.active === false ? <FiEye /> : <FiEyeOff />}
          </button>
          {edited ? (
            <button type="button" className="adm-icon-btn" title="Reset to original" onClick={onReset}>
              <FiRotateCcw />
            </button>
          ) : null}
        </>
      ) : null}
      {canDelete ? (
        <button type="button" className="adm-icon-btn adm-icon-btn--danger" title="Delete" onClick={onDelete}>
          <FiTrash2 />
        </button>
      ) : null}
    </>
  );
}
