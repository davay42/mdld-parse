# Flags — validation as instruction

Every other document in this set describes what evaluation *produces*: violations, records, tables. This one describes what a flag *is* — because the answer changed. A flag is not a report of failure. It is an imperative instruction for reaching validity, rendered in place, next to the data it indicts.

The validator is not a judge. It is an instructor.

## Anatomy

A violation object (`src/evaluate.js` → `evalConstraint`) carries:

| Field | Role |
| :--- | :--- |
| `focusNode` | What is being judged — the record, the value's owner |
| `value` | The offending term, when the constraint is per-value |
| `path` | The property path the constraint hangs on |
| `component` | Which constraint fired — `MinCountConstraintComponent`, `ClosedConstraintComponent`, … |
| `severity` | `sh:Violation` / `sh:Warning` / `sh:Info`, ranked in that order |
| `shape` | The shape that owns the constraint — the authority behind the flag |
| `message` | The rendered instruction — see below |

The structured fields are the payload; the message is their human rendering. Because the object knows *which* component fired, on *which* path, against *which* focus node, a flag is already a patch specification in machine-readable form — `add`, `remove`, `coerce`, `relink` are derivable from `(component, path, focusNode, value)`. The prose is for the human watching the repair happen.

## The message stack — three layers, one contract

Every flag's text resolves through one precedence chain (`renderMessage` in `src/evaluate.js`):

1. **Authored `sh:message`** — always wins. The shape author may embed `{$value}`, `{$path}`, `{$focusNode}`, which substitute shortened terms (`ex:price`, `saw`) so the instruction names real things. The catalog's ~90 messages are written in this voice: `**Add a username**`, `## Set price between 10 and 100 inclusive.`, `[Complete at least 2 projects]`.
2. **Instructive default** — `defaultMessage()` fills the null case so a flag is actionable *by definition*. A bare `{=#rule .sh:PropertyShape sh:minCount}` with no message still produces `add 1 more voltage to saw (has 0, needs 1)`. The component name maps to a verb: `MinCount` → *add*, `MaxCount` → *remove*, `Closed` → *remove … the shape does not declare it*, `Datatype` → *fix the value or the datatype*, `Class` → *point it at an instance*.
3. **Never silence** — there is no layer that yields "constraint violated." A component without a default returns `null` only for genuinely exotic cases; the flag still carries its structured fields.

This is the contract the catalog demos now enforce: `cat:expectedViolationMessage` literals substring-match the *rendered* instruction, so a message that stops being instructive is a test failure, not a style regression.

## Where flags live

- **In the cell** — the records table keeps the offending value in place and puts the flag beside it (`web/records.js`). A failing cell is not removed from the POJO's view; it wears its violation. Row-level flags catch what no column claims.
- **In the Flags tab** — the full report, groupable by severity, each entry expandable to severity + component + message + a jump to the source line.
- **In the clipboard** — flagged cells carry their worst severity's tint and emoji into `text/html` exports, so the instruction survives leaving the app.
- **In the source** — every flag resolves through `locate()` to byte ranges in the document. Long-press on a cell, header, or shape chip jumps to the quad that produced it. The flag and its evidence are one gesture apart.

## The two severities that aren't SHACL

Standard severities rank `violation > warning > info`. MD-LD adds a fourth: **`ill-typed`** — literals whose lexical form cannot satisfy their declared `^^datatype`, detected by `checkLiterals()` (`src/datatypes.js`) before constraint evaluation even runs. It is deliberately *not* a SHACL severity: it sorts after `info`, gets its own chip group and count badge, its own purple (`--ill-typed`), and component `TypeMismatch`. A datatype complaint never masquerades as a constraint violation — `abc` typed `^^xsd:integer` is a malformed literal, not a shape disagreement, and the Flags tab keeps the two populations visually and semantically separate.

## The repair loop

The reason instructive messages matter is mechanical, not aesthetic. The editing surface (`docs/tables.md` → *Editing*) closes the loop:

```
flag (in cell) → click → edit value → commit splices source → re-parse
→ evaluate() re-runs → flag clears or moves → counts drop
```

Every iteration of that loop is one gratification cycle: the flag named the fix, the edit applied it, the evaluator confirmed it. A passive message ("Missing required property.") makes the user re-derive the action; an instructive one (`add 1 more voltage to saw`) makes the flag itself the next step.

The same loop is the agent loop — with one role distinction worth naming. An agent editing an MD-LD document is not a patcher silencing lint. Document edits are **acts of truth**: every assertion it writes is a claim it stands behind as author. But the *prescription* comes from the shape's authority — once shapes are active, the agent operates under contract, not taste. `sh:message` is where that contract speaks: not "this is wrong" but "this is what must become true." The agent decides the value; the shape decides what counts as done. Read that way, a violation list is a work order issued by the schema — and the catalog's messages are written to be executable as one: verb, target, direction, evidence (`got {$value}`).

## The declarative patch

At the limit, `evaluate()`'s output is not a report but a **declarative patch**: the set of `(focusNode, path, value, component)` tuples that says exactly which quads to add, remove, or coerce to move the graph from current state to valid state. `git diff` does this for text; the flags do it for truth.

The shape is what makes this possible — it is simultaneously the table schema (columns), the constraint set (the gate), and now the correction grammar (the commands). Grammar in the Pāṇinian sense: not a description of correct forms but the operations that generate and repair them. The document evaluates itself, flags its own deviations, and issues the commands for its own correction — all inside one text file, on any machine, with no server.

## Boundary

Two honest limits keep this from overclaiming:

- **Messages are prose, not ops.** The structured fields make a patch *derivable*, but nothing executes it yet — no quick-fix engine, no auto-repair. The Flags tab is a to-do list a human or agent reads, not a button that presses itself.
- **Instructions name actions, not always targets.** `add 1 more voltage to saw` says what and how many; finding *which* voltage value to write is still the editor's job — though `sh:in`, `sh:hasValue`, and `sh:pattern` messages do name the permitted targets when the shape knows them.

The direction is clear regardless: validation output that is simultaneously human-readable, machine-structured, and self-describing is the rarest artifact in data tooling — and MD-LD produces it by default.
