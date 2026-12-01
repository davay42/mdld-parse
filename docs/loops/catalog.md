[mdld] <https://mdld.js.org/>
[loops] <https://mdld.js.org/loops/>
[rdf] <http://www.w3.org/1999/02/22-rdf-syntax-ns#>
[rdfs] <http://www.w3.org/2000/01/rdf-schema#>
[sh] <http://www.w3.org/ns/shacl#>
[xsd] <http://www.w3.org/2001/XMLSchema#>
[prov] <http://www.w3.org/ns/prov#>

# MD-LD Loops Catalog {=loops:catalog .loops:Catalog label}

*The closure loops of MD-LD as a self-validating graph — the machine-readable twin of [index.md](./index.md). Prose is the essay; this file is the accounting.*

This document is itself an `loops:Catalog`: every Loop must carry its family, invariant, mechanism, verification, and cybernetic role. `evaluate()` judges the whole file — a loop missing any of the five is a promise, not a closure, and shows up as a violation.

[loops.md] {+mdld:docs/loops/index.md ?rdfs:seeAlso}

## The vocabulary

**Catalog** {=loops:Catalog .Class label} is a kind of [Bundle] {+prov:Bundle ?subClassOf} — a taxonomy document whose parts must stay navigable and honest. **Family** {=loops:Family .Class label} is a kind of [Entity] {+prov:Entity ?subClassOf} — a semantic group of loops; the strata are substrate, fidelity, admission, lineage, and practice, substrate being the floor every other loop presupposes. **Loop** {=loops:Loop .Class label} is a kind of [Entity] {+prov:Entity ?subClassOf} — an executed invariant closure: a composition of operations that returns to its starting space carrying a checkable truth.

**family** {=loops:family .rdf:Property label} binds a [Loop] {+loops:Loop ?domain} to its [Family] {+loops:Family ?range} — exactly one, no loop floats between families. **invariant** {=loops:invariant .rdf:Property label} states the [Loop] {+loops:Loop ?domain}'s [string] {+xsd:string ?range} equality — what must hold on arrival. **mechanism** {=loops:mechanism .rdf:Property label} names what composes to close the [Loop] {+loops:Loop ?domain}. **verifiedBy** {=loops:verifiedBy .rdf:Property label} points a [Loop] {+loops:Loop ?domain} at its [string] {+xsd:string ?range} executable check — a promise becomes a closure only when something runs it. **role** {=loops:role .rdf:Property label} names the [Loop]'s {+loops:Loop ?domain} [string] {+xsd:string ?range} cybernetic function — conservation, membrane, self-audit, anchor, memory, sensor, interface, or governor: what the loop *does* for the organism, not merely what it checks. A loop without a role is a mechanism without a job.

{=loops:catalog}
[Substrate] {+loops:substrate ?loops:hasFamily}
[Fidelity] {+loops:fidelity ?loops:hasFamily}
[Admission] {+loops:admission ?loops:hasFamily}
[Lineage] {+loops:lineage ?loops:hasFamily}
[Practice] {+loops:practice ?loops:hasFamily}

## The contract — meta-shapes

The vocabulary judges itself before it judges anything else: every class and property must carry a label, and every loop must carry its full contract. `evaluate()` on this file returns zero violations and a record per loop when the taxonomy is complete.

**Classes** {=loops:OntologyClassShape .sh:NodeShape label} targets every [Class] {+rdfs:Class ?sh:targetClass} via [Label Required] {+loops:#labelRequired ?sh:property}.

**Label Required** {=loops:#labelRequired .sh:PropertyShape label}
[label] {+rdfs:label ?sh:path} must appear [1] {sh:minCount ^^xsd:integer} time.

**Properties** {=loops:OntologyPropertyShape .sh:NodeShape label} targets every [Property] {+rdf:Property ?sh:targetClass} identically.

**Loops** {=loops:LoopShape .sh:NodeShape label} targets every [Loop] {+loops:Loop ?sh:targetClass} and demands its **family** {+#lpF ?sh:property sh:name}, **invariant** {+#lpM ?sh:property sh:name}, **mechanism** {+#lpV ?sh:property sh:name}, **verification** {+#lpW ?sh:property sh:name} and **role** {+#lpR ?sh:property sh:name}.

**Family is required — exactly one — {focusNode}** {=#lpF .sh:PropertyShape sh:message}
[1] {sh:minCount sh:maxCount ^^xsd:integer}
[family] {+loops:family ?sh:path}

**Invariant is required — {focusNode}** {=#lpM .sh:PropertyShape sh:message}
[1] {sh:minCount ^^xsd:integer}
[invariant] {+loops:invariant ?sh:path}

**Mechanism is required — {focusNode}** {=#lpV .sh:PropertyShape sh:message}
[1] {sh:minCount ^^xsd:integer}
[mechanism] {+loops:mechanism ?sh:path}

**Verification is required — {focusNode}** {=#lpW .sh:PropertyShape sh:message}
[1] {sh:minCount ^^xsd:integer}
[verifiedBy] {+loops:verifiedBy ?sh:path}

**Role is required — {focusNode}** {=#lpR .sh:PropertyShape sh:message}
[1] {sh:minCount ^^xsd:integer}
[role] {+loops:role ?sh:path}

**Families** {=loops:FamilyShape .sh:NodeShape label} targets every [Family] {+loops:Family ?sh:targetClass} and demands its **label** {+#faL ?sh:property sh:name}.

**Label is required — {focusNode}** {=#faL .sh:PropertyShape sh:message}
[1] {sh:minCount ^^xsd:integer}
[label] {+rdfs:label ?sh:path}

**Catalog** {=loops:CatalogShape .sh:NodeShape label} targets the [catalog] {+loops:catalog ?sh:targetNode} and demands its **families** {+#catF ?sh:property sh:name} — the taxonomy must declare its groups.

**Families are required — {focusNode}** {=#catF .sh:PropertyShape sh:message}
[1] {sh:minCount ^^xsd:integer}
[hasFamily] {+loops:hasFamily ?sh:path}

## Substrate — knowledge before text

Quads born in JS, judged by `evaluate()`, admitted as records — the boundary every conversion crosses, and SDKC's kernel.

### The Crucible {=loops:crucible .loops:Loop label}
[records ⊕ violations partition evaluate() output; records are pure functions of quads+shapes — knowledge as JSON, text optional] {loops:invariant}
[JS quad arrays → evaluate() → {violations, records} — generate()/parse() are optional renderings, not prerequisites] {loops:mechanism}
[docs/loops/verify.mjs — The Crucible runner: shape+data quads built as JS literals, zero parse() calls] {loops:verifiedBy}
[boundary] {loops:role}
[Substrate] {+loops:substrate ?loops:family}

## Fidelity — the graph survives every carrier

`g(f(a)) ≡ a` — every transformation returns to its starting space carrying the same quads.

### The Echo {=loops:echo .loops:Loop label}
[generate(parse(canonical)) ≡ canonical] {loops:invariant}
[canonical serializer — total order over subject, predicate, object, term type, datatype, language] {loops:mechanism}
[node tests/index.js — canonical roundtrip suite] {loops:verifiedBy}
[conservation] {loops:role}
[Fidelity] {+loops:fidelity ?loops:family}

### The Envelope {=loops:envelope .loops:Loop label}
[MD-LD → render() → HTML → deconstruct() → parse() → same quads] {loops:invariant}
[render()/deconstruct() — annotations survive as data-* attributes] {loops:mechanism}
[node tests/index.js — render tests] {loops:verifiedBy}
[conservation] {loops:role}
[Fidelity] {+loops:fidelity ?loops:family}

### The Distiller {=loops:distiller .loops:Loop label}
[generate(parse(oracle)) ≡ generate(parse(rewrite)) ∧ criticalAgenticRead(rewrite) ∧ countLOC(rewrite) < countLOC(oracle)] {loops:invariant}
[oracle diff + independent reader + line count — three conjuncts, three failure modes] {loops:mechanism}
[examples/lang/merge.mjs — 284-quad multilingual merge round-trips byte-stable] {loops:verifiedBy}
[conservation] {loops:role}
[Fidelity] {+loops:fidelity ?loops:family}

## Admission — nothing false passes

`evaluate()` splits the graph into violations and records; `extract()` emits only conforming fields — projections, not identities.

### The Gate {=loops:gate .loops:Loop label}
[violations ⊕ records = focused nodes — mutually exclusive and exhaustive by construction] {loops:invariant}
[evaluate() single traversal — validate() and extract() are thin projections] {loops:mechanism}
[node tests/index.js + every evaluate() call site] {loops:verifiedBy}
[membrane] {loops:role}
[Admission] {+loops:admission ?loops:family}

### The Triangle {=loops:triangle .loops:Loop label}
[spec terms = catalog-covered ∪ declared-excluded = SUPPORTED_VOCABULARY — 101/101 accounted] {loops:invariant}
[shacl-selftest.mjs coverage+sync accounting — omission is visible] {loops:mechanism}
[npm run test-shapes] {loops:verifiedBy}
[self-audit] {loops:role}
[Admission] {+loops:admission ?loops:family}

### The Seeds {=loops:seeds .loops:Loop label}
[cat:Demo/pack:Demo nodes carry source + expectedViolations + expectedPOJO in-graph] {loops:invariant}
[selftest compares live engine output against hand-anchored expectations — humans fix meaning, machines guard stability] {loops:mechanism}
[node ontologies/selftest.mjs] {loops:verifiedBy}
[anchor] {loops:role}
[Admission] {+loops:admission ?loops:family}

## Lineage — every quad has an address and a history

`locate()` maps quads to byte ranges; `merge()` replays documents without coordination.

### The Address {=loops:address .loops:Loop label}
[∀ quad → byte range in source; updateValue writes back into the carrier] {loops:invariant}
[origin blocks+spans — spans store no text, content recovered by slicing] {loops:mechanism}
[node tests/index.js — locate tests] {loops:verifiedBy}
[memory] {loops:role}
[Lineage] {+loops:lineage ?loops:family}

### The Confluence {=loops:confluence .loops:Loop label}
[quads ∩ remove = ∅ — assertion and retraction disjoint; merge order-independent] {loops:invariant}
[merge() polarity replay — a pure function of the documents] {loops:mechanism}
[node tests/index.js — merge tests] {loops:verifiedBy}
[memory] {loops:role}
[Lineage] {+loops:lineage ?loops:family}

## Practice — perceive, render, curate

The graph reaches human and agent judges: topology on canvas, records as tables, violations as a work list — and the SDKC cycle that turns the work list into knowledge.

### The Eye {=loops:eye .loops:Loop label}
[human perceives global topology SHACL cannot express — orphan clusters, dead predicates] {loops:invariant}
[<quad-graph> Canvas2D — the human is the vision encoder, the agent the execution engine] {loops:mechanism}
[index.html playground — browser-only, dormant in Node] {loops:verifiedBy}
[sensor] {loops:role}
[Practice] {+loops:practice ?loops:family}

### The Workbench {=loops:workbench .loops:Loop label}
[records render as semantic HTML tables; violations are named curation tasks with focus node, path, value, component] {loops:invariant}
[evaluate() + recordTable() — admitted facts readable, debts actionable] {loops:mechanism}
[node tests/index.js — pojo/render tests] {loops:verifiedBy}
[interface] {loops:role}
[Practice] {+loops:practice ?loops:family}

### The Loom {=loops:loom .loops:Loop label}
[violations = work list → author → re-evaluate → tighten shapes; sealed modules hash-verify; the golden graph signs claims] {loops:invariant}
[SDKC cycle + canonicalHash oracles + rdf:Statement elevation with credentialed signatures] {loops:mechanism}
[examples/chat/llm-chat.md — the worked example] {loops:verifiedBy}
[governor] {loops:role}
[Practice] {+loops:practice ?loops:family}

## Substrate {=loops:substrate .loops:Family label}
*Knowledge before text — quads born in JS, judged by evaluate(), admitted as records; the boundary every data→knowledge conversion crosses.*

## Fidelity {=loops:fidelity .loops:Family label}
*The graph survives every carrier — canonical text, semantic HTML, compressed narrative.*

## Admission {=loops:admission .loops:Family label}
*Nothing false passes — projections, not identities, and the system's self-description stays honest.*

## Lineage {=loops:lineage .loops:Family label}
*Every quad has an address and a history — locate() reaches the characters, merge() composes without coordination.*

## Practice {=loops:practice .loops:Family label}
*Perceive, render, curate — topology on canvas, records as tables, violations as a work list, SDKC as the method.*
