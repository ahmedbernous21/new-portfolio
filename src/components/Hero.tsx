import { site } from "@/data/content";
import { BookingLink } from "@/components/BookingLink";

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
            <div className="actions">
              <a href="#work" className="btn btn-solid">
                See my work
              </a>
              <BookingLink location="hero" className="btn btn-line">
                Book a free 20-minute call
              </BookingLink>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
