# Executable Activities (Scripts) — Frozen

*Status: frozen 2026-12-30. Working code exists and is tested; the feature is
parked because the bookkeeping model pollutes the document. Desktop users can
already do everything via the console:*

```js
const editor = document.getElementById('editor')
editor.value = '# Hello world!'
```

*Unfreeze trigger: mobile users asking for scripts in the app or in
documents.*

## What exists (working, tested)

`web/scripts.js` (~110 lines) + `tests/scripts.mjs` (12 checks, in `pnpm test`):

- `discoverScripts(quads)` — finds `prov:Activity`/`prov:Action` subjects with
  a `prov:value` literal; pulls `rdfs:label`/`rdfs:comment` and features from
  the same graph pass. Untyped `prov:value` strings ignored.
- `categorize(run, code, text)` — computational truth table, no static
  analysis: `settled` (f(t)=t) → `one-step` (f(f(t))=f(t), exactly one
  application to a fixed point) → `divergent` → `runaway` (throw/timeout/
  non-string). Honest naming: convergence *at this input*, not global
  idempotence.
- `createRunner()` — persistent worker, request ids, 3s timeout →
  `terminate()` + lazy respawn. Blob-URL ESM import, `await` supported,
  string-only contract. Worker is required, not optional: a `while(true)`
  script freezes a main-thread `import()` irrecoverably.

Node tests use `data:` URL imports as the executor — identical contract.

## Authoring syntax (verified against parser + generate)

Attrs go **on the fence line**, not a preceding paragraph:

```markdown
~~~js {=ex:shout .prov:Activity prov:value}
export default function(text) { return text.toUpperCase(); }
~~~

[Shout transformer] {=ex:shout rdfs:label}
[A comment] {=ex:shout rdfs:comment}
```

Fenced code blocks are already value carriers — the fence body becomes the
`prov:value` literal verbatim (multiline, unencoded, human-readable), and
`generate()` round-trips it. **Zero kernel changes were needed**; an earlier
concern that `code` tokens emit no carriers was about *inline* carriers, not
block annotations.

## Why frozen — the bookkeeping problem

The proposed ledger (`prov:startedAtTime`, `prov:endedAtTime`,
`prov:generated` hashes) writes execution state *into the document*. That
creates a self-reference knot:

- Script input = whole editor text **including** ledger lines → timestamps
  change every run → input-hash never repeats.
- `f(t)` output ≠ document (we stamp new ledger quads after) → output-hash
  never matches.

The considered fix was a **stable projection**: hash the quad set minus
volatile predicates (`graph.js`'s `quadsKey` is already order-independent and
datatype-aware). That makes `prov:generated = stateHash` a viable
settled-check — but it still means the document carries machine bookkeeping
as user-visible annotations. Verdict: polluting the document and assuming
semantics of the user's text is bad design for a feature whose execution
need is already met by the console.

Also noted: workers have `fetch`/`indexedDB` — "no network" claims for the
sandbox are false; fine for trusted single-author docs, a real question for
scripts arriving inside shared documents.

## If revived

The sheet design was sound: rows per discovered Activity with states
`settled ✓ / one-step ▶ / divergent ⊘ / runaway ⊘`, preview-diff + explicit
approve on apply (apply = `editor.value = result` + input event — the
existing pipeline). Deferred pieces, in dependency order:

1. Scripts sheet UI over `discoverScripts` + `categorize` (core done).
2. `stateHash` stable projection → settled-by-hash short-circuit so the
   categorizer fires only on state transitions.
3. Optional provenance stamping — only if users want run history; prefer
   execution-instance nodes over timestamps on the definition if PROV
   honesty matters.
4. Delta-marking (per-line quad-projection diff, transient tint) before any
   permanent color-hash cortex — absolute hash→hue encodes identity, not
   change, and 360 buckets guarantee collisions.
