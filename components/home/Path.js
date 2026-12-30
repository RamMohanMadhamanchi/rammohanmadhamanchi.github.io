/* eslint-disable @next/next/no-html-link-for-pages -- full load, see app/(case)/layout.js */
export function Hiroshima() {
  return (
    <section id="onsite" className="dark" data-c="#fff">
      <div className="in">
        <canvas aria-hidden="true"></canvas>
        <div className="shade"></div>
        <div className="txt">
          <h2>On site with the client in Hiroshima</h2>
          <p className="body">
            As a product design engineer at L&T Technology Services, I worked on an excavator prototype at the
            client’s location in Japan, and used test data to improve it.
          </p>
          <p className="read">
            <a href="/projects/excavator-prototype-engineering/">More on the Excavator Prototype</a>
          </p>
        </div>
      </div>
    </section>
  );
}

export function Path() {
  return (
    <section id="path" className="dark" data-c="#fff">
      <div className="in">
        <canvas aria-hidden="true"></canvas>
        <svg id="dial" viewBox="-500 -500 1000 1000" aria-hidden="true"></svg>
        <h2 className="sr">My path</h2>
        <ol>
          <li className="on">
            <p className="when">2014 to 2018</p>
            <h3>Mechanical engineering</h3>
            <p className="body">
              B.Tech at IIITDM Kancheepuram, with a GPA of 8.55 out of 10. Along the way,
              projects at Bharat Dynamics and DRDL.
            </p>
          </li>
          <li>
            <p className="when">2018 to 2021</p>
            <h3>Product design</h3>
            <p className="body">
              Three years at L&T Technology Services, where I also built employee dashboards and worked on
              image detection. In the last year I finished a full-stack bootcamp at The 10x Academy with
              96.6%.
            </p>
          </li>
          <li>
            <p className="when">2021 to 2023</p>
            <h3>Software</h3>
            <p className="body">
              Software Development Engineer at The 10x Academy: student portals, REST APIs, and automated
              attendance and scheduling.
            </p>
          </li>
          <li>
            <p className="when">2023 to 2024</p>
            <h3>Healthcare data</h3>
            <p className="body">
              Senior Analyst in data engineering at Techno-Comp, contracted to Carelon Global Solutions.
            </p>
          </li>
          <li>
            <p className="when">Now</p>
            <h3>Data and AI</h3>
            <p className="body">
              Senior Software Engineer at Carelon Global Solutions, building AI agents and data pipelines.
              Pushing towards Forward Deployed Engineer.
            </p>
          </li>
        </ol>
      </div>
    </section>
  );
}
