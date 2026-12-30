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
        if (api.readonly?.()) return;
        const term = quad.object;
        const kind = term.termType === 'Literal' ? 'literal'
            : term.termType === 'NamedNode' ? 'object' : null;
        if (!kind || quad.predicate.value.startsWith(SHACL)) return;

        const input = document.createElement('input');
        input.className = 'cell-edit';
        input.enterKeyHint = 'done';
        input.autocapitalize = 'off';
        input.spellcheck = false;
        input.value = kind === 'literal' ? term.value : api.names().curie(term.value);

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
        // The input is position:fixed over the cell — on scroll or keyboard
        // open (visualViewport resize) re-anchor it rather than killing the
        // session; mobile keyboards fire scroll without any real scroll intent
        const place = () => {
            const r = el.getBoundingClientRect();
            // keep the input inside the viewport — an overflowing fixed
            // element makes mobile browsers zoom out to fit it
            const w = Math.min(Math.max(r.width, 140), innerWidth - 16);
            input.style.left = `${Math.max(8, Math.min(r.left, innerWidth - w - 8))}px`;
            input.style.top = `${Math.max(8, Math.min(r.top, innerHeight - 40))}px`;
            input.style.width = `${w}px`;
            input.style.minWidth = '0';
            input.style.visibility = r.bottom < 0 || r.top > innerHeight ? 'hidden' : '';
        };
        const onViewport = () => place();
        addEventListener('scroll', onViewport, { capture: true, passive: true });
        visualViewport?.addEventListener('resize', onViewport);
        visualViewport?.addEventListener('scroll', onViewport);
        const cleanup = () => {
            input.remove();
            list?.remove();
            removeEventListener('scroll', onViewport, true);
            visualViewport?.removeEventListener('resize', onViewport);
            visualViewport?.removeEventListener('scroll', onViewport);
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
        document.body.appendChild(input);
        place();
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
