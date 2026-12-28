# `sh:pattern` — the engine's only window into strings

Every constraint in this validator operates on **graph structure**: subjects, predicates, objects, paths, lists, counts, types. A literal is an opaque value — `sh:datatype` checks its tag, `sh:minLength` counts its characters, `sh:languageIn` reads its tag — but nothing else looks *inside* the string.

`sh:pattern` is the single exception. It is the leaf predicate where validation touches words. Everything around it — alternation, negation, repetition policy, composition — lives one level up, in the constraint graph, where it is itself made of quads.

That split is deliberate. This document describes exactly what the engine implements — verified against `src/evaluate.js` (`PatternConstraintComponent`), not against regex folklore.

## The implemented subset

Six constructs. That is the whole language:

| Construct | Meaning | Example |
|-----------|---------|---------|
| literal char | matches itself | `abc` |
| `\x` | the character `x`, literally | `\.` matches `.` |
| `.` | any single character | `^...$` matches `abc` |
| `[...]` | character set, `a-z` ranges allowed | `[A-Za-z0-9_]` |
| `^` | start-of-string anchor (first pattern char only) | `^https` |
| `$` | end-of-string assertion | `\.com$` |

Plus matching semantics:

- **Unanchored means search.** Without a leading `^`, the pattern is tried at every start position — SHACL/SPARQL `REGEX` semantics. `sh:pattern "example"` matches `"notexample.com"`. Use `^…$` when you mean the whole string.
- **`sh:flags "i"`** lowercases both sides before matching.
- **Non-literal values fail** the constraint outright.
- **`.` matches any UTF-16 code unit**, including newline.
- The match must consume the entire pattern; `$` asserts the string is exhausted at that point.

## What is *not* regex — read before writing patterns

The subset is strict, and the strictness is where the bugs hide. Every construct below is a **literal character**, not an operator:

| You write | You get | Verified result |
|-----------|---------|-----------------|
| `^[0-9]{4}$` | literal `{`, `4`, `}` required | never matches `"1234"` |
| `a*` | literal `a*` | matches `"a*"`, not `"aaa"` |
| `\d`, `\w`, `\s`, `\b` | literal letters `d`, `w`, `s`, `b` | `\d` does **not** match `"5"` |
| `[^a]` | class containing `^` and `a` | matches `"^"` or `"a"` — not "anything but a" |
| `a\|b`, `(a)`, `a+`, `a?` | all literal text | `a\|b` matches only `"a\|b"` |

Two more sharp edges:

- **No escapes inside `[...]`.** The class body is scanned raw; `[\]]` does not mean "a `]` character."
- **Multiple `sh:pattern` values compose.** Each value is a separate constraint and all must hold — `^a` + `b$` means "starts with a AND ends with b." For disjunction, use `sh:or` (see below).
- Degenerate cases: an empty pattern, a lone `^`, or a lone `$` matches **everything**.

The failure mode is always a violation, never a wrong match — but a violation caused by a literal `{` is still a debugging session.

## Why it is built this way

The engine contains **no `RegExp()` anywhere** — a project-wide decision going back to the "no regexp anywhere" / "built-in regex subset" commits. The matcher is a ~40-line hand-rolled scan:

- **Always terminates.** The pattern index advances monotonically on every step; no position is ever revisited. There is no backtracking because there is nothing to backtrack into — bounded polynomial work, effectively linear for catalog-length patterns.
- **Deterministic across platforms.** Only `charCodeAt` and `toLowerCase` — no locale APIs, no Unicode property tables, no engine-version differences between Node, browser, and WinterTC hosts.
- **ReDoS is structurally impossible.** No quantifiers means no nested repetition means no ambiguity means no exponential path — the attack surface does not exist rather than being defended against.
- **Failure is data.** A non-match produces a `PatternConstraintComponent` violation with the focus node, path, and message — it flows through the same report as every other constraint.

Validation here is a decision procedure with a guaranteed answer. That guarantee is what makes the engine safe to embed in agents, CI, and air-gapped tooling.

## Where the expressiveness went

Nothing was lost — it moved to the layer where it is inspectable. Every regex feature has a graph-level counterpart, and the counterpart is itself MD-LD:

| Regex instinct | The MD-LD way |
|----------------|---------------|
| `a\|b` alternation | `sh:or` over two property shapes — or `sh:alternativePath` when the difference is *which edge*, not which string |
| `[^a]`, `(?!…)` negation | `sh:not` wrapping a positive shape |
| several patterns on one value | repeat `sh:pattern` — each value is its own constraint; `sh:and` when composing whole shapes |
| `a+`, `a{2,5}` repetition | fixed-length codes written out (`[0-9][0-9][0-9]`); true length bounds belong to `sh:minLength` / `sh:maxLength` |
| `\d`, `\w`, `\s` classes | `[0-9]`, `[A-Za-z0-9_]`, explicit whitespace classes |
| format + structure together | `sh:datatype` for the tag, `sh:nodeKind` for the kind, `sh:pattern` for the shape — three orthogonal checks instead of one clever regex |

And when a pattern genuinely needs unbounded repetition or lookaround semantics, the answer is not a bigger regex — it is a different layer: another constraint, another shape, or agent-side validation outside the core. The catalog's own patterns (`example\.com$`, email shapes, language tags) are all anchored, fixed-structure, identifier-shaped — the 80% this subset was built for.

The deeper point: a recovered feature expressed as `sh:or` is a **graph you can navigate, diff, and validate**. Regex hides its logic inside a string; SHACL exposes it as quads.

## Rules of thumb

For human authors and for agents generating shapes:

1. **Anchor unless you mean search.** `^…$` for whole-string validation; unanchored only when substring presence is the actual requirement.
2. **Classes over escapes.** `[0-9]` says what it means; `\d` says `d`.
3. **Repeat explicitly.** `[0-9][0-9][0-9]` is verbose and auditable; reaching for `{3}` is the signal that the constraint belongs at shape level.
4. **When you reach for `*`, `+`, `|`, or `(?`, stop.** That is not a missing feature — it is the boundary telling you the check lives elsewhere.
5. **The litmus test:** `^[A-Z]{2}[0-9]{5}$` becomes `^[A-Z][A-Z][0-9][0-9][0-9][0-9][0-9]$`. If your pattern survives that translation, it belongs here. If it doesn't, it belongs in the graph.

`sh:pattern` is where words enter the engine — one small, total, inspectable predicate. Everything else was always graph sentences.
