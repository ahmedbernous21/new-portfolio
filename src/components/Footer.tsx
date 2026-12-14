import { site } from "@/data/content";
import { Container } from "@/components/ui";
import { CookieSettingsButton } from "@/components/Tracking";

export function Footer() {
  return (
    <footer className="border-t border-line py-8">
      <Container className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-fg-muted">
          © {new Date().getFullYear()} {site.name} · {site.title}
        </p>
        <nav aria-label="Elsewhere" className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-fg-faint">
          <a href={site.aiService} data-xsite="" className="hover:text-fg">
            AI app service
          </a>
          <a href={site.linkedin} target="_blank" rel="noopener noreferrer" className="hover:text-fg">
            LinkedIn
          </a>
          <a href={site.upwork} target="_blank" rel="noopener noreferrer" className="hover:text-fg">
            Upwork
          </a>
          <a href={site.github} target="_blank" rel="noopener noreferrer" className="hover:text-fg">
            GitHub
          </a>
          <CookieSettingsButton />
        </nav>
      </Container>
    </footer>
  );
}
