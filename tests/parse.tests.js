import { parse, generate } from '../src/index.js';

// Test helpers
function assert(condition, message) {
    if (!condition) throw new Error(message);
}

function findQuad(quads, s, p, o) {
    return quads.find(q =>
        q.subject.value === s &&
        q.predicate.value === p &&
        (o === null || (q.object.termType === 'Literal' ? q.object.value === o : q.object.value === o))
    );
}

function hasQuad(quads, s, p, o) {
    return !!findQuad(quads, s, p, o);
}

// Parse test suite
export const parseTests = [
    // §17 Primary Subject
    {
        name: 'Primary subject - first subject declaration',
        fn: () => {
            const md = `[ex] <http://example.org/>

# Document {=ex:doc .ex:Article label}
[Alice] {ex:author}`;
            const { primarySubject, primary } = parse({ text: md });

            assert(primarySubject !== null, 'Should have a primary subject');
            assert(primarySubject === 'http://example.org/doc',
                `Primary subject should be ex:doc, got ${primarySubject}`);
            assert(primary !== null, 'Should have a primary object');
            assert(primary.subject === 'http://example.org/doc',
                `Primary object subject should be ex:doc, got ${primary.subject}`);
            assert(primary.type === 'http://example.org/Article',
                `Primary object type should be ex:Article, got ${primary.type}`);
            assert(primary.label === 'Document',
                `Primary object label should be Document, got ${primary.label}`);
        }
    },

    {
        name: 'Primary subject - null when no subject declared',
        fn: () => {
            const md = `[Alice] {label}`;
            const { primarySubject, primary } = parse({ text: md });

            assert(primarySubject === null, 'Primary subject should be null when no subject declared');
            assert(primary !== null, 'Primary object should exist even when no subject declared');
            assert(primary.subject === null, 'Primary object subject should be null when no subject declared');
            assert(primary.type === null, 'Primary object type should be null when no subject declared');
            assert(primary.label === null, 'Primary object label should be null when no label exists');
        }
    },

    {
        name: 'Primary subject - fragment does not become primary',
        fn: () => {
            const md = `[ex] <http://example.org/>

# Document {=ex:doc}
{=#summary}
[Content] {label}`;
            const { primarySubject, primary } = parse({ text: md });

            assert(primarySubject !== null, 'Should have a primary subject');
            assert(primarySubject === 'http://example.org/doc',
                `Primary subject should be ex:doc, not fragment`);
            assert(primary !== null, 'Should have a primary object');
            assert(primary.subject === 'http://example.org/doc',
                `Primary object subject should be ex:doc, not fragment`);
        }
    },

    {
        name: 'Primary subject - reset does not clear primary',
        fn: () => {
            const md = `[ex] <http://example.org/>

# First {=ex:first}
[Value] {label}

# Reset {=}

# Second {=ex:second}
[Value] {label}`;
            const { primarySubject, primary } = parse({ text: md });

            assert(primarySubject !== null, 'Should have a primary subject');
            assert(primarySubject === 'http://example.org/first',
                `Primary subject should remain ex:first after reset, got ${primarySubject}`);
            assert(primary !== null, 'Should have a primary object');
            assert(primary.subject === 'http://example.org/first',
                `Primary object subject should be ex:first after reset, got ${primary.subject}`);
        }
    },

    {
        name: 'Primary subject - first non-fragment subject wins',
        fn: () => {
            const md = `[ex] <http://example.org/>

{=#summary}
[Content] {label}

# Document {=ex:doc}
[Alice] {ex:author}`;
            const { primarySubject, primary } = parse({ text: md });

            assert(primarySubject !== null, 'Should have a primary subject');
            assert(primarySubject === 'http://example.org/doc',
                `Primary subject should be ex:doc, not fragment`);
            assert(primary !== null, 'Should have a primary object');
            assert(primary.subject === 'http://example.org/doc',
                `Primary object subject should be ex:doc, not fragment`);
        }
    },

    {
        name: 'Primary subject - round-trip with generate()',
        fn: () => {
            const md = `[ex] <http://example.org/>

# Document {=ex:doc .ex:Article label}
[Alice] {ex:author}`;

            const { quads, primarySubject, primary } = parse({ text: md });

            // Generate with primarySubject to ensure round-trip safety
            const generated = generate({ quads, context: { ex: 'http://example.org/' }, primarySubject });

            // Parse generated output
            const { primarySubject: regeneratedPrimary, primary: regeneratedPrimaryObj } = parse({ text: generated.text, context: generated.context });

            assert(primarySubject !== null, 'Original should have primary subject');
            assert(primary !== null, 'Original should have primary object');
            assert(regeneratedPrimary !== null, 'Regenerated should have primary subject');
            assert(regeneratedPrimaryObj !== null, 'Regenerated should have primary object');
            assert(primarySubject === regeneratedPrimary,
                `Primary subject should be preserved in round-trip: ${primarySubject} vs ${regeneratedPrimary}`);
            assert(primary.subject === regeneratedPrimaryObj.subject,
                `Primary object subject should be preserved: ${primary.subject} vs ${regeneratedPrimaryObj.subject}`);
            assert(primary.type === regeneratedPrimaryObj.type,
                `Primary object type should be preserved: ${primary.type} vs ${regeneratedPrimaryObj.type}`);
            assert(primary.label === regeneratedPrimaryObj.label,
                `Primary object label should be preserved: ${primary.label} vs ${regeneratedPrimaryObj.label}`);
        }
    },

    // §6 Subject Declaration
    {
        name: 'Subject declaration sets context',
        fn: () => {
            const md = `[ex] <http://example.org/>
# Title {=ex:doc}

[value] {label}`;
            const { quads, context } = parse({ text: md });

            assert(hasQuad(quads, 'http://example.org/doc', 'http://www.w3.org/2000/01/rdf-schema#label', 'value'),
                'Subject should be ex:doc');
        }
    },

    {
        name: 'Subject reset with {=}',
        fn: () => {
            const md = `[ex] <http://example.org/>
# First {=ex:first}

[value1] {label}

# Reset {=}

[value2] {label}`;
            const { quads } = parse({ text: md });

            assert(quads.length === 1, `Should only emit 1 quad, got ${quads.length}`);
            assert(hasQuad(quads, 'http://example.org/first', 'http://www.w3.org/2000/01/rdf-schema#label', 'value1'),
                'Only first value should emit');
        }
    },

    // §7 Type Declaration
    {
        name: 'Type declaration emits rdf:type',
        fn: () => {
            const md = `[ex] <http://example.org/>
[schema] <http://schema.org/>

# Doc {=ex:doc .schema:Article}`;
            const { quads } = parse({ text: md });

            assert(hasQuad(quads, 'http://example.org/doc', 'http://www.w3.org/1999/02/22-rdf-syntax-ns#type', 'http://schema.org/Article'),
                'Should emit type triple');
        }
    },

    {
        name: 'Multiple types on same subject',
        fn: () => {
            const md = `[ex] <http://example.org/>
[schema] <http://schema.org/>

# Doc {=ex:doc .schema:Article .schema:CreativeWork}`;
            const { quads } = parse({ text: md });

            assert(quads.length === 2, `Should emit 2 type triples, got ${quads.length}`);
            assert(hasQuad(quads, 'http://example.org/doc', 'http://www.w3.org/1999/02/22-rdf-syntax-ns#type', 'http://schema.org/Article'),
                'Should have Article type');
            assert(hasQuad(quads, 'http://example.org/doc', 'http://www.w3.org/1999/02/22-rdf-syntax-ns#type', 'http://schema.org/CreativeWork'),
                'Should have CreativeWork type');
        }
    },

    // §8.1 Predicate Forms - Literal Properties (p)
    {
        name: 'Literal property: S → L (form p)',
        fn: () => {
            const md = `[ex] <http://example.org/>

# Doc {=ex:doc}

[Alice] {label}`;
            const { quads } = parse({ text: md });

            const q = findQuad(quads, 'http://example.org/doc', 'http://www.w3.org/2000/01/rdf-schema#label', 'Alice');
            assert(q, 'Should find name triple');
            assert(q.object.termType === 'Literal', 'Object should be Literal');
            assert(q.object.value === 'Alice', `Value should be "Alice", got "${q.object.value}"`);
        }
    },

    {
        name: 'Multiple literal properties',
        fn: () => {
            const md = `[ex] <http://example.org/>
[schema] <http://schema.org/>

# Doc {=ex:doc}

[Alice] {label schema:author}`;
            const { quads } = parse({ text: md });

            assert(quads.length === 2, `Should emit 2 triples, got ${quads.length}`);
            assert(hasQuad(quads, 'http://example.org/doc', 'http://www.w3.org/2000/01/rdf-schema#label', 'Alice'), 'Should have label');
            assert(hasQuad(quads, 'http://example.org/doc', 'http://schema.org/author', 'Alice'), 'Should have author');
        }
    },

    // §8.1 Predicate Forms - Object Properties (?p)
    {
        name: 'Object property: S → O (form ?p)',
        fn: () => {
            const md = `[ex] <http://example.org/>
[schema] <http://schema.org/>

# Doc {=ex:doc}

[Alice] {=ex:alice ?schema:author}`;
            const { quads } = parse({ text: md });

            const q = findQuad(quads, 'http://example.org/doc', 'http://schema.org/author', 'http://example.org/alice');
            assert(q, 'Should find author triple');
            assert(q.object.termType === 'NamedNode', 'Object should be NamedNode');
            assert(q.object.value === 'http://example.org/alice', 'Object should be ex:alice');
        }
    },

    {
        name: 'Object property with resource declaration',
        fn: () => {
            const md = `[ex] <http://example.org/>
[schema] <http://schema.org/>

# Doc {=ex:doc}

[Alice] {=ex:alice ?schema:author .schema:Person}`;
            const { quads } = parse({ text: md });

            assert(quads.length === 2, `Should emit 2 triples, got ${quads.length}`);
            assert(hasQuad(quads, 'http://example.org/doc', 'http://schema.org/author', 'http://example.org/alice'),
                'Should link to alice');
            assert(hasQuad(quads, 'http://example.org/alice', 'http://www.w3.org/1999/02/22-rdf-syntax-ns#type', 'http://schema.org/Person'),
                'Alice should be Person');
        }
    },

    {
        name: 'Object property without O emits nothing',
        fn: () => {
            const md = `[ex] <http://example.org/>

# Doc {=ex:doc}

[Alice] {?author}`;
            const { quads } = parse({ text: md });

            assert(quads.length === 0, `Should emit 0 triples when O missing, got ${quads.length}`);
        }
    },

    // §8.1 Predicate Forms - Reverse Properties (!p)
    {
        name: 'Reverse object property: O → S (form !p)',
        fn: () => {
            const md = `[ex] <http://example.org/>
[schema] <http://schema.org/>

# Doc {=ex:doc}

[Parent] {=ex:parent !schema:hasPart}`;
            const { quads } = parse({ text: md });

            const q = findQuad(quads, 'http://example.org/parent', 'http://schema.org/hasPart', 'http://example.org/doc');
            assert(q, 'Should find reverse triple');
            assert(q.subject.value === 'http://example.org/parent', 'Subject should be parent');
            assert(q.object.value === 'http://example.org/doc', 'Object should be doc');
        }
    },

    // §9 Literals with Datatypes and Languages
    {
        name: 'Datatype annotation (^^xsd:integer)',
        fn: () => {
            const md = `[ex] <http://example.org/>
[schema] <http://schema.org/>

# Doc {=ex:doc}

[42] {schema:count ^^xsd:integer}`;
            const { quads } = parse({ text: md });

            const q = findQuad(quads, 'http://example.org/doc', 'http://schema.org/count', '42');
            assert(q, 'Should find count triple');
            assert(q.object.datatype.value === 'http://www.w3.org/2001/XMLSchema#integer',
                `Datatype should be xsd:integer, got ${q.object.datatype.value}`);
        }
    },

    {
        name: 'Language tag (@en)',
        fn: () => {
            const md = `[ex] <http://example.org/>
[schema] <http://schema.org/>

# Doc {=ex:doc}

[Hello] {schema:greeting @en}`;
            const { quads } = parse({ text: md });

            const q = findQuad(quads, 'http://example.org/doc', 'http://schema.org/greeting', 'Hello');
            assert(q, 'Should find greeting triple');
            assert(q.object.language === 'en', `Language should be "en", got "${q.object.language}"`);
        }
    },

    {
        name: 'Multiple datatypes (^^xsd:date, ^^xsd:decimal)',
        fn: () => {
            const md = `[ex] <http://example.org/>
[schema] <http://schema.org/>

# Doc {=ex:doc}

[2024-01-01] {schema:date ^^xsd:date}
[19.99] {schema:price ^^xsd:decimal}`;
            const { quads } = parse({ text: md });

            const dateQ = findQuad(quads, 'http://example.org/doc', 'http://schema.org/date', '2024-01-01');
            const priceQ = findQuad(quads, 'http://example.org/doc', 'http://schema.org/price', '19.99');

            assert(dateQ.object.datatype.value === 'http://www.w3.org/2001/XMLSchema#date', 'Should be xsd:date');
            assert(priceQ.object.datatype.value === 'http://www.w3.org/2001/XMLSchema#decimal', 'Should be xsd:decimal');
        }
    },


    {
        name: 'Empty literal should still emit',
        fn: () => {
            const md = `[ex] <http://example.org/>

# Doc {=ex:doc}

[] {label}`;
            const { quads } = parse({ text: md });

            assert(quads.length === 1, `Should emit 1 quad, got ${quads.length}`);
            const q = findQuad(quads, 'http://example.org/doc', 'http://www.w3.org/2000/01/rdf-schema#label', '');
            assert(q.object.value === '', 'Empty literal should be empty string');
        }
    },

    {
        name: 'Literal with special characters',
        fn: () => {
            const md = `[ex] <http://example.org/>

# Doc {=ex:doc}

[Hello "world"! @#$%] {label}`;
            const { quads } = parse({ text: md });

            const q = findQuad(quads, 'http://example.org/doc', 'http://www.w3.org/2000/01/rdf-schema#label', 'Hello "world"! @#$%');
            assert(q, 'Should handle special characters');
        }
    },

    {
        name: 'Multiple predicates on same carrier',
        fn: () => {
            const md = `[ex] <http://example.org/>
[schema] <http://schema.org/>

# Doc {=ex:doc}

[Value] {label schema:description schema:author}`;
            const { quads } = parse({ text: md });

            assert(quads.length === 3, `Should emit 3 triples, got ${quads.length}`);
            assert(hasQuad(quads, 'http://example.org/doc', 'http://www.w3.org/2000/01/rdf-schema#label', 'Value'), 'Should have label');
            assert(hasQuad(quads, 'http://example.org/doc', 'http://schema.org/description', 'Value'), 'Should have description');
            assert(hasQuad(quads, 'http://example.org/doc', 'http://schema.org/author', 'Value'), 'Should have author');
        }
    },

    {
        name: 'Mixed datatype and language should prioritize language',
        fn: () => {
            const md = `[ex] <http://example.org/>

# Doc {=ex:doc}

[Hello] {label @en ^^xsd:string}`;
            const { quads } = parse({ text: md });

            const q = findQuad(quads, 'http://example.org/doc', 'http://www.w3.org/2000/01/rdf-schema#label', 'Hello');
            assert(q.object.language === 'en', 'Should have language tag');
            assert(q.object.datatype.value === 'http://www.w3.org/1999/02/22-rdf-syntax-ns#langString', 'Should use langString datatype when language present');
        }
    },

    // Prefix Declarations
    {
        name: 'Prefix declarations',
        fn: () => {
            const md = `[ex] <http://example.org/>

# Doc {=ex:doc}

[value] {ex:property}`;
            const { quads } = parse({ text: md });

            assert(hasQuad(quads, 'http://example.org/doc', 'http://example.org/property', 'value'),
                'Should use declared prefix');
        }
    },

    // Prefix Folding Tests
    {
        name: 'Prefix folding - basic functionality',
        fn: () => {
            const md = `[base] <https://example.com/>
[doc] <base:document/>
[auth] <base:author/>

# Test {=doc:test1 auth:created}`;
            const { quads, context } = parse({ text: md });

            assert(context.doc === 'https://example.com/document/',
                'Should fold prefix correctly');
            assert(context.auth === 'https://example.com/author/',
                'Should fold prefix correctly');
            assert(hasQuad(quads, 'https://example.com/document/test1', 'https://example.com/author/created', 'Test'),
                'Should use folded prefixes in quads');
        }
    },

    {
        name: 'Prefix folding - forward reference should be literal',
        fn: () => {
            const md = `[j] <my:journal:>
[my] <tag:mymail@domain.com,2026:>

# Test {=j:test}`;
            const { context } = parse({ text: md });

            assert(context.j === 'my:journal:',
                'Forward reference should be treated as literal');
            assert(context.my === 'tag:mymail@domain.com,2026:',
                'Base prefix should be set correctly');
        }
    },

    {
        name: 'Prefix folding - circular reference safety',
        fn: () => {
            const md = `[a] <b:test>
[b] <a:test>

# Test {=a:test}`;
            const { context } = parse({ text: md });

            // Should not cause infinite loop, both should be treated as literals
            assert(context.a === 'b:test', 'Should handle circular reference safely');
            assert(context.b === 'b:testtest', 'Should handle circular reference safely');
        }
    },

    {
        name: 'Prefix folding - redeclaration overrides',
        fn: () => {
            const md = `[my] <tag:mymail@domain.com,2026:>
[my] <https://example.com/new/>
[j] <my:journal:>

# Test {=j:test}`;
            const { context } = parse({ text: md });

            assert(context.my === 'https://example.com/new/',
                'Redeclaration should override previous definition');
            assert(context.j === 'https://example.com/new/journal:',
                'Should use new base for folding');
        }
    },

    {
        name: 'Prefix folding - multi-level nesting',
        fn: () => {
            const md = `[org] <https://org.example.com/>
[person] <org:person/>
[emp] <person:employee/>
[dev] <emp:developer/>

# Test {=dev:john emp:worksFor}`;
            const { context, quads } = parse({ text: md });

            assert(context.org === 'https://org.example.com/', 'Base level should work');
            assert(context.person === 'https://org.example.com/person/', 'First level folding should work');
            assert(context.emp === 'https://org.example.com/person/employee/', 'Second level folding should work');
            assert(context.dev === 'https://org.example.com/person/employee/developer/', 'Third level folding should work');

            assert(hasQuad(quads, 'https://org.example.com/person/employee/developer/john',
                'https://org.example.com/person/employee/worksFor', 'Test'),
                'Should use all folded prefixes correctly');
        }
    },

    {
        name: 'Prefix folding - invalid CURIE treated as literal',
        fn: () => {
            const md = `[my] <tag:me,2026:>
[invalid] <nonexistent:prefix:>

# Test {=invalid:test}`;
            const { context } = parse({ text: md });

            assert(context.my === 'tag:me,2026:', 'Valid prefix should work');
            assert(context.invalid === 'nonexistent:prefix:', 'Invalid CURIE should be treated as literal');
        }
    },

    // Multiple inline carriers
    {
        name: 'Multiple inline carriers in paragraph',
        fn: () => {
            const md = `[ex] <http://example.org/>
[schema] <http://schema.org/>

# Doc {=ex:doc}

Author is [Alice] {label} and [Bob] {schema:contributor}`;
            const { quads } = parse({ text: md });

            assert(quads.length === 2, `Should emit 2 triples, got ${quads.length}`);
            assert(hasQuad(quads, 'http://example.org/doc', 'http://www.w3.org/2000/01/rdf-schema#label', 'Alice'), 'Should have Alice');
            assert(hasQuad(quads, 'http://example.org/doc', 'http://schema.org/contributor', 'Bob'), 'Should have Bob');
        }
    },

    // All inline carrier variants
    {
        name: 'All inline carrier variants work correctly',
        fn: () => {
            const md = `[ex] <http://example.org/>
[@vocab] <http://example.org/>

# Document {=ex:doc}

[span] {spanName}
*emphasis* {emphasisName}
**strong** {strongName}
_underline_ {underlineName}
__double_underline__ {doubleUnderlineName}
\`code\` {codeName}
[link](http://example.com) {linkName}`;
            const { quads } = parse({ text: md });

            assert(quads.length === 7, `Should emit 7 triples, got ${quads.length}`);
            assert(hasQuad(quads, 'http://example.org/doc', 'http://example.org/spanName', 'span'), 'Should have span');
            assert(hasQuad(quads, 'http://example.org/doc', 'http://example.org/emphasisName', 'emphasis'), 'Should have emphasis');
            assert(hasQuad(quads, 'http://example.org/doc', 'http://example.org/strongName', 'strong'), 'Should have strong');
            assert(hasQuad(quads, 'http://example.org/doc', 'http://example.org/underlineName', 'underline'), 'Should have underline');
            assert(hasQuad(quads, 'http://example.org/doc', 'http://example.org/doubleUnderlineName', 'double_underline'), 'Should have double underline');
            assert(hasQuad(quads, 'http://example.org/doc', 'http://example.org/codeName', 'code'), 'Should have code');
            assert(hasQuad(quads, 'http://example.com', 'http://example.org/linkName', 'link'), 'Should have link attached to URL');
        }
    },

    {
        name: 'Multiple inline carriers on same line',
        fn: () => {
            const md = `[ex] <http://example.org/>
[@vocab] <http://example.org/>

# Document {=ex:doc}

[span] {spanName} *emphasis* {emphasisName} **strong** {strongName}`;
            const { quads } = parse({ text: md });

            assert(quads.length === 3, `Should emit 3 triples, got ${quads.length}`);
            assert(hasQuad(quads, 'http://example.org/doc', 'http://example.org/spanName', 'span'), 'Should have span');
            assert(hasQuad(quads, 'http://example.org/doc', 'http://example.org/emphasisName', 'emphasis'), 'Should have emphasis');
            assert(hasQuad(quads, 'http://example.org/doc', 'http://example.org/strongName', 'strong'), 'Should have strong');
        }
    },

    // Edge cases
    {
        name: 'Empty annotation emits nothing',
        fn: () => {
            const md = `[ex] <http://example.org/>

# Doc {=ex:doc}

[value] {}`;
            const { quads } = parse({ text: md });

            assert(quads.length === 0, `Empty annotation should emit nothing, got ${quads.length}`);
        }
    },

    {
        name: 'Annotation without subject emits nothing',
        fn: () => {
            const md = `[value] {label}`;
            const { quads } = parse({ text: md });

            assert(quads.length === 0, `No subject means no quads, got ${quads.length}`);
        }
    },

    {
        name: 'Plain paragraph without annotation is ignored',
        fn: () => {
            const md = `[ex] <http://example.org/>
[schema] <http://schema.org/>

# Doc {=ex:doc}

This is plain text.

[value] {label}`;
            const { quads } = parse({ text: md });

            assert(quads.length === 1, 'Only annotated value should emit');
            assert(hasQuad(quads, 'http://example.org/doc', 'http://www.w3.org/2000/01/rdf-schema#label', 'value'), 'Should have value');
        }
    },

    // Soft IRI Tests - {+IRI} syntax
    {
        name: 'Soft IRI declaration with ?predicate',
        fn: () => {
            const md = `[schema] <http://schema.org/>
[wd] <http://www.wikidata.org/entity/>

# Apollo 11 {=wd:Q43653}

Part of the [Apollo Program] {+wd:Q495307 ?schema:partOf}
and launched on a [Saturn V] {+wd:Q193237 ?schema:vehicle}.`;
            const { quads } = parse({ text: md });

            assert(quads.length === 2, `Should emit 2 triples, got ${quads.length}`);
            assert(hasQuad(quads, 'http://www.wikidata.org/entity/Q43653', 'http://schema.org/partOf', 'http://www.wikidata.org/entity/Q495307'),
                'Should use soft IRI as object for partOf');
            assert(hasQuad(quads, 'http://www.wikidata.org/entity/Q43653', 'http://schema.org/vehicle', 'http://www.wikidata.org/entity/Q193237'),
                'Should use soft IRI as object for vehicle');
        }
    },

    {
        name: 'Soft IRI with reverse predicate !p',
        fn: () => {
            const md = `[ex] <http://example.org/>
[schema] <http://schema.org/>

# Document {=ex:doc}

[Parent] {+ex:parent !schema:hasPart}`;
            const { quads } = parse({ text: md });

            assert(quads.length === 1, `Should emit 1 triple, got ${quads.length}`);
            assert(hasQuad(quads, 'http://example.org/parent', 'http://schema.org/hasPart', 'http://example.org/doc'),
                'Should create reverse relationship from soft IRI to subject');
        }
    },

    {
        name: 'Soft IRI with type declaration',
        fn: () => {
            const md = `[ex] <http://example.org/>
[schema] <http://schema.org/>

# Project {=ex:project}

[Team Lead] {+ex:alice ?schema:teamLead .schema:Person}`;
            const { quads } = parse({ text: md });

            assert(quads.length === 2, `Should emit 2 triples, got ${quads.length}`);
            assert(hasQuad(quads, 'http://example.org/project', 'http://schema.org/teamLead', 'http://example.org/alice'),
                'Should link project to alice');
            assert(hasQuad(quads, 'http://example.org/alice', 'http://www.w3.org/1999/02/22-rdf-syntax-ns#type', 'http://schema.org/Person'),
                'Should declare alice as Person');
        }
    },

    // Fragment Syntax Tests
    {
        name: 'Fragment syntax uses current subject IRI base',
        fn: () => {
            const md = `[ex] <http://example.org/>

# Document {=ex:document}
            
{=#summary}
[This is the summary] {label}`;
            const { quads } = parse({ text: md });

            assert(hasQuad(quads, 'http://example.org/document#summary', 'http://www.w3.org/2000/01/rdf-schema#label', 'This is the summary'),
                'Fragment should resolve to current subject + #fragment');
        }
    },

    {
        name: 'Fragment syntax with nested path segments',
        fn: () => {
            const md = `[ex] <http://example.org/>
[schema] <http://schema.org/>

# Document {=ex:document}

## Section {=#section1}
[Section content] {schema:headline}
            
## Subsection {=#subsection}
[Content here] {label}`;
            const { quads } = parse({ text: md });


            assert(hasQuad(quads, 'http://example.org/document#section1', 'http://schema.org/headline', 'Section content'),
                'Fragment should append to existing path');
            assert(hasQuad(quads, 'http://example.org/document#subsection', 'http://www.w3.org/2000/01/rdf-schema#label', 'Content here'),
                'Fragment should replace existing fragment, not nest');
        }
    },

    {
        name: 'Fragment syntax without current subject emits nothing',
        fn: () => {
            const md = `[ex] <http://example.org/>

{=#summary}
[Content] {label}`;
            const { quads } = parse({ text: md });

            assert(quads.length === 0, `Fragment without subject should emit nothing, got ${quads.length}`);
        }
    },



    // §9 Edge Cases - Invalid Syntax
    {
        name: 'Malformed annotation should be ignored',
        fn: () => {
            const md = `[ex] <http://example.org/>

# Doc {=ex:doc}

[Value] {name incomplete`;
            const { quads } = parse({ text: md });

            assert(quads.length === 0, `Malformed annotation should emit nothing, got ${quads.length}`);
        }
    },

    {
        name: 'Empty annotation block should be ignored',
        fn: () => {
            const md = `[ex] <http://example.org/>

# Doc {=ex:doc}

[Value] {}`;
            const { quads } = parse({ text: md });

            assert(quads.length === 0, `Empty annotation should emit nothing, got ${quads.length}`);
        }
    },

    {
        name: 'Nested brackets should not crash',
        fn: () => {
            const md = `[ex] <http://example.org/>

# Doc {=ex:doc}

[Value [nested]] {label}`;
            const { quads } = parse({ text: md });

            assert(quads.length === 1, `Should handle nested brackets gracefully, got ${quads.length}`);
            const q = findQuad(quads, 'http://example.org/doc', 'http://www.w3.org/2000/01/rdf-schema#label', 'Value [nested]');
            assert(q, 'Should extract literal with brackets');
        }
    },

    // Fenced Code Block Tests
    {
        name: 'Fenced code blocks should skip annotation processing',
        fn: () => {
            const md = `[ex] <http://example.org/>
[schema] <http://schema.org/>

# Document {=ex:doc}

\`\`\`mdld
[This should be ignored] {label schema:description}
\`\`\`

[This should be processed] {label}`;
            const { quads } = parse({ text: md });

            assert(quads.length === 1, `Should emit 1 triple, got ${quads.length}`);
            assert(hasQuad(quads, 'http://example.org/doc', 'http://www.w3.org/2000/01/rdf-schema#label', 'This should be processed'),
                'Only content outside code blocks should be processed');
        }
    },

    {
        name: 'Fenced code blocks should process fence annotations but skip content',
        fn: () => {
            const md = `[ex] <http://example.org/>
[schema] <http://schema.org/>

# Document {=ex:doc}

\`\`\`mdld {label schema:description}
[This should be ignored] {label schema:description}
\`\`\`

[This should be processed] {label}`;
            const { quads } = parse({ text: md });

            assert(quads.length === 3, `Should emit 3 triples, got ${quads.length}`);
            assert(hasQuad(quads, 'http://example.org/doc', 'http://www.w3.org/2000/01/rdf-schema#label', '[This should be ignored] {label schema:description}'),
                'Should use content as label value');
            assert(hasQuad(quads, 'http://example.org/doc', 'http://schema.org/description', '[This should be ignored] {label schema:description}'),
                'Should use content as description value');
            assert(hasQuad(quads, 'http://example.org/doc', 'http://www.w3.org/2000/01/rdf-schema#label', 'This should be processed'),
                'Should process content outside code block');
        }
    },

    {
        name: 'Multiple fenced code blocks should all be skipped',
        fn: () => {
            const md = `[ex] <http://example.org/>
[schema] <http://schema.org/>

# Document {=ex:doc}

\`\`\`mdld
[First ignored] {label}
\`\`\`

[Processed] {label}

\`\`\`mdld {schema:description}
[Second ignored] {schema:description}
\`\`\`

[Also processed] {schema:description}`;
            const { quads } = parse({ text: md });

            assert(quads.length === 3, `Should emit 3 triples, got ${quads.length}`);
            assert(hasQuad(quads, 'http://example.org/doc', 'http://www.w3.org/2000/01/rdf-schema#label', 'Processed'),
                'Should process first content');
            assert(hasQuad(quads, 'http://example.org/doc', 'http://schema.org/description', '[Second ignored] {schema:description}'),
                'Should use second code block content as description value');
            assert(hasQuad(quads, 'http://example.org/doc', 'http://schema.org/description', 'Also processed'),
                'Should process second content');
        }
    },

    {
        name: 'Fenced code blocks with language info and attributes should be processed',
        fn: () => {
            const md = `[ex] <http://example.org/>
[schema] <http://schema.org/>

# Document {=ex:doc}

\`\`\`javascript {ex:attribute}
[Code example] {label schema:description}
console.log("hello");
\`\`\``;

            const { quads } = parse({ text: md });

            assert(quads.length === 1, `Should emit 1 triple, got ${quads.length}`);
            assert(hasQuad(quads, 'http://example.org/doc', 'http://example.org/attribute', '[Code example] {label schema:description}\nconsole.log("hello");'),
                'Should use code block content as attribute value');
        }
    },

    {
        name: 'Mixed content with fenced code blocks should work correctly',
        fn: () => {
            const md = `[ex] <http://example.org/>
[schema] <http://schema.org/>

# Document {=ex:doc}

Regular content [before] {label}

\`\`\`mdld
[Ignored content] {schema:description}
More ignored [content] {label}
\`\`\`

Regular content [after] {schema:description}`;
            const { quads } = parse({ text: md });

            assert(quads.length === 2, `Should emit 2 triples, got ${quads.length}`);
            assert(hasQuad(quads, 'http://example.org/doc', 'http://www.w3.org/2000/01/rdf-schema#label', 'before'),
                'Should process content before code block');
            assert(hasQuad(quads, 'http://example.org/doc', 'http://schema.org/description', 'after'),
                'Should process content after code block');
        }
    },

    // §4.5 CommonMark Fenced Code Block Compliance
    {
        name: 'Tilde fenced code blocks should work like backticks',
        fn: () => {
            const md = `[ex] <http://example.org/>
[schema] <http://schema.org/>

# Document {=ex:doc}

~~~mdld
[This should be ignored] {label schema:description}
~~~

[This should be processed] {label}`;
            const { quads } = parse({ text: md });

            assert(quads.length === 1, `Should emit 1 triple, got ${quads.length}`);
            assert(hasQuad(quads, 'http://example.org/doc', 'http://www.w3.org/2000/01/rdf-schema#label', 'This should be processed'),
                'Only content outside code blocks should be processed');
        }
    },

    {
        name: 'Exact fence length matching - 6 tildes require 6 tildes to close',
        fn: () => {
            const md = `[ex] <http://example.org/>

# Document {=ex:doc}

~~~~~~mdld
[Content with ~~~~ inside] {label}
More content
~~~~~~

[Processed] {label}`;
            const { quads } = parse({ text: md });

            assert(quads.length === 1, `Should emit 1 triple, got ${quads.length}`);
            assert(hasQuad(quads, 'http://example.org/doc', 'http://www.w3.org/2000/01/rdf-schema#label', 'Processed'),
                'Should process content outside code block');
        }
    },

    {
        name: 'Exact fence length matching - shorter fence should not close block',
        fn: () => {
            const md = `[ex] <http://example.org/>
[schema] <http://schema.org/>

# Document {=ex:doc}

~~~~~~mdld
[Content] {label}
~~~~~  // This should NOT close the block
// Still content [inside] {label}
~~~~~~  
// This should close the block

[Processed] {label}`;
            const { quads } = parse({ text: md });

            assert(quads.length === 1, `Should emit 1 triple, got ${quads.length}`);
            assert(hasQuad(quads, 'http://example.org/doc', 'http://www.w3.org/2000/01/rdf-schema#label', 'Processed'),
                'Should only process content outside code block');
        }
    },

    {
        name: 'Exact fence length matching - longer fence should not close block',
        fn: () => {
            const md = '[ex] <http://example.org/>\n\n[schema] < http://schema.org/>\n\n# Document {=ex:doc}\n\n~~~mdld\n[Content] {label}\n~~~~~~~~  // This should NOT close the block\nStill content [inside] {label}\n~~~  // This should close the block\n\n[Processed] {label}';
            const { quads } = parse({ text: md });

            assert(quads.length === 1, `Should emit 1 triple, got ${quads.length}`);
            assert(hasQuad(quads, 'http://example.org/doc', 'http://www.w3.org/2000/01/rdf-schema#label', 'Processed'),
                'Should only process content outside code block');
        }
    },

    {
        name: 'Mixed fence types - backticks should not close tilde blocks',
        fn: () => {
            const md = '[ex] <http://example.org/>\n\n# Document {=ex:doc}\n\n~~~mdld\n[Content] {label}\n```  // This should NOT close the tilde block\nStill content [inside] {label}\n~~~  // This should close the block\n\n[Processed] {label}';
            const { quads } = parse({ text: md });

            assert(quads.length === 1, `Should emit 1 triple, got ${quads.length}`);
            assert(hasQuad(quads, 'http://example.org/doc', 'http://www.w3.org/2000/01/rdf-schema#label', 'Processed'),
                'Should only process content outside code block');
        }
    },

    {
        name: 'Mixed fence types - tildes should not close backtick blocks',
        fn: () => {
            const md = '[ex] <http://example.org/>\n\n# Document {=ex:doc}\n\n```mdld\n[Content] {label}\n~~~  // This should NOT close the backtick block\nStill content [inside] {label}\n```  // This should close the block\n\n[Processed] {label}';
            const { quads } = parse({ text: md });

            assert(quads.length === 1, `Should emit 1 triple, got ${quads.length}`);
            assert(hasQuad(quads, 'http://example.org/doc', 'http://www.w3.org/2000/01/rdf-schema#label', 'Processed'),
                'Should only process content outside code block');
        }
    },

    {
        name: 'Nested codeblocks with different fence lengths',
        fn: () => {
            const md = '[ex] <http://example.org/>\n\n# Document {=ex:doc}\n\n~~~~mdld\n[Outer block content] {label}\n```mdld\n[This is still inside outer block] {label}\n```\nMore outer [content] {label}\n~~~~\n\n[Processed] {label}';
            const { quads } = parse({ text: md });

            assert(quads.length === 1, `Should emit 1 triple, got ${quads.length}`);
            assert(hasQuad(quads, 'http://example.org/doc', 'http://www.w3.org/2000/01/rdf-schema#label', 'Processed'),
                'Should only process content outside code block');
        }
    },

    {
        name: 'Tilde codeblocks with attributes should be processed',
        fn: () => {
            const md = '[ex] <http://example.org/>\n\n[schema] <http://schema.org//>\n\n# Document {=ex:doc}\n\n~~~javascript {ex:attribute}\n[Code example] {label schema:description}\nconsole.log("hello");\n~~~';
            const { quads } = parse({ text: md });

            assert(quads.length === 1, `Should emit 1 triple, got ${quads.length}`);
            assert(hasQuad(quads, 'http://example.org/doc', 'http://example.org/attribute', '[Code example] {label schema:description}\nconsole.log("hello");'),
                'Should use tilde code block content as attribute value');
        }
    },

    {
        name: 'Minimum fence length (3) should work for both types',
        fn: () => {
            const md = '[ex] <http://example.org/>\n\n# Document {=ex:doc}\n\n~~~\nMin tilde block\n~~~\n\n```\nMin backtick block\n```\n\n[Processed] {label}';
            const { quads } = parse({ text: md });

            assert(quads.length === 1, `Should emit 1 triple, got ${quads.length}`);
            assert(hasQuad(quads, 'http://example.org/doc', 'http://www.w3.org/2000/01/rdf-schema#label', 'Processed'),
                'Should only process content outside code blocks');
        }
    },

    {
        name: 'Fence detection should ignore indentation',
        fn: () => {
            const md = '[ex] <http://example.org/>\n\n# Document {=ex:doc}\n\n    ~~~mdld\n    [Indented content] {label}\n    ~~~\n\n[Processed] {label}';
            const { quads } = parse({ text: md });

            assert(quads.length === 1, `Should emit 1 triple, got ${quads.length}`);
            assert(hasQuad(quads, 'http://example.org/doc', 'http://www.w3.org/2000/01/rdf-schema#label', 'Processed'),
                'Should only process content outside code block');
        }
    },

    // §11 Datatype Validation
    {
        name: 'Boolean datatype handling',
        fn: () => {
            const md = `[ex] <http://example.org/>
[schema] <http://schema.org/>

# Doc {=ex:doc}

[true] {schema:active ^^xsd:boolean}
[false] {schema:completed ^^xsd:boolean}`;
            const { quads } = parse({ text: md });

            const trueQ = findQuad(quads, 'http://example.org/doc', 'http://schema.org/active', 'true');
            const falseQ = findQuad(quads, 'http://example.org/doc', 'http://schema.org/completed', 'false');

            assert(trueQ.object.datatype.value === 'http://www.w3.org/2001/XMLSchema#boolean', 'True should be boolean');
            assert(falseQ.object.datatype.value === 'http://www.w3.org/2001/XMLSchema#boolean', 'False should be boolean');
            assert(trueQ.object.value === 'true', 'True value should be "true"');
            assert(falseQ.object.value === 'false', 'False value should be "false"');
        }
    },

    // §12 Error Conditions
    {
        name: 'Invalid IRI in subject should not crash',
        fn: () => {
            const md = `[ex] <http://example.org/>
[schema] <http://schema.org/>

# Doc {=ex:invalid-iri-with spaces}

[Value] {label}`;
            const { quads } = parse({ text: md });

            // Should handle gracefully - either emit nothing or expand as-is
            assert(quads.length >= 0, 'Should not crash on invalid IRI');
        }
    },

    // §16 List Item Predicate Inheritance - REMOVED
    // List items no longer inherit predicates from context

    // Subject Chaining Tests
    {
        name: 'Subject chaining with standalone declarations',
        fn: () => {
            const md = `[ex] <http://example.org/>

## Main Event {=ex:main-event .schema:Event}
Title: [Main Title] {schema:title}
Description: [Main description] {schema:description}

{=ex:sub-event-1 .schema:Event}
Sub title: [Sub Title 1] {schema:title}
Sub description: [Sub description 1] {schema:description}

{=ex:sub-event-2 .schema:Event}
Sub title: [Sub Title 2] {schema:title}
Sub description: [Sub description 2] {schema:description}

Back to main: [Back to main] {schema:description}`;

            const { quads } = parse(md, { context: { schema: 'http://schema.org/' } });

            // Main event quads
            assert(hasQuad(quads, 'http://example.org/main-event', 'http://schema.org/title', 'Main Title'),
                'Main event title should use ex:main-event as subject');
            assert(hasQuad(quads, 'http://example.org/main-event', 'http://schema.org/description', 'Main description'),
                'Main event description should use ex:main-event as subject');

            // Sub event 1 quads
            assert(hasQuad(quads, 'http://example.org/sub-event-1', 'http://schema.org/title', 'Sub Title 1'),
                'Sub event 1 title should use ex:sub-event-1 as subject');
            assert(hasQuad(quads, 'http://example.org/sub-event-1', 'http://schema.org/description', 'Sub description 1'),
                'Sub event 1 description should use ex:sub-event-1 as subject');

            // Sub event 2 quads
            assert(hasQuad(quads, 'http://example.org/sub-event-2', 'http://schema.org/title', 'Sub Title 2'),
                'Sub event 2 title should use ex:sub-event-2 as subject');
            assert(hasQuad(quads, 'http://example.org/sub-event-2', 'http://schema.org/description', 'Sub description 2'),
                'Sub event 2 description should use ex:sub-event-2 as subject');

            // Back to main (should use previous subject ex:sub-event-2)
            assert(hasQuad(quads, 'http://example.org/sub-event-2', 'http://schema.org/description', 'Back to main'),
                'Back to main should use ex:sub-event-2 as subject');

            // Type declarations
            assert(hasQuad(quads, 'http://example.org/main-event', 'http://www.w3.org/1999/02/22-rdf-syntax-ns#type', 'http://schema.org/Event'),
                'Main event should have Event type');
            assert(hasQuad(quads, 'http://example.org/sub-event-1', 'http://www.w3.org/1999/02/22-rdf-syntax-ns#type', 'http://schema.org/Event'),
                'Sub event 1 should have Event type');
            assert(hasQuad(quads, 'http://example.org/sub-event-2', 'http://www.w3.org/1999/02/22-rdf-syntax-ns#type', 'http://schema.org/Event'),
                'Sub event 2 should have Event type');
        }
    },

    {
        name: 'Subject reset with standalone {=}',
        fn: () => {
            const md = `[ex] <http://example.org/>

## First {=ex:first}
Title: [First Title] {schema:title}
Description: [First description] {schema:description}

{=}
Title: [No subject title] {schema:title}
Description: [No subject description] {schema:description}`;

            const { quads } = parse(md, { context: { schema: 'http://schema.org/' } });

            // Should only have quads for the first subject
            assert(hasQuad(quads, 'http://example.org/first', 'http://schema.org/title', 'First Title'),
                'First title should use ex:first as subject');
            assert(hasQuad(quads, 'http://example.org/first', 'http://schema.org/description', 'First description'),
                'First description should use ex:first as subject');

            // Should not have quads after reset (no subject)
            assert(!hasQuad(quads, 'http://example.org/first', 'http://schema.org/title', 'No subject title'),
                'Should not emit title after subject reset');
            assert(!hasQuad(quads, 'http://example.org/first', 'http://schema.org/description', 'No subject description'),
                'Should not emit description after subject reset');

            assert(quads.length === 2, `Should have exactly 2 quads (title, description), got ${quads.length}`);
        }
    },

    // Soft Fragment Tests - {+#fragment} syntax
    {
        name: 'Soft fragment declaration with ?predicate',
        fn: () => {
            const md = `# Document {=ex:doc}

[Section] {+#section1 label ?schema:hasPart}`;
            const { quads } = parse(md, { context: { ex: 'http://example.org/', schema: 'http://schema.org/' } });

            assert(quads.length === 2, `Should emit 2 triples, got ${quads.length}`);
            assert(hasQuad(quads, 'http://example.org/doc#section1', 'http://www.w3.org/2000/01/rdf-schema#label', 'Section'),
                'Soft fragment should have name');
            assert(hasQuad(quads, 'http://example.org/doc', 'http://schema.org/hasPart', 'http://example.org/doc#section1'),
                'Should use soft fragment as object');
        }
    },

    {
        name: 'Soft fragment with reverse predicate !p',
        fn: () => {
            const md = `# Document {=ex:doc}

[Parent] {+#parent !schema:hasPart}`;
            const { quads } = parse(md, { context: { ex: 'http://example.org/', schema: 'http://schema.org/' } });

            assert(quads.length === 1, `Should emit 1 triple, got ${quads.length}`);
            assert(hasQuad(quads, 'http://example.org/doc#parent', 'http://schema.org/hasPart', 'http://example.org/doc'),
                'Should create reverse relationship from soft fragment to subject');
        }
    },

    {
        name: 'Soft fragment with type declaration',
        fn: () => {
            const md = `# Document {=ex:doc}

[Chapter] {+#chapter1 .schema:Section label}`;
            const { quads } = parse(md, { context: { ex: 'http://example.org/', schema: 'http://schema.org/' } });

            assert(quads.length === 2, `Should emit 2 triples, got ${quads.length}`);
            assert(hasQuad(quads, 'http://example.org/doc#chapter1', 'http://www.w3.org/1999/02/22-rdf-syntax-ns#type', 'http://schema.org/Section'),
                'Soft fragment should have type');
            assert(hasQuad(quads, 'http://example.org/doc#chapter1', 'http://www.w3.org/2000/01/rdf-schema#label', 'Chapter'),
                'Soft fragment should have name');
        }
    },

    {
        name: 'Soft fragment does not persist between annotations',
        fn: () => {
            const md = `[ex] <http://example.org/>
[schema] <http://schema.org/>

# Doc {=ex:doc}

[First] {+#frag1 ?schema:p}
[Second] {?schema:p}`;
            const { quads } = parse({ text: md });

            assert(quads.length === 1, `Should emit 1 triple, got ${quads.length}`);
            assert(hasQuad(quads, 'http://example.org/doc', 'http://schema.org/p', 'http://example.org/doc#frag1'),
                'Should use soft fragment from first annotation only');
        }
    },

    {
        name: 'Soft IRI does not persist between annotations',
        fn: () => {
            const md = `[ex] <http://example.org/>
[schema] <http://schema.org/>

# Doc {=ex:doc}

[First] {+ex:object1 ?schema:p}
[Second] {?schema:p}`;
            const { quads } = parse({ text: md });

            assert(quads.length === 1, `Should emit 1 triple, got ${quads.length}`);
            assert(hasQuad(quads, 'http://example.org/doc', 'http://schema.org/p', 'http://example.org/object1'),
                'Should use soft IRI from first annotation only');
        }
    },

    // Angle-bracket URL tests - comprehensive coverage
    {
        name: 'Angle-bracket URL soft subject behavior',
        fn: () => {
            const md = `[ex] <http://example.org/>
[@vocab] <http://example.org/>

# Document {=ex:doc}

<https://nasa.gov> {.Organization} <https://arxiv.org/abs/2301.07041> {?cites .Paper}
<https://doi.org/10.1000/xyz123> {!hasVersion .Article}`;

            const { quads } = parse({ text: md });

            assert(quads.length === 5, `Should emit 5 triples, got ${quads.length}`);

            // Type declarations use URL as soft subject
            assert(hasQuad(quads, 'https://nasa.gov', 'http://www.w3.org/1999/02/22-rdf-syntax-ns#type', 'http://example.org/Organization'),
                'Type declaration should use URL as subject');
            assert(hasQuad(quads, 'https://arxiv.org/abs/2301.07041', 'http://www.w3.org/1999/02/22-rdf-syntax-ns#type', 'http://example.org/Paper'),
                'Type declaration should use URL as subject');
            assert(hasQuad(quads, 'https://doi.org/10.1000/xyz123', 'http://www.w3.org/1999/02/22-rdf-syntax-ns#type', 'http://example.org/Article'),
                'Type declaration should use URL as subject');

            // Object predicates use current subject
            assert(hasQuad(quads, 'http://example.org/doc', 'http://example.org/cites', 'https://arxiv.org/abs/2301.07041'),
                'Object predicate should use current subject as subject');

            // Reverse predicates use URL as subject
            assert(hasQuad(quads, 'https://doi.org/10.1000/xyz123', 'http://example.org/hasVersion', 'http://example.org/doc'),
                'Reverse predicate should use URL as subject');
        }
    },

    {
        name: 'Angle-bracket URL edge cases and integration',
        fn: () => {
            const md = `[ex] <http://example.org/>
[@vocab] <http://example.org/>

# Research {=tag:research}

[NASA] {publisher} <https://nasa.gov> {?website} *Important* {emphasis}
<https://github.com/user/repo> {?cloned .Repository}
<not-a-url> {name}
<https://example.com> {name title identifier ^^xsd:anyURI}`;

            const { quads } = parse({ text: md });

            assert(quads.length === 5, `Should emit 5 triples, got ${quads.length}`);

            // Integration with other carriers
            assert(hasQuad(quads, 'tag:research', 'http://example.org/publisher', 'NASA'),
                'Should handle bracketed link');
            assert(hasQuad(quads, 'tag:research', 'http://example.org/website', 'https://nasa.gov'),
                'Should handle angle-bracket URL with object predicate');
            assert(hasQuad(quads, 'tag:research', 'http://example.org/emphasis', 'Important'),
                'Should handle emphasis');
            assert(hasQuad(quads, 'tag:research', 'http://example.org/cloned', 'https://github.com/user/repo'),
                'Should handle repository URL');
            assert(hasQuad(quads, 'https://github.com/user/repo', 'http://www.w3.org/1999/02/22-rdf-syntax-ns#type', 'http://example.org/Repository'),
                'Repository URL should get type declaration');

            // Invalid URLs and literal predicates should be ignored
            // (no additional quads for <not-a-url> or literal predicates)
        }
    },

    {
        name: 'Bracketed link type declaration uses URL as subject',
        fn: () => {
            const md = `[ex] <http://example.org/>
[@vocab] <http://example.org/>

# Document {=ex:doc}

[NASA](https://nasa.gov) {.Organization}`;
            const { quads } = parse({ text: md });

            assert(quads.length === 1, `Should emit 1 triple, got ${quads.length}`);
            assert(hasQuad(quads, 'https://nasa.gov', 'http://www.w3.org/1999/02/22-rdf-syntax-ns#type', 'http://example.org/Organization'),
                'Should use URL as subject for type declaration (consistent with <URL> behavior)');
        }
    },

    {
        name: 'List items maintain current subject context',
        fn: () => {
            const md = `[ex] <http://example.org/>

# Container {=ex:container .Container}

List items:

- Item1 {+ex:item1 ?member}
- Item2 {+ex:item2 ?member}
- Item3 {+ex:item3 ?member}`;

            const { quads } = parse({ text: md });

            // Should have: container type, 3 member relationships
            assert(quads.length === 4, `Should emit 4 triples, got ${quads.length}`);

            // Container should have type (note: .Container resolves to rdfs:Container via @vocab)
            assert(hasQuad(quads, 'http://example.org/container', 'http://www.w3.org/1999/02/22-rdf-syntax-ns#type', 'http://www.w3.org/2000/01/rdf-schema#Container'),
                'Container should have type');

            // Container should have member relationships to each item
            assert(hasQuad(quads, 'http://example.org/container', 'http://www.w3.org/2000/01/rdf-schema#member', 'http://example.org/item1'),
                'Container should have member relationship to item1');
            assert(hasQuad(quads, 'http://example.org/container', 'http://www.w3.org/2000/01/rdf-schema#member', 'http://example.org/item2'),
                'Container should have member relationship to item2');
            assert(hasQuad(quads, 'http://example.org/container', 'http://www.w3.org/2000/01/rdf-schema#member', 'http://example.org/item3'),
                'Container should have member relationship to item3');

            // Verify no standalone subject triples (list items should not create their own subjects)
            const standaloneSubjects = quads.filter(q =>
                q.subject.value.startsWith('http://example.org/item') &&
                q.predicate.value === 'http://www.w3.org/1999/02/22-rdf-syntax-ns#type'
            );
            assert(standaloneSubjects.length === 0, 'List items should not create standalone subject triples');

            // Verify the key fix: list items should be associated with container subject, not standalone
            const containerMemberQuads = quads.filter(q =>
                q.subject.value === 'http://example.org/container' &&
                q.predicate.value === 'http://www.w3.org/2000/01/rdf-schema#member'
            );
            assert(containerMemberQuads.length === 3, 'All list items should be members of container');
        }
    },

    // Diff Polarity Tests
    {
        name: 'Intra-document cancel — remove is empty',
        fn: () => {
            const md = `[my] <tag:hr@example.com,2026:>

# Employee {=my:emp456 .my:Employee}
[Software Engineer] {my:jobTitle}
[Software Engineer] {-my:jobTitle}
[Senior Software Engineer] {my:jobTitle}`;
            const { quads, remove } = parse({ text: md });

            assert(quads.length === 2, `Should emit 2 triples, got ${quads.length}`);
            assert(hasQuad(quads, 'tag:hr@example.com,2026:emp456', 'tag:hr@example.com,2026:jobTitle', 'Senior Software Engineer'),
                'Should have final job title');
            assert(hasQuad(quads, 'tag:hr@example.com,2026:emp456', 'http://www.w3.org/1999/02/22-rdf-syntax-ns#type', 'tag:hr@example.com,2026:Employee'),
                'Should have employee type');
            assert(remove.length === 0, `Remove should be empty, got ${remove.length}`);
            assert(!hasQuad(quads, 'tag:hr@example.com,2026:emp456', 'tag:hr@example.com,2026:jobTitle', 'Software Engineer'),
                'Software Engineer should be cancelled');
        }
    },

    {
        name: 'External retract — remove is populated',
        fn: () => {
            const md = `[my] <tag:hr@example.com,2026:>
# Employee {=my:emp456}
[Software Engineer] {-my:jobTitle}
[Senior Software Engineer] {my:jobTitle}`;
            const { quads, remove } = parse({ text: md });

            assert(quads.length === 1, `Should emit 1 triple, got ${quads.length}`);
            assert(hasQuad(quads, 'tag:hr@example.com,2026:emp456', 'tag:hr@example.com,2026:jobTitle', 'Senior Software Engineer'),
                'Should have final job title');
            assert(remove.length === 1, `Remove should have 1 triple, got ${remove.length}`);
            assert(hasQuad(remove, 'tag:hr@example.com,2026:emp456', 'tag:hr@example.com,2026:jobTitle', 'Software Engineer'),
                'Should have Software Engineer in remove');
        }
    },

    {
        name: 'Type migration — single annotation',
        fn: () => {
            const md = `[my] <tag:hr@example.com,2026:>
# Project Alpha {=my:proj -.my:ActiveProject .my:ArchivedProject}`;
            const { quads, remove } = parse({ text: md });

            assert(quads.length === 1, `Should emit 1 triple, got ${quads.length}`);
            assert(hasQuad(quads, 'tag:hr@example.com,2026:proj', 'http://www.w3.org/1999/02/22-rdf-syntax-ns#type', 'tag:hr@example.com,2026:ArchivedProject'),
                'Should have Archived type');
            assert(remove.length === 1, `Remove should have 1 triple, got ${remove.length}`);
            assert(hasQuad(remove, 'tag:hr@example.com,2026:proj', 'http://www.w3.org/1999/02/22-rdf-syntax-ns#type', 'tag:hr@example.com,2026:ActiveProject'),
                'Should have Active type in remove');
        }
    },

    {
        name: 'Type migration — with prior assertion in same document',
        fn: () => {
            const md = `[my] <tag:hr@example.com,2026:>
# Project Alpha {=my:proj .my:ActiveProject}
# Project Alpha {=my:proj -.my:ActiveProject .my:ArchivedProject}`;
            const { quads, remove } = parse({ text: md });

            assert(quads.length === 1, `Should emit 1 triple, got ${quads.length}`);
            assert(hasQuad(quads, 'tag:hr@example.com,2026:proj', 'http://www.w3.org/1999/02/22-rdf-syntax-ns#type', 'tag:hr@example.com,2026:ArchivedProject'),
                'Should have Archived type');
            assert(remove.length === 0, `Remove should be empty, got ${remove.length}`);
            assert(!hasQuad(quads, 'tag:hr@example.com,2026:proj', 'http://www.w3.org/1999/02/22-rdf-syntax-ns#type', 'tag:hr@example.com,2026:ActiveProject'),
                'Active type should be cancelled');
        }
    },

    {
        name: 'Object triple remove',
        fn: () => {
            const md = `[my] <tag:hr@example.com,2026:>
# Team {=my:team789}
[old member] {-?my:hasMember +my:emp123}`;
            const { quads, remove } = parse({ text: md });

            assert(quads.length === 0, `Should emit 0 triples, got ${quads.length}`);
            assert(remove.length === 1, `Remove should have 1 triple, got ${remove.length}`);
            assert(hasQuad(remove, 'tag:hr@example.com,2026:team789', 'tag:hr@example.com,2026:hasMember', 'tag:hr@example.com,2026:emp123'),
                'Should have member relationship in remove');
        }
    },

    {
        name: 'Reverse triple remove',
        fn: () => {
            const md = `[my] <tag:hr@example.com,2026:>
# Chapter {=my:ch1}
[Book] {-!my:hasPart +my:book}`;
            const { quads, remove } = parse({ text: md });

            assert(quads.length === 0, `Should emit 0 triples, got ${quads.length}`);
            assert(remove.length === 1, `Remove should have 1 triple, got ${remove.length}`);
            assert(hasQuad(remove, 'tag:hr@example.com,2026:book', 'tag:hr@example.com,2026:hasPart', 'tag:hr@example.com,2026:ch1'),
                'Should have reverse relationship in remove');
        }
    },

    {
        name: 'Block carriers — all types',
        fn: () => {
            const md = `[my] <tag:hr@example.com,2026:>
{=my:doc}
# Old Title {-label}
# New Title {label}
> old quote {-prov:value}
> new quote {prov:value}`;
            const { quads, remove } = parse({ text: md });

            assert(quads.length === 2, `Should emit 2 triples, got ${quads.length}`);
            assert(hasQuad(quads, 'tag:hr@example.com,2026:doc', 'http://www.w3.org/2000/01/rdf-schema#label', 'New Title'),
                'Should have new title');
            assert(hasQuad(quads, 'tag:hr@example.com,2026:doc', 'http://www.w3.org/ns/prov#value', 'new quote'),
                'Should have new quote');
            assert(remove.length === 2, `Remove should have 2 triples, got ${remove.length}`);
            assert(hasQuad(remove, 'tag:hr@example.com,2026:doc', 'http://www.w3.org/2000/01/rdf-schema#label', 'Old Title'),
                'Should have old title in remove');
            assert(hasQuad(remove, 'tag:hr@example.com,2026:doc', 'http://www.w3.org/ns/prov#value', 'old quote'),
                'Should have old quote in remove');
        }
    },

    {
        name: 'Mixed polarity — same annotation',
        fn: () => {
            const md = `[my] <tag:hr@example.com,2026:>
# Doc {=my:doc -.my:Draft .my:Published -my:version}
[2.0] {my:version}`;
            const { quads, remove } = parse({ text: md });

            assert(quads.length === 2, `Should emit 2 triples, got ${quads.length}`);
            assert(hasQuad(quads, 'tag:hr@example.com,2026:doc', 'http://www.w3.org/1999/02/22-rdf-syntax-ns#type', 'tag:hr@example.com,2026:Published'),
                'Should have Published type');
            assert(hasQuad(quads, 'tag:hr@example.com,2026:doc', 'tag:hr@example.com,2026:version', '2.0'),
                'Should have version 2.0');
            assert(remove.length === 2, `Remove should have 2 triples, got ${remove.length}`);
            assert(hasQuad(remove, 'tag:hr@example.com,2026:doc', 'http://www.w3.org/1999/02/22-rdf-syntax-ns#type', 'tag:hr@example.com,2026:Draft'),
                'Should have Draft type in remove');
            assert(hasQuad(remove, 'tag:hr@example.com,2026:doc', 'tag:hr@example.com,2026:version', 'Doc'),
                'Should have version Doc in remove');
        }
    },

    {
        name: 'Subject context unaffected by remove token',
        fn: () => {
            const md = `[my] <tag:hr@example.com,2026:>
# Employee {=my:emp456}
[Engineer] {-my:jobTitle}
[Alice] {my:name}`;
            const { quads, remove } = parse({ text: md });

            assert(quads.length === 1, `Should emit 1 triple, got ${quads.length}`);
            assert(hasQuad(quads, 'tag:hr@example.com,2026:emp456', 'tag:hr@example.com,2026:name', 'Alice'),
                'Should have name Alice');
            assert(remove.length === 1, `Remove should have 1 triple, got ${remove.length}`);
            assert(hasQuad(remove, 'tag:hr@example.com,2026:emp456', 'tag:hr@example.com,2026:jobTitle', 'Engineer'),
                'Should have Engineer job title in remove');
        }
    },

    {
        name: 'Invalid -= — warning, not error',
        fn: () => {
            const md = `[my] <tag:hr@example.com,2026:>
# Doc {-=my:doc .my:Article}`;
            const { quads, remove } = parse({ text: md });

            assert(quads.length === 1, `Should emit 1 triple, got ${quads.length}`);
            assert(hasQuad(quads, 'tag:hr@example.com,2026:doc', 'http://www.w3.org/1999/02/22-rdf-syntax-ns#type', 'tag:hr@example.com,2026:Article'),
                'Should have Article type');
            assert(remove.length === 0, `Remove should be empty, got ${remove.length}`);
        }
    },

    {
        name: 'Hard invariant — quads ∩ remove = ∅',
        fn: () => {
            const md = `[my] <tag:hr@example.com,2026:>
# Test {=my:test}
[value] {label}
[value] {-label}
[value2] {label}`;
            const { quads, remove } = parse({ text: md });

            // Check that no quad appears in both arrays
            const quadKeys = new Set();
            quads.forEach(q => {
                quadKeys.add(`${q.subject.value}|${q.predicate.value}|${q.object.value}`);
            });

            let overlap = false;
            remove.forEach(q => {
                const key = `${q.subject.value}|${q.predicate.value}|${q.object.value}`;
                if (quadKeys.has(key)) {
                    overlap = true;
                }
            });

            assert(!overlap, 'Hard invariant violated: quads ∩ remove should be empty');
            assert(quads.length === 1, `Should have 1 quad, got ${quads.length}`);
            assert(remove.length === 0, `Remove should be empty for intra-document cancellation, got ${remove.length}`);
        }
    },

    {
        name: 'SFC blocks are treated as opaque content',
        fn: () => {
            const md = `[ex] <http://example.org/>

# Document {=ex:doc}

<script>
[NotAQuad] {ex:fake}
</script>

<style>
.AlsoNotAQuad { color: red; }
</style>

<!-- [CommentedOut] {ex:hidden} -->

<template>
  <div>[NestedFake] {ex:nested}</div>
  <template>
    [DeepFake] {ex:deep}
  </template>
</template>

[RealQuad] {ex:real}`;
            const { quads } = parse({ text: md });

            // Core assertion: only 1 quad should survive — all SFC content is opaque
            assert(quads.length === 1, `Should emit exactly 1 quad, got ${quads.length}`);

            // Verify the surviving quad is the one outside SFC blocks
            assert(quads[0].subject.value === 'http://example.org/doc',
                `Subject should be ex:doc, got ${quads[0].subject.value}`);
            assert(quads[0].predicate.value === 'http://example.org/real',
                `Predicate should be ex:real, got ${quads[0].predicate.value}`);
            assert(quads[0].object.value === 'RealQuad',
                `Object should be "RealQuad", got ${quads[0].object.value}`);
        }
    },

    // Round-trip safety with visual styles and duplicate labels
    {
        name: 'Generate - round-trip safety with labels, numbers, dates, booleans',
        fn: () => {
            const quads = [
                // Organization with label
                {
                    subject: { value: 'http://example.org/org', termType: 'NamedNode' },
                    predicate: { value: 'http://www.w3.org/1999/02/22-rdf-syntax-ns#type', termType: 'NamedNode' },
                    object: { value: 'http://www.w3.org/ns/prov#Organization', termType: 'NamedNode' }
                },
                {
                    subject: { value: 'http://example.org/org', termType: 'NamedNode' },
                    predicate: { value: 'http://www.w3.org/2000/01/rdf-schema#label', termType: 'NamedNode' },
                    object: { value: 'ACME Inc.', termType: 'Literal', datatype: { value: 'http://www.w3.org/2001/XMLSchema#string' } }
                },
                // Person with multiple labels, various datatypes
                {
                    subject: { value: 'http://example.org/person', termType: 'NamedNode' },
                    predicate: { value: 'http://www.w3.org/1999/02/22-rdf-syntax-ns#type', termType: 'NamedNode' },
                    object: { value: 'http://www.w3.org/ns/prov#Person', termType: 'NamedNode' }
                },
                {
                    subject: { value: 'http://example.org/person', termType: 'NamedNode' },
                    predicate: { value: 'http://www.w3.org/2000/01/rdf-schema#label', termType: 'NamedNode' },
                    object: { value: 'Alice Smith', termType: 'Literal', datatype: { value: 'http://www.w3.org/2001/XMLSchema#string' } }
                },
                // Second label for same person (should survive round-trip)
                {
                    subject: { value: 'http://example.org/person', termType: 'NamedNode' },
                    predicate: { value: 'http://www.w3.org/2000/01/rdf-schema#label', termType: 'NamedNode' },
                    object: { value: 'Alicia', termType: 'Literal', datatype: { value: 'http://www.w3.org/2001/XMLSchema#string' } }
                },
                // Various datatypes
                {
                    subject: { value: 'http://example.org/person', termType: 'NamedNode' },
                    predicate: { value: 'http://example.org/birthDate', termType: 'NamedNode' },
                    object: { value: '1994-09-21', termType: 'Literal', datatype: { value: 'http://www.w3.org/2001/XMLSchema#date' } }
                },
                {
                    subject: { value: 'http://example.org/person', termType: 'NamedNode' },
                    predicate: { value: 'http://example.org/salary', termType: 'NamedNode' },
                    object: { value: '75000', termType: 'Literal', datatype: { value: 'http://www.w3.org/2001/XMLSchema#integer' } }
                },
                {
                    subject: { value: 'http://example.org/person', termType: 'NamedNode' },
                    predicate: { value: 'http://example.org/rating', termType: 'NamedNode' },
                    object: { value: '4.5', termType: 'Literal', datatype: { value: 'http://www.w3.org/2001/XMLSchema#decimal' } }
                },
                {
                    subject: { value: 'http://example.org/person', termType: 'NamedNode' },
                    predicate: { value: 'http://example.org/isActive', termType: 'NamedNode' },
                    object: { value: 'true', termType: 'Literal', datatype: { value: 'http://www.w3.org/2001/XMLSchema#boolean' } }
                },
                {
                    subject: { value: 'http://example.org/person', termType: 'NamedNode' },
                    predicate: { value: 'http://example.org/email', termType: 'NamedNode' },
                    object: { value: 'alice@example.com', termType: 'Literal', datatype: { value: 'http://www.w3.org/2001/XMLSchema#string' } }
                },
                // Object link
                {
                    subject: { value: 'http://example.org/person', termType: 'NamedNode' },
                    predicate: { value: 'http://example.org/worksAt', termType: 'NamedNode' },
                    object: { value: 'http://example.org/org', termType: 'NamedNode' }
                }
            ];

            const context = { ex: 'http://example.org/' };

            // Generate MDLD (no primarySubject needed for this test)
            const { text, context: cont } = generate({ quads, context });

            // Parse it back
            const result = parse({ text, context: cont });

            // Verify all quads survive round-trip
            // Two labels
            assert(hasQuad(result.quads, 'http://example.org/person', 'http://www.w3.org/2000/01/rdf-schema#label', 'Alice Smith'),
                'First label should survive round-trip');
            assert(hasQuad(result.quads, 'http://example.org/person', 'http://www.w3.org/2000/01/rdf-schema#label', 'Alicia'),
                'Second label should survive round-trip');

            // Datatypes
            assert(hasQuad(result.quads, 'http://example.org/person', 'http://example.org/birthDate', '1994-09-21'),
                'Date should survive round-trip');
            assert(hasQuad(result.quads, 'http://example.org/person', 'http://example.org/salary', '75000'),
                'Integer should survive round-trip');
            assert(hasQuad(result.quads, 'http://example.org/person', 'http://example.org/rating', '4.5'),
                'Decimal should survive round-trip');
            assert(hasQuad(result.quads, 'http://example.org/person', 'http://example.org/isActive', 'true'),
                'Boolean should survive round-trip');
            assert(hasQuad(result.quads, 'http://example.org/person', 'http://example.org/email', 'alice@example.com'),
                'String literal should survive round-trip');

            // Object link
            assert(hasQuad(result.quads, 'http://example.org/person', 'http://example.org/worksAt', 'http://example.org/org'),
                'Object link should survive round-trip');

            // Types
            assert(hasQuad(result.quads, 'http://example.org/org', 'http://www.w3.org/1999/02/22-rdf-syntax-ns#type', 'http://www.w3.org/ns/prov#Organization'),
                'Organization type should survive round-trip');
            assert(hasQuad(result.quads, 'http://example.org/person', 'http://www.w3.org/1999/02/22-rdf-syntax-ns#type', 'http://www.w3.org/ns/prov#Person'),
                'Person type should survive round-trip');

            // Count quads - should have exactly 11
            assert(result.quads.length === 11, `Should have 11 quads after round-trip, got ${result.quads.length}`);
        }
    },

    // Issue #6: a trailing {...} touching an inline carrier inside a block
    // item binds to that carrier; only a bare trailing {...} stays a
    // block-level annotation.
    {
        name: 'Block carriers - trailing annotation binds to inline carrier (list)',
        fn: () => {
            const md = `[ex] <http://example.org/>

# Document {=ex:doc .ex:Article label}

- also known as _Artificial Intelligence_{ex:altLabel}`;
            const result = parse({ text: md });
            assert(hasQuad(result.quads, 'http://example.org/doc', 'http://example.org/altLabel', 'Artificial Intelligence'),
                `Expected altLabel "Artificial Intelligence", got ${JSON.stringify(result.quads.map(q => q.object.value))}`);
            assert(!hasQuad(result.quads, 'http://example.org/doc', 'http://example.org/altLabel', 'also known as _Artificial Intelligence_'),
                'List item text should not become the literal');
            assert(result.md.includes('- also known as _Artificial Intelligence_'),
                'Clean md should keep item text and drop the annotation');
            assert(!result.md.includes('{ex:altLabel}'), 'Annotation should be stripped from md');
        }
    },
    {
        name: 'Block carriers - trailing annotation binds to inline carrier (blockquote)',
        fn: () => {
            const md = `[ex] <http://example.org/>

# Document {=ex:doc .ex:Article label}

> also known as _Artificial Intelligence_{ex:altLabel}`;
            const result = parse({ text: md });
            assert(hasQuad(result.quads, 'http://example.org/doc', 'http://example.org/altLabel', 'Artificial Intelligence'),
                `Expected altLabel "Artificial Intelligence", got ${JSON.stringify(result.quads.map(q => q.object.value))}`);
        }
    },
    {
        name: 'Block carriers - trailing annotation binds to inline carrier (heading)',
        fn: () => {
            const md = `[ex] <http://example.org/>

# Document {=ex:doc .ex:Article label}

## Sub _em_{ex:altLabel}`;
            const result = parse({ text: md });
            assert(hasQuad(result.quads, 'http://example.org/doc', 'http://example.org/altLabel', 'em'),
                `Expected altLabel "em", got ${JSON.stringify(result.quads.map(q => q.object.value))}`);
        }
    },
    {
        name: 'Block carriers - bare trailing annotation still claims whole item (list)',
        fn: () => {
            const md = `[ex] <http://example.org/>

# Document {=ex:doc .ex:Article label}

- plain value {ex:altLabel}`;
            const result = parse({ text: md });
            assert(hasQuad(result.quads, 'http://example.org/doc', 'http://example.org/altLabel', 'plain value'),
                `Expected altLabel "plain value", got ${JSON.stringify(result.quads.map(q => q.object.value))}`);
        }
    },
    {
        name: 'Block carriers - carrier mid-item does not steal trailing annotation',
        fn: () => {
            const md = `[ex] <http://example.org/>

# Document {=ex:doc .ex:Article label}

- see [docs](http://d) for details {ex:note}`;
            const result = parse({ text: md });
            assert(hasQuad(result.quads, 'http://example.org/doc', 'http://example.org/note', 'see [docs](http://d) for details'),
                `Expected note with whole item text, got ${JSON.stringify(result.quads.map(q => [q.predicate.value, q.object.value]))}`);
        }
    }
];
