import { lazy, Suspense } from "react";
import { exhibitions } from "../../data/exhibitions";
import "./Exhibitions.css";

const CurvedGallery = lazy(() =>
  import("./CurvedGallery").then((m) => ({ default: m.CurvedGallery }))
);

export function Exhibitions() {
  return (
    <section className="section exhibitions" id="exhibitions">
      <div className="section-head">
        <span className="eyebrow">Portfolio</span>
        <h2>Exhibitions Portfolio</h2>
      </div>

      <div className="exhibitions__curve">
        <Suspense fallback={<div className="curved-gallery curved-gallery--loading" aria-hidden="true" />}>
          <CurvedGallery images={exhibitions} speed={12} gap={10} curve={8} />
        </Suspense>
      </div>
    </section>
  );
}
