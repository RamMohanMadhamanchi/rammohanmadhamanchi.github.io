/* eslint-disable @next/next/no-html-link-for-pages -- full load, see app/(case)/layout.js */
/* eslint-disable @next/next/no-img-element -- static export, images are already sized */
export function Cricket() {
  return (
    <section id="club" data-c="#fff" data-b="#0b5134">
      <div className="all">
        <div className="turf" aria-hidden="true"></div>
        <div className="top">
          <div>
            <h2>Cricket games built on real records</h2>
            <p className="body">
              Gully Club turns 5,840 matches into five games for two to six friends. I worked on the match
              data, the player ratings and the rules, with{" "}
              <a
                className="who"
                href="https://pavanseshukumar.github.io/"
                aria-label="Pavan Seshu Kumar, his website"
              >
                <i className="peep" aria-hidden="true"></i>Pavan Seshu Kumar
              </a>
              .
            </p>
            <p className="body">
              Career totals that contradict the match records are rejected before they reach the game.
            </p>
            <p className="read">
              <a href="https://github.com/pavanseshukumar/draft-eleven">Read the code</a>
            </p>
          </div>
          <div className="duel">
            <p className="ask" role="status">
              Your call. Which number wins?
            </p>
            <div className="pair">
              <div className="card" id="mine"></div>
              <div className="flip" id="theirs">
                <div className="back" aria-hidden="true">
                  <span>Gully Club</span>
                </div>
                <div className="card front"></div>
              </div>
            </div>
            <div className="tally">
              <p id="score">You 0, them 0</p>
              <button type="button" id="deal">
                Next cards
              </button>
            </div>
            <p className="small">ODI careers up to December 2026. Records from Cricsheet and Wikipedia.</p>
          </div>
        </div>
        <div className="facts">
          <div>
            <div className="num">5,840</div>
            <p>matches read, checked and turned into player records</p>
          </div>
          <div>
            <div className="num">5</div>
            <p>games, from a player auction to noughts and crosses</p>
          </div>
          <div>
            <div className="num">4</div>
            <p>sets of records: IPL, ODI, Test and T20</p>
          </div>
        </div>
      </div>
    </section>
  );
}

export function WithPavan() {
  return (
    <section id="with" className="paper pad" data-c="#11161b" data-b="#edf1f4">
      <h2>
        Also built with{" "}
        <a className="who" href="https://pavanseshukumar.github.io/" aria-label="Pavan, his website">
          <i className="peep" aria-hidden="true"></i>Pavan
        </a>
      </h2>
      <div className="two">
        <article id="playgarage">
          <div className="win" data-pan="">
            <img
              src="/img/garage.webp"
              width={1024}
              height={2304}
              loading="lazy"
              alt="PlayGarage on a laptop: the games page, a film title puzzle, housie and a card game"
            />
          </div>
          <h3>PlayGarage</h3>
          <p className="body">
            35 party games for one shared screen, from Telugu film puzzles to housie. Most still work with no
            connection.
          </p>
          <div className="toy">
            <button type="button" id="spin">
              Pick a game
            </button>
            <p id="game" role="status">
              Jumble Rumble
            </p>
          </div>
          <p className="read">
            <a href="https://playgarage.in/">Play it</a>
          </p>
        </article>
        <article id="release-board">
          <div className="win" data-pan="">
            <img
              src="/img/board.webp"
              width={1152}
              height={3400}
              loading="lazy"
              alt="Movie Release Board: films for 21 to 27 December 2026, listed by day"
            />
          </div>
          <h3>Movie Release Board</h3>
          <p className="body">
            What’s new to watch in India, day by day, in theatres and on streaming apps. 586 listings, with
            scores from four film sites.
          </p>
          <p className="read">
            <a href="https://github.com/pavanseshukumar/movie-release-board">Read the code</a>
          </p>
        </article>
      </div>
    </section>
  );
}

export function Machines() {
  return (
    <section data-b="#edf1f4" id="more" className="paper pad" data-c="#11161b">
      <h2>Software that works with machines</h2>
      <div className="two">
        <div id="hel-mate">
          <h3>A helmet check before the engine starts</h3>
          <p className="body">
            Hel-Mate uses a camera, Python and OpenCV to see whether the rider is wearing a helmet, and
            controls the ignition.
          </p>
          <div className="toy" id="helmet">
            <button type="button" role="switch" aria-checked="false">
              <i></i>Helmet on
            </button>
            <p role="status">Engine locked</p>
          </div>
          <p className="read">
            <a href="/projects/hel-mate/">More on Hel-Mate</a>
          </p>
        </div>
        <div id="collision">
          <h3>Vehicles that warn each other</h3>
          <p className="body">
            I led a team in a Texas Instruments competition. Our system used short-range radio between
            vehicles to predict collisions.
          </p>
          <div className="toy" id="gap">
            <div className="road" aria-hidden="true">
              <b></b>
              <b></b>
            </div>
            <label>
              Bring them closer <input type="range" min="0" max="100" defaultValue="8" />
            </label>
            <p role="status">Safe distance</p>
          </div>
          <p className="read">
            <a href="/projects/collision-prediction/">More on Collision Prediction</a>
          </p>
        </div>
      </div>
      <h2 className="then">Before the software, missile hardware</h2>
      <div className="two">
        <div id="machining">
          <img
            className="pic"
            src="/img/projects/large/machining.webp"
            width={1800}
            height={1200}
            loading="lazy"
            alt="Illustration of a cutting tool following its path around a part"
          />
          <h3>From a drawing to a machined part</h3>
          <p className="body">
            At Bharat Dynamics, three of us planned the process and wrote the CNC program for a precision
            missile component. The finished part passed inspection.
          </p>
          <p className="read">
            <a href="/projects/missile-component-machining/">More on Missile Component Machining</a>
          </p>
        </div>
        <div id="pressure">
          <img
            className="pic"
            src="/img/projects/large/pressure.webp"
            width={1800}
            height={1200}
            loading="lazy"
            alt="Illustration of a pressure test: raised in steps, held and checked, then released"
          />
          <h3>Will it hold under pressure?</h3>
          <p className="body">
            As an intern at DRDL, I studied how missile hardware is pressure tested, and how the sensor
            readings are checked against simulation.
          </p>
          <p className="read">
            <a href="/projects/missile-pressure-testing/">More on Missile Pressure Testing</a>
          </p>
        </div>
      </div>
      <div className="tools">
        <h3>AI</h3>
        <p>LangChain, LangGraph, LangSmith, Agent SDKs, Snowflake Cortex, prompt engineering</p>
        <h3>Data</h3>
        <p>SQL, Python, AWS Lambda, AWS Glue, Amazon S3</p>
        <h3>Software</h3>
        <p>React, REST APIs, Google Apps Script, OpenCV</p>
        <h3>Mechanical</h3>
        <p>Autodesk Inventor, Fusion 360, CNC part programming</p>
        <h3>Certificates</h3>
        <ul className="certs">
          <li>
            <a href="/img/certificate-10x.webp">
              <img src="/img/certificate-10x.webp" width={1723} height={1249} loading="lazy" alt="" />
              Full Stack Development
            </a>
            <p>The 10x Academy, 2022</p>
          </li>
          <li>
            <a href="/img/certificate-autodesk.webp">
              <img src="/img/certificate-autodesk.webp" width={1638} height={1158} loading="lazy" alt="" />
              Fusion 360 National Design Challenge
            </a>
            <p>Autodesk, 2016, for taking part</p>
          </li>
        </ul>
      </div>
    </section>
  );
}
