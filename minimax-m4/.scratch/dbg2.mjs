import fs from 'fs'; import vm from 'vm';
const src = fs.readFileSync('src/core.js','utf8') + '\n' + fs.readFileSync('src/face.js','utf8').replace('__VIEW__', JSON.stringify({yaw:0,scale:14.4,cx:256,cy:30}));
function mk(tag){ const n={tag,attrs:{},children:[],style:{},appendChild(c){this.children.push(c);return c},setAttribute(k,v){this.attrs[k]=String(v)}}; return n; }
const body=mk('body');
const document={createElementNS:(ns,t)=>mk(t),body};
const ctx=vm.createContext({document,console,Math,Float64Array,Float32Array,Int32Array,Uint8ClampedArray,Array,Object,String,Number,JSON,Map,Set});
vm.runInContext(src + '\n;globalThis.__d = {rowRuns, hairOutline, torsoOutline, HF, W, hairFront, hairBack, YH};', ctx);
const d = ctx.__d;
function stats(name, pts, y0, y1, gap) {
  const runs = d.rowRuns(pts, y0, y1, gap);
  console.log(name, 'runs', runs.length, runs.map(r => `[rows ${r.rows[0][0]}..${r.rows[r.rows.length-1][0]} n=${r.rows.length} x ${r.rows[0][1].toFixed(0)}..${r.rows[0][2].toFixed(0)}]`).join(' '));
}
const pts = [];
for (let y = 0.1; y <= 13.4; y += 0.1) { const w = d.W(y); for (let x = -w; x <= w + 1e-6; x += w / 40) if (y < d.HF(Math.abs(x))) { const q = d.hairFront(x, y); pts.push(256 + 14.4 * q[0], 30 + 14.4 * q[1]); } }
stats('hair-front', pts, 0, 360, 4.5);
console.log('HF', [0,1,2,3,4,5,6,7].map(x => d.HF(x).toFixed(2)).join(' '));
console.log('W', [0.5,1,2,3,4,5].map(y => d.W(y).toFixed(2)).join(' '));
