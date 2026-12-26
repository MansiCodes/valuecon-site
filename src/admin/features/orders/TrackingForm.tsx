import { useState, type FormEvent } from "react";
import { FiSend } from "react-icons/fi";
import { adminApi, type AdminOrder } from "../../../api/client";
import { ORDER_STATUS_LABEL } from "../../lib/labels";

/** Superadmin form to move an order along, leave a note for the customer and attach courier details. */
export function TrackingForm({
  order,
  statuses,
  onUpdated,
}: {
  order: AdminOrder;
  statuses: string[];
  onUpdated: (order: AdminOrder) => void;
}) {
  const [status, setStatus] = useState(order.status);
  const [seenStatus, setSeenStatus] = useState(order.status);
  if (order.status !== seenStatus) {
    setSeenStatus(order.status);
    setStatus(order.status);
  }
  const [note, setNote] = useState("");
  const [tracking, setTracking] = useState({
    courier: order.tracking?.courier || "",
    number: order.tracking?.number || "",
    url: order.tracking?.url || "",
    eta: order.tracking?.eta || "",
  });
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);

  const set = (key: keyof typeof tracking, value: string) => setTracking((t) => ({ ...t, [key]: value }));

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setMessage(null);
    try {
      const { order: updated } = await adminApi.updateOrder(order.orderId, { status, note, tracking });
      onUpdated(updated);
      setNote("");
      setMessage({ ok: true, text: "Saved. The customer sees this on their Orders page." });
    } catch (err) {
      setMessage({ ok: false, text: (err as Error).message });
    } finally {
      setBusy(false);
    }
  };

  return (
    <form className="adm-track-form" onSubmit={submit}>
      <h3>Update tracking</h3>
      <div className="adm-form adm-form--flush">
        <label className="adm-field">
          <span>Status</span>
          <select className="adm-select" value={status} onChange={(e) => setStatus(e.target.value)}>
            {statuses.map((s) => (
              <option key={s} value={s}>
                {ORDER_STATUS_LABEL[s] || s}
              </option>
            ))}
          </select>
        </label>
        <label className="adm-field">
          <span>Expected delivery</span>
          <input type="date" value={tracking.eta} onChange={(e) => set("eta", e.target.value)} />
        </label>
        <label className="adm-field">
          <span>Courier</span>
          <input value={tracking.courier} onChange={(e) => set("courier", e.target.value)} placeholder="e.g. Delhivery, Blue Dart" />
        </label>
        <label className="adm-field">
          <span>Tracking / AWB number</span>
          <input value={tracking.number} onChange={(e) => set("number", e.target.value)} />
        </label>
        <label className="adm-field adm-field--full">
          <span>Tracking link</span>
          <input type="url" value={tracking.url} onChange={(e) => set("url", e.target.value)} placeholder="https://…" />
        </label>
        <label className="adm-field adm-field--full">
          <span>Note for the customer (optional)</span>
          <textarea rows={2} value={note} onChange={(e) => setNote(e.target.value)} placeholder="e.g. Dispatched from our Noida warehouse" />
        </label>
      </div>
      {message ? <p className={message.ok ? "adm-form-ok" : "adm-form-error"}>{message.text}</p> : null}
      <button type="submit" className="adm-btn adm-btn--primary" disabled={busy}>
        <FiSend /> {busy ? "Saving…" : "Save update"}
      </button>
    </form>
  );
}
