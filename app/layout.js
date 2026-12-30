import { Hanken_Grotesk } from "next/font/google";
import { education, site } from "@/content/site";
import { isPlaceholder } from "@/lib/content";

// Shared by every page. Styles are not: the home page and the case studies each load their own.
const hanken = Hanken_Grotesk({
  variable: "--font-hanken",
  subsets: ["latin"],
  display: "block",
});

const title = `${site.name}, ${site.currentTitle}`;

export const metadata = {
  metadataBase: new URL(site.url),
  title: { default: title, template: `%s — ${site.name}` },
  description: site.description,
  applicationName: site.name,
  authors: [{ name: site.name, url: site.url }],
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    url: site.url,
    siteName: site.name,
    title,
    description: site.description,
    locale: "en",
    images: [{ url: "/og.jpg", width: 1200, height: 630, alt: title }],
  },
  twitter: { card: "summary_large_image", title, description: site.description, images: ["/og.jpg"] },
};

export const viewport = {
  themeColor: "#000000",
  colorScheme: "dark",
};

const personJsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: site.name,
  ...(isPlaceholder(site.currentTitle) ? {} : { jobTitle: site.currentTitle }),
  worksFor: { "@type": "Organization", name: site.currentOrg },
  alumniOf: { "@type": "CollegeOrUniversity", name: education.institution },
  knowsAbout: ["Data engineering", "AI", "Multi-agent orchestration", "ETL", "Mechanical engineering"],
  url: site.url,
  image: `${site.url}/img/ram.webp`,
  sameAs: site.links.map((l) => l.href).filter((href) => href.startsWith("http")),
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning className={hanken.variable}>
      <body>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd) }}
        />
        {children}
      </body>
    </html>
  );
}
