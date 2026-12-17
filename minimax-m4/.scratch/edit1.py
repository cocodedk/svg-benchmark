f = open('src/face.js').read()
def rep(old, new):
    global f
    assert f.count(old) >= 1, old[:70]
    f = f.replace(old, new)

rep("const WT = [[9.5, 7.556], [10.5, 7.5], [12, 7.35], [13.2, 7.2], [14.5, 6.95], [16, 6.6], [17.5, 6.2], [18.8, 5.75], [19.6, 5.4], [20.6, 4.75], [21.5, 3.95], [22.3, 2.9], [22.8, 1.9], [23.0, 0.6]];",
    "const WT = [[9.5, 7.556], [10.5, 7.5], [12, 7.35], [13.2, 7.2], [14.5, 6.95], [16, 6.6], [17.5, 6.15], [18.6, 5.7], [19.3, 5.25], [20.2, 4.6], [21.0, 3.7], [21.7, 2.6], [22.15, 1.7], [22.4, 0.5]];")
rep("const FT = [[10.5, 8.5], [11.5, 8.05], [12.5, 8.1], [13.5, 8.3], [14.8, 8.55], [15.9, 8.75], [17.3, 8.8], [18.5, 8.6], [19.7, 8.05], [21.0, 8.3], [22.3, 8.0], [23.0, 7.4]];",
    "const FT = [[10.5, 8.5], [10.9, 8.05], [11.9, 8.1], [12.9, 8.3], [14.2, 8.55], [15.3, 8.75], [16.7, 8.8], [17.9, 8.6], [19.1, 8.05], [20.4, 8.3], [21.7, 8.0], [22.4, 7.4]];\nconst CHIN = 22.4, EYE0 = 0.35, NOS0 = 0.6;      // the lower face is a little shorter than the table it was sculpted in")
a = f.index("function zface(x, y) {")
b = f.index("const S3 = (x, y) =>")
new = r'''function zface(x, y) {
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
'''
f = f[:a] + new + f[b:]

rep("const v = j / (NV - 1), yv = 0.25 + 22.75 * v, tilt = 3.5 * Math.pow(v, 2.5);", "const v = j / (NV - 1), yv = 0.25 + (CHIN - 0.25) * v, tilt = 3.4 * Math.pow(v, 2.5);")
rep("for (let y = 0.05; y <= 23; y += 0.06) for (let a = -180; a < 180; a += 1.5) {", "for (let y = 0.05; y <= CHIN; y += 0.06) for (let a = -180; a < 180; a += 1.5) {")
rep("const YU = T([[0, 17.62], [0.45, 17.5], [1.0, 17.62], [1.8, 17.95], [2.5, 18.42]]);     // upper lip border",
    "const YU = T([[0, 17.62 - NOS0], [0.45, 17.5 - NOS0], [1.0, 17.62 - NOS0], [1.8, 17.95 - NOS0], [2.5, 18.42 - NOS0]]);     // upper lip border")
rep("const YS = T([[0, 18.47], [0.6, 18.42], [1.4, 18.44], [2.1, 18.47], [2.5, 18.42]]);     // lip line",
    "const YS = T([[0, 18.47 - NOS0], [0.6, 18.42 - NOS0], [1.4, 18.44 - NOS0], [2.1, 18.47 - NOS0], [2.5, 18.42 - NOS0]]);     // lip line")
rep("const YL = T([[0, 19.47], [0.8, 19.42], [1.6, 19.2], [2.2, 18.85], [2.5, 18.42]]);      // lower lip border",
    "const YL = T([[0, 19.47 - NOS0], [0.8, 19.42 - NOS0], [1.6, 19.2 - NOS0], [2.2, 18.85 - NOS0], [2.5, 18.42 - NOS0]]);      // lower lip border")
rep("  if (ax > 2.6 || y < 17.3 || y > 19.7) return 0;", "  if (ax > 2.6 || y < 17.3 - NOS0 || y > 19.7 - NOS0) return 0;")
rep("function beardMask(x, y) {\n  const ax = Math.abs(x);", "function beardMask(x, y0) {\n  const y = y0 + NOS0, ax = Math.abs(x);")
rep("  const red = 0.30 * G(ax, y, 4.7, 14.7, 1.9, 1.5) + 0.22 * G(x, y, 0, 15.1, 1.0, 0.9) + 0.14 * G(x, y, 0, 21.4, 1.6, 1.2) + 0.12 * G(ax, y, 3.15, 12.0, 1.4, 0.6);",
    "  const yn = y + NOS0, ye = y + EYE0;\n  const red = 0.30 * G(ax, y, 4.7, 14.7, 1.9, 1.5) + 0.22 * G(x, yn, 0, 15.1, 1.0, 0.9) + 0.14 * G(x, yn, 0, 21.4, 1.6, 1.2) + 0.12 * G(ax, ye, 3.15, 12.0, 1.4, 0.6);")
rep("  const sock = G(ax, y, 3.15, 11.4, 1.7, 1.0);", "  const sock = G(ax, ye, 3.15, 11.4, 1.7, 1.0);")
rep("const HF = T([[0, 6.3], [1.5, 6.36], [3.2, 6.62], [4.6, 7.3], [5.6, 8.4], [6.4, 9.8], [6.95, 11.3], [7.3, 12.6], [7.7, 13.0]]);",
    "const HF = T([[0, 4.9], [1.5, 4.96], [3.2, 5.3], [4.5, 6.0], [5.4, 7.2], [6.2, 8.8], [6.9, 10.6], [7.3, 12.2], [7.7, 12.8]]);")
rep("const hairH = (d) => 0.12 + 0.95 * sstep(0, 2.6, d) + 0.2 * sstep(4, 9, d);",
    "const hairH = (d, a) => 0.1 + (0.95 * sstep(0, 2.6, d) + 0.2 * sstep(4, 9, d)) * (1 - 0.5 * sstep(40, 100, Math.abs(a)));")
a = f.index("function skinNormal(a, y, p) {")
b = f.index("/* hair surface = skin pushed out along the normal; null outside the hair line */")
new = r'''function skinNormal(a, y, p) {
  if (Math.abs(a) <= 90) return faceNormal(p[0], y);
  const e = 1.5, q1 = headPolar(a + e, y), q0 = headPolar(a - e, y);
  const y1 = Math.min(19.5, y + 0.08), y0 = Math.max(0.03, y - 0.08), r1 = headPolar(a, y1), r0 = headPolar(a, y0);
  const u = [q1[0] - q0[0], q1[1] - q0[1], q1[2] - q0[2]], v = [r1[0] - r0[0], r1[1] - r0[1], r1[2] - r0[2]];
  const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
  return n[0] * p[0] + n[2] * (p[2] - ZC) > 0 ? norm3(n) : norm3([-n[0], -n[1], -n[2]]);
}
'''
f = f[:a] + new + f[b:]
rep("  const h = hairH(d), n = skinNormal(a, y, p);", "  const h = hairH(d, a), n = skinNormal(a, y, p);")
rep("const NRX = T([[14.5, 5.4], [18, 5.45], [22, 5.3], [26, 5.5], [29, 6.2], [33, 7.4]]);", "const NRX = T([[14.5, 5.1], [18, 5.1], [22, 5.0], [26, 5.4], [29, 6.2], [33, 7.4]]);")
rep("  const a = 0.50, tl = 0.2, O = [side * 7.3, 13.35, ZC + 0.35];", "  const a = 0.40, tl = 0.2, O = [side * 7.2, 12.95, ZC + 0.3], es = 0.96;")
rep("  const pt = (e, f, l) => { const p = cam(O[0] + E[0] * e + Fv[0] * f + Nn[0] * (l || 0), O[1] + E[1] * e + Fv[1] * f + Nn[1] * (l || 0), O[2] + E[2] * e + Fv[2] * f + Nn[2] * (l || 0)); return [p[0], p[1]]; };",
    "  const pt = (e, f, l) => { e *= es; f *= es; const p = cam(O[0] + E[0] * e + Fv[0] * f + Nn[0] * (l || 0), O[1] + E[1] * e + Fv[1] * f + Nn[1] * (l || 0), O[2] + E[2] * e + Fv[2] * f + Nn[2] * (l || 0)); return [p[0], p[1]]; };")
rep("const EXC = 3.15, EYC = 11.55;", "const EXC = 3.15, EYC = 11.55 - EYE0;")
rep("  const BY = T([[1.25, 9.98], [2.0, 9.82], [3.0, 9.64], [3.75, 9.6], [4.5, 9.8], [5.3, 10.2]]);", "  const BY = T([[1.25, 9.98 - EYE0], [2.0, 9.82 - EYE0], [3.0, 9.64 - EYE0], [3.75, 9.6 - EYE0], [4.5, 9.8 - EYE0], [5.3, 10.2 - EYE0]]);")
rep("  const BH = T([[1.25, 0.4], [2.0, 0.4], [3.0, 0.36], [3.75, 0.3], [4.5, 0.2], [5.3, 0.05]]);", "  const BH = T([[1.25, 0.44], [2.0, 0.45], [3.0, 0.42], [3.75, 0.36], [4.5, 0.24], [5.3, 0.06]]);")
rep("      const x = sd * (0.72 + 0.81 * a - 0.58 * b), y = 15.68 + 0.58 * a + 0.81 * b;", "      const x = sd * (0.72 + 0.81 * a - 0.58 * b), y = 15.68 - NOS0 + 0.58 * a + 0.81 * b;")
rep("    const ac = [[1.2, 14.85], [1.8, 14.92], [2.08, 15.3], [1.98, 15.75], [1.55, 16.02]].map((q) => S2(sd * q[0], q[1])).filter((q, k) => visS(sd * [1.2, 1.8, 2.08, 1.98, 1.55][k], [14.85, 14.92, 15.3, 15.75, 16.02][k]));",
    "    const ac = [[1.2, 14.85], [1.8, 14.92], [2.08, 15.3], [1.98, 15.75], [1.55, 16.02]].map((q) => S2(sd * q[0], q[1] - NOS0)).filter((q, k) => visS(sd * [1.2, 1.8, 2.08, 1.98, 1.55][k], [14.85, 14.92, 15.3, 15.75, 16.02][k] - NOS0));")
rep("  const tip = S2(0, 14.95), br = S2(0, 12.9);", "  const tip = S2(0, 14.95 - NOS0), br = S2(0, 12.9 - NOS0);")
rep("  const hl = S2(0.1, 18.98);", "  const hl = S2(0.1, 18.98 - NOS0);")
rep("{ const c = S2(sd * 2.55, 18.42); blob(g, c[0], c[1], 0.32 * SC, 0.3 * SC, 0, [110, 56, 54], 0.5); }", "{ const c = S2(sd * 2.5, 18.42 - NOS0); blob(g, c[0], c[1], 0.3 * SC, 0.26 * SC, 0, [110, 56, 54], 0.38); }")
rep("  const ul = S2(0, 17.3);", "  const ul = S2(0, 17.3 - NOS0);")
rep("  const lm = S2(0, 19.95);", "  const lm = S2(0, 19.95 - NOS0);")
rep("    const x = (rnd() * 2 - 1) * 7.2, y = 14 + rnd() * 10;", "    const x = (rnd() * 2 - 1) * 7.2, y = 13.5 + rnd() * 9.5;")
rep("    if (rnd() > beardMask(x, y) || lipMask(x, y) > 0.2) continue;", "    if (rnd() > beardMask(x, y) || lipMask(x, y + NOS0) > 0.2) continue;")
rep("    if (!visS(x, y)) continue;\n    const a = S2(x, y), b = S2(x + 0.02 * Math.sign(x || 1), y + 0.05);", "    if (!visS(x, y)) continue;\n    const a = S2(x, y), b = S2(x + 0.015 * Math.sign(x || 1), y + 0.04);")
rep('stroke: "rgb(64,48,44)", "stroke-width": 0.7, "stroke-linecap": "round", opacity: 0.24, "clip-path": "url(#clipHead)" });', 'stroke: "rgb(70,52,46)", "stroke-width": 0.6, "stroke-linecap": "round", opacity: 0.2, "clip-path": "url(#clipHead)" });')
rep("  for (let k = 0; k < 5200; k++) {", "  for (let k = 0; k < 9000; k++) {")
rep('    P(shape(o), { fill: "rgb(58,28,24)", opacity: 0.9, filter: blur(0.6) });', '    P(shape(o), { fill: "rgb(74,36,30)", opacity: 0.82, filter: blur(0.7) });')
rep('    if (ac.length > 2) P(line(ac), { fill: "none", stroke: "rgb(128,72,60)", "stroke-width": 1.1, "stroke-linecap": "round", opacity: 0.55 });', '    if (ac.length > 2) P(line(ac), { fill: "none", stroke: "rgb(134,78,64)", "stroke-width": 1.0, "stroke-linecap": "round", opacity: 0.4 });')
rep("  blob(g, tip[0], tip[1], 0.42 * SC, 0.38 * SC, 0, [255, 236, 214], 0.42);", "  blob(g, tip[0], tip[1], 0.4 * SC, 0.34 * SC, 0, [255, 232, 210], 0.3);")
rep("[[0, [186, 112, 106]], [1, [146, 80, 80]]]", "[[0, [178, 108, 100]], [1, [140, 78, 76]]]")
rep("[[0, [160, 88, 88]], [0.4, [210, 134, 126]], [1, [192, 118, 110]]]", "[[0, [152, 86, 84]], [0.4, [202, 130, 120]], [1, [184, 114, 104]]]")
rep("  P(poly(top.concat(bot.reverse()), true), { fill: \"rgb(92,62,50)\", opacity: 0.38, filter: blur(1.4) });", "  P(poly(top.concat(bot.reverse()), true), { fill: \"rgb(84,56,46)\", opacity: 0.5, filter: blur(1.5) });")
rep("  for (let k = 0; k < 120; k++) {\n    const ax = 1.2 + rnd() * 4.1,", "  for (let k = 0; k < 200; k++) {\n    const ax = 1.2 + rnd() * 4.1,")
open('src/face.js','w').write(f)
print('ok')
