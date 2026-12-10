import { aboutIso, aboutParagraphs } from "../../data/about";
import { highlightImportant } from "../../shared/highlightImportant";
import "./About.css";

export function About() {
  return (
    <section className="section about" id="about">
      <div className="about__layout">
        <div className="about__copy">
          <span className="eyebrow">About VALUECON</span>
          <h2>Certified safety. Intelligent innovation.</h2>
          {aboutParagraphs.map((p) => (
            <p key={p.slice(0, 24)}>{highlightImportant(p)}</p>
          ))}
        </div>
        <aside className="about__panel">
          <h3>ISO 9001:2015</h3>
          <p>{highlightImportant(aboutIso)}</p>
          <div className="about__badges">
            <span>LPCB</span>
            <span>EN54</span>
            <span>CE</span>
            <span>FSAI</span>
            <span>STQC</span>
            <span>RDSO</span>
          </div>
        </aside>
      </div>
    </section>
  );
}
