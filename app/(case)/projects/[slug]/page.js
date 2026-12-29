/* eslint-disable @next/next/no-img-element -- static export, images are already sized */
/* eslint-disable @next/next/no-html-link-for-pages -- full load, see app/(case)/layout.js */
import { notFound } from "next/navigation";
import { getAdjacentProjects, getProject, projects } from "@/content/projects";
import { navigation, site } from "@/content/site";
import { isPlaceholder } from "@/lib/content";

export const dynamicParams = false;

export function generateStaticParams() {
  return projects.map((project) => ({ slug: project.slug }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project) return {};
  const title = `${project.title} — ${site.name}`;
  return {
    title: project.title,
    description: project.summary,
    alternates: { canonical: `/projects/${slug}/` },
    openGraph: { title, description: project.summary, url: `/projects/${slug}/`, images: ["/og.jpg"] },
    twitter: { card: "summary_large_image", title, description: project.summary, images: ["/og.jpg"] },
  };
}

const known = (values) => values.filter((v) => v && !isPlaceholder(v));
const shot = (project) => `/img/projects/large/${project.image}.webp`;

export default async function CaseStudy({ params }) {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project) notFound();

  const { next } = getAdjacentProjects(slug);
  const facts = known([project.org, project.role, project.period]);
  const did = known(project.contributions);

  return (
    <>
      <div className={`open ${project.tone}`}>
        <header>
          <a href="/">{site.name}</a>
          <nav aria-label="Main">
            {navigation.map((item) => (
              <a key={item.id} href={`/#${item.id}`}>
                {item.label}
              </a>
            ))}
          </nav>
        </header>
        <img className="shot" src={shot(project)} width={1800} height={1200} fetchPriority="high" alt="" />
        <div className="words">
          <h1>{project.title}</h1>
          <p className="sum">{project.summary}</p>
          {facts.length ? <p className="facts">{facts.join(", ")}</p> : null}
          <a className="go" href={`/#${project.live.id}`}>
            {project.live.label}
          </a>
        </div>
      </div>

      <main id="main" tabIndex={-1}>
        <section className="why">
          <h2 className="sr">Why it exists</h2>
          <p>
            {project.context.split(" ").map((word, i) => (
              <span key={i}>{word} </span>
            ))}
          </p>
        </section>

        <section className="how">
          <h2>How it works</h2>
          <ol>
            {project.howItWorks.map((step) => (
              <li key={step.title}>
                <h3>{step.title}</h3>
                <p>{step.body}</p>
              </li>
            ))}
          </ol>
        </section>

        <section className="did">
          <h2>What I did</h2>
          <div>
            <ul>
              {did.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
            <p className="with">
              {project.slug.startsWith("exc") ? "" : "Built with "}
              {known(project.stack).join(", ")}
            </p>
          </div>
        </section>

        {project.results.length ? (
          <section className={next.tone === "blue" ? "got light" : "got"}>
            <h2>What it changed</h2>
            <dl>
              {project.results.map((r) => (
                <div key={r.label}>
                  <dt>{r.label}</dt>
                  <dd>{r.value}</dd>
                </div>
              ))}
            </dl>
            <p>Figures as reported on my résumé.</p>
          </section>
        ) : null}
      </main>

      <a className={`next ${next.tone}`} href={`/projects/${next.slug}/`}>
        <span>
          <small>Next project</small>
          <strong>{next.title}</strong>
        </span>
        <img src={shot(next)} width={1800} height={1200} loading="lazy" alt="" />
      </a>
    </>
  );
}
