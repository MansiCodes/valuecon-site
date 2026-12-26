import { useState } from "react";
import { FiCheck, FiExternalLink, FiTruck, FiXCircle } from "react-icons/fi";
import type { ApiOrder } from "../../api/client";
import {
  formatEta,
  hasTracking,
  isClosed,
  ORDER_STATUS_MESSAGE,
  orderTimeline,
  statusLabel,
  TRACK_STEPS,
  trackStep,
} from "../../shop/orderTracking";
import "./OrderTracker.css";

const when = (d: string) =>
  new Date(d).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });

/** Order progress, courier details and update history. Used on the customer's Orders page and in the admin. */
export function OrderTracker({ order, defaultOpen = false }: { order: ApiOrder; defaultOpen?: boolean }) {
  const [open, setOpen] = useState(defaultOpen);
  const step = trackStep(order.status);
  const timeline = orderTimeline(order);
  const t = order.tracking;

  return (
    <div className="otrack">
      <p className="otrack__message">{ORDER_STATUS_MESSAGE[order.status || "placed"]}</p>

      {isClosed(order.status) ? (
        <div className="otrack__closed">
          <FiXCircle aria-hidden="true" /> {statusLabel(order.status)}
        </div>
      ) : (
        <ol className="otrack__steps" aria-label={`Order status: ${statusLabel(order.status)}`}>
          {TRACK_STEPS.map((s, i) => (
            <li key={s.key} className={i < step ? "is-done" : i === step ? "is-current" : undefined}>
              <span className="otrack__dot" aria-hidden="true">
                {i <= step ? <FiCheck /> : null}
              </span>
              <span className="otrack__label">{s.label}</span>
            </li>
          ))}
        </ol>
      )}

      {hasTracking(order) && t ? (
        <div className="otrack__ship">
          <FiTruck aria-hidden="true" />
          <div>
            <strong>{t.courier || "Courier"}</strong>
            {t.number ? <span>Tracking no. {t.number}</span> : null}
            {t.eta ? <span>Expected by {formatEta(t.eta)}</span> : null}
          </div>
          {t.url ? (
            <a className="otrack__link" href={t.url} target="_blank" rel="noreferrer">
              Track shipment <FiExternalLink aria-hidden="true" />
            </a>
          ) : null}
        </div>
      ) : null}

      <button type="button" className="otrack__toggle" aria-expanded={open} onClick={() => setOpen((v) => !v)}>
        {open ? "Hide updates" : `View updates (${timeline.length})`}
      </button>
      {open ? (
        <ul className="otrack__history">
          {timeline.map((e, i) => (
            <li key={`${e.at}-${i}`}>
              <strong>{statusLabel(e.status)}</strong>
              <time dateTime={e.at}>{when(e.at)}</time>
              {e.note ? <p>{e.note}</p> : null}
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
