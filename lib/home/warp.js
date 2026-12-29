// Rendered frames are a small distance apart. These helpers move a frame between its own position and
// the next one, so a camera move stays continuous however slowly the page is scrolled.
// Corner lists are [x0, y0, x1, y1, x2, y2, x3, y3].

/** The affine move that best takes corners p onto corners q, as setTransform arguments. */
export function between(p, q) {
  let px = 0,
    py = 0,
    qx = 0,
    qy = 0;
  for (let i = 0; i < 8; i += 2) {
    px += p[i] / 4;
    py += p[i + 1] / 4;
    qx += q[i] / 4;
    qy += q[i + 1] / 4;
  }
  let xx = 0,
    xy = 0,
    yy = 0,
    ax = 0,
    ay = 0,
    bx = 0,
    by = 0;
  for (let i = 0; i < 8; i += 2) {
    const x = p[i] - px,
      y = p[i + 1] - py,
      u = q[i] - qx,
      v = q[i + 1] - qy;
    xx += x * x;
    xy += x * y;
    yy += y * y;
    ax += u * x;
    ay += u * y;
    bx += v * x;
    by += v * y;
  }
  const z = xx * yy - xy * xy || 1,
    a = (ax * yy - ay * xy) / z,
    c = (ay * xx - ax * xy) / z,
    b = (bx * yy - by * xy) / z,
    d = (by * xx - bx * xy) / z;
  return [a, b, c, d, qx - a * px - c * py, qy - b * px - d * py];
}

/** Fill corners c and everything within `spread` pixels of them. */
export function flood(g, c, spread, color) {
  g.beginPath();
  for (let i = 0; i < 8; i += 2) g.lineTo(c[i], c[i + 1]);
  g.closePath();
  g.fillStyle = g.strokeStyle = color;
  g.lineJoin = "round";
  g.lineWidth = spread * 2;
  g.fill();
  if (spread > 0) g.stroke();
}

/** Whether a w by h picture placed at (x, y) and moved by m still covers a W by H canvas. */
export function covers([a, b, c, d, e, f], x, y, w, h, W, H) {
  const at = (px, py) => [a * px + c * py + e, b * px + d * py + f],
    tl = at(x, y),
    tr = at(x + w, y),
    bl = at(x, y + h),
    br = at(x + w, y + h);
  return (
    Math.max(tl[0], bl[0]) <= 0 &&
    Math.min(tr[0], br[0]) >= W &&
    Math.max(tl[1], tr[1]) <= 0 &&
    Math.min(bl[1], br[1]) >= H
  );
}
