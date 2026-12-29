# WebDAV Sync — Vision & Findings

*Status: parked. Captures the design and the verified server behaviour so a
later, simpler solution can start from facts, not guesses.*

## Vision

`index.html` is a universal, self-aware document editor. Dropped into a folder
served by `rclone serve webdav`, it becomes a full graph-database IDE with real
persistence. Dropped onto a static host or `file://`, it is a private local
notebook. The user does nothing but open the file; the app adapts to the
physics of its environment.

Target deployments, simplest first:

- **80/20** — `rclone serve webdav ./my-knowledge --addr 127.0.0.1:8080`,
  `index.html` inside `./my-knowledge`. Loopback only, zero exposure.
- **LAN** — same command minus loopback bind, plus `--user/--pass`.
- **Remote** — wireguard makes a VPS look like LAN; TLS/auth stay the server's
  problem.

Same-origin only: the app never fetches outside its origin, so no CORS, no
credentials in code, no CSRF surface. Auth is the browser's native HTTP
Basic/Digest prompt.

## Architecture (as designed)

WebDAV is a **sync peer**, not a storage backend. `localStorage` + `web/docs.js`
remain the source of truth for the UI (metadata, flag counts, active doc).
The sync layer sits beside it: on load it reconciles remote files into the
local store; on save it pushes changes upstream.

```
web/webdav.js   — probe, PROPFIND list/stat, GET/PUT, ETag map, XML parsing
web/sync.js     — reconcile, status model, debounced push, mirror mode
```

### State machines

- **Mode**: `unknown → probing → webdav | local`, plus `mirror` once a PUT
  proves the mount is read-only.
- **Per-doc status**: `synced → dirty → saving → synced | pending | conflict |
  local-only | diverged`.
- **Reconcile verdicts**: `identical | adopted | imported | diverged |
  local-only`.

### Reconcile on load

IDs are **full paths** (`notes/hello` for `notes/hello.md`). For each remote
file, fetch text and compare with local docs:

| Remote | Local | Action |
|---|---|---|
| `foo.md` | none | import, id = path |
| `foo.md` | same id, same text | adopt remote etag, synced |
| `foo.md` | same id, different text | keep local, `diverged` — badge + reset prompt |
| `foo.md` | identical text under different id | adopt remote name (no duplicate) |
| — | local doc not on remote | `local-only`, uploads on next edit |

Divergence is *proposed*, never forced — local edits are acts of truth.
"Reset to remote" reuses the Restore-examples gesture.

### Save pipeline

`docs.write()` (unchanged) → sync debounces ~1s → stat remote → PUT.
Read-only mount → `mirror` mode: zero further write attempts, edits stay
local, each load re-reconciles so remote updates surface as divergence.

## Verified against `rclone serve webdav` 1.76.1 (2026-12-30)

Tested on `127.0.0.1:8484` serving a scratch dir. These facts override the
original spec where they conflict:

- `PROPFIND Depth:0` → **207** — clean capability probe.
- `PROPFIND Depth:infinity` → full recursive tree (`/notes/hello.md`).
  `Depth:1` lists only immediate children. Fallback for servers that reject
  infinity: recursive `Depth:1` walk.
- GET/PUT round-trip: PUT → **201** for create *and* overwrite; ETag header
  present, strong format (`"18f5…"`).
- **`If-Match` / `If-None-Match` are silently ignored** — stale-etag PUT,
  bogus-etag PUT, and `If-None-Match: *` on an existing file all → 201.
  412-based conflict detection is dead on rclone. Replacement: stat-then-write
  (`PROPFIND` the file path, Depth:0, compare `getetag`) — still racy but right
  for single-author scale. Keep the 412 code path for servers that enforce it.
- **Read-only mode** (`--read-only`): PROPFIND 207, GET 200, **PUT → 404**,
  DELETE → 405. `OPTIONS Allow` does *not* list PUT even when writable, so no
  header-based capability check exists. Detection is empirical: PUT 403/405 →
  mirror; PUT 404 + GET of the same path succeeds → mirror (writable
  missing-dir PUT gives 409, so 404-on-existing-file is a safe signal).
- Auth (`--user/--pass`): **401** + `WWW-Authenticate` on everything;
  browser handles the prompt natively.
- PUT into a missing subdirectory → **409** (distinct from read-only 404).

## Scope decisions (user, 2026-12-30)

- Single author, local sync — no excessive defences or conflict management;
  stable surface, clean status, failure fallbacks.
- Remove/rename is **not** our concern — done on the host, more safely.
  Adding new notes is fine.
- Empty live remote → seed one example file there.
- Read-only scenario: remote seeds localStorage, edits stay local, divergence
  proposed on load (not a read-only viewer).

## Cost & stability assessment (2026-12-30)

**Estimate: ~650 LOC total**

| Piece | LOC |
|---|---|
| `web/webdav.js` — probe, list (infinity + Depth:1 fallback), stat, get, put, multistatus XML parse | ~150 |
| `web/sync.js` — state machines, reconcile (pure), debounce/push, mirror detection | ~200 |
| `docs.js` — `upsert(id, text)` for path-ids + rename/adopt | ~25 |
| `index.html` wiring — init, status pill, per-doc badges, diverged-reset action | ~120 |
| Tests — mock-fetch unit tests for sanitize/reconcile/etag rules | ~150 |

Half a day of focused work, most of it in `sync.js`.

**Verdict: usable, not stable — for IDE-grade trust.**

The WebDAV code itself is simple and the server behaviour is verified. The
sloppiness is in reconciliation semantics:

- **Advisory, not enforced, concurrency.** rclone ignores `If-Match`, so the
  412 safety net does not exist on the primary server. Two devices editing
  the same file → silent last-write-wins.
- **Reconcile needs content comparison** — GET every remote file on every
  load. Fine at 50 files, visibly laggy at 500, and "diverged → propose
  reset" interrupts every load until resolved.
- **New failure modes an IDE never had**: `pending` saves that never
  resolve, mirror mode discovered only after the first failed edit, remote
  files appearing/disappearing under the library. Each needs status UI that
  is honest about uncertainty — the hard part, not the HTTP.
- **Host-side deletes/renames** still force a UI reaction every load
  (vanish or duplicate-adopt).

For a personal tool on mostly-one-device it is ~80% solid and failures are
rare and recoverable. As an IDE — something trusted with hours of graph
authoring — silent overwrites and reconcile-on-every-load breed "did it
save? which version is this?" anxiety.

**Cheaper 80% alternatives**: per-doc Download already exists; `rclone
sync`/`mount` or Syncthing on the host solves the same problem with zero app
complexity. In-app sync only earns its keep if "drop `index.html` anywhere"
is itself the product goal.

## Why parked

Backlog item — a cool feature, not for the current state of the system. The
sync layer duplicates concerns the host filesystem already solves, and
chaining localStorage-as-cache + reconcile + etag bookkeeping adds moving
parts for a problem `rclone mount` / `rclone sync` / Syncthing already solve
better. If revived, start from the verified facts above — especially the
If-Match and read-only findings — and re-run the cost/stability assessment
against whatever the system looks like then.
