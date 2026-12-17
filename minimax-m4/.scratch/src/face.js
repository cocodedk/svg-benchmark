/* ================================================================== *
 *  FACE — one 3-D head (centimetres) seen from three directions
 *    x: subject's left, y: down from the vertex, z: towards the viewer
 *  The skin is a height field z(x,y) over the face plus the back of
 *  the cranium and the neck.  Everything is rotated by VIEW.yaw,
 *  lit, and painted as a depth-sorted gradient mesh; eyes, brows,
 *  lashes, nostrils, lips, ear and hair are vector shapes that live
 *  on the same surface and are projected with it.
 * ================================================================== */
const VIEW = __VIEW__;
const YAW = VIEW.yaw * Math.PI / 180, CYAW = Math.cos(YAW), SYAW = Math.sin(YAW);
const SC = VIEW.scale, CX = VIEW.cx, CY = VIEW.cy;
const cam = (x, y, z) => [CX + SC * (x * CYAW - z * SYAW), CY + SC * y, x * SYAW + z * CYAW];
const VD = [SYAW, 0, CYAW];                                   // direction towards the viewer (head frame)
const T = (rows) => (x) => tab(rows, x);
const G = (x, y, cx, cy, sx, sy) => Math.exp(-(((x - cx) / sx) ** 2 + ((y - cy) / sy) ** 2));

/* ---------------- head surface ---------------- */
const ZC = -1.0, EY = 10.5, AYE = 10.5, AXE = 7.6, AZE = 9.5;
const ell = (y) => { const t = (y - EY) / AYE; return Math.sqrt(Math.max(0, 1 - t * t)); };
const WT = [[9.5, 7.556], [10.5, 7.5], [12, 7.35], [13.2, 7.2], [14.5, 6.95], [16, 6.6], [17.5, 6.15], [18.6, 5.7], [19.3, 5.25], [20.2, 4.6], [21.0, 3.7], [21.7, 2.6], [22.15, 1.7], [22.4, 0.5]];
const FT = [[10.5, 8.5], [10.9, 8.05], [11.9, 8.1], [12.9, 8.3], [14.2, 8.55], [15.3, 8.75], [16.7, 8.8], [17.9, 8.6], [19.1, 8.05], [20.4, 8.3], [21.7, 8.0], [22.4, 7.4]];
const CHIN = 22.4, EYE0 = 0.35, NOS0 = 0.6;      // the lower face is a little shorter than the table it was sculpted in
const W = (y) => (y <= 9.5 ? AXE * ell(y) : tab(WT, y));       // half width of the head
const F = (y) => (y <= 10.5 ? ZC + AZE * ell(y) : tab(FT, y)); // depth of the bare mid-line (no nose / lips)
const nexp = (y) => 2 + 0.4 * sstep(12, 16.5, y);
const NOSE = T([[10.9, 0], [11.4, 0.12], [12.4, 0.72], [13.4, 1.45], [14.3, 2.2], [14.75, 2.7], [15.0, 2.9], [15.2, 2.85], [15.4, 2.5], [15.6, 1.75], [15.8, 0.85], [15.97, 0.2], [16.15, 0]]);
const NSIG = T([[11.0, 0.9], [12.5, 0.8], [14.0, 0.85], [15.0, 0.95], [15.5, 1.1], [16.0, 1.2]]);
function zface(x, y) {
  const ax = Math.abs(x), n = nexp(y), w = W(y);
  const u = w > 1e-6 ? Math.min(1, ax / w) : 0;
  const ye = y + EYE0, yn = y + NOS0;              // sculpted coordinates of the eye and nose / mouth zone
  let z = ZC + (F(y) - ZC) * Math.pow(1 - Math.pow(u, n), 1 / n);
  z += 0.18 * G(ax, y, 3.0, 7.6, 2.6, 2.2);            // frontal eminence
  z += 0.30 * G(ax, ye, 2.9, 10.15, 2.2, 0.75);        // brow ridge
  z += 0.12 * G(x, ye, 0, 10.3, 1.2, 0.8);             // glabella
  z -= 0.22 * G(ax, y, 6.5, 10.9, 1.1, 1.6);           // temple
  z -= 1.05 * G(ax, ye, 3.15, 11.55, 1.75, 1.15);      // orbit
  z += 0.62 * G(ax, ye, 3.15, 11.55, 1.15, 0.85);      // globe under the lids
  z -= 0.16 * G(ax, ye, 3.15, 10.9, 1.35, 0.2);        // lid crease
  z += 0.10 * G(ax, ye, 3.2, 12.4, 1.2, 0.3);          // lower lid
  z += 0.42 * G(ax, y, 5.2, 13.3, 1.9, 1.4);           // cheekbone
  z += 0.30 * G(ax, y, 3.5, 15.6, 1.9, 1.9);           // cheek
  z += NOSE(yn) * Math.exp(-((x / NSIG(yn)) ** 2));    // nasal ridge
  z += 0.30 * G(x, yn, 0, 15.0, 0.6, 0.5);             // tip
  z += 0.95 * G(ax, yn, 1.5, 15.35, 0.62, 0.62);       // ala
  z -= 0.28 * G(ax, yn, 2.1, 15.2, 0.32, 0.75);        // alar crease
  z -= 0.45 * G(ax, yn, 0.72, 15.68, 0.3, 0.18);       // nostril
  z += 0.25 * G(x, yn, 0, 17.9, 3.2, 2.0);             // mouth barrel
  z += 0.32 * G(x, yn, 0, 17.85, 2.1, 0.5);            // upper lip
  z += 0.30 * G(x, yn, 0, 18.95, 1.8, 0.55);           // lower lip
  z -= 0.28 * G(x, yn, 0, 18.42, 2.5, 0.2);            // lip line
  z -= 0.25 * G(ax, yn, 2.65, 18.45, 0.55, 0.5);       // mouth corner
  z -= 0.12 * G(x, yn, 0, 16.85, 0.32, 0.75);          // philtrum
  z += 0.10 * G(ax, yn, 0.55, 16.9, 0.3, 0.7);
  z -= 0.22 * G(x, yn, 0, 19.85, 1.9, 0.5);            // labio-mental fold
  z += 0.38 * G(x, yn, 0, 21.3, 1.7, 1.1);             // chin
  if (yn > 15.2 && yn < 19.2) z -= 0.13 * G(ax, yn, 2.0 + 0.3 * (yn - 15.6), 17.1, 0.32, 1.6);   // naso-labial fold
  return z;
}
const S3 = (x, y) => [x, y, zface(x, y)];
const S2 = (x, y) => { const p = cam(x, y, zface(x, y)); return [p[0], p[1]]; };

/* is the point on the face hidden from the viewer? (ray march over the height field) */
function vis(x, y, z) {
  for (let t = 0.12; t < 7; t += 0.12) {
    const px = x + VD[0] * t, pz = z + VD[2] * t;
    if (Math.abs(px) > W(y) - 0.05) break;
    if (zface(px, y) > pz + 0.03) return 0;
  }
  return 1;
}
const visS = (x, y) => vis(x, y, zface(x, y));
/* is a point that lies outside the head (hair) hidden behind it? */
function hidden(x, y, z) {
  const w = W(y);
  for (let t = 0.25; t < 11; t += 0.25) {
    const px = x + VD[0] * t, pz = z + VD[2] * t;
    if (Math.abs(px) >= w) continue;
    if (pz >= ZC ? pz < zface(px, y) - 0.03 : (px / w) ** 2 + ((pz - ZC) / BK(y)) ** 2 < 0.97) return true;
  }
  return false;
}

/* ---------------- colouring of the skin ---------------- */
const YU = T([[0, 17.62 - NOS0], [0.45, 17.5 - NOS0], [1.0, 17.62 - NOS0], [1.8, 17.95 - NOS0], [2.5, 18.42 - NOS0]]);     // upper lip border
const YS = T([[0, 18.47 - NOS0], [0.6, 18.42 - NOS0], [1.4, 18.44 - NOS0], [2.1, 18.47 - NOS0], [2.5, 18.42 - NOS0]]);     // lip line
const YL = T([[0, 19.47 - NOS0], [0.8, 19.42 - NOS0], [1.6, 19.2 - NOS0], [2.2, 18.85 - NOS0], [2.5, 18.42 - NOS0]]);      // lower lip border
function lipMask(x, y) {
  const ax = Math.abs(x);
  if (ax > 2.6 || y < 17.3 - NOS0 || y > 19.7 - NOS0) return 0;
  const k = sstep(2.6, 2.2, ax);
  return k * sstep(YU(ax) + 0.1, YU(ax) - 0.04, y) * sstep(YL(ax) + 0.1, YL(ax) - 0.04, y);
}
function beardMask(x, y0) {
  const y = y0 + NOS0, ax = Math.abs(x);
  const yc = 17.8 - 0.75 * (ax - 3);
  let b = sstep(yc - 0.7, yc + 0.7, y) * sstep(2.3, 3.3, ax);
  b = Math.max(b, sstep(18.8, 19.5, y) * sstep(3.6, 2.6, ax));
  b = Math.max(b, sstep(16.1, 16.6, y) * sstep(17.5, 17.2, y) * sstep(3.0, 2.2, ax));
  return b * sstep(24.5, 22.5, y);
}
function albedo(x, y) {
  const ax = Math.abs(x);
  let c = [228, 176, 144];
  const yn = y + NOS0, ye = y + EYE0;
  const red = 0.30 * G(ax, y, 4.7, 14.7, 1.9, 1.5) + 0.22 * G(x, yn, 0, 15.1, 1.0, 0.9) + 0.14 * G(x, yn, 0, 21.4, 1.6, 1.2) + 0.12 * G(ax, ye, 3.15, 12.0, 1.4, 0.6);
  c = [c[0] * (1 + 0.02 * red), c[1] * (1 - 0.20 * red), c[2] * (1 - 0.22 * red)];
  const sock = G(ax, ye, 3.15, 11.4, 1.7, 1.0);
  c = mul3(c, [1 - 0.07 * sock, 1 - 0.12 * sock, 1 - 0.12 * sock]);
  c = mix3(c, [178, 106, 100], lipMask(x, y) * 0.85);
  const bd = beardMask(x, y);
  c = mul3(c, [1 - 0.10 * bd, 1 - 0.085 * bd, 1 - 0.06 * bd]);
  return c;
}

/* ---------------- hair line and hair surface ---------------- */
const HF = T([[0, 4.9], [1.5, 4.96], [3.2, 5.3], [4.5, 6.0], [5.4, 7.2], [6.2, 8.8], [6.9, 10.6], [7.3, 12.2], [7.7, 12.8]]);
const YH = T([[0, 18.6], [30, 18.3], [50, 17.2], [62, 14.6], [70, 10.4], [78, 9.9], [84, 12.2], [90, 13.0]]);   // back: angle from the nape
const hairH = (d, a) => 0.1 + (0.95 * sstep(0, 2.6, d) + 0.2 * sstep(4, 9, d)) * (1 - 0.5 * sstep(40, 100, Math.abs(a)));
function faceNormal(x, y) {
  const e = 0.04;
  return norm3([zface(x - e, y) - zface(x + e, y), zface(x, y - e) - zface(x, y + e), 2 * e]);
}
const BK = (y) => (y <= 16 ? AZE * ell(y) : lerp(AZE * ell(16), 6.5, sstep(16, 19.6, y)));
function backR(th, y) { const w = W(y), b = BK(y); return (w * b) / Math.hypot(b * Math.sin(th), w * Math.cos(th)); }
/* point of the head surface in polar form: a = angle round the vertical axis (degrees, 0 = front) */
function headPolar(a, y) {
  const ar = (a * Math.PI) / 180;
  if (Math.abs(a) > 90) { const r = backR(ar, y); return [r * Math.sin(ar), y, ZC + r * Math.cos(ar)]; }
  const s = Math.sin(ar), c = Math.cos(ar);
  let lo = 0, hi = 20;
  for (let k = 0; k < 22; k++) { const r = (lo + hi) / 2; if (zface(r * s, y) - ZC - r * c > 0) lo = r; else hi = r; }
  return [lo * s, y, ZC + lo * c];
}
function skinNormal(a, y, p) {
  if (Math.abs(a) <= 90) return faceNormal(p[0], y);
  const e = 1.5, q1 = headPolar(a + e, y), q0 = headPolar(a - e, y);
  const y1 = Math.min(19.5, y + 0.08), y0 = Math.max(0.03, y - 0.08), r1 = headPolar(a, y1), r0 = headPolar(a, y0);
  const u = [q1[0] - q0[0], q1[1] - q0[1], q1[2] - q0[2]], v = [r1[0] - r0[0], r1[1] - r0[1], r1[2] - r0[2]];
  const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
  return n[0] * p[0] + n[2] * (p[2] - ZC) > 0 ? norm3(n) : norm3([-n[0], -n[1], -n[2]]);
}
/* hair surface = skin pushed out along the normal; null outside the hair line */
function hairPolar(a, y) {
  const p = headPolar(a, y), d = (Math.abs(a) > 90 ? YH(Math.abs(a) - 90) : HF(Math.abs(p[0]))) - y;
  if (d <= 0) return null;
  const h = hairH(d, a), n = skinNormal(a, y, p);
  return [p[0] + n[0] * h, p[1] + n[1] * h, p[2] + n[2] * h];
}

/* ---------------- meshes ---------------- */
function buildHead() {
  const NU = 65, NV = 104;
  const V = new Float64Array(NU * NV * 3), C = new Float64Array(NU * NV * 3);
  const Zg = new Float64Array(NU * NV), Xg = new Float64Array(NU * NV), Yg = new Float64Array(NU * NV), inH = new Uint8Array(NU * NV);
  for (let j = 0; j < NV; j++) {
    const v = j / (NV - 1), yv = 0.25 + (CHIN - 0.25) * v, tilt = 3.4 * Math.pow(v, 2.5);
    for (let i = 0; i < NU; i++) {
      const s = -1 + (2 * i) / (NU - 1), as = Math.abs(s);
      const u = as <= 0.6 ? as : 1 - 0.4 * Math.pow((1 - as) / 0.4, 2.2);
      const n = nexp(yv), g = 1 - Math.pow(1 - Math.pow(u, n), 1 / n);
      const y = yv - tilt * g, x = Math.sign(s) * u * W(y), z = zface(x, y), k = j * NU + i;
      Xg[k] = x; Yg[k] = y; Zg[k] = z;
      inH[k] = y < HF(Math.abs(x)) - 0.35 ? 1 : 0;
      const p = cam(x, y, z); V[k * 3] = p[0]; V[k * 3 + 1] = p[1]; V[k * 3 + 2] = p[2];
    }
  }
  // ambient occlusion from the blurred height field
  const Zb = new Float64Array(NU * NV);
  for (let j = 0; j < NV; j++) for (let i = 0; i < NU; i++) {
    let s = 0, c = 0;
    for (let b = -3; b <= 3; b++) for (let a = -3; a <= 3; a++) {
      const ii = clamp(i + a, 0, NU - 1), jj = clamp(j + b, 0, NV - 1);
      const du = Math.abs(Xg[jj * NU + ii] - Xg[j * NU + i]);
      if (du < 0.9) { s += Zg[jj * NU + ii]; c++; }
    }
    Zb[j * NU + i] = s / c;
  }
  const N = gridNormals(V, NU, NV);
  const Lf = [CYAW * LIGHT[0] + SYAW * LIGHT[2], LIGHT[1], -SYAW * LIGHT[0] + CYAW * LIGHT[2]];   // light in the head frame
  for (let k = 0; k < NU * NV; k++) {
    const x = Xg[k], y = Yg[k], z = Zg[k];
    // soft cast shadow: march towards the light over the height field
    let sh = 1;
    for (let t = 0.15; t < 5; t += 0.15) {
      const px = x + Lf[0] * t, py = y + Lf[1] * t;
      if (Math.abs(px) > W(py) - 0.05 || py < 0.3) break;
      const cl = z + Lf[2] * t - zface(px, py);
      if (cl < 0.25 * t) sh = Math.min(sh, clamp(0.5 + cl / (0.5 * t), 0, 1));
      if (sh <= 0) break;
    }
    const ao = clamp(1 - 0.9 * Math.max(0, Zb[k] - z), 0.62, 1);
    const c = shade([N[k * 3], N[k * 3 + 1], N[k * 3 + 2]], mul3(albedo(x, y), [ao, ao, ao]), sh, 0.10);
    C[k * 3] = c[0]; C[k * 3 + 1] = c[1]; C[k * 3 + 2] = c[2];
  }
  return { V: V, C: C, nu: NU, nv: NV, skip: (i, j) => inH[j * NU + i] && inH[j * NU + i + 1] && inH[(j + 1) * NU + i] && inH[(j + 1) * NU + i + 1] };
}
function buildBack() {
  const NU = 37, NV = 64;
  const V = new Float64Array(NU * NV * 3), C = new Float64Array(NU * NV * 3), inH = new Uint8Array(NU * NV);
  for (let j = 0; j < NV; j++) {
    const y = 0.2 + (19.4 * j) / (NV - 1);
    for (let i = 0; i < NU; i++) {
      const th = 90 + (180 * i) / (NU - 1), r = backR(th * Math.PI / 180, y), k = j * NU + i;
      const p = cam(r * Math.sin(th * Math.PI / 180), y, ZC + r * Math.cos(th * Math.PI / 180));
      V[k * 3] = p[0]; V[k * 3 + 1] = p[1]; V[k * 3 + 2] = p[2];
      inH[k] = y < YH(180 - Math.abs(th - 180)) - 0.35 ? 1 : 0;
    }
  }
  const N = gridNormals(V, NU, NV);
  for (let k = 0; k < NU * NV; k++) {
    const c = shade([N[k * 3], N[k * 3 + 1], N[k * 3 + 2]], [226, 174, 142], 1, 0.08);
    C[k * 3] = c[0]; C[k * 3 + 1] = c[1]; C[k * 3 + 2] = c[2];
  }
  return { V: V, C: C, nu: NU, nv: NV, skip: (i, j) => inH[j * NU + i] && inH[j * NU + i + 1] && inH[(j + 1) * NU + i] && inH[(j + 1) * NU + i + 1] };
}
const NRX = T([[14.5, 5.1], [18, 5.1], [22, 5.0], [26, 5.4], [29, 6.2], [33, 7.4]]);
const NRZ = T([[14.5, 6.1], [18, 6.2], [22, 6.0], [26, 6.0], [29, 6.3], [33, 7.0]]);
const NZC = T([[14.5, -2.3], [18, -2.0], [22, -1.5], [26, -1.0], [29, -0.7], [33, -0.5]]);
function neckPoint(th, y) {                   // th: radians, 0 = front
  let b = 0.42 * Math.exp(-((th / 0.3) ** 2) - (((y - 22.9) / 1.1) ** 2));                 // larynx
  const ath = Math.abs(th), thc = lerp(2.0, 0.32, clamp((y - 17) / 13, 0, 1));
  b += 0.22 * Math.exp(-(((ath - thc) / 0.24) ** 2)) * sstep(16, 19, y) * sstep(32, 29, y);  // sterno-mastoid
  b += 0.5 * Math.exp(-(((ath - 2.45) / 0.45) ** 2)) * sstep(23, 29, y);                     // trapezius
  const rx = NRX(y) + b, rz = NRZ(y) + b;
  return [rx * Math.sin(th), y, NZC(y) + rz * Math.cos(th)];
}
function buildNeck() {
  const NU = 41, NV = 62;
  const V = new Float64Array(NU * NV * 3), C = new Float64Array(NU * NV * 3);
  for (let j = 0; j < NV; j++) {
    const y = 14.5 + (21.5 * j) / (NV - 1);
    for (let i = 0; i < NU; i++) {
      const th = -Math.PI + (2 * Math.PI * i) / (NU - 1), q = neckPoint(th, y), k = (j * NU + i) * 3;
      const p = cam(q[0], q[1], q[2]); V[k] = p[0]; V[k + 1] = p[1]; V[k + 2] = p[2];
    }
  }
  const N = gridNormals(V, NU, NV);
  for (let j = 0; j < NV; j++) for (let i = 0; i < NU; i++) {
    const th = -Math.PI + (2 * Math.PI * i) / (NU - 1), y = 14.5 + (21.5 * j) / (NV - 1), k = (j * NU + i) * 3;
    const x = NRX(y) * Math.sin(th), bd = beardMask(x, y) * 0.9;
    const c = shade([N[k], N[k + 1], N[k + 2]], mul3([222, 170, 138], [1 - 0.10 * bd, 1 - 0.085 * bd, 1 - 0.06 * bd]), 1, 0.06);
    C[k] = c[0]; C[k + 1] = c[1]; C[k + 2] = c[2];
  }
  return { V: V, C: C, nu: NU, nv: NV };
}

/* ---------------- silhouettes ---------------- */
function headOutline() {
  const pts = [];
  for (let y = 0.05; y <= CHIN; y += 0.06) for (let a = -180; a < 180; a += 1.5) {
    if (y > 19.6 && Math.abs(a) > 90) continue;
    const q = headPolar(a, y), p = cam(q[0], q[1], q[2]); pts.push(p[0], p[1]);
  }
  return runsPath(rowRuns(pts, 0, 400, 60), 0, 1);
}
function neckOutline() {
  const pts = [];
  for (let y = 14.5; y <= 36.5; y += 0.1) for (let a = -180; a < 180; a += 2) { const q = neckPoint(a * Math.PI / 180, y), p = cam(q[0], q[1], q[2]); pts.push(p[0], p[1]); }
  return runsPath(rowRuns(pts, 200, 560, 60), 200, 1);
}
function torsoOutline() {
  // silhouette of the shoulder mass (ellipsoid) and the two trapezius slopes (sphere-swept lines)
  const L = [], R = [];
  for (let y = 24; y <= 35; y += 1 / SC) {
    const s = Math.sqrt(Math.max(0, 1 - ((y - 41.5) / 11.5) ** 2));
    const ex = Math.hypot(22 * s * CYAW, 11 * s * SYAW), x0 = 3 * SYAW;
    let xr = x0 + ex, xl = x0 - ex;
    for (const sd of [-1, 1]) for (let t = 0; t <= 1; t += 0.01) {
      const k = 2.3 * 2.3 - (y - lerp(26.5, 35.2, t)) ** 2;
      if (k < 0) continue;
      const x = sd * lerp(5.2, 18.5, t) * CYAW + 4.5 * SYAW + Math.sqrt(k);
      xr = Math.max(xr, x); xl = Math.min(xl, x);
    }
    L.push([CX + SC * xl, CY + SC * y]); R.push([CX + SC * xr, CY + SC * y]);
  }
  return poly(L.concat(R.reverse()), true);
}
function hairOutline() {
  const pts = [];
  for (let y = 0.05; y <= 19; y += 0.07) for (let a = -180; a < 180; a += 1.5) {
    const q = hairPolar(a, y);
    if (!q) continue;
    const n = skinNormal(a, y, q);
    if (n[0] * VD[0] + n[2] * VD[2] < 0.02 || hidden(q[0], q[1], q[2])) continue;
    const p = cam(q[0], q[1], q[2]); pts.push(p[0], p[1]);
  }
  return runsPath(rowRuns(pts, 0, 360, 4.5), 0, 1);
}

/* ================================================================== *
 *  Drawing
 * ================================================================== */
E("rect", { x: 0, y: 0, width: 512, height: 512, fill: rg(256, 230, 400, [[0, [128, 143, 154]], [0.6, [86, 100, 112]], [1, [52, 62, 74]]]) });
document.body.style.background = "#343e4a";

const headD = headOutline(), neckD = neckOutline();
const clipHead = E("clipPath", { id: "clipHead" }, defs); P(headD, {}, clipHead);
const clipNeck = E("clipPath", { id: "clipNeck" }, defs); P(neckD, {}, clipNeck);

/* shoulders and sweater */
P(torsoOutline(), { fill: lg(256, 430, 256, 512, [[0, [64, 76, 88]], [1, [30, 36, 44]]]) });

/* neck */
P(neckD, { fill: "rgb(196,140,114)" });
const neckSet = new MeshSet(svg, { "clip-path": "url(#clipNeck)" });
const neck = buildNeck(); neckSet.add(neck.V, neck.C, neck.nu, neck.nv); neckSet.render();
{
  const g = E("g", { "clip-path": "url(#clipNeck)" });
  const q = cam(0.9, 21.2, 3.6);                       // shadow thrown by the jaw
  blob(g, q[0], q[1], 4.6 * SC, 2.7 * SC, 0, [112, 62, 50], 0.5);
  const q2 = cam(-2.4, 19.4, 1.5);
  blob(g, q2[0], q2[1], 2.6 * SC, 2.0 * SC, 0, [120, 70, 56], 0.28);
}
{
  // collar: visible half of the ring round the neck, and the sweater below it
  const ring = [];
  for (let a = VIEW.yaw - 92; a <= VIEW.yaw + 92; a += 4) {
    const th = a * Math.PI / 180;
    ring.push(cam(6.75 * Math.sin(th), 29.3 + 0.95 * (1 - Math.cos(th)), -0.9 + 7.0 * Math.cos(th)));
  }
  P(poly(ring.concat([[ring[ring.length - 1][0] + 30, 530], [ring[0][0] - 30, 530]]), true), { fill: lg(256, 440, 256, 512, [[0, [62, 74, 86]], [1, [30, 36, 44]]]) });
  P(line(ring), { fill: "none", stroke: "rgb(40,48,58)", "stroke-width": 1.5 * SC, "stroke-linecap": "round" });
  P(line(ring.map((p) => [p[0], p[1] + 0.2 * SC])), { fill: "none", stroke: "rgb(84,98,112)", "stroke-width": 0.9 * SC, "stroke-linecap": "round" });
  P(line(ring.map((p) => [p[0], p[1] + 0.62 * SC])), { fill: "none", stroke: "rgb(52,62,74)", "stroke-width": 0.16 * SC, "stroke-linecap": "round" });
}

/* ---------------- ear ---------------- */
function drawEar(side, g) {
  const a = 0.40, tl = 0.2, O = [side * 7.2, 12.95, ZC + 0.3], es = 0.96;
  const E = [side * Math.sin(a), 0, -Math.cos(a)], Fv = [0, -Math.cos(tl), -Math.sin(tl)], Nn = [side * Math.cos(a), 0, Math.sin(a)];
  const pt = (e, f, l) => { e *= es; f *= es; const p = cam(O[0] + E[0] * e + Fv[0] * f + Nn[0] * (l || 0), O[1] + E[1] * e + Fv[1] * f + Nn[1] * (l || 0), O[2] + E[2] * e + Fv[2] * f + Nn[2] * (l || 0)); return [p[0], p[1]]; };
  const w0 = pt(0, 0), w1 = pt(3.1, 0);
  const k = Math.max(0.25, Math.abs(w1[0] - w0[0]) / (3.1 * SC));     // foreshortening of the ear
  const s2 = (pts, l) => shape(pts.map((q) => pt(q[0], q[1], l || 0)));
  const st = (pts, l) => line(pts.map((q) => pt(q[0], q[1], l || 0)));
  const face = Nn[0] * VD[0] + Nn[2] * VD[2];                           // how much of the front of the ear we see
  if (face < -0.2) return;
  const kk = clamp(face, 0.15, 1);
  const skin = [226, 168, 138], dk = [150, 90, 74], lt = [244, 196, 166];
  // ear base
  const outline = [[0.05, 1.55], [0.2, 2.45], [0.7, 3.05], [1.5, 3.25], [2.3, 2.95], [2.9, 2.1], [3.1, 1.0], [3.0, -0.2], [2.65, -1.3], [2.1, -2.2], [1.5, -2.85], [0.9, -3.15], [0.4, -3.0], [0.1, -2.5], [0.0, -1.8], [-0.1, -1.2], [-0.05, -0.5], [0.0, 0.5]];
  P(s2(outline), { fill: css(mix3(skin, dk, 0.25)), stroke: css(mix3(skin, dk, 0.55)), "stroke-width": 0.7 });
  // scapha (groove inside the rim)
  P(s2([[0.5, 1.6], [0.7, 2.35], [1.15, 2.75], [1.7, 2.85], [2.25, 2.5], [2.65, 1.8], [2.75, 0.9], [2.6, -0.3], [2.2, -1.4], [1.75, -1.9], [1.4, -1.6], [1.7, -0.5], [1.95, 0.6], [1.85, 1.5], [1.5, 2.2], [1.05, 2.0]]), { fill: css(mix3(skin, dk, 0.5 * kk)), opacity: 0.75 });
  // antihelix (Y shaped ridge)
  P(s2([[0.75, -1.35], [1.2, -0.5], [1.4, 0.4], [1.2, 1.0], [0.7, 1.25], [0.45, 1.5], [0.75, 1.75], [1.2, 2.2], [1.5, 2.45], [1.95, 1.9], [2.1, 1.0], [1.95, -0.3], [1.55, -1.3], [1.1, -1.75]]), { fill: css(mix3(skin, lt, 0.45 * kk)) });
  // concha (bowl)
  P(s2([[0.3, -0.9], [0.75, -1.2], [1.2, -0.5], [1.3, 0.3], [1.05, 0.95], [0.55, 1.15], [0.2, 0.9], [0.1, 0.2], [0.15, -0.5]], -0.15), { fill: rgo([[0, css(mix3(dk, [96, 52, 44], 0.6))], [1, css(mix3(skin, dk, 0.55))]]) });
  // helix rim
  P(st([[0.05, 1.55], [0.2, 2.45], [0.7, 3.05], [1.5, 3.25], [2.3, 2.95], [2.9, 2.1], [3.1, 1.0], [3.0, -0.2], [2.65, -1.3], [2.1, -2.2]], 0.05), { fill: "none", stroke: css(mix3(skin, lt, 0.6 * kk)), "stroke-width": 0.3 * SC * k, "stroke-linecap": "round" });
  P(st([[0.05, 1.55], [0.45, 1.35], [0.85, 0.95]], 0.05), { fill: "none", stroke: css(mix3(skin, lt, 0.4 * kk)), "stroke-width": 0.2 * SC * k, "stroke-linecap": "round" });
  // tragus and antitragus
  P(s2([[-0.1, -0.95], [-0.42, -0.6], [-0.4, -0.15], [-0.1, 0.2], [0.15, -0.1], [0.15, -0.6]]), { fill: css(mix3(skin, lt, 0.35 * kk)), stroke: css(mix3(skin, dk, 0.5)), "stroke-width": 0.5 });
  P(s2([[0.4, -1.55], [0.85, -1.4], [0.85, -1.05], [0.45, -1.1]]), { fill: css(mix3(skin, lt, 0.3 * kk)) });
  // lobule
  const lb = pt(0.8, -2.55);
  blob(g, lb[0], lb[1], 0.55 * SC * k, 0.55 * SC, 0, lt, 0.55 * kk);
}

/* ears that sit behind the cheek contour (front view) */
const earFront = Math.abs(VIEW.yaw) < 20;
if (earFront) { const g = E("g"); drawEar(-1, g); drawEar(1, g); }

/* ---------------- head skin ---------------- */
P(headD, { fill: "rgb(206,150,122)" });
const headSet = new MeshSet(svg, { "clip-path": "url(#clipHead)" });
const hd = buildHead(), bk = buildBack();
headSet.add(hd.V, hd.C, hd.nu, hd.nv, { skip: hd.skip });
headSet.add(bk.V, bk.C, bk.nu, bk.nv, { skip: bk.skip });
headSet.render();
const gSkin = E("g", { "clip-path": "url(#clipHead)" });

/* ---------------- stubble ---------------- */
{
  const rnd = prng(11), seg = [];
  for (let k = 0; k < 9000; k++) {
    const x = (rnd() * 2 - 1) * 7.2, y = 13.5 + rnd() * 9.5;
    if (rnd() > beardMask(x, y) || lipMask(x, y + NOS0) > 0.2) continue;
    if (!visS(x, y)) continue;
    const a = S2(x, y), b = S2(x + 0.015 * Math.sign(x || 1), y + 0.04);
    seg.push("M" + f1(a[0]) + " " + f1(a[1]) + "L" + f1(b[0]) + " " + f1(b[1]));
  }
  P(seg.join(""), { fill: "none", stroke: "rgb(70,52,46)", "stroke-width": 0.6, "stroke-linecap": "round", opacity: 0.2, "clip-path": "url(#clipHead)" });
}

/* ---------------- eyes ---------------- */
const UYt = [[-1.5, -0.08], [-0.95, 0.22], [-0.35, 0.40], [0.15, 0.43], [0.75, 0.34], [1.2, 0.2], [1.55, 0.08]];
const UZt = [[-1.5, 0.25], [-0.95, 0.78], [-0.35, 1.12], [0.15, 1.15], [0.75, 0.90], [1.2, 0.25], [1.55, -0.45]];
const LYt = [[-1.5, -0.08], [-0.9, -0.36], [-0.2, -0.52], [0.4, -0.50], [1.0, -0.27], [1.55, 0.08]];
const LZt = [[-1.5, 0.25], [-0.9, 0.84], [-0.2, 1.10], [0.4, 1.08], [1.0, 0.65], [1.55, -0.45]];
const UY = T(UYt), UZ = T(UZt), LY = T(LYt), LZ = T(LZt);
function drawEye(side) {
  const zl = zface(EXC, EYC), EC = [side * EXC, EYC, zl - 1.3];
  const e = (lx, ly, lz) => [EC[0] + side * lx, EC[1] - ly, EC[2] + lz];
  const pr = (q) => { const p = cam(q[0], q[1], q[2]); return [p[0], p[1]]; };
  const N = 28, up = [], lo = [], ok = [];
  for (let k = 0; k <= N; k++) {
    const lx = -1.5 + (3.05 * k) / N;
    const a = e(lx, UY(lx), UZ(lx)), b = e(lx, LY(lx), LZ(lx));
    const va = vis(a[0], a[1], a[2]), vb = vis(b[0], b[1], b[2]);
    if (va && vb) { up.push(pr(a)); lo.push(pr(b)); ok.push(true); }
    else if (va || vb) { const p = pr(va ? a : b); up.push(p); lo.push(p); ok.push(true); }
    else ok.push(false);
  }
  if (up.length < 4) return;
  const open = up.concat(lo.slice().reverse());
  const cid = "eye" + (side > 0 ? "L" : "R");
  const cp = E("clipPath", { id: cid }, defs); P(poly(open, true), {}, cp);
  const g = E("g", { "clip-path": "url(#" + cid + ")" });
  // sclera
  const g0 = pr(e(0.15, 0.43, 1.15)), g1 = pr(e(0.2, -0.52, 1.1));
  P(poly(open, true), { fill: lg(g0[0], g0[1], g1[0], g1[1], [[0, [150, 138, 138]], [0.3, [222, 214, 210]], [0.7, [244, 238, 234]], [1, [226, 214, 208]]]) });
  // iris
  const IR = 0.58, ring = (r, lz, n) => { const o = []; for (let k = 0; k < n; k++) { const t = (2 * Math.PI * k) / n; o.push(pr(e(r * Math.cos(t), r * Math.sin(t), lz))); } return o; };
  const iris = ring(IR, 1.05, 36);
  P(poly(iris, true), { fill: rgo([[0, [158, 108, 58]], [0.42, [128, 84, 44]], [0.8, [84, 52, 28]], [1, [38, 24, 16]]]), stroke: "rgb(40,26,18)", "stroke-width": 0.8 });
  const st = [];
  const rnd = prng(side > 0 ? 3 : 5);
  for (let k = 0; k < 70; k++) { const t = rnd() * 6.283, r0 = 0.23 + rnd() * 0.08, r1 = 0.42 + rnd() * 0.13, a = pr(e(r0 * Math.cos(t), r0 * Math.sin(t), 1.05)), b = pr(e(r1 * Math.cos(t), r1 * Math.sin(t), 1.05)); st.push("M" + f1(a[0]) + " " + f1(a[1]) + "L" + f1(b[0]) + " " + f1(b[1])); }
  P(st.join(""), { fill: "none", stroke: "rgb(196,148,84)", "stroke-width": 0.55, opacity: 0.38 });
  // cornea dome seen from the side: the iris shows as a dark sliver
  const wI = Math.hypot(iris[0][0] - iris[18][0], iris[0][1] - iris[18][1]), hI = Math.hypot(iris[9][0] - iris[27][0], iris[9][1] - iris[27][1]);
  const edge = clamp(1 - (wI / hI - 0.25) / 0.35, 0, 1);
  if (edge > 0.02) {
    let d = "";
    for (const r of [0.6, 0.5, 0.4, 0.3, 0.2, 0.1]) d += poly(ring(r, 0.62 + Math.sqrt(0.6084 - r * r), 24), true);
    P(d, { fill: "rgb(52,32,20)", opacity: 0.9 * edge });
  }
  // pupil
  let pd = poly(ring(0.2, 1.05, 20), true);
  for (const r of [0.2, 0.14, 0.07]) pd += poly(ring(r, 0.62 + Math.sqrt(0.6084 - r * r), 16), true);
  P(pd, { fill: "rgb(16,10,8)" });
  // shadow of the upper lid on the globe
  const sh = [];
  for (let k = 0; k <= N; k++) { const lx = -1.5 + (3.05 * k) / N; sh.push(pr(e(lx, UY(lx), UZ(lx)))); }
  for (let k = N; k >= 0; k--) { const lx = -1.5 + (3.05 * k) / N; sh.push(pr(e(lx, UY(lx) - 0.34, UZ(lx) - 0.03))); }
  const s0 = pr(e(0.15, 0.43, 1.15)), s1 = pr(e(0.15, 0.05, 1.15));
  P(poly(sh, true), { fill: lg(s0[0], s0[1], s1[0], s1[1], [[0, [56, 36, 40], 0.55], [1, [56, 36, 40], 0]]) });
  // catch lights (reflection of the key light on the cornea)
  const Hf = [CYAW * HALF[0] + SYAW * HALF[2], HALF[1], -SYAW * HALF[0] + CYAW * HALF[2]];
  const hl = (dx, dy, r, n) => { const o = []; for (let k = 0; k < n; k++) { const t = (2 * Math.PI * k) / n; o.push(pr(e(dx + r * Math.cos(t), dy + r * Math.sin(t), 1.37))); } return o; };
  P(poly(hl(Hf[0] * 0.62, Hf[1] * 0.62, 0.1, 14), true), { fill: "rgb(255,252,246)", opacity: 0.95 });
  P(poly(hl(-Hf[0] * 0.4 + 0.05, -Hf[1] * 0.4 - 0.05, 0.05, 10), true), { fill: "rgb(255,250,244)", opacity: 0.4 });
  // ---- outside the clip: lids, lashes ----
  const g2 = E("g");
  // caruncle
  if (ok[0] || ok[1]) P(poly([pr(e(-1.5, -0.08, 0.25)), pr(e(-1.27, 0.04, 0.44)), pr(e(-1.17, -0.1, 0.52)), pr(e(-1.3, -0.2, 0.42))], true), { fill: "rgb(206,128,122)" });
  // lower lid margin
  P(line(lo), { fill: "none", stroke: "rgb(132,78,66)", "stroke-width": 0.9, "stroke-linecap": "round", opacity: 0.75 });
  // lashes
  const lash = (lx, dy, lz, dir, len, w, col, op) => {
    const r = e(lx, dy, lz);
    if (!vis(r[0], r[1], r[2])) return;
    const t = [r[0] + side * dir[0] * len, r[1] - dir[1] * len, r[2] + dir[2] * len];
    const m = [r[0] + side * dir[0] * len * 0.35, r[1] - dir[1] * len * 0.2, r[2] + dir[2] * len * 0.6];
    const a = pr(r), b = pr(m), c = pr(t);
    P("M" + f1(a[0]) + " " + f1(a[1]) + "Q" + f1(b[0]) + " " + f1(b[1]) + " " + f1(c[0]) + " " + f1(c[1]), { fill: "none", stroke: col, "stroke-width": w, "stroke-linecap": "round", opacity: op });
  };
  for (let k = 0; k < 30; k++) {
    const u = k / 29, lx = -1.25 + 2.75 * u, d = norm3([0.2 + 0.5 * u, 0.5 + 0.1 * u, 0.7]);
    lash(lx, UY(lx) + 0.01, UZ(lx), d, 0.5 + 0.32 * u, 0.9, "rgb(38,24,20)", 0.85);
  }
  for (let k = 0; k < 16; k++) {
    const u = k / 15, lx = -1.1 + 2.55 * u, d = norm3([0.15 + 0.35 * u, -0.62, 0.6]);
    lash(lx, LY(lx) - 0.02, LZ(lx), d, 0.24 + 0.1 * u, 0.6, "rgb(60,38,32)", 0.5);
  }
  // upper lid margin (lash line)
  P(line(up), { fill: "none", stroke: "rgb(52,30,26)", "stroke-width": 1.7, "stroke-linecap": "round" });
  const lat = up.slice(Math.floor(up.length * 0.55));
  if (lat.length > 2) P(line(lat), { fill: "none", stroke: "rgb(44,26,22)", "stroke-width": 2.5, "stroke-linecap": "round" });
  // lid crease
  const crv = [];
  for (let k = 0; k <= 22; k++) {
    const lx = -1.35 + (2.9 * k) / 22, ly = UY(lx) + 0.30 + 0.12 * sstep(-0.6, 1.0, lx);
    const x = EC[0] + side * lx, y = EC[1] - ly;
    if (visS(x, y)) crv.push(S2(x, y));
  }
  if (crv.length > 2) P(line(crv), { fill: "none", stroke: "rgb(120,68,56)", "stroke-width": 1.1, "stroke-linecap": "round", opacity: 0.6 });
  // highlights on the lids, shade under the eye
  const lh = pr(e(0.0, UY(0) + 0.2, UZ(0) + 0.05));
  blob(g2, lh[0], lh[1], 0.6 * SC, 0.15 * SC, 0, [255, 230, 208], 0.3);
  const ll = pr(e(0.2, LY(0.2) - 0.32, LZ(0.2) - 0.1));
  blob(g2, ll[0], ll[1], 0.95 * SC, 0.2 * SC, 0, [150, 92, 80], 0.22);
  const ic = S2(side * 1.75, 11.2);
  blob(g2, ic[0], ic[1], 0.5 * SC, 0.75 * SC, 0, [130, 78, 66], 0.3);
}
const EXC = 3.15, EYC = 11.55 - EYE0;
drawEye(1); drawEye(-1);

/* ---------------- eyebrows ---------------- */
function drawBrow(side) {
  const BY = T([[1.25, 9.98 - EYE0], [2.0, 9.82 - EYE0], [3.0, 9.64 - EYE0], [3.75, 9.6 - EYE0], [4.5, 9.8 - EYE0], [5.3, 10.2 - EYE0]]);
  const BH = T([[1.25, 0.44], [2.0, 0.45], [3.0, 0.42], [3.75, 0.36], [4.5, 0.24], [5.3, 0.06]]);
  const BA = T([[1.25, 66], [2.0, 38], [3.0, 12], [3.75, -6], [4.6, -22], [5.3, -38]]);
  const g = E("g"), rnd = prng(side > 0 ? 21 : 23);
  const top = [], bot = [];
  for (let ax = 1.2; ax <= 5.35; ax += 0.2) { top.push(S2(side * ax, BY(ax) - BH(ax))); bot.push(S2(side * ax, BY(ax) + BH(ax))); }
  P(poly(top.concat(bot.reverse()), true), { fill: "rgb(84,56,46)", opacity: 0.5, filter: blur(1.5) });
  for (let k = 0; k < 200; k++) {
    const ax = 1.2 + rnd() * 4.1, y = BY(ax) + (rnd() * 2 - 1) * BH(ax) * 0.9, ang = (BA(ax) + (rnd() - 0.5) * 16) * Math.PI / 180;
    const len = (0.5 + rnd() * 0.3) * (ax > 4.3 ? 0.75 : 1);
    const x0 = side * ax, x1 = side * (ax + len * Math.cos(ang)), y1 = y - len * Math.sin(ang);
    const xm = side * (ax + len * 0.5 * Math.cos(ang) + 0.04), ym = y - len * 0.5 * Math.sin(ang) - 0.03;
    if (!visS(x0, y) || !visS(x1, y1)) continue;
    const a = S2(x0, y), b = S2(xm, ym), c = S2(x1, y1);
    P("M" + f1(a[0]) + " " + f1(a[1]) + "Q" + f1(b[0]) + " " + f1(b[1]) + " " + f1(c[0]) + " " + f1(c[1]), { fill: "none", stroke: "rgb(46,30,24)", "stroke-width": 0.8, "stroke-linecap": "round", opacity: 0.6 + rnd() * 0.3 });
  }
}
drawBrow(1); drawBrow(-1);

/* ---------------- nose details ---------------- */
{
  const g = E("g");
  for (const sd of [-1, 1]) {
    // nostril: an ellipse on the underside of the nose
    const o = [];
    for (let k = 0; k < 18; k++) {
      const t = (2 * Math.PI * k) / 18, a = 0.28 * Math.cos(t), b = 0.125 * Math.sin(t);
      const x = sd * (0.72 + 0.81 * a - 0.58 * b), y = 15.68 - NOS0 + 0.58 * a + 0.81 * b;
      o.push(S2(x, y));
    }
    P(shape(o), { fill: "rgb(74,36,30)", opacity: 0.82, filter: blur(0.7) });
    // alar crease
    const ac = [[1.2, 14.85], [1.8, 14.92], [2.08, 15.3], [1.98, 15.75], [1.55, 16.02]].map((q) => S2(sd * q[0], q[1] - NOS0)).filter((q, k) => visS(sd * [1.2, 1.8, 2.08, 1.98, 1.55][k], [14.85, 14.92, 15.3, 15.75, 16.02][k] - NOS0));
    if (ac.length > 2) P(line(ac), { fill: "none", stroke: "rgb(134,78,64)", "stroke-width": 1.0, "stroke-linecap": "round", opacity: 0.4 });
  }
  const tip = S2(0, 14.95 - NOS0), br = S2(0, 12.9 - NOS0);
  blob(g, tip[0], tip[1], 0.4 * SC, 0.34 * SC, 0, [255, 232, 210], 0.3);
  blob(g, br[0], br[1], 0.2 * SC, 1.1 * SC, 0, [255, 232, 210], 0.22);
}

/* ---------------- mouth ---------------- */
{
  const g = E("g"), N = 24, up = [], lo = [], mid = [], top = [], bot = [];
  for (let k = 0; k <= N; k++) {
    const x = -2.5 + (5 * k) / N, ax = Math.abs(x);
    up.push(S2(x, YU(ax))); mid.push(S2(x, YS(ax))); lo.push(S2(x, YL(ax)));
  }
  const a0 = S2(0, YU(0)), a1 = S2(0, YS(0)), a2 = S2(0, YL(0));
  P(poly(up.concat(mid.slice().reverse()), true), { fill: lg(a0[0], a0[1], a1[0], a1[1], [[0, [178, 108, 100]], [1, [140, 78, 76]]]) });
  P(poly(mid.concat(lo.slice().reverse()), true), { fill: lg(a1[0], a1[1], a2[0], a2[1], [[0, [152, 86, 84]], [0.4, [202, 130, 120]], [1, [184, 114, 104]]]) });
  const hl = S2(0.1, 18.98 - NOS0);
  blob(g, hl[0], hl[1], 1.25 * SC * Math.max(0.35, Math.abs(CYAW)), 0.2 * SC, 0, [255, 222, 210], 0.4);
  P(line(mid), { fill: "none", stroke: "rgb(98,46,48)", "stroke-width": 1.4, "stroke-linecap": "round", opacity: 0.9 });
  P(line(up.map((p, k) => { const x = -2.5 + (5 * k) / N; return S2(x, YU(Math.abs(x)) - 0.06); })), { fill: "none", stroke: "rgb(252,220,200)", "stroke-width": 0.8, opacity: 0.35 });
  for (const sd of [-1, 1]) { const c = S2(sd * 2.5, 18.42 - NOS0); blob(g, c[0], c[1], 0.3 * SC, 0.26 * SC, 0, [110, 56, 54], 0.38); }
  const ul = S2(0, 17.3 - NOS0);
  blob(g, ul[0], ul[1], 2.2 * SC * Math.max(0.35, Math.abs(CYAW)), 0.3 * SC, 0, [130, 76, 64], 0.16);
  const lm = S2(0, 19.95 - NOS0);
  blob(g, lm[0], lm[1], 1.5 * SC * Math.max(0.35, Math.abs(CYAW)), 0.3 * SC, 0, [120, 68, 56], 0.3);
}

/* ---------------- hair ---------------- */
{
  const g = E("g");
  const t0 = cam(0, -1.2, 0), t1 = cam(0, 19, 0);
  P(hairOutline(), { fill: lg(t0[0], t0[1], t1[0], t1[1], [[0, [72, 52, 42]], [0.45, [52, 37, 29]], [1, [36, 25, 20]]]) });
  const rnd = prng(7), colBase = [60, 43, 33];
  // one lock of hair: walk over the hair surface along the combing direction
  const strands = (p, a, y, n, len, w, op, col) => {
    const first = p, pts = [p], jit = [rnd() - 0.5, rnd() - 0.5];
    let cur = p;
    for (let s = 0; s < n; s++) {
      const Nn = skinNormal(a, y, cur), ath = Math.abs(a);
      // combed straight back: up from the forehead, back over the crown, down at the nape
      const wf = sstep(78, 34, ath), wb = sstep(118, 150, ath), ws = Math.max(0, 1 - wf - wb);
      let D = norm3([0.22 * wf + jit[0] * 0.3, -0.85 * wf + 0.38 * ws + 1.0 * wb + jit[1] * 0.3, -0.6 * wf - 1.0 * ws - 0.25 * wb]);
      const dn = D[0] * Nn[0] + D[1] * Nn[1] + D[2] * Nn[2];
      D = norm3([D[0] - dn * Nn[0], D[1] - dn * Nn[1], D[2] - dn * Nn[2]]);
      const nx = cur[0] + D[0] * len, ny = cur[1] + D[1] * len, nz = cur[2] + D[2] * len;
      if (ny < 0.15) break;
      const a2 = Math.hypot(nx, nz - ZC) > 0.5 ? (Math.atan2(nx, nz - ZC) * 180) / Math.PI : a;
      const q = hairPolar(a2, ny);
      if (!q || Math.hypot(q[0] - nx, q[1] - ny, q[2] - nz) > 2 * len) break;
      cur = q; a = a2; y = ny; pts.push(cur);
    }
    if (pts.length < 2) return;
    const Nn = skinNormal(a, y, first);
    const nv = Nn[0] * VD[0] + Nn[2] * VD[2];
    if (nv < 0.06 || hidden(first[0], first[1], first[2])) return;
    const A = cam(first[0], first[1], first[2]), B = cam(cur[0], cur[1], cur[2]);
    const Tx = B[0] - A[0], Ty = B[1] - A[1], Tz = (B[2] - A[2]) * SC, Tl = Math.hypot(Tx, Ty, Tz) || 1;
    const th = (Tx * HALF[0] + Ty * HALF[1] + Tz * HALF[2]) / Tl;
    const spec = Math.pow(Math.sqrt(Math.max(0, 1 - th * th)), 46) * sstep(0, 0.5, nv) * 0.9;
    const ndl = Math.max(0, (Nn[0] * CYAW - Nn[2] * SYAW) * LIGHT[0] + Nn[1] * LIGHT[1] + (Nn[0] * SYAW + Nn[2] * CYAW) * LIGHT[2]);
    const k = 0.72 + 0.55 * ndl + (rnd() - 0.5) * 0.22;
    const c = col || [colBase[0] * k + spec * 150, colBase[1] * k + spec * 120, colBase[2] * k + spec * 96];
    P(line(pts.map((q) => { const r = cam(q[0], q[1], q[2]); return [r[0], r[1]]; })), { fill: "none", stroke: css(c), "stroke-width": w, "stroke-linecap": "round", opacity: op });
  };
  for (let k = 0; k < 3400; k++) {
    const a = -180 + rnd() * 360, y = 0.2 + rnd() * 18.8, q = hairPolar(a, y);
    if (!q || rnd() > Math.hypot(q[0], q[2] - ZC) / 8.5) continue;
    strands(q, a, y, 5 + ((rnd() * 3) | 0), 0.32 + rnd() * 0.16, 0.8 + rnd() * 0.7, 0.5 + rnd() * 0.4);
  }
  // fine hairs growing out of the hair line
  for (let k = 0; k < 700; k++) {
    const a = -180 + rnd() * 360, back = Math.abs(a) > 90;
    const yl = back ? YH(Math.abs(a) - 90) : HF(Math.abs(headPolar(a, 14)[0]));
    const p0 = headPolar(a, yl + 0.03 + rnd() * 0.3), q = hairPolar(a + (rnd() - 0.5) * 6, yl - 0.3 - rnd() * 0.25);
    if (!q) continue;
    const n0 = skinNormal(a, yl, p0);
    if (n0[0] * VD[0] + n0[2] * VD[2] < 0.06 || hidden(p0[0], p0[1], p0[2])) continue;
    const A = cam(p0[0] + n0[0] * 0.03, p0[1] + n0[1] * 0.03, p0[2] + n0[2] * 0.03), B = cam(q[0], q[1], q[2]);
    P("M" + f1(A[0]) + " " + f1(A[1]) + "L" + f1(B[0]) + " " + f1(B[1]), { fill: "none", stroke: "rgb(50,35,28)", "stroke-width": 0.6, "stroke-linecap": "round", opacity: 0.45 });
  }
}

/* ear on the visible side of the head */
if (!earFront) {
  const side = VIEW.yaw > 0 ? 1 : -1, g = E("g");
  const q = cam(side * 7.3, 14.2, ZC - 1.6);
  blob(g, q[0], q[1], 2.2 * SC, 3.6 * SC, 0, [110, 62, 50], 0.3);
  drawEar(side, g);
}

sign("#e6ebf0");
