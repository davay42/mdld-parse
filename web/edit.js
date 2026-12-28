// In-place cell editing — the entire contract is two operations:
//   literal → splice the lexical form at the quad's valueRange
//   object  → swap the IRI token inside the carrier's attrsRange
// A cell is editable iff it resolves to exactly one data quad; opaque
// projections, empty cells and shape-side quads stay read-only.
import { locate, semanticSpans, shortenIRI, expandIRI } from '../src/index.js';

const SHACL = 'http://www.w3.org/ns/shacl#';
const OBJECT_SPAN = new Set(['object', 'class']);
// ']' closes the literal bracket, '\n' ends the carrier line
const BAD_LITERAL = /[\]\n]/;
const IRI_FORM = /^[a-z][\w+.-]*:\S+$/i;

/** New document text with the literal object's lexical form replaced, or null. */
export function commitLiteral({ text, quad, value, origin }) {
    if (BAD_LITERAL.test(value)) return null;
    const loc = locate(quad, origin);
    if (!loc?.valueRange) return null;
    return text.slice(0, loc.valueRange.start) + value + text.slice(loc.valueRange.end);
}

/** New document text with the object IRI token swapped for `iri`, or null. */
export function commitObject({ text, quad, iri, origin }) {
    const loc = locate(quad, origin);
    if (!loc?.attrsRange || quad.object?.termType !== 'NamedNode') return null;
    // semanticSpans covers the sigil too ('+obj', '?pred', '.type') — keep it
    const want = quad.predicate.value === 'http://www.w3.org/1999/02/22-rdf-syntax-ns#type' ? 'class' : 'object';
    const hits = semanticSpans(text, { context: loc.context || {} })
        .filter(s => s.iri === quad.object.value && OBJECT_SPAN.has(s.kind)
            && s.start >= loc.attrsRange.start && s.end <= loc.attrsRange.end);
    const hit = hits.find(s => s.kind === want) || hits[0];
    if (!hit) return null;
    const sigil = /^[+?!.]/.test(text[hit.start]) ? text[hit.start] : '';
    return text.slice(0, hit.start) + sigil + shortenIRI(iri, loc.context || {}) + text.slice(hit.end);
}

/** Editor text → IRI: an exact own-label match, else CURIE or absolute-IRI form. */
export function resolveObjectInput(input, context, byLabel) {
    const v = input.trim();
    if (!v) return null;
    if (byLabel?.has(v)) return byLabel.get(v);
    if (!IRI_FORM.test(v)) return null;
    try {
        const iri = expandIRI(v, context || {});
        return iri.includes(':') ? iri : null;
    } catch { return null; }
}

/**
 * Click-to-edit for `.cell-value[data-q]` cells inside `root`.
 * api: { sources(), text(), origin(), context(), names(), apply(text), notify(msg, kind) }
 */
export function bindCellEditing(root, api) {
    let session = null;

    const start = (el, quad) => {
        session?.cleanup();
        const term = quad.object;
        const kind = term.termType === 'Literal' ? 'literal'
            : term.termType === 'NamedNode' ? 'object' : null;
        if (!kind || quad.predicate.value.startsWith(SHACL)) return;

        const rect = el.getBoundingClientRect();
        const input = document.createElement('input');
        input.className = 'cell-edit';
        input.value = kind === 'literal' ? term.value : api.names().curie(term.value);
        input.style.left = `${rect.left}px`;
        input.style.top = `${rect.top}px`;
        input.style.minWidth = `${Math.max(rect.width, 140)}px`;

        let list = null, byLabel = null;
        if (kind === 'object') {
            const names = api.names();
            list = document.createElement('datalist');
            list.id = 'cell-iri-options';
            const seen = new Set();
            for (const [iri, label] of names.map) {
                const curie = names.curie(iri);
                if (seen.has(curie)) continue;
                seen.add(curie);
                const option = document.createElement('option');
                option.value = curie;
                option.label = label || iri;
                list.appendChild(option);
            }
            document.body.appendChild(list);
            input.setAttribute('list', list.id);
            byLabel = new Map();
            for (const [iri, label] of names.map) {
                if (names.own(iri) && label && !byLabel.has(label)) byLabel.set(label, iri);
            }
        }

        const args = () => ({ text: api.text(), quad, origin: api.origin() });
        const tryCommit = () => {
            let next = null;
            if (kind === 'literal') {
                next = commitLiteral({ ...args(), value: input.value });
                if (next == null) api.notify('Values cannot contain ] or a newline', 'error');
            } else {
                const iri = resolveObjectInput(input.value, api.context(), byLabel);
                next = iri && commitObject({ ...args(), iri });
                if (next == null) api.notify('Enter a CURIE, IRI, or known name', 'error');
            }
            if (next == null) return false;
            api.apply(next);
            return true;
        };
        const onScroll = () => cleanup();
        const cleanup = () => {
            input.remove();
            list?.remove();
            removeEventListener('scroll', onScroll, true);
            if (session?.input === input) session = null;
        };
        input.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') { e.preventDefault(); if (tryCommit()) cleanup(); }
            else if (e.key === 'Escape') cleanup();
            else e.stopPropagation();
        });
        input.addEventListener('blur', () => {
            if (session?.input !== input) return;
            tryCommit();
            cleanup();
        });
        addEventListener('scroll', onScroll, { capture: true, passive: true });
        document.body.appendChild(input);
        input.focus();
        input.select();
        session = { input, cleanup };
    };

    root.addEventListener('click', (event) => {
        if (session) return;
        if (event.target.closest('a')) return; // links keep navigating
        const el = event.target.closest('.cell-value[data-q]');
        if (!el) return;
        const quad = api.sources()[Number(el.dataset.q)];
        if (quad) start(el, quad);
    });
}
