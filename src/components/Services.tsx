import { services } from "@/data/content";
import { BookingLink } from "@/components/BookingLink";

export function Services() {
  return (
    <section id="services" className="wrap section">
      <h2 className="big">How I can help</h2>
      <p className="lead">
        I work directly with founders and teams, as a freelancer or on contract. You talk to the engineer doing the work.
      </p>
      <ul className="services">
        {services.map((s) => {
          const external = s.cta.href.startsWith("http");
          return (
            <li key={s.id} className={"featured" in s && s.featured ? "featured" : undefined}>
              <h3>{s.title}</h3>
              <p>{s.description}</p>
              <a className="link" href={s.cta.href} {...(external ? { "data-xsite": "", "data-cta": "services_ai" } : {})}>
                {s.cta.label}
              </a>
            </li>
          );
        })}
      </ul>
      <p className="lead">Not sure where to start? Tell me what you&apos;re trying to do.</p>
      <BookingLink location="services" className="btn btn-solid" />
    </section>
  );
}
