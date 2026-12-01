# Multilingual MD-LD — the `examples/lang/` suite

One project, nine voices. This directory holds `project.md` — a
website-relaunch knowledge graph with SHACL shapes, PROV activities,
`rdf:Statement` claims, and a `sh:js` decimal lexical check — translated
into eight languages (de, zh, ar, th, ru, ko, hi) plus a fully emoji
variant. Every file is a complete, self-validating document; together
they are the working proof that MD-LD is genuinely language-agnostic.

```bash
node test.mjs    # 9/9 variants: same graph shape, same POJO contract
node merge.mjs   # → project.multi.md: one canonical multilingual graph
```

See also `docs/i18n.md` for the authoring guide and `docs/shacl-ecosystem.md`
for the validation machinery these documents exercise.

## File inventory

| File | Prefix | What it stresses |
|---|---|---|
| `project.md` | `proj:` | English baseline — the anchor target |
| `project.de.md` | `projekt:` | German compounds, `„…"` quotes, `ß`-adjacent casing |
| `project.zh.md` | `项目:` | CJK, no whitespace, `「」` quotes, `。` |
| `project.ar.md` | `مشروع:` | RTL, Arabic-Indic context, `«»` quotes |
| `project.th.md` | `โปรเจกต์:` | Combining marks (NFC stress test), no spaces |
| `project.ru.md` | `проект:` | Cyrillic, `«»` quotes |
| `project.ko.md` | `프로젝트:` | Hangul syllable blocks, `“”` quotes |
| `project.hi.md` | `परियोजना:` | Devanagari, nukta combining sequences |
| `project.emoji.md` | `🚀:` | Emoji IRIs end-to-end: prefix, local names, predicates, fragment ids, ZWJ `👩‍💼`, VS16 `🗂️` |
| `project.multi.md` | `proj:` | **generated** — merged canonical graph (284 quads) |

## Techniques on display

- **Full vocabulary translation** — IRIs, predicates, and entity names
  are written in the document's own script. The W3C layer (`rdf:`,
  `sh:`, `xsd:`, `prov:`, `rdfs:`) stays canonical — only the
  application vocabulary localizes.
- **`langString` literals** — human-facing text carries its language:
  `[label] {label @de}`, `[Planung] {projekt:status @de}`. Identical
  literals (emails, dates, `$25,000`) stay plain and dedupe on merge.
- **Stable `sh:name` contract** — POJO keys remain English in every
  variant (`"budget"`, `"status"`, `"sponsor"`), so `evaluate()` returns
  the same record shape regardless of document language.
- **NFC normalization** — `parse({ normalize })` canonicalizes every IRI
  identifier at `expandIRI` (default on), so canonically-equivalent IRIs
  in any script unify to one identity — the precondition for stable
  seals across languages.
- **`rdfs:seeAlso` bridges as prose** — each non-English file carries 37
  anchors, one per custom IRI, pointing at the English `proj:`
  vocabulary. Heading-declared subjects get an inline gloss; predicates
  and inline-introduced objects get bilingual gloss sentences at the end
  of their block:

  ```md
  [„Geliefert am“] {=projekt:geliefert-am} bedeutet auf Englisch
  [„Delivered by“] {+proj:deliveredBy ?rdfs:seeAlso}
  ```

- **`merge.mjs` — the multilingual compiler** — follows the bridges,
  rewrites native IRIs onto `proj:`, keeps the English shape graph as
  the single contract, and dedupes into `project.multi.md`, where each
  entity accumulates its full `label @lang` / `{predicate @lang}`
  surface.

## Field notes — what building it actually taught us

### `{=}` rebinds; `{+}` doesn't

The single most expensive bug in this suite: a fenced code block
declaring `{=proj:DecimalCheck .sh:JSConstraint sh:script}` **rebinds
the fragment base** for every subsequent `=#id` heading. The `#status`
and `#sponsor` property shapes silently resolved as
`DecimalCheck#status`/`DecimalCheck#sponsor` — orphaned shapes, dropped
POJO keys, *zero warnings*. The fix is `{+proj:DecimalCheck …}`: `+`
introduces the object without rebinding. Same rule applies to bare
`{=iri}` lines: they set subject *and* fragment base, so anything
following that relies on `#frag` or `?pred` reverse links needs a
trailing `{=restore}`.

Corollary discovered while weaving anchors: `[text] {=iri}` on a *link*
declares the subject without emitting a label quad — the clean way to
write a self-contained gloss sentence. And a bare `{+obj ?pred}` with no
link text emits nothing; `?` predicates need `[label] {...}`.

### The merge forced the shapes to grow up

First merge produced 13 violations instead of 6: every deliverable had
~9 `rdfs:label` values against `sh:maxCount 1` on the label property
shape. `maxCount 1` was a monolingual assumption — it was already wrong
for any bilingual document; the merge just made it visible. Multilabel
is the contract: `rdfs:label` is a *set* of languages, so the shape now
says "at least one" and `budget`/`email` keep `maxCount 1` because
their values are language-neutral and dedupe to one. The shapes had to
become language-aware for the data to be honest.

### `sh:js` is opt-in trusted code, and it gates per-field

The decimal check (`$25,000` fails the XSD lexical regex) runs only with
`allowJS: true` — consistent with `sh:js` being arbitrary code. Once the
shape wiring was correct, a failing JS constraint drops only that
field's POJO key (`budget`), not the whole record — earlier whole-node
drops were an artifact of the orphaned-shape bug, not engine policy.

### `Number()` is not a decimal validator

The lexical check uses a regex (`/^[+-]?(\d+(\.\d*)?|\.\d+)$/`) because
`Number()` silently accepts `"1e5"`, `"0x1F"`, and `""` — all invalid
`xsd:decimal` lexical forms. `sh:datatype` checks the datatype IRI only;
lexical validity is deliberately the document's job (that's what
`sh:js` is for), keeping the engine spec-pure.

### Quad-position alignment made the IRI mapping mechanical

All nine variants are line-by-line translations, so their quad streams
are position-aligned: pairing native IRI ↔ English IRI by quad index
produced the 37-anchor map with zero hand-maintenance (Thai had two
swapped quads — same pairing anyway, verified conflict-free). The same
trick powers `test.mjs`'s structural signature comparison.

### Verification is quad-diff, not eyeballing

Every transformation in this suite — anchor weaving, prose glossing,
merging — was verified by snapshotting sorted quad sets before/after.
"Same triples, different layout" is a mechanical check; "looks right"
is not. `test.mjs` then guards the invariant going forward: quad count,
seeAlso coverage per custom IRI, violation count, record count, POJO
keys — all identical across variants.

## The invariant

Nine monolingual documents → machine-readable `rdfs:seeAlso` bridges →
one canonical multilingual graph → **same violations, same records,
same POJO keys in every language.**

*Shared as-is — compact, readable technical art demonstrating MD-LD's capabilities, not a product. No responsibility is taken for any use or misuse.*
