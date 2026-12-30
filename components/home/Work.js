/* eslint-disable @next/next/no-html-link-for-pages -- full load, see app/(case)/layout.js */
/* eslint-disable @next/next/no-img-element -- static export, images are already sized */
export function Summary() {
  return (
    <section data-b="#edf1f4" id="now" className="paper pad" data-c="#11161b">
      <p className="big">
        People describe the data they need. I build AI agents that turn those words into SQL, check it, and
        get it ready to deliver.
      </p>
      <img src="/img/ram.webp" width={900} height={1125} loading="lazy" alt="Ram Mohan Madhamanchi" />
    </section>
  );
}

export function Agents() {
  return (
    <section data-b="#07090b" id="agents" className="dark" data-c="#fff">
      <div className="in">
        <div>
          <h2>One client request, start to finish</h2>
          <ol className="say">
            <li className="on">
              <b>Analyse</b>
              <span>Agents read the client’s mapping document to see what the request needs.</span>
            </li>
            <li>
              <b>Parse</b>
              <span>The document becomes structured details the SQL depends on.</span>
            </li>
            <li>
              <b>Generate</b>
              <span>Agents write the SQL, coordinated through LangGraph and Agent SDKs.</span>
            </li>
            <li>
              <b>Validate</b>
              <span>The SQL is checked before anyone uses it.</span>
            </li>
            <li>
              <b>Deliver</b>
              <span>The checked SQL supports client delivery.</span>
            </li>
            <li>
              <b>Observe</b>
              <span>LangSmith shows what every agent did, so problems are easy to trace.</span>
            </li>
          </ol>
          <div id="rail" role="group" aria-label="Steps">
            <button type="button" aria-label="Analyse">
              <i></i>
            </button>
            <button type="button" aria-label="Parse">
              <i></i>
            </button>
            <button type="button" aria-label="Generate">
              <i></i>
            </button>
            <button type="button" aria-label="Validate">
              <i></i>
            </button>
            <button type="button" aria-label="Deliver">
              <i></i>
            </button>
            <button type="button" aria-label="Observe">
              <i></i>
            </button>
          </div>
        </div>
        <div id="bench" aria-hidden="true">
          <div className="p doc">
            <table>
              <caption>Mapping document</caption>
              <tbody>
                <tr>
                  <th>Field</th>
                  <th>Comes from</th>
                </tr>
                <tr>
                  <td>Clinic</td>
                  <td>
                    <span data-k="a">clinic_name</span>
                  </td>
                </tr>
                <tr>
                  <td>Total visits</td>
                  <td>
                    <span data-k="b">count of visits</span>
                  </td>
                </tr>
                <tr>
                  <td>Source</td>
                  <td>
                    <span data-k="c">visits</span>
                  </td>
                </tr>
                <tr>
                  <td>Period</td>
                  <td>
                    <span data-k="d">this year</span>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
          <div className="p">
            <pre>
              {'{\n  "table":    '}
              <span data-k="c">{"visits"}</span>
              {',\n  "group_by": '}
              <span data-k="a">{"clinic_name"}</span>
              {',\n  "measure":  '}
              <span data-k="b">{"COUNT(*)"}</span>
              {',\n  "period":   '}
              <span data-k="d">{"current year"}</span>
              {"\n}"}
            </pre>
          </div>
          <div className="p">
            <pre>
              {"SELECT "}
              <span data-k="a">{"clinic_name"}</span>
              {",\n       "}
              <span data-k="b">{"COUNT(*) AS visits"}</span>
              {"\nFROM   "}
              <span data-k="c">{"visits"}</span>
              {"\nWHERE  visit_date >=\n       "}
              <span data-k="d">{"DATE_TRUNC(year, CURRENT_DATE)"}</span>
              {"\nGROUP BY clinic_name;"}
            </pre>
          </div>
          <div className="p">
            <pre>
              {"SELECT "}
              <span data-k="a">{"clinic_name"}</span>
              {",\n       "}
              <span data-k="b">{"COUNT(*) AS visits"}</span>
              {"\nFROM   "}
              <span data-k="c">{"visits"}</span>
              {"\nWHERE  visit_date >=\n       "}
              <span data-k="d">{"DATE_TRUNC(year, CURRENT_DATE)"}</span>
              {"\nGROUP BY clinic_name;"}
            </pre>
            <ul className="chk">
              <li>The table and columns exist</li>
              <li>The period matches the document</li>
              <li>The grouping matches the document</li>
            </ul>
          </div>
          <div className="p">
            <div className="file">
              <b>visits_by_clinic.sql</b>
              <div>
                <span data-k="c">visits</span>
                <span data-k="a">clinic_name</span>
                <span data-k="b">COUNT(*)</span>
                <span data-k="d">this year</span>
              </div>
              <div>Checked and ready for client delivery</div>
            </div>
          </div>
          <div className="p">
            <div className="tr">
              <span>Analyse</span>
              <i style={{ "--a": "0%", "--b": "17%" }}></i>
              <span>Parse</span>
              <i style={{ "--a": "17%", "--b": "13%" }}></i>
              <span>Generate</span>
              <i style={{ "--a": "30%", "--b": "34%" }}></i>
              <span>Validate</span>
              <i style={{ "--a": "64%", "--b": "24%" }}></i>
              <span>Deliver</span>
              <i style={{ "--a": "88%", "--b": "12%" }}></i>
            </div>
          </div>
          <span className="tag">Sample request, not client data</span>
        </div>
      </div>
    </section>
  );
}

export function Saved() {
  return (
    <section className="dark pad" data-c="#fff" data-b="#07090b" id="saved">
      <div className="facts">
        <div>
          <div className="num">15+ hrs</div>
          <p>of manual SQL work removed from each client request</p>
        </div>
        <div>
          <div className="num">30%</div>
          <p>better accuracy, through monitoring</p>
        </div>
      </div>
      <p className="read">
        <a href="/projects/autonomous-sql-generation/">More on Autonomous SQL Generation</a>
      </p>
    </section>
  );
}

export function Ask() {
  return (
    <section data-b="#0a4fd6" id="ask" className="blue pad" data-c="#fff">
      <h2>Ask in plain English. Get the query.</h2>
      <div className="grid">
        <div>
          <p className="body">
            Analysts used to write each driver query by hand. Now they describe what they need, and Snowflake
            Cortex writes the SQL using prompts I engineered.
          </p>
          <div id="qs" role="group" aria-label="Sample questions">
            <button type="button" aria-pressed="true">
              How many visits did each clinic have this year?
            </button>
            <button type="button" aria-pressed="false">
              Which patients haven’t been seen this year?
            </button>
            <button type="button" aria-pressed="false">
              What’s the average wait at each clinic?
            </button>
          </div>
        </div>
        <div>
          <pre id="out" aria-live="polite">
            {
              "SELECT clinic_name,\n  COUNT(*) AS visits\nFROM visits\nWHERE visit_date >=\n  DATE_TRUNC(year, CURRENT_DATE)\nGROUP BY clinic_name;"
            }
          </pre>
          <p className="small" style={{ marginTop: "14px" }}>
            Sample questions and SQL written for this page. No live model or client data.
          </p>
        </div>
      </div>
      <div className="facts">
        <div>
          <div className="num">95%</div>
          <p>accuracy for automated query creation</p>
        </div>
        <div>
          <div className="num">60%</div>
          <p>less time spent developing queries</p>
        </div>
      </div>
      <p className="read">
        <a href="/projects/driver-query-generation/">More on Driver Query Generation</a>
      </p>
    </section>
  );
}

export function Records() {
  return (
    <section data-b="#07090b" id="data" className="dark" data-c="#fff">
      <div id="break" aria-hidden="true"></div>
      <div className="pad">
        <div className="top">
          <div className="num">10M+</div>
          <p className="body">
            healthcare records move every month from on-premises systems to AWS. They arrive messy. The
            pipeline sorts them, checks them and sets problems aside.
          </p>
        </div>
      </div>
      <canvas id="flow" aria-hidden="true"></canvas>
      <div className="ends">
        <span>On-premises records</span>
        <span>Checks</span>
        <span>AWS</span>
      </div>
      <div className="facts">
        <div>
          <div className="num">99.8%</div>
          <p>data accuracy</p>
        </div>
        <div>
          <div className="num">45%</div>
          <p>fewer data errors</p>
        </div>
        <div>
          <div className="num">40%</div>
          <p>better processing efficiency</p>
        </div>
      </div>
      <p className="read">
        <a href="/projects/healthcare-etl/">More on Healthcare Data Pipelines</a>
      </p>
    </section>
  );
}

export function Client() {
  return (
    <section data-b="#edf1f4" id="client" className="paper pad" data-c="#11161b">
      <div className="head">
        <h2>Working next to the client</h2>
        <p className="body">
          Forward deployed work means building close to the people who will use it. These are the parts of it
          I do today.
        </p>
      </div>
      <div className="rows">
        <div className="row">
          <h3>Understand</h3>
          <p className="body">
            I start from the client’s own mapping documents, and from the questions analysts ask in their own
            words.
          </p>
        </div>
        <div className="row">
          <h3>Build</h3>
          <p className="body">
            Agents with LangChain and LangGraph. Queries with Snowflake Cortex. Pipelines with Python and AWS.
          </p>
        </div>
        <div className="row">
          <h3>Check</h3>
          <p className="body">
            SQL is validated before it’s used. Data passes quality checks before anyone depends on it.
          </p>
        </div>
        <div className="row">
          <h3>Deliver</h3>
          <p className="body">The work is done when the client’s data request is ready to go out.</p>
        </div>
      </div>
    </section>
  );
}
