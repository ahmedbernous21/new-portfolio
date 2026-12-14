import { Download } from "lucide-react";
import { site } from "@/data/content";
import { Container, SectionHead } from "@/components/ui";
import { IconGithub, IconLinkedin } from "@/components/icons";
import { BookingLink } from "@/components/BookingLink";
import { ContactForm } from "@/components/ContactForm";

export function Contact() {
  return (
    <section id="contact" className="py-[var(--section-gap)]">
      <Container>
        <div className="border-t border-line pt-16 md:pt-24">
          <SectionHead
            index="07"
            label="Contact"
            title="Let's build something"
            description="Open to freelance projects, contract work, full-time roles and focused collaborations. Clients and recruiters are both welcome."
          />

          <div className="grid gap-10 lg:grid-cols-12 lg:gap-12">
            <div className="space-y-8 lg:col-span-5">
              <BookingLink
                location="contact"
                fallback={null}
                className="group block border border-line-strong bg-bg-elevated p-6 transition-colors hover:border-accent"
              >
                <span className="mono-label block !text-accent">Talk it through</span>
                <span className="mt-2 block text-lg font-semibold tracking-tight text-fg">
                  Book a free 20-minute call
                </span>
                <span className="mt-1 block text-sm leading-relaxed text-fg-muted">
                  Pick a time that suits you. You&apos;ll get a confirmation email and can reschedule or cancel from it.
                </span>
                <span className="btn btn-accent mt-5">Choose a time</span>
              </BookingLink>

              <div>
                <p className="mono-label mb-3">Or reach me directly</p>
                <a
                  href={`mailto:${site.email}`}
                  data-cta="contact"
                  className="text-lg font-medium text-fg underline decoration-line-strong underline-offset-4 hover:decoration-accent"
                >
                  {site.email}
                </a>
                <div className="mt-5 flex flex-wrap gap-3">
                  <a href={site.linkedin} target="_blank" rel="noopener noreferrer" className="btn btn-line">
                    <IconLinkedin width={15} height={15} />
                    LinkedIn
                  </a>
                  <a href={site.upwork} target="_blank" rel="noopener noreferrer" className="btn btn-line">
                    Upwork
                  </a>
                  <a href={site.github} target="_blank" rel="noopener noreferrer" className="btn btn-line">
                    <IconGithub width={15} height={15} />
                    GitHub
                  </a>
                  <a href={site.cv} download className="btn btn-line">
                    <Download size={15} strokeWidth={1.75} aria-hidden />
                    Download CV
                  </a>
                </div>
              </div>
            </div>

            <div className="lg:col-span-7">
              <ContactForm />
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
