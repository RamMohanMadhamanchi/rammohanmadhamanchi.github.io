/* eslint-disable @next/next/no-img-element -- static export, images are already sized */
const PROJECTS = [
  {
    image: "sql",
    href: "/projects/autonomous-sql-generation/",
    name: "Autonomous SQL Generation",
    about: "AI agents that turn mapping documents into checked SQL",
    where: "Carelon Global Solutions",
  },
  {
    image: "ask",
    href: "/projects/driver-query-generation/",
    name: "Driver Query Generation",
    about: "Plain English to SQL with Snowflake Cortex",
    where: "Carelon Global Solutions",
  },
  {
    image: "data",
    href: "/projects/healthcare-etl/",
    name: "Healthcare Data Pipelines",
    about: "10M+ records a month, from on-premises systems to AWS",
    where: "Carelon Global Solutions",
  },
  {
    image: "excavator",
    href: "/projects/excavator-prototype-engineering/",
    name: "Excavator Prototype",
    about: "Product design and test data, on site in Hiroshima",
    where: "L&T Technology Services",
  },
  {
    image: "cards",
    href: "#club",
    name: "Gully Club",
    about: "Five cricket games built on 5,840 real matches",
    where: "With Pavan",
  },
  {
    image: "garage",
    href: "#playgarage",
    name: "PlayGarage",
    about: "35 party games for one shared screen",
    where: "With Pavan",
  },
  {
    image: "board",
    href: "#release-board",
    name: "Movie Release Board",
    about: "What’s new to watch in India, day by day",
    where: "With Pavan",
  },
  {
    image: "helmet",
    href: "/projects/hel-mate/",
    name: "Hel-Mate",
    about: "Helmet detection that controls the ignition",
    where: "Python and OpenCV",
  },
  {
    image: "gap",
    href: "/projects/collision-prediction/",
    name: "Collision Prediction",
    about: "Vehicles that warn each other over short-range radio",
    where: "Texas Instruments competition",
  },
];

/** Every project by name. The window shows whichever one you are on (see lib/home/sections.js). */
export function ProjectList() {
  return (
    <section id="projects" className="paper pad" data-c="#11161b" data-b="#edf1f4">
      <h2>Projects</h2>
      <div className="index">
        <div className="look" aria-hidden="true">
          {PROJECTS.map((p, i) => (
            <img
              key={p.image}
              className={i ? undefined : "on"}
              src={`/img/projects/${p.image}.webp`}
              width={900}
              height={600}
              loading="lazy"
              alt=""
            />
          ))}
        </div>
        <ol>
          {PROJECTS.map((p, i) => (
            <li key={p.image} className={i ? undefined : "on"}>
              <a href={p.href}>
                <h3>{p.name}</h3>
                <p>{p.about}</p>
                <p>{p.where}</p>
              </a>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
