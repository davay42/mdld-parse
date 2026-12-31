# Line Pool — version history as a self-describing document

The playground keeps a full version history for every document, with no git, no
server, and no dependencies. The interesting part is not that history exists —
it is *what a version is*: not a file, not a database row, but a list of line
numbers into a shared pool, serialized as an ordinary MD-LD document and stored
 gzipped in IndexedDB. One document's entire past is a single `.md` file that
its own parser and validator can read.

## The pool

A document is lines of text. Over its lifetime most of those lines repeat —
paragraphs kept verbatim across edits, the blank line between every paragraph,
boilerplate headers. So history stores each distinct line **once**:

```
pool  = ["", "# Recipe", "", "Preheat the oven.", ...]   // every line ever seen
snap  = [4, 1, 5, 1, 6]                                  // this version's lines
text  = snap.ids.map(n => pool[n]).join("\n")           // reconstruction
```

A snapshot is therefore just an ordered list of pool indices. Two properties
fall out for free:

- **Dedup is total.** The empty string `""` — which sits between every pair of
  paragraphs — is pooled exactly once at index 1 and referenced everywhere.
  Structural whitespace costs essentially zero.
- **Moves are cheap.** Reordering lines reuses the same pool entries; only
  genuinely new text grows the pool. An intra-line edit creates one new pool
  entry and one new reference — the granularity is the line, not the byte.

Index lists are compressed for storage as ranges: `[0,1,2,4]` serializes as
`"0-2 4"`. Sequential typing compresses beautifully; scattered edits stay
legible as discrete jumps.

## The file

`encode()` (`web/history.js`) writes the whole history — pool and every
snapshot — as one MD-LD document:

- A prose header states the recovery rule in plain English: *a snapshot is the
  lines of the pool named by its numbers, joined by newlines.* Anyone can
  reconstruct a version with gunzip and ten lines of script — no app required.
- Each snapshot is a section carrying `h:n`, `h:at`, `h:size`, `h:lines`
  (the range string), `h:sha`, and `h:prev`.
- The line pool itself is a fenced `text` block on an `h:Pool` node — chosen
  long enough that no pooled line can accidentally close it.
- A `## Shape` section declares an `sh:NodeShape` for snapshots, so the file
  carries its own schema.

`decode()` does not trust the file: it runs the document through `parse()` and
`evaluate()` — the snapshot records are read *as SHACL records* — then checks
that every `h:prev` links to the previous snapshot's hash, ending at `'first'`.
A tampered pool or a spliced snapshot breaks the chain and decode refuses.

That is the deeper point: **the history file is itself an MD-LD document**,
validated by the same machinery it stores versions of. The format dogfoods the
project's core thesis — semantic infrastructure as readable text.

## Integrity

Each snapshot records `sha` — SHA-256 of its reconstructed text via
`crypto.subtle` — and `prev`, the previous snapshot's hash. Read-back verifies
the chain, so damage is detected, not silent. This is tamper-*evident*, not a
signature: it proves the file is intact relative to itself, not who wrote it.
For single-author local history that is the right guarantee.

## When snapshots happen

- 15 seconds after typing pauses (`saveDocument` debounce)
- When a document is opened — capturing the state the session found
- When switching documents — capturing where it got to
- When the tab hides (`visibilitychange`)
- Before a restore — the present is always kept first

Snapshots are content-addressed by dedup, so "did anything actually change?" is
implicit: an unchanged document re-pools to the same indices and adds nothing
worth storing (`versions.add` returns falsy and the UI stays quiet).

## Storage and cost

Records live in IndexedDB (`mdld-history` / per-document `docs` key) as gzip
streams produced by `CompressionStream('gzip')` — platform primitives, no
codec dependency. The index-list representation is small enough that
compression does the rest: **500 versions of a 48 kB document stored as 36 kB
and decoded in ~214 ms cold.** Reads are lazy — the history list shows
`at`/`size` without unpacking, and a version's text materializes only when
opened.

Writes are serialized per document (`navigator.locks` where available) so a
pause-snapshot and a hide-snapshot can't interleave.

## Using it

- **Document tab → History** lists snapshots newest-first with size deltas;
  clicking one *freezes* the editor read-only on that version.
- A frozen view offers Back to now, Restore (present kept first), or Copy —
  the past is a place you can visit, not a mode you enter.
- **Esc** returns to now. `docs.keep` hooks snapshotting into document
  lifecycle; permanent deletion drops the history record (`versions.drop`).
- **Export** emits a zip of dated snapshot files plus a `history.md` manifest
  — per document or the whole library — so the archive leaves the app as
  plain files. **History (.md)** downloads that manifest alone: the complete,
  self-describing edit history as one portable file.
- **Import…** merges a `history.md` back into the open document. Because
  snapshot hashes cover text rather than storage, foreign snapshots re-chain
  cleanly: pools union, snapshots interleave by time, identical moments
  dedupe — so two devices' histories of the same document converge instead of
  conflicting.

## As a sync protocol

Read as a protocol rather than a feature, import/export is eventual
consistency for versioned document state:

- **Portable, self-describing log** — the `.md` file is the wire format;
  `decode()` verifies chain integrity before anything merges.
- **Content-addressed entries** — `sha` makes snapshots idempotent across
  devices; re-importing the same file is a no-op.
- **Union-merge semantics** — pools union, snapshots interleave by `at`,
  identical moments dedupe. Two devices' histories converge instead of
  conflicting.
- **Verifiable ordering** — `prev` re-forms on encode, so a merged result is
  itself a valid history file, exportable again.

The scope is honest: this reconciles *history*, not live content. Two
diverged devices end up with both timelines interleaved, and the human
chooses which snapshot becomes the document — resolution is manual because
the document is the user's truth and the history is the shared ledger.
Ordering leans on wall-clock `at` (no vector clocks); fine for
store-and-forward between your own devices, wrong for simultaneous
collaborative editing.

## Honest limits

- **Human diffing is the weak spot.** A machine reads `[4 1 5 1 6]` instantly;
  a human scanning two index arrays cannot see *what* changed. The structured
  fields are all there for a generated change summary ("deleted lines 4–9") —
  that narrative layer is the obvious next refinement, not a format change.
- **Line granularity.** Rewriting one word in a 200-line paragraph re-pools
  that whole line. Still tiny; just not minimal.
- **No cross-document dedup.** Each document owns its pool. Shared boilerplate
  across documents is stored per document — acceptable at this scale.
- **Trust model.** IndexedDB is the store; the file format is portable, the
  storage is not synced (see the WebDAV notes for where that conversation
  goes next).

## Lineage — transclusion, content addressing, and a chain

The design did not appear from nothing; it stands on four ancestors, each
contributing one mechanism:

- **Ted Nelson's transclusion** — a version is a *view* over shared content,
  not a copy. `snap.ids.map(n => pool[n])` is transclusion in its purest
  form: the snapshot names lines, the pool owns them, and no version ever
  duplicates a line it did not write.
- **Marc Rochkind's SCCS weave** — the `sha`/`prev` chain. Every snapshot
  cryptographically names its predecessor, so the timeline is a linked
  ledger rather than a pile of blobs.
- **Git's object store / IPFS** — content addressing. A line's identity is
  its content, so dedup is not a feature that had to be built; it is the
  default outcome of asking "have we seen this exact line before?"
- **CRDT literature** — the union-merge on import. Two devices' histories
  converge without coordination because entries are idempotent and
  order-independent.

What none of those had is the property that makes this architecture feel
different in kind: **the archive is written in the language it archives.**
SCCS wove C source files; git objects are zlib blobs behind a plumbing
layer. Here the history is an MD-LD document, validated by MD-LD shapes,
parsed by the same `parse()` it versions. The format is not merely *stored*
by the system — it is *practiced* by it. That recursion is why ~210 lines of
application code were sufficient: every hard problem (serialization,
validation, integrity, portability) was already solved by the substrate, and
the only genuinely new idea was pointing it at itself.

## Why it was cheap — the kernel bet, paid off

None of this lives in `src/`. The entire mechanism — pool, file format,
chain, merge — is ~210 lines in `web/history.js`, and it got content
addressing, self-validation, tamper evidence, streaming compression,
cross-tab locking, and cross-device merge essentially for free. That is the
measure of a good kernel: not how much it contains, but what it makes
unnecessary.

It worked because the kernel kept being honest. `parse()` read the history
file; `evaluate()` validated its snapshots against the file's own SHACL
shape; `generate()`/`encode()` wrote it back. No history-specific code paths,
no special-casing — the archive is just quads and text, which is all MD-LD
ever is.

The recursion is the point: **a document format sophisticated enough to
describe its own editing history using nothing but its own primitives.** The
pool isn't a compression hack bolted on — lines and numbers are exactly what
the format already knows how to carry, annotate, and validate. History is not
a feature of the editor; it is a document the editor happens to keep.

## Code

- `web/history.js` — format (`encode`/`decode`/`mergeHistory`), storage,
  hashing, import/export. Imported as `versions` in `index.html` so it does
  not shadow `window.history`.
- `web/history.mjs` — round-trip, chain-damage, dedup, and merge tests.
- `index.html` — snapshot triggers, freeze/thaw UI, history list, export,
  import.
