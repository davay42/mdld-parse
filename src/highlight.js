/**
 * MD-LD semantic highlighting: an SVG layer beneath (never inside) the text.
 *
 *   semanticSpans(text, { context })  pure: text -> spans
 *   highlight(element, options)       layer for any element holding MD-LD source
 *   highlightElement(element, text)   set the text of a read-only view and highlight it
 *   <mdld-editor>                     plaintext editor with the same layer
 *
 * Span: { start, end, kind, iri?, predicate?, tint?, retract?, block?, level? }
 *   iri        the term's IRI; for annotations and their text, the node described
 *   predicate  on kind 'value': the literal predicate, which colors the fill
 *   block      multiline value or fenced code: one rectangle with a side rail
 *   tint       on text: the IRI coloring its fill (literal predicate, else +object / =subject)
 * Two kinds describe structure: 'heading' (with `level`) and 'scope' (the lines
 * on which `iri` is the current subject).
 *
 * Double-clicking selects the semantic unit under the cursor (a CURIE token,
 * carrier text, or whole {...} annotation) for fast editing; plain text falls
 * through to native word selection. Press-and-hold (~500 ms, pointer stays
 * within 8 px) dispatches a bubbling `mdld-iri` event instead:
 * detail = { iri, predicate, kind, retract, start, end, text }.
 *
 * Marks are small clickable badges the host puts on text ranges; the editor
 * knows nothing about what they mean. `editor.marks = [{ start, end, color,
 * count?, data? }]` draws a dot (a number when count > 1) at the end of each
 * range, above the text and never inside it. Clicking one dispatches a bubbling
 * `mdld-mark` event, detail = { ...mark, rect }, and leaves the caret alone.
 * While the text changes, marks outside the edit move with it and marks it
 * touches are dropped until the host sets new ones.
 */
import { scanTokens } from './parse.js';
import { scanInlineCarriers } from './tokenizers.js';
import { expandIRI, getColorHash } from './utils.js';
import { parseSemCached } from './shared.js';
import { DEFAULT_CONTEXT } from './constants.js';

/* ─── configuration ─────────────────────────────────────────────────────────
 * Every kind takes the same style shape; `null` draws nothing.
 *   line:    'single' | 'double' | 'dashed' | 'dotted' | 'sparse-dotted' | 'wavy' | 'strike' | 'rail' | 'smile' | 'rule'
 *   fill:    CSS color, or 'iri' for the hashed color of the span's tint
 *   opacity: opacity of the fill, or of the line when there is no fill
 *   color:   line color; omitted = hashed from the IRI
 *   width:   line width in px; omitted = the `width` option
 * A string is shorthand for { line }. Overrides merge per kind.
 */
export const LINE_WIDTH = 1.5;

const CARRIER = 'var(--mdld-carrier,rgba(99,102,241,.13))';
const TINT = 'var(--mdld-value-opacity,.16)';

export const STYLES = {
    carrier: { fill: 'iri', opacity: TINT },           // other annotated text: +object, else =subject
    value: { fill: 'iri', opacity: TINT },             // literal value, colored by its predicate
    block: { fill: 'iri', opacity: TINT, line: 'rail' }, // multiline carriers and code
    annotation: { fill: 'var(--mdld-annotation,rgba(128,128,128,.11))' },
    subject: { line: 'double' },                       // =s
    object: { line: 'single' },                        // +o
    predicate: { line: 'dashed' },                     // ?p
    reverse: { line: 'sparse-dotted' },                       // !p
    class: { line: 'dotted' },                           // .C
    literal: { line: 'wavy' },                // p
    datatype: { line: 'smile' },                       // ^^t, drawn under the carets
    language: null,                                    // @l
    heading: { line: 'rule', opacity: .7 },            // # to ####, lighter with depth
    scope: { line: 'rail', opacity: .55 },             // left margin, current subject
    retract: { line: 'strike', color: 'var(--mdld-retract,#dc2626)' } // added on top of -p and -.C
};


const iriColorCache = new Map();
export function getIRIColor(iri = '') {
    let color = iriColorCache.get(iri);
    if (color === undefined) {
        const { h, lch } = getColorHash(iri);
        color = `var(--mdld-iri-${h % 16},${lch})`;
        if (iriColorCache.size > 4096) iriColorCache.clear();
        iriColorCache.set(iri, color);
    }
    return color;
}

/* ─── spans: pure ───────────────────────────────────────────────────────── */

export function semanticSpans(text = '', { context } = {}) {
    const ctx = { ...DEFAULT_CONTEXT, ...context };
    const spans = [];
    let subject = '', scope = null;

    const push = (start, end, kind, props) => { if (end > start) spans.push({ start, end, kind, ...props }); };
    const fragment = (name) => subject.split('#')[0] + '#' + name;
    const resolve = (term) => term.startsWith('#') ? fragment(term.slice(1)) : expandIRI(term, ctx);

    // The `{...}` around offset `inside`; tokenizers report attrs with or without braces.
    function braces(found, inside) {
        const open = text[inside] === '{' ? inside : text.lastIndexOf('{', inside);
        const close = text.indexOf('}', inside + found.length - 1);
        return open >= 0 && close >= 0 ? [open, close + 1] : null;
    }

    // Close the running subject scope before the line holding `at`, open the next.
    function enter(at, iri) {
        const next = at < text.length ? text.lastIndexOf('\n', at) + 1 : at;
        if (scope) push(scope.start, scope.start + text.slice(scope.start, next).trimEnd().length, 'scope', { iri: scope.iri });
        scope = iri ? { start: next, iri } : null;
    }

    // One annotation `{...}` at [at, to), with the range of the text it annotates.
    function annotation([at, to], value, fenced) {
        const attrs = text.slice(at, to);
        const sem = parseSemCached(attrs);
        const words = [...attrs.slice(1, -1).matchAll(/\S+/g)];    // one per sem.entries item
        const first = spans.length;
        let predicate, declared, linked;

        sem.entries.forEach((entry, i) => {
            const word = words[i];
            if (!word) return;
            const start = at + 1 + word.index;
            const minus = word[0].length > 1 && word[0][0] === '-';
            const term = word[0].slice(minus ? 1 : 0);
            // The parser gives only predicates and classes a polarity.
            const retract = minus && (entry.kind === 'property' || entry.kind === 'type');
            let kind = entry.kind, iri;
            if (entry.kind === 'subject' || entry.kind === 'fragment') {
                kind = 'subject';
                iri = entry.kind === 'fragment' ? fragment(entry.fragment) : expandIRI(entry.iri, ctx);
                subject = declared = iri;
                enter(at, iri);
            } else if (entry.kind === 'subjectReset') {
                kind = 'subject';
                subject = '';
                enter(at);
            } else if (entry.kind === 'object' || entry.kind === 'softFragment') {
                kind = 'object';
                iri = linked = resolve(term.slice(1));
            } else if (entry.kind === 'type') {
                kind = 'class';
                iri = expandIRI(entry.iri, ctx);
            } else if (entry.kind === 'property') {
                kind = entry.form === '!' ? 'reverse' : entry.form === '?' ? 'predicate' : 'literal';
                iri = expandIRI(entry.iri, ctx);
                if (!entry.form) predicate = iri;                  // last one wins
            } else {
                iri = entry.datatype && expandIRI(entry.datatype, ctx);
            }
            push(start, start + word[0].length, kind, { iri, retract });
        });

        const iri = linked || declared || subject || undefined;
        spans.splice(first, 0, { start: at, end: to, kind: 'annotation', iri });
        if (!value) return;
        const block = fenced || text.slice(...value).includes('\n');
        const tint = predicate || linked || declared;
        push(value[0], value[1], predicate ? 'value' : 'carrier', { iri, predicate, tint, block });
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
        const trailing = (found, content) => {
            const inside = text.lastIndexOf(found, to);
            const range = inside >= from && braces(found, inside);
            if (!range) return;
            const start = content ? text.indexOf(content.split('\n')[0], from) : -1;
            const value = start >= 0 && start < range[0] ? [start, start + text.slice(start, range[0]).trimEnd().length] : null;
            annotation(range, value);
        };

        if (token.type === 'standalone') {
            const attrs = token.text.match(/\{[^}]*\}/)?.[0];
            if (attrs) trailing(attrs);
            continue;
        }
        if (token.type === 'code') {
            const inside = token.attrs ? locate(token.attrs) : -1;
            const range = inside >= 0 && braces(token.attrs, inside);
            if (range) annotation(range, token.valueRange, true);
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
        if (token.attrs) trailing(token.attrs, token.text);
        const level = token.type === 'heading' && /^\s*(#+)/.exec(text.slice(from, to + 1))?.[1].length;
        if (level) {
            const end = text.indexOf('\n', from);
            push(from, end < 0 ? text.length : end, 'heading', { level, iri: subject || undefined });
        }
    }
    enter(text.length);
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
    'sparse-dotted': (x, y, w, h) => flat(x, y + h, w),
    wavy: (x, y, w, h) => wave(x, y + h + 1, w),
    strike: (x, y, w, h) => flat(x, y + h / 2, w),
    rail: (x, y, w, h) => `M${x - 5} ${y}v${h}`,
    smile: (x, y, w, h) => {
        const inset = w * 0.25;
        const startX = x + inset;
        const startY = y + h * 0.66;
        const spanW = Math.max(0, w - inset * 2);
        return `M${startX} ${startY}q${spanW / 2} ${h * 0.3} ${spanW} 0`;
    },
    rule: (x, y, w, h) => flat(x, y + h + 3, w)
};

function stroke(line, width) {
    if (line === 'dashed') return { 'stroke-width': width, 'stroke-dasharray': '5 3' };
    if (line === 'dotted' || line === 'sparse-dotted') return {
        'stroke-width': width * 2, 'stroke-linecap': 'round',
        'stroke-dasharray': `0 ${width * (line === 'dotted' ? 3.3 : 6)}`
    };
    if (line === 'smile') return { 'stroke-width': width, 'stroke-linecap': 'round' };
    return { 'stroke-width': line === 'rail' ? width * 1.5 : width };
}

/* ─── layer ─────────────────────────────────────────────────────────────── */

const DOM = typeof document !== 'undefined';
const layers = DOM ? new WeakMap() : null;

// Merge overrides into STYLES; report unknown lines, never throw.
function normalize(styles = {}) {
    const config = {};
    for (const kind of new Set([...Object.keys(STYLES), ...Object.keys(styles)])) {
        const given = Object.hasOwn(styles, kind) ? styles[kind] : {};
        const style = given === null ? null : { ...STYLES[kind], ...(typeof given === 'string' ? { line: given } : given) };
        if (style?.line === 'solid') style.line = 'single';
        else if (style?.line && !Object.hasOwn(LINES, style.line)) {
            console.warn(`mdld highlight: unknown line "${style.line}" for "${kind}"`);
            style.line = null;
        }
        config[kind] = style;
    }
    return config;
}

const CSS_TEXT = `.mdld-overlay{position:absolute;margin:0;padding:0;overflow:hidden;pointer-events:none;z-index:1;mix-blend-mode:var(--mdld-blend,multiply)}
.mdld-marks{mix-blend-mode:normal;z-index:2}
.mdld-marks circle{stroke:var(--mdld-mark-ring,#fff);stroke-width:1.5}
.mdld-marks text{fill:var(--mdld-mark-text,#fff);font:700 9px/1 system-ui,sans-serif;text-anchor:middle;dominant-baseline:central}
.dark,[data-mdld-theme="dark"]{--mdld-blend:screen}[data-mdld-theme="light"]{--mdld-blend:multiply}
mdld-editor{display:block;position:relative;height:320px;min-height:120px;box-sizing:border-box;padding:12px;line-height:2;font-family:ui-monospace,SFMono-Regular,Menlo,Monaco,Consolas,monospace;tab-size:2;color:var(--mdld-text,inherit);caret-color:var(--mdld-caret,currentColor);white-space:pre-wrap;overflow-wrap:anywhere;overflow-y:auto;overscroll-behavior:none;outline:none;cursor:text;user-select:text;-webkit-user-select:text;-webkit-touch-callout:none;touch-action:manipulation}
mdld-editor[data-empty]::before{content:attr(placeholder);color:var(--mdld-placeholder,#666);pointer-events:none;user-select:none}
mdld-editor:focus[data-empty]::before{content:none}
mdld-editor[readonly]{cursor:default}`;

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

// One rectangle per visual line, or a single bounding one for a block.
const rectsOf = (range, block) => block ? [range.getBoundingClientRect()] : range.getClientRects();

/**
 * Highlight `element`, whose text is MD-LD source. Works for a scrolling editor
 * or a full-length document; its overlays never take pointer events.
 *
 * @param {HTMLElement} element
 * @param {{ styles?: object, width?: number, context?: object, marks?: object[] }} [options]
 * @returns {{ update(): void, redraw(): void, configure(options): void,
 *             spanAt(x: number, y: number): object|undefined,
 *             setMarks(marks: object[]): void,
 *             revealRange(start: number, end: number): boolean,
 *             spans: object[], connected: boolean, destroy(): void }}
 */
export function highlight(element, options = {}) {
    if (!DOM || !element?.parentNode) return null;
    layers.get(element)?.destroy();
    installStyle();

    let settings = {}, config, width, index, spans = [], scopes = [], reach, band, shown = [0, 0], frame = 0, stale = true;
    const apply = (next) => {
        settings = { ...settings, ...next };
        config = normalize(settings.styles);
        width = settings.width || LINE_WIDTH;
    };
    apply(options);

    const svg = svgNode('svg', { class: 'mdld-overlay', 'aria-hidden': 'true' });
    const layer = svgNode('g', {});
    svg.append(layer);
    const pins = svgNode('svg', { class: 'mdld-overlay mdld-marks', 'aria-hidden': 'true' });
    const pinLayer = svgNode('g', {});
    pins.append(pinLayer);
    element.before(svg, pins);

    // Marks are offsets into `markText`; an edit carries them over to the new text.
    let marks = [], markText = '';
    const keepMarks = (list) => {
        markText = element.textContent;
        marks = (list || []).filter((m) => m.start >= 0 && m.end > m.start && m.end <= markText.length);
    };
    keepMarks(options.marks);

    function rebase(next) {
        if (next === markText) return;
        const n = Math.min(next.length, markText.length);
        let head = 0, tail = 0;
        while (head < n && next[head] === markText[head]) head++;
        while (tail < n - head && next[next.length - 1 - tail] === markText[markText.length - 1 - tail]) tail++;
        const after = markText.length - tail, delta = next.length - markText.length;
        marks = marks.flatMap((m) => m.end < head ? [m] : m.start > after ? [{ ...m, start: m.start + delta, end: m.end + delta }] : []);
        markText = next;
    }

    // A badge sits on the top right corner of the last character of its range.
    const corner = (mark, area) => {
        const r = index.select(mark.end - 1, mark.end).getBoundingClientRect();
        return { x: Math.min(r.right + 1, area.right - 8), y: r.top };
    };

    function drawMarks(area, top, bottom) {
        const nodes = [];
        for (const mark of marks) {
            const at = corner(mark, area);
            const x = at.x - area.left, y = at.y - area.top;
            if (at.y < top || at.y > bottom) continue;
            const many = mark.count > 1;
            const dot = svgNode('circle', { cx: x, cy: y, r: many ? 7 : 4.5 });
            dot.style.fill = mark.color || 'currentColor';
            nodes.push(dot);
            if (!many) continue;
            const label = svgNode('text', { x, y });
            label.textContent = mark.count > 99 ? '99' : String(mark.count);
            nodes.push(label);
        }
        pinLayer.removeAttribute('transform');
        pinLayer.replaceChildren(...nodes);
    }

    // The mark nearest to a viewport point, within `radius` px.
    function markAt(x, y, radius) {
        if (stale) draw();
        if (!index || !marks.length) return;
        const area = element.getBoundingClientRect();
        let hit, best = radius;
        for (const mark of marks) {
            const at = corner(mark, area);
            const distance = Math.hypot(x - at.x, y - at.y);
            if (distance <= best) { hit = mark; best = distance; }
        }
        return hit;
    }

    function read() {
        stale = false;
        index = indexText(element);
        rebase(index.text);
        const all = semanticSpans(index.text, { context: settings.context });
        // Scopes are long and disjoint: kept apart so they don't widen the window below.
        spans = all.filter((s) => s.kind !== 'scope');
        scopes = all.filter((s) => s.kind === 'scope');
        let max = 0;
        reach = spans.map((s) => (max = Math.max(max, s.end)));
    }

    function draw() {
        cancelAnimationFrame(frame);
        frame = 0;
        const area = element.getBoundingClientRect();
        band = null;
        shown = [0, 0];
        if (!area.width || !area.height) {
            // Hidden target: collapse the overlay too, or its last measured
            // box keeps contributing layout/scroll overflow as an orphan SVG.
            // Skip read() — a hidden element's spans can't be seen anyway.
            for (const [root, group] of [[svg, layer], [pins, pinLayer]]) {
                group.replaceChildren();
                root.style.width = root.style.height = '0px';
                root.style.transform = '';
            }
            return;
        }
        if (stale) read();

        // Sit exactly over the element, wherever its parent placed the SVGs.
        for (const { style, at } of [svg, pins].map((root) => ({ style: root.style, at: root.getBoundingClientRect() }))) {
            style.width = `${area.width}px`;
            style.height = `${area.height}px`;
            const [dx, dy] = (style.transform.match(/-?[\d.]+/g) || [0, 0]).map(Number);
            style.transform = `translate(${dx + area.left - at.left}px,${dy + area.top - at.top}px)`;
        }

        // Measure only spans near the visible part.
        const view = window.innerHeight;
        const top = Math.max(area.top, 0) - view / 2;
        const bottom = Math.min(area.bottom, view) + view / 2;
        band = { top: top - area.top, bottom: bottom - area.top, x: element.scrollLeft, y: element.scrollTop, slack: view / 3 };
        const rectAt = (pos) => index.select(pos, pos + 1).getBoundingClientRect();
        const first = search(spans.length, (i) => rectAt(reach[i] - 1).bottom >= top);
        const last = search(spans.length, (i) => rectAt(spans[i].start).top > bottom);
        shown = [first, last];

        const fills = new Map(), lines = new Map();
        const add = (map, key, d) => map.set(key, (map.get(key) || '') + d);
        const css = getComputedStyle(element);
        const left = parseFloat(css.paddingLeft) || 0, right = parseFloat(css.paddingRight) || 0;

        const margin = config.scope;
        if (margin?.line) {
            const leading = (r) => Math.max(0, (parseFloat(css.lineHeight) || r.height) - r.height) / 2;
            const from = search(scopes.length, (i) => rectAt(scopes[i].end - 1).bottom >= top);
            for (let i = from; i < scopes.length; i++) {
                const a = rectAt(scopes[i].start);
                if (a.top > bottom) break;
                const b = rectAt(scopes[i].end - 1);
                const y = a.top - leading(a) - area.top + 1, h = b.bottom + leading(b) - area.top - 1 - y;
                add(lines, `${margin.line}|${margin.width || width}|${margin.opacity || 1}|${margin.color || getIRIColor(scopes[i].iri)}`,
                    LINES[margin.line](Math.max(1, left - 9) + 5, y, 0, h));
            }
        }
        for (let n = first; n < last; n++) {                            // read
            const span = spans[n];
            const own = config[span.block ? 'block' : span.kind], strike = span.retract && config.retract;
            if (!own && !strike) continue;
            const iri = span.tint || span.iri;
            const level = span.level && Math.min(span.level, 4);
            // The smile sits under the two carets; the rule spans the whole row.
            const range = index.select(span.start, own?.line === 'smile' ? span.start + 2 : span.end);
            let rects = rectsOf(range, span.block);
            if (level) rects = [{ left: area.left + left, top: rects[0]?.top, width: area.width - left - right, height: rects[0]?.height || 0 }];
            for (const r of rects) {
                if (r.width < 0.5) continue;
                const x = r.left - area.left, y = r.top - area.top;
                for (const s of [own, strike]) {
                    if (!s) continue;
                    if (s.fill) {
                        const tinted = s.fill !== 'iri' || span.tint;
                        const fill = s.fill !== 'iri' ? s.fill : span.tint ? getIRIColor(span.tint) : CARRIER;
                        add(fills, `${(tinted && s.opacity) || 1}|${fill}`, box(x - 2, y - 1, r.width + 4, r.height + 2));
                    }
                    if (!s.line) continue;
                    let size = s.width || width, alpha = (!s.fill && s.opacity) || 1;
                    if (level) {                                        // deeper is thinner and fainter
                        size *= [2, 1.4, 1, .7][level - 1];
                        alpha *= [1, .75, .55, .4][level - 1];
                    }
                    const color = s.color || (iri ? getIRIColor(iri) : 'var(--mdld-heading,currentColor)');
                    add(lines, `${s.line}|${size}|${alpha}|${color}`, LINES[s.line](x, y, r.width, r.height));
                }
            }
        }

        const nodes = [];                                             // write
        for (const [key, d] of fills) {
            const [opacity, color] = key.split('|');
            const path = svgNode('path', { d });
            path.style.fill = color;
            path.style.fillOpacity = opacity;
            nodes.push(path);
        }
        for (const [key, d] of lines) {
            const [line, size, alpha, color] = key.split('|');
            const path = svgNode('path', { d, fill: 'none', ...stroke(line, +size) });
            path.style.stroke = color;
            path.style.strokeOpacity = alpha;
            nodes.push(path);
        }
        layer.removeAttribute('transform');
        layer.replaceChildren(...nodes);
        drawMarks(area, top, bottom);
    }

    const redraw = () => { frame ||= requestAnimationFrame(draw); };
    const update = () => { stale = true; redraw(); };          // parse once per frame

    // Scroll `element` so text range [start, end) is centered, focus it, and
    // leave a backward selection — range stays highlighted, caret at `start`.
    function revealRange(start, end) {
        if (stale) read();
        if (!index) return false;
        element.focus?.({ preventScroll: true });
        const range = index.select(start, end);
        const rects = range.getClientRects();
        const rect = rects.length ? rects[0] : null;
        const area = element.getBoundingClientRect();
        if (rect && area.height) {
            if (element.scrollHeight > element.clientHeight) {
                element.scrollTop += rect.top - (area.top + area.height / 2 - rect.height / 2);
            } else {                                          // grown to its text: the page scrolls
                element.ownerDocument.defaultView.scrollBy(0, rect.top - (window.innerHeight - rect.height) / 2);
            }
        }
        const sel = element.ownerDocument?.getSelection?.();
        if (sel && sel.setBaseAndExtent) {
            sel.setBaseAndExtent(range.endContainer, range.endOffset, range.startContainer, range.startOffset);
        } else if (sel) {
            sel.removeAllRanges();
            sel.addRange(range);
        }
        return true;
    }

    // Narrowest span with an IRI at a viewport point; looks only at what is drawn.
    function spanAt(x, y) {
        if (stale) draw();
        if (!index) return;                                     // never read while hidden
        let hit;
        for (let n = shown[0]; n < shown[1]; n++) {
            const span = spans[n];
            if (span.kind === 'heading' || !(span.predicate || span.iri) || (hit && span.end - span.start >= hit.end - hit.start)) continue;
            const inside = (r) => x >= r.left && x <= r.right && y >= r.top && y <= r.bottom;
            if (Array.prototype.some.call(rectsOf(index.select(span.start, span.end), span.block), inside)) hit = span;
        }
        return hit && { ...hit, text: index.text.slice(hit.start, hit.end) };
    }

    // Index of ':' in a CURIE-shaped token (+ex:foo, ?sh:path, .ex:Type, ^^xsd:int),
    // sigils excluded from the prefix check. Prose and absolute IRIs don't qualify.
    const curieColon = (word) => {
        const sigils = /^[-+?.!@^=]*/.exec(word)[0].length;
        const body = word.slice(sigils);
        const at = body.lastIndexOf(':');
        if (at <= 0 || at === body.length - 1) return -1;
        if (!/^[A-Za-z_][\w-]*$/.test(body.slice(0, at))) return -1;
        const next = body[at + 1];
        if (next === '/' || next === ':') return -1;
        return sigils + at;
    };

    // Double-click selects the semantic unit under the cursor for editing —
    // narrowest span wins: a CURIE token (split at ':' so only the clicked
    // side is taken), a carrier's text, or the whole {...} when the point
    // lands between tokens. Plain text keeps native word selection.
    const onDoubleClick = (event) => {
        if (markAt(event.clientX, event.clientY, 9)) return event.preventDefault();
        const detail = spanAt(event.clientX, event.clientY);
        if (!detail || !index) return;
        let { start, end } = detail;
        const word = index.text.slice(start, end);
        const colon = curieColon(word);
        if (colon >= 0) {
            const at = index.select(start + colon, start + colon + 1).getBoundingClientRect();
            if (at.width) {
                const sigils = /^[-+?.!@^=]*/.exec(word)[0].length;
                const base = start;
                if (event.clientX < at.left + at.width / 2) { start = base + sigils; end = base + colon; }
                else start = base + colon + 1;
            }
        }
        const selection = element.ownerDocument?.getSelection?.();
        if (!selection) return;
        selection.removeAllRanges();
        selection.addRange(index.select(start, end));
        event.preventDefault();
    };

    // Press-and-hold (~500 ms, pointer stays within 8 px) dispatches `mdld-iri`.
    let hold = 0, holdX = 0, holdY = 0, holding = false, pressed;
    const LONG_PRESS = 500, SLOP = 8;
    const cancelHold = () => { clearTimeout(hold); hold = 0; };
    const onPointerDown = (event) => {
        if (event.button !== undefined && event.button !== 0) return;
        // A press on a badge is the badge's: no caret, no press-and-hold.
        pressed = markAt(event.clientX, event.clientY, event.pointerType === 'touch' ? 14 : 9);
        if (pressed) return event.preventDefault();
        holding = true;
        holdX = event.clientX; holdY = event.clientY;
        hold = setTimeout(() => {
            hold = 0;
            const detail = spanAt(holdX, holdY);
            if (!detail) return;
            detail.iri ||= detail.predicate;
            element.dispatchEvent(new CustomEvent('mdld-iri', { bubbles: true, composed: true, detail }));
        }, LONG_PRESS);
    };
    const onPointerMove = (event) => {
        // the overlay is inert, so the editor shows the pointer for it
        if (event.pointerType === 'mouse' && !holding) element.style.cursor = markAt(event.clientX, event.clientY, 9) ? 'pointer' : '';
        if (holding && (Math.abs(event.clientX - holdX) > SLOP || Math.abs(event.clientY - holdY) > SLOP)) cancelHold();
    };
    const onPointerEnd = () => { holding = false; cancelHold(); };
    // On click rather than pointerup, so a swipe starting on a badge only scrolls.
    const onClick = (event) => {
        const mark = pressed;
        pressed = undefined;
        if (!mark) return;
        event.preventDefault();
        const { x, y } = corner(mark, element.getBoundingClientRect());
        const rect = { left: x - 7, right: x + 7, top: y - 7, bottom: y + 7 };
        element.dispatchEvent(new CustomEvent('mdld-mark', { bubbles: true, composed: true, detail: { ...mark, rect } }));
    };

    // Scrolling moves what is already drawn; we measure again only near its edge.
    // The viewport check costs a layout read, so it runs at most once per frame
    // and is skipped entirely while the element is outside the padded viewport.
    let nearViewport = true, scrollFrame = 0;
    const io = typeof IntersectionObserver === 'function'
        ? new IntersectionObserver((entries) => {
            for (const entry of entries) {
                nearViewport = entry.isIntersecting;
                if (nearViewport) redraw();
            }
        }, { rootMargin: '50% 0px' })
        : null;
    io?.observe(element);

    const onScroll = ({ target }) => {
        if (target === element) {
            if (!band) return redraw();
            const dx = band.x - element.scrollLeft, dy = band.y - element.scrollTop;
            for (const group of [layer, pinLayer]) group.setAttribute('transform', `translate(${dx} ${dy})`);
            if (Math.abs(dy) > band.slack || dx) redraw();
            return;
        }
        if (target !== document && !target.contains?.(element)) return;
        if (!nearViewport) return;
        scrollFrame ||= requestAnimationFrame(() => {
            scrollFrame = 0;
            const area = element.getBoundingClientRect();
            const top = Math.max(0, -area.top), bottom = Math.min(area.height, window.innerHeight - area.top);
            if (bottom > top && (!band || top < band.top || bottom > band.bottom)) redraw();
        });
    };

    const observer = new ResizeObserver(redraw);
    observer.observe(element);
    observer.observe(element.parentElement || element);
    element.addEventListener('dblclick', onDoubleClick);
    element.addEventListener('pointerdown', onPointerDown);
    element.addEventListener('click', onClick);
    element.addEventListener('pointermove', onPointerMove);
    element.addEventListener('pointerup', onPointerEnd);
    element.addEventListener('pointercancel', onPointerEnd);
    element.addEventListener('contentvisibilityautostatechange', redraw);
    document.addEventListener('scroll', onScroll, { capture: true, passive: true });
    window.addEventListener('resize', redraw);
    document.fonts?.addEventListener('loadingdone', redraw);
    document.fonts?.ready.then(redraw);

    const handle = {
        update,
        redraw,
        spanAt,
        setMarks(list) { keepMarks(list); redraw(); },
        configure(next) { apply(next); stale = true; redraw(); },
        get spans() { if (stale) read(); return [...spans, ...scopes].sort((a, b) => a.start - b.start || b.end - a.end); },
        revealRange,
        get connected() { return svg.parentNode === element.parentNode; },
        destroy() {
            cancelAnimationFrame(frame);
            cancelAnimationFrame(scrollFrame);
            io?.disconnect();
            observer.disconnect();
            element.removeEventListener('dblclick', onDoubleClick);
            element.removeEventListener('pointerdown', onPointerDown);
            element.removeEventListener('click', onClick);
            element.removeEventListener('pointermove', onPointerMove);
            element.removeEventListener('pointerup', onPointerEnd);
            element.removeEventListener('pointercancel', onPointerEnd);
            cancelHold();
            element.removeEventListener('contentvisibilityautostatechange', redraw);
            document.removeEventListener('scroll', onScroll, { capture: true });
            window.removeEventListener('resize', redraw);
            document.fonts?.removeEventListener('loadingdone', redraw);
            svg.remove();
            pins.remove();
            layers.delete(element);
        }
    };
    layers.set(element, handle);
    draw();
    return handle;
}

/** Set the text of a read-only view and highlight it, reusing its layer. */
export function highlightElement(element, text = '', options) {
    if (!DOM || !element) return null;
    const value = text ?? '';
    const existing = layers.get(element);
    if (!existing?.connected) {
        element.textContent = value;
        return highlight(element, options);
    }
    const changed = element.textContent !== value;
    if (changed) element.textContent = value;
    if (changed || options !== undefined) existing.configure(options);
    return existing;
}

export const clearHighlights = (element) => layers?.get(element)?.destroy();

export const highlightTokens = semanticSpans;                  // previous names
export const TOKEN_COLORS = { retraction: STYLES.retract.color };

/* ─── <mdld-editor> ─────────────────────────────────────────────────────────
 * Attributes: value, placeholder, readonly, height, line-width.
 * Properties: value, styles, context, spans. Methods: spanAt(x, y), revealRange(start, end).
 * Events: input (native), mdld-iri (press-and-hold on a term). Tab inserts two spaces. */
const Base = typeof HTMLElement !== 'undefined' ? HTMLElement : class { };

class MdldEditorImpl extends Base {
    static observedAttributes = ['value', 'readonly', 'height', 'line-width'];

    constructor() {
        super();
        installStyle();
        this._options = {};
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
        this._refresh();
        this._layer = highlight(this, this._options);
    }

    disconnectedCallback() {
        this._layer?.destroy();
        this._layer = null;
    }

    attributeChangedCallback(name, _, v) {
        if (name === 'value') this.value = v ?? '';
        else if (name === 'readonly') this._applyReadonly();
        else if (name === 'line-width') this._configure({ width: Number(v) });
        else this.style.height = /^\d+$/.test(v) ? v + 'px' : v || '';
    }

    _configure(options) {
        Object.assign(this._options, options);
        this._layer?.configure(options);
    }

    _applyReadonly() {
        this.setAttribute('contenteditable', this.hasAttribute('readonly') ? 'false' : 'plaintext-only');
        if (!this.hasAttribute('readonly') && this.contentEditable !== 'plaintext-only') this.setAttribute('contenteditable', 'true');
    }

    _refresh() {
        this.toggleAttribute('data-empty', this.value === '');
        this._layer?.update();
    }

    // textContent drops the newlines that pasted/entered text lives in as
    // <div>/<br> boundaries — serialize the DOM so .value sees real \n.
    get value() {
        let out = '';
        const walk = (node) => {
            for (const child of node.childNodes) {
                if (child.nodeType === 3) { out += child.nodeValue; continue; }
                if (child.nodeType !== 1) continue;
                if (child.tagName === 'BR') { out += '\n'; continue; }
                const block = /^(DIV|P|LI|PRE|BLOCKQUOTE|H[1-6]|SECTION|ARTICLE|HEADER|FOOTER|TR|TABLE)$/.test(child.tagName);
                if (block && out && !out.endsWith('\n')) out += '\n';
                walk(child);
                if (block && !out.endsWith('\n')) out += '\n';
            }
        };
        walk(this);
        return out.replace(/\n$/, '');
    }
    set value(v) {
        this.textContent = v ?? '';
        this._refresh();
    }

    get styles() { return this._options.styles; }
    set styles(styles) { this._configure({ styles }); }
    get context() { return this._options.context; }
    set context(context) { this._configure({ context }); }
    get marks() { return this._options.marks ?? []; }
    set marks(marks) {
        this._options.marks = marks;
        this._layer?.setMarks(marks);
    }
    get spans() { return this._layer?.spans ?? semanticSpans(this.value, this._options); }
    spanAt(x, y) { return this._layer?.spanAt(x, y); }
    revealRange(start, end) { return this._layer?.revealRange(start, end) ?? false; }
}

if (DOM && typeof customElements !== 'undefined' && !customElements.get('mdld-editor')) customElements.define('mdld-editor', MdldEditorImpl);
export const MdldEditor = DOM ? MdldEditorImpl : undefined;
