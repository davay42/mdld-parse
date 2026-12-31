// The history file: node tests/history.mjs
import assert from 'node:assert/strict';
import { append, encode, decode, textOf, pack, unpack, sha } from '../web/history.js';

const states = [
    '# Flour {=ex:a}\nWeighs 180 g.\nKeep it dry.',
    '# Flour {=ex:a}\nWeighs 200 g.\nKeep it dry.',
    '```js\ncode [x] {=ex:b}\n```\n````\n~~~\n  spaced  \n\n\n',
    'Keep it dry.\n# Flour {=ex:a}\n\\ back `tick` ünï 🍞',
    '# Flour {=ex:a}\nWeighs 180 g.\nKeep it dry.',          // going back is a state too
];
const h = { pool: [], snaps: [] };
for (const [i, text] of states.entries()) assert.ok(await append(h, text, new Date(Date.UTC(2026, 11, 31, 12, i))));
assert.ok(!await append(h, states.at(-1)), 'the latest state is not kept twice');
const back = await unpack(await pack(h));
assert.deepEqual(back.snaps.map((_, i) => textOf(back, i)), states);
for (const s of back.snaps) assert.equal(s.sha, await sha(textOf(back, back.snaps.indexOf(s))));
assert.equal(back.pool.filter(l => l === 'Keep it dry.').length, 1, 'each line once');
assert.throws(() => decode(encode(h).replace(`[${h.snaps[0].sha}] {h:prev}`, '[0000] {h:prev}')), /chain/);
console.log('history: ok');

// ── Merge: a history file joins another document's record ────────────
const a = { pool: [], snaps: [] }, b = { pool: [], snaps: [] };
await append(a, 'one\nshared line\nthree', new Date(Date.UTC(2026, 11, 30, 10)));
await append(a, 'one\nshared line\nthree edited', new Date(Date.UTC(2026, 11, 30, 11)));
await append(b, 'zero\nshared line\nfour', new Date(Date.UTC(2026, 11, 30, 10, 30)));
await append(b, 'one\nshared line\nthree', new Date(Date.UTC(2026, 11, 30, 12)));   // same text as a's first snap, later time
// b travels as a file and back, then merges into a
const { mergeHistory } = await import('../web/history.js');
const foreign = decode(encode(b));
const added = mergeHistory(a, foreign);
assert.equal(added, 2, 'the shared-text snap at a new time still counts');
assert.equal(a.snaps.length, 4);
assert.deepEqual(a.snaps.map(s => s.at), [...a.snaps.map(s => s.at)].sort(), 'snaps stay time-ordered');
const round = decode(encode(a));                                    // the merged chain must hold
assert.deepEqual(round.snaps.map((_, i) => textOf(round, i)), a.snaps.map((_, i) => textOf(a, i)));
assert.equal(mergeHistory(a, foreign), 0, 're-importing the same file adds nothing');
console.log('history merge: ok');
