import fs from 'fs'; import vm from 'vm';
const src = fs.readFileSync('src/core.js','utf8') + '\n' + fs.readFileSync('src/face.js','utf8').replace('__VIEW__', JSON.stringify({yaw:0,scale:15.2,cx:256,cy:36}));
function mk(tag){ const n={tag,attrs:{},children:[],style:{},appendChild(c){this.children.push(c);return c},setAttribute(k,v){this.attrs[k]=String(v)}}; return n; }
const body=mk('body');
const document={createElementNS:(ns,t)=>mk(t),body};
const ctx=vm.createContext({document,console,Math,Float64Array,Float32Array,Int32Array,Uint8ClampedArray,Array,Object,String,Number,JSON,Map,Set});
vm.runInContext(src + '\n;globalThis.__d = {W,F,zface,cam,headOutline,neckOutline,hairOutline,buildHead,buildBack,buildNeck,rowRuns};', ctx);
const d = ctx.__d;
console.log('W(10)', d.W(10), 'F(12)', d.F(12), 'zface(0,12)', d.zface(0,12), 'zface(3,15)', d.zface(3,15));
console.log('cam(0,10,8)', d.cam(0,10,8));
const hd = d.buildHead();
let nan=0; for (let k=0;k<hd.V.length;k++) if(!isFinite(hd.V[k])) nan++;
console.log('head V nan', nan, 'C nan', hd.C.filter(v=>!isFinite(v)).length, 'sample V', hd.V.slice(3000,3006), 'C', hd.C.slice(3000,3006));
console.log('headOutline', d.headOutline().slice(0,200));
const nk = d.buildNeck(); console.log('neck V', nk.V.slice(0,6), 'C', nk.C.slice(0,6));
const hb = d.buildBack(); console.log('back V', hb.V.slice(0,6));
console.log('hairOutline', d.hairOutline().slice(0,300));
{
  const V = hd.V, C = hd.C, nu = hd.nu, nv = hd.nv;
  const I = (i, j) => (j * nu + i) * 3;
  const area = (a, b, c, d) => (V[a] * V[b + 1] - V[b] * V[a + 1]) + (V[b] * V[c + 1] - V[c] * V[b + 1]) + (V[c] * V[d + 1] - V[d] * V[c + 1]) + (V[d] * V[a + 1] - V[a] * V[d + 1]);
  let pos = 0, neg = 0, zmax = -1e9, amax = 0, i0 = 0, j0 = 0;
  for (let j = 0; j < nv - 1; j++) for (let i = 0; i < nu - 1; i++) { const a = I(i, j), b = I(i + 1, j), c = I(i + 1, j + 1), d = I(i, j + 1); const ar = area(a, b, c, d); if (ar > 0) pos++; else neg++; const z = (V[a + 2] + V[b + 2] + V[c + 2] + V[d + 2]) / 4; if (z > zmax) { zmax = z; amax = ar; i0 = i; j0 = j; } }
  console.log('head quads pos/neg', pos, neg, 'zmax', zmax, 'area at zmax', amax, i0, j0);
  const V2 = hb.V, nu2 = hb.nu, nv2 = hb.nv;
  const I2 = (i, j) => (j * nu2 + i) * 3;
  const area2 = (a, b, c, d) => (V2[a] * V2[b + 1] - V2[b] * V2[a + 1]) + (V2[b] * V2[c + 1] - V2[c] * V2[b + 1]) + (V2[c] * V2[d + 1] - V2[d] * V2[c + 1]) + (V2[d] * V2[a + 1] - V2[a] * V2[d + 1]);
  let pos2 = 0, neg2 = 0, zmax2 = -1e9, amax2 = 0, i2 = 0, j2 = 0;
  for (let j = 0; j < nv2 - 1; j++) for (let i = 0; i < nu2 - 1; i++) { const a = I2(i, j), b = I2(i + 1, j), c = I2(i + 1, j + 1), d = I2(i, j + 1); const ar = area2(a, b, c, d); if (ar > 0) pos2++; else neg2++; const z = (V2[a + 2] + V2[b + 2] + V2[c + 2] + V2[d + 2]) / 4; if (z > zmax2) { zmax2 = z; amax2 = ar; i2 = i; j2 = j; } }
  console.log('back quads pos/neg', pos2, neg2, 'zmax', zmax2, 'area at zmax', amax2, i2, j2);
  console.log('sample back V row 30', Array.from(hb.V.slice(I2(0, 30), I2(0, 30) + 9)), Array.from(hb.V.slice(I2(36, 30), I2(36, 30) + 9)));
}
