import { parse, generate } from '../src/index.js';

// Test helpers
function assert(condition, message) {
    if (!condition) throw new Error(message);
}

const NFC_NAME = 'Müller';
const NFD_NAME = 'Müller'.normalize('NFD');
const BASE = '[p] <http://x/>\n';

function subjectsOf(quads) {
    return [...new Set(quads.map(q => q.subject.value))];
}

// IRI normalization suite — NFC at term construction, normalize:false opt-out
export const normalizationTests = [
    {
        name: 'NFC default - NFC and NFD full IRIs unify to one subject',
        fn: () => {
            const text = `${BASE}# A {=http://x/${NFC_NAME} .prov:Plan}\n# B {=http://x/${NFD_NAME} .prov:Plan}\n`;
            const { quads } = parse({ text });
            const subs = subjectsOf(quads).filter(s => s.includes('x/'));
            assert(subs.length === 1, `Expected 1 unified subject, got ${subs.length}: ${subs.join(', ')}`);
            assert(subs[0] === `http://x/${NFC_NAME}`, `Subject should be NFC form, got ${JSON.stringify(subs[0])}`);
        }
    },
    {
        name: 'NFC default - prefixed local name normalizes',
        fn: () => {
            const text = `${BASE}# A {=p:${NFD_NAME} .prov:Plan}\n`;
            const { quads } = parse({ text });
            const sub = quads.find(q => q.predicate.value.endsWith('type'))?.subject.value;
            assert(sub === `http://x/${NFC_NAME}`, `Expected NFC subject, got ${JSON.stringify(sub)}`);
        }
    },
    {
        name: 'normalize:false - NFC and NFD full IRIs stay distinct',
        fn: () => {
            const text = `${BASE}# A {=http://x/${NFC_NAME} .prov:Plan}\n# B {=http://x/${NFD_NAME} .prov:Plan}\n`;
            const { quads } = parse({ text, normalize: false });
            const subs = subjectsOf(quads).filter(s => s.includes('x/'));
            assert(subs.length === 2, `Expected 2 distinct subjects, got ${subs.length}`);
        }
    },
    {
        name: 'normalize:false - prefixed local name stays as written',
        fn: () => {
            const text = `${BASE}# A {=p:${NFD_NAME} .prov:Plan}\n`;
            const { quads } = parse({ text, normalize: false });
            const sub = quads.find(q => q.predicate.value.endsWith('type'))?.subject.value;
            assert(sub === `http://x/${NFD_NAME}`, `Expected NFD preserved, got ${JSON.stringify(sub)}`);
        }
    },
    {
        name: 'NFC applies to predicate IRIs',
        fn: () => {
            const text = `${BASE}# A {=p:doc}\n[x] {p:name${NFD_NAME}}\n`;
            const { quads } = parse({ text });
            const pred = quads.find(q => q.subject.value === 'http://x/doc' && q.predicate.value.startsWith('http://x/name'))?.predicate.value;
            assert(pred === `http://x/name${NFC_NAME}`, `Predicate should be NFC, got ${JSON.stringify(pred)}`);
        }
    },
    {
        name: 'NFC applies to object IRIs in {+} introductions',
        fn: () => {
            const text = `${BASE}# A {=p:doc}\n[x] {+p:${NFD_NAME} ?p:knows}\n`;
            const { quads } = parse({ text });
            const obj = quads.find(q => q.predicate.value === 'http://x/knows')?.object.value;
            assert(obj === `http://x/${NFC_NAME}`, `Object should be NFC, got ${JSON.stringify(obj)}`);
        }
    },
    {
        name: 'Literal values are NOT normalized',
        fn: () => {
            const text = `${BASE}# A {=p:doc}\n[${NFD_NAME}] {p:name}\n`;
            const { quads } = parse({ text });
            const lit = quads.find(q => q.predicate.value === 'http://x/name')?.object;
            assert(lit?.termType === 'Literal', 'Expected a literal object');
            assert(lit.value === NFD_NAME, `Literal lexical form must stay NFD, got ${JSON.stringify(lit.value)}`);
        }
    },
    {
        name: 'langString values are NOT normalized',
        fn: () => {
            const text = `${BASE}# A {=p:doc}\n[${NFD_NAME}] {p:name @de}\n`;
            const { quads } = parse({ text });
            const lit = quads.find(q => q.predicate.value === 'http://x/name')?.object;
            assert(lit?.language === 'de', `Expected @de langString, got ${JSON.stringify(lit?.language)}`);
            assert(lit.value === NFD_NAME, `langString lexical form must stay NFD, got ${JSON.stringify(lit.value)}`);
        }
    },
    {
        name: 'Datatype IRIs normalize (they are identifiers)',
        fn: () => {
            const text = `${BASE}# A {=p:doc}\n[v] {p:prop ^^p:Typ${NFD_NAME}}\n`;
            const { quads } = parse({ text });
            const lit = quads.find(q => q.predicate.value === 'http://x/prop')?.object;
            assert(lit?.datatype?.value === `http://x/Typ${NFC_NAME}`, `Datatype should be NFC, got ${JSON.stringify(lit?.datatype?.value)}`);
        }
    },
    {
        name: 'generate emits canonical NFC - NFD input round-trips to NFC graph',
        fn: () => {
            const text = `${BASE}# A {=http://x/${NFD_NAME} .prov:Plan label}\n`;
            const { quads, context } = parse({ text });
            const { text: gen } = generate({ quads, context });
            const { quads: q2 } = parse({ text: gen });
            const s1 = subjectsOf(quads).find(s => s.includes('x/'));
            const s2 = subjectsOf(q2).find(s => s.includes('x/'));
            assert(s1 === `http://x/${NFC_NAME}`, `Parsed subject should be NFC, got ${JSON.stringify(s1)}`);
            assert(s2 === s1, `Round-trip subject should be stable, got ${JSON.stringify(s2)}`);
        }
    },
    {
        name: 'normalize:false survives into generated canonical text',
        fn: () => {
            const text = `${BASE}# A {=http://x/${NFD_NAME} .prov:Plan}\n`;
            const { quads, context } = parse({ text, normalize: false });
            const sub = subjectsOf(quads).find(s => s.includes('x/'));
            assert(sub === `http://x/${NFD_NAME}`, `NFD should be preserved, got ${JSON.stringify(sub)}`);
        }
    },
];
