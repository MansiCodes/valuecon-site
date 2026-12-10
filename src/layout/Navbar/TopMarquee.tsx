import { brand } from "../../data/brand";

const TEXT = "No2fire is now VALUECON";

function MarqueeItem() {
  return (
    <span className="nav__marquee-item">
      <span className="nav__marquee-text">{TEXT}</span>
      <span className="nav__marquee-logos" aria-hidden="true">
        <img src={`${brand.logoNo2fire}?v=3`} alt="" className="nav__marquee-logo nav__marquee-logo--no2" />
        <span className="nav__marquee-arrow">→</span>
        <img src={`${brand.logoMarquee}?v=3`} alt="" className="nav__marquee-logo nav__marquee-logo--vc" />
      </span>
    </span>
  );
}

export function TopMarquee() {
  // Single repeated sequence duplicated once for seamless -50% scroll
  const items = Array.from({ length: 10 }, (_, i) => i);

  return (
    <div className="nav__marquee" role="status" aria-label={TEXT}>
      <div className="nav__marquee-track">
        {items.map((i) => (
          <MarqueeItem key={`a-${i}`} />
        ))}
        {items.map((i) => (
          <MarqueeItem key={`b-${i}`} />
        ))}
      </div>
    </div>
  );
}
