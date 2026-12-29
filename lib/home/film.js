// The opening film: loads the frames, draws them as you scroll, and hands over from the laptop screen to the page.
import film from "./film.json";
import { between, covers, flood } from "./warp";
import { nameplate } from "./name";
const $ = (s) => document.querySelector(s),
  clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)),
  mix = (a, b, t) => a + (b - a) * t,
  ease = (t) => ((t = clamp(t)), t * t * (3 - 2 * t));
const root = document.documentElement,
  box = $("#film"),
  stage = $("#stage"),
  cv = $("#cv"),
  cx = cv.getContext("2d", { alpha: false }),
  scr = $("#screen"),
  home = $("#home"),
  l1 = $("#l1"),
  l2 = $("#l2"),
  cue = $("#cue"),
  words = [...scr.children],
  real = [...home.children],
  lines = [...scr.querySelectorAll(".ln i")],
  skip = $("#skip"),
  head = $("header");
const calm = matchMedia("(prefers-reduced-motion:reduce)").matches;
if (calm) root.classList.add("still");
const n = film.shots,
  at = {};
let N = 0;
for (const k of "abcde") {
  at[k] = N;
  N += n[k];
}
/* scroll share of each shot; the last stretch holds his name */
const START = 9,
  CUT = [
    [0, START],
    [0.08, at.b],
    [0.23, at.c],
    [0.33, at.d],
    [0.8, at.e],
    [0.92, N - 1],
    [1, N - 1],
  ],
  frameAt = (p) => {
    for (let i = 1; i < CUT.length; i++)
      if (p <= CUT[i][0]) {
        const [a, f] = CUT[i - 1],
          [b, g] = CUT[i];
        return mix(f, g, (p - a) / (b - a));
      }
    return N - 1;
  };
/* ---------- frames: rough pass first, then the gaps; only frames near the playhead stay decoded ---------- */
let kind = "",
  blobs = [],
  maps = new Map(),
  gen = 0,
  lamps = null,
  W = 0,
  H = 0,
  D = 1,
  drawn = -1;
async function load(k) {
  kind = k;
  const g = ++gen;
  blobs = Array(N);
  maps.forEach((m) => m.close?.());
  maps.clear();
  plate?.forget();
  drawn = -1;
  boot.got = 0;
  boot.ok = false;
  boot.need = film.load[k].reduce((a, b) => a + b);
  const lamp = light(k, g);
  let j = 0;
  const PACKS = 6;
  /* six packs of frames per shape; the first alone gives a rough version of the whole film */
  const work = async () => {
    while (j < PACKS && g === gen) {
      const c = j++;
      for (let t = 0; t < 4; t++)
        try {
          for (const [i, d] of JSON.parse(await (await bytes(`/film/${k}${c}.json`, g, c < 2)).text())) {
            if (g !== gen) return;
            blobs[i] = webp(d);
          }
          break;
        } catch {
          await new Promise((r) => setTimeout(r, 400 * (t + 1)));
        }
      if (c < 2) return;
    }
  };
  await Promise.all([lamp, work(), work()]);
  if (g === gen) boot.ok = true;
  await Promise.all([work(), work(), work()]);
}
const webp = (d) => new Blob([Uint8Array.from(atob(d), (c) => c.charCodeAt(0))], { type: "image/webp" });
/* ---------- loading: real bytes, shown on the hinge's own marks ---------- */
const boot = { on: root.classList.contains("boot"), got: 0, need: 1, shown: 0, ok: false, hold: 0 },
  again = (() => {
    try {
      const v = sessionStorage.getItem("film");
      sessionStorage.setItem("film", "1");
      return !!v;
    } catch {
      return false;
    }
  })();
async function bytes(url, g, counts) {
  let mine = 0;
  try {
    const r = await fetch(url);
    if (!r.ok) throw 0;
    const rd = r.body.getReader(),
      parts = [];
    for (;;) {
      const { done, value } = await rd.read();
      if (done) break;
      parts.push(value);
      if (counts && g === gen) {
        mine += value.length;
        boot.got += value.length;
      }
    }
    return new Blob(parts);
  } catch (e) {
    if (g === gen) boot.got -= mine;
    throw e;
  }
}
const ticks = Object.fromEntries(
  ["w", "t"].map((k) => {
    const v = document.querySelector(".k" + k);
    return [k, { v, p: [...v.querySelectorAll("path")], t: v.querySelector("text") }];
  }),
);
function ready(why) {
  boot.on = false;
  root.classList.remove("boot");
  root.classList.add("lit", "full");
  if (why) {
    intro.done = true;
  }
}
function loading(dt) {
  if (scrollY > H * 0.3) return ready(true);
  const k = ticks[kind],
    goal = boot.ok ? 1 : Math.min(0.99, boot.got / boot.need);
  boot.shown = Math.min(goal, boot.shown + dt * (again ? 2.6 : 0.62));
  const s = boot.shown,
    n = k.p.length,
    at = s * (n - 1),
    i = Math.floor(at),
    y = (j) => +k.p[Math.min(n - 1, j)].getAttribute("d").match(/ (\d+)l/)[1];
  k.p.forEach((e, j) => e.classList.toggle("on", j <= at && s > 0));
  k.t.textContent = Math.round(s * 100);
  k.t.setAttribute(
    "y",
    clamp(mix(y(i), y(i + 1), at - i), kind === "w" ? 60 : 0, kind === "w" ? 840 : 1280).toFixed(1),
  );
  if (s >= 1) {
    boot.hold += dt;
    root.classList.add("full");
    if (boot.hold > 0.45) {
      boot.on = false;
      root.classList.add("lit");
    }
  }
}
/* the opening: five photographs of the same frame, each with the lamp further along, blended on every screen refresh */
async function light(k, g) {
  lamps = null;
  const get = async (i) => {
    const b = await bytes(`/film/${k}-light${i}.webp`, g, true);
    return [b, await createImageBitmap(b)];
  };
  try {
    const L = await Promise.all([0, 1, 2, 3, 4].map(get));
    if (g !== gen) return;
    blobs[START] = L[4][0];
    lamps = L.map((x) => x[1]);
    const own = await createImageBitmap(L[4][0]);
    if (g !== gen) return own.close();
    if (maps.has(START)) own.close();
    else maps.set(START, own);
  } catch {
    if (g === gen) lamps = [];
  }
}
const LAMP = 3.2;
function opening() {
  const u = clamp(intro.t / LAMP),
    s = (1 - Math.pow(1 - u, 1.7)) * 5,
    i = Math.min(4, Math.floor(s)),
    f = s - i,
    [x, y, k] = fit(),
    [w, h] = film[kind].size,
    put = (m, a) => {
      cx.globalAlpha = a;
      cx.drawImage(m, x * D, y * D, w * k * D, h * k * D);
    };
  cx.imageSmoothingQuality = "high";
  cx.globalAlpha = 1;
  if (i) put(lamps[i - 1], 1);
  else {
    cx.fillStyle = "#000";
    cx.fillRect(0, 0, cv.width, cv.height);
  }
  put(lamps[i], f);
  cx.globalAlpha = 1;
  drawn = -1;
  if (u >= 1) intro.done = true;
}
const busy = new Set();
function decode(i) {
  const key = gen + ":" + i;
  if (!blobs[i] || maps.has(i) || busy.has(key)) return;
  busy.add(key);
  const g = gen;
  createImageBitmap(blobs[i])
    .then((m) => {
      busy.delete(key);
      if (g !== gen) return m.close();
      maps.set(i, m);
      drawn = -1;
      if (maps.size > 34) {
        let far = -1,
          d = -1;
        for (const k of maps.keys()) {
          const e = Math.abs(k - now);
          if (e > d) {
            d = e;
            far = k;
          }
        }
        maps.get(far).close();
        maps.delete(far);
      }
    })
    .catch(() => busy.delete(key));
}
let now = 0;
function show(f) {
  now = Math.round(f);
  let hit = -1,
    blob = -1;
  for (let d = 0; d < N; d++) {
    for (const i of [now - d, now + d])
      if (i >= 0 && i < N) {
        if (hit < 0 && maps.has(i)) hit = i;
        if (blob < 0 && blobs[i]) blob = i;
      }
    if (hit >= 0 && blob >= 0) break;
  }
  if (blob >= 0) decode(blob);
  for (let d = 1; d < 9; d++) {
    decode(now + d);
    if (d < 5) decode(now - d);
  }
  if (!intro.done && !calm) return now;
  return hit < 0 ? now : hit;
}
const PAPER = "#edf1f4";
/* his name on the page, with the first shot of the film behind the letters */
const plate = nameplate({ home, frame: (i) => blobs[START + i], frames: 7, calm });
/** The laptop screen's corners on the page at frame f, which may fall between two frames. */
function corners(f) {
  const lo = Math.floor(f),
    a = film[kind].rows[lo],
    b = film[kind].rows[lo + 1] || a;
  if (!a) return null;
  const [x, y, s] = fit(),
    [w, h] = film[kind].size;
  return a.slice(1).map((v, i) => {
    const u = mix(v, b[i + 1], f - lo);
    return i % 2 ? y + u * h * s : x + u * w * s;
  });
}
/** Draw frame F. Near the end the picture is carried along with the screen, then the screen's colour spreads over it. */
function draw(F, f, to, spread) {
  const m = maps.get(F);
  if (!m || (!intro.done && !calm)) return;
  const key = to
    ? [F, f.toFixed(3), to[0].toFixed(1), to[1].toFixed(1), to[2].toFixed(1), spread.toFixed(0)].join()
    : F;
  if (key === drawn) return;
  drawn = key;
  const [x, y, s] = fit(),
    [w, h] = film[kind].size,
    put = (m) => cx.drawImage(m, x, y, w * s, h * s);
  cx.imageSmoothingQuality = to ? "low" : "high";
  cx.globalAlpha = 1;
  cx.setTransform(D, 0, 0, D, 0, 0);
  if (spread >= Math.hypot(W, H) * 0.9) {
    cx.fillStyle = PAPER;
    cx.fillRect(0, 0, W, H);
    return cx.setTransform(1, 0, 0, 1, 0, 0);
  }
  const lo = Math.floor(f),
    first = to && corners(maps.has(lo) ? lo : F);
  // the unmoved frame only shows if the moved one leaves an edge uncovered
  if (!first || !covers(between(first, to), x, y, w * s, h * s, W, H)) put(m);
  if (to) {
    for (const [i, o] of [
      [maps.has(lo) ? lo : F, 1],
      [lo + 1, f - lo],
    ]) {
      const own = o > 0.01 && maps.has(i) && corners(i);
      if (!own) continue;
      const [a, b, c, d, e, g] = between(own, to);
      cx.globalAlpha = o;
      cx.setTransform(D * a, D * b, D * c, D * d, D * e, D * g);
      put(maps.get(i));
    }
    cx.globalAlpha = 1;
    cx.setTransform(D, 0, 0, D, 0, 0);
    if (spread > 0) flood(cx, to, spread, PAPER);
  }
  cx.setTransform(1, 0, 0, 1, 0, 0);
}
const REF = { w: [1600, 900], t: [720, 1280] };
function fit() {
  const [w, h] = film[kind].size,
    s = Math.max(W / w, H / h);
  return [(W - w * s) / 2, (H - h * s) / 2, s];
}
function size() {
  W = stage.clientWidth;
  H = stage.clientHeight;
  const k = W / H < 1 ? "t" : "w",
    r = REF[k];
  D = Math.min(devicePixelRatio || 1, Math.max(1, Math.min(r[0] / W, r[1] / H) * 1.25));
  const w = Math.round(W * D),
    h = Math.round(H * D);
  // setting a canvas's size wipes it, so leave it alone when only the phone's address bar moved
  if (cv.width !== w || cv.height !== h) {
    cv.width = w;
    cv.height = h;
    drawn = -1;
  }
  if (k !== kind) load(k);
}
const intro = { t: 0, done: false },
  loadBox = $("#load"),
  dim = $("#dim"),
  shade = $("#shade"),
  said = [...l1.querySelectorAll("i")];
addEventListener("resize", size);
size();
/* ---------- pin the page to the laptop: four corners to a css matrix ---------- */
function pin(c, el = scr) {
  const [x0, y0, x1, y1, x2, y2, x3, y3] = c,
    w = 1440,
    h = 900,
    a = x1 - x2,
    b = x3 - x2,
    d = x0 - x1 + x2 - x3,
    e = y1 - y2,
    f = y3 - y2,
    g = y0 - y1 + y2 - y3,
    z = a * f - b * e,
    u = (d * f - b * g) / z,
    v = (a * g - d * e) / z;
  el.style.transform = `matrix3d(${[(x1 - x0 + u * x1) / w, (y1 - y0 + u * y1) / w, 0, u / w, (x3 - x0 + v * x3) / h, (y3 - y0 + v * y3) / h, 0, v / h, 0, 0, 1, 0, x0, y0, 0, 1].join()})`;
}
/* the hero arrives on the laptop: two lines of his name, then the rest */
function arrive(q) {
  lines.forEach((l, i) => {
    l.style.transform = `translateY(${((1 - ease((q - i * 0.1) / 0.34)) * 118).toFixed(1)}%)`;
  });
  words.slice(1).forEach((e, i) => {
    const o = ease((q - 0.3 - i * 0.1) / 0.22);
    e.style.opacity = o;
    e.style.transform = `translateY(${((1 - o) * 22).toFixed(1)}px)`;
  });
}
/* the same words leave the laptop and take their place on the page */
let seat = null;
const sit = () => {
  if (seat) return seat;
  seat = real.map((e) => ({ x: e.offsetLeft, y: e.offsetTop, z: parseFloat(getComputedStyle(e).fontSize) }));
  // on phones the job title wraps; give it the same measure on the laptop so it wraps in the same places
  for (const i of [1, 2]) {
    const size = parseFloat(getComputedStyle(words[i]).fontSize);
    words[i].style.maxWidth =
      kind === "t" ? `${((home.clientWidth - 2 * seat[0].x) / seat[i].z) * size}px` : "";
  }
  return seat;
};
/* where the laptop's screen has to end up for his name to sit exactly where the page has it */
function target() {
  const { x, y, z } = sit()[0],
    a = words[0],
    k = z / parseFloat(getComputedStyle(a).fontSize);
  return [x - a.offsetLeft * k, y - a.offsetTop * k, k];
}
addEventListener("resize", () => {
  seat = null;
});
document.fonts?.ready.then(() => {
  seat = null;
});
function settle(t) {
  if (t >= 1 || calm) {
    real.forEach((e) => {
      e.style.transform = e.style.opacity = "";
    });
    return;
  }
  sit();
  const k = scr.getBoundingClientRect().width / 1440;
  real.forEach((e, i) => {
    const { x, y, z } = seat[i],
      a = words[i],
      r = a.getBoundingClientRect(),
      u = 1 - t;
    if (!r.width) {
      const o = ease((t - (i - 2) * 0.15) / 0.6);
      e.style.opacity = o;
      e.style.transform = `translateY(${((1 - o) * 24).toFixed(1)}px)`;
      return;
    }
    const c = (parseFloat(getComputedStyle(a).fontSize) * k) / z;
    e.style.opacity = "";
    e.style.transform = `translate(${((r.left - x) * u).toFixed(2)}px,${((r.top - y) * u).toFixed(2)}px) scale(${mix(1, c, u).toFixed(5)})`;
  });
}
/* ---------- one frame ---------- */
let sm = null,
  last = 0;
const range = () => box.offsetHeight - H,
  prog = () => clamp((scrollY - box.offsetTop) / range());
function paint(p) {
  if (intro.done && !boot.on && root.classList.contains("boot")) root.classList.remove("boot");
  let f = frameAt(p);
  if (calm) {
    f = p < 0.5 ? at.e - 1 : N - 1;
    p = p < 0.5 ? 0.8 : 1;
  }
  if (kind === "t") f = Math.min(f, frameAt(0.838));
  const F = show(f),
    row = film[kind].rows[F],
    glide = calm ? 0 : ease((p - (kind === "t" ? 0.825 : 0.855)) / (kind === "t" ? 0.07 : 0.06)),
    out = calm ? +(p > 0.9) : ease((p - (kind === "t" ? 0.895 : 0.92)) / 0.04);
  shade.style.opacity = 1 - ease(glide * 8);
  if (row) {
    const push = f >= at.e - 1 || glide > 0;
    let c = corners(push ? f : F);
    if (glide > 0) {
      const [X, Y, k] = target(),
        q = [X, Y, X + 1440 * k, Y, X + 1440 * k, Y + 900 * k, X, Y + 900 * k];
      c = c.map((v, i) => mix(v, q[i], glide));
    }
    draw(F, f, push && !calm ? c : null, Math.pow(clamp((glide - 0.06) / 0.86), 1.6) * Math.hypot(W, H));
    pin(c);
    scr.style.opacity = row[0];
    scr.style.visibility = out > 0 ? "hidden" : "";
    arrive(calm ? 1 : (f - (at.d + n.d * 0.5)) / (n.d * 0.5));
  } else {
    scr.style.visibility = "hidden";
    draw(F, f, null, 0);
  }
  const text = (el, a, b, y) => {
    const o = ease((p - a) / 0.025) * (1 - ease((p - b) / 0.025));
    el.style.opacity = calm ? 0 : o;
    el.style.transform = `translateY(${((1 - ease((p - a) / 0.05)) * y).toFixed(1)}px)`;
  };
  const open = calm ? 0 : intro.done ? 1 : boot.on ? 0 : clamp((intro.t - 1.1) / 1.5),
    away = 1 - ease((p - 0.2) / 0.03);
  l1.style.opacity = away;
  l1.style.visibility = away && open ? "" : "hidden";
  said.forEach((e, i) => {
    e.style.transform = `translateY(${((1 - ease(open * 1.35 - i * 0.3)) * 118).toFixed(1)}%)`;
  });
  const told = calm ? 0 : Math.min(ease(open * 2.2 - 1.2), 1 - ease((p - 0.035) / 0.04));
  cue.style.opacity = told;
  cue.style.visibility = told ? "" : "hidden";
  dim.style.opacity = calm ? 0 : Math.min(ease(open * 1.2), 1 - ease((p - 0.05) / 0.12));
  text(l2, 0.47, 0.575, 26);
  // the screen has already grown into the page; the real page takes over underneath the same words
  home.style.opacity = 1;
  home.style.visibility = out > 0 ? "visible" : "hidden";
  if (out > 0) settle(out);
  const day = out > 0.02;
  skip.style.display = home.style.display = "";
  skip.style.color = day || glide > 0.4 ? "#11161b" : "#fff";
  skip.textContent = day ? "Back to the start" : "Skip intro";
  skip.href = day ? "#top" : "#home";
  if (scrollY < box.offsetTop + range() + H - 40) {
    const lit = day || scrollY >= box.offsetTop + range() - 1;
    head.style.color = lit ? "#11161b" : "#fff";
    head.style.backgroundColor = lit ? "#edf1f4" : "transparent";
    head.classList.toggle("film", !lit);
  }
}
function frame(t) {
  const dt = Math.min(0.05, (t - last) / 1000 || 0.016);
  last = t;
  if (boot.on) loading(dt);
  else if (!intro.done && !calm) {
    const p = prog();
    if (p > 0.3 || (lamps && !lamps.length)) intro.done = true;
    else if (lamps) {
      intro.t += dt * (p > 0.002 ? 4 : 1);
      opening();
      const m = 1 - ease((intro.t - 0.5) / 1.3);
      loadBox.style.opacity = m;
      if (!m) root.classList.remove("boot");
    }
  }
  if (scrollY > box.offsetTop + range() + H * 1.2) {
    sm = 1;
    return requestAnimationFrame(frame);
  }
  const p = prog();
  sm = sm === null || calm ? p : !intro.done ? sm : mix(sm, p, 1 - Math.exp(-dt * 9));
  if (Math.abs(sm - p) < 1e-5) sm = p;
  paint(sm);
  plate.tick(dt, home.style.visibility === "visible" && (calm || sm > 0.935));
  requestAnimationFrame(frame);
}
skip.addEventListener("click", (e) => {
  e.preventDefault();
  const end = skip.hash === "#home";
  scrollTo({ top: end ? box.offsetTop + range() : 0, behavior: "instant" });
  sm = null;
  if (end) {
    paint(1);
    home.focus({ preventScroll: true });
  } else {
    intro.t = 0;
    intro.done = !lamps?.length;
  }
});
$("header a").addEventListener("click", (e) => {
  e.preventDefault();
  scrollTo({ top: 0, behavior: "instant" });
});
/* the same film, played backwards, closes the page: the lid comes down and we are back at the hinge */
{
  const sec = $("#contact"),
    c2 = sec.querySelector("canvas"),
    g = c2.getContext("2d", { alpha: false }),
    bye = $("#bye"),
    txt = sec.querySelector(".txt");
  let last = -1,
    near = 0,
    sq = null;
  const tick = () => {
    requestAnimationFrame(tick);
    const r = sec.getBoundingClientRect();
    if (r.top > H * 1.5 || r.bottom < 0) {
      near = 0;
      return;
    }
    const raw = calm ? 1 : clamp(-r.top / Math.max(1, r.height - H));
    sq = sq === null || calm ? raw : mix(sq, raw, 0.16);
    const f = mix(at.e - 1, at.d + n.d * 0.1, ease((sq - 0.13) / 0.8)),
      i = Math.round(f);
    now = i;
    for (let d = 0; d < 7; d++) {
      decode(i - d);
      if (d < 4) decode(i + d);
    }
    if (c2.width !== cv.width || c2.height !== cv.height) {
      c2.width = cv.width;
      c2.height = cv.height;
      last = -1;
    }
    let k = -1;
    for (let d = 0; d < N && k < 0; d++) k = maps.has(i - d) ? i - d : maps.has(i + d) ? i + d : -1;
    if (k < 0) {
      for (let d = 0; d < 20; d++)
        if (blobs[i + d]) {
          decode(i + d);
          break;
        }
      return;
    }
    const [x, y, s] = fit(),
      [w, h] = film[kind].size;
    const paint = () => {
      g.imageSmoothingQuality = "high";
      g.drawImage(maps.get(k), x * D, y * D, w * s * D, h * s * D);
    };
    const row = film[kind].rows[k];
    bye.style.visibility = row ? "visible" : "hidden";
    if (row) {
      let c = row.slice(1).map((v, j) => (j % 2 ? y + v * h * s : x + v * w * s));
      const u = calm ? 1 : ease(clamp((sq - 0.02) / 0.2));
      if (u < 1) {
        const vw = innerWidth,
          z = (vw / 1440) * 1.02,
          X = vw / 2 - 720 * z,
          Y = H / 2 - 450 * z,
          X1 = X + 1440 * z,
          Y1 = Y + 900 * z,
          xs = [c[0], c[2], c[4], c[6]],
          ys = [c[1], c[3], c[5], c[7]],
          mxx = xs.reduce((a, b) => a + b) / 4,
          myy = ys.reduce((a, b) => a + b) / 4;
        c = c.map((v, j) => mix(j % 2 ? (v < myy ? Y : Y1) : v < mxx ? X : X1, v, u));
      }
      pin(c, bye);
      const spread = (1 - ease(u / 0.55)) * Math.hypot(W, H) * 0.6,
        key = k + "|" + (u < 0.6 ? u.toFixed(4) : "");
      if (key !== last) {
        paint();
        if (u < 0.6 && spread > 0.5)
          flood(
            g,
            c.map((v) => v * D),
            spread * D,
            PAPER,
          );
        last = key;
      }
      bye.style.opacity = u < 1 ? Math.max(row[0], 1 - u) : row[0];
    } else if (k !== last) {
      paint();
      last = k;
    }
    txt.style.opacity = calm ? 1 : ease((sq - 0.7) / 0.2);
    sec.querySelector(".shade").style.opacity = txt.style.opacity;
    txt.style.visibility = sq > 0.7 || calm ? "" : "hidden";
  };
  tick();
}
window.filmTest = {
  ready: () => blobs.filter(Boolean).length,
  N: N - START,
  intro,
  state: () => ({ p: sm, now, drawn: parseInt(drawn), kind }),
};
requestAnimationFrame(frame);
