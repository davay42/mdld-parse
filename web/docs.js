// Documents as editable slots in localStorage — a tiny flat filesystem. Zero deps.
import { parse } from '../src/parse.js';
import { validate } from '../src/index.js';
import { createNames, T } from './names.js';

const INDEX = 'mdld-docs';          // [{ id, title, comment, example? }]
const LAST = 'mdld-doc-last';
const LEGACY = 'mdld-playground-code';
const key = (id) => `mdld-doc:${id}`;

// Falls back to memory when storage is blocked; `persistent` says which
const memory = new Map();
const get = (k) => { try { return localStorage.getItem(k) ?? memory.get(k) ?? null; } catch { return memory.get(k) ?? null; } };
const put = (k, v) => {
    try { localStorage.setItem(k, v); memory.delete(k); return true; }
    catch { memory.set(k, v); return false; }
};
const drop = (k) => { memory.delete(k); try { localStorage.removeItem(k); } catch { /* unavailable */ } };

/** How many flags of each severity a parse result carries. */
export function countFlags({ quads, context }) {
    const counts = {};
    try {
        const { violations = [], illTyped = [] } = validate({ quads, context });
        for (const v of violations) {
            const level = v.severity?.value.split('#').pop().toLowerCase() || 'violation';
            counts[level] = (counts[level] || 0) + 1;
        }
        if (illTyped.length) counts['ill-typed'] = illTyped.length;
    } catch { /* no usable shapes */ }
    return counts;
}

/** What a document card shows: its primary subject and what the graph holds.
 *  Pass `flags` when already counted. */
export function describe(text, result, flags) {
    try {
        result ??= parse({ text });
        const { quads, context, primary = {}, primarySubject } = result;
        const names = createNames(quads, context);
        const title = names.titleLiteral(primarySubject)?.value;
        const comment = quads.find(q => q.subject.value === primarySubject
            && q.predicate.value === T.comment && q.object.termType === 'Literal')?.object.value;
        return {
            title: title || heading(text), comment: comment || '',
            subject: primarySubject ? names.curie(primarySubject) : '',
            type: primary.type ? names.name(primary.type) : '',
            quads: quads.length, flags: flags ?? countFlags(result),
        };
    } catch {
        return { title: heading(text), comment: '', subject: '', type: '', quads: 0, flags: {} };
    }
}

function heading(text) {
    const line = text.split('\n').find(l => l.startsWith('#'));
    return line?.replace(/^#+\s*/, '').split('{')[0].trim() || 'Untitled';
}

const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

export const docs = {
    list() {
        try { return JSON.parse(get(INDEX)) || []; } catch { return []; }
    },
    read: (id) => get(key(id)),
    /** @returns false when the text could not be stored durably */
    write: (id, text) => put(key(id), text),
    key,
    index: INDEX,
    get last() { return get(LAST); },
    set last(id) { put(LAST, id); },
    describe(id, meta) {
        const list = docs.list();
        const doc = list.find(d => d.id === id);
        if (!doc || Object.keys(meta).every(k => JSON.stringify(doc[k]) === JSON.stringify(meta[k]))) return false;
        Object.assign(doc, meta);
        put(INDEX, JSON.stringify(list));
        return true;
    },
    add(text, { example, first = false } = {}) {
        const doc = { id: newId(), ...describe(text), ...(example && { example }) };
        put(key(doc.id), text);
        const list = docs.list();
        first ? list.unshift(doc) : list.push(doc);
        put(INDEX, JSON.stringify(list));
        return doc.id;
    },
    remove(id) {
        put(INDEX, JSON.stringify(docs.list().filter(d => d.id !== id)));
        drop(key(id));
    },
    /** Examples whose slot has been deleted. */
    missing(examples) {
        const have = new Set(docs.list().map(d => d.example));
        return Object.keys(examples).filter(name => !have.has(name));
    },
    restore(examples) {
        for (const name of docs.missing(examples)) docs.add(examples[name], { example: name });
    },
    /** First visit: one slot per example, plus whatever was in the old single editor. */
    init(examples, preferred) {
        if (get(INDEX) !== null) return docs.list().some(d => d.id === docs.last) ? docs.last : docs.list()[0]?.id;
        put(INDEX, '[]');
        docs.restore(examples);
        const old = get(LEGACY);
        const same = Object.keys(examples).find(name => examples[name] === old);
        let active = docs.list().find(d => d.example === (same || preferred))?.id;
        if (old?.trim() && !same) active = docs.add(old, { first: true });
        // forget the old key only once its text is safely stored again
        if (old !== null && put(INDEX, get(INDEX))) drop(LEGACY);
        return active;
    },
};
