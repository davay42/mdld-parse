# Documentation Hub

## 📚 Getting Started

### [MD-LD Authoring Guide](./Guide.md)
Single comprehensive document to learn MD-LD syntax and authoring techniques. Start here for the mental model and core patterns.

### [One Page Guide](./one-page.md)
Quick reference card with essential patterns, quick start examples, and a cheat sheet for frequent use cases.

---

## 🎯 Core Concepts

These documents explain the fundamental features that make MD-LD unique.

### [Semantic Infrastructure as Readable Text](./Semantic-Text.md)
The philosophical foundation: how MD-LD transforms semantic systems into directly writable, inspectable, mergeable plain text. Explains the shift from "yet another RDF syntax" to "semantic-native infrastructure."

### [Elevated Statements](./statements.md)
Automatic `rdf:Statement` pattern detection that extracts the "golden graph" of meta-level facts. Enables reification and statement-level metadata without verbose syntax.

### [Primary Metadata System](./primary-subject.md)
The dual-layer architecture for document identity: `primarySubject` (canonical storage identity) and `primary` (semantic surface). Provides immediate access to type, label, and comment for the document without parsing the quads.

### [Origin System](./origin.md)
Lean, efficient provenance tracking with line-to-quad mapping. Enables UI navigation, source attribution, and round-trip document regeneration without bloating the source text.

### [Polarity & Retraction](./polarity.md)
Sophisticated diff authoring using `+` and `-` prefixes for document evolution. Model state transitions, diffs, and collaborative edits as first-class semantic citizens.

### [Internationalization](./i18n.md)
Multilingual MD-LD authoring with Unicode IRIs — native-script vocabularies, `@lang` literals, NFC normalization, and the `sh:name` contract. Guided by the nine-language `examples/lang/` suite.

---

## 🛠️ API Reference & Code Generation

### [API Reference](./API.md)
Complete API documentation with tested examples. Core functions: `parse()`, `generate()`, and RDF/JS compatibility patterns.

### [Generate: Quads to MDLD](./generate.md)
Convert RDF quads back to deterministic, human-readable MDLD text. Control inline compaction, reverse connections and primary subject positioning. Essential for round-trip safety and document regeneration.

### [Render: MDLD to HTML and back](./render.md)
This document describes the render() and deconstruct() pair — the bridge between the Quad[] runtime and the human eye. It explains how MD-LD turns HTML into a first-class transport format for knowledge graphs, enabling server/client equivalence, offline-first graph extraction, and privacy-preserving publishing, all without the overhead of the Semantic Web stack.

### [Diff Documents](./diff.md)
Automatic diff document generation via the `remove` parameter. Enables CRDT-style workflows, state management, and collaborative editing with human-readable diffs using polarity retractions syntax.

### [SHACL: Validation and Extraction](./shapes.md)
The shape is the contract. One SHACL shape drives `validate()` (what's wrong), `extract()` (what's true, conformance-gated), and `extractGraph()` (what's permitted) — zero dependencies, ~15K entities/sec, self-verified by the catalog.

---

## 📖 Reference Documentation

### [Syntax Reference](./Syntax.md)
Complete syntax reference with inline examples. Covers carriers, predicates, datatype annotations, reverse properties, and all MD-LD constructs.

### [Architecture & Design](./Architecture.md)
Design principles, processing pipeline, and implementation philosophy. Covers why certain decisions were made and how the system achieves determinism and performance.

### [Parser Architecture](./Parser.md)
Deep dive into parser internals: token structures, state machines, and processing stages. For contributors and those implementing MD-LD in other languages.

---

## 🚀 Performance & Philosophy

### [SHACL Patterns as RegExp subset](./pattern.md)

We have removed dependency on native platform RegExp engine and implemented our own minimal RegExp engine for SHACL pattern matching - just 5 operators, guaranteed boundness and decicability with human-scale positional syntax: ^ - for start, $ - for end, . - for any character, [abc] - for character class, [a-z] - for character range. Easy to learn, easy to teach, readable and calculatable by hand on the printed document. Or in the mind as it used to be in Panini sanskrit grammar engine.


### [Crawling the Graph](./crawl.md)
Link-following as a client concern — BFS bounds, ETag revalidation, soft-fail cache, AbortSignal. Lives in `web/crawl.js`, documented for reuse.

### [Performance Benchmarks](./Performance.md)
Measured wall-clock report: parse ~100K q/s linear, `evaluate()` ~0.25M q/s on constraint-dense shapes and ~2.4M q/s data-heavy (violations + records in one pass over interned terms and per-subject property maps), 200 ms interactive envelope ≈ 50–480K quads depending on shape density.

### [Closure: How Loops Turn Claims Into Facts](./loops/index.md)
Every claim in the system is the output of an executed invariant — closure loops across the substrate, fidelity, admission, lineage, and practice strata from programmatic quads through canonical fixed-point, semantic HTML, and compressed narrative to the `<quad-graph>` gestalt feedback loop and the SDKC curation cycle, plus where closure honestly stops.

### [Token Efficiency](./Token-Efficiency.md)
Grounded token consumption comparison between MD-LD, JSON-LD and TTL - two tokenizers, 7 example cases + scaling tests - all discover  higher density of triples per token and per character and demostrate high density of meaning achievable with MD-LD.

The breathing cycles of knowledge from text to quads and back to composable text records - human-scale semantic documents that can be transformed back into other documents using scalable JS functions. Everything is readable at all times.

### [Human-Scale Software & Semantic Infrastructure](./Human-Scale.md)

### [The Alignment](./kernel-alignment.md)
A field guide to personal semantic infrastructure — why standards are discoveries, not inventions.

### [The Evaluation](./evaluation.md)
Portable text as an epistemological engine — `evaluate()` as the act of knowing, W3C ontologies as the treaty layer, structural isolation as a feature, and interoperability at will for personal ontological networks.

### [Tables — evaluation in physical terms](./tables.md)
Text plus annotations *is* a table awaiting render: shapes supply columns, `evaluate()` fills cells and flags them in place — violations as cell annotations, not a separate report. The clipboard contract makes the result a paste-able artifact.

### [Flags — validation as instruction](./flags.md)
A violation is not a report of failure but an imperative command for reaching validity: `sh:message` authored, `defaultMessage()` guaranteed, structured fields that make every flag a declarative patch in machine-readable form.

### [Document-Driven Forms](./contenteditabe.md)
The `contenteditable` pattern — the document is the form; `render()`/`deconstruct()` make prose editable without losing semantics.
Philosophy manifesto: why semantic systems drift toward complexity, and how MD-LD enables human-readable, deterministic, locally-inspectable computation. Addresses preservation, long-term comprehensibility, and operational sustainability.

### [Application Development with MD-LD](./app-dev.md)
MD-LD introduces a paradigm shift: The Document is the Database, the API, and the Schema. 
This guide distills the core patterns and practices for building scalable, agent-ready, and highly maintainable web applications using Markdown-Linked Data.

### [Quad[] as a Universal Semantic Runtime](./quad-runtime.md)
The paradigm shift from databases and query languages to pure Text->Quads[]->Text loop with JS as the graph traversal and transformation language and its Array interface as a graph database substrate.

### [Line Pool — history as a self-describing document](./line-pool.md)
The playground's version history: every line stored once in a shared pool, each snapshot a list of pool indices, the whole past serialized as one MD-LD file that validates itself — gzipped in IndexedDB, zero dependencies, recoverable without the app.

---

## 📋 Real-World Applications

### [Use Cases](./Use-Cases.md)

Practical examples and applications across different domains:

- **Personal Knowledge Management** — Journal entries, project tracking, learning logs
- **Developer Documentation** — API specifications, schema documentation, architecture diagrams
- **Academic Research** — Papers with embedded citations, provenance tracking, experimental workflows
- **Content Management** — Blogs, product catalogs, documentation sites
- **Data Integration** — Database schemas, ETL workflows, data lineage
- **Business Processes** — Invoice processing, approval workflows, audit trails

---

## 🔑 Key Features At a Glance

- **🎯 Elevated statements** — Automatic `rdf:Statement` pattern detection for golden graph extraction
- **📍 Origin tracking** — Lean quad-to-source mapping for provenance and UI navigation
- **⚡ Polarity system** — Diff authoring with `+` and `-` prefixes for state transitions
- **🏷️ Primary metadata** — Immediate document identity without full parsing
- **📝 Rich syntax** — Multiple carrier types and predicate forms
- **🏷️ Subject management** — Persistent scope and prefix folding
- **🔗 RDF/JS compatible** — Works with n3.js, rdflib, and standard RDF ecosystems
- **⚡ High performance** — Sub-100ms parsing for real-world ontologies
