// His name on the page is a window. Left of the line you see the machine from the opening film, right of it, SQL.
// The canvas sits behind the letters; the h1's own text stays real text (see "h1 .ink" in home.css).
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)),
  mix = (a, b, t) => a + (b - a) * t,
  ease = (t) => ((t = clamp(t)), t * t * (3 - 2 * t));
// nothing here may be lighter than the paper, or it would show between the letters
const INK = "#11161b",
  BLUE = "#0a4fd6",
  STEEL = "#8f887e",
  REST = 0.36,
  LINES = [
    "SELECT clinic_name, COUNT(*) AS visits FROM visits GROUP BY clinic_name;",
    "WHERE visit_date >= DATE_TRUNC(year, CURRENT_DATE)",
    "SELECT patient_id, MAX(visit_date) AS last_visit FROM visits GROUP BY patient_id;",
    "SELECT clinic_name, AVG(wait_minutes) AS avg_wait FROM visits GROUP BY clinic_name;",
    "HAVING MAX(visit_date) < DATE_TRUNC(year, CURRENT_DATE)",
  ],
  WORDS = /\b(SELECT|FROM|WHERE|GROUP BY|HAVING|AS|COUNT|MAX|AVG|DATE_TRUNC)\b/;

/** `frame(i)` gives the i-th picture of the machine as a Blob, or nothing while it is still loading. */
export function nameplate({ home, frame, frames, calm }) {
  const h1 = home.querySelector("h1"),
    c = h1.querySelector("canvas"),
    g = c.getContext("2d"),
    tag = home.querySelector(".sides"),
    pics = Array(frames);
  let asked = new Set(),
    w = 0,
    h = 0,
    D = 1,
    code = null,
    row = 0,
    t = 0,
    line = 1,
    goal = REST,
    held = false,
    shown = false;

  function size() {
    const W = h1.clientWidth,
      H = h1.clientHeight,
      d = Math.min(devicePixelRatio || 1, 2);
    if (W === w && H === h && d === D) return;
    w = W;
    h = H;
    D = d;
    c.width = Math.round(w * D);
    c.height = Math.round(h * D);
    code = null;
    forget();
  }
  /* rows of SQL on one strip each, twice as wide as the text so they can run without a seam */
  function write() {
    const px = clamp(h / 24, 8.5, 16);
    row = px * 1.36;
    code = LINES.map((text) => {
      const s = document.createElement("canvas"),
        q = s.getContext("2d"),
        font = `600 ${px * D}px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace`;
      text += "   ";
      q.font = font;
      const step = Math.ceil(q.measureText(text).width);
      s.width = step;
      s.height = Math.ceil(row * D);
      q.font = font;
      q.textBaseline = "middle";
      let x = 0;
      for (const part of text.split(new RegExp(WORDS, "g"))) {
        q.fillStyle = WORDS.test(part) ? "#a9c6fa" : "#5c8ff0";
        q.fillText(part, x, s.height / 2);
        x += q.measureText(part).width;
      }
      return s;
    });
  }
  /* one picture, laid across the whole name and toned once, so each refresh only has to copy it */
  function bake(m) {
    const s = document.createElement("canvas"),
      q = s.getContext("2d"),
      k = Math.min(D, 1200 / w);
    s.width = Math.ceil(w * k);
    s.height = Math.ceil(h * k);
    q.scale(k, k);
    q.imageSmoothingQuality = "high";
    const wide = Math.max(w * (m.width > m.height ? 0.62 : 0.42), (h * 1.05 * m.width) / m.height),
      tall = (wide * m.height) / m.width,
      y = (h - tall) / 2;
    // every other copy is mirrored, so the metal carries on without a seam
    for (let i = 0, x = 0; x < w; i++, x += wide) {
      q.save();
      q.translate(i % 2 ? x + wide : x, 0);
      q.scale(i % 2 ? -1 : 1, 1);
      q.drawImage(m, 0, y, wide + 1, tall);
      q.restore();
    }
    // highlights are as light as the paper: bring them down to steel, and lift the blacks to ink
    for (const [mode, tone] of [
      ["multiply", STEEL],
      ["lighten", INK],
    ]) {
      q.globalCompositeOperation = mode;
      q.fillStyle = tone;
      q.fillRect(0, 0, w, h);
    }
    m.close();
    return s;
  }
  function fetchFrames() {
    for (let i = 0; i < frames; i++) {
      const b = !asked.has(i) && frame(i);
      if (!b) continue;
      asked.add(i);
      const mine = asked;
      createImageBitmap(b)
        .then((m) => (mine === asked ? (pics[i] = bake(m)) : m.close()))
        .catch(() => mine.delete(i));
    }
  }
  function forget() {
    pics.fill(undefined);
    asked = new Set();
  }
  function machine(to) {
    // back and forth through the shot, always between two pictures so it never steps
    const have = pics.filter(Boolean);
    if (!have.length) return false;
    const f = ((1 - Math.cos(t * 0.5)) / 2) * (have.length - 1),
      lo = Math.floor(f);
    g.save();
    g.beginPath();
    g.rect(0, 0, to, h);
    g.clip();
    g.drawImage(have[lo], 0, 0, w, h);
    g.globalAlpha = f - lo;
    if (have[lo + 1]) g.drawImage(have[lo + 1], 0, 0, w, h);
    g.restore();
    return true;
  }
  function draw() {
    const x = line * w,
      open = calm ? 1 : ease((t - 0.15) / 1.1);
    g.setTransform(D, 0, 0, D, 0, 0);
    g.globalAlpha = 1;
    g.globalCompositeOperation = "source-over";
    g.fillStyle = INK;
    g.fillRect(0, 0, w, h);
    if (!machine(Math.min(x, open * w))) return;
    if (x < w) {
      if (!code) write();
      g.fillStyle = BLUE;
      g.fillRect(x, 0, w - x, h);
      g.save();
      g.beginPath();
      g.rect(x, 0, w - x, h);
      g.clip();
      for (let y = 0, i = 0; y < h; y += row, i++) {
        const s = code[i % code.length],
          wide = s.width / D,
          run = t * (9 + ((i * 7) % 5) * 3) * (i % 2 ? 1 : -1) + i * 97;
        for (let q = (((run % wide) + wide) % wide) - wide; q < w; q += wide)
          if (q + wide > x) g.drawImage(s, q, y, wide, s.height / D);
      }
      g.restore();
    }
  }

  const aim = (e) => {
    const r = h1.getBoundingClientRect();
    goal = clamp((e.clientX - r.left) / r.width, 0.02, 0.98);
    held = true;
  };
  home.addEventListener("pointermove", (e) => {
    const r = h1.getBoundingClientRect(),
      near = e.clientY > r.top - 40 && e.clientY < r.bottom + 20;
    if (e.pointerType !== "mouse") return;
    if (near) aim(e);
    else if (held) {
      held = false;
      goal = REST;
    }
  });
  home.addEventListener("pointerleave", (e) => {
    if (e.pointerType !== "mouse") return;
    held = false;
    goal = REST;
  });
  // on a touch screen the line stays where it is left
  h1.addEventListener("pointerdown", (e) => e.pointerType !== "mouse" && aim(e));
  h1.addEventListener("pointermove", (e) => e.pointerType !== "mouse" && aim(e));

  return {
    forget,
    /** `on` once the page has fully taken over from the laptop. */
    tick(dt, on) {
      if (!on) {
        if (shown) {
          shown = false;
          t = 0;
          line = 1;
          goal = REST;
          held = false;
          g.clearRect(0, 0, c.width, c.height);
          tag.style.opacity = 0;
        }
        return;
      }
      size();
      fetchFrames();
      if (!pics.some(Boolean)) return;
      shown = true;
      if (calm) {
        t = 3;
        line = REST;
      } else {
        t += dt;
        // the metal arrives first, then the line sweeps back and turns most of it into SQL
        if (t > 1.5) line = mix(line, goal, 1 - Math.exp(-dt * (held ? 12 : 3.2)));
      }
      draw();
      tag.style.setProperty("--x", `${(line * w).toFixed(1)}px`);
      tag.style.opacity = calm ? 1 : ease((t - 1.7) / 0.7);
    },
  };
}
