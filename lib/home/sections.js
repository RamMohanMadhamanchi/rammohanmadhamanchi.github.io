// Everything after the film. Each section is readable without this file.
import { between, covers } from "./warp";
const $ = (s, e = document) => e.querySelector(s),
  $$ = (s, e = document) => [...e.querySelectorAll(s)],
  clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)),
  mix = (a, b, t) => a + (b - a) * t,
  ease = (t) => ((t = clamp(t)), t * t * (3 - 2 * t)),
  calm = matchMedia("(prefers-reduced-motion:reduce)").matches;
/* the tallest the screen gets: unlike innerHeight it doesn't change when a phone's address bar slides away */
const ruler = document.createElement("div");
ruler.style.cssText =
  "position:fixed;top:0;width:0;height:100vh;height:100lvh;visibility:hidden;pointer-events:none";
document.body.append(ruler);
let VH = ruler.offsetHeight || innerHeight;
const near = (s) => {
  const r = s.getBoundingClientRect();
  return r.top < VH * 2.5 && r.bottom > -VH;
};
const held = (s, x = 0) => {
    const r = s.getBoundingClientRect();
    return clamp(-r.top / Math.max(1, r.height - VH - x));
  },
  seen = (s) => {
    const r = s.getBoundingClientRect();
    return r.top < VH * 1.2 && r.bottom > -VH * 0.2;
  };
/* header takes the colour of whatever is under it */
const head = $("header"),
  secs = $$("section[data-c]");
/* the sentence lights up word by word */
const big = $("#now .big");
big.innerHTML = big.textContent
  .trim()
  .split(/\s+/)
  .map((w) => `<span>${w}</span>`)
  .join(" ");
const words = $$("span", big),
  key = words.find((w) => w.textContent === "words");
key.classList.add("key");
if (!calm) document.documentElement.classList.add("live");
const live = !calm;
/* one request: the same four facts travel through every step */
const ag = $("#agents"),
  bench = $("#bench"),
  panels = $$(".p", bench),
  says = $$(".say li", ag),
  rail = $$("#rail i"),
  toks = {};
let slots = [],
  bw = 0;
for (const k of "abcd") {
  const t = document.createElement("span");
  t.className = "tok";
  bench.append(t);
  toks[k] = t;
}
function measure() {
  const o = bench.getBoundingClientRect();
  bw = o.width;
  slots = panels.map((p) =>
    Object.fromEntries(
      $$("[data-k]", p).map((s) => {
        const r = s.getBoundingClientRect();
        return [
          s.dataset.k,
          {
            x: r.left - o.left,
            y: r.top - o.top + r.height / 2,
            z: parseFloat(getComputedStyle(s).fontSize) / parseFloat(getComputedStyle(bench).fontSize),
            t: s.textContent,
          },
        ];
      }),
    ),
  );
}
let was = -1;
function request() {
  const s = held(ag) * 5.999,
    n = Math.floor(Math.min(s, 5.99)),
    f = s - n,
    i = Math.max(0, f < 0.5 ? n - 1 : n),
    j = Math.min(5, i + 1),
    c = f < 0.5 ? (n ? f + 0.5 : 0) : n < 5 ? f - 0.5 : 0,
    t = f < 0.5 && !n ? 0 : ease((c - 0.22) / 0.56),
    from = f >= 0.5 && n === 5 ? 5 : i,
    to = from === 5 ? 5 : t ? j : from;
  panels.forEach((p, k) => {
    const o =
      from === to
        ? k === from
          ? 1
          : 0
        : k === from
          ? 1 - ease(t * 1.7)
          : k === to
            ? ease(t * 1.7 - 0.5)
            : 0;
    p.style.opacity = o;
    p.style.transform = calm
      ? ""
      : `translateY(${(k === to && to !== from ? (1 - t) * 26 : k === from && to !== from ? -t * 26 : 0).toFixed(1)}px)`;
  });
  let q = 0;
  for (const k in toks) {
    const a = slots[from]?.[k],
      b = slots[to]?.[k],
      el = toks[k],
      u = ease(clamp(t * 1.35 - q++ * 0.1));
    if (!a && !b) {
      el.style.opacity = 0;
      continue;
    }
    const A = a || b,
      B = b || a,
      h = Math.sin(u * Math.PI) * -34;
    el.style.opacity = a && b ? 1 : a ? 1 - t : t;
    const txt = (u < 0.5 ? A : B).t;
    if (el.textContent !== txt) el.textContent = txt;
    el.style.transform = `translate(${mix(A.x, B.x, u).toFixed(1)}px,${(mix(A.y, B.y, u) + (A.x === B.x && A.y === B.y ? 0 : h)).toFixed(1)}px) translateY(-50%) scale(${mix(A.z, B.z, u).toFixed(3)})`;
  }
  if (n !== was) {
    was = n;
    says.forEach((l, k) => l.classList.toggle("on", k === n));
  }
  rail.forEach((r, k) => r.style.setProperty("--f", clamp(s - k).toFixed(3)));
}
/* ask: pick a question, watch the query being written */
const SQL = [
    "SELECT clinic_name,\n  COUNT(*) AS visits\nFROM visits\nWHERE visit_date >=\n  DATE_TRUNC(year, CURRENT_DATE)\nGROUP BY clinic_name;",
    "SELECT p.patient_id\nFROM patients p\nLEFT JOIN visits v\n  ON v.patient_id = p.patient_id\n AND v.visit_date >=\n  DATE_TRUNC(year, CURRENT_DATE)\nWHERE v.patient_id IS NULL;",
    "SELECT clinic_name,\n  AVG(DATEDIFF(minute,\n    arrived_at, seen_at))\n    AS avg_wait_minutes\nFROM visits\nGROUP BY clinic_name;",
  ],
  out = $("#out"),
  qs = $$("#qs button");
let job = 0;
const print = (s) => {
    out.innerHTML = s
      .replace(/>/g, "&gt;")
      .replace(/\b(SELECT|FROM|WHERE|LEFT JOIN|ON|AND|GROUP BY|AS|IS NULL|COUNT|AVG)\b/g, "<b>$1</b>");
  },
  write = (i) => {
    const me = ++job,
      t0 = performance.now();
    if (calm) return print(SQL[i]);
    (function step() {
      if (me !== job) return;
      const c = Math.floor((performance.now() - t0) / 11);
      print(SQL[i].slice(0, c));
      if (c < SQL[i].length) requestAnimationFrame(step);
    })();
  };
qs.forEach((b, i) =>
  b.addEventListener("click", () => {
    qs.forEach((o) => o.setAttribute("aria-pressed", o === b));
    write(i);
  }),
);
print(SQL[0]);
let asked = false;
/* records: messy on the left, checked in the middle, in order on the right */
const cv = $("#flow"),
  cx = cv.getContext("2d");
let W = 0,
  H = 0,
  D = 1,
  R = [],
  T0 = 0,
  gate = 0,
  aimY = null,
  mx = -999,
  my = -999;
const pt = (e) => {
  const b = cv.getBoundingClientRect();
  mx = e.clientX - b.left;
  my = aimY = e.clientY - b.top;
};
cv.addEventListener("pointermove", pt);
cv.addEventListener("pointerdown", pt);
cv.addEventListener("pointerleave", () => {
  aimY = null;
  mx = my = -999;
});
const rnd = Math.random;
function sizeFlow() {
  W = cv.clientWidth;
  H = cv.clientHeight;
  D = Math.min(devicePixelRatio || 1, 2);
  cv.width = W * D;
  cv.height = H * D;
  const n = Math.round(clamp(W * 1.7, 700, 2600));
  R = Array.from({ length: n }, () => ({
    x: rnd(),
    y: rnd(),
    a: (rnd() - 0.5) * 2.6,
    l: 4 + rnd() * 17,
    v: 0.6 + rnd() * 0.8,
    lane: 0,
    bad: rnd() < 0.035,
    p: rnd() * 7,
    s: rnd(),
  }));
  const lanes = Math.round(H / 13);
  R.forEach((r) => {
    r.lane = (Math.floor(r.s * lanes) + 0.5) / lanes;
  });
}
function records(t) {
  cx.setTransform(D, 0, 0, D, 0, 0);
  cx.clearRect(0, 0, W, H);
  const g = W * 0.5;
  for (const r of R) {
    let x = ((r.x + t * 0.045 * r.v) % 1.12) - 0.06;
    const X = x * W,
      k = ease((X - g + W * 0.2) / (W * 0.2)),
      after = X > g;
    let y = mix(r.y * H * 0.92 + H * 0.04 + Math.sin(t * 1.1 + r.p) * 9, r.lane * H, k),
      a = r.a * (1 - k),
      l = mix(r.l, 11, k),
      c = after ? "#8fb8ff" : "#aeb6be",
      o = after ? 0.95 : 0.3 + 0.55 * r.s;
    if (r.bad) {
      c = "#ff9a3d";
      o = 1;
      if (after) {
        const d = (X - g) / (W * 0.2);
        y += d * d * H * 1.3;
        a = d * 2.4;
        o = clamp(1 - d);
        if (o <= 0) continue;
      }
    }
    {
      const dx = X - mx,
        dy = y - my,
        q = Math.hypot(dx, dy);
      if (q < 90 && q > 0) {
        const m = (1 - q / 90) * (after ? 16 : 44);
        y += (dy / q) * m;
        if (!after) a += m * 0.03;
      }
    }
    cx.save();
    cx.translate(X, y);
    if (a) cx.rotate(a);
    cx.globalAlpha = o;
    cx.fillStyle = c;
    cx.fillRect(-l / 2, -1.5, l, 3);
    cx.restore();
  }
  cx.globalAlpha = 1;
  const G = cx.createLinearGradient(0, 0, 0, H);
  G.addColorStop(0, "#fff0");
  G.addColorStop(0.15, "#fff");
  G.addColorStop(0.85, "#fff");
  G.addColorStop(1, "#fff0");
  cx.fillStyle = G;
  cx.fillRect(g - 1, 0, 2, H);
  gate = mix(gate, aimY === null ? (Math.sin(t * 0.9) * 0.42 + 0.5) * H : aimY, 0.14);
  cx.fillRect(g - 5, gate - 26, 10, 52);
}
/* working next to the client: each word darkens as it is reached */
const rows = $$("#client .row");
/* the path: a graduated ring on the machine itself, turned by scrolling. The metal is rendered; the marks are drawn on it */
const dial = $("#dial"),
  path = $("#path"),
  items = $$("li", path),
  STEP = 34,
  YEARS = ["2014", "2018", "2021", "2023", "Now"];
/* the marks are drawn on the canvas with the picture; this shape only catches the pointer */
dial.innerHTML = '<circle id="hit" cx="500" cy="500" r="482"/>';
dial.setAttribute("viewBox", "0 0 1000 1000");
const FONT = getComputedStyle(dial).fontFamily;
let at = -1,
  ang = null;
/* hiroshima: one rendered camera move. 24 frames of the ram working, then 26 that push into its eye until the eye is the dial */
const on = $("#onsite"),
  oin = $(".in", on),
  oc = $("canvas", on),
  pc = $("canvas", path),
  pin = $(".in", path),
  otx = $(".txt", on),
  osh = $(".shade", on),
  NA = 24,
  NB = 26,
  NF = NA + NB;
let shots = [],
  pics = new Map(),
  wait = new Set(),
  kind = "",
  od = "",
  sf = null,
  tall = false,
  G = null,
  run = 0;
const blob = (d) => new Blob([Uint8Array.from(atob(d), (c) => c.charCodeAt(0))], { type: "image/webp" });
async function reel(k) {
  const me = ++run;
  kind = k;
  od = "";
  shots = [];
  pics.forEach((m) => m.close());
  pics.clear();
  wait.clear();
  for (const part of ["a", "b"])
    for (let t = 0; t < 4; t++)
      try {
        const r = await fetch(`/film/r${k}-${part}.json`);
        if (!r.ok) throw 0;
        const L = await r.json();
        if (me !== run) return;
        if (L.at) G = L.at;
        L.f.forEach((d) => shots.push(blob(d)));
        break;
      } catch {
        await new Promise((r) => setTimeout(r, 500 * (t + 1)));
      }
}
function pic(i) {
  if (!shots[i] || pics.has(i) || wait.has(i)) return;
  const me = run;
  wait.add(i);
  createImageBitmap(shots[i])
    .then((m) => {
      if (me !== run) return m.close();
      wait.delete(i);
      pics.set(i, m);
      od = "";
      if (pics.size > 26) {
        const far = [...pics.keys()]
          .filter((k) => k !== NF - 1)
          .sort((a, b) => Math.abs(b - sf) - Math.abs(a - sf))[0];
        pics.get(far).close();
        pics.delete(far);
      }
    })
    .catch(() => wait.delete(i));
}
/* lay the 1000px dial onto four corners of the picture */
function plane(c) {
  const [x0, y0, x1, y1, x2, y2, x3, y3] = c,
    a = x1 - x2,
    b = x3 - x2,
    d = x0 - x1 + x2 - x3,
    e = y1 - y2,
    f = y3 - y2,
    g = y0 - y1 + y2 - y3,
    z = a * f - b * e,
    u = (d * f - b * g) / z,
    v = (a * g - d * e) / z,
    A = x1 - x0 + u * x1,
    B = x3 - x0 + v * x3,
    C = y1 - y0 + u * y1,
    E = y3 - y0 + v * y3;
  return (x, y) => {
    const p = x / 1000,
      q = y / 1000,
      k = 1 / (u * p + v * q + 1);
    return [(A * p + B * q + x0) * k, (C * p + E * q + y0) * k];
  };
}
/* the engraving: 360 marks and five years. `sweep` is how many degrees of it have appeared so far */
function engrave(g, c, D, turned, sweep) {
  const at = plane(c),
    RAD = Math.PI / 180,
    base = tall ? 90 : 0,
    from = tall ? 78 : -12,
    size = Math.hypot(c[2] - c[0], c[3] - c[1]) / 1000,
    polar = (r, deg) => at(500 + r * Math.cos(deg * RAD), 500 + r * Math.sin(deg * RAD)),
    shown = (deg) => clamp((sweep - ((((deg - from) % 360) + 360) % 360)) / 30);
  g.save();
  g.scale(D, D);
  g.strokeStyle = g.fillStyle = "#e9eef1";
  for (const big of [false, true]) {
    g.lineWidth = (big ? 3 : 1.7) * size;
    const whole = new Path2D();
    for (let i = 0; i < 360; i++) {
      if (!(i % 10) !== big) continue;
      const deg = i + turned,
        o = shown(deg);
      if (!o) continue;
      const [x, y] = polar(452, deg),
        [X, Y] = polar(452 - (big ? 38 : i % 5 ? 14 : 26), deg),
        line = o < 1 ? new Path2D() : whole;
      line.moveTo(x, y);
      line.lineTo(X, Y);
      if (o < 1) {
        g.globalAlpha = o;
        g.stroke(line);
      }
    }
    g.globalAlpha = 1;
    g.stroke(whole);
  }
  g.font = `600 31px ${FONT}`;
  g.textAlign = "center";
  g.textBaseline = "middle";
  YEARS.forEach((t, i) => {
    const deg = i * STEP + base + turned,
      o = shown(deg);
    if (!o) return;
    const px = 500 + 376 * Math.cos(deg * RAD),
      py = 500 + 376 * Math.sin(deg * RAD),
      [x, y] = at(px, py),
      [xa, ya] = at(px + 1, py),
      [xb, yb] = at(px, py + 1);
    g.save();
    g.globalAlpha = o;
    g.transform(xa - x, ya - y, xb - x, yb - y, x, y);
    g.rotate((deg - base) * RAD);
    g.fillText(t, 0, 0);
    g.restore();
  });
  const o = shown(base);
  if (o) {
    const p = (x, y) => (tall ? at(500 - y, 500 + x) : at(500 + x, 500 + y));
    g.globalAlpha = o;
    g.fillStyle = "#f3a13c";
    g.beginPath();
    g.moveTo(...p(462, 0));
    g.lineTo(...p(500, -11));
    g.lineTo(...p(500, 11));
    g.fill();
  }
  g.restore();
}
function site(dt) {
  const w = oc.clientWidth,
    h = oc.clientHeight,
    vh = VH;
  tall = w / h < 1;
  const k = tall ? "t" : "w";
  if (k !== kind) {
    reel(k);
    sf = null;
  }
  const D = Math.min(devicePixelRatio || 1, 1.75);
  if (oc.width !== Math.round(w * D) || oc.height !== Math.round(h * D)) {
    for (const c of [oc, pc]) {
      c.width = Math.round(w * D);
      c.height = Math.round(h * D);
    }
    od = "";
  }
  const top = path.getBoundingClientRect().top,
    seen = clamp((vh - on.getBoundingClientRect().top) / (vh * 1.9)),
    push = live ? clamp((vh * 1.55 - top) / (vh * 1.5)) : 0,
    goal = calm ? 12 : push > 0 ? NA - 1 + push * NB : seen * (NA - 1);
  sf = sf === null || calm || Math.abs(goal - sf) > 30 ? goal : mix(sf, goal, 1 - Math.exp(-dt * 11));
  const f = Math.round(sf);
  for (let q = 0; q < 8; q++) {
    pic(f + q);
    if (q < 4) pic(f - q);
  }
  if (f > NA) pic(NF - 1);
  let n = -1;
  for (let q = 0; q < NF && n < 0; q++) n = pics.has(f - q) ? f - q : pics.has(f + q) ? f + q : -1;
  if (live) {
    pc.style.visibility = top <= 0 ? "" : "hidden";
    pin.style.pointerEvents = top <= 0 ? "" : "none";
    pin.style.transform = top > 0 ? `translateY(${-top}px)` : "";
    const g = clamp((sf - NA + 1) / NB);
    otx.style.opacity = osh.style.opacity = 1 - ease(g / 0.22);
    otx.style.visibility = g > 0.22 ? "hidden" : "";
    dial.style.visibility = top <= 0 ? "visible" : "hidden";
    path.style.setProperty("--in", ease((g - 0.8) / 0.2).toFixed(3));
    path.style.setProperty("--shade", clamp(g / 0.3).toFixed(2));
  }
  if (n < 0 || !G) return;
  /* while the camera pushes in, the picture is placed between frames, so it grows without steps */
  const flow = live && sf >= NA - 1,
    exact = flow ? Math.min(sf, NF - 1) : n,
    turned = ang || 0,
    sweep = flow ? ease((clamp((sf - NA + 1) / NB) - 0.12) / 0.6) * 390 : 0,
    c = top <= 0 && live ? pc : oc,
    key = [
      n,
      w,
      h,
      top <= 0,
      flow ? exact.toFixed(3) : "",
      sweep ? turned.toFixed(2) : "",
      pics.has(n + 1),
    ].join("|");
  if (key === od) return;
  od = key;
  const fw = tall ? 720 : 1600,
    fh = tall ? 1280 : 900,
    s = Math.max(w / fw, h / fh),
    fit = (i) => {
      const g = ease((i - NA + 1) / NB);
      return [(w - fw * s) * (tall ? 0.5 : mix(0.5, 0, g)), (h - fh * s) * (tall ? mix(0.5, 0, g) : 0.5)];
    },
    corners = (i) => {
      const [x, y] = fit(i),
        lo = Math.floor(i),
        a = G[lo],
        b = G[lo + 1] || a;
      return a.map((v, j) => {
        const u = mix(v, b[j], i - lo);
        return j % 2 ? y + u * fh * s : x + u * fw * s;
      });
    },
    g = c.getContext("2d", { alpha: false }),
    put = (i) => {
      const [x, y] = fit(i);
      g.drawImage(pics.get(i), x, y, fw * s, fh * s);
    };
  const lo = Math.floor(exact),
    to = flow && corners(exact),
    settled = exact === NF - 1 && n === NF - 1;
  g.imageSmoothingQuality = flow && !settled ? "low" : "high";
  g.setTransform(D, 0, 0, D, 0, 0);
  g.globalAlpha = 1;
  if (
    !flow ||
    settled ||
    !covers(between(corners(pics.has(lo) ? lo : n), to), ...fit(n), fw * s, fh * s, w, h)
  )
    put(n);
  if (flow) {
    for (const [i, o] of [
      [pics.has(lo) ? lo : n, 1],
      [lo + 1, exact - lo],
    ]) {
      if (settled || o < 0.01 || !pics.has(i)) continue;
      const [a, b, c, d, e, f] = between(corners(i), to);
      g.globalAlpha = o;
      g.setTransform(D * a, D * b, D * c, D * d, D * e, D * f);
      put(i);
    }
    g.globalAlpha = 1;
    g.setTransform(1, 0, 0, 1, 0, 0);
    if (sweep > 0) engrave(g, to, D, turned, sweep);
  }
  g.setTransform(1, 0, 0, 1, 0, 0);
  if (!live) return;
  const e = corners(NF - 1),
    R = (e[2] - e[0]) / 2,
    X = e[0] + R,
    Y = e[1] + R;
  dial.style.transform = `translate(${e[0]}px,${e[1]}px) scale(${(e[2] - e[0]) / 1000})`;
  path.style.setProperty("--edge", (X + R).toFixed(1) + "px");
  for (const [a, b] of [
    ["--cx", X],
    ["--cy", Y],
    ["--r", R],
  ])
    club.style.setProperty(a, b.toFixed(1) + "px");
}
const fresh = () => {
  panels.forEach((p) => (p.style.transform = ""));
  measure();
  sizeFlow();
};
let shape = "";
/* a phone's address bar also fires resize; only a real change of size needs a new layout */
const resized = () => {
  VH = ruler.offsetHeight || innerHeight;
  const now = innerWidth + "x" + VH;
  if (now === shape) return;
  shape = now;
  fresh();
};
addEventListener("resize", resized);
resized();
document.fonts?.ready.then(fresh);
let then = 0;
function loop(t) {
  requestAnimationFrame(loop);
  const dt = Math.min(0.05, (t - then) / 1000 || 0.016),
    vh = VH;
  then = t;
  T0 += dt;
  let cur = null;
  for (const s of secs) {
    const r = s.getBoundingClientRect();
    if (r.top <= 40 && r.bottom > 40) cur = s;
  }
  if (cur) {
    head.classList.remove("film");
    const slim = innerWidth <= 820 || innerWidth <= vh,
      pale = !calm && cur.id === "contact" && held(cur) < (slim ? 0.06 : 0.11);
    const ct = club.getBoundingClientRect().top,
      opening = live && cur === path && ct < vh;
    head.style.color = pale ? "#11161b" : cur.dataset.c;
    head.style.backgroundColor = opening ? "transparent" : cur.dataset.b || "transparent";
  }
  mark(cur);
  joins(vh);
  ground(vh);
  if (seen(big)) {
    const r = big.getBoundingClientRect(),
      q = clamp((vh * 0.86 - r.top) / (vh * 0.5 + r.height * 0.55)) * (words.length + 4);
    words.forEach((w, i) =>
      w.style.setProperty("--o", calm ? 1 : (0.16 + 0.84 * clamp((q - i) / 4)).toFixed(2)),
    );
  }
  if (seen(ag) && !calm) request();
  fly(vh);
  if (!asked && $("#ask").getBoundingClientRect().top < vh * 0.35) {
    asked = true;
    if (!calm) write(0);
  }
  if (seen(cv)) {
    if (!calm || !cv.done) {
      records(calm ? 9 : T0);
      cv.done = 1;
    }
  }
  if (near(on) || near(path)) site(dt);
  if (seen($("#client")))
    rows.forEach((r) => {
      const b = r.getBoundingClientRect();
      r.style.setProperty("--o", calm ? 1 : ease((vh * 0.82 - b.top) / (vh * 0.3)).toFixed(2));
    });
  if (seen(path) && !calm && !dragging) {
    const q = held(path, VH) * 4.999,
      n = Math.min(4, Math.floor(q)),
      goal = -Math.min(4, n + ease((q - n - 0.72) / 0.28)) * STEP;
    ang = ang === null ? goal : mix(ang, goal, 1 - Math.exp(-dt * 8));
    if (n !== at) {
      at = n;
      items.forEach((l, i) => l.classList.toggle("on", i === n));
    }
  }
}
/* ---- joins: something in each section becomes the next one ---- */
const club = $("#club"),
  all = $(".all", club),
  withP = $("#with"),
  wins = $$("[data-pan]");
const bars = $("#break"),
  ask = $("#ask"),
  data = $("#data"),
  links = $$("header nav a");
bars.innerHTML = "<i></i>".repeat(20);
const bar = $$("i", bars);
const flyer = document.createElement("span");
flyer.id = "fly";
flyer.setAttribute("aria-hidden", "true");
document.body.append(flyer);
/* the word "words" leaves the sentence and lands in the client's document */
function fly(vh) {
  if (!live) return;
  const top = ag.getBoundingClientRect().top,
    p = clamp((vh * 0.62 - top) / (vh * 0.58)),
    r = key.getBoundingClientRect();
  const lit = clamp((vh * 0.52 - r.top) / (vh * 0.16));
  key.style.setProperty("--k", p > 0 ? 0 : ease(lit).toFixed(3));
  if (p <= 0 || p >= 1) {
    flyer.style.visibility = "hidden";
    return;
  }
  const b = toks.a.getBoundingClientRect();
  toks.a.style.opacity = 0;
  const u = ease(p),
    txt = p < 0.45 ? "words" : toks.a.textContent;
  if (flyer.textContent !== txt) flyer.textContent = txt;
  const h = mix(r.height, b.height, u),
    y = mix(r.top, b.top, u) - Math.sin(u * Math.PI) * vh * 0.05;
  flyer.style.visibility = "visible";
  flyer.style.transform = `translate(${mix(r.left, b.left, u).toFixed(1)}px,${y.toFixed(1)}px) scale(${(h / 34).toFixed(3)})`;
}
function joins(vh) {
  if (!live) return;
  let r = ask.getBoundingClientRect();
  /* a blue label opens up into the whole blue section */
  if (r.top < vh && r.top > -vh) {
    const k = ease((vh * 0.97 - r.top) / (vh * 0.72));
    ask.style.setProperty("--a", ease((k - 0.62) / 0.34).toFixed(3));
    ask.style.clipPath =
      k >= 1
        ? "none"
        : `inset(0 ${mix(38, 0, k).toFixed(2)}% ${mix(r.height - 64, 0, clamp(k * 1.6)).toFixed(0)}px round ${mix(10, 0, k).toFixed(1)}px)`;
  }
  /* the blue breaks into records */
  r = data.getBoundingClientRect();
  if (r.top < vh * 1.1 && r.top > -vh) {
    const k = (vh * 0.9 - r.top) / (vh * 0.62);
    bar.forEach((b, i) => {
      const o = Math.abs(Math.sin(i * 12.9898 + 4) * 43758.5453) % 1;
      b.style.transform = `scaleX(${(1 - ease(k * 2.1 - (1 - i / 20) * 0.45 - o * 0.65)).toFixed(3)})`;
    });
    bars.style.visibility = k > 1 ? "hidden" : "";
  }
  /* the records settle into the lines of the next page */
  rows.forEach((e, i) => {
    const b = e.getBoundingClientRect();
    if (b.top < vh * 1.1) e.style.setProperty("--d", ease((vh - b.top) / (vh * 0.3)).toFixed(3));
  });
  /* the page opens onto the machine */
  r = on.getBoundingClientRect();
  if (r.top < vh && r.bottom > 0) {
    const k = ease(1 - r.top / vh);
    oin.style.clipPath =
      k >= 1
        ? "none"
        : `inset(${mix(16, 0, k).toFixed(2)}% ${mix(30, 0, k).toFixed(2)}% 0 round ${mix(16, 0, k).toFixed(1)}px)`;
  }
}
/* the dial opens into the ground, the boundary curve opens into the next page, the screens pan as they pass */
function ground(vh) {
  if (live) {
    const r = club.getBoundingClientRect();
    if (r.top > 0 && r.top < vh) {
      const q = 1 - r.top / vh,
        b = dial.getBoundingClientRect(),
        x = b.left + b.width / 2,
        y = b.top + b.height / 2,
        far = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, vh - y)) + 4;
      all.style.transform = `translateY(${-r.top}px)`;
      all.style.clipPath = `circle(${(far * ease(q / 0.94)).toFixed(1)}px at ${x.toFixed(1)}px ${y.toFixed(1)}px)`;
    } else if (r.top >= vh) all.style.clipPath = "circle(0 at 0 0)";
    else if (all.style.clipPath) all.style.clipPath = all.style.transform = "";
    const w = withP.getBoundingClientRect();
    if (w.top < vh * 1.3 && w.top > -vh)
      withP.style.setProperty("--c", (1 - ease((vh * 0.8 - w.top) / (vh * 0.7))).toFixed(3));
  }
  if (!calm)
    wins.forEach((w) => {
      const b = w.getBoundingClientRect();
      if (b.top > vh || b.bottom < 0) return;
      const img = w.firstElementChild,
        room = 1 - b.height / Math.max(1, img.offsetHeight);
      w.style.setProperty("--p", (clamp((vh * 0.8 - b.top) / (vh * 0.95)) * room * 100).toFixed(2));
    });
}
/* one round of Trump Cards on real careers */
{
  const CARDS = [
      ["Adam Gilchrist", "Australia", 287, 9619, 35.89, 16, 0, 417],
      ["Ricky Ponting", "Australia", 375, 13704, 42.03, 30, 3, 160],
      ["Glenn McGrath", "Australia", 250, 115, 3.83, 0, 381, 37],
      ["Shakib Al Hasan", "Bangladesh", 247, 7570, 37.29, 9, 317, 60],
      ["Mushfiqur Rahim", "Bangladesh", 274, 7795, 36.42, 9, 0, 243],
      ["Rahul Dravid", "India", 344, 10889, 39.16, 12, 4, 196],
      ["Anil Kumble", "India", 271, 938, 10.53, 0, 337, 85],
      ["Yuvraj Singh", "India", 304, 8701, 36.55, 14, 111, 94],
      ["MS Dhoni", "India", 350, 10773, 50.57, 10, 1, 321],
      ["Sourav Ganguly", "India", 311, 11363, 41.02, 22, 100, 100],
      ["Rohit Sharma", "India", 299, 12470, 49.28, 37, 9, 112],
      ["Virender Sehwag", "India", 251, 8273, 35.05, 15, 96, 93],
      ["Virat Kohli", "India", 325, 15449, 58.74, 57, 5, 173],
      ["Sachin Tendulkar", "India", 463, 18426, 44.83, 49, 154, 140],
      ["Ross Taylor", "New Zealand", 236, 8607, 47.55, 21, 0, 142],
      ["Daniel Vettori", "New Zealand", 295, 2253, 17.33, 0, 305, 88],
      ["Shahid Afridi", "Pakistan", 398, 8064, 23.57, 6, 395, 127],
      ["Jacques Kallis", "South Africa", 329, 11579, 44.36, 17, 273, 131],
      ["Shaun Pollock", "South Africa", 303, 3519, 26.45, 1, 393, 108],
      ["Muttiah Muralitharan", "Sri Lanka", 350, 674, 6.8, 0, 534, 130],
      ["Kumar Sangakkara", "Sri Lanka", 404, 14234, 41.98, 25, 0, 403],
      ["Chaminda Vaas", "Sri Lanka", 322, 2025, 13.68, 0, 400, 60],
      ["Sanath Jayasuriya", "Sri Lanka", 445, 13430, 32.36, 28, 323, 123],
      ["Brian Lara", "West Indies", 299, 10405, 40.48, 19, 4, 120],
      ["Chris Gayle", "West Indies", 301, 10480, 37.83, 25, 167, 124],
    ],
    S = [
      ["Matches", 2],
      ["Runs", 3],
      ["Average", 4],
      ["Hundreds", 5],
      ["Wickets", 6],
      ["Catches", 7],
    ],
    mine = $("#mine"),
    th = $("#theirs"),
    front = $(".front", th),
    say = $(".duel .ask"),
    sc = $("#score");
  let me = 0,
    them = 0,
    pack = [],
    a,
    b,
    first = true;
  const num = (v) => v.toLocaleString("en-US"),
    face = (el, c, tag) => {
      el.innerHTML =
        `<h3>${c[0]}</h3><p>${c[1]}</p>` +
        S.map(([n, i]) =>
          tag === "button"
            ? `<button type="button" data-i="${i}"><span>${n}</span><b>${num(c[i])}</b></button>`
            : `<div class="st" data-i="${i}"><span>${n}</span><b>${num(c[i])}</b></div>`,
        ).join("");
    };
  const deal = () => {
    if (pack.length < 2) pack = CARDS.slice().sort(() => Math.random() - 0.5);
    if (first) {
      const k = CARDS.findIndex((c) => c[0] === "Sachin Tendulkar");
      pack = pack.filter((c) => c !== CARDS[k]);
      pack.push(CARDS[k]);
      first = false;
    }
    a = pack.pop();
    b = pack.pop();
    th.classList.remove("open");
    front.setAttribute("aria-hidden", "true");
    face(mine, a, "button");
    setTimeout(() => face(front, b, "div"), calm ? 0 : 350);
    say.textContent = "Your call. Which number wins?";
  };
  mine.addEventListener("click", (e) => {
    const t = e.target.closest("button");
    if (!t || t.disabled) return;
    const i = +t.dataset.i,
      w = a[i] - b[i];
    face(front, b, "div");
    $$("button", mine).forEach((x) => (x.disabled = true));
    th.classList.add("open");
    front.removeAttribute("aria-hidden");
    const o = $(`[data-i="${i}"]`, front);
    if (w > 0) me++;
    if (w < 0) them++;
    t.classList.add(w >= 0 ? "win1" : "lose1");
    o.classList.add(w <= 0 ? "win1" : "lose1");
    say.textContent =
      w > 0
        ? `You win: ${num(a[i])} beats ${num(b[i])}.`
        : w < 0
          ? `They win: ${num(b[i])} beats ${num(a[i])}.`
          : "Level. No point.";
    sc.textContent = `You ${me}, them ${them}`;
    $("#deal").focus({ preventScroll: true });
  });
  $("#deal").addEventListener("click", deal);
  deal();
}
{
  const G = [
      "Jumble Rumble",
      "Housie",
      "Twin Hunt",
      "Pass the Bomb",
      "Frozen Brains",
      "Poster Puzzle",
      "Scene Stealer",
      "Hot & Cold",
      "Star Trio",
      "Missing Link",
      "Odd One Out",
      "Release Ladder",
      "Dumb Charades",
    ],
    g = $("#game");
  let run = 0;
  $("#spin").addEventListener("click", () => {
    const me = ++run,
      rest = G.filter((x) => x !== g.textContent),
      pick = rest[Math.floor(Math.random() * rest.length)];
    if (calm) {
      g.textContent = pick;
      return;
    }
    g.setAttribute("aria-live", "off");
    let n = 0;
    (function t() {
      if (me !== run) return;
      if (n++ < 13) {
        g.textContent = G[(n * 5) % G.length];
        setTimeout(t, 45 + n * n * 1.1);
      } else {
        g.setAttribute("aria-live", "polite");
        g.textContent = pick;
      }
    })();
  });
}
/* Pavan's name carries a window onto Pavan's site: it opens beside the name, grows under the pointer, and becomes the site when followed */
{
  const whos = $$(".who"),
    pk = document.createElement("div");
  pk.id = "peek";
  pk.setAttribute("aria-hidden", "true");
  pk.innerHTML = '<div class="reel"></div><img alt=""><span>pavanseshukumar.github.io</span>';
  document.body.append(pk);
  const full = $("img", pk);
  let cur = null,
    gone = false,
    an = null,
    f = 0,
    tx = 0,
    ty = 0,
    px = 0,
    py = 0;
  const inView = new IntersectionObserver(
    (es) =>
      es.forEach((e) => {
        e.target.near = e.isIntersecting;
        if (e.isIntersecting) {
          e.target.classList.add("seen");
          if (!full.src)
            full.src = innerWidth < VH && innerWidth < 700 ? "/img/pavan-phone.webp" : "/img/pavan-full.webp";
        }
      }),
    { threshold: 0.6 },
  );
  whos.forEach((w) => inView.observe(w));
  if (!calm)
    setInterval(() => {
      if (document.hidden || gone || !whos.some((w) => w.near)) return;
      f = (f + 1) % 6;
      for (const e of [...whos, pk]) e.style.setProperty("--f", f);
    }, 1150);
  const small = (w) => {
      const p = $(".peep", w),
        b = p.getBoundingClientRect();
      return {
        left: b.left,
        top: b.top,
        width: b.width,
        height: b.height,
        borderRadius: getComputedStyle(p).borderTopLeftRadius,
      };
    },
    px_ = (o) => ({
      left: o.left + "px",
      top: o.top + "px",
      width: o.width + "px",
      height: o.height + "px",
      borderRadius: o.borderRadius,
    });
  const now_ = () => {
      const b = pk.getBoundingClientRect();
      return {
        left: b.left,
        top: b.top,
        width: b.width,
        height: b.height,
        borderRadius: getComputedStyle(pk).borderTopLeftRadius,
      };
    },
    to = (a, b, ms) => {
      an?.cancel();
      Object.assign(pk.style, px_(b));
      pk.style.visibility = "visible";
      an = pk.animate([px_(a), px_(b)], { duration: calm ? 0 : ms, easing: "cubic-bezier(.2,.85,.2,1)" });
      return an.finished.catch(() => "cut");
    };
  const card = (w) => {
    const s = small(w),
      W = Math.min(400, innerWidth * 0.34),
      H = W * 0.625,
      l = clamp(s.left + s.width / 2 - W * 0.3, 16, innerWidth - W - 16),
      t = s.top - H - 14 > 64 ? s.top - H - 14 : w.getBoundingClientRect().bottom + 14;
    return { left: l, top: t, width: W, height: H, borderRadius: "14px" };
  };
  const open = (w) => {
      if (gone) return;
      const from = cur === w ? now_() : small(w);
      if (cur && cur !== w) cur.classList.remove("out");
      cur = w;
      w.classList.add("seen", "out");
      pk.classList.add("open");
      to(from, card(w), 520);
    },
    shut = () => {
      if (!cur || gone) return;
      const w = cur;
      pk.classList.remove("open");
      pk.style.translate = "";
      tx = ty = px = py = 0;
      to(now_(), small(w), 340).then((r) => {
        if (r === "cut") return;
        pk.style.visibility = "hidden";
        w.classList.remove("out");
        if (cur === w) cur = null;
      });
    };
  for (const w of whos) {
    w.addEventListener("pointerenter", (e) => {
      if (e.pointerType === "mouse") open(w);
    });
    w.addEventListener("pointerleave", (e) => {
      if (e.pointerType === "mouse") shut();
    });
    w.addEventListener("focus", () => {
      if (w.matches(":focus-visible")) open(w);
    });
    w.addEventListener("blur", shut);
    w.addEventListener("pointermove", (e) => {
      const b = w.getBoundingClientRect();
      tx = ((e.clientX - b.left) / b.width - 0.5) * 46;
      ty = ((e.clientY - b.top) / b.height - 0.5) * 16;
    });
    w.addEventListener("click", (e) => {
      if (calm || w.direct || e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
      e.preventDefault();
      if (gone) return;
      const from = cur === w ? now_() : small(w);
      gone = true;
      cur = w;
      w.classList.add("out");
      pk.style.translate = "";
      for (const x of [...whos, pk]) x.style.setProperty("--f", 0);
      pk.classList.add("go");
      to(from, { left: 0, top: 0, width: innerWidth, height: innerHeight, borderRadius: "0px" }, 620).then(
        () => {
          w.direct = true;
          w.click();
          w.direct = false;
          setTimeout(reset, 1600);
        },
      );
    });
  }
  const reset = () => {
    an?.cancel();
    gone = false;
    pk.classList.remove("go", "open");
    pk.style.visibility = "hidden";
    pk.style.translate = "";
    cur?.classList.remove("out");
    cur = null;
  };
  addEventListener("pageshow", (e) => {
    if (e.persisted) reset();
  });
  addEventListener(
    "scroll",
    () => {
      if (cur && !gone) {
        an?.cancel();
        reset();
      }
    },
    { passive: true },
  );
  if (!calm)
    (function drift() {
      requestAnimationFrame(drift);
      if (!cur || gone) return;
      px += (tx - px) * 0.12;
      py += (ty - py) * 0.12;
      pk.style.translate = `${px.toFixed(1)}px ${py.toFixed(1)}px`;
    })();
}
let lit = null;
function mark(s) {
  const id = s
    ? {
        now: "",
        projects: "projects",
        agents: "projects",
        saved: "projects",
        ask: "projects",
        data: "projects",
        client: "projects",
        path: "path",
        club: "projects",
        with: "projects",
        more: "projects",
        contact: "contact",
      }[s.id] || ""
    : "";
  if (id === lit) return;
  lit = id;
  links.forEach((a) =>
    a.hash === "#" + id ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current"),
  );
}
/* ---- small responses ---- */
const go = (y) => scrollTo({ top: y, behavior: calm ? "instant" : "smooth" });
$$("#rail button").forEach((b, i) =>
  b.addEventListener("click", () =>
    go(ag.getBoundingClientRect().top + scrollY + ((i + 0.5) / 5.999) * (ag.offsetHeight - VH)),
  ),
);
/* project list: the window follows the row you point at, focus, or scroll to */
{
  const rows = $$("#projects li"),
    views = $$("#projects .look img"),
    list = $("#projects ol");
  let at = 0,
    pointed = false;
  const pick = (i) => {
    if (i === at) return;
    rows.forEach((r, k) => r.classList.toggle("on", k === i));
    views.forEach((v, k) => {
      v.classList.toggle("was", k === at);
      v.classList.toggle("on", k === i);
    });
    at = i;
  };
  rows.forEach((r, i) => {
    r.addEventListener("pointerenter", (e) => {
      if (e.pointerType !== "mouse") return;
      pointed = true;
      pick(i);
    });
    r.addEventListener("focusin", () => pick(i));
    // a case study opens with this picture, so the browser can carry it across to the next page
    r.addEventListener("click", () => {
      pick(i);
      views.forEach((v, k) => (v.style.viewTransitionName = k === i ? "shot" : ""));
    });
  });
  list.addEventListener("pointerleave", () => {
    pointed = false;
  });
  addEventListener(
    "scroll",
    () => {
      const box = list.getBoundingClientRect();
      if (pointed || box.top > VH || box.bottom < 0) return;
      // the active row drifts down the screen as the list goes by, so the first and last both get a turn
      const from = innerWidth <= 820 || innerWidth <= VH ? 0.55 : 0.32,
        gone = (VH * from - box.top) / Math.max(1, box.height - VH * (0.8 - from));
      pick(Math.min(rows.length - 1, Math.floor(clamp(gone) * rows.length)));
    },
    { passive: true },
  );
}
/* results roll up once, when they arrive */
if (live) {
  const io = new IntersectionObserver(
    (es) =>
      es.forEach((e) => {
        if (!e.isIntersecting) return;
        io.unobserve(e.target);
        const el = e.target,
          full = el.textContent,
          [, n, rest] = full.match(/^([\d.,]+)(.*)$/),
          v = +n.replace(/,/g, ""),
          d = (n.split(".")[1] || "").length,
          t0 = performance.now();
        (function f() {
          const q = clamp((performance.now() - t0) / 1100);
          el.textContent =
            q < 1
              ? (v * (1 - (1 - q) ** 4)).toLocaleString("en-US", {
                  minimumFractionDigits: d,
                  maximumFractionDigits: d,
                  useGrouping: n.includes(","),
                }) + rest
              : full;
          if (q < 1) requestAnimationFrame(f);
        })();
      }),
    { threshold: 0.3 },
  );
  $$(".num").forEach((n) => io.observe(n));
}
/* drag the dial and the page follows */
let dragging = false,
  a0 = 0,
  y0 = 0;
{
  const angle = (e) => {
    const b = dial.getBoundingClientRect();
    return (Math.atan2(e.clientY - b.top - b.height / 2, e.clientX - b.left - b.width / 2) * 180) / Math.PI;
  };
  const span = () => (path.offsetHeight - 2 * VH) / 5 / STEP;
  dial.addEventListener("pointerdown", (e) => {
    if (e.pointerType === "touch" || calm) return;
    e.preventDefault();
    dial.setPointerCapture(e.pointerId);
    dial.classList.add("drag");
    a0 = angle(e);
    y0 = scrollY;
    dial.on = true;
  });
  dial.addEventListener("pointermove", (e) => {
    if (!dial.on) return;
    let d = angle(e) - a0;
    d = ((d + 540) % 360) - 180;
    const top = path.getBoundingClientRect().top + scrollY;
    scrollTo({
      top: clamp(y0 - d * span(), top, top + path.offsetHeight - 2 * VH),
      behavior: "instant",
    });
  });
  const end = () => {
    dial.on = false;
    dial.classList.remove("drag");
  };
  dial.addEventListener("pointerup", end);
  dial.addEventListener("pointercancel", end);
}
{
  const h = $("#helmet"),
    b = $("button", h);
  b.addEventListener("click", () => {
    const ok = b.getAttribute("aria-checked") !== "true";
    b.setAttribute("aria-checked", ok);
    h.classList.toggle("ok", ok);
    $("p", h).textContent = ok ? "Engine can start" : "Engine locked";
  });
  const g = $("#gap"),
    i = $("input", g),
    road = $(".road", g),
    set = () => {
      const near = i.value > 68;
      g.style.setProperty("--x", `calc((100% - 126px) * ${i.value / 100})`);
      g.classList.toggle("warn", near);
      const t = near ? "Collision warning" : "Safe distance";
      if ($("p", g).textContent !== t) $("p", g).textContent = t;
    };
  i.addEventListener("input", set);
  set();
}
requestAnimationFrame(loop);

export {};
