// Documents as editable slots in localStorage — a tiny flat filesystem. Zero deps.
import { parse } from '../src/parse.js';
import { validate } from '../src/index.js';
import { createNames, T } from './names.js';

const INDEX = 'mdld-docs';          // [{ id, title, comment, example? }]
const LAST = 'mdld-doc-last';
const LEGACY = 'mdld-playground-code';
const TRASH = 'mdld-trash';         // deleted slots, text kept until purged
const SNAPSHOTS = 5;                // daily history kept per document
const snapKey = (id) => `mdld-snap:${id}`;
const key = (id) => `mdld-doc:${id}`;

// Falls back to memory when storage is blocked; `persistent` says which
const memory = new Map();
const get = (k) => { try { return localStorage.getItem(k) ?? memory.get(k) ?? null; } catch { return memory.get(k) ?? null; } };
const put = (k, v) => {
    try { localStorage.setItem(k, v); memory.delete(k); return true; }
    catch { memory.set(k, v); return false; }
};
const drop = (k) => { memory.delete(k); try { localStorage.removeItem(k); } catch { /* unavailable */ } };

const json = (k) => { try { return JSON.parse(get(k)) || []; } catch { return []; } };
const today = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

/** Store, giving up the oldest history first when the browser is full. */
function store(k, v) {
    while (!put(k, v)) {
        const oldest = [...json(INDEX), ...json(TRASH)]
            .map(d => ({ id: d.id, snaps: json(snapKey(d.id)) })).filter(x => x.snaps.length)
            .sort((a, b) => a.snaps[0].at - b.snaps[0].at)[0];
        if (!oldest) return false;
        oldest.snaps.shift();
        if (!oldest.snaps.length) drop(snapKey(oldest.id));
        else if (!put(snapKey(oldest.id), JSON.stringify(oldest.snaps))) drop(snapKey(oldest.id));
    }
    return true;
}

const seen = new Map(); // id → day already snapshotted, so typing stays cheap
function snapshot(id, text, { force = false } = {}) {
    const day = today();
    if (!force && seen.get(id) === day) return;
    seen.set(id, day);
    const old = get(key(id));
    if (old === null || old === text) { if (old === text) seen.delete(id); return; }
    const snaps = json(snapKey(id));
    if (!force && snaps.some(s => s.day === day && !s.manual)) return;
    snaps.push({ day, at: Date.now(), text: old, ...(force && { manual: true }) });
    put(snapKey(id), JSON.stringify(snaps.slice(-SNAPSHOTS)));
}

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
    write(id, text) {
        snapshot(id, text);   // what the day started with
        return store(key(id), text);
    },
    stored: (id) => !memory.has(key(id)),
    history: (id) => json(snapKey(id)),
    /** Put a snapshot back; the text it replaces joins the history. */
    revert(id, at) {
        const snap = json(snapKey(id)).find(s => s.at === at);
        if (!snap) return null;
        snapshot(id, snap.text, { force: true });
        store(key(id), snap.text);
        return snap.text;
    },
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
    /** Take another text over, keeping the present one in history. */
    replace(id, text) {
        snapshot(id, text, { force: true });
        store(key(id), text);
        docs.describe(id, describe(text));
    },
    add(text, { id, example, path, first = false } = {}) {
        // an id carried from another device is kept while it is free here
        const free = id && ![...docs.list(), ...json(TRASH)].some(d => d.id === id);
        const doc = { id: free ? id : newId(), ...describe(text), ...(example && { example }), ...(path && { path }) };
        store(key(doc.id), text);
        const list = docs.list();
        first ? list.unshift(doc) : list.push(doc);
        put(INDEX, JSON.stringify(list));
        return doc.id;
    },
    remove(id) {
        const list = docs.list();
        const doc = list.find(d => d.id === id);
        if (!doc) return;
        store(TRASH, JSON.stringify([{ ...doc, deleted: Date.now() }, ...json(TRASH)]));
        put(INDEX, JSON.stringify(list.filter(d => d !== doc && d.id !== id)));
    },
    trash: () => json(TRASH),
    untrash(id) {
        const trash = json(TRASH);
        const { deleted, ...doc } = trash.find(d => d.id === id) ?? {};
        if (!deleted) return false;
        store(INDEX, JSON.stringify([...docs.list(), doc]));
        put(TRASH, JSON.stringify(trash.filter(d => d.id !== id)));
        return true;
    },
    /** Gone for good: one trashed document, or all of them. */
    purge(id) {
        const trash = json(TRASH);
        for (const d of trash) if (!id || d.id === id) { drop(key(d.id)); drop(snapKey(d.id)); }
        put(TRASH, JSON.stringify(id ? trash.filter(d => d.id !== id) : []));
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
