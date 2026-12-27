# MD-LD

**Markdown-Linked Data** — Write RDF knowledge graphs as plain Markdown. Parse to quads, generate back, merge documents. Zero dependencies, round-trip safe.

MD-LD is the only RDF format that is both writable by humans and parseable by machines in the same document. Unlike Turtle (write-only), JSON-LD (machine-only), and RDFa (embedded-in-HTML-only), MD-LD annotations flow with natural Markdown prose — making knowledge graphs readable without a renderer.

**[mdld.js.org](https://mdld.js.org/)**

[![NPM](https://img.shields.io/npm/v/mdld-parse)](https://www.npmjs.com/package/mdld-parse/)

## 🎯 What is MD-LD?

MD-LD is not just another RDF syntax. It's a **universal semantic writing interface** that removes the intermediary between human text and machine-readable graphs.

Traditional systems require:
```
Human → UI → App Logic → Hidden Database → APIs → Exports
```

MD-LD enables:
```
Human text → Graph immediately
```

**Core value:** Author and maintain knowledge graphs as plain text with deterministic round-trip safety. No platforms, databases, or proprietary SaaS mediation required.

```markdown
[ex] <tag:ame@example.com,2026:>

# Alice {=ex:alice .prov:Person label}

Her name is **Alice Smith** {ex:fullName}. Email: `alice@example.com` {ex:email}.
She knows *Bob* {+ex:bob ?ex:knows}.
```

**Generates RDF quads** that work with n3.js, rdflib, and any RDF/JS-compatible library.

## ⚙️ The Core Invariant

MD-LD is built on one transformation, and everything else is a view of it:

```
text ──parse()──▶ quads ──evaluate()──▶ { violations, records }
  ▲                  │                        │
  └──generate()──────┘                        └── shapes: validate + extract
```


This architecture — **generating meaning from structured input in a single forward pass with feedback correction** — is not an engineering choice. It is a civilizational invariant discovered independently across 2,500 years:

| System | Structured Input | Forward Pass | Feedback Correction | Generated Meaning |
|--------|-----------------|--------------|---------------------|-------------------|
| Pāṇini (c. 4th c. BCE) | Dhātu + pratyaya + kāraka frame | Sūtra sequence, no backtracking | Anuvṛtti context carrying; later sūtras restrict earlier ones | Correct word form |
| Husserl (1900–1936) | Hyletic data + intentional horizon | Noetic synthesis, temporally irreversible | Passive synthesis / fulfillment confirms or corrects active intention | Lived meaning |
| Predictive Processing (Friston, Clark) | Sensory data + generative model | Top-down prediction through hierarchy | Bottom-up prediction error updates model | Perceptual experience |
| MD-LD | Annotated Markdown text | Single-pass `parse()`, left-to-right scan | `evaluate()` returns SHACL violations; round-trip tests canonical fidelity | Valid RDF knowledge graph |

All four solve the same problem: producing coherent, grounded, corrigible meaning under resource constraints. The solution space has exactly one topology. MD-LD occupies it not by imitation but by convergence — when you strip away platform dependencies, proprietary formats, and bidirectional parsing complexity, you arrive at the same architecture Pāṇini arrived at. This is why the engine fits in 248 kB: minimal complete specifications are inherently compact.

- **`parse(text)`** turns prose into a canonical `quads` graph with used `context` — every annotation carrier is a fact, every fact has an address (`origin`) also pure prose (`md`) without annotations is returned to check for meaning consistency and leftover broken `{}` brackets. 
- **`evaluate({ quads, shapes })`** is the engine's backbone: *one traversal* produces both `violations` (what failed SHACL shapes) and `records` (conformance-gated typed POJOs — every emitted key is a validated fact). The two views are mutually exclusive by construction, so they can never disagree. `evaluate({ text })` skips the manual `parse()` step entirely — source goes in, verdict and records come out.
- **`generate({ quads })`** renders the same graph back as canonical MD-LD — byte-identical for equal quad sets, making text a fixed point of the graph.

Validation and extraction are the same operation: the shapes that reject bad data are the schemas that project good data. This is what makes MD-LD a *knowledge substrate* rather than a file format — agents, editors, and pipelines all speak the same `{ quads, violations, records }` contract.

## 🚀 Quick Start

**Zero install — paste into any browser console:**

```javascript
const m = await import('https://mdld.js.org/mdld-parse.js')
const { parse, evaluate, shortenIRI, recordTable } = m
const mdld = `[ex] <tag:demo,2026:>
# Signup sheet {=ex:Sheet .sh:NodeShape label}
Every [User] {+ex:User ?sh:targetClass} needs **name** {+#nameRule ?sh:property sh:name}, **email** {+#emailRule ?sh:property sh:name} and **age** {+#ageRule ?sh:property sh:name}.
[Email is required — {$focusNode}] {=#emailRule .sh:PropertyShape sh:message} expects at least [1] {sh:minCount ^^xsd:integer} [email] {+ex:email ?sh:path}.
[Name] {=#nameRule .sh:PropertyShape sh:name} reads our [name] {+ex:name ?sh:path}.
[Age] {=#ageRule .sh:PropertyShape sh:name} reads our [age] {+ex:age ?sh:path}.
# Bobby {=ex:Bob .ex:User label}
[Bobby] {ex:name} is [34] {ex:age ^^xsd:integer}`
document.body.innerHTML = `<style>
  #demo{background:#fff;color:#111;font:13px/1.5 ui-monospace,SFMono-Regular,Menlo,monospace;padding:14px;max-width:960px}
  #demo mdld-editor,#demo quad-graph{display:block;border:1px solid #ddd;border-radius:8px;margin-top:8px}
  #out{margin-top:8px;color:#111}#out h3{margin:.8em 0 .2em;font-size:1em}#out table{border-collapse:collapse}#out th,#out td{padding:2px 10px 2px 0;text-align:left;vertical-align:top}#out th{font-weight:600;opacity:.75}#out ul{margin:.2em 0;padding-left:1.2em}.violation{color:#c00;}
</style><div id="demo">
<mdld-editor height="42svh"></mdld-editor>
<quad-graph height="320"></quad-graph>
<div id="out"></div></div>`
const ed = document.querySelector('mdld-editor')
ed.value = mdld                                  // edit this — graph + records follow live
const g = document.querySelector('quad-graph'), out = document.getElementById('out')
const esc = s => String(s).replace(/[&<>]/g, c => '&#' + c.charCodeAt(0) + ';')
function update() {
  try {
    const { quads, context } = parse({ text: ed.value })
    g.context = context; g.quads = quads         // graph appears/updates instantly
    const r = evaluate({ quads, context })
    const bad = r.violations.map(v => `<li class="violation">✗ ${esc(v.message || v.component.value)}</li>`).join('')
    const rec = Object.entries(r.records).flatMap(([shape, nodes]) =>
      Object.entries(nodes).map(([node, pojo]) =>
        `<h3>${esc(shortenIRI(shape, context))} › ${esc(node)}</h3>${recordTable(pojo)}`)).join('')
    out.innerHTML = (bad ? `<ul>${bad}</ul>` : '') + (rec || '<p>no records</p>')
  } catch (e) { out.textContent = 'parse error: ' + e.message }
}
let t; ed.addEventListener('input', () => { clearTimeout(t); t = setTimeout(update, 200) })
update()
// → ✗ Email is required — tag:demo,2026:Bob
// → tag:demo,2026:Sheet › tag:demo,2026:Bob renders as a semantic recordTable()
```

That's the whole engine booting in one paste — parser, SHACL evaluator, syntax-highlighted live editor, and the visual cortex. Type in the editor and watch the graph re-layout while `evaluate()` streams violations and typed records back as compact lines.

### Node.js

Install the package:

```bash
pnpm install mdld-parse
```

Or use `importmap` in the browser:

```html
  <script type="importmap">
    {
      "imports": {
        "mdld-parse": "https://mdld.js.org/mdld-parse.js"
      }
    }
  </script>
```


```javascript
import { parse, generate, merge, render, deconstruct, semanticSpans } from 'mdld-parse';

// Parse MDLD to RDF quads
const { quads, primary, statements, origin } = parse({ text: mdldString });
console.log(quads); // RDF/JS quads
console.log(primary); // Primary metadata (subject, type, label, comment)
console.log(statements); // Elevated statements
console.log(origin); // Provenance tracking

// Generate MDLD from quads
const { text } = generate({ quads });

// Semantic spans of MD-LD text (character offsets, no DOM needed)
const spans = semanticSpans(text); // [{ start, end, kind, iri, … }]

// Render to semantic HTML with preserved annotations
const html = render(text);

// Reconstruct MDLD from HTML (lossless roundtrip)
const reconstructed = deconstruct(html);
const reconstructedQuads = parse(reconstructed).quads; // Same quads as original!

// Verify roundtrip integrity by using generate() as canonicalization
const canonical = generate({ quads: reconstructedQuads });
console.log('Roundtrip preserved:', text === canonical.text);

// Lossy rendering for privacy-preserving publishing
const cleanHtml = render(parse(mdldString).md);

// Merge multiple documents (CRDT-style)
const merged = merge([doc1, doc2, doc3]);
```

## 📦 Installation

**One file. Zero dependencies. Fully self-contained** — `mdld-parse.js` (~250 kB) is the entire engine: parser, canonical generator, SHACL validator (`evaluate`/`validate`/`extract`), graph renderer (`<quad-graph>`, browser-only, exported as `undefined` elsewhere), merge, render, and the semantic highlighter (`semanticSpans`, `highlight`, `highlightElement`,
`<mdld-editor>`). There are no sub-path exports — everything is importable from `'mdld-parse'`, and the file can be air-gapped, vendored, or embedded anywhere ESM runs.

### Node.js

```bash
pnpm install mdld-parse
node -e "
import { parse } from 'mdld-parse';
console.log(parse({ text: '# Test {=tag:test@example.org,2026:index .prov:Entity label}' }));
"
```

### Browser ESM (importmap)

```html
<script type="importmap">
{
  "imports": {
    "mdld-parse": "https://cdn.jsdelivr.net/npm/mdld-parse/+esm",
  }
}
</script>
<script type="module">
  import { parse } from 'mdld-parse';
  const result = parse('[ex] <tag:my@example.com,2026:test/>\n\n# Hello {=ex:init .prov:Activity label}');
</script>
```

### Example use in browser console

You can copy and paste this code into your browser console to see the list of tasks as an easy to render JSON object. 

```javascript
const mdld = await import('https://cdn.jsdelivr.net/npm/mdld-parse/+esm')

const text = `[my] <tag:alice@example.org:>

# Tasks {=my:tasks .prov:Collection label}

## Task 1 {=my:tasks/1 .prov:Activity label}
One of my [urgent] {my:tasks/status} [tasks] {+my:tasks !prov:hadMember}
> Explore deeper the concept of a triple in RDF {comment}

## Task 2 {=my:tasks/2 .prov:Activity label}
One of my [tasks] {+my:tasks !prov:hadMember}
> Start building knowledge graphs {comment}
`;

const result = parse({ text });

function extractByType (quads, type) {
  return Object.values(
    quads.reduce((acc, q) => {
      const s = q.subject.value;
      const key = q.predicate.value.split(/[#/]/).pop();

      (acc[s] ??= { iri: s })[key] = q.object.value;

      return acc;
    }, {})
  )
  .filter(x => x.type === type)
  .map(({ type, ...x }) => x);
}

const tasks = extractByType(result.quads,"http://www.w3.org/ns/prov#Activity")

console.log(tasks);
/*
[
  {
    "iri": "tag:alice@example.org:tasks/1",
    "label": "Task 1",
    "status": "urgent",
    "comment": "Explore deeper the concept of a triple in RDF"
  },
  {
    "iri": "tag:alice@example.org:tasks/2",
    "label": "Task 2",
    "comment": "Start building knowledge graphs"
  }
]
*/
```

## 💡 Why MD-LD?

### The Problem with Current Systems

Most software today uses graphs internally but hides them behind UIs:
- **Notion, Slack, Google Docs** — Human interfaces over hidden graphs
- **CRMs, task apps, note apps** — Proprietary data silos
- **Social networks** — Platform-controlled knowledge prisons

Users cannot access the graph directly. Semantics are hidden. Data is locked in products.

### The MD-LD Solution

In the Sanskrit grammatical tradition, the text is not a representation of knowledge — it is the knowledge. Reciting the Aṣṭādhyāyī correctly *enacts* the derivational machinery; there is no hidden database behind the sūtras. MD-LD implements the same principle: the Markdown document is not a serialization of a knowledge graph — it is the knowledge graph. `parse()` does not translate from one format to another; it reveals the graph already present in the text. `generate()` does not export; it re-renders the same entity in its canonical textual form. This is why the system is sovereign: there is no intermediary to mediate access, no platform to gate queries, no vendor to lock the data. The text is the interface, the storage, the query engine, and the publication format simultaneously.

**Key benefits:**

- **Graph sovereignty** — You own text, graph, provenance, execution, history
- **No central platform required** — Works offline, in browsers, on servers
- **Universal semantic substrate** — Agents can read, reason, write, execute, validate
- **Continuous semantic narrative** — Unifies chat, tasks, notes, emails, calendar, files
- **Native time dimension** — Every action, statement, correction becomes part of the graph
- **Decentralized authority** — RFC 4151 tag: URIs enable self-sovereign identity without central registries
- **Text-native agent memory**  - LLM Agent memory substrate in plain text — parse context, write knowledge, merge with other agents, all as Markdown files. No database required.


## 📚 Documentation Hub

- **📋 [Specification](./spec/index.md)** — Formal specification and test suite    
- **📚 [Grammar](./grammar/index.md)** — EBNF+TextMate grammar specifications    
- **📖 [Documentation](./docs/index.md)** — Complete documentation with guides and references    
- **🎯 [Examples](./examples/index.md)** — Real-world MD-LD examples and use cases    
- **💾 [Reference server](./server/index.md)** - a Node.js implementation of the server for git-powered semantic workflows and publishing   
- **🧩 [Ontologies](./ontologies/index.md)** — W3C and related standard ontologies used in RDF    

**Reading order for implementers:** `spec/` is the normative syntax specification, `docs/Syntax.md` + `docs/Parser.md` the grammar reference, and `ontologies/shacl.catalog.md` the executable semantics — every `cat:Demo` world is a test case that must pass. This README is the map; those are the territory.

### Real-World Applications

#### Personal Knowledge Management
```markdown
[alice] <tag:alice@example.com,2026:>

# Meeting Notes {=alice:meeting-2024-01-15 .alice:Meeting label}

Attendees:
**Alice** {+alice:alice ?alice:attendee label}
**Bob** {+alice:bob ?alice:attendee label}

Action items:
**Review proposal** {+alice:task-1 ?alice:actionItem label}
```

#### Developer Documentation
```markdown
[api] <tag:brian@example.org,2026:app/api/>
# Get User by ID {=api:/users/:id .api:Endpoint label}

Method: [GET] {+api:methods/GET ?api:method}
Path: [/users/:id] {api:path}
Status: [OK] {api:status}
```

#### Academic Research
```markdown
[alice] <tag:alice@example.org,2026:>
# Semantic Web {=alice:research/paper-semantic-markdown .alice:ScholarlyArticle label}
Is part of [semantic research] {+alice:research/semantic !member}

Authored by [Alice Johnson] {+alice:alice-johnson ?alice:author} on [2026-08-12] {alice:datePublished ^^xsd:date}.
```

#### Content Management
```markdown
[blog] <tag:justin@example.org,2026:>
# Understanding MD-LD {=blog:post-mdld .blog:Post label}

[MD-LD] {blog:emphasized} allows you to embed RDF directly in Markdown.
```

#### Local-First Personal Knowledge Base
```markdown
[alice] <tag:alice@example.com,2026:>

# Meeting with Bob {=alice:meeting-2026-01-21 .Meeting label}
Attendees: [Alice] {=alice:alice}, [Bob] {+alice:bob ?attendees}
Location: [Coffee Shop] {alice:location}
Discussed [Project Alpha] {alice:discussed}
```

## ✨ Core Features

- **🔗 Prefix folding** — Build hierarchical namespaces with CURIE-based IRI authoring
- **📍 Subject declarations** — `{=IRI}` and `{=#fragment}` for context setting
- **🎯 Object IRIs** — `{+IRI}` and `{+#fragment}` for temporary object declarations
- **🔄 Three predicate forms** — `p` (S→L), `?p` (S→O), `!p` (O→S)
- **🏷️ Type declarations** — `.Class` for rdf:type triples
- **📅 Datatypes & language** — `^^xsd:date` and `@en` support
- **🧩 Fragments** — Document structuring with `{=#fragment}`
- **⚡ Polarity system** — Sophisticated diff authoring with `+` and `-` prefixes
- **📍 Origin tracking** — Complete provenance with lean quad-to-source mapping
- **🔗 Span chains** — Walkable textual topology between semantic blocks for context recovery and resonance
- **🎯 Elevated statements** — Automatic rdf:Statement pattern detection
- **🏷️ Primary metadata quartet** — Subject, type, label, comment for document identity
- **🔄 Round-trip safety** — Deterministic parse ↔ generate cycles
- **🌐 HTML Codec** — Lossless `render()` and `deconstruct()` pair for web publishing

**Bundle size:** ~237KB unminified, ~63KB gzipped (~56K tokens) — the complete engine in one file

## 🧠 Semantic Model

MD-LD encodes a directed labeled multigraph where three nodes may be in scope:

- **S** — current subject (IRI)
- **O** — object resource (IRI from link/image)
- **L** — literal value (string + optional datatype/language)

### Predicate Routing

Each predicate form determines the graph edge:

| Form  | Edge    | Example                      | Meaning          |
|-------|---------|------------------------------|------------------|
| `p`   | S → L   | `[Alice] {label}`            | literal property |
| `?p`  | S → O   | `[NASA] {=ex:nasa ?org}`     | object property  |
| `!p`  | O → S   | `[Parent] {=ex:p !hasPart}`  | reverse object   |

## 🪷 Philosophical Grounding

MD-LD's six annotation carriers decompose into **three orthogonal axis pairs**. Each axis captures one irreducible dimension of meaning-generation that cannot be reduced to the other two. Three independent traditions — Pāṇini's kārakas (c. 4th century BCE), Husserl's phenomenology of intentionality (1900–1936), and Heidegger's existential analytic (1927) — converged on exactly this structure because any system that generates meaning from structured input must solve the same constraint satisfaction problem.

### The Three Axes

| Axis | Pair | Dimension | What It Governs |
|------|------|-----------|-----------------|
| **Polarity** | `=subject` ↔ `+object` | Reference | The two poles between which any relation is stretched |
| **Directionality** | `?forward` ↔ `!reverse` | Flow | Whether meaning moves from subject to world or from world to subject |
| **Modality** | `.Class` ↔ `literal` | Mode | Whether meaning operates through *kind* (essence) or *content* (instance) |

Each axis varies independently of the others. You can have forward flow without a class, a literal without an object, directionality reversal without polarity change. No axis can be derived from the other two. Two axes would leave one dimension of meaning inexpressible; four would introduce redundancy that collapses under analysis. Three is the minimal complete basis.

### Polarity: `=subject` ↔ `+object`

The two poles between which all relations are stretched. Without both, there is no intentional arc.

| Tradition | Subject Pole | Object Pole | Source |
|-----------|-------------|-------------|--------|
| MD-LD | `=subject` — current focus node | `+object` — declared resource target | Annotation syntax |
| Pāṇini | Kartṛ — *svatantraḥ kartā*, independent agent | Karma — *kartur īpsitatamaṃ*, what the agent most desires to reach | Aṣṭādhyāyī 1.4.54, 1.4.49 |
| Husserl | Noetic pole — ego as source of intending | Noematic correlate — intended object *as intended* | *Ideas I* §36–38, §87–89 |
| Heidegger | Dasein — being for whom relations matter | Zuhandenheit — equipment encountered through use | *Being and Time* §12–18, §15 |

### Directionality: `?forward` ↔ `!reverse`

Whether meaning flows outward from the subject or inward from the world. Both directions are irreducible; unidirectional systems cannot express verification, receipt, or provenance.

| Tradition | Outward | Inward | Source |
|-----------|---------|--------|--------|
| MD-LD | `?predicate` — S → O edge | `!predicate` — O → S edge | Annotation syntax |
| Pāṇini | Sampradāna — recipient of pleasing transfer | Apādāna — fixed point of departure | Aṣṭādhyāyī 1.4.32, 1.4.24 |
| Husserl | Active synthesis — meaning-bestowal flowing from noesis to noema | Passive synthesis / fulfillment — givenness flowing back to confirm or correct | *Ideas I* §37; *Analyses Concerning Passive Synthesis* |
| Heidegger | Entwurf — projection of understanding forward | Geworfenheit — thrownness, the world's prior givenness constraining projection | *Being and Time* §31, §29 |

### Modality: `.Class` ↔ `literal`

Whether meaning operates through essence (what kind) or instance (what content). Both modes are required; pure typing yields empty categories, pure content yields unrecognizable data.

| Tradition | Essence | Content | Source |
|-----------|---------|---------|--------|
| MD-LD | `.Class` — `rdf:type` assignment | Bare predicate `p` — S → L inline data | Annotation syntax |
| Pāṇini | Karaṇa — *sādhakatamaṃ*, instrument through which action is accomplished | Adhikaraṇa — *ādhāro 'dhikaraṇam*, substratum wherein action resides | Aṣṭādhyāyī 1.4.42, 1.4.45 |
| Husserl | Eidetic intuition — grasping invariant essence through variation | Hyletic data — raw sensory material bearing intentional form | *Ideas I* §2–3, §70; §85, §36 |
| Heidegger | Vorhandenheit — thematic categorization when equipment breaks down | Rede — articulated discourse in which meaning becomes communicable | *Being and Time* §69, §34 |

### Why This Convergence Matters

The three-axis structure is not cultural coincidence. It is the geometry of relational meaning itself. Pāṇini encoded it in Sanskrit grammar 2,500 years ago. Husserl recovered it through phenomenological reduction. Heidegger re-expressed it as existential structure. MD-LD renders it writable in plain text. The six carriers are the coordinate system; the three axes are the space those coordinates span. Every valid knowledge graph occupies this space. None escapes it.

## 🎨 Syntax Quick Reference

### Subject Declaration

Set current subject (emits no quads):

```markdown
[ex] <tag:nasa@example.org,2026:>
## Apollo 11 {=ex:apollo11}
```

### Type Declaration

Emit `rdf:type` triple:

```markdown
[ex] <tag:nasa@example.org,2026:>
## Apollo 11 {=ex:apollo11 .ex:SpaceMission .prov:Entity}
```

### Literal Properties

Inline value carriers emit literal properties:

```markdown
[ex] <tag:nasa@example.org,2026:>
# Mission {=ex:apollo11}
[Neil Armstrong] {ex:commander}
[1969] {ex:year ^^xsd:gYear}
[Historic mission] {ex:description @en}
```

Language tags take BCP 47 form — `@en`, `@pt-BR`, `@zh-Hant`, `@und-Zsye` — and produce `rdf:langString` literals per RDF 1.1 (normalized to lowercase on output). The tag is carried verbatim, not validated against the IANA registry — `@emoji` parses but is not a registered tag.

### Object Properties

Links create relationships (use `?` prefix):

```markdown
[ex] <tag:nasa@example.org,2026:>
# Mission {=ex:apollo11}
[NASA] {=ex:nasa ?ex:organizer}
```

### Resource Declaration

Declare resources inline with `{+iri}`:

```markdown
[ex] <tag:nasa@example.org,2026:>
# Mission {=ex:apollo11}
[Neil Armstrong] {+ex:armstrong ?ex:commander .Person}
```

### Block vs Inline Carrier Precedence

Inside headings, list items, and blockquotes, a trailing `{...}` binds to an inline carrier it touches; only a bare trailing `{...}` is claimed by the block itself. **One `{...}` binds per position** — any additional `{...}` blocks after it are not consumed and remain as literal residue in `md` (and in rendered prose):

```markdown
[ex] <tag:ex.org,2026:>
# Doc {=ex:doc}

- also known as _Artificial Intelligence_{ex:altLabel}
# → ex:altLabel "Artificial Intelligence"  (bound to the emphasis)

- plain value {ex:altLabel}
# → ex:altLabel "plain value"  (block claims it)
```

### Diff Authoring (Polarity)

Use `+` and `-` for retractions:

```markdown
[ex] <tag:carol@example.org,2026:>

New student [Alice] {=ex:new-student .prov:Person ex:name} is our [class] {+ex:my-class !member}. I think she might know [Bob] {+ex:bob ?ex:knows}.

**Correction:** [Her] {=ex:new-student} name is not [Alice] {-ex:name}, it's [Ellie] {ex:name}.

**Correction:** I asked her directly - no, she doesn't know [him] {+ex:bob -?ex:knows}.

**IRI replacement:** Let's create a proper [Class] {=ex:my-class} record for [Ellie] {+ex:Ellie .prov:Person ex:name label ?member} instead of temporary [Ellie] {+ex:new-student -.prov:Person -ex:name -?member} record created earlier.
```

After `generate(parse({text}))` would look like this:
```markdown
[ex] <tag:carol@example.org,2026:>

# Ellie {=ex:Ellie .prov:Person label}
[Ellie] {ex:name}

# my-class {=ex:my-class}
[ex:Ellie] {+ex:Ellie ?member}
```


## 🔧 API Reference

### `parse({ text, context, dataFactory, graph, normalize })`

Parse MDLD to RDF quads with lean origin tracking.

**Parameters:**
- `text` (string, required) — MDLD formatted text
- `context` (object, optional) — Prefix mappings
- `dataFactory` (object, optional) — Custom RDF/JS DataFactory
- `graph` (string, optional) — Named graph IRI
- `normalize` (boolean, optional, default `true`) — NFC-normalize IRI identifiers at term construction, so canonically-equivalent spellings (e.g. NFC vs NFD `Müller`) share one node identity — required for stable canonical hashes and seals. Literal values are never normalized. Pass `false` for deliberately opaque, spelling-sensitive IRIs.

**Returns:** `{ quads, remove, statements, origin, context, primarySubject, primary, md }`

- `quads` — RDF/JS Quads (final resolved graph state)
- `remove` — RDF/JS Quads (external retractions for diff workflows)
- `statements` — Elevated SPO quads from rdf:Statement patterns
- `origin` — Lean origin tracking: `quadIndex`, `blocks`, `spans`, `documentStructure`
- `context` — Final context with prefixes
- `primarySubject` — String IRI or null (canonical append identity)
- `primary` — Primary metadata quartet: `{ subject, type, label, comment }`
- `md` — Clean Markdown: consumed `{...}` annotations stripped, unparsed residue preserved verbatim — any `{...}` surviving in `md` was not parsed

`primarySubject` is useful to allow each iri have it's page and vice versa - so we can have arbitrary MD content attached to it. This is where we can render the `md` on the entity page if we have it in our custom `const pages = new Map()`. 

`md` is useful to detect parsing success: `if(originalText!=parsed.md) {console.log('Parse success. Total annotations: ', originalText.length-md.length) letters.`

### `merge(docs, options)`

Merge multiple MDLD documents with diff polarity resolution.

**Parameters:**
- `docs` (array) — Array of markdown strings or ParseResult objects
- `options` (object, optional):
  - `context` (object) — Prefix mappings

**Returns:** `{ quads, remove, statements, origin, context, primarySubjects, primary }`

- `quads` — RDF/JS Quads (final resolved graph state)
- `remove` — RDF/JS Quads (external retractions)
- `statements` — Elevated statements from all documents
- `origin` — Merge origin with document tracking
- `context` — Final context with prefixes
- `primarySubjects` — Array of string IRIs (canonical identities)
- `primary` — Array of primary metadata objects

**Use case:** CRDT-style state management with append-only documents.

### `generate({ quads, context, primarySubject, compactInline, renderReverse, remove, lang })`

Generate deterministic MDLD from RDF quads.

**Parameters:**
- `quads` (array, required) — RDF/JS Quads to convert
- `context` (object, optional) — Prefix mappings
- `primarySubject` (string, optional) — IRI to place first in output
- `compactInline` (boolean, optional) — Inline type/label compaction (default: `false`)
- `renderReverse` (boolean, optional) — Reverse connections as `!p` (default: `false`)
- `remove` (array, optional) — RDF/JS Quads to retract (for diff generation)
- `lang` (string, optional) — Preferred language for labels (e.g., `'en'`, `'es'`, `'fr'`). Priority: specified lang → untagged → English → any language

**Returns:** `{ text, context, compactStats }`

- `text` — Generated MDLD text
- `context` — Full context with prefixes
- `compactStats` — Compaction metrics

**Features:** Visual styling, label-in-heading, round-trip safe, diff generation, language preference.

**Canonical output:** `generate()` is a deterministic serializer — quads are normalized into a total order (subject → predicate → object → term type → datatype → language) before rendering, so the same quad *set* always produces byte-identical text regardless of input array order. This makes it usable for RDF graph comparison: `generate(g1).text === generate(g2).text` iff the graphs are equal (modulo blank nodes, which are out of scope, and named graphs, which MD-LD does not serialize). Note that options (`context`, `primarySubject`, `compactInline`, `renderReverse`, `lang`, `remove`) are part of the canonical form — compare outputs generated with the same options.

**Example with language preference:**
```javascript
const { text } = generate({
  quads: result.quads,
  lang: 'es'  // Prefer Spanish labels
});
```

### `evaluate(options)`

The core SHACL operation — one traversal produces violations *and* conformance-gated records.

**Parameters:**
- `text` (string, optional) — MD-LD source; parsed in place and merged with any quads provided — `evaluate({ text })` is the one-call form to get everything needed from the text - quads, retractions, violations, records and cleaned up md text with no annotations to check meaning against.
- `quads` (array) — All quads; auto-classified into shapes + data via `createShapeDetector()`
- `shapes` + `data` (arrays) — Pre-separated partitions (required for meta-shapes that validate shape documents themselves)
- `shape` (string, optional) — Restrict evaluation to one shape IRI
- `classify` (function, optional) — Custom quad classifier replacing the built-in detector
- `context` (object, optional) — Prefix mappings for IRI shortening in output keys/messages
- `byNode` (boolean, default `true`) — `records` keyed by focus node; `false` returns flat POJO arrays
- `maxDepth` (number, default `32`) — Recursion limit for nested `sh:node` projection

**Returns:** `{ conforms, violations, records, illTyped }`

- `conforms` — `true` iff zero violations
- `violations` — Array of `{ focusNode, value, severity, component, message, shape, path }`
- `records` — `{ shapeIRI → { focusIRI → pojo } }` (or flat arrays with `byNode: false`); every emitted key passed its property shape's constraints
- `illTyped` — Array of `{ subject, predicate, value, datatype, reason }`: literals whose `^^datatype` lexical form can't map to the declared XSD datatype (RDF 1.1 ill-typed literals). Shape-independent — reported separately so `conforms` stays purely shape-scoped. `checkLiterals(quads)` runs the same sweep standalone; `DATATYPES` exposes the registry.

### `generateNode({ quads, focusIRI, context, compactInline, renderReverse, lang })`

Generate node-centric MDLD for a specific IRI.

**Parameters:**
- `quads` (array, required) — RDF/JS Quads to search
- `focusIRI` (string, required) — IRI to center view on
- `context` (object, optional) — Prefix mappings
- `compactInline` (boolean, optional) — Inline compaction (default: `true`)
- `renderReverse` (boolean, optional) — Reverse connections (default: `true`)
- `lang` (string, optional) — Preferred language for labels (e.g., `'en'`, `'es'`, `'fr'`). Priority: specified lang → untagged → English → any language

**Returns:** `{ text, context, compactStats }`

**Safety:** Returns empty text if focusIRI not found (prevents accidental full database rendering).

### `updateValue({ text, quad, value, origin })`

Update carrier text of a literal quad in MDLD text.

**Parameters:**
- `text` (string) — Original MDLD text
- `quad` (object) — Quad to update
- `value` (string) — New carrier text
- `origin` (object, optional) — ParseResult.origin

**Returns:** Updated MDLD text (fail-safe)

**Use case:** Editor applications updating literal values.

### `locate(quad, origin)`

Locate quad origin entry for UI navigation.

**Returns:** `{ blockId, range, valueRange, carrierType, ... }` or `null`

### `validate(options)`

Thin view over `evaluate()` for callers that only need the verdict — `evaluate()` is the canonical API.

**Parameters:** same as `evaluate()`.

**Returns:** `{ conforms, violations, results, illTyped }` — `violations` is the canonical field (same array as `evaluate().violations`); `results` is a back-compat alias.

### `extract(input, shapeIRI, options)` / `extractGraph(input, shapeIRI, options)`

Project quads through a shape into typed POJOs / a permitted quad sub-graph.

**Parameters:**
- `input` — `{ text }`, `{ quads }`, `{ shapes, data }`, or a raw `Quad[]`
- `shapeIRI` (string) — Shape to project through
- `options` — `context`, `byNode`, `arrays`, `maxDepth` (same semantics as `evaluate()`)

**Returns:** `extract()` → POJO or array of POJOs (`sh:name` keys, datatype casting, nested `sh:node` recursion, RDF lists → arrays); `extractGraph()` → `Quad[]` containing only shape-permitted predicates.

### `recordTable(pojo)`

Render one `evaluate()`/`extract()` record as a semantic HTML table — escaped text, `<time>` dates, nested POJOs/arrays, no CSS. The human-facing finisher for the fixed POJO surface.

### `Validator`

Stateful validator for repeated checks against the same shapes — compiles once, validates many datasets.

```javascript
const v = new Validator(shapeQuads, { context });
v.validate(dataQuads);   // → { conforms, violations, results, illTyped }
```

### `Store`

Indexed quad container used internally by the evaluator — also exported for custom pipelines. `new Store(quads)`; `.add()/.delete()/.has()/.match()/.matchArr()/.objectsOf()` with subject/predicate/object indexes built lazily.

### `createShapeDetector()`

Returns `{ classify(quad), getStats(), reset() }` — the built-in shape/data classifier, exposed for custom `evaluate({ classify })` pipelines and tooling that needs to split mixed quad arrays itself.

### `render(mdld, options?)`

Convert MD-LD to semantic HTML with preserved annotations.

**Parameters:**
- `mdld` (string, required) — MD-LD formatted text
- `options` (object, optional):
  - `context` (object) — Additional prefix mappings

**Returns:** `string` — Semantic HTML with `data-annotation` attributes

**Features:**
- Preserves complete MD-LD syntax in `data-annotation` for roundtrip reconstruction
- Resolves IRIs into `data-iri` attributes for easy querying
- Adds semantic CSS classes: `.mdld-heading`, `.mdld-link`, `.typed`, `.retracted`
- External links (`http(s)://`, `mailto:`, any scheme, protocol-relative) get `target="_blank" rel="noopener noreferrer"`; fragment (`#`) and relative links stay on-page
- Full CommonMark inline links: `[text](#fragment)`, `[text](/path)`, `[text](mailto:…)`, titles (`[t](url "title")`), and images `![alt](src)`
- Entity references (`&amp;`, `&copy;`, `&#169;`, `&#xA9;`) decode; backslash escapes (`\*`) suppress markup
- Standard Markdown/HTML passthrough: raw HTML blocks (`<table>`, `<div>`, …), inline HTML, hard breaks (`<br />`), and indented code blocks render per CommonMark; code stays escaped
- Platform-agnostic: works in Node.js, Deno, browsers, edge workers

**Example:**
```javascript
const html = render('[ex] <http://example.org/>\n# Alice {=ex:alice .Person label}');
```
produces 
```html
<h1 class="mdld-heading typed" 
     data-annotation="{=ex:alice .Person label}" 
     data-iri="http://example.org/alice">Alice</h1>
```

### `deconstruct(html)`

Reconstruct MD-LD from rendered HTML via pure string scanning.

**Parameters:**
- `html` (string, required) — HTML produced by `render()`

**Returns:** `string` — Reconstructed MD-LD text

**Roundtrip invariant:**
```javascript
parse(deconstruct(render(mdld))).quads === parse(mdld).quads
```

**Example:**
```javascript
const html = '<h1 data-annotation="{=ex:alice .Person label}">Alice</h1>';
const mdld = deconstruct(html);
// # Alice {=ex:alice .Person label}
```

**Use cases:**
- Server-side rendering: render MD-LD to HTML, send to client
- Client-side graph extraction: `parse(deconstruct(document.body.innerHTML))`
- Offline-first apps: cache HTML, reconstruct quads on demand

**Notes:**
- Raw HTML blocks pass through `deconstruct()` verbatim, so `<table>` and friends roundtrip losslessly
- `deconstruct()` only recognizes elements carrying `mdld-*` classes — hand-written HTML without them is treated as raw passthrough

**CommonMark compatibility — deliberate limitations:**
- **Setext headings** (`Title` + `===`/`---`) are not supported: they need lookahead that conflicts with per-line annotation parsing, and `---` already means `<hr>`. Use ATX `#` headings.
- **Reference-style links** (`[text][ref]`, `[ref]: url`) are not supported: definitions require document-level state that wouldn't survive `deconstruct()` round-trips anyway. Use inline `[text](url)`.
- **Shortcut references** (`[ref]` alone as a link) conflict with MD-LD's `[text]` bracket-span syntax.
- **GFM extensions** (pipe tables, `~~strikethrough~~`, task lists, `www.` autolinks) are out of scope — use raw HTML for tables.
- Combined emphasis `***text***` renders as `*<strong>text</strong>*`, not nested `<em><strong>`.
- Empty link destinations `[text]()` stay literal; indented code inside list items is not recognized; inline HTML tags are dropped by `deconstruct()` (inner text preserved).

## ✅ Shapes-Driven Validation and Extraction Engine

A zero-dependency, synchronous **SHACL Core validator** (~1,800 LOC, no RDF libraries) that consumes `mdld-parse` quads directly — and doubles as a **projection engine**: the same shapes that validate also extract records per shape as Plain Old Javascript Objects (POJOs) ready to be used in UIs, CLI, LLMs, etc.

```js
import { evaluate, validate, extract, recordTable } from 'mdld-parse';

// evaluate() — the core operation: one traversal, both views
const report = evaluate({ text });
const {violations, records, illTyped, } = report;
// report.violations — what failed    report.records — what conforms (POJOs)
// violations and records are mutually exclusive by construction
// recordTable(pojo) renders one record as a semantic HTML table (no CSS)

// validate() / extract() are thin views over evaluate() (evaluate() is canonical)
const v = validate({ quads });                // → { conforms, violations, results, illTyped }
const pojos = extract({ quads }, 'tag:ex,PersonShape');
// or: new Validator(shapeQuads).validate(dataQuads)
```

- **Full SHACL 1.1 Core surface** — every constraint component (except  `qualifiedValueShapesDisjoint`, deprecated in the 1.2 WD), all target  types, all property path types (IRI structures — no blank nodes needed), logical constraints (`not`/`and`/`or`/`xone` with RDF lists), qualified counts, closed shapes, `sh:message` templates (`{$value}`/`{$path}`/`{$focusNode}`), `sh:severity`/`sh:deactivated`. SHACL 1.2 WD additions are documented future work.
- **Partial RDFS entailment** — `rdfs:subClassOf` traversal for `sh:class` and `sh:targetClass`; `rdfs:subPropertyOf` traversal across every path form (simple, inverse, alternative, sequence, zero/one-or-more, zero-or-one), `sh:targetSubjectsOf`/`targetObjectsOf`, `sh:closed`, and `extractGraph` projection — a triple whose predicate sub-properties the declared path satisfies it. Domain/range inference remains out of scope.
- **Out of scope by design** — SHACL-SPARQL, SHACL-AF, SHACL-JS (`sh:js` and friends — no code execution, validation stays a pure text→verdict loop)
- **Shape-driven extraction** — `extract()` projects quads through  a shape into typed JS objects (`sh:name` keys, datatype casting, nested `sh:node`/`sh:qualifiedValueShape`, RDF lists → arrays) — emitting only fields that conform, so every key is a validated fact; `extractGraph()` returns the quad sub-graph a shape permits — the `rdf-lens` idea with zero dependencies
- **Three-axis shape completeness** — When authoring shapes, verify coverage across all three orthogonal axes. **Polarity**: validate both subject targets (`sh:targetClass`) and object classes (`sh:class` on property paths). **Directionality**: validate both outbound edges (`sh:path` + `sh:minCount`) and inbound reachability (`sh:targetSubjectsOf` or reverse path constraints). **Modality**: validate both type declarations (`sh:nodeKind`, `sh:class`) and literal constraints (`sh:datatype`, `sh:pattern`, `sh:minLength`). A shape covering only two axes produces entities structurally incomplete along the missing dimension. The three-axis framework is a completeness checklist guaranteeing every validated entity is fully specified as a meaning-bearing unit.
- **Record tables** — `recordTable(pojo)` renders one `evaluate()`/`extract()` record as a semantic HTML table: escaped text, `<time>` dates, nested POJOs/arrays, no CSS — the human-facing finisher for the fixed POJO surface
- **Language-agnostic authoring** — `examples/lang/` ships `project.md` translated into eight languages plus an emoji variant, with fully native vocabularies bridged to English by `rdfs:seeAlso` glosses and compilable into one canonical multilingual graph — see [`examples/lang/README.md`](./examples/lang/README.md)
- **Epistemological status of records** — Extracted records are *conformance-gated projections*, not raw facts. Every key in a record passed its property shape's constraints; absent keys indicate either non-conformance or non-applicability, and these are indistinguishable without consulting violations. Records are safe for downstream consumption precisely because they exclude unvalidated data, but they are lossy by design — the full graph contains information (non-conforming values, failed paths, ill-typed literals) that records deliberately discard. Agents must never treat records as the complete truth; they are the *admitted* truth, gated by shapes that encode intentional decisions about what counts as valid. When a record seems incomplete, consult `violations` and `illTyped` before assuming data absence.
- **Measured** — `evaluate()` sustains hundreds of thousands of quads/sec end-to-end (violations + records in one pass over tri-indexed stores, interned terms, and per-subject property maps): single-digit ms on real documents, ~2.4M quads/sec on data-heavy loads; full tables in `docs/Performance.md`
- MD-LD implements SHACL Core `sh:pattern` matching via a deterministic, linear-time structural grammar (^, $, ., [...], \). This guarantees O(n) validation with no backtracking, no platform-dependent regex behavior, and no ReDoS attack surface. Patterns requiring unbounded repetition or advanced regex features should be handled by agent-based validation outside the core engine.

Extraction uses the same shape — `sh:name` keys, datatype casting, conformance
gating (only validated fields/records are emitted):

```js
import { extract, extractGraph, recordTable } from 'mdld-parse';

const pojos = extract({ quads }, 'tag:ex,2026:PersonShape');
// → [{ name: "Alice", age: 30, address: { city: "Paris" }, tags: ["a","b"] }]
//   only fields that conform — offending keys are simply absent

const sub = extractGraph({ quads }, 'tag:ex,2026:PersonShape');
// → Quad[] with only shape-permitted predicates, nested entities, list chains
// recordTable(pojos[0]) → semantic HTML table for reports/quickstarts
```

The SHACL catalog is itself a self-validating ecosystem:
`ontologies/shacl.catalog.md` holds 35 executable `cat:Demo` worlds with expected violation counts **and** expected extractions (`cat:extractedPOJO` blocks, regenerated by `tests/gen-shacl-extracted.mjs`), `ontologies/shacl.md` is the W3C vocabulary ground truth, and `tests/shacl-selftest.mjs` closes the loop — every ontology term accounted for, every demo verified, every extraction verified, and the catalog validated by its own SHACL shapes. See `docs/shacl-ecosystem.md`.

`ontologies/*.shapes.md` ships **validation packs** — companion shape documents for the core vocabularies ([rdf](./ontologies/rdf.shapes.md), [rdfs](./ontologies/rdfs.shapes.md), [xsd](./ontologies/xsd.shapes.md), [shacl](./ontologies/shacl.shapes.md), [prov](./ontologies/prov-o.shapes.md)), each a self-verifying seed whose `cat:Demo`/`pack:Demo` nodes carry source + expected violations + expected POJOs in the graph itself. `node ontologies/selftest.mjs` verifies every pack and catalog against the shared demo contract.

```bash
npm run test-shapes   # catalog selftest + all ontology packs
```

### The knowledge loop — canonical text as fixed point

The core workflow: **quads are truth, MD-LD is its canonical rendering.**

```
JS/quads ──generate()──▶ canonical MD-LD ──rewrite prose──▶ parse() ──generate()──▶ same quads?
   ▲                                                                              │
   └──────────────────────────── shapes: validate + extract ◀───────────────────────┘
```

- **Agents** build knowledge as quads arrays in JS, then `generate({ quads })` emits canonical MD-LD to be used as the oracle, then prose is rewritten *around* the annotation carriers, blocks are moved around, then `generate(parse({text}))` must reproduce the canonical text byte-identically: that's the definition of a graph-preserving transformation, checked mechanically. Generate discards prose, `parse({text}).md` discards annotations.
- **Humans** edit the same text — narrative first, carriers ignored. The graph view exposes orphans and broken links instantly.
- **Shapes are queries.** `evaluate()` reports both violations and clean typed JSON — only conforming fields and records — shareable without the graph; `extractGraph` does the same for RDF.

**For agents: never guess the graph syntax.** Hand-writing carriers and iterating on parse errors is roulette — syntax details (curly placement, prefix resolution, carrier boundaries) are easy to get subtly wrong and expensive to debug. Instead, build the part of the graph you need with compact deterministic JS → quads, run it through `evaluate({text})` directly until the result is correct, then call `const oracle = generate(parse({text}))` to obtain the canonical MD-LD. Keep that canonical text as your reference: rewrite it into meaningful prose, and after every rewrite verify that oracle is preserved `generate(parse({rewrittenText}))==oracle` and the text reproduces it quad-identically. Once satisfied, hash the canonical form and keep the hash as the seal — the seal is what future rewrites are checked against.

Worked example: `examples/demo/education.md`. Full API and conformance
semantics: `docs/shacl-ecosystem.md`.


## 🎨 Graph Visualization — `<quad-graph>`

Visualize your RDF quads as an interactive force-directed graph with the zero-dependency `<quad-graph>` web component.

### Quick Start

`<quad-graph>` ships **inside** `mdld-parse.js` — importing the library in a browser registers the custom element automatically. No second import, no
sub-path, no extra file:

```html
<!DOCTYPE html>
<html>
<head>
  <script type="importmap">
    { "imports": { "mdld-parse": "https://mdld.js.org/mdld-parse.js" } }
  </script>
</head>
<body>
  <quad-graph height="600"></quad-graph>
  <script type="module">
    import { parse } from 'mdld-parse';   // registers <quad-graph> as a side effect
    const graph = document.querySelector('quad-graph');

    const mdld = `[ex] <tag:example.org,2026:>
# Alice {=ex:alice .prov:Person label}
[Alice] {ex:name} knows [Bob] {+ex:bob ?ex:knows}`;

    const result = parse({ text: mdld });
    graph.context = result.context;
    graph.quads = result.quads;
  </script>
</body>
</html>
```

### Node.js / non-browser

`QuadGraph` is exported but **`undefined` outside the DOM** — feature-detect:

```javascript
import { QuadGraph, parse } from 'mdld-parse';
if (QuadGraph) { /* browser only — render graphs */ }
```

The rest of the engine (parse, generate, evaluate, extract, render) is
fully environment-agnostic — the visual layer simply stays dormant.

### Features

- **Zero dependencies** — Pure Canvas2D rendering, ~820 LOC
- **Interactive** — Wheel/pinch zoom, drag background to pan, drag nodes to move, double-click to pin/unpin
- **Neighborhood highlighting** — Hovering a node dims the rest of the graph and lights up its direct connections at ~50% strength; selecting does the same at 100%. Both fade smoothly in and out
- **Force-directed layout** — Barnes-Hut quadtree for performance, time-sliced across frames
- **Collision-free labels** — Greedy placement with viewport culling
- **Dark theme** — High contrast light text on dark background
- **Customizable** — Attributes for height, charge, link distance, labels
- **Layout persistence** — `persist = true` saves node positions and viewport across reloads via `localStorage` (opt-in, privacy-safe hashed keys)
- **API methods** — `focus(iri)`, `select(iri)`, `fit()`, `pin(iri, on)`, `reheat()`, `getNode(iri)`, `positions` get/set, `persist` get/set

### Attributes

| Attribute | Default | Description |
|-----------|---------|-------------|
| `height` | `480px` | Component height |
| `charge` | `40` | Repulsion force between nodes |
| `link-dist` | `45` | Preferred link length |
| `labels` | `on` | Set to `"off"` to hide labels |

### API Methods

```javascript
const graph = document.querySelector('quad-graph');

// Focus on a specific node
graph.focus('http://example.org/alice');

// Select a node
graph.select('http://example.org/bob');

// Fit graph to viewport
graph.fit();

// Pin/unpin a node
graph.pin('http://example.org/alice', true);

// Reheat the simulation
graph.reheat();

// Get node data
const nodeData = graph.getNode('http://example.org/alice');
// { id, label, x, y, degree, pinned, type, literals }

// Persist layout + viewport across reloads (localStorage, opt-in)
graph.persist = true;

// Manual layout seed/restore — { iri: [x, y] }, takes precedence over the store
graph.positions = { 'http://example.org/alice': [120, -40] };
const saved = graph.positions;   // snapshot of current layout
```

### Layout persistence (`persist`)

Set `graph.persist = true` and the component remembers where you left off:

- **Node positions** go into a single shared `localStorage` ring buffer (`qg:positions`, ~12k entries) keyed by a 64-bit hash of each IRI — IRIs are never stored in plaintext. All `<quad-graph>` instances share the store, so nodes keep their positions across documents and edits: unchanged subjects stay put while the rest of the graph rearranges around them.
- **Viewport** (zoom + pan) is anchored to the node nearest screen-center and stored per document under `qg:views`, keyed by an order-independent hash of the quad set — so it survives window resizes and falls back to the absolute transform if the anchor node disappears.
- Positions are saved when the layout settles, on page hide, and on disconnect; everything is `try/catch`-guarded and silently no-ops where `localStorage` is unavailable.
- Blank nodes (`_:` ids) are skipped — their ids aren't stable across parses. An explicit `graph.positions = {...}` assignment always wins over the store.

### Events

```javascript
graph.addEventListener('node-click', (e) => {
  console.log('Clicked:', e.detail); // IRI string
});

graph.addEventListener('node-hold', (e) => {
  console.log('Held:', e.detail); // IRI string — press-and-hold ~500ms without dragging
});

graph.addEventListener('node-select', (e) => {
  console.log('Selected:', e.detail); // IRI string or null
});

graph.addEventListener('node-hover', (e) => {
  console.log('Hovered:', e.detail); // IRI string or null
});

graph.addEventListener('settled', () => {
  console.log('Layout settled');
});
```

## ✏️ `<mdld-editor>` and semantic highlighting

Highlighter pens over a plain-text notebook. The text stays one untouched
plain-text node; an SVG layer beneath it draws what the parser understood, so caret, selection, IME, paste and undo remain native. If something lights up, it's parsed.

```html
<mdld-editor id="editor" height="80svh"></mdld-editor>
<script type="module">
  import { parse } from 'mdld-parse';
  const editor = document.getElementById('editor');
  editor.value = '[ex] <tag:demo,2026:>\n# Alice {=ex:alice .prov:Person label}';

  editor.addEventListener('input', () => {
    const { quads } = parse({ text: editor.value });
    document.querySelector('quad-graph').quads = quads;
  });

  // Double-click any term or annotated text
  editor.addEventListener('mdld-iri', (e) => console.log(e.detail.iri));
</script>
```

### Reading the marks

Color identifies the **IRI**, shape identifies the **role**.

| Source | Mark |
|--------|------|
| `=subject` | double underline |
| `+object` | single underline |
| `?predicate` | dashed underline |
| `!reverse` | sparse dotted underline |
| `literalPredicate` | wavy underline |
| `.Class` | dotted underline |
| `^^datatype` | a small smile under the carets |
| `-?p` `-.C` `-p` | red strike through the term |
| `{…}` | faint gray block |
| Literal value | fill in its predicate's color (the last one wins) |
| Other annotated text | fill in the color of its `+object`, else `=subject`, else neutral |
| Code block, multiline value | one filled rectangle with a side rail |
| `#` … `####` | rule above the heading, thinner and lighter with depth |
| Current subject | rail in the left margin |

`@language` and `^^datatype` draw nothing else.

### Editor

| Attribute | Default | Description |
|-----------|---------|-------------|
| `value` | `''` | Initial content |
| `height` | `320px` | Editor height (`80svh`, `400px`, …) |
| `line-width` | `1.5` | Underline width in px |
| `placeholder` | — | Placeholder text |
| `readonly` | off | Read-only mode |

| Member | Description |
|--------|-------------|
| `value` | Get or set the text |
| `styles` | Per-kind style overrides (see below) |
| `context` | Extra prefix context used to expand IRIs |
| `spans` | Semantic spans of the current text |
| `spanAt(x, y)` | Narrowest span with an IRI at a viewport point |

**Events:** `input` (native) and `mdld-iri`. **Keys:** Tab inserts two spaces; paste is normalized to plain text. `MdldEditor` is `undefined` outside the DOM.

### Double-click: `mdld-iri`

The event bubbles and crosses shadow roots, so one listener can serve every
highlighted element on a page.

```js
document.addEventListener('mdld-iri', (e) => {
  const { iri, predicate, kind, retract, text, start, end } = e.detail;
  openNode(iri);
});
```

For a term, `iri` is the term's own IRI. For annotated text and `{…}`, it is the node being described, and `predicate` carries the literal predicate of a value.

### Highlighting any element

```js
import { highlight, highlightElement } from 'mdld-parse';

// Read-only view: sets the text and highlights it, reusing the layer next time
highlightElement(pre, mdldText);

// An element you manage yourself
const layer = highlight(element, { width: 2 });
layer.update();                               // after the text changes
layer.configure({ styles: { scope: null } }); // change options
layer.spanAt(x, y);                           // hit test
layer.destroy();
```

The SVG layer is inserted just before the element, so the element needs a
parent. It follows scrolling and resizing, ignores the pointer, and draws only what is near the viewport. `clearHighlights(element)` removes it.

`semanticSpans(text, { context })` is the pure function underneath. Each span is `{ start, end, kind, iri?, predicate?, tint?, retract?, block?, level? }`, where `tint` is the IRI that colors a text fill.

### Styles

Each kind takes `{ line, fill, opacity, color, width }`, a line name as
shorthand, or `null` to hide it. Overrides merge with the defaults.

```js
editor.styles = {
  annotation: null,                    // no gray blocks
  language: 'dotted',                  // off by default
  literal: { color: 'gray' },          // keep the dots, change the color
  value: { opacity: 0.25 }
};
```

- **Kinds:** `subject`, `object`, `predicate`, `reverse`, `literal`, `class`,
  `datatype`, `language`, `retract`, `carrier`, `value`, `block`, `annotation`,
  `heading`, `scope`
- **Lines:** `single`, `double`, `dashed`, `dotted`, `sparse-dotted`, `wavy`,
  `strike`, `smile`, `rail`, `rule`

### Theming

`getIRIColor(iri)` gives the same color everywhere you need it (labels, lists, graph nodes).

| CSS variable | Controls |
|--------------|----------|
| `--mdld-iri-0` … `--mdld-iri-15` | IRI palette slots |
| `--mdld-value-opacity` | Text fill strength (`.16`) |
| `--mdld-carrier` | Fill for text with no IRI color |
| `--mdld-annotation` | `{…}` blocks |
| `--mdld-retract` | Retraction strike |
| `--mdld-heading` | Heading rule with no subject |
| `--mdld-text`, `--mdld-caret`, `--mdld-placeholder` | Editor text |

Add the `dark` class or `data-mdld-theme="dark"` to an ancestor for dark
backgrounds.


### Utility Functions

```javascript
import {
  DEFAULT_CONTEXT,    // Default prefix mappings
  DataFactory,        // RDF/JS DataFactory
  hash,              // String hashing
  expandIRI,         // IRI expansion
  shortenIRI,        // IRI shortening
  parseSemanticBlock // Semantic block parsing
} from 'mdld-parse';
```

## 🧬 Epistemology — the closures

Every claim in this library is the output of an executed invariant, not a
promise. If a loop fails, it fails loudly — `npm run test-shapes` is the proof.

| Loop | Stratum | Invariant | Mechanism |
|------|---------|-----------|-----------|
| **The Crucible** | Substrate | records ⊕ violations partition `evaluate()`; records are pure functions of quads+shapes — knowledge as JSON, text optional | JS quad arrays → `evaluate()` → `{violations, records}` |
| **The Echo** | Fidelity | `generate(parse(canonical)) ≡ canonical` | canonical serializer |
| **The Envelope** | Fidelity | MD-LD → HTML → MD-LD → same quads | `render()`/`deconstruct()` |
| **The Narrative Condenser** | Fidelity | rewrite preserves graph ∧ `.md` narrative survives critical read ∧ fewer lines | `generate(parse(n))` + `countLOC` |
| **The Gate** | Admission | violations and records are mutually exclusive | `evaluate()` single traversal |
| **The Triangle** | Admission | spec ↔ docs ↔ code, 101/101 terms | catalog coverage+sync selftest |
| **The Seeds** | Admission | examples carry source+violations+POJOs in-graph | `cat:Demo`/`pack:Demo` nodes |
| **The Address** | Lineage | every quad maps to byte range in source | `locate()`/`updateValue()` |
| **The Confluence** | Lineage | assertion ∩ retraction = ∅, order-independent | `merge()` polarity replay |
| **The Eye** | Practice | human sees global topology SHACL can't | `<quad-graph>` (browser-only) |
| **The Workbench** | Practice | admitted facts render as tables; violations curate shapes | `evaluate()` + `recordTable()` |
| **The Loom** | Practice | violations = work list → author → tighten shapes; sealed modules + signed golden graph | `evaluate()` cycle + `canonicalHash` + `rdf:Statement` |

The strata: **substrate** (knowledge before text — the crucible: JS quads → `evaluate()` → records, SDKC's kernel), **fidelity** (nothing lost — the echo, the envelope, the condenser), **admission** (nothing false passes — the gate, the triangle, the seeds), **lineage** (every quad has an address and a history — the address, the confluence), and **practice** (perceive, render, curate — the eye, the workbench, the loom). Lineage and practice close the loop to the human: the address makes violations clickable, the confluence makes collaboration safe, the eye makes topology visible, and `recordTable()` makes admitted facts readable.

**Conventions for agents**: shapes are contracts (`sh:property` + `sh:path` + `sh:name`), examples are executable (`cat:Demo`/`pack:Demo` nodes), and `evaluate({quads})` returns both `violations` and `records` in one pass — every emitted key is a validated fact. The full catalog (`ontologies/shacl.catalog.md`, `ontologies/*.shapes.md`) and essays (`docs/loops/`, `docs/kernel-alignment.md`) are in the repo — this README + the single `.js` file are the operational kernel.

## 🏗️ Architecture

### Design Principles
- **Zero dependencies** — Pure JavaScript, ~250KB unminified (~65KB gzipped, ~60K tokens), one file
- **Streaming-first** — Single-pass parsing, O(n) complexity
- **Character-based tokenization** — 20-28% faster than regex-based approaches
- **Standards-compliant** — RDF/JS data model, W3C CURIE 1.0 syntax
- **Deterministic** — Same input always produces same output
- **Explicit semantics** — No guessing, inference, or heuristics
- **Dual-layer origin** — Every parse emits both a semantic quad graph and a walkable textual topology graph simultaneously
- **HTML as codec** — Lossless roundtrip between MD-LD and HTML via `render()`/`deconstruct()`

### Origin: Blocks and Spans

The parser output includes a complete document chain at no extra cost:

```
[Block] --(Span)-- [Block] --(Span)-- [Block]
```

- **Blocks** (`origin.blocks`) — semantic anchors: tokens that produced RDF quads, with `prevSpanId`/`nextSpanId` links
- **Spans** (`origin.spans`) — textual observations: raw byte ranges between blocks, with bidirectional block and span links

Spans store no text — content is always recovered via `sourceText.slice(span.range[0], span.range[1])`. This unlocks context-aware UI, autocomplete neighborhood retrieval, and cross-document topology without any parser-level interpretation.

### HTML Codec: Server/Client Equivalence

The `render()` and `deconstruct()` pair enables two equivalent workflows:

**Server-Side Rendering (SSR):**
```
MD-LD files → render() → HTML → Browser
                              ↓
                    deconstruct() → parse() → quads
```

**Client-Side Rendering (CSR):**
```
MD-LD files → Browser → render() → HTML
                         ↓
                    deconstruct() → parse() → quads
```

Both modes produce identical quads. The choice depends on your deployment model:
- **SSR:** Better for SEO, faster initial page load, works without JavaScript
- **CSR:** Better for offline-first apps, reduces server load, enables dynamic updates

**Bandwidth optimization:**
- Full fidelity: `render(mdld)` includes `data-annotation` for roundtrip
- Lossy mode: `render(parse(mdld).md)` strips annotations for privacy-preserving publishing
- HTML payload is 2-3x smaller than MD-LD + JSON-LD combination

**Use cases:**
- Personal knowledge bases (Obsidian-like, web-native)
- Community wikis with semantic search
- Offline-first research notes with citations
- Collaborative task management with provenance
- Reading lists that become knowledge graphs
- Meeting notes with automatic linking
- Decentralized community event calendars

### Performance Characteristics
Canonical measured numbers live in `docs/Performance.md` (Apple Silicon, Node 24, wall-clock):

- **`parse()`** — linear at ~105K quads/sec (~21K quads inside a 200 ms budget)
- **`generate()`** — ~2× faster than parse on the same documents
- **`evaluate()`** — single-digit ms on real documents; hundreds of thousands of quads/sec sustained, ~2.4M quads/sec on data-heavy loads; memory scales with vocabulary size (interned terms), not quad count

### RDF/JS Compatibility
Quads work with:
- [`n3.js`](https://github.com/rdfjs/N3.js) — Turtle/N-Triples serialization
- [`rdflib.js`](https://github.com/linkeddata/rdflib.js) — RDF stores
- [`sparqljs`](https://github.com/RubenVerborgh/SPARQL.js) — SPARQL queries
- [`rdf-ext`](https://github.com/rdf-ext/rdf-ext) — RDF utilities

### Standards Compliance
- **RDF 1.1** — Core RDF concepts
- **RDFS** — Schema vocabulary
- **XSD** — XML Schema datatypes
- **PROV-O** — Provenance ontology
- **SHACL** — Constraint validation
- **W3C CURIE 1.0** — Compact URI syntax

## 🧪 Testing

```bash
pnpm test
```

Comprehensive test suite covering:
- Syntax parsing and tokenization
- Context management and prefix folding
- Polarity system and retractions
- Elevated statements detection
- Primary metadata extraction
- Round-trip parse/generate cycles
- HTML codec roundtrip — `mdld = deconstruct(render(mdld))` 
- Origin tracking and provenance


## Governance

MD-LD is a craft project. Its coherence comes from a single evolving understanding of how semantic text should work — not from consensus, but from sustained attention to the same problem over time.

This means:

- Decisions are made by the steward, informed by discussion and use
- The project prioritizes conceptual integrity over inclusiveness
- Contributions that align with the model are welcomed and incorporated
- Contributions that expand scope without deepening coherence are respectfully declined
- The spec will not grow features to attract users — it will grow depth to serve understanding

## Licensing

MD-LD is currently published as copyrighted source material. (c) 2026 Denis Starov  
The project is under active development and no open-source license has been selected yet.  
Individuals, researchers, educators, and non-commercial users are welcome to experiment with the technology.  
Organizations interested in production or commercial use should contact the author.  
The long-term governance and licensing model remains under evaluation.  
The primary goal at this stage is preserving the simplicity, interoperability, and long-term integrity of the system while the ecosystem forms around it.  
