import { site } from "@/data/content";
import { CookieSettingsButton } from "@/components/Tracking";

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="wrap">
        <p>
          © {new Date().getFullYear()} {site.name}. The map is Algeria and the dunes spell{" "}
          <span lang="ar" dir="rtl">
            أحمد
          </span>
          , Ahmed.
        </p>
        <nav aria-label="Elsewhere">
          <a href={site.aiService} data-xsite="">
            AI app service
          </a>
          <CookieSettingsButton />
        </nav>
      </div>
    </footer>
  );
}
