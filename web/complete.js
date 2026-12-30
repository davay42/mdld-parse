// The writing bar: who you are describing, and what you can say next. One fixed
// row, contents follow the caret; nothing is inserted unless asked. Zero deps.
import { parse } from '../src/parse.js';
import { scanInlineCarriers, detectHeading, detectList, detectBlockquote } from '../src/tokenizers.js';
import { createNames, T } from './names.js';

const MARKERS = ['=', '+', '?', '!', '.'];
const PROBE = 'urn:mdld-probe:p';
// What each position takes, told apart by the shape of the graph, not by meaning
const ROLE = { '=': 'node', '+': 'node', '?': 'link', '!': 'link', '.': 'class', '': 'value' };
const CORE = { link: ['seeAlso', 'member', 'subClassOf'], value: ['label', 'comment'], class: ['Class', 'Container'] };

/** Where the caret is: in prose, or in an annotation after a marker or between tokens. Pure. */
export function contextAt(text, caret) {
    const before = text.slice(0, caret);
    if ((before.match(/^\s*(```|~~~)/gm)?.length ?? 0) % 2) return { mode: 'code' };
    const line = before.slice(before.lastIndexOf('\n') + 1);
    const open = line.lastIndexOf('{');
    if (open < 0 || line.indexOf('}', open) >= 0) return { mode: 'prose' };
    const word = line.slice(open + 1).match(/[^\s{]*$/)[0];
    const from = caret - word.length;
    const to = caret + text.slice(caret).match(/^[^\s{}]*/)[0].length;
    const bare = word.replace(/^-/, '');                 // -x removes; same vocabulary
    const sigil = MARKERS.find(m => bare.startsWith(m)) ?? '';
    return { mode: 'annotation', sigil, token: bare.slice(sigil.length), space: word === '', from, to };
}

const lineAt = (text, caret) => {
    const start = text.lastIndexOf('\n', caret - 1) + 1;
    const end = text.indexOf('\n', caret);
    const line = text.slice(start, end < 0 ? text.length : end);
    return { start, line, col: caret - start };
};

/**
 * Where `{ }` belongs for a caret in prose: after the carrier it sits in, never
 * inside it. Carriers are found by the parser's own scanners. Pure.
 * @returns { at, insert, back } — insert is '' when braces already exist there
 */
export function annotationPlace(text, caret) {
    const { start, line, col } = lineAt(text, caret);
    const braces = (at, space) => ({ at: start + at, insert: space ? ' {}' : '{}', back: 1 });
    const inside = (close) => ({ at: start + close, insert: '', back: 0 });

    // inline: [span] **strong** _emphasis_ `code` links
    const carrier = scanInlineCarriers(line, 0).find(c => c.range[0] < col && col <= c.range[1]);
    if (carrier) {
        if (carrier.attrs) return inside(carrier.range[1] - 1);
        return braces(carrier.range[1], carrier.type === 'span');
    }
    // a pair still empty
    const empty = ['**', '__', '_', '`'].find(m => line.slice(0, col).endsWith(m) && line.startsWith(m, col));
    if (empty) return braces(col + empty.length, false);

    // block: a heading, list item or quote takes its annotation at the end
    if (detectHeading(line) || detectList(line) || detectBlockquote(line)) {
        const body = line.trimEnd();
        if (body.endsWith('}') && body.includes('{')) return inside(body.length - 1);
        return body === line ? braces(line.length, true) : braces(body.length + 1, false);
    }
    // a paragraph has no carrier of its own: right here
    return braces(col, line[col - 1] === ']');
}

/** The subject the parser holds at the end of the caret's line. Pure. */
export function subjectAt(text, caret) {
    let end = text.indexOf('\n', caret);
    if (end < 0) end = text.length;
    try {
        const { quads } = parse({ text: `${text.slice(0, end)}\n\n[x] {${PROBE}}\n` });
        return quads.find(q => q.predicate.value === PROBE)?.subject.value ?? null;
    } catch { return null; }
}

/** Terms of a document by role, with what ranking needs. Pure. */
export function vocabulary(quads) {
    const roles = { node: new Map(), link: new Map(), value: new Map(), class: new Map() };
    const described = new Set(), types = new Map(), uses = new Map();
    const count = (role, iri) => roles[role].set(iri, (roles[role].get(iri) ?? 0) + 1);
    const put = (map, key, value) => (map.get(key) ?? map.set(key, new Set()).get(key)).add(value);
    for (const { subject: s, predicate: p, object: o } of quads) {
        if (s.termType === 'NamedNode') { count('node', s.value); described.add(s.value); }
        if (p.value === T.type) { count('class', o.value); put(types, s.value, o.value); continue; }
        put(uses, s.value, p.value);
        if (o.termType === 'Literal') count('value', p.value);
        else {
            count('link', p.value);
            if (o.termType === 'NamedNode') count('node', o.value);
        }
    }
    return { roles, described, types, uses };
}

/**
 * Ranking: each rule scores a term, earlier rules outweigh later ones, and
 * ties fall back to use count. Add a rule to extend it.
 */
export const RANKS = [
    // declaring: what is referred to but not yet described comes first
    (iri, at) => at.sigil === '=' && !at.voc.described.has(iri),
    // predicates: what others of the same class already say
    (iri, at) => (at.role === 'link' || at.role === 'value') && at.peers.has(iri),
];

/**
 * What can be written here. Pure.
 * Empty word: prefixes, '#' and the core words. After `prefix:` or '#': terms.
 * A finished term returns null: something else may follow it.
 * @returns [{ insert, label, part }] — part marks a prefix or '#', not yet a term
 */
export function suggest({ sigil, token, voc, names, subject, prefixes }) {
    const role = ROLE[sigil];
    const curie = (iri) => names.curie(iri).replace(/^rdfs:/, '');   // the default vocabulary
    const mine = voc.types.get(subject) ?? new Set();
    const peers = new Set();
    for (const [other, classes] of voc.types) {
        if ([...classes].some(c => mine.has(c))) voc.uses.get(other)?.forEach(p => peers.add(p));
    }
    const at = { sigil, role, voc, subject, peers };
    const used = voc.roles[role];
    const terms = [...used.keys()]
        // itself, and classes it already has, are nothing to add
        .filter(iri => !(role === 'node' && iri === subject) && !(role === 'class' && mine.has(iri)))
        // this document's own parts are written '#name', below
        .filter(iri => !(role === 'node' && subject && iri.startsWith(`${subject.split('#')[0]}#`)))
        .map(iri => ({ iri, insert: curie(iri), label: names.name(iri), rank: RANKS.map(r => Number(r(iri, at))) }))
        .sort((a, b) => a.rank.map((v, i) => b.rank[i] - v).find(d => d) || used.get(b.iri) - used.get(a.iri) || a.insert.localeCompare(b.insert));
    for (const word of CORE[role] ?? []) {
        if (!terms.some(t => t.insert === word)) terms.push({ insert: word, label: word });
    }

    // '#name' is a part of the current document node
    const base = subject?.split('#')[0];
    const fragments = role === 'node' && base ? [...used.keys()]
        .filter(iri => iri.startsWith(`${base}#`) && iri !== subject)
        .map(iri => ({ insert: iri.slice(base.length), label: names.name(iri) })) : [];

    const q = token.toLowerCase();
    const starts = (t) => t.insert.toLowerCase().startsWith(q);
    const named = (t, part) => t.label.toLowerCase().includes(part);
    if (token.startsWith('#')) return fragments.filter(t => starts(t) && t.insert !== token);
    if (token.includes(':')) {
        const space = q.slice(0, q.indexOf(':') + 1), rest = q.slice(space.length);
        const found = terms.filter(t => t.insert.toLowerCase().startsWith(space)
            && (t.insert.toLowerCase().startsWith(q) || named(t, rest)));
        return found.some(t => t.insert === token) ? null : found;
    }

    const size = (p) => terms.filter(t => t.insert.startsWith(`${p}:`)).length;
    const parts = [...new Set(prefixes)].filter(p => p !== 'rdfs').sort((a, b) => size(b) - size(a))
        .map(p => ({ insert: `${p}:`, label: `${p}:`, part: true }));
    if (role === 'node' && base) parts.push({ insert: '#', label: '#', part: true });
    const words = terms.filter(t => !t.insert.includes(':'));
    if (!token) return [...parts, ...words];
    if (words.some(t => t.insert === token)) return null;
    const found = [...parts, ...words].filter(starts);
    // nothing begins so: look the word up by name instead
    return found.length ? found : terms.filter(t => named(t, q));
}

/**
 * @param api { editor, names(), open(iri), enabled() }
 */
export function writingBar(api) {
    const { editor } = api;
    const bar = document.createElement('div');
    bar.id = 'writing-bar';
    bar.setAttribute('role', 'toolbar');
    bar.setAttribute('aria-label', 'Annotation helpers');
    bar.innerHTML = '<button type="button" class="wb-subject"><span></span></button><div class="wb-row"></div>';
    document.body.append(bar);
    const [who, row] = bar.children;

    let caret = 0, state = { mode: 'prose' }, shown = '', first = null, subject = null, subjectKey = '', timer = 0, seen = null;

    // Offsets are into the editor's plain text
    const offsetOf = (node, at) => {
        const range = document.createRange();
        range.selectNodeContents(editor);
        range.setEnd(node, at);
        return range.toString().length;
    };
    const pointAt = (offset) => {
        const walker = document.createTreeWalker(editor, NodeFilter.SHOW_TEXT);
        let node, last = null;
        while ((node = walker.nextNode())) {
            if (offset <= node.length) return [node, offset];
            offset -= node.length;
            last = node;
        }
        return last ? [last, last.length] : [editor, 0];
    };
    const selection = () => {
        const s = getSelection();
        if (!s.rangeCount || !editor.contains(s.anchorNode) || !editor.contains(s.focusNode)) return null;
        const a = offsetOf(s.anchorNode, s.anchorOffset), b = offsetOf(s.focusNode, s.focusOffset);
        return [Math.min(a, b), Math.max(a, b)];
    };

    /** Replace [start, end) as typing would (undo works); caret lands `back` chars before the end. */
    function type(start, end, text, back = 0) {
        editor.focus({ preventScroll: true });
        const s = getSelection();
        s.setBaseAndExtent(...pointAt(start), ...pointAt(end));
        document.execCommand('insertText', false, text);
        if (back) s.collapse(...pointAt(start + text.length - back));
        update();
    }

    // The document without the word being typed, so it never suggests itself
    function reading(text) {
        const rest = text.slice(0, state.from) + text.slice(state.to);
        const key = `${state.from} ${rest}`;
        if (seen?.key === key) return seen;
        let quads = [], context = {};
        try { ({ quads, context } = parse({ text: rest })); } catch { /* half-written */ }
        delete context['@vocab'];
        const declared = [...rest.matchAll(/^\[([\w-]+)\]\s*<[^>\n]*>/gm)].map(m => m[1]);
        const names = createNames(quads, context);
        const used = [...new Set(quads.flatMap(q => [q.subject, q.predicate.value === T.type ? q.object : q.predicate, q.object]))]
            .filter(t => t.termType === 'NamedNode')
            .map(t => names.curie(t.value).match(/^([\w-]+):(?!\/\/)/)?.[1])
            .filter(p => p && p in context);
        return seen = { key, names, voc: vocabulary(quads), prefixes: [...declared, ...used], subject: subjectAt(rest, state.from) };
    }

    /** Markdown's own carriers, typed for you: phone keyboards bury them */
    function prose(text) {
        const caretTo = (at) => { editor.focus({ preventScroll: true }); getSelection().collapse(...pointAt(at)); update(); };
        const wrap = (open, close) => ([a, b]) => {
            if (a !== b) {
                const words = text.slice(a, b).trimEnd();        // double-click takes the space too
                return type(a, a + words.length, `${open}${words}${close}`);
            }
            // tapped again before the closer: step out
            const { line, col } = lineAt(text, b);
            if (line.startsWith(close, col) && (line.slice(0, col).split(open).length - 1) % 2) return caretTo(b + close.length);
            const gap = open === '_' && /\w/.test(text[a - 1] ?? '') ? ' ' : '';   // a_b is not emphasis
            type(a, b, `${gap}${open}${close}`, close.length);
        };
        const { line, col } = lineAt(text, caret);
        const before = line.slice(0, col);
        // block carriers exist only at the very start of a line
        const block = (show, title, insert) => ({ show, title, run: ([, b]) => type(b, b, insert) });
        const starts = [];
        if (col === 0) {
            starts.push(block('#', 'Heading', line.startsWith('#') ? '#' : '# '), block('-', 'List item', '- '), block('>', 'Quote', '> '));
        } else if (/^#{1,5} ?$/.test(before)) {
            starts.push({ show: '#', title: 'Deeper heading', run: ([, b]) => {
                const depth = before.trimEnd().length;
                const at = b - before.length + depth;
                type(at, at, '#');
                getSelection().collapse(...pointAt(b + 1));
                update();
            } });
        }
        return [
            { show: '[ ]', title: 'Mark the selection, ready to annotate', run: ([a, b]) => a === b
                ? wrap('[', ']')([a, b]) : type(a, b, `[${text.slice(a, b)}] {}`, 1) },
            { show: '{ }', title: 'Annotate', run: ([, b]) => {
                const place = annotationPlace(text, b);
                if (place.insert) type(place.at, place.at, place.insert, place.back);
                else caretTo(place.at);
            } },
            ...starts,
            { show: '**', title: 'Bold', run: wrap('**', '**') },
            { show: '_ _', title: 'Italic', run: wrap('_', '_') },
            { show: '` `', title: 'Code', run: wrap('`', '`') },
        ];
    }

    function chips() {
        const text = editor.value;
        if (state.mode === 'code') return [];
        if (state.mode === 'prose') return prose(text);
        const markers = () => MARKERS.map(m => ({ show: m, title: `Add ${m}`, run: ([a, b]) =>
            type(a, b, /[{\s]/.test(text[a - 1] ?? '{') ? m : ` ${m}`) }));
        const terms = () => {
            const found = suggest({ ...state, ...reading(text) });
            const { from, token } = state;
            return found?.slice(0, 30).map(t => ({
                show: t.label, hint: t.label === t.insert ? '' : t.insert, term: true, part: t.part,
                // replace the whole word, keeping its marker
                run: () => {
                    const word = text.slice(from, state.to);
                    type(from + word.length - word.replace(/^-?[=+?!.]?/, '').length, state.to, t.insert);
                },
            }));
        };
        // a fresh place takes a marker, or a plain property
        if (state.space) return [...markers(), ...terms()];
        if (/^(\^|@)/.test(state.token)) return [];
        return terms() ?? markers();
    }

    function render() {
        const list = chips();
        first = list[0]?.term && state.token ? list[0] : null;
        const key = list.map(c => `${c.show} ${c.hint ?? ''}`).join('|');
        if (key === shown) { row.list = list; return; }   // same chips: leave the DOM alone
        shown = key;
        row.list = list;
        // move only when the kind of offer changes, never on each letter
        const kind = `${state.mode}${state.sigil ?? ''}${list[0]?.term ? (list[0].part ? 'p' : 't') : ''}`;
        if (kind !== row.dataset.kind && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
            row.animate?.([{ opacity: 0, translate: '0 .4rem' }, { opacity: 1, translate: '0 0' }], { duration: 180, easing: 'cubic-bezier(.22,1,.36,1)' });
        }
        row.dataset.kind = kind;
        row.replaceChildren(...list.map((chip, i) => {
            const button = document.createElement('button');
            button.type = 'button';
            button.dataset.i = i;
            button.className = !chip.term ? 'wb-mark' : chip.part ? 'wb-term wb-part' : 'wb-term';
            button.textContent = chip.show;
            if (chip.title) button.title = button.ariaLabel = chip.title;
            if (chip.hint) button.append(Object.assign(document.createElement('small'), { textContent: chip.hint }));
            return button;
        }));
        row.scrollLeft = 0;
    }

    function nameSubject() {
        const text = editor.value;
        const lineEnd = text.indexOf('\n', caret);
        const key = text.slice(0, lineEnd < 0 ? text.length : lineEnd);
        if (key !== subjectKey) { subjectKey = key; subject = subjectAt(text, caret); }
        who.firstChild.textContent = subject ? api.names().name(subject) : 'no subject';
        who.classList.toggle('none', !subject);
        who.title = subject ?? 'Nothing here to describe yet';
    }

    function update() {
        const on = api.enabled();
        bar.hidden = !on;
        if (!on) return;
        const at = selection();
        if (at) caret = at[1];
        state = contextAt(editor.value, caret);
        render();
        clearTimeout(timer);
        timer = setTimeout(nameSubject, 120);   // the last name stays until the next is known
    }

    // Keep the caret, and the phone keyboard, where they are
    bar.addEventListener('pointerdown', (e) => e.preventDefault());
    bar.addEventListener('mousedown', (e) => e.preventDefault());
    who.addEventListener('click', () => {
        if (!subject) return;
        if (matchMedia('(pointer: coarse)').matches) editor.blur();   // show the card, not the keyboard
        api.open(subject);
    });
    row.addEventListener('click', (e) => {
        const button = e.target.closest('[data-i]');
        if (!button) return;
        const at = selection() ?? [caret, caret];
        state = contextAt(editor.value, at[1]);
        row.list[Number(button.dataset.i)]?.run(at);
    });
    // Tab accepts only once a term has been started; otherwise it indents as before
    editor.addEventListener('keydown', (e) => {
        if (e.key !== 'Tab' || e.shiftKey || e.ctrlKey || e.metaKey || e.altKey || e.isComposing) return;
        const at = selection();
        if (!at) return;
        update();
        if (!first) return;
        e.preventDefault();
        e.stopImmediatePropagation();
        first.run(at);
    }, true);
    editor.addEventListener('input', update);
    // Present while you write (or use the bar), gone while you read
    const presence = () => setTimeout(() => {
        const here = editor.contains(document.activeElement) || bar.contains(document.activeElement);
        bar.classList.toggle('on', here);
        ride();
        if (here) follow();
    });
    editor.addEventListener('focus', presence);
    editor.addEventListener('blur', presence);
    bar.addEventListener('focusout', presence);
    document.addEventListener('selectionchange', () => { if (selection()) { update(); follow(); } });

    // The caret must not hide behind the bar; scroll only when it would
    function follow() {
        requestAnimationFrame(() => {
            const s = getSelection();
            if (bar.hidden || !s.rangeCount || !editor.contains(s.focusNode)) return;
            const rect = s.getRangeAt(0).getClientRects()[0];
            const over = rect ? rect.bottom + 8 - bar.getBoundingClientRect().top : 0;
            if (over > 0) scrollBy(0, over);
        });
    }
    // iOS keeps the layout viewport under its keyboard: ride the visual one
    const viewport = window.visualViewport;
    let lift = 0, settle = 0, tallest = 0, width = 0;
    function ride() {
        if (!viewport) return;
        // A keyboard is what takes a large bite out of the tallest view seen at
        // this width; focus alone is not (Android's Back hides keys, keeps focus)
        if (innerWidth !== width) { width = innerWidth; tallest = 0; }
        const seen = viewport.height * viewport.scale;
        tallest = Math.max(tallest, innerHeight, seen);
        document.body.classList.toggle('typing', editor.contains(document.activeElement) && tallest - seen > 150);
        const next = Math.max(0, Math.round(innerHeight - viewport.height - viewport.offsetTop));
        // a big jump means things are still travelling: step out until they land
        if (Math.abs(next - lift) > 40) {
            bar.classList.add('moving');
            clearTimeout(settle);
            settle = setTimeout(() => bar.classList.remove('moving'), 180);
        }
        lift = next;
        bar.style.setProperty('--keyboard', `${next}px`);
    }
    ride();
    viewport?.addEventListener('resize', () => { ride(); follow(); });
    viewport?.addEventListener('scroll', ride);

    return { update() { subjectKey = null; update(); } };
}
