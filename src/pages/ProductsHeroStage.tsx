import { useEffect, useLayoutEffect, useRef, useState, type MouseEvent as ReactMouseEvent } from "react";

const HERO = "/assets/products/hero";

const ITEMS = [
  {
    category: "CABLES",
    title: "Fire Survival Armoured Cable",
    desc: "Fire-rated 2C × 1.5 sq.mm cable for detection loops",
    slug: "fire-survival-armoured-cable",
    img: "/assets/products/valuecon/fire-survival-armoured-cable.png",
  },
  {
    category: "PANELS",
    title: "Intelligent Fire Alarm Control Panel — NF5109",
    desc: "1–4 loops, 48 zones with built-in printer",
    slug: "nf5109-fire-alarm-panel",
    img: `${HERO}/panel-hero.webp`,
  },
  {
    category: "DETECTORS",
    title: "Addressable Smoke Detector — NF5161",
    desc: "Early warning infrared scattering smoke detection",
    slug: "nf5161-addressable-smoke-detector",
    img: `${HERO}/detector-hero.webp`,
  },
  {
    category: "PANELS",
    title: "Combustible Gas Alarm Panel — NF5306",
    desc: "Intelligent bus gas control up to 255 points",
    slug: "nf5306-combustible-gas-alarm-control-panel",
    img: "/assets/products/valuecon/nf5306-combustible-gas-alarm-control-panel.png",
  },
  {
    category: "MODULES",
    title: "Addressable Loop Isolator — NF5260",
    desc: "Isolates a loop segment on fault",
    slug: "nf5260-addressable-loop-isolator",
    img: `${HERO}/module-hero.webp`,
  },
  {
    category: "DEVICES",
    title: "Addressable Sounder Strobe — NF5266",
    desc: "Multi-level filtering sounder / strobe",
    slug: "nf5266-addressable-sounder-strobe-hooter",
    img: `${HERO}/sounder-hero.webp`,
  },
  {
    category: "ASPIRATING SYSTEMS",
    title: "Aspirating Smoke Detector — NF5801",
    desc: "Absolute smoke detection, 2 & 4 pipe models",
    slug: "nf5801-aspirating-smoke-detection-panel",
    img: "/assets/products/catalog/nf5801-aspirating-smoke-detection-panel.cut.webp",
  },
  {
    category: "PANELS",
    title: "Repeater Panel — NF5089",
    desc: "LCD repeater for up to 512 alarm addresses",
    slug: "repeater-panel-nf5089",
    img: "/assets/products/valuecon/nf5089-repeater-panel.png",
  },
] as const;

const TOTAL = ITEMS.length;
/** Slightly faster than the 1.604s video beat */
const STEP_PERIOD = 1.32;
const INITIAL_HOLD_OFFSET = 0.52;
const MOVE_FRACTION = 0.36;
/** After a dot click, brief hold before autoplay resumes */
const CLICK_HOLD_MS = 1200;
/** Center pop: grow then settle */
const POP_MS = 520;
const POP_PEAK = 1.14;

if (typeof window !== "undefined") {
  for (const item of ITEMS) {
    const img = new Image();
    img.src = item.img;
  }
}

function easeOutCubic(t: number) {
  return 1 - Math.pow(1 - t, 3.4);
}

function wrapIndex(n: number) {
  return ((n % TOTAL) + TOTAL) % TOTAL;
}

/** Place timeline mid-hold on item `itemIndex` (cursor integer = itemIndex). */
function timelineForHold(itemIndex: number, localPhase = 0.55) {
  const stepIndex = wrapIndex(itemIndex - 1);
  return (stepIndex + localPhase) * STEP_PERIOD;
}

type CapState = "state-visible" | "state-hidden" | "state-pre-exit";

type Props = {
  /** Opens product overlay (slug + the ring image) when a ring item is clicked. */
  onProductSelect?: (slug: string, image: string) => void;
  /** Keep the centred product frozen (detail card open). */
  frozen?: boolean;
};

export function ProductsHeroStage({ onProductSelect, frozen = false }: Props) {
  const [active, setActive] = useState(0);
  const [capState, setCapState] = useState<CapState>("state-visible");
  const nodeRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const reflectionRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const loopStartRef = useRef<number | null>(null);
  const pauseAccumRef = useRef(0);
  const snapToRef = useRef<number | null>(null);
  const holdUntilRef = useRef<number | null>(null);
  const continuousRef = useRef(0);
  const lastCenterRef = useRef(-1);
  const popStartRef = useRef(0);
  const popIndexRef = useRef(-1);
  const capIndexRef = useRef(-1);
  const capStateRef = useRef<CapState | "">("");
  const dustRef = useRef<HTMLCanvasElement | null>(null);
  const frozenRef = useRef(frozen);
  useLayoutEffect(() => {
    frozenRef.current = frozen;
  }, [frozen]);

  useEffect(() => {
    let raf = 0;
    let dustRaf = 0;
    const canvas = dustRef.current;
    const ctx = canvas?.getContext("2d") ?? null;
    let specks: { x: number; y: number; r: number; vx: number; vy: number; a: number }[] = [];

    const resizeDust = () => {
      if (!canvas) return;
      canvas.width = canvas.offsetWidth || window.innerWidth;
      canvas.height = canvas.offsetHeight || window.innerHeight;
      specks = Array.from({ length: 38 }, () => ({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height * 0.72,
        r: Math.random() * 1.3 + 0.4,
        vx: (Math.random() - 0.5) * 0.12,
        vy: -Math.random() * 0.14 - 0.03,
        a: Math.random() * 0.32 + 0.06,
      }));
    };

    const animateDust = () => {
      if (!ctx || !canvas) return;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (const s of specks) {
        s.x += s.vx;
        s.y += s.vy;
        if (s.y < 0) s.y = canvas.height * 0.72;
        if (s.x < 0) s.x = canvas.width;
        if (s.x > canvas.width) s.x = 0;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 255, 255, ${s.a})`;
        ctx.fill();
      }
      dustRaf = requestAnimationFrame(animateDust);
    };

    resizeDust();
    animateDust();
    window.addEventListener("resize", resizeDust);

    const triggerPop = (index: number, now: number) => {
      if (popIndexRef.current === index && now - popStartRef.current < POP_MS) return;
      popIndexRef.current = index;
      popStartRef.current = now;
    };

    const popBoost = (index: number, now: number) => {
      if (index !== popIndexRef.current) return 1;
      const t = (now - popStartRef.current) / POP_MS;
      if (t <= 0) return 1;
      if (t >= 1) return 1;
      // Rise quickly then settle back to 1
      if (t < 0.28) {
        return 1 + (POP_PEAK - 1) * easeOutCubic(t / 0.28);
      }
      return POP_PEAK + (1 - POP_PEAK) * easeOutCubic((t - 0.28) / 0.72);
    };

    const renderRing = (continuousCursor: number, now: number) => {
      continuousRef.current = continuousCursor;
      const vw = window.innerWidth;
      const vh = Math.min(window.innerHeight, 920);
      const rx = Math.min(vw * 0.42, 700);
      const ry = Math.min(vh * 0.14, 130);
      const xShift = 0;

      let best = 0;
      let bestDepth = -1;

      for (let i = 0; i < TOTAL; i++) {
        const el = nodeRefs.current[i];
        if (!el) continue;

        let diff = (i - continuousCursor) % TOTAL;
        if (diff > TOTAL / 2) diff -= TOTAL;
        if (diff < -TOTAL / 2) diff += TOTAL;

        const theta = (diff / TOTAL) * Math.PI * 2;
        const cosT = Math.cos(theta);
        const sinT = Math.sin(theta);
        const depth = (cosT + 1) * 0.5;
        const x = sinT * rx + xShift;
        const y = -(1 - cosT) * ry;
        let scale = 0.27 + 0.73 * Math.pow(depth, 1.65);
        scale *= popBoost(i, now);
        const blurPx = Math.max(0, (1 - depth) * 2.8 - 0.55);
        const brightness = 0.4 + 0.6 * Math.pow(depth, 1.15);
        const opacity = depth < 0.05 ? 0.52 : 0.72 + 0.28 * depth;
        const zIndex = Math.round(depth * 100);
        const reflectionStrength = Math.max(0, Math.pow(depth, 4.2) * 0.3);

        el.style.zIndex = String(zIndex);
        el.style.opacity = opacity.toFixed(3);
        el.style.filter = `blur(${blurPx.toFixed(2)}px) brightness(${brightness.toFixed(2)})`;
        el.style.transform = `translate3d(calc(-50% + ${x.toFixed(1)}px), calc(-100% + ${y.toFixed(1)}px), 0) scale(${scale.toFixed(4)})`;
        el.classList.toggle("is-active", false);

        const refl = reflectionRefs.current[i];
        if (refl) refl.style.opacity = reflectionStrength.toFixed(3);

        if (depth > bestDepth) {
          bestDepth = depth;
          best = i;
        }
      }

      nodeRefs.current[best]?.classList.add("is-active");

      if (best !== lastCenterRef.current && bestDepth > 0.92) {
        lastCenterRef.current = best;
        triggerPop(best, now);
      }
    };

    const syncTypography = (activeIdx: number, state: CapState) => {
      if (activeIdx !== capIndexRef.current) {
        capIndexRef.current = activeIdx;
        setActive(activeIdx);
      }
      if (state !== capStateRef.current) {
        capStateRef.current = state;
        setCapState(state);
      }
    };

    const resumeFromItem = (itemIndex: number, now: number, localPhase = 0.55) => {
      const cycle = TOTAL * STEP_PERIOD;
      const tLoop = timelineForHold(itemIndex, localPhase) % cycle;
      // Invert: tLoop = ((now - loopStart - pauseAccum)/1000 + INITIAL_HOLD_OFFSET) % cycle
      const elapsed = ((tLoop - INITIAL_HOLD_OFFSET) % cycle + cycle) % cycle;
      loopStartRef.current = now - pauseAccumRef.current - elapsed * 1000;
    };

    let wasFrozen = false;

    const tick = (now: number) => {
      if (loopStartRef.current == null) loopStartRef.current = now;

      // When closing the detail card, resume smoothly from the current centred item (no time-drift jump)
      if (wasFrozen && !frozenRef.current) {
        wasFrozen = false;
        holdUntilRef.current = null;
        resumeFromItem(wrapIndex(Math.round(continuousRef.current)), now, 0.78);
      }
      if (frozenRef.current) wasFrozen = true;

      // Glide toward a clicked product, then hold it
      if (snapToRef.current != null) {
        const target = snapToRef.current;
        const cur = continuousRef.current;
        let diff = (target - cur) % TOTAL;
        if (diff > TOTAL / 2) diff -= TOTAL;
        if (diff < -TOTAL / 2) diff += TOTAL;

        if (Math.abs(diff) < 0.015) {
          continuousRef.current = wrapIndex(target);
          snapToRef.current = null;
          lastCenterRef.current = continuousRef.current;
          triggerPop(continuousRef.current, now);
          // Hold the centred product briefly, then the normal loop continues from here
          holdUntilRef.current = now + CLICK_HOLD_MS;
          resumeFromItem(continuousRef.current, now, 0.5);
          renderRing(continuousRef.current, now);
          syncTypography(continuousRef.current, "state-visible");
        } else {
          const next = wrapIndex(cur + diff * 0.18);
          renderRing(next, now);
          syncTypography(Math.round(next) % TOTAL, "state-hidden");
        }
        raf = requestAnimationFrame(tick);
        return;
      }

      // Hold after click, or freeze while the detail card is open
      if (frozenRef.current || holdUntilRef.current != null) {
        if (frozenRef.current || (holdUntilRef.current != null && now < holdUntilRef.current)) {
          renderRing(continuousRef.current, now);
          syncTypography(wrapIndex(Math.round(continuousRef.current)), "state-visible");
          raf = requestAnimationFrame(tick);
          return;
        }
        // Resume mid-hold so the next transition isn't immediate
        resumeFromItem(wrapIndex(Math.round(continuousRef.current)), now, 0.72);
        holdUntilRef.current = null;
      }

      const cycle = TOTAL * STEP_PERIOD;
      const tLoop =
        ((now - loopStartRef.current - pauseAccumRef.current) / 1000 + INITIAL_HOLD_OFFSET) % cycle;

      const rawStep = tLoop / STEP_PERIOD;
      const stepIndex = Math.floor(rawStep);
      const localPhase = rawStep - stepIndex;

      let moveProgress = 0;
      if (localPhase < MOVE_FRACTION) {
        moveProgress = easeOutCubic(localPhase / MOVE_FRACTION);
      } else {
        moveProgress = 1;
      }

      const continuousCursor = (stepIndex + moveProgress) % TOTAL;
      const targetItemIndex = (stepIndex + 1) % TOTAL;

      if (localPhase < 0.26) {
        syncTypography(targetItemIndex, "state-hidden");
      } else if (localPhase < 0.84) {
        syncTypography(targetItemIndex, "state-visible");
      } else {
        syncTypography(targetItemIndex, "state-pre-exit");
      }

      renderRing(continuousCursor, now);
      raf = requestAnimationFrame(tick);
    };

    renderRing(0, performance.now());
    syncTypography(0, "state-visible");
    triggerPop(0, performance.now());
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      cancelAnimationFrame(dustRaf);
      window.removeEventListener("resize", resizeDust);
    };
  }, []);

  /** Smoothly bring `index` to centre. No-op if that item is already centred and idle. */
  const glideTo = (index: number) => {
    const centre = wrapIndex(Math.round(continuousRef.current));
    if (snapToRef.current == null && !frozenRef.current && holdUntilRef.current == null && index === centre) {
      return;
    }
    if (snapToRef.current == null && frozenRef.current && index === centre) return;
    holdUntilRef.current = null;
    snapToRef.current = index;
  };

  const pickItemAt = (clientX: number, clientY: number) => {
    let best: { i: number; dist: number; z: number } | null = null;
    for (let i = 0; i < TOTAL; i++) {
      const el = nodeRefs.current[i];
      if (!el) continue;
      const img = el.querySelector(".products-hero__body > img");
      const rect = (img ?? el).getBoundingClientRect();
      if (rect.width < 4 || rect.height < 4) continue;
      const cx = (rect.left + rect.right) / 2;
      const cy = (rect.top + rect.bottom) / 2;
      const dist = Math.hypot(clientX - cx, clientY - cy);
      const reach = Math.max(rect.width, rect.height) * 0.52;
      if (dist > reach) continue;
      const z = Number(el.style.zIndex) || 0;
      if (!best || dist < best.dist - 6 || (Math.abs(dist - best.dist) <= 6 && z > best.z)) {
        best = { i, dist, z };
      }
    }
    return best?.i ?? null;
  };

  const onRingClick = (e: ReactMouseEvent<HTMLDivElement>) => {
    const index = pickItemAt(e.clientX, e.clientY);
    if (index == null) return;
    glideTo(index);
    onProductSelect?.(ITEMS[index].slug, ITEMS[index].img);
  };

  const current = ITEMS[active];

  return (
    <div className={`products-hero__stage${frozen ? " is-frozen" : ""}`}>
      <div className="products-hero__bg" aria-hidden="true" />
      <canvas ref={dustRef} className="products-hero__dust" aria-hidden="true" />
      <div className="products-hero__floor-sheen" aria-hidden="true" />
      <span className="products-hero__watermark" aria-hidden="true">
        PRODUCTS
      </span>

      <div className="products-hero__ring" onClick={onRingClick} role="presentation">
        {ITEMS.map((item, i) => (
          <button
            key={item.slug}
            type="button"
            className="products-hero__item"
            tabIndex={-1}
            ref={(el) => {
              nodeRefs.current[i] = el;
            }}
            aria-label={item.title}
          >
            <span className="products-hero__body">
              <span className="products-hero__contact-shadow" aria-hidden="true" />
              <img src={item.img} alt="" draggable={false} loading="eager" decoding="async" />
              <span
                className="products-hero__reflection"
                aria-hidden="true"
                ref={(el) => {
                  reflectionRefs.current[i] = el;
                }}
              >
                <img src={item.img} alt="" draggable={false} />
              </span>
            </span>
          </button>
        ))}
      </div>

      {!frozen ? (
        <div className={`products-hero__caption ${capState}`}>
          <p className="products-hero__tag">{current.category}</p>
          <button
            type="button"
            className="products-hero__title"
            onClick={() => onProductSelect?.(current.slug, current.img)}
          >
            {current.title}
          </button>
          <p className="products-hero__desc">{current.desc}</p>
        </div>
      ) : null}

      <div className="products-hero__dots" role="tablist" aria-label="Product showcase">
        {ITEMS.map((item, i) => (
          <button
            key={item.slug}
            type="button"
            role="tab"
            aria-selected={i === active}
            aria-label={item.title}
            className={`products-hero__dot${i === active ? " is-on" : ""}`}
            onClick={() => {
              glideTo(i);
              if (frozen) onProductSelect?.(item.slug, item.img);
            }}
          />
        ))}
      </div>
    </div>
  );
}
