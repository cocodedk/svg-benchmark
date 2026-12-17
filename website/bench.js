// The bench grid and its WebMCP tools, shared by every language page.
// Each page sets window.BENCH_PAGE = {base, locale, t} before loading this file.
{
const MODELS = ['deepseek-v4-pro', 'deepseek-v4.1-flash', 'glm-5.4', 'kimi-k3.1-pro', 'minimax-m4'];
const VIEWS = ['face-front', 'face-three-quarter', 'face-profile', 'hand-palm', 'hand-back', 'hand-side'];
const KINDS = [{ k: 'svg', ext: 'svg', img: true }, { k: 'js', ext: 'html', img: false }];
const CANVAS = 512;
const SECONDS_PER_MINUTE = 60;
const { base, locale, t } = window.BENCH_PAGE;

const anchor = m => m.replace(/\./g, '-');
const path = (m, k, v) => `${base}${m}/${k.k}/${v}.${k.ext}`;
const num = n => n.toLocaleString(locale);
const label = (m, k, v) => `${m}: ${t.views[v]}, ${t.kinds[k.k]}`;

const tile = (m, k, v) => `<li><figure><a class="box" href="${path(m, k, v)}" data-p="${path(m, k, v)}" data-img="${k.img}" data-label="${label(m, k, v)}"></a><figcaption>${t.views[v]}</figcaption></figure></li>`;
const band = m => `<section id="${anchor(m)}" aria-labelledby="h-${anchor(m)}"><h2 id="h-${anchor(m)}">${m}</h2><p class="stats" data-m="${m}">${t.noStats}</p>` +
  KINDS.map(k => `<h3>${t.kinds[k.k]}</h3><ul class="row">${VIEWS.map(v => tile(m, k, v)).join('')}</ul>`).join('') + '</section>';
document.getElementById('bench').insertAdjacentHTML('beforeend', MODELS.map(band).join(''));

const found = {}, stats = {};
const loadStats = async e => {
  try {
    const r = await fetch(`${base}${e.dataset.m}/stats.json`);
    if (!r.ok) return;
    const s = await r.json();
    stats[e.dataset.m] = s;
    e.textContent = t.stats(num(Math.round(s.seconds / SECONDS_PER_MINUTE)), num(s.totalTokens), num(s.input + s.cacheRead), num(s.output), num(s.runs), s.runs);
  } catch { /* no stats yet: keep the placeholder */ }
};

const fill = async a => {
  const p = a.dataset.p;
  let ok = false;
  try { ok = (await fetch(p, { method: 'HEAD' })).ok; } catch { /* offline or missing */ }
  found[p.slice(base.length)] = ok;
  if (!ok) { a.innerHTML = `<span class="miss">${t.missing}</span>`; a.removeAttribute('href'); return; }
  if (a.dataset.img === 'true') {
    const i = new Image(CANVAS, CANVAS);
    i.alt = a.dataset.label; i.loading = 'lazy'; i.decoding = 'async'; i.src = p;
    a.append(i);
  } else {
    const f = document.createElement('iframe');
    f.src = p; f.title = a.dataset.label; f.loading = 'lazy'; f.tabIndex = -1; f.style.pointerEvents = 'none';
    a.append(f);
    const fit = () => { f.style.transform = `scale(${a.clientWidth / CANVAS})`; };
    new ResizeObserver(fit).observe(a); fit();
  }
};
const ready = Promise.all([...[...document.querySelectorAll('.stats')].map(loadStats), ...[...document.querySelectorAll('.box')].map(fill)]);

const reply = o => ({ content: [{ type: 'text', text: JSON.stringify(o) }] });
const mc = navigator.modelContext || document.modelContext;
if (mc?.registerTool) {
  mc.registerTool({
    name: 'describe',
    description: "Says what this test bench shows: the models, the views, which drawings exist and each model's time and token use.",
    inputSchema: { type: 'object', properties: {} },
    async execute() { await ready; return reply({ language: locale, models: MODELS, views: VIEWS, kinds: KINDS.map(k => k.k), drawings: found, stats }); }
  });
  mc.registerTool({
    name: 'show_model',
    description: "Scrolls the page to one model's drawings.",
    inputSchema: { type: 'object', properties: { model: { type: 'string', enum: MODELS } }, required: ['model'] },
    async execute({ model }) { const s = document.getElementById(anchor(model)); s?.scrollIntoView(); return reply({ shown: !!s }); }
  });
}
}
