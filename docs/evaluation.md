# The Evaluation

## Portable Text as an Epistemological Engine

---

## I. What Evaluation Actually Is

Validation is a gatekeeper. Evaluation is a *way of knowing*.

The distinction matters because `evaluate()` does not merely check data against rules — it decides what the data *is*. Given quads and shapes, one traversal produces two mutually exclusive views: `violations` (what failed) and `records` (what conforms, projected as typed POJOs where every emitted key is a validated fact). They cannot disagree because they are the same computation seen from two sides.

This is the whole epistemology of MD-LD in one function:

- A fact is not stored. It is **admitted** — it survives the shapes or it does not exist in the record.
- A shape is not a constraint on data. It is the **definition of what counts as knowledge** in a given domain.
- A document is not a file. It is a **proposal** — text that becomes truth only by passing the gate.

Knowledge, in this system, is not a database you query. It is a judgment you render. And judgments are portable: they travel inside the text itself.

---

## II. The Portable Package

A single `.md` file can carry the entire epistemic stack:

```
prose          — what a human reads
carriers       — what the parser turns into quads
shapes         — what the evaluator admits or rejects
demos          — cat:Demo / pack:Demo worlds that grade themselves
```

Nothing here requires a server, a schema registry, or a running process. The `ontologies/shacl.catalog.md` file is 38 executable worlds: each declares its source, its expected violations, and its expected extraction — and `tests/shacl-selftest.mjs` proves every claim by running them. The documentation *is* the test suite. The examples *are* the specification.

This is what "portable" means here — not that the file is small, but that **the file is complete**. Copy it to any machine, any runtime, any agent, and it re-derives the same verdicts. The seal is the canonical form: `generate(parse(text))` reproduces the graph byte-identically, so a hash of the canonical text is a hash of the knowledge itself.

---

## III. The W3C Core as Treaty Layer

Ontological isolation is only meaningful if there is a shared floor to isolate *from*. That floor is the W3C stack, and MD-LD treats it as exactly that — a treaty, not a suggestion:

- **`rdf` / `rdfs` / `xsd`** — the assertion layer: triples, classes, datatypes. Ground truth lives in `ontologies/*.md`.
- **`shacl`** — the admission layer: shapes as executable contracts. `ontologies/shacl.md` is the vocabulary; `shacl.shapes.md` is the meta-pack that validates shape documents themselves.
- **`prov-o`** — the lineage layer: who asserted what, when, from where. (Pack in progress — the framework already accommodates it.)

The treaty is enforced mechanically. `ontologies/*.shapes.md` packs ship alongside their vocabularies; `node ontologies/selftest.mjs` merges each pack with its ontology and requires zero violations. You cannot misuse `rdf:type` or `xsd:integer` inside this ecosystem without the violation surfacing — the W3C semantics are not documentation you might ignore, they are shapes you cannot bypass.

This is the interoperability answer: **interoperate at will, on a foundation that cannot drift.** Any two systems that both honor the W3C core can exchange quads with guaranteed shared semantics. Everything above that floor — domains, projects, personas — is free to be personal, because the floor holds.

---

## IV. Structural Isolation as a Feature

Every knowledge network in this ecosystem is structurally isolated by default — and that is the point.

Identity is minted, not assigned. `tag:` URIs (`tag:alice@example.com,2026:`) give any person, project, or agent a self-sovereign namespace requiring no registry, no permission, no platform. Your shapes target *your* classes; your `sh:name` keys are *your* contract; your `cat:Demo` worlds prove *your* examples. Two networks can coexist in one file, one store, one graph — and neither can corrupt the other, because their IRIs never collide and their shapes only see what they target.

Isolation is not walling off. It is the precondition for safe contact. The atlas simulation makes this concrete: four explorer agents each carry a personal SHACL "worldview" — a pack of shapes defining what they can perceive. Perception *is* conformance-gated extraction; violations *are* the work list. An agent does not query the world — it evaluates it against its own ontology, and what passes becomes its reality. Deeper worldviews are earned through gated, append-only promotion of shapes.

When two isolated networks meet, `merge()` replays polarity deterministically — assertions and retractions compose order-independently, so collaboration needs no central arbiter. The text is the protocol; the diff is the message.

---

## V. Interoperability at Will

Because the semantic core is international, stable, and machine-checked, interoperability becomes a *choice* rather than a project:

- **Share the floor** — both sides use `rdf:`/`rdfs:`/`xsd:`/`prov-o`; quads merge meaningfully with zero translation.
- **Share a domain** — publish your `.shapes.md` pack alongside your ontology; recipients can validate your data *and* extract it through your own contract. A pack is a portable epistemology: "here is what counts as a valid X in my world."
- **Share nothing above the floor** — coexist in the same graph, addressable, provenance-tracked, mutually invisible. Isolation preserved by construction.

The `prov-o` layer completes the picture: every admitted fact can carry its lineage — who asserted it, when, from which source document — so interoperability never costs you the ability to audit where knowledge came from.

---

## VI. The Agent Perception Loop

For machines, evaluation is not a batch job — it is a **sensorimotor cycle**:

```
 perceive    evaluate(text-or-quads against personal shapes)
             → violations (what to fix / what to explore)
             → records    (what is true right now)
 act         author or retract — the document is the only interface
 seal        generate() → canonical text → hash → the fixed point
```

An agent never guesses syntax. It builds quads in JS, evaluates until the result is correct, generates canonical MD-LD, rewrites prose *around* the carriers, and verifies `parse(text) → generate(quads)` reproduces the seal. Every step is mechanical; nothing depends on the model "remembering" a format. The text file is simultaneously the agent's memory, its sensory surface, and its publication — the same artifact a human would read.

This is why performance work on `evaluate()` was epistemological work, not engineering vanity: if evaluation is perception, its latency is the agent's reaction time. ~1 ms on a real document means an agent can re-perceive its entire world on every write.

---

## VII. What This Makes Possible — and What It Doesn't

**Possible:** personal knowledge bases that are files; agent memories that are documents; ontology packs as distributable worldviews; self-verifying examples as the unit of documentation; provenance-tracked collaboration without servers; semantic search over plain text.

**Not yet:** SHACL-SPARQL and SHACL-AF (out of scope by design); web-scale graphs (the engine targets knowledge documents, not triple stores — the ceiling is ~50K constraint-dense quads inside an interactive budget); the `prov-o` pack (in progress); a chosen license (the governance question is still open — the philosophy is committed, the legal form is not).

The honest summary: MD-LD proposes that **text can be the universal semantic layer** — that a `.md` file, a W3C ontology stack, and a single-file evaluator are sufficient to give any person or agent a structurally isolated, fully portable, self-verifying knowledge network. Interoperability is not baked into the format; it is *available at will*, resting on a floor that is international, stable, and mechanically enforced. The isolation is the feature. The evaluation is the knowing. The text is the world.
