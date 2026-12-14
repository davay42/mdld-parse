/**
 * MD-LD semantic highlighting.
 *
 *   semanticSpans(text)         pure: text -> [{ start, end, kind, iri?, retract? }]
 *   highlight(element, options) SVG overlay over any element holding MD-LD source
 *   <mdld-editor>               plaintext editor using that overlay
 *
 * The element's text is never changed or recolored. Positions and roles come
 * from the parser's own tokenizers, so there is no second grammar to drift.
 */
import { scanTokens } from './parse.js';
import { scanInlineCarriers } from './tokenizers.js';
import { expandIRI } from './utils.js';
import { parseSemCached } from './shared.js';
import { DEFAULT_CONTEXT } from './constants.js';

/* ─── configuration ─────────────────────────────────────────────────────────
 * Every kind of span takes the same style shape; `null` draws nothing.
 *   line:  'single' | 'double' | 'dashed' | 'dotted' | 'wavy' | 'strike'
 *   fill:  any CSS color
 *   color: line color; omitted = hashed from the IRI
 * A string is shorthand for { line }. `retract` is drawn on top of the term's
 * own style, so `-?p` keeps the look of `?p` and gains a red strike.
 */
export const STYLES = {
    carrier: { fill: 'var(--mdld-carrier,rgba(220,90,40,.13))' },  // any annotated text
    value: null,                                                    // text that is a literal
    annotation: { fill: 'var(--mdld-annotation,rgba(128,128,128,.11))' },
    subject: { line: 'double' },                                    // =s
    object: { line: 'single' },                                     // +o
    predicate: { line: 'dashed' },                                  // ?p
    reverse: { line: 'dotted' },                                    // !p
    class: { line: 'wavy' },                                        // .C
    literal: { line: 'dotted' },                                                   // bare p (label, prov:…)
    datatype: { line: 'dotted' },                                           // ^^t
    language: { line: 'dotted' },                                                  // @l
    retract: { line: 'strike', color: 'var(--mdld-retract,#dc2626)' }
};

export function getIRIColor(iri = '') {
    let h = 0x811c9dc5;
    for (let i = 0; i < iri.length; i++) h = Math.imul(h ^ iri.charCodeAt(i), 0x01000193);
    h >>>= 0;

    const hue = ((65 + (h % 270)) % 360).toFixed(1);
    const l = (56 + ((h >>> 8) % 9)).toFixed(1);
    const c = (48 + ((h >>> 16) % 17)).toFixed(1);
    const lch = `lch(${l}% ${c} ${hue})`;

    return `var(--mdld-iri-${h % 16},${lch})`;
}

/* ─── spans: pure ───────────────────────────────────────────────────────── */

export function semanticSpans(text = '', { context } = {}) {
    const ctx = { ...DEFAULT_CONTEXT, ...context };
    const spans = [];
    let subject = '';

    const push = (start, end, kind, iri, retract) => { if (end > start) spans.push({ start, end, kind, iri, retract }); };
    const fragment = (name) => subject.split('#')[0] + '#' + name;
    const resolve = (term) => term.startsWith('#') ? fragment(term.slice(1)) : expandIRI(term, ctx);

    // The `{...}` around offset `inside`; tokenizers report attrs with or without braces.
    function braces(found, inside) {
        const open = text[inside] === '{' ? inside : text.lastIndexOf('{', inside);
        const close = text.indexOf('}', inside + found.length - 1);
        return open >= 0 && close >= 0 ? [open, close + 1] : null;
    }

    // One annotation `{...}` at [at, to), with the range of the text it annotates.
    function annotation([at, to], value) {
        const attrs = text.slice(at, to);
        const sem = parseSemCached(attrs);
        const words = [...attrs.slice(1, -1).matchAll(/\S+/g)];    // one per sem.entries item
        let literal = false;
        push(at, at + attrs.length, 'annotation');
        sem.entries.forEach((entry, i) => {
            const word = words[i];
            if (!word) return;
            const start = at + 1 + word.index;
            const end = start + word[0].length;
            const minus = word[0].length > 1 && word[0][0] === '-';
            const term = word[0].slice(minus ? 1 : 0);
            // The parser gives only predicates and classes a polarity.
            const retract = minus && (entry.kind === 'property' || entry.kind === 'type');
            let kind = null, iri;
            if (entry.kind === 'subject' || entry.kind === 'fragment') {
                kind = 'subject';
                iri = entry.kind === 'fragment' ? fragment(entry.fragment) : expandIRI(entry.iri, ctx);
                if (!retract) subject = iri;
            } else if (entry.kind === 'subjectReset') {
                kind = 'subject';
                subject = '';
            } else if (entry.kind === 'object' || entry.kind === 'softFragment') {
                kind = 'object';
                iri = resolve(term.slice(1));
            } else if (entry.kind === 'type') {
                kind = 'class';
                iri = expandIRI(entry.iri, ctx);
            } else if (entry.kind === 'property') {
                kind = entry.form === '!' ? 'reverse' : entry.form === '?' ? 'predicate' : 'literal';
                iri = expandIRI(entry.iri, ctx);
                literal ||= !entry.form && !retract;
            } else {
                kind = entry.kind;                             // datatype | language
                iri = entry.datatype && expandIRI(entry.datatype, ctx);
            }
            push(start, end, kind, iri, retract);
        });
        if (value) {
            push(value[0], value[1], 'carrier');
            if (literal) push(value[0], value[1], 'value');
        }
    }

    for (const token of scanTokens(text).tokens) {
        if (token.type === 'prefix') {
            const colon = token.iri.indexOf(':');
            const base = colon > 0 && ctx[token.iri.slice(0, colon)];
            ctx[token.prefix] = base ? base + token.iri.slice(colon + 1) : token.iri;
            continue;
        }
        const [from, to] = token.range;
        // Offsets are found in the source itself, in order, so they are exact
        // even where token text is joined or trimmed (quotes, lists).
        let cursor = from;
        const locate = (needle, after = cursor) => {
            const at = needle ? text.indexOf(needle, after) : -1;
            return at >= 0 && at + needle.length <= to + 1 ? at : -1;
        };
        // Trailing or block-level annotation; its value is the line's content.
        const block = (found, content) => {
            const inside = text.lastIndexOf(found, to);
            const range = inside >= from && braces(found, inside);
            if (!range) return;
            const start = content ? text.indexOf(content.split('\n')[0], from) : -1;
            const value = start >= 0 && start < range[0] ? [start, start + text.slice(start, range[0]).trimEnd().length] : null;
            annotation(range, value);
        };

        if (token.type === 'standalone') {
            const attrs = token.text.match(/\{[^}]*\}/)?.[0];
            if (attrs) block(attrs);
            continue;
        }
        if (token.type === 'code') {
            const inside = token.attrs ? locate(token.attrs) : -1;
            const range = inside >= 0 && braces(token.attrs, inside);
            if (range) annotation(range, token.valueRange);
            continue;
        }
        for (const carrier of scanInlineCarriers(token.text)) {
            if (!carrier.attrs) continue;
            const inside = locate(carrier.attrs);
            const range = inside >= 0 && braces(carrier.attrs, inside);
            if (!range) continue;
            const start = carrier.text ? text.lastIndexOf(carrier.text, range[0] - 1) : -1;
            annotation(range, start >= cursor ? [start, start + carrier.text.length] : null);
            cursor = range[1];
        }
        if (token.attrs) block(token.attrs, token.text);
    }
    return spans.sort((a, b) => a.start - b.start || b.end - a.end);
}

/* ─── geometry ──────────────────────────────────────────────────────────── */

const box = (x, y, w, h, r = Math.min(4, w / 2, h / 2)) =>
    `M${x + r} ${y}h${w - 2 * r}q${r} 0 ${r} ${r}v${h - 2 * r}q0 ${r} ${-r} ${r}` +
    `h${2 * r - w}q${-r} 0 ${-r} ${-r}v${2 * r - h}q0 ${-r} ${r} ${-r}z`;

const flat = (x, y, w) => `M${x} ${y}h${w}`;

function wave(x, y, w) {
    let d = `M${x} ${y}`;
    for (let i = 0, up = -1; i < w; i += 3, up = -up) {
        const step = Math.min(3, w - i);                       // fixed wavelength
        d += `q${step / 2} ${2 * up} ${step} 0`;
    }
    return d;
}

const LINES = {
    single: (x, y, w, h) => flat(x, y + h, w),
    double: (x, y, w, h) => flat(x, y + h - 1, w) + flat(x, y + h + 2, w),
    dashed: (x, y, w, h) => flat(x, y + h, w),
    dotted: (x, y, w, h) => flat(x, y + h, w),
    wavy: (x, y, w, h) => wave(x, y + h + 1, w),
    strike: (x, y, w, h) => flat(x, y + h / 2, w)
};

// Extra SVG attributes per line style.
const STROKES = { dashed: { 'stroke-dasharray': '5 3' }, dotted: { 'stroke-dasharray': '0 5', 'stroke-width': 2, 'stroke-linecap': 'round' } };

/* ─── overlay ───────────────────────────────────────────────────────────── */

const DOM = typeof document !== 'undefined';
const overlays = DOM ? new WeakMap() : null;

// Accept 'wavy' as well as { line: 'wavy' }; report unknown lines once, never throw.
function normalize(styles) {
    const config = {};
    for (const [kind, value] of Object.entries({ ...STYLES, ...styles })) {
        const style = typeof value === 'string' ? { line: value } : value;
        if (style?.line === 'solid') config[kind] = { ...style, line: 'single' };
        else if (style?.line && !Object.hasOwn(LINES, style.line)) {
            console.warn(`mdld highlight: unknown line "${style.line}" for "${kind}"`);
            config[kind] = { ...style, line: null };
        } else config[kind] = style;
    }
    return config;
}

const CSS_TEXT = `.mdld-overlay{position:absolute;margin:0;padding:0;overflow:hidden;pointer-events:none;z-index:1;mix-blend-mode:var(--mdld-blend,multiply)}
.dark,[data-mdld-theme="dark"]{--mdld-blend:screen}[data-mdld-theme="light"]{--mdld-blend:multiply}
mdld-editor{display:block;position:relative;height:320px;min-height:120px;box-sizing:border-box;padding:12px;font:12px/2 ui-monospace,SFMono-Regular,Menlo,Monaco,Consolas,monospace;tab-size:2;color:var(--mdld-text,inherit);caret-color:var(--mdld-caret,currentColor);white-space:pre-wrap;overflow-wrap:anywhere;overflow-y:auto;outline:none;cursor:text;user-select:text;-webkit-user-select:text}
mdld-editor[data-empty]::before{content:attr(placeholder);color:var(--mdld-placeholder,#666);pointer-events:none;user-select:none}
mdld-editor:focus[data-empty]::before{content:none}
mdld-editor[readonly]{cursor:default}
@supports (-moz-appearance:none){mdld-editor{overscroll-behavior:none}}`;

let styled = false;
function installStyle() {
    if (styled || !DOM) return;
    styled = true;
    const style = document.createElement('style');
    style.setAttribute('data-mdld-highlight', '');
    style.textContent = CSS_TEXT;
    document.head.prepend(style);                              // page CSS can override
}

const svgNode = (name, attrs) => {
    const node = document.createElementNS('http://www.w3.org/2000/svg', name);
    for (const key in attrs) node.setAttribute(key, attrs[key]);
    return node;
};

// First index in [0, n) where `test` is true, for monotonic tests.
function search(n, test) {
    let lo = 0, hi = n;
    while (lo < hi) {
        const mid = (lo + hi) >> 1;
        test(mid) ? hi = mid : lo = mid + 1;
    }
    return lo;
}

// Flat view of an element's text nodes, able to build a Range from offsets.
function indexText(root) {
    const nodes = [], starts = [];
    let text = '';
    const walker = document.createTreeWalker(root, 4 /* SHOW_TEXT */);
    for (let node; (node = walker.nextNode());) {
        if (!node.data) continue;
        nodes.push(node);
        starts.push(text.length);
        text += node.data;
    }
    const range = document.createRange();
    const point = (pos) => {                                   // node holding character `pos`
        const i = Math.max(0, search(starts.length, (k) => starts[k] > pos) - 1);
        return [nodes[i], Math.min(pos - starts[i], nodes[i].length)];
    };
    const select = (start, end) => {
        const [node, offset] = point(end - 1);
        range.setStart(...point(start));
        range.setEnd(node, Math.min(offset + 1, node.length));
        return range;
    };
    return { text, select };
}

/**
 * Overlay semantic highlighting on `element`, whose text is MD-LD source.
 * Follows scroll and resize. Call update() after changing the text.
 */
export function highlight(element, { styles = {}, context } = {}) {
    if (!DOM || !element?.parentNode) return null;
    overlays.get(element)?.destroy();
    installStyle();

    const config = normalize(styles);
    const svg = svgNode('svg', { class: 'mdld-overlay', 'aria-hidden': 'true' });
    const layer = svgNode('g', {});
    svg.append(layer);
    element.before(svg);

    let index, spans, reach, band, frame = 0, stale = true;

    function read() {
        stale = false;
        index = indexText(element);
        spans = semanticSpans(index.text, { context }).filter((s) => config[s.kind] || (s.retract && config.retract));
        let max = 0;
        reach = spans.map((s) => (max = Math.max(max, s.end)));
    }

    function draw() {
        frame = 0;
        if (stale) read();
        const area = element.getBoundingClientRect();
        band = null;
        if (!area.width || !area.height) return layer.replaceChildren();

        // Sit exactly over the element, wherever its parent placed the SVG.
        const at = svg.getBoundingClientRect();
        const style = svg.style;
        style.width = `${area.width}px`;
        style.height = `${area.height}px`;
        const [dx, dy] = (style.transform.match(/-?[\d.]+/g) || [0, 0]).map(Number);
        style.transform = `translate(${dx + area.left - at.left}px,${dy + area.top - at.top}px)`;

        // Measure only spans near the visible part.
        const view = window.innerHeight;
        const top = Math.max(area.top, 0) - view / 2;
        const bottom = Math.min(area.bottom, view) + view / 2;
        band = { top: top - area.top, bottom: bottom - area.top, x: element.scrollLeft, y: element.scrollTop, slack: view / 3 };
        const rectAt = (pos) => index.select(pos, pos + 1).getBoundingClientRect();
        const first = search(spans.length, (i) => rectAt(reach[i] - 1).bottom >= top);
        const last = search(spans.length, (i) => rectAt(spans[i].start).top > bottom);

        const fills = new Map(), lines = new Map();
        const add = (map, key, d) => map.set(key, (map.get(key) || '') + d);
        for (let n = first; n < last; n++) {                            // read
            const span = spans[n];
            const own = config[span.kind], strike = span.retract && config.retract;
            for (const r of index.select(span.start, span.end).getClientRects()) {
                if (r.width < 0.5) continue;
                const x = r.left - area.left, y = r.top - area.top;
                for (const style of [own, strike]) {
                    if (!style) continue;
                    const { line, fill, color } = style;
                    if (fill) add(fills, fill, box(x - 2, y - 1, r.width + 4, r.height + 2));
                    if (line) add(lines, `${line}|${color || getIRIColor(span.iri)}`, LINES[line](x, y, r.width, r.height));
                }
            }
        }

        const nodes = [];                                             // write
        for (const [color, d] of fills) {
            const path = svgNode('path', { d });
            path.style.fill = color;
            nodes.push(path);
        }
        for (const [key, d] of lines) {
            const [line, color] = key.split(/\|(.*)/);
            const path = svgNode('path', { d, fill: 'none', 'stroke-width': 1, ...STROKES[line] });
            path.style.stroke = color;
            nodes.push(path);
        }
        layer.removeAttribute('transform');
        layer.replaceChildren(...nodes);
    }

    const redraw = () => { frame ||= requestAnimationFrame(draw); };
    const update = () => { stale = true; redraw(); };          // parse once per frame

    // Scrolling moves what is already drawn; we measure again only near its edge.
    const onScroll = ({ target }) => {
        if (target === element) {
            if (!band) return redraw();
            const dx = band.x - element.scrollLeft, dy = band.y - element.scrollTop;
            layer.setAttribute('transform', `translate(${dx} ${dy})`);
            if (Math.abs(dy) > band.slack || dx) redraw();
        } else if (target === document || target.contains?.(element)) {
            const area = element.getBoundingClientRect();
            const top = Math.max(0, -area.top), bottom = Math.min(area.height, window.innerHeight - area.top);
            if (bottom > top && (!band || top < band.top || bottom > band.bottom)) redraw();
        }
    };

    const observer = new ResizeObserver(redraw);
    observer.observe(element);
    observer.observe(element.parentElement || element);
    document.addEventListener('scroll', onScroll, { capture: true, passive: true });
    window.addEventListener('resize', redraw);
    document.fonts?.addEventListener('loadingdone', redraw);
    document.fonts?.ready.then(redraw);

    const handle = {
        update,
        redraw,
        destroy() {
            cancelAnimationFrame(frame);
            observer.disconnect();
            document.removeEventListener('scroll', onScroll, { capture: true });
            window.removeEventListener('resize', redraw);
            document.fonts?.removeEventListener('loadingdone', redraw);
            svg.remove();
            overlays.delete(element);
        }
    };
    overlays.set(element, handle);
    draw();
    return handle;
}

/* ─── compatibility with the previous API ───────────────────────────────── */

export const highlightTokens = semanticSpans;
export const TOKEN_COLORS = { retraction: STYLES.retract.color };

export function highlightElement(element, code = '', options) {
    if (!DOM || !element) return null;
    element.textContent = code ?? '';
    return highlight(element, options);
}

export function clearHighlights(element) {
    overlays?.get(element)?.destroy();
}

/* ─── <mdld-editor> ─────────────────────────────────────────────────────────
 * A plaintext-only contenteditable element with the overlay.
 * Attributes: value, placeholder, readonly, height. Props: value, styles.
 * Events: input (native). Tab inserts two spaces. */
const Base = typeof HTMLElement !== 'undefined' ? HTMLElement : class { };

class MdldEditorImpl extends Base {
    static observedAttributes = ['value', 'readonly', 'height'];

    constructor() {
        super();
        installStyle();
        this.addEventListener('input', () => this._refresh());
        this.addEventListener('keydown', (event) => {
            if (event.key !== 'Tab') return;
            event.preventDefault();
            document.execCommand('insertText', false, '  ');
        });
        this.addEventListener('paste', (event) => {
            event.preventDefault();
            const text = event.clipboardData?.getData('text/plain').replace(/\r\n?/g, '\n');
            if (text) document.execCommand('insertText', false, text);
        });
    }

    connectedCallback() {
        this._applyReadonly();
        this.setAttribute('spellcheck', 'false');
        this._overlay = highlight(this, { styles: this._styles });
        this._refresh();
    }

    disconnectedCallback() {
        this._overlay?.destroy();
        this._overlay = null;
    }

    attributeChangedCallback(name, _, v) {
        if (name === 'value') this.value = v ?? '';
        else if (name === 'readonly') this._applyReadonly();
        else this.style.height = /^\d+$/.test(v) ? v + 'px' : v || '';
    }

    _applyReadonly() {
        this.setAttribute('contenteditable', this.hasAttribute('readonly') ? 'false' : 'plaintext-only');
        if (!this.hasAttribute('readonly') && this.contentEditable !== 'plaintext-only') this.setAttribute('contenteditable', 'true');
    }

    _refresh() {
        this.toggleAttribute('data-empty', this.value === '');
        this._overlay?.update();
    }

    get value() { return this.textContent ?? ''; }
    set value(v) {
        this.textContent = v ?? '';
        this._refresh();
    }

    get styles() { return this._styles; }
    set styles(styles) {
        this._styles = styles;
        if (!this.isConnected) return;
        this._overlay = highlight(this, { styles });
    }
}

if (DOM && typeof customElements !== 'undefined' && !customElements.get('mdld-editor')) customElements.define('mdld-editor', MdldEditorImpl);
export const MdldEditor = DOM ? MdldEditorImpl : undefined;
