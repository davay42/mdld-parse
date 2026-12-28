# Tables — evaluation in physical terms

Every other view of an MD-LD document is a *report*: a list of violations, a list of records, a graph picture. Reports describe the graph from outside it. The records table is different — it **is** the graph, given a body.

The claim this document makes: **text plus annotations is a table that hasn't been rendered yet.** `parse()` materializes the grid's raw material (quads). Shapes supply the schema (which columns exist). `evaluate()` fills the cells *and* annotates them — a cell that failed validation doesn't disappear into a report; it stays in place, wearing a flag. Validation stops being a verdict delivered elsewhere and becomes a property of the data itself.

## Anatomy

One shape, one table (`web/records.js` → `recordTable`):

- **Rows are focus nodes** — everything the shape targets: `sh:targetClass` instances, `sh:targetNode`s, `sh:targetSubjectsOf`/`targetObjectsOf` subjects. Conformance is per-*cell*, not per-record, so rows include nodes that failed. A half-right entity is shown half-right.
- **Columns are property shapes** — `sh:path` (with `sh:inversePath` support), titled by `sh:name` or the predicate's label, ordered by `sh:order`, deactivated shapes skipped. `sh:and`/`or`/`xone` contribute keys the direct properties don't name.
- **Cells are quads** — every literal and IRI in a cell carries `data-q`, an index into the exact quad that produced it. Press-and-hold resolves that quad through `locate()` and reveals its byte range in the editor. The table never shows a value it can't point back to.
- **Flags are messages** — violations are grouped by focus node, then matched to cells by `sh:path`. A failing cell keeps its value, takes the worst severity's color, and grows a flag button. The button opens a note: where (`Record › Column`), what (severity + message + component), and a jump to the source line. Row-level flags catch violations no column claims.
- **Opaque cells project** — nested `sh:node` shapes and RDF lists have no single quad behind them, so those cells render the extracted POJO instead. The boundary is honest: a cell is either quads or a projection, never a guess.

## Why cells, not records

The POJO contract says a record contains only what conforms — offending keys are absent, and "absent" is ambiguous between *failed* and *not applicable*. The table dissolves the ambiguity by keeping both views in one surface: the admitted value sits in the cell, and the flag beside it says *this is why the rest of the story isn't here*. You read the data and its disobedience in the same glance.

This is also why rows come from *targets*, not from `extract()` output: a node that conforms nowhere still deserves a row, because its emptiness is itself information — `missing` in a flagged cell is a different statement than `—` in a clean one.

## The clipboard contract

The 📋 button writes two representations at once (`ClipboardItem`):

- **`text/html`** — a second, self-contained table: inline styles only, no classes, no external CSS. It pastes into Google Sheets, Excel, Numbers, and rich-text notes as a real table — tinted cells carry the worst severity, emoji flags (🔴🟡🔵) survive as text, IRIs render as names with links where they're web URLs.
- **`text/plain`** — the compact JSON POJO, for editors and agents that can't hold HTML.

The evaluation result is therefore a **physical artifact**, not a log file. What the validator admitted — and where it objected — travels out of the app as something a human can paste into a meeting doc and a machine can still parse.

## Adjacent compliance

- **Sorting** — column headers cycle ascending → descending → document order; the choice persists per shape across edits, and scroll position is preserved across repaints.
- **Layout** — sticky header row *and* sticky name column; `container-type: inline-size` lets CSS fold the table into cards on narrow screens without a second code path.
- **Canonicality** — the table is a pure function of `(quads, shape, violations)`. Same inputs, same grid — `generate(parse(text))` invariance means the table is as canonical as the text it came from.

## A shape is a form

Once you see it, you can't unsee it: a SHACL shape and an Airtable field list are the same artifact described in two vocabularies. The old crowd reads `sh:path` and sees graph topology constraints; the newcomer should read it and see column definitions. They are the exact same thing.

| SHACL | What the RDF crowd calls it | What it is in the UI |
| :--- | :--- | :--- |
| `sh:path` | Property path / predicate | **Column ID / field name** |
| `sh:name` | Human-readable label | **Column header** |
| `sh:datatype` | Lexical space restriction | **Cell format** — text, number, date, checkbox |
| `sh:class` | Node kind / target class | **Linked record / foreign key** |
| `sh:minCount 1` | Cardinality constraint | **Required field** — the red asterisk |
| `sh:maxCount 1` | Functional property | **Single value** — vs. multi-select/tags |
| `sh:pattern` | Regular expression constraint | **Input mask** — `___-__-____` |
| `sh:in` | Enumeration constraint | **Dropdown menu** |
| `sh:node` | Nested shape validation | **Sub-table / nested object** |
| `sh:or` | Disjunction of shapes | **Conditional logic** — if X, then show Y |

### Why this reframes everything

1. **No mapping languages.** CSVW and R2RML spent a decade learning to map CSV columns to RDF predicates. You don't need a mapping language because the shape *is* the column definition — the column and the predicate are the same artifact.
2. **No fragile clipboard round-trips.** If a shape is a column definition, you don't export to Excel, mutate it, and parse it back. You render the shape as a table with editable cells and let the shape validate on change. (The external-editor round-trip was considered and declined: it is lossy by nature, and MD-LD is the authoring surface.)
3. **The sweet spot is obvious.** Flat, literal-heavy catalogs map perfectly to flat tables. Deeply nested graph structures degrade honestly — they want sub-tables and modals, which are harder to render cleanly in markdown.
4. **Teaching becomes trivial.** You don't teach SHACL by explaining RDF graph semantics. You teach it by saying: here is how you define a required text column, a dropdown list, a link to another table.

### The form builder

This is the bridge between the old RDF crowd and the newcomers — and once you see it, you can't unsee it. You've built a **universal, text-native, W3C-standardized form builder**: every MD-LD document is an application, the text is the data, the shape is the UI schema, the renderer is the view.

The old crowd will keep its Python pipelines and graph databases because their jobs depend on the complexity. For the newcomer, MD-LD is the simplest way in the world to build a database, validate its contents, and publish it as a readable document — all in one plain-text file.

## Editing — the table as application surface

The clipboard contract made the table portable. The next step makes it *editable* — and reveals what the table actually is.

Every knowledge-work application — Airtable, Notion databases, Google Sheets with data validation, Retool admin panels, Salesforce record views — is the same abstraction wearing a different skin:

```
shape (schema) + data (rows) + editing surface (cells) = application
```

MD-LD makes this explicit instead of implicit. The SHACL shape **is** the schema: `sh:path` is the column binding, `sh:datatype` the type system, `sh:minCount`/`sh:maxCount` the cardinality, `sh:pattern` the validation — what Airtable's field types and Notion's properties do in proprietary DSLs, expressed in a W3C standard. The quads **are** the rows. The table view **is** the application. There is no hidden ORM layer, no separate validation engine, no framework state to synchronize. The three pieces are visible, auditable, and interchangeable.

This also explains why table-to-RDF conversion occupied two decades without a clean answer: CSVW, R2RML, and the W3C Direct Mapping all tried to *convert* between tables and graphs because they treated them as different representations needing a mapping layer. They are the same representation viewed through different lenses — the shape describes what the table can hold; the table shows what the shape has validated. No conversion, no mapping, no inference: the same schema applied in both directions.

### MD-LD is the authoring surface

The boundary that keeps this honest: **a cell edit is a document edit.** The table never mutates a side store, holds shadow state, or needs a sync layer. Every edit resolves to one of two primitives against the source text:

- **Literal cell edit** — the cell already carries `data-q` → the quad → `locate()` → its byte range in the document. Splice the new literal into the source at that range and re-parse. Surgical, minimal diff, undo is editor undo.
- **Structural edit** — a new row, a cleared cell that must retract, a value the shape rejects — generates canonical carriers via `generate()` (assertions and `-` retractions alike) appended to the document, then re-parse.

Reference cells get autocomplete over the graph's own vocabulary — the `names` map already built for rendering supplies labels and CURIEs; picking one writes the IRI back through the same splice. After every edit the document re-parses, `evaluate()` re-runs, and the table repaints with fresh flags — the cell you just broke shows its violation in place. Edit → validate → see, in one surface, with zero round-trip latency beyond the parse that already happens on every keystroke-debounce.

This is the property every CRUD tool buys with a backend, an API, and a mutation layer. Here it is a text file and a fold. The document IS the app; the shape IS the schema; the table IS the interface — and the interface writes in the same language the data is written in.

### Implementation constraints

The editing piece stays deliberately small: one cell-editor path (splice-or-append, nothing else), autocomplete as a filter over the existing names map, no dependencies, no framework — a compact, auditable module beside `web/records.js`. Reliability comes from reuse: `data-q`/`locate()` for addressing, `generate()` for structure, `evaluate()` for verdicts. If a cell can't be mapped to a quad, it isn't editable — opaque cells stay read-only projections, and the boundary stays honest.

## The boundary

The table is a *view* — and now, an editing lens over the document it renders. As a view it adds no facts: every cell is backed by quads or by a conformance-gated projection, every flag by a violation object, every jump by `locate()`. As an editor it adds no semantics either: a cell edit is a source splice or a generated carrier — the same operations a human performs by hand in the text, made addressable. What it changes is the *physics* of evaluation — the report stops being a separate document about the data and becomes the data's own surface, and the surface becomes a place where the data can be changed. Text in, annotations on cells, table out — and the same table, edited in place, writes the text back.
