import { site } from "@/data/content";
import { BookingLink } from "@/components/BookingLink";
import { ContactForm } from "@/components/ContactForm";

export function Contact() {
  return (
    <section id="contact" className="contact">
      <div className="wrap contact-row">
        <div className="contact-side">
          <h2>Let&apos;s build something</h2>
          <p>
            Open to freelance projects, contract work, full-time roles and focused collaborations. Clients and
            recruiters are both welcome.
          </p>
          <BookingLink location="contact" className="btn btn-light" />
          <p>
            <a className="link" href={`mailto:${site.email}`} data-cta="contact">
              {site.email}
            </a>
          </p>
          <p className="contact-links">
            <a className="link" href={site.linkedin} target="_blank" rel="noopener noreferrer">
              LinkedIn
            </a>
            <a className="link" href={site.upwork} target="_blank" rel="noopener noreferrer">
              Upwork
            </a>
            <a className="link" href={site.github} target="_blank" rel="noopener noreferrer">
              GitHub
            </a>
            <a className="link" href={site.cv} download>
              Download CV
            </a>
          </p>
        </div>
        <ContactForm />
      </div>
    </section>
  );
}
