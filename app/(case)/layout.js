import { site } from "@/content/site";
import { usableHref } from "@/lib/content";
import { CaseMotion } from "@/components/case/CaseMotion";
import "./case.css";

// Links between here and the home page are plain <a> tags on purpose: a full page
// load keeps this stylesheet off the home page.
export default function CaseLayout({ children }) {
  return (
    <>
      <a className="skip" href="#main">
        Skip to content
      </a>
      {children}
      <footer>
        <p>{site.name}</p>
        <nav aria-label="Elsewhere">
          {site.links
            .filter((l) => usableHref(l.href))
            .map((l) => (
              <a key={l.label} href={l.href}>
                {l.label}
              </a>
            ))}
        </nav>
      </footer>
      <CaseMotion />
    </>
  );
}
