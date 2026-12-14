import { ArrowRight, ArrowUpRight } from "lucide-react";
import { services } from "@/data/content";
import { Container, SectionHead } from "@/components/ui";
import { BookingLink } from "@/components/BookingLink";

export function Services() {
  return (
    <section id="services" className="py-[var(--section-gap)]">
      <Container>
        <SectionHead
          index="03"
          label="Services"
          title="How I can help"
          description="I work directly with founders and teams, as a freelancer or on contract. You talk to the engineer doing the work."
        />

        <ul className="grid gap-px border border-line bg-line sm:grid-cols-2 lg:grid-cols-3">
          {services.map((s) => {
            const external = s.cta.href.startsWith("http");
            const featured = "featured" in s && s.featured;
            return (
              <li key={s.id} className={`flex flex-col bg-bg p-6 md:p-7 ${featured ? "!bg-accent-dim" : ""}`}>
                {featured ? <p className="mono-label mb-3 !text-accent">Dedicated service</p> : null}
                <h3 className="text-lg font-semibold tracking-tight text-fg">{s.title}</h3>
                <p className="mt-2 flex-1 text-sm leading-relaxed text-fg-muted">{s.description}</p>
                <a
                  href={s.cta.href}
                  {...(external ? { "data-xsite": "", "data-cta": "services_ai" } : {})}
                  className="link-accent mt-5 inline-flex items-center gap-1.5 text-sm font-medium"
                >
                  {s.cta.label}
                  {external ? (
                    <ArrowUpRight size={14} strokeWidth={1.75} aria-hidden />
                  ) : (
                    <ArrowRight size={14} strokeWidth={1.75} aria-hidden />
                  )}
                </a>
              </li>
            );
          })}
        </ul>

        <div className="mt-8 flex flex-col gap-4 border border-dashed border-line-strong p-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-fg-muted">
            <span className="font-medium text-fg">Not sure where to start?</span>{" "}
            Tell me what you&apos;re trying to do.
          </p>
          <div className="flex flex-wrap gap-3">
            <BookingLink location="services" />
            <a href="#contact" className="btn btn-line">
              Send project details
            </a>
          </div>
        </div>
      </Container>
    </section>
  );
}
