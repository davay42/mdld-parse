# Atlas: shapes are worldviews

Four deterministic explorers map an uninhabited island, agree on words for what they find, found settlements, wander off and found new ones, and are judged by a loss function. Everything the explorers perceive, want, promise and call things is decided by **SHACL shapes written in MD-LD** and evaluated with `mdld-parse`. The JavaScript is a thin layer that moves bodies, keeps time and draws pixels.

Open `index.html` (or the published artifact), press **Run**, and watch. Nothing to install: the page loads the parser through an importmap (`mdld-parse` 1.3.0 from jsDelivr).

**Deterministic.** A run is a pure function of *(seed, workbench text, mdld-parse version)*. The engine has no `Math.random`, `Date` or clock; the only wall-clock logic is the UI's per-frame step budget. The same inputs give the same story step for step, so a run is a kind of structured hash of its inputs: tiny changes (one pact, one rule) change everything after them, and the loss is a statistic of the story. It is **real time**: about 9-16 ms per simulation step on the development machine, headless, with four explorers and 62x42 tiles.

## The kernel

There is no engine to extract. The loop is three things:

1. **Records are perception.** A fact enters an explorer's memory only if one of its shapes targets the subject and names the path. A different worldview sees a different island.
2. **Violations are tasks.** After memory changes, the explorer runs `evaluate()`. Every violation ("this class has no label", "this ground has no name", "this duty has no taker") is work, and the explorer walks toward whatever can answer it.
3. **Shapes add shapes.** Explorers climb a five-stage ladder (vocabulary, places, depth by role, grouping, keeping a map) in which each conforming stage appends new shapes. At night they read a second, smaller graph through a *night worldview* that asks for names and for stale ground to be seen again.

Everything else is glue: movement, pathfinding, trade, naming, drawing.

## What happens on the island

| Layer | What it does | Where it lives |
|---|---|---|
| **Words are contracts** | Concepts have stable IRIs; an explorer learns the *word* only when two who have seen the thing meet and agree. Hours of the day are words too. | `Language`, stages in `workbench.md` |
| **Provenance and "Ask why?"** | Memory knows who told it what. First-hand facts are certain; hearsay is 0.8 of the teller's confidence; a witness answering lifts it to 0.95. Long-press or right-click a tile for each mind's view, without touching the world. | `src/engine.js` (`why`), the `#why` card |
| **Legs** | Places are also known by relations ("a little north-east of the spring"): a bearing among eight winds and a distance band, not coordinates. | `LegShape`, `Rules.legs` |
| **Night consolidation** | At nightfall tile-level readings older than 8 days and farther than 16 tiles are released. What the explorer *walked* is never forgotten ("somatic" map). Every store is bounded. | `Rules.forget` |
| **Patterns and the night shape** | The walked map becomes 6x6 *patterns*. The Night shape asks each solid pattern for a **name** (the same name for everyone: it comes from the ground) and for an **age** of at most 6 days; a stale pattern becomes a walk. | "The Night" in `workbench.md` |
| **Dusk pacts** | When two explorers meet in the evening, every stale pattern needs a **taker**. A pact is reciprocal: the *traveller* is excused the village for the length of the promise, the *keeper* does not roam. Up to 3 errands in a row, up to 20 tiles. A broken pact costs trust. | Dusk shape, `Rules.pacts` |
| **The commons** | A council reads everyone's memory through the Charter. A site that every viewpoint accepts is founded by all of them; settlements need water, food, ore and lore, grow or shrink, and roads are worn by traffic. | `The Charter` |
| **Ring of settlements** | `maxSettlements` counts live ones. A collapsed or left settlement becomes a ruin (🏚️) after 14 days, and keeps its name. A ruin may be raised again after 28 days, at 75% of a fresh start. A settlement short of something for 8 days may be left for better ground, at most once per 12 days. | `Rules` |
| **Judgement** | The loss is the weighted sum of the terms in `The Loss` (unmet, isolation, collapse, discord, unverified, fragmented, wonder, growth, stale, rough). It is averaged over the last 36 days; a **mark** is taken every 36 days and at day 365 and shown as a toast. The first mark is the seed's verdict. | `The Loss`, `cm.avg`, `cm.marks` |

Also in the world: dogs and cats, beds and rough sleep, a weekly feast, quests, dormant episodes (drought, bloom, landslide) released on schedule, and biographies kept as `prov:`-linked events. Each life is bounded to its last 160 lines, and chatter ("answered", "worded", "reflected") is limited to one line per span.

## Where things live

| Area | File |
|---|---|
| Rules, stage ladder, roles, charter, night shapes, loss, language, narration, quests | `workbench.md` |
| World, agents, pathfinding, trade, naming, memory, pacts, settlements | `src/engine.js` |
| Camera and pointer model (pan, pinch, long-press, follow) | `src/camera.js` |
| Canvas, panels, tabs, toasts, world editor (`<mdld-editor>`) | `src/ui.js` |
| Headless runner | `src/cli.js` |
| Build | `build.mjs` |

Worth reading in `workbench.md`: the `Rules` node (every tunable), "The Night" (the night worldview and Dusk shape), `The Loss`, and the narration templates (rewrite a line and every biography changes).

## Running and building

Both shipped files are generated and not minified: what you read in `src/` is what ships.

```sh
node build.mjs          # writes atlas.html (the game, workbench embedded), index.js (headless), embed.html, camera.js
                        # warns if the page passes the soft limit: 242 kB, the size of mdld-parse itself (about 241 kB now)
node index.js 3 36                   # seed 3, 36 days, print the verdict
node index.js 3 36 --world           # ...and the island as md-ld
node index.js 3 36 --golden          # ...and the verified claims as md-ld
node index.js 3 36 --why 30,20       # ...and what each mind holds about a tile
node index.js --workbench            # print workbench.md
```

`index.js` imports as a module (`createSim`, `step`, `why`, ...); this is how seeds are tested. `embed.html` shows only the island and a caption (it imports `index.js`, `camera.js` and `workbench.md`, so serve the four files side by side).

Tests in `test/` (Playwright, with the CDN import stubbed): `camera.mjs`, `why.mjs`, `browser.mjs`, `tabs.mjs`, `zones.mjs`, `embed.mjs`.

## Measured

36-day average loss (limit 30), `mdld-parse` 1.3.0: seed 3 24, seed 5 27, seed 11 21. Seed 18 run for 300 days: 37 foundings (7 of them ruins raised again), 15 moves, 18 collapses, 4 settlements and 5 ruins at the end, with the average loss between 21 and 33 over eight marks (one failing). Settlements drift about the island and the loss hovers around its limit; that oscillation is the behaviour, not noise to remove.

## Honest limits

- **The explorers follow fixed rules** over whatever their shapes surface. They forget, name, promise and migrate, but they do not learn new rules.
- **The text/JS split is not 50/50.** Rules, judgement, language and the night and dusk shapes are text; movement, pathfinding, trade and the pact bookkeeping are code. The switching-off of behaviours in a pact is code that the Dusk shape describes, not a literal `sh:deactivated`.
- **Migration moves people, not goods**; stock is not carried over, and it only fires on hunger, not because better ground exists.
- **The loss near its limit is noisy** over a year: seed 18 fails some marks and passes others.
- **Legs mode 2** (no coordinates at all, landmarks only) is kept as an experiment: it fails seeds 3 and 5.
- **Not tested:** real touch hardware, a Mac trackpad, other JavaScript engines, the embed page's long-press. The page needs the CDN.
- **Size:** about 1 kB of the 242 kB budget is left.

## Where to take it

Rewrite a `Language` line in another language, change the 6 in the night shape, add a term to the loss, add a role. All are text edits. Next ideas: deliberate migration toward scored sites, pacts for carrying goods, a literal `sh:deactivated` on an explorer's worldview, and a short fingerprint of (seed, workbench, day, average loss) in the stats bar. Design notes: `SPEC-words-that-matter.md`.
