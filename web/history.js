// Document history: one MD-LD file per document, holding a pool of every line it
// has had and, per snapshot, the numbers of its lines. Gzipped in IndexedDB. Zero deps.
import { parse } from '../src/parse.js';
import { evaluate } from '../src/evaluate.js';

const NS = 'tag:mdld.js.org,2026:history:';
const PURGE = 'mdld-history-purge';          // deletions not yet confirmed

// ── The file ─────────────────────────────────────────────────────────
const ranges = (ids) => {                    // [0,1,2,4] → "0-2 4"
    const out = [];
    for (let i = 0, j; i < ids.length; i = j) {
        for (j = i + 1; ids[j] === ids[j - 1] + 1; j++);
        out.push(j - i > 1 ? `${ids[i]}-${ids[j - 1]}` : `${ids[i]}`);
    }
    return out.join(' ');
};
const unrange = (text) => text.split(' ').flatMap(part => {
    const [a, b = a] = part.split('-').map(Number);
    return Array.from({ length: b - a + 1 }, (_, i) => a + i);
});

/** @param h {{ pool: string[], snaps: {at: string, ids: number[], size: number, sha: string}[] }} */
export function encode({ pool, snaps }) {
    const text = pool.join('\n');
    // a fence longer than any the pooled lines could close it with
    const fence = '`'.repeat(Math.max(3, ...(text.match(/^`+/gm) ?? []).map(m => m.length)) + 1);
    const field = (name, type) => `### ${name} {=h:p-${name} .sh:PropertyShape}
[h:${name}] {+h:${name} ?sh:path} [${name}] {sh:name} [1] {sh:minCount ^^xsd:integer} [1] {sh:maxCount ^^xsd:integer}${type ?? ''}
`;
    return `[h] <${NS}>
[sh] <http://www.w3.org/ns/shacl#>

# Document history {=h:doc .h:History label}

A snapshot is the lines of the pool named by its numbers ("0-2 4" is lines 0, 1, 2 and 4,
counting from 0), joined by newlines. Recover without the app: gunzip, then follow that rule.

${snaps.map((s, i) => `## ${s.at} {=h:s${i + 1} .h:Snapshot label}

[${i + 1}] {h:n ^^xsd:integer} [${s.at}] {h:at} [${s.size}] {h:size ^^xsd:integer} [${ranges(s.ids)}] {h:lines} [${s.sha}] {h:sha} [${i ? snaps[i - 1].sha : 'first'}] {h:prev}
`).join('\n')}
## Line pool {=h:pool .h:Pool label}

${fence}text {h:text}
${text}
${fence}

## Shape {=h:SnapshotShape .sh:NodeShape}

[h:Snapshot] {+h:Snapshot ?sh:targetClass}
${['n', 'at', 'size', 'lines', 'sha', 'prev'].map(n => `[${n}] {+h:p-${n} ?sh:property}`).join(' ')}

${['n', 'at', 'size', 'lines', 'sha', 'prev'].map(n => field(n)).join('\n')}`;
}

/** Read a history file back through its own shape, checking the chain. */
export function decode(md) {
    const { quads, context } = parse({ text: md });
    const found = evaluate({ quads, context }).records[`${NS}SnapshotShape`] ?? {};
    const pool = quads.find(q => q.subject.value === `${NS}pool` && q.predicate.value === `${NS}text`)?.object.value;
    const snaps = Object.values(found).sort((a, b) => a.n - b.n)
        .map(r => ({ at: r.at, ids: unrange(String(r.lines)), size: Number(r.size), sha: r.sha, prev: r.prev }));
    if (pool === undefined || snaps.some((s, i) => s.prev !== (i ? snaps[i - 1].sha : 'first'))) {
        throw new Error('This history is damaged: its chain does not hold');
    }
    return { pool: pool.split('\n'), snaps };
}

export const sha = async (text) => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text)))]
    .map(b => b.toString(16).padStart(2, '0')).join('');

/** Add a state to a decoded history; false when it is the latest one already. */
export async function append(history, text, at = new Date()) {
    const hash = await sha(text);
    if (history.snaps.at(-1)?.sha === hash) return false;
    const where = new Map(history.pool.map((line, i) => [line, i]));
    if (!history.snaps.length) { history.pool = []; where.clear(); }
    const ids = text.split('\n').map(line => where.get(line) ?? (where.set(line, history.pool.length), history.pool.push(line) - 1));
    history.snaps.push({ at: at.toISOString(), ids, size: new TextEncoder().encode(text).length, sha: hash });
    return true;
}

export const textOf = (history, i) => history.snaps[i].ids.map(n => history.pool[n]).join('\n');

/** Merge a decoded foreign history into state (mutated); returns snaps added.
 *  Pools union — local lines keep their indices — and snapshots sort by time.
 *  sha covers text, not storage, so foreign snaps re-chain cleanly on encode. */
export function mergeHistory(state, foreign) {
    if (!state.snaps.length) state.pool = [];
    const where = new Map(state.pool.map((line, i) => [line, i]));
    const remap = foreign.pool.map(line => where.get(line) ?? (where.set(line, state.pool.length), state.pool.push(line) - 1));
    const seen = new Set(state.snaps.map(s => `${s.at} ${s.sha}`));
    const merged = [...state.snaps, ...foreign.snaps
        .filter(s => !seen.has(`${s.at} ${s.sha}`))
        .map(s => ({ at: s.at, ids: s.ids.map(n => remap[n]), size: s.size, sha: s.sha }))]
        .sort((a, b) => a.at.localeCompare(b.at) || a.sha.localeCompare(b.sha));
    const added = merged.length - state.snaps.length;
    if (added) state.snaps = merged;
    return added;
}

const pipe = async (data, through) => new Uint8Array(await new Response(new Blob([data]).stream().pipeThrough(through)).arrayBuffer());
export const pack = (history) => pipe(encode(history), new CompressionStream('gzip'));
export const unpack = async (gz) => decode(new TextDecoder().decode(await pipe(gz, new DecompressionStream('gzip'))));

// ── The store: one record per document, { id, gz, list } ─────────────
let opened;
const db = () => opened ??= new Promise((done, fail) => {
    const request = indexedDB.open('mdld-history', 1);
    request.onupgradeneeded = () => request.result.createObjectStore('docs', { keyPath: 'id' });
    request.onsuccess = () => done(request.result);
    request.onerror = () => { opened = null; fail(request.error); };
});
const run = async (mode, work) => {
    const tx = (await db()).transaction('docs', mode);
    const request = work(tx.objectStore('docs'));
    return new Promise((done, fail) => {
        tx.oncomplete = () => done(request.result);
        tx.onabort = tx.onerror = () => fail(tx.error);
    });
};

// writes to one document happen one at a time, across tabs where possible
const queues = new Map();
const inTurn = (id, work) => {
    const locked = () => globalThis.navigator?.locks ? navigator.locks.request(`mdld-history:${id}`, work) : work();
    const next = (queues.get(id) ?? Promise.resolve()).then(locked);
    queues.set(id, next.catch(() => { }));
    return next;
};

const pending = () => { try { return JSON.parse(localStorage.getItem(PURGE)) || []; } catch { return []; } };
const remember = (ids) => { try { localStorage.setItem(PURGE, JSON.stringify(ids)); } catch { /* full */ } };

// the last file read or written, so saving does not parse it again
let cache = null;

export const history = {
    /** Keep this state, unless it is the latest one already.
     *  `sig` is optional app-level metadata (tier hashes) stored on the
     *  snapshot's list entry — derived data, never part of the .md file. */
    add: (id, text, at, sig) => inTurn(id, async () => {
        if (!text.trim()) return false;
        const record = await run('readonly', s => s.get(id));
        // a damaged record is never overwritten: it may still be recovered by hand
        const known = record && cache?.id === id && cache.stamp === record.stamp;   // no other tab wrote since
        const state = known ? cache.state : record ? await unpack(record.gz) : { pool: [], snaps: [] };
        cache = null;
        const stamp = record?.stamp ?? crypto.randomUUID();
        if (!await append(state, text, at)) { cache = { id, stamp, state }; return false; }
        if (sig) state.snaps.at(-1).sig = sig;
        const gz = await pack(state);
        const list = state.snaps.map(({ at, size, sig }) => ({ at, size, sig }));
        const next = crypto.randomUUID();
        await run('readwrite', s => s.put({ id, gz, list, stamp: next }));
        cache = { id, stamp: next, state };
        return true;
    }),
    /** The timeline, without decompressing anything. */
    list: async (id) => (await run('readonly', s => s.get(id)))?.list ?? [],
    ids: () => run('readonly', s => s.getAllKeys()),
    /** The text of one snapshot, verified against its hash. */
    async read(id, at) {
        const state = await unpack((await run('readonly', s => s.get(id))).gz);
        const i = state.snaps.findIndex(s => s.at === at);
        const text = textOf(state, i);
        if (await sha(text) !== state.snaps[i].sha) throw new Error('This snapshot is damaged: its hash does not match');
        return text;
    },
    /** Merge a history file (as written by encode()) into this document's record.
     *  Snapshot hashes cover text, not storage, so foreign snapshots join the
     *  chain cleanly: pools union, snaps sort by time, identical moments dedupe. */
    importFile: (id, md) => inTurn(id, async () => {
        const foreign = decode(md);                    // throws on a damaged chain
        const record = await run('readonly', s => s.get(id));
        const state = record ? await unpack(record.gz) : { pool: [], snaps: [] };
        const added = mergeHistory(state, foreign);
        if (!added) return 0;
        const gz = await pack(state);
        const list = state.snaps.map(({ at, size }) => ({ at, size }));
        const stamp = crypto.randomUUID();
        await run('readwrite', s => s.put({ id, gz, list, stamp }));
        cache = { id, stamp, state };
        return added;
    }),
    /** Every state as a plain file, and the history file itself. */
    async files(id, name) {
        const record = await run('readonly', s => s.get(id));
        if (!record) return [];
        const state = await unpack(record.gz);
        const stamp = (at) => {
            const d = new Date(at), two = (n) => String(n).padStart(2, '0');
            return `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}T${two(d.getHours())}-${two(d.getMinutes())}-${two(d.getSeconds())}`;
        };
        const used = new Map();
        return [...state.snaps.map((s, i) => {
            const at = stamp(s.at), n = (used.get(at) ?? 0) + 1;
            used.set(at, n);
            return { name: `${name}-snapshot-${at}${n > 1 ? `-${n}` : ''}.md`, text: textOf(state, i) };
        }), { name: 'history.md', text: encode(state) }];
    },
    /** Delete for good. Noted first, so a closed tab finishes the job next time. */
    async drop(...ids) {
        remember([...new Set([...pending(), ...ids])]);
        for (const id of ids) {
            await inTurn(id, () => run('readwrite', s => s.delete(id)));
            remember(pending().filter(x => x !== id));
        }
    },
    finish: () => history.drop(...pending()),
};
