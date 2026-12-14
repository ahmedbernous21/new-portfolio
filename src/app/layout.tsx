import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { experience, site } from "@/data/content";
import { Tracking } from "@/components/Tracking";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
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
      className={`${geistSans.variable} ${geistMono.variable} h-full scroll-smooth`}
    >
      <body className="min-h-full flex flex-col font-sans antialiased">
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
