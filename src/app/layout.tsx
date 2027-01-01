import type { Metadata } from "next";
import localFont from "next/font/local";
import { experience, site } from "@/data/content";
import { Tracking } from "@/components/Tracking";
import "./globals.css";

const host = localFont({
  src: "../fonts/host-grotesk-latin-wght-normal.woff2",
  variable: "--font-host",
  weight: "300 800",
  display: "swap",
});

const title = `${site.name} — ${site.title}`;

export const metadata: Metadata = {
  title,
  description: site.description,
  metadataBase: new URL(site.url),
  alternates: { canonical: "/" },
  authors: [{ name: site.name, url: site.url }],
  openGraph: {
    title,
    description: site.tagline,
    url: "/",
    siteName: site.name,
    type: "profile",
    locale: "en_US",
  },
  twitter: { card: "summary", title, description: site.tagline },
};

const personJsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  "@id": `${site.url}/#person`,
  name: site.name,
  jobTitle: site.title,
  url: `${site.url}/`,
  email: `mailto:${site.email}`,
  sameAs: [site.linkedin, site.github, site.upwork],
  alumniOf: { "@type": "CollegeOrUniversity", name: "University of Skikda" },
  worksFor: { "@type": "Organization", name: experience[0].company },
  knowsAbout: [
    "Full-stack web development",
    "Backend and API engineering",
    "Database design",
    "ERP systems",
    "AI agents",
    "Retrieval-augmented generation",
    "Django",
    "Angular",
    "React",
    "Next.js",
    "PostgreSQL",
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={host.variable}
      data-scroll-behavior="smooth"
    >
      <body>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd) }}
        />
        {children}
        <Tracking />
      </body>
    </html>
  );
}
