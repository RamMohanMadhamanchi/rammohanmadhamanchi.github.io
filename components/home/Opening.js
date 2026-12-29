export function TopBar() {
  return (
    <header>
      <a href="#top" id="top">
        Ram Mohan Madhamanchi
      </a>
      <nav aria-label="Main">
        <a href="#agents">Projects</a>
        <a href="#path">Path</a>
        <a href="#contact">Contact</a>
      </nav>
    </header>
  );
}

export function Opening() {
  return (
    <section id="film" aria-label="Opening film">
      <div id="stage">
        <canvas id="cv" aria-hidden="true"></canvas>
        <div id="shade" aria-hidden="true"></div>
        <div id="dim" aria-hidden="true"></div>
        <div id="load">
          <p role="status">Loading</p>
          <svg
            className="tk kw"
            viewBox="0 0 1600 900"
            preserveAspectRatio="xMidYMid slice"
            aria-hidden="true"
          >
            <path d="M585 893l135 5" />
            <path d="M579 865l80 3" />
            <path d="M576 826l77 3" />
            <path d="M573 782l76 3" />
            <path d="M571 732l75 3" />
            <path d="M570 679l136 5" />
            <path d="M569 622l76 3" />
            <path d="M569 564l77 3" />
            <path d="M571 504l77 3" />
            <path d="M573 443l77 3" />
            <path d="M577 383l138 5" />
            <path d="M581 323l76 3" />
            <path d="M587 266l75 3" />
            <path d="M592 212l75 3" />
            <path d="M598 161l76 3" />
            <path d="M603 116l140 5" />
            <path d="M610 75l80 3" />
            <path d="M616 40l84 3" />
            <path d="M622 10l88 3" />
            <text x="775" y="893">
              0
            </text>
          </svg>
          <svg
            className="tk kt"
            viewBox="0 0 720 1280"
            preserveAspectRatio="xMidYMid slice"
            aria-hidden="true"
          >
            <path d="M122 1131l155 5" />
            <path d="M118 1094l88 3" />
            <path d="M114 1050l85 3" />
            <path d="M112 1000l83 3" />
            <path d="M110 948l82 3" />
            <path d="M108 889l149 5" />
            <path d="M107 828l83 3" />
            <path d="M107 764l84 3" />
            <path d="M108 698l85 3" />
            <path d="M111 631l85 3" />
            <path d="M115 565l152 5" />
            <path d="M120 500l84 3" />
            <path d="M126 438l83 3" />
            <path d="M132 379l83 3" />
            <path d="M138 323l84 3" />
            <path d="M145 273l151 5" />
            <path d="M152 230l88 3" />
            <path d="M158 191l92 3" />
            <path d="M166 158l94 3" />
            <text x="310" y="1131">
              0
            </text>
          </svg>
        </div>
        <p className="sr">
          A close-up film of a machined steel mechanism. It turns, the camera pulls back, and it is the hinge
          of an opening laptop. The screen lights up with the name Ram Mohan Madhamanchi, and becomes the
          page.
        </p>
        <div id="screen" aria-hidden="true">
          <div className="name">
            <span className="ln">
              <i>Ram Mohan</i>
            </span>{" "}
            <span className="ln">
              <i>Madhamanchi</i>
            </span>
          </div>
          <p className="role">Senior Software Engineer, Data and&nbsp;AI</p>
          <p className="role two">
            <span>Pushing towards Forward Deployed Engineer</span>
          </p>
          <p className="lede">
            At Carelon Global Solutions in Hyderabad, I build AI agents that turn client documents into
            checked SQL, removing more than 15 hours of manual work from each request.
          </p>
          <div className="act">
            <a>Message me on LinkedIn</a>
            <a>GitHub</a>
          </div>
        </div>
        <p className="line" id="l1">
          <span className="ln">
            <i>I started</i>
          </span>{" "}
          <span className="ln">
            <i>with machines.</i>
          </span>
        </p>
        <p className="line" id="l2">
          Now I build AI agents.
        </p>
        <p id="cue">
          <i aria-hidden="true"></i>Scroll to follow my path from mechanical engineering to&nbsp;AI
        </p>
        <a id="skip" href="#home">
          Skip intro
        </a>
        <div id="home" tabIndex="-1">
          <h1>
            <canvas aria-hidden="true"></canvas>
            <span className="ink">
              <span className="ln">
                <i>Ram Mohan</i>
              </span>{" "}
              <span className="ln">
                <i>Madhamanchi</i>
              </span>
            </span>
            <span className="sides" aria-hidden="true"></span>
          </h1>
          <p className="role">Senior Software Engineer, Data and&nbsp;AI</p>
          <p className="role two">
            <span>Pushing towards Forward Deployed Engineer</span>
          </p>
          <p className="lede">
            At Carelon Global Solutions in Hyderabad, I build AI agents that turn client documents into
            checked SQL, removing more than 15 hours of manual work from each request.
          </p>
          <div className="act">
            <a href="https://www.linkedin.com/in/rammohanmadhamanchi">Message me on LinkedIn</a>
            <a href="https://github.com/rammohanmadhamanchi">GitHub</a>
          </div>
        </div>
      </div>
    </section>
  );
}
