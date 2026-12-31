// Backup and migration: the workspace as a zip of plain Markdown. Zero deps.
import { docs } from './docs.js';
import { zip, unzip, fileNames, mark } from './zip.js';

const MANIFEST = 'mdld-workspace.json';   // identity and order, for another device
const RECORD = 'mdld-backup';             // { at, how, marks: { id: fingerprint } }
const MARKDOWN = /\.(md|markdown|mdld|txt)$/i;

export function pack(when = new Date()) {
    const list = docs.list(), names = fileNames(list);
    const texts = list.map(d => docs.read(d.id) ?? '');
    const manifest = {
        format: 'mdld-workspace', version: 1, saved: when.toISOString(), active: docs.last,
        documents: list.map((d, i) => ({ file: names[i], id: d.id, example: d.example, path: d.path })),
    };
    const files = [...list.map((d, i) => ({ name: names[i], text: texts[i] })), { name: MANIFEST, text: JSON.stringify(manifest, null, 1) }];
    return {
        blob: zip(files, when),
        name: `mdld-workspace-${when.toISOString().slice(0, 10)}.zip`,
        marks: Object.fromEntries(list.map((d, i) => [d.id, mark(texts[i])])),
    };
}

/**
 * Hand the zip over, preferring a way that confirms it arrived.
 * Must be called from a tap. @returns 'saved' | 'shared' | 'downloaded' | null (cancelled)
 */
export async function deliver(blob, name, type = 'application/zip', ext = '.zip') {
    try {
        if (window.showSaveFilePicker) {
            const handle = await showSaveFilePicker({ suggestedName: name, types: [{ accept: { [type]: [ext] } }] });
            const out = await handle.createWritable();
            await out.write(blob);
            await out.close();
            return 'saved';
        }
        const file = new File([blob], name, { type });
        if (matchMedia('(pointer: coarse)').matches && navigator.canShare?.({ files: [file] })) {
            await navigator.share({ files: [file] });
            return 'shared';
        }
    } catch (error) {
        if (error.name === 'AbortError') return null;   // nothing was saved: say nothing was
    }
    const url = URL.createObjectURL(blob);
    Object.assign(document.createElement('a'), { href: url, download: name }).click();
    setTimeout(() => URL.revokeObjectURL(url), 30000);
    return 'downloaded';
}

export function recordBackup(how, marks) {
    try { localStorage.setItem(RECORD, JSON.stringify({ at: Date.now(), how, marks })); } catch { /* full: status stays honest */ }
}

/** The last backup, and how many documents it does not hold as they are now. */
export function backupStatus() {
    let last = null;
    try { last = JSON.parse(localStorage.getItem(RECORD)); } catch { /* none */ }
    const list = docs.list();
    const changed = list.filter(d => last?.marks[d.id] !== mark(docs.read(d.id) ?? '')).length;
    return { at: last?.at ?? null, how: last?.how, changed, total: list.length };
}

/** Compare a zip with what is here; changes nothing. */
export async function plan(blob, seeds = {}) {
    let files = (await unzip(blob)).filter(f => !f.name.split('/').some(p => p.startsWith('.') || p === '__MACOSX'));
    // a re-zipped folder wraps everything in one directory
    const root = files[0]?.name.match(/^[^/]+\//)?.[0];
    if (root && files.every(f => f.name.startsWith(root))) files = files.map(f => ({ ...f, name: f.name.slice(root.length) }));
    let manifest = null;
    try {
        const found = JSON.parse(files.find(f => f.name === MANIFEST)?.text ?? 'null');
        if (found?.format === 'mdld-workspace') manifest = found;
    } catch { /* plain files then */ }
    const meta = new Map((manifest?.documents ?? []).map((d, i) => [d.file, { ...d, order: i }]));

    const list = docs.list(), names = fileNames(list);
    const texts = new Map(list.map(d => [d.id, (docs.read(d.id) ?? '')]));
    const have = new Set(texts.values());
    const result = { saved: manifest?.saved ?? null, active: manifest?.active, add: [], update: [], differ: [], same: [] };
    const taken = new Set();
    for (const file of files.filter(f => MARKDOWN.test(f.name)).sort((a, b) => (meta.get(a.name)?.order ?? 1e9) - (meta.get(b.name)?.order ?? 1e9))) {
        const text = file.text.replace(/\r\n?/g, '\n');
        const info = meta.get(file.name) ?? {};
        // the same document: by identity, by example, or (plain zips) by path
        const mine = list.find(d => !taken.has(d.id) && (manifest
            ? d.id === info.id || (info.example && d.example === info.example)
            : names[list.indexOf(d)] === file.name));
        const entry = { text, id: info.id, example: info.example, path: manifest ? info.path : file.name };
        if (mine) taken.add(mine.id);
        if (mine && texts.get(mine.id) === text) result.same.push({ ...entry, target: mine.id });
        else if (mine) {
            // an example nobody touched holds no work of yours: just bring it up to date
            const pristine = mine.example && texts.get(mine.id) === seeds[mine.example];
            result[pristine ? 'update' : 'differ'].push({ ...entry, target: mine.id, title: mine.title });
        } else if (have.has(text)) result.same.push(entry);
        else { result.add.push(entry); have.add(text); }
    }
    return result;
}

/**
 * Carry a plan out. 'both' adds the backup's version beside yours;
 * 'backup' takes it over, keeping yours in the document's history.
 */
export function apply(found, choice = 'both') {
    const done = { added: 0, updated: 0, unsaved: 0, open: null };
    const add = (e) => {
        const id = docs.add(e.text, { id: e.id, example: e.example, path: e.path });
        done.added++;
        if (!docs.stored(id)) done.unsaved++;
        return id;
    };
    const replace = (e) => {
        docs.replace(e.target, e.text);
        done.updated++;
        if (!docs.stored(e.target)) done.unsaved++;
        return e.target;
    };
    const opened = new Map();
    for (const e of found.add) opened.set(e.id, add(e));
    for (const e of found.update) opened.set(e.id, replace(e));
    for (const e of found.differ) opened.set(e.id, choice === 'backup' ? replace(e) : add({ ...e, example: undefined }));
    for (const e of found.same) opened.set(e.id, e.target);
    done.open = opened.get(found.active) ?? null;
    return done;
}
