import { certRow1, certRow2 } from "../../data/certifications";
import "./Certifications.css";

function TickerRow({
  items,
  direction,
}: {
  items: string[];
  direction: "ltr" | "rtl";
}) {
  const loop = [...items, ...items];
  return (
    <div className={`ticker ticker--${direction}`} aria-hidden="true">
      <div className="ticker__track">
        {loop.map((src, i) => (
          <div className="ticker__item" key={`${src}-${i}`}>
            <img src={src} alt="" loading="eager" decoding="async" />
          </div>
        ))}
      </div>
    </div>
  );
}

export function Certifications() {
  return (
    <section className="section certs" id="certifications">
      <div className="section-head">
        <span className="eyebrow">Trusted standards</span>
        <h2>Our Approvals & Certifications</h2>
        <p>
          Preserved approvals and certification marks from our manufacturing
          credentials — LPCB, EN54, CE, FSAI, STQC and more.
        </p>
      </div>

      <div className="certs__rows">
        <TickerRow items={certRow1} direction="ltr" />
        <TickerRow items={certRow2} direction="rtl" />
      </div>
    </section>
  );
}
