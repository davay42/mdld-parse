import { DataFactory, checkLiterals, evaluate, parse, validate } from '../src/index.js';

const { namedNode: nn, literal: lit } = DataFactory;
const XSD = 'http://www.w3.org/2001/XMLSchema#';
const dt = local => nn(XSD + local);

const quad = (s, p, o) => ({ subject: nn(s), predicate: nn(p), object: o, graph: nn('tag:g') });
const typed = (value, local) => lit(value, dt(local));

const sweep = values => checkLiterals(values.map(([v, t]) => quad('s:a', 'p:x', typed(v, t))));

export const datatypeTests = [
    {
        name: 'checkLiterals flags ill-typed decimal, date, boolean, and range violations',
        fn: () => {
            const bad = sweep([
                ['$25,000', 'decimal'],
                ['1e5', 'decimal'],          // exponent is float syntax, not decimal
                ['2026-02-30', 'date'],
                ['yes', 'boolean'],
                ['300', 'byte'],
                ['0ag', 'hexBinary'],
                ['2026-01-01T10:00:00', 'dateTimeStamp'], // zone is mandatory here
            ]);
            if (bad.length !== 7) throw new Error(`expected 7 ill-typed, got ${bad.length}`);
            if (!bad.some(b => b.reason === 'out of range')) throw new Error('byte 300 should report out of range');
            if (bad[0].datatype !== XSD + 'decimal') throw new Error('datatype IRI missing');
            if (bad[0].value !== '$25,000') throw new Error('lexical value missing');
            if (bad[0].subject !== 's:a' || bad[0].predicate !== 'p:x') throw new Error('quad location missing');
        }
    },
    {
        name: 'checkLiterals passes valid lexical forms and skips unknown/plain literals',
        fn: () => {
            const ok = sweep([
                ['42', 'integer'], ['-17', 'int'], ['9223372036854775807', 'long'],
                ['3.14', 'decimal'], ['1e5', 'float'], ['-INF', 'double'], ['NaN', 'float'],
                ['true', 'boolean'], ['0', 'boolean'],
                ['2026-02-28', 'date'], ['2024-02-29', 'date'], ['10:30:00', 'time'],
                ['2026-01-01T10:00:00Z', 'dateTime'], ['2026-01-01T10:00:00+05:30', 'dateTimeStamp'],
                ['--02-29', 'gMonthDay'], ['---15', 'gDay'], ['-0444', 'gYear'],
                ['0aff', 'hexBinary'], ['aGVsbG8=', 'base64Binary'], ['P1Y2M3DT4H5M6S', 'duration'],
            ]);
            if (ok.length !== 0) throw new Error(`expected 0 ill-typed, got ${JSON.stringify(ok)}`);

            // plain literals and unregistered datatypes are never flagged
            const plain = [quad('s:a', 'p:x', lit('anything')), quad('s:a', 'p:y', lit('12', nn('http://ex.com/custom-dt')))];
            if (checkLiterals(plain).length !== 0) throw new Error('plain/unknown datatyped literals flagged');
        }
    },
    {
        name: 'evaluate() exposes illTyped alongside violations and records without touching conforms',
        fn: () => {
            const { quads } = parse({
                text: `[ex] <http://ex.com/>\n[Acme] {=ex:acme .prov:Entity label}\nBudget [$25,000] {ex:budget ^^xsd:decimal} set.\nCount [42] {ex:n ^^xsd:integer} ok.`
            });
            const report = evaluate({ quads });
            if (!Array.isArray(report.illTyped)) throw new Error('illTyped missing from report');
            if (report.illTyped.length !== 1) throw new Error(`expected 1 ill-typed, got ${report.illTyped.length}`);
            if (report.illTyped[0].predicate !== 'http://ex.com/budget') throw new Error(`wrong predicate: ${report.illTyped[0].predicate}`);
            if (report.conforms !== true) throw new Error('illTyped must not affect conforms');
        }
    },
    {
        name: 'validate() passes illTyped through',
        fn: () => {
            const { quads } = parse({
                text: `[ex] <http://ex.com/>\n[Acme] {=ex:acme .prov:Entity label}\nBudget [$25,000] {ex:budget ^^xsd:decimal} set.`
            });
            const report = validate({ quads });
            if (!Array.isArray(report.illTyped) || report.illTyped.length !== 1) {
                throw new Error('validate() did not pass illTyped through');
            }
        }
    },
];
