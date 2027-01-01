import { site } from "@/data/content";

export function Hero() {
  return (
    <section id="top" className="hero">
      <div className="hero-foot">
        <div className="wrap hero-row">
          <h1>{site.name}</h1>
          <div className="hero-side">
            <p>
              {site.title}. {site.tagline}
            </p>
            <p className="quiet">{site.availability}</p>
            <div className="actions">
              <a href="#work" className="btn btn-solid">
                See my work
              </a>
              <a href={site.cv} download className="btn btn-line">
                Download CV
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
