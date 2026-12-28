/**
 * <quad-graph> — zero-dependency RDF quad graph renderer (ESM, Canvas2D, ~670 LOC).
 *
 *   import './quad-graph.js'
 *   const element = document.createElement('quad-graph');
 *   document.body.appendChild(element);
 *   g.context = { ex: 'http://example.org/' }      // optional prefixes (CURIE labels)
 *   g.quads   = [...rdfjsQuads]                    // RDF/JS quads; re-assign any time, updates instantly
 *
 * Attributes: height, charge (repulsion, default 40), link-dist (default 45), labels="off"
 * Methods:    focus(iri) select(iri|null) fit() pin(iri,on) reheat() getNode(iri)
 * Props:      quads, context, positions ({iri:[x,y]} get/set — persist & restore layouts),
 *             persist (bool — save node positions + viewport to localStorage, opt-in)
 * Events:     node-click (detail = iri) · node-hold (iri, press-and-hold ~500 ms) · node-select (iri|null) · node-hover (iri|null) · settled
 * Input:      wheel/pinch zoom, drag background = pan, drag node = move, press-and-hold node = card,
 *             dblclick node = pin/unpin
 * Theming:    follows prefers-color-scheme (dark by default); light mode keeps the
 *             node/edge palette and flips only text, halo and chrome colours.
 *
 * Design: typed-array Barnes-Hut quadtree, time-sliced across frames (never blocks > ~8ms),
 * degree-aware link lengths/strengths, BFS/phyllotaxis warm start, batched canvas paths with
 * viewport culling, density-adaptive alpha, greedy collision-free label placement.
 * Limits: < ~1M nodes, < 4096 distinct predicates (dedupe key).
 */
import { RDF_TYPE } from "./constants.js";
const LABEL_RANK = new Map([
    'http://www.w3.org/2000/01/rdf-schema#label', 'http://www.w3.org/2004/02/skos/core#prefLabel',
    'http://schema.org/name', 'https://schema.org/name', 'http://xmlns.com/foaf/0.1/name',
    'http://purl.org/dc/terms/title', 'http://purl.org/dc/elements/1.1/title',
].map((p, i) => [p, i]));
const MAX_LIT = 6, TAU = 6.2832, GOLD = 2.39996, MIN_D2 = 25, MAX_V = 60;
const Base = typeof HTMLElement !== 'undefined' ? HTMLElement : class { };

// Colour contract shared with highlight.js
const lch = (iri, dim = 0) => {
    let h = 0x811c9dc5;
    for (let i = 0; i < iri.length; i++) h = Math.imul(h ^ iri.charCodeAt(i), 0x01000193);
    h >>>= 0;
    return `lch(${56 + ((h >>> 8) % 9) - dim}% ${48 + ((h >>> 16) % 17)} ${(65 + (h % 270)) % 360})`;
};
/* Shared layout store: one localStorage ring buffer of iri→[x,y] shared by every
   <quad-graph> instance, so nodes keep their positions across documents/updates.
   Re-inserting a key moves it to the back; oldest entries are evicted past POS_MAX. */
const POS_KEY = 'qg:positions', POS_MAX = 12000, VIEW_KEY = 'qg:views', VIEW_MAX = 64;
const makeStore = (key, max) => {
    let cache;
    return {
        load() {
            if (cache === undefined) {
                try { cache = JSON.parse(localStorage.getItem(key)) || {}; } catch { cache = {}; }
            }
            return cache;
        },
        flush() {
            try {
                if (cache === undefined) return;
                const ks = Object.keys(cache), n = ks.length - max;
                for (let i = 0; i < n; i++) delete cache[ks[i]];
                localStorage.setItem(key, JSON.stringify(cache));
            } catch { }
        }
    };
};
const posStorage = makeStore(POS_KEY, POS_MAX), viewStorage = makeStore(VIEW_KEY, VIEW_MAX);
const posStore = () => posStorage.load(), viewStore = () => viewStorage.load();
const posFlush = () => posStorage.flush(), viewFlush = () => viewStorage.flush();
/* 64-bit hash (cyrb53 finalizer) — keys stored positions so IRIs aren't recoverable
   from localStorage. ~2^64 preimage work; a rare collision only swaps two seed
   positions, which the force layout smooths out. */
const posHash = s => {
    let h1 = 0xdeadbeef, h2 = 0x41c6ce57;
    for (let i = 0; i < s.length; i++) {
        const ch = s.charCodeAt(i);
        h1 = Math.imul(h1 ^ ch, 2654435761);
        h2 = Math.imul(h2 ^ ch, 1597334677);
    }
    h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
    h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
    return (h2 >>> 0).toString(16).padStart(8, '0') + (h1 >>> 0).toString(16).padStart(8, '0');
};
/* Order-independent quad-set hash → per-document key for viewport persistence. */
const quadsKey = quads => {
    let sum = 0, xr = 0;
    for (const q of quads) {
        if (!q?.subject || !q?.predicate || !q?.object) continue;
        let h = 2166136261;
        for (const t of [q.subject, q.predicate, q.object, q.graph]) {
            const s = (t?.termType ?? '') + '\n' + (t?.value ?? '') + '\n' + (t?.datatype?.value ?? t?.language ?? '');
            h ^= 0x9e3779b9;
            for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
        }
        h = h >>> 0; sum = (sum + h) >>> 0; xr = (xr ^ h) >>> 0;
    }
    return sum.toString(36) + '.' + xr.toString(36);
};

const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
/** Counting sort of indices 0..keys.length-1 by key → [offsets(K+1), list] */
const group = (keys, K) => {
    const off = new Int32Array(K + 1), list = new Int32Array(keys.length);
    for (let i = 0; i < keys.length; i++) off[keys[i] + 1]++;
    for (let i = 0; i < K; i++) off[i + 1] += off[i];
    const cur = off.slice(0, K);
    for (let i = 0; i < keys.length; i++) list[cur[keys[i]]++] = i;
    return [off, list];
};

/* ───────────────────────────── Layout engine (pure, DOM-free, reusable in a Worker) ───────────────────────────── */
export class Layout {
    constructor() {
        this.n = 0; this.alpha = 0; this.target = 0; this.iter = 0; this.charge = 40; this.linkDist = 45; this.gravity = 0.03;
        this.x = this.y = new Float64Array(0); this.ls = this.lt = new Int32Array(0);
        this._ph = 0; this._cur = 0; this._cap = 0; this._stk = new Int32Array(256);
    }
    get active() { return this.n > 0 && (this.alpha >= 0.001 || this.target > 0); }
    load(x, y, ls, lt, deg, r, mass, pin) {
        const n = x.length;
        Object.assign(this, { n, x, y, ls, lt, deg, r, mass, pin, vx: new Float64Array(n), vy: new Float64Array(n), alpha: 1, _ph: 0 });
        this.decay = 1 - Math.pow(0.001, 1 / (n > 50000 ? 120 : n > 20000 ? 180 : 300));
        this.theta = n > 50000 ? 1.2 : n > 5000 ? 1.0 : 0.85;
        this.relink();
    }
    /** Hubs get longer links (room for their leaves) and weaker springs (d3-style 1/min(deg)).
       rdf:type edges use normal force for structure but are hidden visually. */
    relink() {
        const { ls, lt, deg, linkDist } = this, m = ls.length;
        this.len = new Float32Array(m); this.str = new Float32Array(m); this.bias = new Float32Array(m);
        for (let e = 0; e < m; e++) {
            const a = deg[ls[e]], b = deg[lt[e]];
            this.len[e] = linkDist * (0.7 + 0.4 * Math.log2(1 + Math.max(a, b)));
            this.str[e] = 1 / Math.min(a, b); this.bias[e] = a / (a + b);
        }
    }
    reheat(a = 0.6) { this.alpha = Math.max(this.alpha, a); }
    /** Run ticks until `ms` elapsed or `maxTicks` done. A tick may span several calls on huge graphs. */
    step(ms, maxTicks = 1) {
        const t0 = performance.now(); let ticks = 0;
        while (this.active) {
            if (this._ph === 0) { this._build(); this._cur = 0; this._ph = 1; }
            if (this._ph === 1) { if (!this._repel(t0 + ms)) return true; this._ph = 2; }
            this._integrate(); this._ph = 0;
            if (++ticks >= maxTicks || performance.now() - t0 > ms) break;
        }
        return this.active;
    }
    _alloc(cap) {
        const grow = (A, n) => { const B = new A.constructor(n); B.set(A); return B; };
        if (!this.nm) { Object.assign(this, { nm: new Float64Array(cap), nsx: new Float64Array(cap), nsy: new Float64Array(cap), nw: new Float64Array(cap), nb: new Int32Array(cap), ch: new Int32Array(cap * 4) }); }
        else { for (const k of ['nm', 'nsx', 'nsy', 'nw']) this[k] = grow(this[k], cap); this.nb = grow(this.nb, cap); this.ch = grow(this.ch, cap * 4); }
        this._cap = cap;
    }
    _new(w) { const c = this._cnt++; this.nm[c] = this.nsx[c] = this.nsy[c] = 0; this.nb[c] = -2; this.nw[c] = w; this.ch.fill(0, c * 4, c * 4 + 4); return c; }
    /** Rebuild Barnes-Hut quadtree. nb: -2 empty leaf, -1 internal, >=0 leaf body. */
    _build() {
        const { x, y, n } = this;
        let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
        for (let i = 0; i < n; i++) { const a = x[i], b = y[i]; if (a < x0) x0 = a; if (a > x1) x1 = a; if (b < y0) y0 = b; if (b > y1) y1 = b; }
        const w = Math.max(x1 - x0, y1 - y0, 1) * 1.001;
        this._cx = (x0 + x1) / 2; this._cy = (y0 + y1) / 2; this._hw = w / 2;
        if (this._cap < 2 * n + 80) this._alloc(2 * n + 80);
        this._cnt = 0; this._new(w);
        for (let i = 0; i < n; i++) { if (this._cnt + 70 > this._cap) this._alloc(this._cap * 2); this._insert(i); }
    }
    _insert(i) {
        const { x, y, mass, nm, nsx, nsy, nb, ch } = this, px = x[i], py = y[i], m = mass[i];
        let nd = 0, cx = this._cx, cy = this._cy, hw = this._hw, depth = 0;
        for (; ;) {
            nm[nd] += m; nsx[nd] += px * m; nsy[nd] += py * m;
            const b = nb[nd];
            if (b === -2) { nb[nd] = i; return; }
            if (b >= 0) {
                if (depth >= 28) return;                       // coincident points: aggregate into leaf
                nb[nd] = -1;
                const c = this._new(hw), q = (x[b] > cx ? 1 : 0) | (y[b] > cy ? 2 : 0);
                ch[nd * 4 + q] = c; nb[c] = b; nm[c] = mass[b]; nsx[c] = x[b] * mass[b]; nsy[c] = y[b] * mass[b];
            }
            const q = (px > cx ? 1 : 0) | (py > cy ? 2 : 0);
            hw *= 0.5; cx += q & 1 ? hw : -hw; cy += q & 2 ? hw : -hw;
            let c = ch[nd * 4 + q];
            if (!c) { c = this._new(hw * 2); ch[nd * 4 + q] = c; }
            nd = c; depth++;
        }
    }
    /** Many-body repulsion + node collision, chunked against a deadline. Returns true when all nodes done. */
    _repel(deadline) {
        const { x, y, vx, vy, r, n, nm, nsx, nsy, nw, nb, ch, _stk: stk } = this;
        const k = this.charge * this.alpha, th2 = this.theta * this.theta;
        for (let i = this._cur; i < n; i++) {
            if ((i & 63) === 63 && performance.now() > deadline) { this._cur = i; return false; }
            const xi = x[i], yi = y[i], ri = r[i];
            let fx = 0, fy = 0, sp = 0; stk[sp++] = 0;
            while (sp) {
                const nd = stk[--sp], m = nm[nd];
                if (m === 0) continue;
                const b = nb[nd]; let dx = nsx[nd] / m - xi, dy = nsy[nd] / m - yi, d2 = dx * dx + dy * dy;
                if (b >= 0) {
                    if (b === i) continue;
                    if (d2 < 1e-6) { dx = Math.random() - 0.5; dy = Math.random() - 0.5; d2 = dx * dx + dy * dy + 1e-6; }
                    const rr = ri + r[b] + 3;
                    let w = k * m / Math.max(d2, MIN_D2);
                    if (d2 < rr * rr) { const d = Math.sqrt(d2); w += (rr - d) / d * 0.35; }
                    fx -= dx * w; fy -= dy * w;
                } else if (nw[nd] * nw[nd] < th2 * d2) {
                    const w = k * m / Math.max(d2, MIN_D2); fx -= dx * w; fy -= dy * w;
                } else { const o = nd * 4; for (let q = 0; q < 4; q++) { const c = ch[o + q]; if (c) stk[sp++] = c; } }
            }
            vx[i] += fx; vy[i] += fy;
        }
        return true;
    }
    _integrate() {
        const { x, y, vx, vy, ls, lt, len, str, bias, n, alpha, pin } = this;
        for (let e = 0; e < ls.length; e++) {
            const s = ls[e], t = lt[e];
            let dx = x[t] + vx[t] - x[s] - vx[s], dy = y[t] + vy[t] - y[s] - vy[s];
            const d = Math.sqrt(dx * dx + dy * dy) || 1e-6, l = (d - len[e]) / d * alpha * str[e], b = bias[e];
            dx *= l; dy *= l;
            vx[t] -= dx * b; vy[t] -= dy * b; vx[s] += dx * (1 - b); vy[s] += dy * (1 - b);
        }
        const g = this.gravity * alpha;
        for (let i = 0; i < n; i++) {
            if (pin[i]) { vx[i] = vy[i] = 0; continue; }
            vx[i] = (vx[i] - x[i] * g) * 0.6; vy[i] = (vy[i] - y[i] * g) * 0.6;
            const v2 = vx[i] * vx[i] + vy[i] * vy[i];
            if (v2 > MAX_V * MAX_V) { const s = MAX_V / Math.sqrt(v2); vx[i] *= s; vy[i] *= s; }
            if (v2 !== v2) { vx[i] = vy[i] = 0; x[i] = y[i] = 0; }
            x[i] += vx[i]; y[i] += vy[i];
        }
        this.alpha += (this.target - this.alpha) * this.decay; this.iter++;
    }
}

/** Warm start: BFS outward from already-placed nodes; new components on a phyllotaxis spiral (biggest first). */
function seedLayout(n, ls, lt, off, adj, order, x, y, placed, L) {
    const q = new Int32Array(n), kids = new Int32Array(n); let h = 0, t = 0, comp = 0;
    for (let i = 0; i < n; i++) if (placed[i]) q[t++] = i;
    const bfs = () => {
        while (h < t) {
            const u = q[h++];
            for (let a = off[u]; a < off[u + 1]; a++) {
                const e = adj[a], v = ls[e] === u ? lt[e] : ls[e];
                if (placed[v]) continue;
                const k = kids[u]++, ang = k * GOLD + u, rad = L * (0.8 + 0.3 * Math.sqrt(k));
                x[v] = x[u] + Math.cos(ang) * rad; y[v] = y[u] + Math.sin(ang) * rad; placed[v] = 1; q[t++] = v;
            }
        }
    };
    bfs();
    for (let j = 0; j < n; j++) {
        const i = order[j]; if (placed[i]) continue;
        const a = comp * GOLD, r = L * 1.6 * Math.sqrt(++comp);
        x[i] = Math.cos(a) * r; y[i] = Math.sin(a) * r; placed[i] = 1; q[t++] = i; bfs();
    }
}

const CSS = `:host{--qg-bg:#1a1a1a;--qg-panel:#222;--qg-line:#444;--qg-fg:#eee;--qg-dim:#bbb;--qg-tip:#2a2a2a;--qg-shadow:#0003;color-scheme:dark;display:block;position:relative;height:480px;overflow:hidden;color:var(--qg-fg);touch-action:none;user-select:none;-webkit-user-select:none;background:var(--qg-bg)}
canvas{position:absolute;inset:0;width:100%;height:100%;display:block;cursor:grab;background:var(--qg-bg)}
.hud{position:absolute;left:8px;top:6px;font:11px/1.2 system-ui,sans-serif;opacity:.6;pointer-events:none;display:flex;gap:8px;align-items:center;color:var(--qg-dim)}
.bar{width:44px;height:3px;border-radius:2px;background:var(--qg-line);overflow:hidden}.bar i{display:block;height:100%;width:0;background:#1D9E75}
.tip{position:absolute;left:0;top:0;pointer-events:none;max-width:320px;padding:6px 9px;border-radius:7px;font:12px/1.4 system-ui,sans-serif;background:var(--qg-tip);color:var(--qg-fg);border:1px solid var(--qg-line);box-shadow:0 4px 16px var(--qg-shadow);display:none;z-index:2;overflow-wrap:anywhere}
.tip b{display:block}.tip small{display:block;opacity:.6}
.graphs{position:absolute;right:8px;top:6px;font:11px/1.2 system-ui,sans-serif;background:var(--qg-panel);border:1px solid var(--qg-line);border-radius:6px;padding:4px 8px;max-height:200px;overflow-y:auto;max-width:260px;opacity:.9;z-index:3}
.graphs.collapsed{max-width:auto}
.graphs.collapsed .graphs-list{display:none}
.graphs-header{display:flex;justify-content:space-between;align-items:center;margin-bottom:4px;font-weight:600;color:var(--qg-dim)}
.graphs-toggle{display:inline-flex;cursor:pointer;color:var(--qg-dim)}
.graphs-toggle svg{display:block;transition:transform .15s}
.graphs.collapsed .graphs-toggle svg{transform:rotate(-90deg)}
.graphs-item{display:flex;align-items:center;gap:6px;padding:2px 0;cursor:pointer}
.graphs-item:hover{color:var(--qg-fg)}
.graphs-name{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:140px;flex:1}
.graphs-hidden{opacity:0.4}
@media (prefers-color-scheme:light){:host{--qg-bg:#eee;--qg-panel:#f7f7f7;--qg-line:#d5d5d5;--qg-fg:#2b2f36;--qg-dim:#707880;--qg-tip:#fff;--qg-shadow:#0002;color-scheme:light}}`;

/* ───────────────────────────── Web component ───────────────────────────── */
export class QuadGraph extends Base {
    static observedAttributes = ['height', 'charge', 'link-dist', 'labels'];
    constructor() {
        super();
        const root = this.attachShadow({ mode: 'open' });
        root.innerHTML = `<style>${CSS}</style><canvas></canvas><div class="hud"><span></span><div class="bar"><i></i></div></div><div class="tip"></div><div class="graphs"><div class="graphs-header"><span>Graphs</span><span class="graphs-toggle"><svg width="10" height="10" viewBox="0 0 10 10" fill="none"><path d="M2 3.5 5 6.5 8 3.5" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/></svg></span></div><div class="graphs-list"></div></div>`;
        this._cv = root.querySelector('canvas'); this._g2 = this._cv.getContext('2d');
        this._stat = root.querySelector('.hud span'); this._bar = root.querySelector('.bar i'); this._tip = root.querySelector('.tip');
        this._graphsPanel = root.querySelector('.graphs'); this._graphsList = root.querySelector('.graphs-list'); this._graphsToggle = root.querySelector('.graphs-toggle');
        this._quads = []; this._pfx = []; this._L = new Layout(); this._ids = null; this._names = []; this._typ = new Int32Array(0);
        this._classes = [null]; this._lits = new Map(); this._lab = new Map(); this._lc = []; this._plc = [];
        this._v = { k: 1, x: 0, y: 0 }; this._w = 600; this._h = 480; this._dpr = 1; this._fg = '#888'; this._halo = 'rgba(255,255,255,.8)'; this._tt = -1e9;
        this._sel = -1; this._hov = -1; this._hl = []; this._he = []; this._hn = -1; this._ha = 0.9; this._hkey = null; this._hforce = false; this._fade = 0; this._fdim = 0;
        this._auto = true; this._fc = 0; this._ht = 0; this._st = '';
        this._occ = new Uint8Array(0); this._oc = 1; this._or = 1; this._ptrs = new Map(); this._gs = null;
        this._bend = new Float32Array(0); this._lp = new Int32Array(0); this._pc = []; this._fill = []; this._ring = [];
        this._graphs = []; this._edgeGraph = new Uint16Array(0); this._nodeGraphs = []; this._visibleGraphs = new Set(); this._nodeVisible = new Uint8Array(0);
        this._pOff = this._pList = this._cOff = this._cList = this._order = this._off = this._adj = new Int32Array(0);
        this._bind();
    }
    connectedCallback() {
        this._ro = new ResizeObserver(() => { this._roSeen = 1; this._resize(); }); this._ro.observe(this);
        this._mq = typeof matchMedia !== 'undefined' ? matchMedia('(prefers-color-scheme: dark)') : null;
        this._theme();
        this._onTheme = () => { this._tt = -1e9; this._dirty = true; this._wake(); }; this._mq?.addEventListener('change', this._onTheme);
        this._onHide = () => { if (this._persist) { this._saveLayout(); this._saveView(); } }; addEventListener('pagehide', this._onHide);
        this._resize(); if (this._quads.length && !this._ids) this._queue(); this._wake();
    }
    disconnectedCallback() { removeEventListener('pagehide', this._onHide); if (this._persist) { this._saveLayout(); this._saveView(); } cancelAnimationFrame(this._raf); this._raf = 0; this._ro?.disconnect(); this._mq?.removeEventListener('change', this._onTheme); }
    attributeChangedCallback(name, _, v) {
        const L = this._L;
        if (name === 'height') this.style.height = /^\d+$/.test(v) ? v + 'px' : v || '';
        else if (name === 'charge') { L.charge = Math.abs(parseFloat(v)) || 40; this.reheat(0.5); }
        else if (name === 'link-dist') { L.linkDist = parseFloat(v) || 45; if (L.n) L.relink(); this.reheat(0.6); }
        else { this._dirty = true; this._wake(); }
    }

    /* ── public API ── */
    get quads() { return this._quads; }
    set quads(q) { this._quads = q || []; this._vkey = undefined; this._queue(); }
    get context() { return this._ctxObj; }
    set context(c) {
        this._ctxObj = c || {};
        this._pfx = Object.entries(this._ctxObj).map(([p, v]) => [p, typeof v === 'string' ? v : v?.['@id']]).filter(([p, v]) => v && p[0] !== '@').sort((a, b) => b[1].length - a[1].length);
        this._queue();
    }
    get positions() { const o = {}, L = this._L; for (let i = 0; i < L.n; i++) o[this._names[i]] = [L.x[i], L.y[i]]; return o; }
    set positions(o) { this._seed = o; this._queue(); }
    reheat(a = 0.6) { this._L.reheat(a); this._wake(); }
    fit() { this._auto = false; this._anim = this._fitTarget(); this._wake(); }
    select(iri) { const i = iri == null ? -1 : this._ids?.get(iri); this._select(i === undefined ? -1 : i); }
    focus(iri, { zoom = 1.5 } = {}) {
        const i = this._ids?.get(iri); if (i === undefined) return false;
        this._select(i); const k = Math.max(this._v.k, zoom); this._auto = false;
        this._anim = { k, x: this._w / 2 - this._L.x[i] * k, y: this._h / 2 - this._L.y[i] * k }; this._wake(); return true;
    }
    pin(iri, on = true) { const i = this._ids?.get(iri); if (i === undefined) return; this._L.pin[i] = on ? 1 : 0; this._dirty = true; this._wake(); }
    getNode(iri) {
        const i = this._ids?.get(iri); if (i === undefined) return null; const L = this._L, c = this._typ[i];
        return {
            id: iri, label: this._label(i), x: L.x[i], y: L.y[i], degree: L.deg[i], pinned: !!(L.pin[i] & 1), type: c ? this._classes[c] : null,
            literals: (this._lits.get(i) || []).map(([predicate, value]) => ({ predicate, value }))
        };
    }

    /* ── ingestion: quads → typed arrays (positions of surviving nodes are preserved) ── */
    _queue() { if (this._pend) return; this._pend = true; queueMicrotask(() => { this._pend = false; this._ingest(); }); }
    _ingest() {
        const ids = new Map(), names = [], litN = [], typ = [], ls = [], lt = [], lp = [], lab = new Map(), lits = new Map();
        const classes = [null], classIdx = new Map(), preds = [], predIdx = new Map(), seen = new Set();
        const graphs = [], graphIdx = new Map(), edgeGraph = [], nodeGraphs = [];
        const idOf = t => t.termType === 'BlankNode' ? '_:' + t.value : t.value;
        const node = id => { let i = ids.get(id); if (i === undefined) { i = names.length; ids.set(id, i); names.push(id); litN.push(0); typ.push(0); nodeGraphs.push(new Set()); } return i; };
        const graphOf = g => g.termType === 'DefaultGraph' ? 'default' : g.value;
        for (const q of this._quads) {
            if (!q || !q.subject || !q.predicate || !q.object) continue;
            const g = graphOf(q.graph);
            let gi = graphIdx.get(g); if (gi === undefined) { gi = graphs.length; graphIdx.set(g, gi); graphs.push(g); }
            const o = q.object, p = q.predicate.value, sid = idOf(q.subject), si = node(sid);
            if (o.termType === 'Literal') {
                litN[si]++;
                const lr = LABEL_RANK.get(p);
                if (lr !== undefined) { const c = lab.get(sid); if (!c || lr < c[1]) lab.set(sid, [o.value, lr]); }
                let a = lits.get(si); if (!a) lits.set(si, a = []); if (a.length < MAX_LIT) a.push([p, o.value]);
                continue;
            }
            if (o.termType !== 'NamedNode' && o.termType !== 'BlankNode') continue;
            const ti = node(idOf(o)); if (si === ti) continue;
            let pi = predIdx.get(p); if (pi === undefined) { pi = preds.length; predIdx.set(p, pi); preds.push(p); }
            const key = (si * 1048576 + ti) * 4096 + (pi & 4095);
            if (seen.has(key)) continue; seen.add(key);
            ls.push(si); lt.push(ti); lp.push(pi); edgeGraph.push(gi);
            nodeGraphs[si].add(gi); nodeGraphs[ti].add(gi);
            if (p === RDF_TYPE && o.termType === 'NamedNode' && !typ[si]) {
                let c = classIdx.get(o.value); if (c === undefined) { c = classes.length; classIdx.set(o.value, c); classes.push(o.value); }
                typ[si] = c;
            }
        }
        for (let c = 1; c < classes.length; c++) { const i = ids.get(classes[c]); if (i !== undefined && !typ[i]) typ[i] = c; }  // class nodes share their class colour
        const n = names.length, m = ls.length, LS = Int32Array.from(ls), LT = Int32Array.from(lt), LP = Int32Array.from(lp);
        // Mark rdf:type edges (for weaker/longer springs + hidden rendering)
        const isType = new Uint8Array(m);
        for (let e = 0; e < m; e++) if (preds[LP[e]] === RDF_TYPE) isType[e] = 1;
        // Compute node visibility per graph
        this._visibleGraphs = new Set(graphs.map((_, i) => i));
        this._nodeVisible = new Uint8Array(n);
        for (let i = 0; i < n; i++) {
            this._nodeVisible[i] = 0;
            for (const g of nodeGraphs[i]) if (this._visibleGraphs.has(g)) { this._nodeVisible[i] = 1; break; }
        }
        // Show graph panel only when there is more than one graph
        if (graphs.length > 1) {
            this._graphsPanel.style.display = '';
            this._graphsPanel.classList.remove('collapsed');
            this._graphsList.innerHTML = '';
            const sortedIndices = graphs.map((_, i) => i).sort((a, b) => graphs[a].localeCompare(graphs[b]));
            sortedIndices.forEach(i => {
                const g = graphs[i];
                const div = document.createElement('div');
                div.className = 'graphs-item';
                div.dataset.idx = i;
                const dot = document.createElement('span');
                dot.textContent = '●';
                dot.style.color = this._visibleGraphs.has(i) ? '#1D9E75' : '#666';
                const name = document.createElement('span');
                name.className = 'graphs-name';
                name.textContent = g === 'default' ? 'default' : this._shortenGraphName(g);
                name.title = g;
                div.append(dot, name);
                div.onclick = () => this._toggleGraph(i);
                this._graphsList.appendChild(div);
            });
        } else {
            this._graphsPanel.style.display = 'none';
        }
        // CSR adjacency (edge ids) + degree
        const off = new Int32Array(n + 1); for (let e = 0; e < m; e++) { off[LS[e] + 1]++; off[LT[e] + 1]++; }
        for (let i = 0; i < n; i++) off[i + 1] += off[i];
        const cur = off.slice(0, n), adj = new Int32Array(2 * m), deg = new Int32Array(n);
        for (let e = 0; e < m; e++) { adj[cur[LS[e]]++] = e; adj[cur[LT[e]]++] = e; }
        const r = new Float64Array(n), mass = new Float64Array(n);
        for (let i = 0; i < n; i++) { deg[i] = off[i + 1] - off[i]; r[i] = Math.min(18, 3 + 1.6 * Math.sqrt(deg[i] + 0.5 * litN[i])); mass[i] = 1 + 0.5 * Math.sqrt(deg[i]); }
        // parallel edges between the same pair fan out as curves
        const pairs = new Map(), bend = new Float32Array(m), pk = e => Math.min(LS[e], LT[e]) * 1048576 + Math.max(LS[e], LT[e]);
        for (let e = 0; e < m; e++) pairs.set(pk(e), (pairs.get(pk(e)) || 0) + 1);
        const run = new Map();
        for (let e = 0; e < m; e++) {
            const k = pk(e), c = pairs.get(k); if (c < 2) continue;
            const j = run.get(k) || 0; run.set(k, j + 1);
            bend[e] = (j - (c - 1) / 2) * 16 * (LS[e] < LT[e] ? 1 : -1);
        }
        // preserve / seed positions
        const old = this._ids, oL = this._L, ox = oL.x, oy = oL.y, opin = oL.pin, seed = this._seed || (this._persist ? this._loadLayout() : null), seedH = !this._seed && this._persist; this._seed = null;
        const x = new Float64Array(n), y = new Float64Array(n), placed = new Uint8Array(n), pin = new Uint8Array(n);
        let seeded = 0;
        for (let i = 0; i < n; i++) {
            const s = seed?.[seedH ? posHash(names[i]) : names[i]], j = old?.get(names[i]);
            if (s) { x[i] = s[0]; y[i] = s[1]; placed[i] = 1; if (seedH) seeded++; }
            else if (j !== undefined) { x[i] = ox[j]; y[i] = oy[j]; placed[i] = 1; pin[i] = opin[j] & 1; }
        }
        const hadOld = old && old.size > 0 && placed.some(v => v);
        const order = Int32Array.from({ length: n }, (_, i) => i).sort((a, b) => deg[b] - deg[a]);
        seedLayout(n, LS, LT, off, adj, order, x, y, placed, oL.linkDist);
        // styling tables
        const [pOff, pList] = group(LP, preds.length), [cOff, cList] = group(typ, classes.length);
        const color = this._color || lch;               // optional override, see below
        this._pc = preds.map(p => p === RDF_TYPE ? 'hsl(220 8% 55%)' : color(p));
        this._fill = classes.map((c, i) => i ? color(c) : 'hsl(215 12% 62%)');
        this._ring = classes.map((c, i) => i ? color(c, 20) : 'hsl(215 12% 42%)');
        Object.assign(this, {
            _ids: ids, _names: names, _typ: Int32Array.from(typ), _classes: classes, _lits: lits, _lab: lab, _lc: [], _plc: [], _preds: preds,
            _bend: bend, _lp: LP, _isType: isType, _graphs: graphs, _edgeGraph: Uint16Array.from(edgeGraph), _nodeGraphs: nodeGraphs,
            _pOff: pOff, _pList: pList, _cOff: cOff, _cList: cList, _order: order, _off: off, _adj: adj
        });
        const L = this._L; L.charge = Math.abs(parseFloat(this.getAttribute('charge'))) || 40; L.linkDist = parseFloat(this.getAttribute('link-dist')) || 45;
        L.load(x, y, LS, LT, deg, r, mass, pin); if (hadOld) L.alpha = 0.5; else if (seeded) L.alpha = 0.25;
        this._sel = -1; this._hov = -1; this._hl = []; this._he = []; this._hn = -1; this._ha = 0.9; this._hkey = null; this._hforce = false; this._fade = 0; this._fdim = 0;
        this._tip.style.display = 'none';
        if (!hadOld) {
            if (this._persist) {
                if (this._roSeen) { this._auto = !this._loadView(); if (this._auto && n) Object.assign(this._v, this._fitTarget()); }
                else this._viewPending = true;   // wait for ResizeObserver so _w/_h are real before anchoring
            } else { this._auto = true; if (n) Object.assign(this._v, this._fitTarget()); }
        }
        this._theme(); this._dirty = true; this._wake();
    }

    /* ── labels ── */
    _curie(iri) {
        for (const [p, ns] of this._pfx) if (iri.length > ns.length && iri.startsWith(ns)) return p + ':' + iri.slice(ns.length);
        const m = iri.match(/[#/:]([^#/:]+)\/?$/); let s = m ? m[1] : iri;
        try { s = decodeURIComponent(s); } catch { }
        return s;
    }
    _shortenGraphName(iri) {
        const curie = this._curie(iri);
        if (curie !== iri && curie.length <= 30) return curie;
        if (iri.length <= 30) return iri;
        const mid = Math.floor((iri.length - 10) / 2);
        return iri.slice(0, 5) + '...' + iri.slice(-mid - 5);
    }
    _toggleGraph(idx) {
        if (this._visibleGraphs.has(idx)) this._visibleGraphs.delete(idx); else this._visibleGraphs.add(idx);
        const n = this._L.n, nv = this._nodeVisible;
        if (!n || !this._nodeGraphs.length) return;
        for (let i = 0; i < n; i++) {
            nv[i] = 0;
            for (const g of this._nodeGraphs[i]) if (this._visibleGraphs.has(g)) { nv[i] = 1; break; }
        }
        // Update panel UI
        this._graphsList.querySelectorAll('.graphs-item').forEach(div => {
            const i = parseInt(div.dataset.idx, 10);
            const dot = div.querySelector('span:first-child');
            dot.style.color = this._visibleGraphs.has(i) ? '#1D9E75' : '#666';
            div.classList.toggle('graphs-hidden', !this._visibleGraphs.has(i));
        });
        this._dirty = true; this._wake();
    }
    _label(i) { return this._lc[i] ??= this._lab.get(this._names[i])?.[0] ?? this._curie(this._names[i]); }
    _plabel(p) { return this._plc[p] ??= this._lab.get(this._preds[p])?.[0] ?? this._curie(this._preds[p]); }
    _theme() {
        this._tt = performance.now();
        const light = this._mq ? !this._mq.matches : false;
        this._fg = light ? '#2b2f36' : '#eee';                        // label/pin ink
        this._halo = light ? 'rgba(255,255,255,.85)' : 'rgba(0,0,0,.8)'; // label outline, bg-coloured
    }

    /* ── layout persistence: positions ↔ shared localStorage ring buffer (iri → [x,y]);
       viewport ↔ per-document key derived from the quad set ── */
    _viewKey() { return this._vkey ??= quadsKey(this._quads); }
    _loadLayout() { return this._persist ? posStore() : null; }
    _loadView() {
        try {
            const o = viewStore()[this._viewKey()], v = this._v, L = this._L;
            if (!o) return false;
            if (o.a != null) {                                    // anchor: node nearest center + its offset
                for (let i = 0; i < L.n; i++) if (posHash(this._names[i]) === o.a) {
                    v.k = clamp(o.k, 0.005, 60);
                    v.x = this._w / 2 + o.ox - L.x[i] * v.k;
                    v.y = this._h / 2 + o.oy - L.y[i] * v.k;
                    return true;
                }
            }
            if (o.x == null) return false;                        // fallback: absolute transform
            Object.assign(v, { k: clamp(o.k, 0.005, 60), x: o.x, y: o.y });
            return true;
        } catch { return false; }
    }
    _saveView() {
        const L = this._L, v = this._v, k = this._viewKey(), o = viewStore();
        // anchor on the node nearest the viewport center; keep absolute transform as fallback
        let bi = -1, bd = Infinity, cx = (this._w / 2 - v.x) / v.k, cy = (this._h / 2 - v.y) / v.k;
        for (let i = 0; i < L.n; i++) { const dx = L.x[i] - cx, dy = L.y[i] - cy, d = dx * dx + dy * dy; if (d < bd) { bd = d; bi = i; } }
        delete o[k];
        o[k] = { k: v.k, x: v.x, y: v.y, ...(bi >= 0 ? { a: posHash(this._names[bi]), ox: L.x[bi] * v.k + v.x - this._w / 2, oy: L.y[bi] * v.k + v.y - this._h / 2 } : null) };
        viewFlush();
    }
    _saveLayout() {
        const L = this._L; if (!L.n) return;
        const o = posStore();
        for (let i = 0; i < L.n; i++) {
            const id = this._names[i];
            if (id.startsWith('_:')) continue;   // blank node ids aren't stable across parses
            const h = posHash(id);
            delete o[h]; o[h] = [L.x[i] | 0, L.y[i] | 0];
        }
        posFlush();
    }
    get persist() { return this._persist; }
    set persist(v) { this._persist = !!v; }

    /* ── view ── */
    _resize() {
        const w = this.clientWidth || 600, h = this.clientHeight || 480, d = Math.min(globalThis.devicePixelRatio || 1, this._L.n > 50000 ? 1.5 : 2);
        Object.assign(this, { _w: w, _h: h, _dpr: d, _oc: Math.ceil(w / 12) + 1, _or: Math.ceil(h / 12) + 1 });
        this._cv.width = Math.round(w * d); this._cv.height = Math.round(h * d); this._occ = new Uint8Array(this._oc * this._or);
        if (this._viewPending && this._L.n) {
            this._viewPending = false;
            this._auto = !this._loadView();
            if (this._auto) Object.assign(this._v, this._fitTarget());
        }
        if (this._auto && this._L.n) Object.assign(this._v, this._fitTarget());
        this._dirty = true; this._wake();
    }
    /** Robust bounds (mean ± 3σ so flung-out strays don't wreck the zoom) → view transform. */
    _fitTarget() {
        const { x, y, n } = this._L, W = this._w, H = this._h; if (!n) return { k: 1, x: W / 2, y: H / 2 };
        let mx = 0, my = 0; for (let i = 0; i < n; i++) { mx += x[i]; my += y[i]; }
        mx /= n; my /= n; let vx = 0, vy = 0;
        for (let i = 0; i < n; i++) { vx += (x[i] - mx) ** 2; vy += (y[i] - my) ** 2; }
        const lx = 3 * Math.sqrt(vx / n) + 20, ly = 3 * Math.sqrt(vy / n) + 20;
        let a = Infinity, b = Infinity, c = -Infinity, d = -Infinity;
        for (let i = 0; i < n; i++) if (Math.abs(x[i] - mx) <= lx && Math.abs(y[i] - my) <= ly) { if (x[i] < a) a = x[i]; if (x[i] > c) c = x[i]; if (y[i] < b) b = y[i]; if (y[i] > d) d = y[i]; }
        const pad = 50, k = clamp(Math.min((W - 2 * pad) / (c - a || 1), (H - 2 * pad) / (d - b || 1)), 0.005, 1.5);
        return { k, x: W / 2 - k * (a + c) / 2, y: H / 2 - k * (b + d) / 2 };
    }
    _zoomAt(px, py, f) { const v = this._v, nk = clamp(v.k * f, 0.005, 60); f = nk / v.k; v.x = px - (px - v.x) * f; v.y = py - (py - v.y) * f; v.k = nk; this._dirty = true; this._wake(); }

    /* ── frame loop: sim (time-sliced) → view easing → draw only when something changed ── */
    _wake() { if (!this._raf) this._raf = requestAnimationFrame(() => { this._raf = 0; this._frame(); }); }
    _frame() {
        const L = this._L, was = L.active; let more = false;
        if (was) { const it = L.iter; L.step(L.n > 20000 ? 8 : 5, L.n > 3000 ? 1 : 2); if (L.iter !== it) this._dirty = true; more = L.active; }
        if (this._auto && L.n && (more ? ++this._fc % 6 === 0 : was)) this._anim = this._fitTarget();
        if (was && !more) { this._auto = false; this.dispatchEvent(new CustomEvent('settled')); if (this._persist) this._saveLayout(); }
        if (this._anim) {
            const a = this._anim, v = this._v;
            v.k += (a.k - v.k) * 0.2; v.x += (a.x - v.x) * 0.2; v.y += (a.y - v.y) * 0.2; this._dirty = true;
            if (Math.abs(a.k - v.k) < a.k * 1e-3 && Math.abs(a.x - v.x) < 0.5 && Math.abs(a.y - v.y) < 0.5) { Object.assign(v, a); this._anim = null; }
        }
        if (this._syncHighlight()) this._dirty = true;
        const ft = this._sel >= 0 || this._hov >= 0 ? 1 : 0, dt = this._sel >= 0 ? 1 : this._hov >= 0 ? 2 / 3 : 0;
        const ease = (c, t) => Math.abs(t - c) < 0.004 ? t : c + (t - c) * 0.16;
        const nf = ease(this._fade, ft), nd = ease(this._fdim, dt);
        if (nf !== this._fade || nd !== this._fdim) { this._fade = nf; this._fdim = nd; this._dirty = true; }
        if (this._dirty) { this._dirty = false; this._draw(); }
        const now = performance.now();
        if (now - this._ht > 150 || !more) {
            this._ht = now;
            const gcount = this._graphs.length;
            const s = `${L.n.toLocaleString()} nodes · ${L.ls.length.toLocaleString()} links${gcount > 1 ? ` · ${gcount} graphs` : ''}`;
            if (s !== this._st) this._stat.textContent = this._st = s;
            this._bar.style.width = (more ? Math.min(1, L.alpha) * 100 : 0) + '%';
            if (this._persist && now - (this._vt || 0) > 400) { this._vt = now; this._saveView(); }
        }
        if (more || this._anim || this._fade !== ft || this._fdim !== dt) this._wake();
    }

    /* ── rendering ── */
    _draw() {
        const L = this._L, c = this._cv, g = this._g2, d = this._dpr, v = this._v, W = this._w, H = this._h;
        g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, c.width, c.height);
        if (!L.n) return;
        if (performance.now() - this._tt > 1000) this._theme();
        const { x, y, r, ls, lt } = L, k = v.k, inv = 1 / k, E = ls.length, sel = this._sel, hov = this._hov, bend = this._bend, isType = this._isType;
        const x0 = -v.x * inv, y0 = -v.y * inv, x1 = (W - v.x) * inv, y1 = (H - v.y) * inv;
        g.setTransform(d * k, 0, 0, d * k, d * v.x, d * v.y); g.lineCap = 'round';
        const addEdge = (e, ap) => {
            if (!this._nodeVisible[ls[e]] || !this._nodeVisible[lt[e]]) return;
            if (!this._visibleGraphs.has(this._edgeGraph[e])) return;
            const s = ls[e], t = lt[e], sx = x[s], sy = y[s], tx = x[t], ty = y[t];
            if ((sx < x0 && tx < x0) || (sx > x1 && tx > x1) || (sy < y0 && ty < y0) || (sy > y1 && ty > y1)) return;
            const dx = tx - sx, dy = ty - sy, len = Math.sqrt(dx * dx + dy * dy) || 1e-6, ux = dx / len, uy = dy / len;
            const ax = sx + ux * r[s], ay = sy + uy * r[s], bx = tx - ux * (r[t] + 1), by = ty - uy * (r[t] + 1), b = bend[e];
            g.moveTo(ax, ay);
            if (b) g.quadraticCurveTo((ax + bx) / 2 - uy * b * 2, (ay + by) / 2 + ux * b * 2, bx, by); else g.lineTo(bx, by);
            if (ap && len * k > 18) {
                const z = 6 * inv, ex = bx - ux * z, ey = by - uy * z;
                ap.moveTo(bx, by); ap.lineTo(ex - uy * z * 0.45, ey + ux * z * 0.45); ap.lineTo(ex + uy * z * 0.45, ey - ux * z * 0.45); ap.closePath();
            }
        };
        // links, batched per predicate; alpha adapts to density
        const arrows = k > 0.45 && E < 40000, base = (E > 100000 ? 0.2 : E > 20000 ? 0.3 : E > 3000 ? 0.45 : 0.65) * (1 - 0.75 * this._fdim);
        g.lineWidth = (E > 50000 ? 0.7 : 1) * inv;
        for (let p = 0; p < this._pc.length; p++) {
            const ap = arrows ? new Path2D() : null; g.beginPath();
            for (let a = this._pOff[p]; a < this._pOff[p + 1]; a++) addEdge(this._pList[a], ap);
            // rdf:type edges: gray and faint
            const isTypePred = this._preds[p] === RDF_TYPE;
            g.globalAlpha = isTypePred ? base * 0.33 : base;
            g.strokeStyle = isTypePred ? '#666' : this._pc[p];
            g.stroke();
            if (ap) { g.globalAlpha = Math.min(1, (isTypePred ? base * 0.25 : base) * 1.5); g.fillStyle = isTypePred ? '#666' : this._pc[p]; g.fill(ap); }
        }
        // nodes, batched per class; sub-pixel nodes become rects
        const ring = k > 0.65 && (L.n < 30000 || k > 2); g.lineWidth = 1.4 * inv; g.globalAlpha = 1 - 0.72 * this._fdim;
        for (let cl = 0; cl < this._fill.length; cl++) {
            g.beginPath();
            for (let a = this._cOff[cl]; a < this._cOff[cl + 1]; a++) {
                const i = this._cList[a];
                if (!this._nodeVisible[i]) continue;
                const px = x[i], py = y[i], ri = r[i];
                if (px + ri < x0 || px - ri > x1 || py + ri < y0 || py - ri > y1) continue;
                if (ri * k < 1) { const h = 0.9 * inv; g.rect(px - h, py - h, 2 * h, 2 * h); } else { g.moveTo(px + ri, py); g.arc(px, py, ri, 0, TAU); }
            }
            g.fillStyle = this._fill[cl]; g.fill();
            if (ring) { g.strokeStyle = this._ring[cl]; g.stroke(); }
        }
        // selection / hover / pinned overlays
        g.globalAlpha = 1;
        const dot = (i, strong) => {
            const cl = this._typ[i]; g.beginPath(); g.arc(x[i], y[i], r[i], 0, TAU);
            g.fillStyle = this._fill[cl]; g.fill(); g.lineWidth = (strong ? 2.5 : 1.4) * inv; g.strokeStyle = strong ? this._fg : this._ring[cl]; g.stroke();
        };
        const fa = this._fade;
        if (fa > 0.01 && this._hn >= 0) {
            g.lineWidth = 1.6 * inv; g.globalAlpha = this._ha * fa;
            for (const e of this._he) { const ap = new Path2D(), col = this._pc[this._lp[e]]; g.beginPath(); addEdge(e, ap); g.strokeStyle = g.fillStyle = col; g.stroke(); g.fill(ap); }
            g.globalAlpha = fa;
            for (const i of this._hl) dot(i, false); dot(this._hn, true);
        }
        g.globalAlpha = 1;
        if (sel >= 0 && hov >= 0 && hov !== sel) dot(hov, true);
        g.lineWidth = 1.2 * inv; g.strokeStyle = this._fg; g.setLineDash([3 * inv, 3 * inv]);
        for (let i = 0; i < L.n; i++) if (L.pin[i] & 1) { g.beginPath(); g.arc(x[i], y[i], r[i] + 3 * inv, 0, TAU); g.stroke(); }
        g.setLineDash([]);
        if (this.getAttribute('labels') !== 'off') this._drawLabels(g, d);
        g.globalAlpha = 1;
    }
    _drawLabels(g, d) {
        const L = this._L, { x, y, r, ls, lt } = L, v = this._v, k = v.k, W = this._w, H = this._h, hov = this._hov, oc = this._occ, cols = this._oc, C = 12;
        g.setTransform(d, 0, 0, d, 0, 0); oc.fill(0);
        g.font = '11px system-ui,sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = 1.5;
        const reserve = (cx, cy, w, h, force) => {
            const a = Math.max(0, (cx - w / 2) / C | 0), b = Math.max(0, (cy - h / 2) / C | 0), a2 = Math.min(cols - 1, (cx + w / 2) / C | 0), b2 = Math.min(this._or - 1, (cy + h / 2) / C | 0);
            if (!force) for (let j = b; j <= b2; j++) for (let i = a; i <= a2; i++) if (oc[j * cols + i]) return false;
            for (let j = b; j <= b2; j++) for (let i = a; i <= a2; i++) oc[j * cols + i] = 1;
            return true;
        };
        const put = (i, force) => {                          // -1 offscreen, 0 rejected, 1 drawn
            if (!this._nodeVisible[i]) return -1;
            const sx = x[i] * k + v.x, sy = y[i] * k + v.y, rs = r[i] * k;
            if (sx < -60 || sx > W + 60 || sy < -10 || sy > H + 30) return -1;
            if (!force && rs < 2) return 0;
            const t = this._label(i), w = t.length * 6.1 + 6, ty = sy - rs - 8;
            if (!reserve(sx, ty, w, 14, force)) return 0;
            g.globalAlpha = force ? this._fade : 1 - 0.65 * this._fdim;
            g.strokeStyle = this._halo; g.strokeText(t, sx, ty); g.fillStyle = this._fg; g.fillText(t, sx, ty); return 1;
        };
        if (this._fade > 0.02 && this._hn >= 0) {
            put(this._hn, true);
            if (this._hforce) for (const i of this._hl) put(i, true); else for (const i of this._hl) put(i, false);
        }
        if (hov >= 0) put(hov, true);
        for (let a = 0, seen = 0, drawn = 0; a < L.n && drawn < 700 && seen < 6000; a++) { const s = put(this._order[a], false); if (s >= 0) seen++; if (s > 0) drawn++; }
        if (k < 0.5 || !ls.length) return;
        g.font = '11px system-ui,sans-serif'; g.globalAlpha = 0.9; g.lineWidth = 1.2;
        for (let e = 0, cnt = 0; e < ls.length && cnt < 150; e++) {
            if (this._isType[e]) continue; // skip rdf:type edge labels
            if (!this._visibleGraphs.has(this._edgeGraph[e])) continue; // skip hidden graph edge labels
            const s = ls[e], t = lt[e], dx = (x[t] - x[s]) * k, dy = (y[t] - y[s]) * k, len = Math.sqrt(dx * dx + dy * dy);
            if (len < 80) continue;
            const b = this._bend[e] * k, mx = (x[s] + x[t]) / 2 * k + v.x - dy / len * b, my = (y[s] + y[t]) / 2 * k + v.y + dx / len * b;
            if (mx < 0 || mx > W || my < 0 || my > H) continue;
            const txt = this._plabel(this._lp[e]), tw = txt.length * 6.3;
            if (len < tw + 34) continue;
            const ca = Math.abs(dx / len), sa = Math.abs(dy / len);
            if (!reserve(mx, my, tw * ca + 12 * sa, tw * sa + 12 * ca)) continue;
            let ang = Math.atan2(dy, dx); if (ang > Math.PI / 2 || ang < -Math.PI / 2) ang += Math.PI;
            g.save(); g.translate(mx, my); g.rotate(ang); g.strokeStyle = this._halo; g.strokeText(txt, 0, -6); g.fillStyle = this._pc[this._lp[e]]; g.fillText(txt, 0, -6); g.restore(); cnt++;
        }
    }

    /* ── interaction ── */
    _pick(sx, sy) {
        const L = this._L, { x, y, r } = L, k = this._v.k, wx = (sx - this._v.x) / k, wy = (sy - this._v.y) / k, minR = 5 / k;
        let best = -1, bd = 1;
        for (let i = 0; i < L.n; i++) {
            const rr = r[i] > minR ? r[i] : minR, dx = x[i] - wx; if (dx > rr || dx < -rr) continue;
            const dy = y[i] - wy; if (dy > rr || dy < -rr) continue;
            const q = (dx * dx + dy * dy) / (rr * rr); if (q <= bd) { bd = q; best = i; }
        }
        return best;
    }
    _neighbors(i) {
        const L = this._L, off = this._off, adj = this._adj, nl = [], el = [];
        if (i >= 0) { const s = new Set(); for (let a = off[i]; a < off[i + 1]; a++) { const e = adj[a]; el.push(e); s.add(L.ls[e] === i ? L.lt[e] : L.ls[e]); } for (const j of s) nl.push(j); }
        return [nl, el];
    }
    /** Refresh the displayed highlight set only when its source changes; the stale
       set is kept while _fade eases out so the highlight can fade away smoothly. */
    _syncHighlight() {
        const sel = this._sel, hov = this._hov;
        const key = sel >= 0 ? sel : hov >= 0 ? ~hov : null;
        if (key === null || key === this._hkey) return false;
        this._hkey = key;
        const i = sel >= 0 ? sel : hov;
        [this._hl, this._he] = this._neighbors(i);
        this._hn = i; this._ha = sel >= 0 ? 0.9 : 0.45; this._hforce = sel >= 0;
        return true;
    }
    _select(i) {
        if (i === this._sel) return;
        this._sel = i;
        this.dispatchEvent(new CustomEvent('node-select', { detail: i >= 0 ? this._names[i] : null, bubbles: true }));
        this._dirty = true; this._wake();
    }
    _showTip(i, ex, ey) {
        const t = this._tip; if (i < 0) { t.style.display = 'none'; return; }
        if (t._i !== i) {
            t._i = i; t.replaceChildren();
            const add = (tag, txt) => { const e = document.createElement(tag); e.textContent = txt; t.append(e); };
            add('b', this._label(i));
            const c = this._typ[i];
            if (c && this._classes[c] !== this._names[i]) add('small', 'a ' + this._curie(this._classes[c]));
            add('small', this._names[i]);
            for (const [p, val] of this._lits.get(i) || []) {
                const short = val.length > 200 ? val.slice(0, 200) + '…' : val;
                add('div', this._curie(p) + ': ' + short);
            }
            add('small', this._L.deg[i] + ' links');
        }
        t.style.display = 'block';
        const tw = t.offsetWidth, th = t.offsetHeight;
        t.style.transform = `translate(${ex + 14 + tw > this._w ? Math.max(0, ex - 14 - tw) : ex + 14}px,${Math.max(0, Math.min(ey + 14, this._h - th - 4))}px)`;
    }
    _xy(e) { const b = this._cv.getBoundingClientRect(); return { x: e.clientX - b.left, y: e.clientY - b.top }; }
    _release() { clearTimeout(this._holdT); this._holdT = 0; const g = this._gs; if (g && g.i >= 0) { this._L.pin[g.i] &= 1; this._L.target = 0; } this._gs = null; }
    _bind() {
        const cv = this._cv, P = this._ptrs;
        cv.addEventListener('pointerdown', e => {
            cv.setPointerCapture(e.pointerId); const p = this._xy(e); P.set(e.pointerId, { x: p.x, y: p.y }); this._auto = false; this._anim = null;
            if (P.size > 1) { this._release(); return; }
            const i = this._pick(p.x, p.y); const gs = this._gs = { i, sx: p.x, sy: p.y, moved: false };
            if (i >= 0) {
                this._L.pin[i] |= 2; this._L.target = 0.3; this._L.reheat(0.3); cv.style.cursor = 'grabbing'; this._showTip(-1); this._wake();
                // Press-and-hold (~500 ms, no drag) opens the node card;
                // a short press just selects the node (handled on pointerup).
                this._holdT = setTimeout(() => {
                    this._holdT = 0;
                    if (this._gs === gs && !gs.moved) this.dispatchEvent(new CustomEvent('node-hold', { detail: this._names[i], bubbles: true }));
                }, 500);
            } else cv.style.cursor = 'grabbing';
        });
        cv.addEventListener('pointermove', e => {
            const p = this._xy(e), rec = P.get(e.pointerId), L = this._L, v = this._v;
            if (!rec) {                                             // hover (rAF-throttled O(n) pick)
                this._mp = p;
                if (!this._hp) this._hp = requestAnimationFrame(() => {
                    this._hp = 0; const q = this._mp, i = this._pick(q.x, q.y);
                    if (i !== this._hov) { this._hov = i; cv.style.cursor = i >= 0 ? 'pointer' : 'grab'; this._dirty = true; this._wake(); this.dispatchEvent(new CustomEvent('node-hover', { detail: i >= 0 ? this._names[i] : null })); }
                    this._showTip(i, q.x, q.y);
                });
                return;
            }
            if (P.size === 2) {
                rec.x = p.x; rec.y = p.y; const [a, b] = [...P.values()], dd = Math.hypot(a.x - b.x, a.y - b.y), cx = (a.x + b.x) / 2, cy = (a.y + b.y) / 2, pr = this._pinch;
                if (pr && pr.d) { this._zoomAt(cx, cy, dd / pr.d); v.x += cx - pr.cx; v.y += cy - pr.cy; }
                this._pinch = { d: dd, cx, cy }; this._dirty = true; this._wake(); return;
            }
            const gs = this._gs; if (!gs) return;
            if (Math.hypot(p.x - gs.sx, p.y - gs.sy) > 3) gs.moved = true;
            if (gs.i >= 0) { L.x[gs.i] = (p.x - v.x) / v.k; L.y[gs.i] = (p.y - v.y) / v.k; L.vx[gs.i] = L.vy[gs.i] = 0; }
            else if (gs.moved) { v.x += p.x - rec.x; v.y += p.y - rec.y; }
            rec.x = p.x; rec.y = p.y; this._dirty = true; this._wake();
        });
        const up = e => {
            if (!P.delete(e.pointerId)) return; this._pinch = null; const gs = this._gs;
            if (P.size === 0 && gs) {
                if (gs.i >= 0 && !gs.moved) { this._select(gs.i); this.dispatchEvent(new CustomEvent('node-click', { detail: this._names[gs.i], bubbles: true })); }
                else if (gs.i < 0 && !gs.moved) this._select(-1);
                this._release(); cv.style.cursor = this._hov >= 0 ? 'pointer' : 'grab'; this._wake();
            }
        };
        cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
        cv.addEventListener('pointerleave', () => { if (this._hov >= 0 && !P.size) { this._hov = -1; this._dirty = true; this._wake(); } this._showTip(-1); });
        this._graphsToggle.addEventListener('click', () => {
            this._graphsPanel.classList.toggle('collapsed');
        });
        cv.addEventListener('dblclick', e => {
            const p = this._xy(e), i = this._pick(p.x, p.y);
            if (i >= 0) { this._L.pin[i] ^= 1; this._L.reheat(0.2); this._dirty = true; this._wake(); } else this.fit();
        });
        cv.addEventListener('wheel', e => {
            e.preventDefault(); this._auto = false; this._anim = null; const p = this._xy(e);
            this._zoomAt(p.x, p.y, Math.exp(-e.deltaY * (e.ctrlKey ? 0.01 : 0.0015) * (e.deltaMode === 1 ? 16 : 1)));
        }, { passive: false });
    }
}

const IS_BROWSER = typeof HTMLElement !== 'undefined' && typeof customElements !== 'undefined' && typeof document !== 'undefined';
if (IS_BROWSER && !customElements.get('quad-graph')) customElements.define('quad-graph', QuadGraph);
// Environment-agnostic: outside a DOM the renderer is dormant — the class is
// still defined (methods are DOM-bound) but consumers get undefined so
// feature-detection (`if (QuadGraph)`) is the contract.
export default IS_BROWSER ? QuadGraph : undefined;
