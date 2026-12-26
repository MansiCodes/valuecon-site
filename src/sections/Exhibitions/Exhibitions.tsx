import { lazy, Suspense, useState } from "react";
import { exhibitions } from "../../data/exhibitions";
import "./Exhibitions.css";

const CurvedGallery = lazy(() =>
  import("./CurvedGallery").then((m) => ({ default: m.CurvedGallery }))
);

/** Plain scrolling strip shown straight away while the 3D gallery (three.js) loads. */
function ExhibitStrip({ images }: { images: string[] }) {
  return (
    <div className="exhibit-strip" aria-hidden="true">
      <div className="exhibit-strip__track">
        {[...images, ...images].map((src, i) => (
          <img key={i} src={src} alt="" decoding="async" />
        ))}
      </div>
    </div>
  );
}

export function Exhibitions() {
  const [ready, setReady] = useState(false);

  return (
    <section className="section exhibitions" id="exhibitions">
      <div className="section-head">
        <span className="eyebrow">Portfolio</span>
        <h2>Exhibitions Portfolio</h2>
      </div>

      <div className="exhibitions__curve">
        {ready ? null : <ExhibitStrip images={exhibitions} />}
        <Suspense fallback={null}>
          <CurvedGallery images={exhibitions} speed={12} gap={10} curve={8} onReady={() => setReady(true)} />
        </Suspense>
      </div>
    </section>
  );
}
