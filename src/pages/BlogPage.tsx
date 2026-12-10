import { Link } from "react-router-dom";
import { CableBackground } from "../shared/CableBackground/CableBackground";
import { blogPosts } from "../data/pages";
import { useReveal } from "../hooks/useReveal";
import "./shared-page.css";

export function BlogPage() {
  useReveal();

  return (
    <main className="page">
      <section className="page-hero">
        <CableBackground />
        <div className="page-hero__inner">
          <span className="eyebrow">VALUECON insights</span>
          <h1>Blog</h1>
          <p>
            Practical notes on fire detection, alarm systems and safety technology
            for projects across India.
          </p>
        </div>
      </section>

      <section className="section page-body reveal-section">
        <div className="card-grid">
          {blogPosts.map((post) => (
            <article className="info-card reveal-child" key={post.slug} id={post.slug}>
              <img src={post.image} alt="" loading="lazy" />
              <div className="meta-row">
                <span className="chip">{post.date}</span>
                <span className="chip">{post.readTime}</span>
              </div>
              <h3>{post.title}</h3>
              <p>{post.excerpt}</p>
              <Link className="btn btn-ghost" to={`/blog#${post.slug}`}>
                Read more
              </Link>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
