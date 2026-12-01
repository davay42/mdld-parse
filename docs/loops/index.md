# Closure: How Loops Turn Claims Into Facts

Every README is a list of promises. *Round-trip safe. Standards compliant.
Lossless. Deterministic.* These words are cheap — nothing in the repository
would notice if they became false. A promise requires trust. A **closure loop**
is the opposite: a composition of operations that returns to its starting
space carrying an invariant that must hold on arrival. If the claim is false,
the loop fails loudly, on every commit.

MD-LD's claims are not decoration — they are the *output* of mechanisms that
ship in the tarball. This document enumerates every invariant closure in the
system, what each composes into, and where closure honestly stops.

The machine-readable twin lives in [catalog.md](./catalog.md) — the same
loops as a self-validating graph — and [verify.mjs](./verify.mjs)
proves the prose and the graph still agree (`node docs/loops/verify.mjs`).

## Closure requires decidable equality

Before any loop can close: **are these two graphs the same?**

MD-LD answers it with a sort and a serializer. Every node is a named IRI, and
`generate()` normalizes quads into a total order — subject, predicate, object,
term type, datatype, language — so canonical text is a function of the quad
*set*, not the input array:

```js
generate(g1).text === generate(g2).text
```

The no-blank-nodes rule is what makes this cheap. Banning anonymous identity
collapses graph equality to string equality — no canonicalization algorithm,
no isomorphism search. **Named identity → decidable equality → runnable
closure.** Every other loop depends on this one.

## The strata of closure

Every loop sorts into a stratum — one substrate every other loop
presupposes, and families of closure above it:

- **Substrate** — knowledge before text. Quads born in JS, judged by
  `evaluate()`, admitted as records. The boundary every conversion
  crosses; SDKC's kernel.
- **Fidelity** — nothing is lost. `g(f(a)) ≡ a`: the echo, the envelope,
  the condenser. Statements about *fidelity*.
- **Admission** — nothing false passes. `evaluate()` splits a graph into
  violations and records; `extract()` emits only conforming fields; the
  triangle and the seeds keep the system's self-description honest.
  Statements about *integrity*.
- **Lineage** — every quad has an address and a history. `locate()`
  reaches the exact characters; `merge()` composes documents without
  coordination. Statements about *provenance*.
- **Practice** — the graph reaches a judge. Perception (the eye, the
  workbench) and the loom that composes everything. Statements about *use*.

Nothing lost, nothing false, nothing untraceable, nothing unusable — and
nothing admitted that was never judged. The
substrate/conservation/membrane/memory/use stack any knowledge system
needs and almost none assert mechanically.

Read the same strata as an organism, and the cybernetic mapping
writes itself:

- **Substrate** is the *boundary* — the conversion surface where data
  becomes knowledge before any prose exists; every other stratum stands
  on it.
- **Fidelity** is *conservation* — quantities that survive every
  transformation, the way charge survives a circuit. Canonical form is
  the conserved quantity; the echo, the envelope, and the condenser are
  three proofs that nothing leaks.
- **Admission** is the *membrane* — selective permeability deciding what
  may enter, including the system's own self-description (the triangle)
  and its bootstrap fixtures (the seeds).
- **Lineage** is *memory* — Ashby's third requisite alongside variety
  and feedback: `locate()` is spatial memory, `merge()` is the history
  the system replays.
- **Practice** is the *sensorimotor loop* — the eye is the sensor, the
  workbench the interface, the loom the governor.

The crucible converts, the carriers conserve, the membrane selects, the
ledger remembers, the governor corrects. Each loop's cybernetic function
is data, not decoration — `loops:role` in [catalog.md](./catalog.md),
enforced by the LoopShape contract like the other four fields.

## Substrate — knowledge before text

### The Crucible

Every other loop assumes quads already exist. The crucible is where they
are born — and it needs no text at all:

```
JS quad array ──evaluate()──▶ { violations, records } ──▶ JSON knowledge
```

An agent, a script, a spreadsheet export, or a sensor feed can produce
the quad array directly — subject, predicate, object as plain objects —
hand it to `evaluate()` against shapes that are themselves just more
quads, and receive exactly two things back: **violations** (the work
list) and **records** (admitted facts as POJOs). That is the whole loop:
produce → judge → consume. `generate()` is optional — canonical text is
a *rendering* of knowledge that already exists as JSON; `parse()` is its
inverse. SDKC stripped to its kernel: the loom is this loop wearing
carriers and judges; the crucible is the loop itself.

The boundary is universal: any process that can emit JS objects can emit
quads; any quads can be judged; judged quads are knowledge.
Data → quads → `evaluate()` → records is the shortest path from signal
to admitted fact — text is a view of it, not a prerequisite for it.

## Fidelity — the graph survives every carrier

`g(f(a)) ≡ a` — every transformation returns to its starting space
carrying the same quads: canonical text, semantic HTML, compressed
narrative. Statements about *fidelity*.

### The Echo

MD-LD text is a *rendering* of truth, not a container of it:

```
quads ──generate()──▶ canonical MD-LD ──rewrite prose──▶ parse() ──generate()──▶ same text?
```

The precise invariant is canonical **idempotence**:

```
generate(parse(canonical)) ≡ canonical
```

Stated as a three-way equality it becomes the full rewrite contract. Keep
the canonical rendering as the **oracle** — the reference every rewrite is
diffed against:

```
generate(quads) ≡ generate(parse(oracle)) ≡ generate(parse(narrative))
```

```js
import { parse, generate } from 'mdld-parse'
const text = `[ex] <http://example.org/>
# Alice {=ex:alice .prov:Person label}
[Alice] {ex:name} knows [Bob] {+ex:bob ?ex:knows}`
const once = generate(parse({ text }).quads).text   // canonical form
const twice = generate(parse({ text: once }).quads).text
once === twice   // → true — fixed point reached, prose is now free to vary
```

Prose can vary freely — a human rewrites every sentence, an agent translates
the document — and the transformation is graph-preserving iff the canonical
projection is unchanged. "Did I break the data by editing the story?" becomes
computation, not care. An agent that never touches bracket syntax works in
quads — the thing it is most reliable at — and `generate()` compiles them into
flawless text. Syntactic hallucination has no surface to occur on.

One boundary deserves naming: the loop proves **fidelity, not prose truth**
— no quad objects to a sentence *between* carriers. But the narrative is
not unaccountable: it is *read*, critically, by an independent reader —
human or agent. Meaningfulness, coherence, and fidelity to the knowledge
presented are judged there, and any claim worth trusting can be promoted
to a quad (which is exactly what `rdf:Statement` is for). The prose layer
stays agentic all the way: agents write it, agents read it, agents rewrite
it — carriers carry the graph, readers carry the judgment.

### The Envelope

`render()` and `deconstruct()` establish HTML as a carrier, not a sink:

```
MD-LD → render() → HTML → deconstruct() → MD-LD → parse() → quads
```

```js
import { parse, render, deconstruct } from 'mdld-parse'
const html = render(text)                        // MD-LD → semantic HTML
const md2 = deconstruct(html)                    // annotations survive as data-*
const quads = parse({ text: md2 }).quads         // same graph, back through text
```

Annotations survive as `data-annotation` attributes; `deconstruct()`
recognizes only `mdld-*` elements and passes everything else through verbatim.
Server-side and client-side rendering are *equivalent*, not merely similar —
the choice is deployment (SEO vs offline-first), not architecture. The lossy
mode (`render(parse(mdld).md)` strips annotations) is opt-in and explicit:
losslessness is the default; loss is a decision, not an accident.

### The Narrative Condenser

Canonical MD-LD is machine-optimal, not human-optimal: carrier-dense,
structurally regular, verbose between the brackets. Agents exist to close
the gap — rewriting the oracle into narrative that says the same thing in
fewer words:

```
generate(parse(oracle)) ≡ generate(parse(rewrite))   // nothing lost   (the echo)
∧ criticalAgenticReadAsANarrative(parse(rewrite).md) // still true     (reader)
∧ countLOC(rewrite) < countLOC(oracle)               // actually less (metric)
```

Three conjuncts, three different failure modes. Drop a carrier and the
first fails — the echo is the safety gate. Write prose that reads as noise,
or worse, as a lie, and the second fails — the independent reader of the
stripped narrative, `parse().md` as bare text, is the semantic gate. Produce "compression" that is not smaller, and the third
fails — `countLOC` is the honest metric, because an agent that cannot
shrink the text has not understood it.

The division of labor is the same as the eye's: **carriers carry the
graph, readers carry the judgment, `countLOC` carries the score.** An
agent compresses until the read degrades or the count stops falling —
each iteration is a smaller document asserting the same quads. Canonical
text is the oracle; narrative is the compression; quads are the truth.
The rewrite loop is how "meaningful" becomes measurable: not by vibes,
but by a graph equality, a critical read, and a line count.

The reader conjunct has a sharper form — **analysis by synthesis**. Two
agents split the work along the same membrane the document does:

- **Agent A — the blind reader.** Sees only `parse().md`: carriers
  stripped, pure narrative. From that alone it predicts the evaluation —
  which nodes conform, which violate, what the records contain.
- **Agent B — the editor.** Sees the full source and does the rewriting:
  moving semantic blocks, changing carrier markers, gluing prose —
  minimizing the divergence between A's prediction and `evaluate()`'s
  actual output.

The `.md` is *sufficient for evaluation* exactly when a blind reader can
reconstruct it — that is the operational definition of meaningful
narrative. And the arrangement is a homeostat: `evaluate()` is the
setpoint, A's prediction the sensor, the divergence the error signal, B
the effector, `countLOC` the cost that keeps the prose honest. Canonical
`generate()` output fails this test by construction — same literals,
hostile structure; no blind reader predicts an evaluation from IRI soup.
The condensation is not cosmetic: it is the difference between a graph
that is *stored* and a graph that is *legible*.

The blind test is runnable, not rhetorical: [`condenser/`](./condenser/)
ships a canonical fixture, a portable prompt template, and a scorer —
`fixture.md` against `canonical.md` is the experiment, on any chat
service, with `evaluate()` as the referee.

## Admission — nothing false passes

`evaluate()` splits the graph into violations and records; `extract()`
emits only conforming fields. Projections, not identities — statements
about *integrity*, and about the system's honesty toward itself.

### The Gate

`evaluate()` performs one traversal and returns two views:

```js
const { violations, records } = evaluate({ quads })
// mutually exclusive by construction
```

Separate validate/extract paths could disagree — different traversal orders,
different caches, different edge cases. Single traversal makes disagreement
structurally impossible: they are not two computations. `validate()` and
`extract()` are thin projections over one result — **every key in the output
is a validated fact**. Two-tier gating: node-level constraints drop whole
records; property-level constraints drop individual fields. A product with a
negative price appears *without* the price key — the absence is the signal.
```js
import { evaluate } from 'mdld-parse'
const { conforms, violations, records } = evaluate({ quads, context })
// records.Product['ex:p1'].price — absent when the price violates;
// the key's presence IS the proof it passed every constraint
```

Downstream consumers cannot receive invalid data; there is no `if (valid)`
branch to forget. The type of the output is the guarantee.

### The Triangle

Every spec implementation drifts along three axes: what the spec says, what
the code does, what the docs claim. MD-LD locks all three with set-equality:

- **Coverage** — every `sh:` term in `ontology.md` (W3C ground truth) is
  accounted for in the catalog
- **Sync** — every covered term exists in `SUPPORTED_VOCABULARY`

Spec ↔ documentation ↔ implementation, checked bidirectionally, 101/101
terms. "Full SHACL Core surface" is an accounting, not a boast — and the
accounting forces *declared* exclusions (`qualifiedValueShapesDisjoint`,
SHACL-SPARQL, SHACL-AF). Complete coverage accounting and silent gaps cannot
coexist; the loop makes omission visible, which makes honesty the path of
least resistance.

```bash
node tests/shacl-selftest.mjs   # coverage: every sh: term accounted for or declared-excluded
```

### The Seeds

`catalog.md` holds 33 executable worlds — each simultaneously documentation,
test fixture, and expected output. `selftest.js` closes five loops in one
command; `ontologies/*.shapes.md` packs do the same for core vocabularies,
each a self-verifying seed carrying source, expected violations, and expected
POJOs in the graph itself.

The circularity danger is handled explicitly: `gen-extracted.js` regenerates
`cat:extractedPOJO` blocks *using the engine under test* — alone that would be
a tautology. The design anchors on `cat:expectedViolations`, a
**hand-authored integer** — a human decided this world produces exactly four
violations. The machine-regenerated POJOs are a *drift* guard layered on a
*meaning* anchor. **Humans fix meaning, machines guard stability.**

```js
// every cat:Demo node IS the fixture: source fence + expectedViolations +
// extractedPOJO literal — selftest.mjs verifies all three against live output
```

For agents this is the bootstrap: 33 small business stories with shapes, data,
expected violations, and expected extractions — worked examples guaranteed
current because the guarantee is executed, not promised.

## Lineage — every quad has an address and a history

`locate()` maps quads to byte ranges; `merge()` replays documents
without coordination. Statements about *provenance* — where knowledge
came from and how it combines.

### The Address

Every parse emits origin tracking: `quadIndex`, blocks, spans. Spans store no
text — content is recovered by slicing source — so the topology is free.
`locate(quad, origin)` returns a byte range and `valueRange`; `updateValue()`
writes back into the correct carrier.

A SHACL violation has `focusNode`, `path`, `value`, `component`. With origin
it is a **position in prose** — a caret in an editor, a red underline on a
carrier, a click that scrolls to the sentence. The machine's objection becomes
something a human who doesn't think in graphs can act on.

```js
import { parse, locate, updateValue } from 'mdld-parse'
const { quads, origin } = parse({ text })
const q = quads.find(q => q.subject.value.endsWith('alice'))
const pos = locate(q, origin)          // → { start, end, valueStart, valueEnd }
updateValue({ text, quad: q, value: 'Alicia' })  // writes back into the carrier
```

### The Confluence

Append-only documents with polarity (`+`/`-`) and a hard invariant:
`quads ∩ remove = ∅`. Assertion and retraction sets are disjoint by
construction. Merge replays deterministically; the four-document replay chain
is tested.

Multi-writer collaboration without coordination: no locks, no server, no
operational transform. A researcher agent asserts, a critic retracts, a human
reviews the diff — merge is a function of the documents, not arrival order.
Git becomes the transaction log because the semantics are replayable.

```js
import { merge } from 'mdld-parse'
// doc A asserts, doc B retracts — quads ∩ remove = ∅ by construction;
// merge([A, B]) is a pure function of the documents, order-independent
const merged = merge([docA, docB])
```

## Practice — perceive, render, curate

The graph reaches human and agent judges: topology on canvas, records as
tables, violations as a work list — and the SDKC cycle that turns the
work list into knowledge. Statements about *use*.

### The Eye

SHACL is a local logic engine — exceptional at per-node rules, blind to global
topology. It cannot say "you have an island of 50 orphaned nodes" or "these
predicates are never used." The human eye can — in milliseconds, in parallel,
for free.

`<quad-graph>` (Canvas2D, ~820 LOC, inside the single-file bundle) closes the
loop between the graph and human spatial intuition:

```
quads → <quad-graph> → human retina → spatial intuition → natural language → agent → quads
```

The division of labor is deliberate: **the human is the vision encoder, the
agent is the execution engine.** The agent never sees pixels — it operates on
the JS quad arrays. The human spots the anomaly ("top right, an isolated
cluster of tasks not linked to any project") and translates the visual pattern
into a semantic instruction; the agent executes the fix deterministically.
This bypasses multimodal AI entirely — no vision models, no spatial
hallucination surface, no screenshots.

Orphan detection, dead predicates, asymmetric density — topology SHACL cannot
express becomes perceivable. `evaluate()` proves the trees; the graph shows
the forest. Importing `mdld-parse` in a browser registers `<quad-graph>`
automatically; in Node it exports `undefined` — the loop is present but
dormant where there's no retina to serve.

```html
<script type="module">
  import { parse } from 'mdld-parse'   // registers <quad-graph> automatically
  const g = document.querySelector('quad-graph')
  g.quads = parse({ text }).quads      // topology appears; the eye audits it
</script>
```

### The Workbench

`evaluate()` already splits the graph into violations and records;
`recordTable()` closes the human side of the gate by rendering each record as
a semantic HTML table — escaped text, `<time>` dates, nested POJOs and arrays,
no CSS required.

```
quads → evaluate() → records → recordTable() → readable tables in place
                 └→ violations → curation tasks → shapes+js → text vortices → knowledge
```

The point is not a prettier JSON dump. A folder of `.md`/`.mdld` files plus
`mdld-parse.js` becomes a workbench: open a document, see admitted facts as
tables, and read violations as the driving force of a Shapes Driven Knowledge
Curation cycle (the loom). Each violation is a task — focus node, path, value, component,
message — and shapes + `sh:js` turn those tasks into text vortices that pull
prose toward meaningful knowledge. Drive violations to zero, then improve the
shapes themselves — clearer `sh:name` keys, tighter paths, better `sh:message`
text — so validation keeps authoring the schema instead of merely checking it.

```js
import { parse, evaluate, recordTable } from 'mdld-parse'
const { quads, context } = parse({ text })
for (const [shape, nodes] of Object.entries(evaluate({ quads, context }).records))
  for (const [node, pojo] of Object.entries(nodes))
    out += `<h3>${shape} › ${node}</h3>${recordTable(pojo)}`
```

The whole loop still fits in the single file: parser, canonical generator,
SHACL evaluator/projection, record renderer, live editor, and graph cortex —
about 60 kB gzip — enough to carry text → quads → tables → violations → shapes
→ text vortices → knowledge without leaving the document.

### The Loom

The remaining loops are the substrate — and the loom is their
high-level combination: strip the carriers and judges away and what
remains is the crucible's produce → judge → consume cycle. **SDKC —
Shapes-Driven Knowledge Curation — is the method they exist for**,
demonstrated end-to-end in `examples/chat/llm-chat.md`. Its thesis is
elevated in that document's own golden graph:

> declare the shapes that describe the knowledge you wish you had, let the
> validator's violations become the work list, author prose until every
> violation resolves and every record becomes meaningful — then tighten the
> shapes and repeat. Nothing enters the graph unjudged; nothing is claimed
> without a signed statement willing to stand behind it.

```
        ┌──────── tighten shapes ◀──────────────┐
        │           (contract improves)         │
        ▼                                      │
   shapes ──evaluate()──▶ violations           │
                          = the work list      │
                          │                     │
                          ▼                     │
              author prose / quads              │
                    │                           │
                    ▼                           │
              parse() → quads ──evaluate()──────┘
                    ▲
        records meaningful? (the reader judges —
        the echo's boundary, never bypassed)
```

The anatomy is a textbook governor: the shapes are the **setpoint** —
the knowledge you wish you had — `evaluate()` is the **sensor**,
violations are the **error signal**, the author is the **effector**,
quads are the **output**, and the loop repeats until error reaches zero —
at which point the setpoint itself is tightened. Ashby's homeostat, with
`countLOC` as the cost function and the reader as the judge no sensor
can replace.

Three conjuncts, three failure modes — the same discipline as the condenser:

- **Violations reach zero** — `evaluate()` is the gate (the gate). The
  reporting rule is absolute: *zero violations and meaningful records
  before any work is reported complete* — violations are the work list,
  never bypassed.
- **Records are meaningful** — conformance is decidable; meaningfulness is
  not. A record can satisfy every shape and still say nothing. The reader —
  human or agent — judges, exactly as the echo's prose boundary requires.
- **Shapes tighten each round** — curation that never edits the contract is
  just data entry. Each cycle should leave the shapes *more honest* than it
  found them: clearer `sh:name` keys, tighter paths, better `sh:message`
  text — validation keeps authoring the schema instead of merely checking it.

#### Sealed modules — the per-module oracle

The walkthrough's document is a navigable root graph whose payloads stay
dormant: each `llm:Step` carries its draft as `llm:payload` plus a seal —
`llm:canonicalText` while being worked on, `llm:canonicalHash` once sealed.
Verification is the echo applied per module:

```js
sha256(generate(parse({ text: module.payload }).quads).text) === module.canonicalHash
```

A `verify` tool regenerates canonical text for every module and compares
digests — "all four oracles MATCH." This is the fast, reliable feedback
loop the method runs on: **text + JS quad arrays + one equivalence check**.
Any environment that supplies those three primitives can seal and verify
modules the same way — the oracle is a function of the quad set, not of
the repository.

#### The golden graph — claims that must survive

Some facts are not data — they are *elevated*: decisions, conclusions,
hard rules. The parser detects the `rdf:Statement` pattern and elevates it
into `result.statements` automatically; each carries `prov:wasAttributedTo`,
an `llm:credential` of **rule / guideline / suggestion**, an
`llm:signature`, and an `llm:previous` chain — an append-only ledger of
decisions, immutable by construction rather than policy. The credential
ceiling is the point: an agent's proposals enter at `suggestion` and reach
`rule` only when countersigned by a human-held key. The golden graph stays
small on purpose — it stores only what must survive everything else.

#### Work is data

The curation process itself is graph content: day logs are
`llm:Conversation`s chained by `llm:follows`; every `llm:ToolCall` carries
its `startedAt`/`endedAt` window; every `llm:ToolResult` names the call it
`returned` from; every message answers who/what/when/on-whose-authority —
all enforced by shapes. The audit trail is not a log file beside the graph;
it is the graph, subject to the same loops as everything else (the addressI
merge replays it; the address locates any claim to its exact characters).

#### Why this generalizes

The entire method needs exactly three primitives: **parseable text**,
**JS quad arrays**, and **decidable equality** (generate-compare or hash).
MD-LD ships all three in one ~60 kB file, but nothing in the cycle is
MD-LD-specific — the shapes are data, the violations are a work list, the
seals are hashes, the ledger is statements. Hand this document and the
library to an agent in any environment and the loop closes the same way:
*the contract proposes, the validator objects, the author answers, the
oracle confirms.*

## The cybernetic reading

Strip the RDF vocabulary and what remains is a control system:

- **Requisite variety** (Ashby) — no single check has enough variety to
  govern the domain, so the variety is *distributed*: local rules in the
  gate, global accounting in the triangle, spatial perception in the
  eye, algebraic composition in the confluence. The eye exists precisely
  because SHACL's local variety is insufficient — an honest admission
  that no amount of property shapes reaches global topology.
- **Feedback** — the loom is the only loop that runs *in time*: sense
  (evaluate), compare (violations against shapes), act (author), repeat.
  The rest are invariants — conserved quantities, boundary
  conditions, and the crucible's conversion surface, checked at every
  pass. **One governor presiding over a field of invariants** is what
  homeostasis looks like when the organism is made of documents.
- **Memory** — the address and the confluence are the system's recall:
  where a claim lives, and how divergent histories compose without a
  coordinator. The golden graph extends memory into *authority* — an
  append-only ledger of decisions that outlives any session.
- **Negentropy** — each curation cycle converts noise (violations) into
  order (records), paid for in authoring effort. The system feeds on
  negative entropy; the work list is the hunger.
- **The strange loop** — `catalog.md` is a graph describing the loops
  that verify it; `verify.mjs` runs every loop it catalogs. The system
  models itself and governs itself — this document is data the organism
  checks.

The governor regulates the graph's state, not the world's — homeostasis
of the representation, never metaphysics of the territory. Which is
exactly why the coherence boundary below is a boundary and not a hole.

## The composition

```
agent builds quads in JS — born in code, judged before prose (the crucible)
  → generate()            syntax guaranteed        (the echo)
  → rewrite prose         narrative freedom
  → compress              same graph, fewer lines (the condenser)
  → parse() → generate()  graph preservation       (the echo)
  → evaluate()            violations = work list  (the gate)
  → curate                author → re-evaluate → tighten shapes (the loom)
  → seal                  canonicalHash oracles   (the loom)
  → extract()             only validated facts     (the gate)
  → recordTable()         admitted facts readable  (the workbench)
  → <quad-graph>          topology perceived       (the eye)
  → JS iteration          business logic
```

Each stage inherits its own invariant; each failure is **local and named** —
this focus node, this path, this value, this constraint component, with a byte
range attached (the address). The agent's search space collapses from "rewrite
everything" to "change this."

Two properties complete the picture:

- **Views are projections, not copies.** `generateNode()`/`extract()`/filtered
  `generate()` derive any lens — address book, org chart, audit view — from the
  source graph on demand. No sync protocol, no stale cache: the view is always
  a function of the source.
- **Document trees keep provenance.** Parsing with `graph: path` stamps every
  quad with its source document; `merge()` preserves per-document origin, so
  `locate()` on any merged quad reaches the exact characters in the exact file
  that authored it. File systems, chat logs, and version histories all map to
  the same mechanism — the tree is a naming convention, not a coupling.

Under shaped evaluation, a plausible-but-empty graph (invented predicates,
`isRelatedTo`/`hasConnection`/`linksTo` meaning the same thing) produces
thousands of violations and an empty `records` set. The system is *blind* to
it — perception is gated by conformance.

## Where closure honestly stops

- **Prose truth** — the echo proves carriers survive any rewrite; free
  text between them is fidelity-checked, not truth-checked. Narrative
  is judged by readers — human or agent — never by the loop itself;
  durable claims belong in quads
- **Record meaning** — the loom's second conjunct is the same boundary one
  level up: `evaluate()` decides conformance, never meaningfulness. A
  record can satisfy every shape and still say nothing; the reader judges
- **Coherence, not correspondence** — a perfectly closed system can be
  perfectly wrong about the world. No loop detects error between graph and
  reality; cybernetically, the governor keeps the representation stable,
  not the territory true. PROV is in the core five for this reason: loops establish the
  graph is well-formed and faithfully carried; provenance establishes who
  claimed it, when, from what. RDF for structure, RDFS for classification,
  XSD for values, SHACL for admission, PROV for attribution — each minimally
  necessary.
- **Document scope** — named graphs are not serialized; round-trip is proven
  per-document, not dataset-wide isomorphism
- **No blank nodes** — excluded by fiat, not handled
- **No SHACL-SPARQL / SHACL-AF** — declared out of scope
- **Judgment is prior** — the crucible converts data to knowledge only
  through the gate; before shapes, quads are data, not knowledge. There
  is no unsupervised admission
- **Vision is human** — `<quad-graph>` renders topology but does not *judge*
  it; the gestalt oracle is the person looking at the canvas

Boundaries are stated rather than discovered — the difference between a
boundary and a hole.

## Why a closed loop is so important

Assurance is normally purchased — vendor QA, audits, certifications, SLAs.
Closed loops shipped inside the artifact make assurance **computable instead
of purchasable**:

```bash
npm run test-shapes
```

One command returns what used to require an institution: 33 worlds verified,
every extraction verified, zero self-violations, 101/101 terms accounted for.
The evidence is *readable* — small business stories in Markdown, not an
opaque conformance report. Anyone can run the proof; no one can own it.

## Coda

The architecture lasts because the artifact carries its own verification.
Software rots when claims outlive their checking. A system whose claims are
the outputs of executed loops cannot rot that way — either the loops still
close, or you know immediately that they don't.

Quads are truth. Canonical text is its rendering. Shapes are the contract.
The catalog is the proof. The graph is the mirror. Every one of those is a
sentence you can check rather than a sentence you have to believe.

And beneath it all, the strangest loop: the catalog describes the loops,
the loops verify the catalog, and the governor — the only loop that runs
in time — governs an organism made entirely of its own invariants.
