// Backup round trip and restore rules: node tests/backup.mjs
import assert from 'node:assert/strict';
import { deflateRawSync, crc32 } from 'node:zlib';
let store = new Map();
globalThis.localStorage = { getItem: k => store.get(k) ?? null, setItem: (k, v) => store.set(k, String(v)), removeItem: k => store.delete(k) };
const { docs } = await import('../web/docs.js');
const { pack, plan, apply, recordBackup, backupStatus } = await import('../web/backup.js');
const { unzip } = await import('../web/zip.js');

const seeds = { demo: '# Demo' };
docs.add('# Demo', { example: 'demo' });
const note = docs.add('# Note one');
const first = pack();
recordBackup('saved', first.marks);
assert.equal(backupStatus().changed, 0);
docs.write(note, '# Note one, edited');
assert.equal(backupStatus().changed, 1);
assert.equal((await unzip(first.blob)).length, 3);

// same device: the older backup never silently overwrites newer work
const kept = [];
docs.keep = (id, text) => kept.push(text);
let found = await plan(first.blob, seeds);
assert.deepEqual([found.add.length, found.differ.length, found.same.length], [0, 1, 1]);
apply(found, 'backup');
assert.equal(docs.read(note), '# Note one');
assert.equal(kept.at(-1), '# Note one, edited');

// a new device: identity and examples carry over, nothing is doubled
docs.write(docs.list().find(d => d.example).id, '# Demo, mine');
const full = pack().blob;
store = new Map();
docs.add('# Demo', { example: 'demo' });
found = await plan(full, seeds);
assert.deepEqual([found.add.length, found.update.length, found.differ.length], [1, 1, 0]);
apply(found);
assert.equal(docs.list().length, 2);
assert.ok(docs.list().some(d => d.id === note));
assert.equal((await plan(full, seeds)).same.length, 2);

// a zip repacked by another tool: deflate, one folder, no manifest
const body = Buffer.from('# Packed elsewhere'), data = deflateRawSync(body), name = Buffer.from('notes/a.md');
const local = Buffer.alloc(30), dir = Buffer.alloc(46), end = Buffer.alloc(22);
local.writeUInt32LE(0x04034b50); local.writeUInt16LE(name.length, 26);
dir.writeUInt32LE(0x02014b50); dir.writeUInt16LE(8, 10); dir.writeUInt32LE(crc32(body), 16);
dir.writeUInt32LE(data.length, 20); dir.writeUInt32LE(body.length, 24); dir.writeUInt16LE(name.length, 28);
end.writeUInt32LE(0x06054b50); end.writeUInt16LE(1, 10); end.writeUInt32LE(30 + name.length + data.length, 16);
const other = new Blob([local, name, data, dir, name, end]);
assert.deepEqual((await plan(other)).add.map(e => [e.path, e.text]), [['a.md', '# Packed elsewhere']]);
await assert.rejects(unzip(new Blob(['nonsense nonsense nonsense'])), /not a zip/);
console.log('backup: ok');
