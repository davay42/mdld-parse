# MD-LD semantic underlay: spec v2

**Status:** decided, ready to build. Replaces the "SVG Range Highlight Overlay" draft (v1).

## 1. Decisions

1. Text is a plain `contenteditable`. We never add spans to it and never change its text colour.
2. All semantics are drawn in **one SVG behind the text**: fills, then lines.
3. The **parser** is the only source of positions and roles. No second regex tokenizer.
4. The SVG and the editor share one positioned parent, so **scrolling needs no arithmetic**.
5. Only what is near the viewport is measured and drawn.
6. Line shape means role. Line colour means IRI. Both live in one config table.
7. Redraw on events, never in a permanent `requestAnimationFrame` loop.

Consequence of 1 and 2: retractions cannot turn the *text* red. They get a red fill and a red strike.

## 2. Pipeline

```
text ──parse──▶ Span[] ──window──▶ visible spans ──measure──▶ rects ──paint──▶ <path>s
     (on edit)           (on scroll/resize/edit)
```

```js
/** @typedef {{ start:number, end:number,
 *    kind:'carrier'|'annotation'|'subject'|'object'|'predicate'|'reverse'|'class'|'retract',
 *    iri?:string }} Span */
```

Offsets are UTF-16 indexes into the editor's text. `iri` is fully expanded.
Literals, `^^datatype` and `@lang` get no span of their own: the annotation fill covers them.

## 3. Step zero: spans from the parser

`parse()` already has each carrier's ranges, and `parseSemanticBlock()` gives each token a `relRange`. Add `parse({ text, spans: true })`, which returns `result.spans` sorted by `start`.

One bug comes first. For inline carriers, `attrsRange[0]` points at the closing delimiter:

```
[London] {+ex:london}     attrsRange slices to  "] {+ex:london}"     expected "{+ex:london}"
```

Fix it in `scanInlineCarriers` and add a test for every carrier type (span, emphasis, strong, code, link, image, angle URL, heading, list, blockquote, fence):

```js
assert.equal(text[c.attrsRange[0]], '{');
assert.equal(text[c.attrsRange[1] - 1], '}');
```

Then emit at the point where an annotation is processed, where the prefix context is correct:

```js
const KIND = { subject:'subject', object:'object', type:'class' };

function emitSpans(out, carrier, sem, ctx) {
  const at = carrier.attrsRange?.[0];
  if (at == null) return;
  if (carrier.valueRange)
    out.push({ start: carrier.valueRange[0], end: carrier.valueRange[1], kind: 'carrier' });
  out.push({ start: at, end: carrier.attrsRange[1], kind: 'annotation' });
  for (const e of sem.entries) {
    let kind = KIND[e.kind]
      ?? (e.kind === 'property' ? (e.form === '!' ? 'reverse' : 'predicate') : null);
    if (!kind) continue;                       // datatype, language, reset
    if (e.raw.startsWith('-') || e.remove) kind = 'retract';
    out.push({ start: at + e.relRange.start, end: at + e.relRange.end, kind,
               iri: e.iri && expandIRI(e.iri, ctx) });
  }
}
```

The entry field names (`form`, `remove`, `raw`, the kind strings) must be checked against `parseSemanticBlock` while implementing. Annotations that emit no quad (no current subject) still need spans, so call this before any early return.

## 4. DOM: scrolling solved by structure

```html
<div class="mdld-scroll">
  <div class="mdld-stage">
    <svg class="mdld-under" aria-hidden="true"></svg>
    <mdld-editor></mdld-editor>
  </div>
</div>
```

```css
.mdld-scroll { overflow: auto; }
.mdld-stage  { position: relative; }
.mdld-under  { position: absolute; inset: 0; width: 100%; height: 100%;
               pointer-events: none; overflow: hidden; }
.mdld-stage mdld-editor { position: relative; background: transparent;
               overflow: visible; height: auto; line-height: 2; }
```

The stage scrolls as one piece, so a rect relative to the stage stays valid at any scroll position:

```js
const x = rect.left - stageRect.left;
const y = rect.top  - stageRect.top;   // no scrollTop, borders or DPR
```

The editor must not scroll on its own, on either axis. It wraps with `white-space: pre-wrap; overflow-wrap: anywhere`.

## 5. Offsets to DOM positions

Browsers may split editor text into several nodes. Build a segment table once per edit:

```js
function indexText(root) {
  const nodes = [], starts = [];
  let text = '';
  const walk = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  for (let n; (n = walk.nextNode());) {
    nodes.push(n); starts.push(text.length); text += n.data;
  }
  return { text, nodes, starts };
}

function rangeFor({ nodes, starts }, start, end, range) {
  const find = (pos) => {                      // last segment starting at or before pos
    let lo = 0, hi = starts.length - 1;
    while (lo < hi) { const m = (lo + hi + 1) >> 1; starts[m] <= pos ? lo = m : hi = m - 1; }
    return [nodes[lo], Math.min(pos - starts[lo], nodes[lo].length)];
  };
  range.setStart(...find(start));
  range.setEnd(...find(Math.max(start, end - 1)));
  range.setEnd(range.endContainer, Math.min(range.endOffset + 1, range.endContainer.length));
  return range;
}
```

Reuse one `Range` object. The editor must produce `\n` characters, not `<br>`: `plaintext-only` plus the existing paste handler does this, and a test asserts it on iOS.

## 6. Windowing: find the visible spans

Spans are sorted by `start`, so their vertical position only increases. Binary search needs about a dozen measurements instead of thousands. A span that starts above the window may end inside it, so search on the running maximum of `end`:

```js
// once per parse
let max = 0;
const reach = spans.map(s => (max = Math.max(max, s.end)));

const lowerBound = (n, pred) => {
  let lo = 0, hi = n;
  while (lo < hi) { const m = (lo + hi) >> 1; pred(m) ? hi = m : lo = m + 1; }
  return lo;
};

function visibleSlice(index, spans, reach, top, bottom, range) {
  const boxAt = (pos) => rangeFor(index, pos, pos + 1, range).getBoundingClientRect();
  const from = lowerBound(spans.length, i => boxAt(reach[i] - 1).bottom >= top);
  const to   = lowerBound(spans.length, i => boxAt(spans[i].start).top > bottom);
  return spans.slice(from, to);
}
```

`top` and `bottom` are client coordinates: the intersection of the scroll box and `visualViewport`, widened by one viewport of overscan on each side.

## 7. Styles: one table to tune

```js
export const STYLE = {
  carrier:    { fill: 'var(--u-carrier)' },
  annotation: { fill: 'var(--u-annotation)' },
  subject:    { line: 'solid'  },
  predicate:  { line: 'double' },
  object:     { line: 'dashed' },
  class:      { line: 'wavy'   },
  reverse:    { line: 'dotted' },
  retract:    { line: 'strike', fill: 'var(--u-retract-bg)', color: 'var(--u-retract)' }
};

const PALETTE = 8;                                  // --u-iri-0 … 7, none of them red
function iriColor(iri = '') {                       // FNV-1a
  let h = 0x811c9dc5;
  for (let i = 0; i < iri.length; i++) h = Math.imul(h ^ iri.charCodeAt(i), 0x01000193);
  return `var(--u-iri-${(h >>> 0) % PALETTE})`;
}
```

The same IRI always has the same colour. Two IRIs can share one.

## 8. Geometry: pure functions returning path data

```js
export const round = (x, y, w, h, r = 4) =>
  `M${x+r} ${y}h${w-2*r}q${r} 0 ${r} ${r}v${h-2*r}q0 ${r} ${-r} ${r}` +
  `h${2*r-w}q${-r} 0 ${-r} ${-r}v${2*r-h}q0 ${-r} ${r} ${-r}z`;

const flat = (x, y, w) => `M${x} ${y}h${w}`;

function wave(x, y, w) {
  let d = `M${x} ${y}`;
  for (let i = 0, up = -1; i < w; i += 3, up = -up) {
    const s = Math.min(3, w - i);                   // fixed wavelength, never stretched
    d += `q${s/2} ${2*up} ${s} 0`;
  }
  return d;
}

export const LINE = {
  solid:  (r) => flat(r.x, r.y + r.h + 1, r.w),
  double: (r) => flat(r.x, r.y + r.h, r.w) + flat(r.x, r.y + r.h + 3, r.w),
  dashed: (r) => flat(r.x, r.y + r.h + 1, r.w),
  dotted: (r) => flat(r.x, r.y + r.h + 1, r.w),
  wavy:   (r) => wave(r.x, r.y + r.h + 2, r.w),
  strike: (r) => flat(r.x, r.y + r.h / 2, r.w)
};
```

```css
.mdld-under path             { fill: none; stroke-width: 1.5; }
.mdld-under path.fill        { stroke: none; }
.mdld-under path.dashed      { stroke-dasharray: 5 3; }
.mdld-under path.dotted      { stroke-width: 3; stroke-linecap: round; stroke-dasharray: 0 6; }
```

## 9. Paint: read everything, then write once

One `<path>` per (line style, colour). That is at most about 50 elements however long the document is.

```js
function paint(svg, stage, index, spans, range) {
  const origin = stage.getBoundingClientRect();
  const fills = new Map(), lines = new Map();
  const add = (map, key, d) => map.set(key, (map.get(key) ?? '') + d);

  for (const span of spans) {                                   // READ
    const style = STYLE[span.kind];
    for (const c of rangeFor(index, span.start, span.end, range).getClientRects()) {
      if (c.width < 0.5) continue;
      const r = { x: c.left - origin.left, y: c.top - origin.top, w: c.width, h: c.height };
      if (style.fill) add(fills, style.fill, round(r.x - 2, r.y - 1, r.w + 4, r.h + 2,
                                                   Math.min(4, r.w / 2)));
      if (style.line) add(lines, `${style.line}|${style.color ?? iriColor(span.iri)}`,
                          LINE[style.line](r));
    }
  }

  const make = (cls, prop, color, d) => {
    const p = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    p.setAttribute('class', cls); p.setAttribute('d', d); p.style[prop] = color;
    return p;
  };
  svg.replaceChildren(                                          // WRITE
    ...[...fills].map(([color, d]) => make('fill', 'fill', color, d)),
    ...[...lines].map(([key, d]) => {
      const [line, color] = key.split('|');
      return make(line, 'stroke', color, d);
    }));
}
```

## 10. Scheduling

| Event | Action |
|---|---|
| `input` | rebuild the index, shift spans, redraw next frame |
| 120 ms after the last `input` | parse, replace spans, redraw |
| scroll (capture, passive) | redraw only if the view left the drawn band |
| `ResizeObserver` on the stage, `visualViewport` resize | redraw |
| `document.fonts` `ready` and `loadingdone` | redraw |

Coalesce every trigger into a single pending frame. While a parse is pending, shift existing spans so lines do not jump:

```js
function shift(spans, oldText, newText) {
  let a = 0;
  while (a < oldText.length && oldText[a] === newText[a]) a++;
  const delta = newText.length - oldText.length;
  const move = (p) => p <= a ? p : Math.max(a, p + delta);
  return spans.map(s => ({ ...s, start: move(s.start), end: move(s.end) }))
              .filter(s => s.end > s.start);
}
```

Recompute `reach` after shifting. If a parse throws, keep the shifted spans.

## 11. Modules and order of work

| File | Contents | Done when |
|---|---|---|
| `parse.js` | range fix, `spans` option | range tests pass for every carrier type |
| `underlay/index-text.js` | §5 | round-trips across split text nodes |
| `underlay/window.js` | §6 | equals a brute-force filter on a long document |
| `underlay/geometry.js` | §7, §8 | pure unit tests |
| `underlay/mount.js` | §4, §9, §10; returns `destroy()` | works in the editor |
| `highlight.js` | remove CSS Custom Highlight painting and the WebKit version gate | editor uses the underlay |

## 12. Acceptance, on a real iPhone

Targets, not yet measured:

- A keystroke in the recipe example shows with no perceptible delay; redraw under 8 ms, parse under 30 ms.
- Scrolling stays smooth and lines never lag behind text.
- Lines stay aligned after rotation, pinch zoom, font load and soft-keyboard open.
- A 10× longer document redraws in about the same time.

## 13. Out of scope

Text colour, Markdown syntax highlighting, bidirectional and vertical text, CSS transforms on ancestors, hit testing on lines, animation, the read-only output panes (they can reuse `paint` later).
