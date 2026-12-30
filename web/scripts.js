// Executable activities: prov:Activity nodes whose prov:value literal holds an
// ESM `export default function(text) => string`. Discovered from quads like
// shapes are — no registry, the document is the catalog.
//
// Categorization is computational, not declared: run the script, run it again
// on its own output, compare. f(t)===t is settled; f(f(t))===f(t) with
// f(t)!==t is exactly one step from a fixed point; anything else diverges or
// fails. Two runs per script, debounced, cached by (code, text).

const PROV = 'http://www.w3.org/ns/prov#';
const RDF_TYPE = 'http://www.w3.org/1999/02/22-rdf-syntax-ns#type';
const ACTIVITY_TYPES = new Set([`${PROV}Activity`, `${PROV}Action`]); // Action is the deprecated alias

const lit = (q) => q.object?.termType === 'Literal' ? q.object.value : null;
const named = (q) => q.object?.termType === 'NamedNode' ? q.object.value : null;

/**
 * prov:Activity/prov:Action subjects carrying a prov:value literal, with their
 * graph features (label, comment, other prov:* predicates) attached.
 * @returns {{ id, code, label, comment, features: object }}[]
 */
export function discoverScripts(quads) {
    const bySubject = new Map();
    for (const q of quads) {
        if (!bySubject.has(q.subject.value)) bySubject.set(q.subject.value, { id: q.subject.value, types: new Set(), features: {} });
        const s = bySubject.get(q.subject.value);
        if (q.predicate.value === RDF_TYPE && ACTIVITY_TYPES.has(named(q))) s.activity = true;
        else if (q.predicate.value === `${PROV}value`) s.code = lit(q);
        else if (q.predicate.value === 'http://www.w3.org/2000/01/rdf-schema#label') s.label = lit(q);
        else if (q.predicate.value === 'http://www.w3.org/2000/01/rdf-schema#comment') s.comment = lit(q);
        else s.features[q.predicate.value] = lit(q) ?? named(q);
    }
    return [...bySubject.values()]
        .filter(s => s.activity && typeof s.code === 'string' && s.code.trim())
        .map(({ id, code, label, comment, features }) => ({ id, code, label, comment, features }));
}

/**
 * Categorize one script against the current text.
 * @param {(code: string, text: string) => Promise<string>} run
 * @returns {Promise<{state: 'settled'|'one-step'|'divergent'|'runaway',
 *   result?: string, next?: string, error?: string}>}
 */
export async function categorize(run, code, text, { timeoutMs = 3000 } = {}) {
    const once = async (input) => {
        let timer;
        const timeout = new Promise((_, reject) => {
            timer = setTimeout(() => reject(new Error(`script timed out after ${timeoutMs}ms`)), timeoutMs);
        });
        try { return await Promise.race([run(code, input), timeout]); }
        finally { clearTimeout(timer); }
    };
    let first, second;
    try { first = await once(text); }
    catch (e) { return { state: 'runaway', error: e.message }; }
    if (first === text) return { state: 'settled', result: first };
    try { second = await once(first); }
    catch (e) { return { state: 'runaway', error: e.message }; }
    if (second === first) return { state: 'one-step', result: first, next: second };
    return { state: 'divergent', result: first, next: second };
}

const WORKER_CODE = `
self.onmessage = async ({ data: { id, code, text } }) => {
    const reply = (msg) => self.postMessage({ id, ...msg });
    try {
        const url = URL.createObjectURL(new Blob([code], { type: 'application/javascript' }));
        try {
            const mod = await import(url);
            if (typeof mod.default !== 'function') throw new Error('script must export default function(text)');
            const result = await mod.default(text);
            if (typeof result !== 'string') throw new Error('script must return a string, got ' + typeof result);
            reply({ ok: true, result });
        } finally { URL.revokeObjectURL(url); }
    } catch (e) { reply({ ok: false, error: e.message }); }
};`;

/**
 * Persistent worker runner — one worker, request ids, timeout kills and
 * lazily recreates. run(code, text) → Promise<string> (rejects on error).
 */
export function createRunner({ timeoutMs = 3000 } = {}) {
    let worker = null, seq = 0;
    const pending = new Map();

    const spawn = () => {
        worker = new Worker(URL.createObjectURL(new Blob([WORKER_CODE], { type: 'application/javascript' })));
        worker.onmessage = ({ data }) => {
            const p = pending.get(data.id);
            if (!p) return;
            pending.delete(data.id);
            clearTimeout(p.timer);
            data.ok ? p.resolve(data.result) : p.reject(new Error(data.error));
        };
    };

    const run = (code, text) => new Promise((resolve, reject) => {
        if (!worker) spawn();
        const id = ++seq;
        const timer = setTimeout(() => {
            pending.delete(id);
            worker.terminate();
            worker = null; // next run respawns
            reject(new Error(`script timed out after ${timeoutMs}ms`));
        }, timeoutMs);
        pending.set(id, { resolve, reject, timer });
        worker.postMessage({ id, code, text });
    });

    return { run, terminate: () => { worker?.terminate(); worker = null; pending.clear(); } };
}
