import { site, testimonials } from "@/data/content";

export function Testimonials() {
  return (
    <section id="recommendations" className="recs">
      <div className="wrap section">
        <h2 className="big">People I&apos;ve worked with</h2>
        <div className="rec-list">
          {testimonials.map((t) => (
            <figure key={t.id}>
              <blockquote>
                <p>&ldquo;{t.excerpt}&rdquo;</p>
              </blockquote>
              <figcaption>
                <strong>{t.author}</strong>
                <span>
                  {t.role}, {t.company}
                </span>
                <span>{t.relation.replace(" · ", ", ")}</span>
              </figcaption>
              <details className="more">
                <summary>Full recommendation</summary>
                <p>{t.quote}</p>
              </details>
            </figure>
          ))}
        </div>
        <p>
          <a className="link" href={site.linkedinRecommendations} target="_blank" rel="noopener noreferrer">
            Read them on LinkedIn<span className="sr-only"> (opens in a new tab)</span>
          </a>
        </p>
      </div>
    </section>
  );
}
