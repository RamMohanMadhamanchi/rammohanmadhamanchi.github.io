import { Archivo, IBM_Plex_Mono, IBM_Plex_Sans } from "next/font/google";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { Cursor } from "@/components/interactive/Cursor";
import { Providers } from "@/components/system/Providers";
import "./case.css";

const archivo = Archivo({
  variable: "--font-archivo",
  subsets: ["latin"],
  axes: ["wdth"],
  display: "swap",
});

const plexSans = IBM_Plex_Sans({
  variable: "--font-plex-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  display: "swap",
});

const plexMono = IBM_Plex_Mono({
  variable: "--font-plex-mono",
  subsets: ["latin"],
  weight: ["400", "500"],
  display: "swap",
});

// Links between here and the home page are plain <a> tags on purpose: a full page
// load keeps this stylesheet off the home page.
export default function CaseLayout({ children }) {
  return (
    <div
      className={`${archivo.variable} ${plexSans.variable} ${plexMono.variable} case min-h-dvh bg-ink font-sans text-paper`}
    >
      <noscript>
        <style>{`[style*="opacity:0"],[style*="opacity: 0"]{opacity:1!important;transform:none!important}`}</style>
      </noscript>
      <a
        href="#main"
        className="label sr-only bg-signal px-4 py-3 text-ink focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100]"
      >
        Skip to content
      </a>
      <Providers>
        <Header />
        <main id="main" tabIndex={-1} className="outline-none">
          {children}
        </main>
        <Footer />
        <Cursor />
      </Providers>
    </div>
  );
}
