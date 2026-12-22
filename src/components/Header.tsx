import { navLinks, site } from "@/data/content";

export function Header() {
  return (
    <header className="site-header">
      <div className="wrap">
        <a href="#top" className="brand">
          {site.name}
        </a>
        <nav aria-label="Main" className="nav-wide">
          {navLinks.map((l) => (
            <a key={l.href} href={l.href}>
              {l.label}
            </a>
          ))}
          <a href={site.cv} download>
            CV
          </a>
        </nav>
        <details className="menu">
          <summary>Menu</summary>
          <nav aria-label="Main">
            {navLinks.map((l) => (
              <a key={l.href} href={l.href}>
                {l.label}
              </a>
            ))}
            <a href={site.cv} download>
              Download CV
            </a>
          </nav>
        </details>
      </div>
    </header>
  );
}
