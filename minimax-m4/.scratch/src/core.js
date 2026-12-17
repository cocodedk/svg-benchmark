"use strict";
/* ------------------------------------------------------------------ *
 *  CORE — a tiny SVG toolkit written for these drawings
 *    · element / gradient / blur helpers
 *    · soft radial-gradient "airbrush" blobs
 *    · Catmull-Rom splines and smooth table lookup
 *    · a gradient-mesh renderer (depth-sorted quads, one linear
 *      gradient per quad) and a small skin lighting model
 * ------------------------------------------------------------------ */
const NS = "http://www.w3.org/2000/svg";
const svg = document.createElementNS(NS, "svg");
svg.setAttribute("viewBox", "0 0 512 512");
svg.setAttribute("width", "512");
svg.setAttribute("height", "512");
document.body.appendChild(svg);
document.body.style.margin = "0";
const defs = document.createElementNS(NS, "defs");
svg.appendChild(defs);

function E(tag, attrs, parent) {
  const e = document.createElementNS(NS, tag);
  if (attrs) for (const k in attrs) e.setAttribute(k, attrs[k]);
  (parent || svg).appendChild(e);
  return e;
}
function P(d, attrs, parent) { return E("path", Object.assign({ d: d }, attrs), parent); }

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const lerp = (a, b, t) => a + (b - a) * t;
const sstep = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const mix3 = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const mul3 = (a, m) => [a[0] * m[0], a[1] * m[1], a[2] * m[2]];
const css = (c) => "rgb(" + Math.round(clamp(c[0], 0, 255)) + "," + Math.round(clamp(c[1], 0, 255)) + "," + Math.round(clamp(c[2], 0, 255)) + ")";
const f1 = (v) => (Math.round(v * 10) / 10).toString();
const f2 = (v) => (Math.round(v * 100) / 100).toString();

/* deterministic random numbers */
function prng(seed) {
  let a = seed >>> 0;
  return function () {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/* smooth interpolation through a table [[x, y], ...] (cubic Hermite, finite-difference tangents) */
function tab(T, x) {
  const n = T.length;
  if (x <= T[0][0]) return T[0][1];
  if (x >= T[n - 1][0]) return T[n - 1][1];
  let i = 0;
  while (i < n - 2 && x > T[i + 1][0]) i++;
  const x0 = T[i][0], x1 = T[i + 1][0], y0 = T[i][1], y1 = T[i + 1][1], h = x1 - x0;
  const m = (k) => {
    if (k <= 0) return (T[1][1] - T[0][1]) / (T[1][0] - T[0][0]);
    if (k >= n - 1) return (T[n - 1][1] - T[n - 2][1]) / (T[n - 1][0] - T[n - 2][0]);
    return 0.5 * ((T[k + 1][1] - T[k][1]) / (T[k + 1][0] - T[k][0]) + (T[k][1] - T[k - 1][1]) / (T[k][0] - T[k - 1][0]));
  };
  const t = (x - x0) / h, t2 = t * t, t3 = t2 * t;
  return (2 * t3 - 3 * t2 + 1) * y0 + (t3 - 2 * t2 + t) * h * m(i) + (-2 * t3 + 3 * t2) * y1 + (t3 - t2) * h * m(i + 1);
}

/* Catmull-Rom spline through 2D points -> path data.  Returns the "C ..." part only. */
function cr(pts, closed) {
  const n = pts.length, out = [];
  const P0 = (i) => closed ? pts[(i + n) % n] : pts[clamp(i, 0, n - 1)];
  const segs = closed ? n : n - 1;
  for (let i = 0; i < segs; i++) {
    const a = P0(i - 1), b = P0(i), c = P0(i + 1), d = P0(i + 2);
    out.push("C" + f1(b[0] + (c[0] - a[0]) / 6) + " " + f1(b[1] + (c[1] - a[1]) / 6) + " " + f1(c[0] - (d[0] - b[0]) / 6) + " " + f1(c[1] - (d[1] - b[1]) / 6) + " " + f1(c[0]) + " " + f1(c[1]));
  }
  return out.join("");
}
const M = (p) => "M" + f1(p[0]) + " " + f1(p[1]);
const L = (p) => "L" + f1(p[0]) + " " + f1(p[1]);
/* closed smooth shape through pts */
function shape(pts) { return M(pts[0]) + cr(pts, true) + "Z"; }
/* shape made of smooth pieces that meet in sharp corners: pieces = [[p...], [p...], ...] (piece k+1 starts where piece k ends) */
function shapeC(pieces) {
  let d = M(pieces[0][0]);
  for (const pc of pieces) d += cr(pc, false);
  return d + "Z";
}
function line(pts) { return M(pts[0]) + cr(pts, false); }
function poly(pts, closed) { return M(pts[0]) + pts.slice(1).map(L).join("") + (closed ? "Z" : ""); }

/* gradients */
let _gid = 0;
function lg(x1, y1, x2, y2, stops) {
  const id = "g" + (++_gid);
  const g = E("linearGradient", { id: id, gradientUnits: "userSpaceOnUse", x1: f2(x1), y1: f2(y1), x2: f2(x2), y2: f2(y2) }, defs);
  for (const s of stops) E("stop", { offset: s[0], "stop-color": css(s[1]), "stop-opacity": s[2] === undefined ? 1 : f2(s[2]) }, g);
  return "url(#" + id + ")";
}
function rg(cx, cy, r, stops, extra) {
  const id = "g" + (++_gid);
  const g = E("radialGradient", Object.assign({ id: id, gradientUnits: "userSpaceOnUse", cx: f2(cx), cy: f2(cy), r: f2(r) }, extra || {}), defs);
  for (const s of stops) E("stop", { offset: s[0], "stop-color": css(s[1]), "stop-opacity": s[2] === undefined ? 1 : f2(s[2]) }, g);
  return "url(#" + id + ")";
}
/* radial gradient fitted to the bounding box of whatever it fills */
function rgo(stops) {
  const id = "g" + (++_gid);
  const g = E("radialGradient", { id: id, cx: 0.5, cy: 0.5, r: 0.5 }, defs);
  for (const s of stops) E("stop", { offset: s[0], "stop-color": css(s[1]), "stop-opacity": s[2] === undefined ? 1 : f2(s[2]) }, g);
  return "url(#" + id + ")";
}
/* soft airbrush blob: an ellipse filled with a radial gradient that fades to nothing */
function blob(parent, cx, cy, rx, ry, rot, col, a, mid) {
  const m = mid === undefined ? 0.55 : mid;
  const fill = rgo([[0, col, a], [0.5, col, a * m], [1, col, 0]]);
  const at = { cx: f1(cx), cy: f1(cy), rx: f1(rx), ry: f1(ry), fill: fill };
  if (rot) at.transform = "rotate(" + f1(rot) + " " + f1(cx) + " " + f1(cy) + ")";
  return E("ellipse", at, parent);
}
let _bid = 0;
function blur(sd) {
  const id = "b" + (++_bid);
  const f = E("filter", { id: id, filterUnits: "userSpaceOnUse", x: -40, y: -40, width: 592, height: 592 }, defs);
  E("feGaussianBlur", { stdDeviation: sd }, f);
  return "url(#" + id + ")";
}

/* ------------------------------------------------------------------ *
 *  Lighting: key light from the upper left, cool fill from the right
 *  (camera space: x right, y down, z towards the viewer)
 * ------------------------------------------------------------------ */
const norm3 = (v) => { const n = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / n, v[1] / n, v[2] / n]; };
const LIGHT = norm3([-0.46, -0.56, 0.69]);
const FILL = norm3([0.82, 0.12, 0.56]);
const HALF = norm3([LIGHT[0], LIGHT[1], LIGHT[2] + 1]);
const SH = [0.55, 0.39, 0.35], MID = [0.84, 0.74, 0.69], LIT = [1.05, 1.03, 0.99];
/* N: unit normal, alb: albedo [r,g,b], sh: 0..1 cast-shadow factor, gloss: specular strength */
function shade(N, alb, sh, gloss) {
  const ndl = N[0] * LIGHT[0] + N[1] * LIGHT[1] + N[2] * LIGHT[2];
  const d = clamp((ndl + 0.22) / 1.22, 0, 1) * (0.3 + 0.7 * sh);
  let m, t;
  if (d < 0.45) { m = SH; t = d / 0.45; } else { m = MID; t = (d - 0.45) / 0.55; }
  const k0 = lerp(m[0], MID[0], t), k1 = lerp(m[1], MID[1], t), k2 = lerp(m[2], MID[2], t);
  const f = Math.max(0, N[0] * FILL[0] + N[1] * FILL[1] + N[2] * FILL[2]) * (0.35 + 0.65 * sh);
  const ndh = Math.max(0, N[0] * HALF[0] + N[1] * HALF[1] + N[2] * HALF[2]);
  const s = Math.pow(ndh, 26) * gloss * (0.3 + 0.7 * sh) * 255;
  return [alb[0] * (k0 + 0.10 * f) + s, alb[1] * (k1 + 0.11 * f) + s * 0.95, alb[2] * (k2 + 0.13 * f) + s * 0.88];
}

/* ------------------------------------------------------------------ *
 *  Gradient mesh.  A mesh is a grid of camera-space points
 *  V[(j*nu+i)*3] = [x_px, y_px, depth] with per-point colours C.
 *  Every front-facing quad is depth-sorted and filled with its own
 *  linear gradient (least-squares fit of the four corner colours), so
 *  shading is continuous across the surface like a gradient mesh.
 * ------------------------------------------------------------------ */
function MeshSet(parent, attrs) {
  this.parent = parent;
  this.attrs = attrs || {};
  this.meshes = [];
  this.quads = [];
}
MeshSet.prototype.add = function (V, C, nu, nv, o) {
  o = o || {};
  const I = (i, j) => (j * nu + i) * 3;
  const area = (a, b, c, d) => (V[a] * V[b + 1] - V[b] * V[a + 1]) + (V[b] * V[c + 1] - V[c] * V[b + 1]) + (V[c] * V[d + 1] - V[d] * V[c + 1]) + (V[d] * V[a + 1] - V[a] * V[d + 1]);
  let best = -1e9, sign = 1;
  for (let j = 0; j < nv - 1; j++) for (let i = 0; i < nu - 1; i++) {
    const a = I(i, j), b = I(i + 1, j), c = I(i + 1, j + 1), d = I(i, j + 1);
    const ar = area(a, b, c, d), z = (V[a + 2] + V[b + 2] + V[c + 2] + V[d + 2]) / 4;
    if (Math.abs(ar) > 6 && z > best) { best = z; sign = ar > 0 ? 1 : -1; }
  }
  const mi = this.meshes.length;
  this.meshes.push({ V: V, C: C });
  for (let j = 0; j < nv - 1; j++) for (let i = 0; i < nu - 1; i++) {
    if (o.skip && o.skip(i, j)) continue;
    const a = I(i, j), b = I(i + 1, j), c = I(i + 1, j + 1), d = I(i, j + 1);
    if (area(a, b, c, d) * sign < -6) continue;               // back-facing
    this.quads.push([(V[a + 2] + V[b + 2] + V[c + 2] + V[d + 2]) / 4, a, b, c, d, mi]);
  }
};
MeshSet.prototype.render = function (sw) {
  this.quads.sort((p, q) => p[0] - q[0]);                        // far to near
  const g = E("g", this.attrs, this.parent);
  const stroke = sw === undefined ? 0.7 : sw;
  for (const q of this.quads) {
    const V = this.meshes[q[5]].V, C = this.meshes[q[5]].C;
    const id = [q[1], q[2], q[3], q[4]];
    const dd = "M" + f1(V[id[0]]) + " " + f1(V[id[0] + 1]) + "L" + f1(V[id[1]]) + " " + f1(V[id[1] + 1]) + "L" + f1(V[id[2]]) + " " + f1(V[id[2] + 1]) + "L" + f1(V[id[3]]) + " " + f1(V[id[3] + 1]) + "Z";
    const cd = (p, r) => Math.abs(C[id[p]] - C[id[r]]) + Math.abs(C[id[p] + 1] - C[id[r] + 1]) + Math.abs(C[id[p] + 2] - C[id[r] + 2]);
    const d1 = cd(0, 2), d2 = cd(1, 3);
    const ord = d1 >= d2 ? [0, 1, 3, 2] : [1, 2, 3, 0];          // p0, q0, q1, p1
    const p0 = id[ord[0]], p1 = id[ord[3]];
    const ex = V[p1] - V[p0], ey = V[p1 + 1] - V[p0 + 1], L2 = ex * ex + ey * ey || 1;
    const tq0 = ((V[id[ord[1]]] - V[p0]) * ex + (V[id[ord[1]] + 1] - V[p0 + 1]) * ey) / L2;
    const tq1 = ((V[id[ord[2]]] - V[p0]) * ex + (V[id[ord[2]] + 1] - V[p0 + 1]) * ey) / L2;
    const ts = [0, tq0, tq1, 1], tm = (tq0 + tq1 + 1) / 4;
    let den = 0; const cm = [0, 0, 0], B = [0, 0, 0];
    for (let n = 0; n < 4; n++) { const o = id[ord[n]]; den += (ts[n] - tm) * (ts[n] - tm); cm[0] += C[o] / 4; cm[1] += C[o + 1] / 4; cm[2] += C[o + 2] / 4; }
    for (let n = 0; n < 4; n++) { const o = id[ord[n]]; for (let ch = 0; ch < 3; ch++) B[ch] += (ts[n] - tm) * (C[o + ch] - cm[ch]) / den; }
    let fill;
    if (Math.max(d1, d2) < 1.5 || L2 < 0.3) fill = css(cm);
    else fill = lg(V[p0], V[p0 + 1], V[p0] + ex / L2, V[p0 + 1] + ey / L2,
      [[0, [cm[0] - B[0] * tm, cm[1] - B[1] * tm, cm[2] - B[2] * tm]], [1, [cm[0] + B[0] * (1 - tm), cm[1] + B[1] * (1 - tm), cm[2] + B[2] * (1 - tm)]]]);
    const at = { d: dd, fill: fill };
    if (stroke > 0) { at.stroke = fill; at["stroke-width"] = stroke; at["stroke-linejoin"] = "round"; }
    E("path", at, g);
  }
};

/* per-point normals for a grid of camera-space points (oriented towards the viewer) */
function gridNormals(V, nu, nv) {
  const N = new Float64Array(V.length);
  const I = (i, j) => (j * nu + i) * 3;
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) {
    const i0 = Math.max(0, i - 1), i1 = Math.min(nu - 1, i + 1), j0 = Math.max(0, j - 1), j1 = Math.min(nv - 1, j + 1);
    const a = I(i1, j), b = I(i0, j), c = I(i, j1), d = I(i, j0);
    const ux = V[a] - V[b], uy = V[a + 1] - V[b + 1], uz = V[a + 2] - V[b + 2];
    const vx = V[c] - V[d], vy = V[c + 1] - V[d + 1], vz = V[c + 2] - V[d + 2];
    let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
    const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l;
    if (nz < 0) { nx = -nx; ny = -ny; nz = -nz; }
    const o = I(i, j); N[o] = nx; N[o + 1] = ny; N[o + 2] = nz;
  }
  return N;
}

/* ------------------------------------------------------------------ *
 *  Silhouette of a cloud of projected points: for every pixel row take
 *  the horizontal runs covered by the points, link runs between rows
 *  and turn each linked run into a polygon.
 * ------------------------------------------------------------------ */
function rowRuns(pts, y0, y1, gap, step) {
  step = step || 1; gap = gap || 4;
  const n = Math.ceil((y1 - y0) / step) + 1;
  const rows = [];
  for (let r = 0; r < n; r++) rows.push([]);
  for (let k = 0; k < pts.length; k += 2) {
    const r = Math.round((pts[k + 1] - y0) / step);
    if (r >= 0 && r < n) rows[r].push(pts[k]);
  }
  const runs = [];
  let open = [];
  for (let r = 0; r < n; r++) {
    const xs = rows[r];
    if (!xs.length) continue;                                  // sparse rows: keep the runs above open
    xs.sort((p, q) => p - q);
    const next = [];
    let s = xs[0], p = xs[0];
    for (let k = 1; k <= xs.length; k++) {
      if (k === xs.length || xs[k] - p > gap) {
        const iv = [s, p];
        let hit = null;
        for (const o of open) if (o.r !== r && r - o.r <= 4 && iv[0] <= o.last[1] + gap && iv[1] >= o.last[0] - gap) { hit = o; break; }
        if (!hit) {
          hit = { rows: [], last: iv, r: r };
          runs.push(hit);
          // the interval split off from a run that was already extended in this row:
          // close that run and start the new one one row higher so that no gap opens
          for (const o of open) if (o.r === r && iv[0] <= o.last[1] && iv[1] >= o.last[0]) {
            o.closed = true;
            hit.rows.push([r - 1, Math.max(iv[0], o.last[0]), Math.min(iv[1], o.last[1])]);
            break;
          }
        }
        hit.rows.push([r, iv[0], iv[1]]);
        hit.last = iv; hit.r = r;
        next.push(hit);
        s = xs[k];
      }
      p = xs[k];
    }
    open = next.filter((o) => !o.closed);
  }
  return runs;
}
function runsPath(runs, y0, step) {
  let d = "";
  for (const run of runs) {
    const R = run.rows;
    if (R.length < 2) continue;
    // light smoothing of the two edges
    const sm = (k, col) => { const a = R[Math.max(0, k - 1)][col], b = R[k][col], c = R[Math.min(R.length - 1, k + 1)][col]; return (a + 2 * b + c) / 4; };
    d += "M" + f1(sm(0, 1)) + " " + f1(y0 + R[0][0] * step);
    for (let k = 1; k < R.length; k++) d += "L" + f1(sm(k, 1)) + " " + f1(y0 + R[k][0] * step);
    for (let k = R.length - 1; k >= 0; k--) d += "L" + f1(sm(k, 2)) + " " + f1(y0 + R[k][0] * step);
    d += "Z";
  }
  return d;
}

/* signature */
function sign(color) {
  E("text", { x: 504, y: 503, "text-anchor": "end", "font-family": "sans-serif", "font-size": 9, "letter-spacing": 0.3, fill: color, opacity: 0.9 })
    .textContent = "2026-12-17 · opencode-go/minimax-m4 · max";
}
