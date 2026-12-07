import { evaluate, extract, parse, validate } from '../src/index.js';

const DOC = `[ex] <http://ex/>
[sh] <http://www.w3.org/ns/shacl#>

## Things {=ex:ThingShape .sh:NodeShape label}
Every [Thing] {+ex:Thing ?sh:targetClass} must carry a **name** {+#n ?sh:property sh:name} field.
[Name rule] {=#n .sh:PropertyShape sh:message}
\`1\` {sh:minCount ^^xsd:integer}
[name] {+ex:name ?sh:path}

### Good {=ex:good .ex:Thing label}
[Widget] {ex:name}

### Bad {=ex:bad .ex:Thing label}
`;

export const evaluateTextTests = [
    {
        name: 'evaluate({ text }) matches evaluate({ quads: parse(text).quads })',
        fn: () => {
            const viaText = evaluate({ text: DOC });
            const viaQuads = evaluate({ quads: parse({ text: DOC }).quads });
            if (viaText.violations.length !== viaQuads.violations.length) {
                throw new Error(`violations ${viaText.violations.length} !== ${viaQuads.violations.length}`);
            }
            if (JSON.stringify(viaText.records) !== JSON.stringify(viaQuads.records)) {
                throw new Error('records differ between text and quads input');
            }
        }
    },
    {
        name: 'evaluate({ text }) reports the violation and the surviving record',
        fn: () => {
            const { conforms, violations, records } = evaluate({ text: DOC });
            if (conforms) throw new Error('expected violations');
            if (violations.length !== 1) throw new Error(`expected 1 violation, got ${violations.length}`);
            const things = records['http://ex/ThingShape'] || {};
            if (!things['http://ex/good']?.name) throw new Error('good record missing');
            if (things['http://ex/bad']) throw new Error('bad node should have no record');
        }
    },
    {
        name: 'validate({ text }) and extract({ text }) work through the same path',
        fn: () => {
            const v = validate({ text: DOC });
            if (v.conforms) throw new Error('validate should report violations');
            const pojo = extract({ text: DOC }, 'http://ex/ThingShape');
            if (!pojo || pojo.name !== 'Widget') throw new Error(`unexpected extract result: ${JSON.stringify(pojo)}`);
        }
    },
    {
        name: 'explicit quads win over text when both are given',
        fn: () => {
            const r = evaluate({ text: DOC, quads: [] });
            if (r.violations.length !== 0 || Object.keys(r.records).length !== 0) {
                throw new Error('empty quads should bypass text parsing entirely');
            }
        }
    }
];
