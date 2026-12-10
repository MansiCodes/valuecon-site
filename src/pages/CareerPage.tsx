import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { CableBackground } from "../shared/CableBackground/CableBackground";
import { contact } from "../data/contact";
import { jobs } from "../data/pages";
import { useReveal } from "../hooks/useReveal";
import "./shared-page.css";

export function CareerPage() {
  useReveal();
  const [type, setType] = useState("All");
  const [workspace, setWorkspace] = useState("All");

  const filtered = useMemo(
    () =>
      jobs.filter(
        (j) =>
          (type === "All" || j.type === type) &&
          (workspace === "All" || j.workspace === workspace)
      ),
    [type, workspace]
  );

  return (
    <main className="page">
      <section className="page-hero">
        <CableBackground />
        <div className="page-hero__inner">
          <span className="eyebrow">Careers at VALUECON</span>
          <h1>Job Listings</h1>
          <p>
            Join a team building certified fire detection, alarm and safety cable
            solutions for critical Indian infrastructure.
          </p>
        </div>
      </section>

      <section className="section page-body reveal-section">
        <div className="filters reveal">
          <label>
            Job Type
            <select value={type} onChange={(e) => setType(e.target.value)} aria-label="Job Type">
              <option>All</option>
              <option>Full Time</option>
            </select>
          </label>
          <label>
            Workspace
            <select
              value={workspace}
              onChange={(e) => setWorkspace(e.target.value)}
              aria-label="Workspace"
            >
              <option>All</option>
              <option>On-Site</option>
            </select>
          </label>
          <button type="button">Search Jobs</button>
        </div>

        <div className="card-grid">
          {filtered.map((job) => (
            <article className="info-card reveal-child" key={job.id} id={job.id}>
              <div className="meta-row">
                <span className="chip">{job.type}</span>
                <span className="chip">{job.workspace}</span>
                <span className="chip">{job.location}</span>
              </div>
              <h3>{job.title}</h3>
              <p>{job.summary}</p>
              <strong>Responsibilities</strong>
              <ul>
                {job.responsibilities.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
              <strong>Requirements</strong>
              <ul>
                {job.requirements.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
              <a
                className="btn btn-primary"
                href={`mailto:${contact.emailBusiness}?subject=${encodeURIComponent(
                  `Application: ${job.title}`
                )}`}
              >
                Apply now
              </a>
            </article>
          ))}
          {!filtered.length && (
            <p className="reveal">No roles match these filters right now.</p>
          )}
        </div>

        <div className="prose-card reveal-scale" style={{ marginTop: "2rem" }}>
          <h3>Don’t see the right role?</h3>
          <p>
            Send your profile to{" "}
            <a href={`mailto:${contact.emailBusiness}`}>{contact.emailBusiness}</a>{" "}
            or reach us on{" "}
            <a href={`tel:+91${contact.phones[0]}`}>{contact.phoneDisplay}</a>.
          </p>
          <Link className="btn btn-ghost" to="/#contact">
            Contact VALUECON
          </Link>
        </div>
      </section>
    </main>
  );
}
