import { evaluate, extractGraph, DataFactory } from '../src/index.js';

const { namedNode: nn, literal: lit, quad } = DataFactory;

const RDF = 'http://www.w3.org/1999/02/22-rdf-syntax-ns#';
const RDFS = 'http://www.w3.org/2000/01/rdf-schema#';
const SH = 'http://www.w3.org/ns/shacl#';
const EX = 'http://ex/';

const iri = (ns, local) => `${ns}${local}`;
const q = (s, p, o) => quad(nn(s), nn(p), o);
const ql = (s, p, v) => quad(nn(s), nn(p), lit(v));

// A NodeShape requiring exactly one `ex:name` on every `ex:Item`.
const ITEM_SHAPE = iri(EX, 'ItemShape');
const NAME_PROP = iri(EX, 'NameProp');
const shapes = [
    q(ITEM_SHAPE, iri(RDF, 'type'), nn(iri(SH, 'NodeShape'))),
    q(ITEM_SHAPE, iri(SH, 'targetClass'), nn(iri(EX, 'Item'))),
    q(ITEM_SHAPE, iri(SH, 'property'), nn(NAME_PROP)),
    q(NAME_PROP, iri(RDF, 'type'), nn(iri(SH, 'PropertyShape'))),
    q(NAME_PROP, iri(SH, 'path'), nn(iri(EX, 'name'))),
    q(NAME_PROP, iri(SH, 'minCount'), lit(1)),
    q(NAME_PROP, iri(SH, 'name'), lit('name')),
];

const item = (local, extra = []) => [
    q(iri(EX, local), iri(RDF, 'type'), nn(iri(EX, 'Item'))),
    ...extra,
];

export const entailmentTests = [
    {
        name: 'sh:path resolves rdfs:subPropertyOf values (minCount sees them)',
        fn: () => {
            const data = [
                ...item('a', [
                    q(iri(EX, 'a'), iri(EX, 'nick'), nn(iri(EX, 'widget'))),
                    q(iri(EX, 'nick'), iri(RDFS, 'subPropertyOf'), nn(iri(EX, 'name'))),
                ]),
                // no name-carrying predicate at all → must still violate
                ...item('b', [q(iri(EX, 'b'), iri(EX, 'unrelated'), nn(iri(EX, 'x')))]),
            ];
            const report = evaluate({ shapes, data });
            if (report.conforms) throw new Error('expected a violation for the unnamed item');
            if (report.violations.length !== 1) throw new Error(`expected 1 violation, got ${report.violations.length}`);
            if (!String(report.violations[0].focusNode.value).endsWith('/b')) {
                throw new Error(`violation should target item b, got ${report.violations[0].focusNode.value}`);
            }
        }
    },
    {
        name: 'evaluate() records project sub-property values under the path name',
        fn: () => {
            const data = item('a', [
                q(iri(EX, 'a'), iri(EX, 'nick'), nn(iri(EX, 'widget'))),
                q(iri(EX, 'nick'), iri(RDFS, 'subPropertyOf'), nn(iri(EX, 'name'))),
            ]);
            const { records } = evaluate({ shapes, data });
            const rec = records[ITEM_SHAPE]?.[iri(EX, 'a')];
            if (!rec || rec.name !== iri(EX, 'widget')) {
                throw new Error(`expected {name: ex/widget}, got ${JSON.stringify(rec)}`);
            }
        }
    },
    {
        name: 'subPropertyOf is transitive — grandchild predicates satisfy the path',
        fn: () => {
            const data = item('a', [
                q(iri(EX, 'a'), iri(EX, 'alias'), nn(iri(EX, 'widget'))),
                q(iri(EX, 'alias'), iri(RDFS, 'subPropertyOf'), nn(iri(EX, 'nick'))),
                q(iri(EX, 'nick'), iri(RDFS, 'subPropertyOf'), nn(iri(EX, 'name'))),
            ]);
            const report = evaluate({ shapes, data });
            if (!report.conforms) throw new Error(`transitive subproperty should satisfy minCount: ${JSON.stringify(report.violations)}`);
        }
    },
    {
        name: 'a sub-property path does not see super-property triples',
        fn: () => {
            const subShapes = [
                q(ITEM_SHAPE, iri(RDF, 'type'), nn(iri(SH, 'NodeShape'))),
                q(ITEM_SHAPE, iri(SH, 'targetClass'), nn(iri(EX, 'Item'))),
                q(ITEM_SHAPE, iri(SH, 'property'), nn(NAME_PROP)),
                q(NAME_PROP, iri(RDF, 'type'), nn(iri(SH, 'PropertyShape'))),
                q(NAME_PROP, iri(SH, 'path'), nn(iri(EX, 'nick'))),  // the SUBproperty as path
                q(NAME_PROP, iri(SH, 'minCount'), lit(1)),
            ];
            const data = item('a', [
                q(iri(EX, 'a'), iri(EX, 'name'), nn(iri(EX, 'widget'))),
                q(iri(EX, 'nick'), iri(RDFS, 'subPropertyOf'), nn(iri(EX, 'name'))),
            ]);
            const report = evaluate({ shapes: subShapes, data });
            if (report.conforms) throw new Error('super-property triple must not satisfy a sub-property path');
        }
    },
    {
        name: 'sh:inversePath honors subPropertyOf in the reversed direction',
        fn: () => {
            const INV = iri(EX, 'invName');
            const invShapes = [
                q(ITEM_SHAPE, iri(RDF, 'type'), nn(iri(SH, 'NodeShape'))),
                q(ITEM_SHAPE, iri(SH, 'targetClass'), nn(iri(EX, 'Item'))),
                q(ITEM_SHAPE, iri(SH, 'property'), nn(NAME_PROP)),
                q(NAME_PROP, iri(RDF, 'type'), nn(iri(SH, 'PropertyShape'))),
                q(NAME_PROP, iri(SH, 'path'), nn(INV)),
                q(NAME_PROP, iri(SH, 'name'), lit('linkedFrom')),
                q(INV, iri(SH, 'inversePath'), nn(iri(EX, 'name'))),
            ];
            const data = [
                q(iri(EX, 'a'), iri(RDF, 'type'), nn(iri(EX, 'Item'))),
                // ex:b points at a via the sub-property ex:nick
                q(iri(EX, 'b'), iri(EX, 'nick'), nn(iri(EX, 'a'))),
                q(iri(EX, 'nick'), iri(RDFS, 'subPropertyOf'), nn(iri(EX, 'name'))),
            ];
            const { records } = evaluate({ shapes: invShapes, data });
            const rec = records[ITEM_SHAPE]?.[iri(EX, 'a')];
            if (!rec || rec.linkedFrom !== iri(EX, 'b')) {
                throw new Error(`expected {linkedFrom: ex/b}, got ${JSON.stringify(rec)}`);
            }
        }
    },
    {
        name: 'sh:zeroOrMorePath steps may use any sub-property',
        fn: () => {
            const ZP = iri(EX, 'zpLink');
            const zpShapes = [
                q(iri(EX, 'ChainShape'), iri(RDF, 'type'), nn(iri(SH, 'NodeShape'))),
                q(iri(EX, 'ChainShape'), iri(SH, 'targetNode'), nn(iri(EX, 'n1'))),
                q(iri(EX, 'ChainShape'), iri(SH, 'property'), nn(NAME_PROP)),
                q(NAME_PROP, iri(RDF, 'type'), nn(iri(SH, 'PropertyShape'))),
                q(NAME_PROP, iri(SH, 'path'), nn(ZP)),
                q(NAME_PROP, iri(SH, 'name'), lit('reachable')),
                q(ZP, iri(SH, 'zeroOrMorePath'), nn(iri(EX, 'link'))),
            ];
            const data = [
                q(iri(EX, 'n1'), iri(EX, 'step'), nn(iri(EX, 'n2'))),
                q(iri(EX, 'n2'), iri(EX, 'step'), nn(iri(EX, 'n3'))),
                q(iri(EX, 'step'), iri(RDFS, 'subPropertyOf'), nn(iri(EX, 'link'))),
            ];
            const { records } = evaluate({ shapes: zpShapes, data });
            const rec = records[iri(EX, 'ChainShape')]?.[iri(EX, 'n1')];
            const vals = JSON.stringify(rec?.reachable ?? null);
            if (!vals.includes('n2') || !vals.includes('n3')) {
                throw new Error(`expected n2 and n3 reachable, got ${vals}`);
            }
        }
    },
    {
        name: 'sh:closed permits predicates that are sub-properties of allowed paths',
        fn: () => {
            const closedShapes = [
                ...shapes,
                q(ITEM_SHAPE, iri(SH, 'closed'), lit('true')),
            ];
            const data = [
                ...item('a', [
                    q(iri(EX, 'a'), iri(EX, 'nick'), nn(iri(EX, 'widget'))),
                    q(iri(EX, 'nick'), iri(RDFS, 'subPropertyOf'), nn(iri(EX, 'name'))),
                ]),
                // item c uses a genuinely unrelated predicate → must violate closed
                ...item('c', [q(iri(EX, 'c'), iri(EX, 'surprise'), nn(iri(EX, 'x')))]),
            ];
            const report = evaluate({ shapes: closedShapes, data });
            const closedViolations = report.violations.filter(v => v.component?.value?.endsWith('ClosedConstraintComponent'));
            if (closedViolations.length !== 1) {
                throw new Error(`expected exactly 1 closed violation (item c), got ${closedViolations.length}: ${JSON.stringify(report.violations.map(v => v.component?.value))}`);
            }
        }
    },
    {
        name: 'extractGraph keeps quads whose predicate sub-properties an allowed path',
        fn: () => {
            const data = item('a', [
                q(iri(EX, 'a'), iri(EX, 'nick'), nn(iri(EX, 'widget'))),
                q(iri(EX, 'nick'), iri(RDFS, 'subPropertyOf'), nn(iri(EX, 'name'))),
            ]);
            const sub = extractGraph({ shapes, data }, ITEM_SHAPE);
            const kept = sub.some(x => x.predicate.value === iri(EX, 'nick'));
            if (!kept) throw new Error('sub-property quad was filtered out of extractGraph');
        }
    },
    {
        name: 'sh:targetSubjectsOf targets subjects of sub-property triples',
        fn: () => {
            const SRC_SHAPE = iri(EX, 'SrcShape');
            const TAG_PROP = iri(EX, 'TagProp');
            const srcShapes = [
                q(SRC_SHAPE, iri(RDF, 'type'), nn(iri(SH, 'NodeShape'))),
                q(SRC_SHAPE, iri(SH, 'targetSubjectsOf'), nn(iri(EX, 'name'))),
                q(SRC_SHAPE, iri(SH, 'property'), nn(TAG_PROP)),
                q(TAG_PROP, iri(RDF, 'type'), nn(iri(SH, 'PropertyShape'))),
                q(TAG_PROP, iri(SH, 'path'), nn(iri(EX, 'tag'))),
                q(TAG_PROP, iri(SH, 'name'), lit('tag')),
            ];
            const data = [
                q(iri(EX, 'src'), iri(EX, 'nick'), nn(iri(EX, 't'))),
                q(iri(EX, 'nick'), iri(RDFS, 'subPropertyOf'), nn(iri(EX, 'name'))),
                ql(iri(EX, 'src'), iri(EX, 'tag'), 'x'),
            ];
            const { records } = evaluate({ shapes: srcShapes, data });
            const rec = records[SRC_SHAPE]?.[iri(EX, 'src')];
            if (!rec || rec.tag !== 'x') {
                throw new Error(`expected src targeted via sub-property, got ${JSON.stringify(rec)}`);
            }
        }
    },
];
