// Script categorization + discovery tests — node-side executor uses data:
// URL imports, the same ESM contract the browser worker provides.
import { categorize, discoverScripts } from '../web/scripts.js';
import { parse } from '../src/parse.js';

const run = async (code, text) => {
    const mod = await import('data:text/javascript;charset=utf-8,' + encodeURIComponent(code));
    const result = await mod.default(text);
    if (typeof result !== 'string') throw new Error('script must return a string, got ' + typeof result);
    return result;
};

let pass = 0, fail = 0;
const check = (name, cond, extra = '') => {
    cond ? pass++ : fail++;
    console.log(`${cond ? 'ok  ' : 'FAIL'} ${name}${extra ? ' — ' + extra : ''}`);
};

// ── Categorizer truth table ──────────────────────────────────────────────
const idempotent = 'export default function(t) { return t.trim(); }';
let c = await categorize(run, idempotent, 'hi');
check('settled: f(t)===t', c.state === 'settled');

c = await categorize(run, 'export default function(t) { return t.toUpperCase(); }', 'abc');
check('one-step: converges after one application', c.state === 'one-step' && c.result === 'ABC');

c = await categorize(run, 'export default function(t) { return t + "x"; }', 'a');
check('divergent: never reaches fixed point', c.state === 'divergent' && c.next === 'axx');

c = await categorize(run, 'export default function() { throw new Error("boom"); }', 'a');
check('runaway: throws', c.state === 'runaway' && /boom/.test(c.error));

c = await categorize(run, 'export default function() { return 42; }', 'a');
check('runaway: non-string return', c.state === 'runaway');

c = await categorize(run, 'export default function() { return new Promise(() => {}); }', 'a', { timeoutMs: 50 });
check('runaway: timeout', c.state === 'runaway' && /timed out/.test(c.error));

c = await categorize(run, 'export default 42', 'a');
check('runaway: no default function', c.state === 'runaway');

// settled beats one-step: a no-op script is not "one step away"
c = await categorize(run, 'export default function(t) { return t; }', 'same');
check('identity is settled, not one-step', c.state === 'settled');

// ── Discovery from quads ─────────────────────────────────────────────────
const doc = `[prov] <http://www.w3.org/ns/prov#>
[rdfs] <http://www.w3.org/2000/01/rdf-schema#>
[ex] <http://example.org/>

~~~js {=ex:shout .prov:Activity prov:value}
export default function(text) { return text.toUpperCase(); }
~~~

[A comment] {=ex:shout rdfs:comment}
`;

const { quads } = parse({ text: doc });
const scripts = discoverScripts(quads);
check('discovery: one script found', scripts.length === 1, `${scripts.length} found`);
check('discovery: code is the fence body', scripts[0]?.code.includes('export default'), '');
check('discovery: comment pulled from graph', scripts[0]?.comment === 'A comment', scripts[0]?.comment);

// non-activity prov:value is not a script
const doc2 = `[prov] <http://www.w3.org/ns/prov#>
[ex] <http://example.org/>

[ex:thing] {prov:value "just a string"}
`;
const scripts2 = discoverScripts(parse({ text: doc2 }).quads);
check('discovery: untyped prov:value ignored', scripts2.length === 0);

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
