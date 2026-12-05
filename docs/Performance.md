# Performance Report — `parse()` / `generate()` / `evaluate()`

Measured on Apple Silicon, Node 24, zero-dependency synchronous JS. All numbers are wall-clock.
Re-measured after the v1.2.9 evaluator overhaul (interned terms, composite indexes, conformance threading, path presence gating).

## parse() / generate() — as-authored documents

| Document | Quads | parse() | generate() |
|---|---|---|---|
| `examples/demo/journal.md` | 363 | 4.10 ms | 1.87 ms |
| `examples/demo/research.md` | 323 | 3.22 ms | 1.84 ms |
| `examples/demo/recipe.md` | 255 | 2.38 ms | 1.32 ms |
| `ontologies/rdfs.md` | 87 | 1.11 ms | 0.33 ms |
| `ontologies/shacl.catalog.md` | 629 | 10.66 ms | 3.29 ms |

`generate()` (canonical round-trip) runs ~2× faster than parse on every doc.

### Parser scaling (synthetic entity lists)

| Quads | Source size | parse() | Throughput |
|---|---|---|---|
| 4,000 | ~106 KB | 38 ms | ~105K q/s |
| 20,000 | ~544 KB | 193 ms | ~104K q/s |
| 40,000 | ~1.12 MB | 411 ms | ~97K q/s |

Parse is linear at ~100K quads/sec — a 200 ms parse budget covers ~20K quads,
matching the evaluate() envelope. The full loop (parse → evaluate → generate)
on a realistic document stays under ~20 ms total.

## evaluate() — realistic documents (as-authored MD-LD)

| Document | Quads | evaluate() |
|---|---|---|
| `examples/demo/journal.md` | 363 | 1.25 ms |
| `examples/demo/research.md` | 323 | 1.09 ms |
| `examples/demo/recipe.md` | 255 | 0.65 ms |
| `ontologies/rdfs.md` | 87 | 0.05 ms |
| `ontologies/shacl.catalog.md` | 629 | 1.05 ms |

Real knowledge documents evaluate in **single-digit milliseconds** — roughly 2× faster than the pre-1.2.9 evaluator on the same inputs. Validation is never the bottleneck at human-authoring scale.

## Synthetic scaling (Product shape: `targetClass` + 4 property shapes — `minCount`, `datatype`, `minCount`, `datatype`; 5 quads/entity, conforming data)

| Entities | Total quads | evaluate() | Throughput |
|---|---|---|---|
| 5,000 | 25,018 | ~99 ms | ~0.25M q/s |
| 25,000 | 125,018 | ~490 ms | ~0.25M q/s |
| 50,000 | 250,018 | ~1,070 ms | ~0.23M q/s |

Throughput is **linear at ~0.25M quads/sec** for this constraint mix — the pre-1.2.9 evaluator ran the identical load at ~0.08–0.09M q/s (**~3× slower**). Cost is shape-dependent: cheap `minCount`/`datatype` mixes and data-heavy loads (one shape set over a large graph) run much higher — a single shape pack over 12.6K data quads evaluates in ~5 ms (**~2.4M q/s**), since untouched quads cost only their index insert.

The shape-dense extreme — all 38 catalog worlds replicated 8× (608 shape sets, 7,736 quads) — evaluates in **~305 ms**, down from ~1,450 ms pre-optimization (**~4.8×**): every shape's targets scan the whole graph, the pathological case for per-shape evaluation.

## Why it's fast

- **Zero-dependency**: plain term objects, no RDF framework overhead, no re-serialization
- **Interned terms**: `DataFactory` returns one canonical instance per distinct IRI/literal/bnode — identity is equality, memory scales with vocabulary size not occurrence count, and index keys memoize on the term itself
- **Composite indexes**: `(subject,predicate) → objects` adjacency plus per-subject `Map<predicate, values>` turn path probes into single `Map.get`s; absent simple paths skip `resolvePath` entirely (empty results still flow through cardinality constraints correctly)
- **Compiled-once shapes**: constraint extraction, path structures, and `sh:js` compilation happen once per shape
- **Conformance threading**: pass-1 results feed the projection gate — no triple evaluation
- **Single traversal**: `evaluate()` produces violations + records together — the old `validate()`+`extract()` pair cost *more* while delivering less

## The 200 ms interactive budget

Cost grows with **shape density × focus nodes**, not raw quad count:

```
constraint-dense Product shape:  ~0.25M q/s  →  200 ms ≈ 50K quads  ≈ 10K entities
cheap/data-heavy documents:     ~2.4M q/s   →  200 ms ≈ 480K quads
shape-dense catalog bench:      7.7K quads in ~305 ms (608 shape sets)
```

- A dense personal knowledge base (journal + tasks + contacts + projects merged): ~2–5K quads → **~5–15 ms**, comfortably inside budget with room for re-validation on every keystroke-save cycle
- An institutional ontology + instance data: ~20–50K quads → **~80–200 ms** for constraint-dense shapes, far less for typical packs
- Web-scale graphs (millions of quads): out of scope by design — this engine targets knowledge documents, not triple stores

## Bottleneck & ceiling

The remaining cost is per-(shape × focus × property-path) probing — ~1.3M lookups on the catalog bench, ~99% returning empty. `propsOf`/`valuesCached` make each probe a `Map.get`, but the loop volume itself is the floor; eliminating it requires grouping property shapes by path per focus node (semi-naive evaluation), the identified next step if shape-dense workloads demand it.

For interactive use, `evaluate({shape: iri})` scopes evaluation to one shape without changing the API.

## Takeaway

For the actual use case — human+agent knowledge documents validated on every edit — `evaluate()` is **orders of magnitude inside budget**: a 363-quad journal validates in 1.25 ms against a 200 ms interactive budget. The engine can re-validate the entire graph on every save, every agent write, every shape change — determinism at interactive speed.
