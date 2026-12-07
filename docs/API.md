# MD-LD API Reference

Complete API documentation for MD-LD parser with tested examples.

## Core Functions

### `parse({ text, context, dataFactory, graph })`

Parse MD-LD markdown and return RDF quads.

**Parameters (named object):**
- `text` (string, required) — MD-LD formatted text
- `context` (object, optional) — Prefix mappings (default: `{}`)
- `dataFactory` (object, optional) — Custom RDF/JS DataFactory
- `graph` (string, optional) — Named graph IRI

**Returns:** `{ quads, remove, statements, origin, context, primarySubject, primary, md }`

- `quads` — Array of RDF/JS Quads (final resolved graph state)
- `remove` — Array of RDF/JS Quads (external retractions targeting prior state)
- `statements` — Array of elevated rdf:Statement quads (golden graph)
- `origin` — Lean origin tracking object with quadIndex for UI navigation
- `context` — Final context used (includes prefixes)
- `primarySubject` — String IRI or null (canonical append identity)
- `primary` — Object containing primary metadata (semantic surface descriptor)
- `md` — Clean markdown without annotations

**Dual-Layer Architecture:**

| Layer | Field | Purpose | Use Cases |
|-------|-------|---------|-----------|
| **Canonical Identity** | `primarySubject` | Append routing, storage, synchronization | `append()`, file placement, authority validation |
| **Semantic Surface** | `primary` | UI, indexing, navigation, agent orientation | Dashboards, search, previews, timelines |

**Primary Object Structure:**
```javascript
primary: {
    subject: string | null,     // First non-fragment subject declaration
    type: string | null,       // First rdf:type declaration
    label: string | null,      // First rdfs:label literal
    comment: string | null     // First rdfs:comment literal
}
```

> Legacy: `parse(text, options)` supported for backward compatibility (deprecated)

#### Basic Example

```javascript
import { parse } from 'mdld-parse';

const result = parse(`
[ex] <http://example.org/>

# Document {=ex:doc .ex:Article}
[Alice] {?ex:author =ex:alice .prov:Person ex:firstName label}
[Smith] {ex:lastName}`);

console.log(result.quads);
// [
//   {
//     subject: { termType: 'NamedNode', value: 'http://example.org/doc' },
//     predicate: { termType: 'NamedNode', value: 'http://www.w3.org/1999/02/22-rdf-syntax-ns#type' },
//     object: { termType: 'NamedNode', value: 'http://example.org/Article' }
//   },
//   {
//     subject: { termType: 'NamedNode', value: 'http://example.org/doc' },
//     predicate: { termType: 'NamedNode', value: 'http://example.org/author' },
//     object: { termType: 'NamedNode', value: 'http://example.org/alice' }
//   },
//   {
//     subject: { termType: 'NamedNode', value: 'http://example.org/alice' },
//     predicate: { termType: 'NamedNode', value: 'http://www.w3.org/2000/01/rdf-schema#label' },
//     object: { termType: 'Literal', value: 'Alice' }
//   },
//   {
//     subject: { termType: 'NamedNode', value: 'http://example.org/alice' },
//     predicate: { termType: 'NamedNode', value: 'http://example.org/firstName' },
//     object: { termType: 'Literal', value: 'Alice' }
//   },
//   {
//     subject: { termType: 'NamedNode', value: 'http://example.org/alice' },
//     predicate: { termType: 'NamedNode', value: 'http://example.org/lastName' },
//     object: { termType: 'Literal', value: 'Smith' }
//   }
// ]
```

#### Polarity Example

```javascript
const result = parse({ 
  text: `# Article {=ex:article .ex:Article}
  
[Bob] {+ex:bob -?ex:author} is not an author of this article, it's [Alice] {+ex:alice ?ex:author}.
`,  // Remove previous author
  context: { ex: 'http://example.org/' } 
});

console.log(result.quads);
// [
//   {
//     subject: { termType: 'NamedNode', value: 'http://example.org/article' },
//     predicate: { termType: 'NamedNode', value: 'http://www.w3.org/1999/02/22-rdf-syntax-ns#type' },
//     object: { termType: 'NamedNode', value: 'http://example.org/Article' }
//   },
//   {
//     subject: { termType: 'NamedNode', value: 'http://example.org/article' },
//     predicate: { termType: 'NamedNode', value: 'http://example.org/author' },
//     object: { termType: 'NamedNode', value: 'http://example.org/alice' }
//   }
// ]

console.log(result.remove);
// [] - Empty because Alice author was cancelled in-stream
```

#### External Retraction Example

```javascript
const result2 = parse({ text:
  `# Article {=ex:article}
  [Alice] {+ex:alice -?ex:author}`,  // External retract (Alice not in current state)
   context: { ex: 'http://example.org/' } }
);

console.log(result2.remove);
// [
//   {
//     subject: { termType: 'NamedNode', value: 'http://example.org/article' },
//     predicate: { termType: 'NamedNode', value: 'http://example.org/author' },
//     object: { termType: 'NamedNode', value: 'http://example.org/alice' }
//   }
// ]
```

### `merge(docs, options)`

Merge multiple MDLD documents with diff polarity resolution.

**Parameters:**
- `docs` (array) — Array of markdown strings or ParseResult objects
- `options` (object, optional):
  - `context` (object) — Prefix mappings (merged with DEFAULT_CONTEXT)

**Returns:** `{ quads, remove, statements, origin, context, primarySubjects, primary }`

- `quads` — Merged array of RDF/JS Quads
- `remove` — Array of retractions from merge process
- `statements` — Array of elevated rdf:Statement quads from all documents
- `origin` — Merge origin with document chain:
  - `documents` — Array of document metadata
  - `quadIndex` — Combined quad index from all documents
- `context` — Final merged context
- `primarySubjects` — Array of string IRIs (canonical append identities, ordered by merge)
- `primary` — Array of primary objects (semantic surface descriptors, ordered by merge)

**Dual-Layer Architecture:**

| Layer | Field | Purpose | Use Cases |
|-------|-------|---------|-----------|
| **Canonical Identity** | `primarySubjects` | Append routing, storage, synchronization | Multi-document append, file organization |
| **Semantic Surface** | `primary` | UI, indexing, navigation, agent orientation | Vault indexing, document discovery, search |

**Primary Object Array Structure:**
```javascript
primary: [
    {
        subject: string | null,     // First non-fragment subject declaration
        type: string | null,       // First rdf:type declaration
        label: string | null,      // First rdfs:label literal
        comment: string | null     // First rdfs:comment literal
    },
    // ... one object per document
]
```

#### Basic Merge Example

```javascript
import { merge } from 'mdld-parse';

const merged = merge([
  `# Article {=ex:article}
  [Bob] {author}`,
  `# Article {=ex:article}
  [Bob] {-author}
  [Charlie] {author}`
], { context: { ex: 'http://example.org/' } });

console.log(merged.quads.length); // 2 (type + Charlie author)
console.log(merged.remove.length); // 1 (Bob author removal)
```

#### Version Control Example

```javascript
const v1 = `# Article {=ex:article .ex:Article}
[Alice] {author}
[Draft] {status}`;

const v2 = `# Article {=ex:article}
[Alice] {-author}        // Retract original
[Bob] {author}           // Add new author
[Draft] {-status}        // Retract draft status
[Published] {status}     // Add published status`;

const merged = merge([v1, v2]);
console.log(merged.quads.map(q => `${q.subject.value.split('/').pop()} ${q.predicate.value} ${q.object.value}`));
// ['article rdf:type Article', 'article author Bob', 'article status Published']
```

### `generate({ quads, context, primarySubject, compactInline, renderReverse, remove })`

Generate deterministic MDLD from RDF quads with visual styling and diff generation.

**Parameters (named object):**
- `quads` (array, required) — Array of RDF/JS Quads to convert
- `context` (object, optional) — Prefix mappings (default: `{}`)
- `primarySubject` (string, optional) — IRI to place first in output (requires `renderReverse: true` for reverse connections)
- `compactInline` (boolean, optional) — Enable inline type/label compaction for referenced subjects (default: `false`)
- `renderReverse` (boolean, optional) — Enable reverse connection rendering as `!p` annotations (default: `false`)
- `remove` (array, optional) — Array of RDF/JS Quads to retract (for diff generation)

**Returns:** `{ text, context, compactStats }`

- `text` — Generated MDLD markdown
- `context` — Final context used (includes defaults)
- `compactStats` — Compaction metrics:
  - `compactedSubjects` (number) — Subjects compacted with inline types/labels
  - `skippedHeadings` (number) — Headings skipped due to compaction
  - `inlineAnnotations` (number) — Inline type/label annotations rendered

#### Generate Example

```javascript
import { generate } from 'mdld-parse';

const quads = [
  {
    subject: { termType: 'NamedNode', value: 'http://example.org/article' },
    predicate: { termType: 'NamedNode', value: 'http://www.w3.org/1999/02/22-rdf-syntax-ns#type' },
    object: { termType: 'NamedNode', value: 'http://example.org/Article' }
  },
  {
    subject: { termType: 'NamedNode', value: 'http://example.org/article' },
    predicate: { termType: 'NamedNode', value: 'http://example.org/author' },
    object: { termType: 'NamedNode', value: 'http://example.org/alice' }
  }
];

const result = generate({
  quads,
  context: { ex: 'http://example.org/' }
});

console.log(result.text);
// # Article {=ex:article .ex:Article}
//
// > alice {+ex:alice ?ex:author}
```

#### Diff Generation Example

```javascript
import { generate, DataFactory } from 'mdld-parse';

const { namedNode, literal } = DataFactory;

const quads = [
  DataFactory.quad(
    namedNode('http://example.org/doc'),
    namedNode('http://example.org/author'),
    literal('Alice')
  )
];

const remove = [
  DataFactory.quad(
    namedNode('http://example.org/doc'),
    namedNode('http://example.org/author'),
    literal('Smith')
  )
];

const { text } = generate({
  quads,
  remove,
  context: { ex: 'http://example.org/' }
});

console.log(text);
// [ex] <http://example.org/>
//
// # doc {=ex:doc}
// [Alice] {ex:author}
// [Smith] {-ex:author}
```

See [Diff Generation](./diff.md) for comprehensive diff documentation.

### `locate(quad, origin)`

Locate the origin entry for a quad using the lean origin system.

**Parameters:**
- `quad` (object) — The quad to locate (subject, predicate, object)
- `origin` (object) — Origin object containing quadIndex

**Returns:** `{ blockId, range, carrierType, subject, predicate, context, value, polarity }` or `null`

- `blockId` — ID of the containing block
- `range` — Character range of the carrier in the source text
- `carrierType` — Type of carrier (heading, blockquote, span)
- `subject` — Subject IRI of the quad
- `predicate` — Predicate IRI of the quad
- `context` — Context object inherited from parsing
- `value` — Raw carrier text content
- `polarity` — '+' for assertions, '-' for retractions

#### Locate Example

```javascript
import { parse, locate } from 'mdld-parse';

const result = parse({ text: mdldText,  context: { ex: 'http://example.org/' } });
const quad = result.quads[0]; // Find a quad to locate

const location = locate(quad, result.origin);

console.log(location.range); // { start: 38, end: 44 }
console.log(location.value); // "Alice"
console.log(location.carrierType); // "blockquote"
```

## Utility Functions

```javascript
import {
  DEFAULT_CONTEXT,    // Default prefix mappings
  DataFactory,        // RDF/JS DataFactory instance
  hash,              // String hashing function
  expandIRI,         // IRI expansion with context
  shortenIRI,        // IRI shortening with context
  parseSemanticBlock // Parse semantic block syntax
} from 'mdld-parse';
```

### DEFAULT_CONTEXT

```javascript
{
  '@vocab': 'http://www.w3.org/2000/01/rdf-schema#',
  'rdf': 'http://www.w3.org/1999/02/22-rdf-syntax-ns#',
  'rdfs': 'http://www.w3.org/2000/01/rdf-schema#',
  'xsd': 'http://www.w3.org/2001/XMLSchema#',
  'sh': 'http://www.w3.org/ns/shacl#',
  'prov': 'http://www.w3.org/ns/prov#'
}
```

### DataFactory

RDF/JS DataFactory instance for creating RDF terms:

```javascript
DataFactory.namedNode('http://example.org/subject')
DataFactory.literal('value')
DataFactory.quad(subject, predicate, object, graph)
```

### Hash Function

Generate consistent hashes for identifiers:

```javascript
hash('content') // Returns: '5f4dcc3b5aa765d61d8327deb882cf99'
```

### IRI Expansion/Shortening

Context-aware IRI manipulation:

```javascript
const context = { ex: 'http://example.org/' };

expandIRI('ex:term', context)     // 'http://example.org/term'
shortenIRI('http://example.org/term', context) // 'ex:term'
```

### Semantic Block Parser

Parse individual annotation blocks:

```javascript
parseSemanticBlock('{author}', context) // Returns parsed annotation object
```

## Error Handling

### Common Errors

- **Invalid syntax** - Malformed annotations or prefixes
- **Missing context** - Undefined prefixes in IRI expansion
- **Type errors** - Invalid datatype or language combinations

### Error Messages

The parser provides clear error messages with line numbers:

```javascript
try {
  const result = parse({text:invalidMarkdown});
} catch (error) {
  console.error(error.message); // "Invalid annotation at line 5: ..."
}
```

## SHACL: `evaluate()` / `validate()` / `extract()`

The shape engine is documented in [SHACL: Validation and Extraction](./shapes.md).
`evaluate(options)` is the core operation — one traversal returns
`{ conforms, violations, records, illTyped }` where violations and
conformance-gated POJOs are mutually exclusive views of the same
evaluation, and `illTyped` lists literals whose `^^datatype` lexical form
is invalid for the declared XSD type (shape-independent data defects).
`validate()` and `extract()` are thin projections over it. Key options:
`byNode` (default `true`), `maxDepth`, `context`. `checkLiterals(quads)`
runs the datatype sweep standalone; `DATATYPES` is the registry.

## Performance Characteristics

- **O(n) parsing** - Single pass, linear time complexity
- **Memory efficient** - Streaming-friendly, minimal state
- **Deterministic** - Same input always produces same output
- **Zero dependencies** - Pure JavaScript implementation

## RDF/JS Compatibility

Generated quads are standard RDF/JS Quad objects compatible with:

- **n3.js** - Turtle/N-Triples serialization
- **rdflib.js** - RDF store and reasoning
- **sparqljs** - SPARQL queries and updates
- **rdf-ext** - Extended RDF utilities

## Browser Support

MD-LD works in modern browsers with ES module support:

```html
<script type="module">
  import { parse } from 'https://cdn.jsdelivr.net/npm/mdld-parse/+esm';
  
  const result = parse('# Hello {=ex:hello label}');
</script>
```

## Node.js Support

Full Node.js support with CommonJS and ES modules:

```javascript
// ES Modules
import { parse } from 'mdld-parse';

// CommonJS
const { parse } = require('mdld-parse');
```
