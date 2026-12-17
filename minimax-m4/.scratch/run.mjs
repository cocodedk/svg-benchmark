// minimal DOM shim: runs the inline <script> of an HTML file and serialises the <svg> it builds
import fs from 'fs'; import vm from 'vm';
const html = fs.readFileSync(process.argv[2], 'utf8');
const out = process.argv[3];
const scripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]);
if (scripts.length !== 1) throw new Error('expected exactly one inline script, got ' + scripts.length);
if (/<script[^>]+src=|<link|<img|<image|https?:\/\/(?!www\.w3\.org)/i.test(html)) throw new Error('external reference found');
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
function mk(tag) {
  const n = { tag, attrs: {}, children: [], style: {}, appendChild(c) { this.children.push(c); return c; },
    setAttribute(k, v) { this.attrs[k] = String(v); }, getAttribute(k) { return this.attrs[k]; }, removeAttribute(k) { delete this.attrs[k]; } };
  Object.defineProperty(n, 'textContent', { set(t) { this.children = [{ tag: '#text', text: String(t) }]; }, get() { return this.children.map(c => c.text || '').join(''); } });
  return n;
}
const body = mk('body');
const document = { createElementNS: (ns, tag) => mk(tag), createElement: (tag) => mk(tag), createTextNode: t => ({ tag: '#text', text: String(t) }), body };
const ctx = vm.createContext({ document, console, Math, Float64Array, Float32Array, Int32Array, Uint8ClampedArray, Array, Object, String, Number, JSON, Map, Set });
vm.runInContext(scripts[0], ctx, { filename: 'inline.js' });
const root = body.children[0];
if (!root || root.tag !== 'svg') throw new Error('first body child is not an svg');
if (root.attrs.viewBox !== '0 0 512 512') throw new Error('bad viewBox ' + root.attrs.viewBox);
function ser(n) {
  if (n.tag === '#text') return esc(n.text);
  const a = Object.entries(n.attrs).map(([k, v]) => ` ${k}="${esc(v)}"`).join('');
  const kids = n.children.map(ser).join('');
  return `<${n.tag}${a}>${kids}</${n.tag}>`;
}
fs.writeFileSync(out, '<?xml version="1.0" encoding="UTF-8"?>\n' + ser(root).replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg"'));
let count = 0; (function walk(n) { count++; (n.children||[]).forEach(walk); })(root);
console.log('ok', out, 'elements:', count);
