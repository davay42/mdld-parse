# Atlas: shapes are worldviews

A single-file 2D game in which four deterministic explorers map an uninhabited island, invent a shared language, found settlements, and are judged by a loss function. All of it runs on `mdld-parse`.

Open `index.html` in a browser, press **Run**, and watch. There is nothing to install. The page loads the parser through an importmap:

```html
<script type="importmap">{ "imports": { "mdld-parse": "https://cdn.jsdelivr.net/npm/mdld-parse@1.2.7/dist/mdld-parse.js" } }</script>
```

## The idea

Most of the world's rules live in **MD-LD text** (`workbench.md`, embedded in the page). A thin JavaScript layer parses that text, moves bodies around, and draws pixels. The aim is to see how much logic can be moved out of code and into text that a person can read and edit while the simulation runs.

Three ideas carry the demo.

**1. A shape is a worldview.** Each explorer holds a set of SHACL shapes written in MD-LD. Those shapes do two jobs:

- *Perception.* A fact enters an explorer's memory only if one of its shapes targets the subject and names the predicate. An explorer whose shapes never mention `moisture` never remembers moisture, even when standing in a swamp.
- *Tasks.* After each change to its memory, the explorer runs `evaluate()` over that memory. The violations it gets back are its to-do list: "this class has no label", "this place has no `stock`". The explorer walks toward whatever it can't yet answer.

Explorers climb a ladder of five stages. Each stage appends shapes to the worldview, and the explorer is promoted when its previous stage's shape conforms. The ladder starts with "define what a tile is" and ends with "keep watching things that change". Editing a worldview in the Worldview tab changes what the explorer sees and does on the next step.

**2. Words are contracts.** The explorers start with no shared vocabulary. A concept such as `w:Forest` has a stable IRI, but an explorer learns its *word* only when two explorers who have both seen the thing meet and agree. Names for places, roads and regions are minted the same way, as **instances** of what they name (a Shrine, a Road), each with a label. The labels come from the `Language` node, so rewriting a line there relabels the whole world. Names carry no numbers. When two places would collide, the name ladder says more (bearing from camp, elevation, what stands nearby) and then draws an epithet from the `Epithets` node.

Time is also vocabulary. The hours (*Morning*, *Midday*, ...) are words that must be agreed, and the daily assembly is scheduled by one of them.

**3. Judgement is a readable contract.** The success test is not hard-coded. `## The Loss` in `workbench.md` is a list of terms with a `measure`, `weight`, `target`, `scale` and `side`. The loss is the weighted sum, and the verdict at day 24 compares it with the charter's limit. The terms mix survival (unmet needs, isolation, collapse) with curiosity and knowledge (unverified claims, fragmented knowledge, unnamed wonder, new claims per day) and a stale-map term. Change a weight and a different island succeeds or fails.

**4. The world is text too.** `genesis(seed)` writes an island as md-ld: a legend, three grids (ground letters, height digits, wetness digits) and one node per place. `worldFrom(text)` reads it back, and a run from the text is identical to a run from the seed. The World tab shows the text; edit it, save it in the browser, or snapshot the island as it is today, then start a run from it. Trails between places are not stored: they are drawn from nearest neighbours, so edits stay consistent.

**5. Quests are shapes someone already wrote.** Authoring a worldview from scratch is slow, so the workbench holds **quests**: a brief, a payload shape and a gate. On the Orders tab one click appends the payload to an explorer's worldview and the explorer turns toward whatever it can't yet answer. When enough nodes conform to the gate, the quest is finished, the shape is struck from the worldview, the event enters the biography, and the quest it leads *to* opens. Five ship: Survey the Heights → Sound the Wells → Count Heads, and Date the Ruins → Walk the Pilgrim's Road. Add a node of type `w:Quest` to add one.

**6. Small lives.** Every home has one bed. At dusk each explorer claims the nearest free one; without one it sleeps rough (🏕️), wakes stiff, hungry and thirsty, and the loss term *Sleeping rough* notices, so a community that doesn't grow stays cold. Each explorer also wants to say hello to everyone daily (the news travels with the meeting), and every seventh evening a feast is shared at the biggest settlement from its own store. Roads are named on the map, and the Atlas tab lists every named zone with the tiles filed under it as `tile partOf zone`; click one to light it up.

**The camp is not given.** The world text has a *heart* (a land tile near the middle, used only to keep the island in one piece), but no camp. The first two explorers to meet make camp where they stand, and nothing is a home, a bed or a meeting place until somebody decides it is. Bearings in names are measured from the camp once it exists.

**7. Animals are habits.** Two dogs and four cats are `w:Animal` nodes whose species declare their behaviour as literals. Dogs bond with whoever they see most (sight builds a bond, absence fades it), trot after the strongest at a respectful distance, and earn a bite after following long enough. Cats are wild: each keeps a base deep in the forest, never enters a settlement, stalks only travellers passing through its trees, and takes one share of any food they carry. Edit the numbers in `Dog` and `Cat` and the island changes.

## What's in the page

| Area | Where it lives |
|---|---|
| Explorer shapes, the stage ladder, roles | `workbench.md` (Stages, Roles) |
| Settlement charter and site/provision shapes | `workbench.md` (Charter) |
| Rates and thresholds | `Rules`, `Evolution`, `Elevation`, `Goods`, `Hours`, `Appointment` nodes |
| Loss function | `The Loss` and its Term nodes |
| Names, epithets, narration templates | `Language`, `Epithets`, `Narration` nodes |
| Quests | `The Quests` and their `w:Quest` nodes |
| The island | generated as md-ld text; edited in the World tab |
| Timed events (drought, bloom, landslide) | Dormant `~~~~~~md` blocks released on schedule |
| Biographies | `The Chronicle`: each life is a chain of `prov:`-linked events, readable as md-ld |
| World, agents, pathfinding, trade, naming | `src/engine.js` |
| Canvas, panels, tabs | `src/ui.js` |

Each explorer has a Mind tab with its memory, worldview and open tasks. The Commons tab shows loss terms, settlements and who sleeps where. The Atlas tab shows the union of everyone's memories as md-ld.

## Things worth looking at

- **Dormant blocks.** Episodes are literal MD-LD in fenced blocks. They are inert text until their day arrives, when the engine parses them and applies their quads (a good, a factor, a duration).
- **Claims with witnesses.** The engine keeps a ledger of claims (names, types, subclass edges, locations, links, populations) and who has witnessed each one. Claims with two or more witnesses count as verified and are exported as elevated `rdf:Statement` md-ld. Open Commons, then "golden graph".
- **Grouping.** Named regions and roads group their tiles through `w:partOf` facts, so the Atlas graph holds regions as entities with their tiles attached.
- **Ground-truth audit.** At each dawn the engine compares the world's real facts with the freshest remembered fact per subject and predicate. Per class it computes coverage × fidelity × freshness. Moisture drifts and stocks deplete at rates declared in `Evolution`, so memories go stale and explorers must re-survey. The audit feeds the loss.
- **Seeds.** Each seed gives a different island. The scoreboard at the top records verdicts, and **auto-next** runs seeds back to back.

## Running and building

Both shipped files are generated and nothing is minified: what you read in `src/` is what ships. Sources are `workbench.md`, `src/engine.js`, `src/ui.js` and `build.mjs`.

```sh
node build.mjs          # writes atlas.html (the full game, workbench.md embedded), index.js (headless) and embed.html
                        # warns if the page passes the 200 kB budget (currently about 217 kB of a 242 kB soft limit (the size of mdld-parse itself, so engine and game are about half each); mdld-parse 1.3.0)
```

`index.js` is the same engine as one module (`npm i mdld-parse` first). It reads `workbench.md` from beside itself with `fs`, and only when run as a script, so a browser can import it too:

```sh
node index.js 3 24            # seed 3, run to day 24, print the verdict
node index.js 3 24 --world    # ...and the island as md-ld
node index.js 3 24 --golden   # ...and the verified claims as md-ld
node index.js --workbench     # print workbench.md
```

It also imports as a module (`createSim`, `step`, `worldText`, `order`, ...). This is how the verdicts were tested across seeds.

## embed.html

The island and its explorers, filling the window, with nothing else: no panels, just a faint caption, a few lines of what happened, and a small ☰ menu. It imports `index.js` and fetches `workbench.md`, so put the three files side by side and serve them (modules and `fetch` need http, not `file://`). The menu loads and saves `workbench.md` and the world text, sets the speed (steps per second), picks a seed or a random island, and by default moves on to a new random island once a run has finished. URL options: `?seed=3 &speed=8 &names=0 &auto=0 &menu=0`.

## Honest limits

- **The explorers do not learn.** They follow fixed rules over whatever their shapes surface. The interesting part is what the shapes make visible and what the contracts require, not intelligence.
- **The md-ld / JS split is not 50/50.** The rules and judgement are in text, but movement, pathfinding, trade and naming are still code. I have not measured the ratio precisely.
- **The world text is a snapshot, not the whole state.** Settlements founded during a run, stocks and roads are left out; a run restarts from the island as drawn.
- **Some seeds fail.** Seeds 5 and 11 missed the day-24 verdict at an earlier 30% limit. That is the loss contract working, not a bug, but it means a given seed is not guaranteed to succeed.
- **Sea tiles drag the audit down** (roughly 4 points) because they are rarely revisited.
- **Performance.** Each mind's evaluation re-indexes its whole memory, and that dominates the cost. Evaluations are staggered every few ticks and the UI caches the static map layer, with a per-frame step budget. Late in a run it can still fall short of 60 fps.
- **Parser versions.** The page loads `mdld-parse` 1.2.7 from jsDelivr. Most local testing used 1.2.6, and 1.2.7 was checked headlessly only briefly.
- **Network.** The page needs the CDN. A host that blocks it will show a startup error instead of the game.

## Where to take it

Rewrite a `Language` line in another language. Add a stage to the ladder. Add a Term to the loss, say a penalty for settlements with no road. Add an episode as a new dormant block. All of these are text edits with no JavaScript changes, and that is the point of the demo.


## Island size and camera

The default island is 62×42 tiles (about twice the earlier 44×30). `src/camera.js` is one camera shared by `atlas.html`
and `embed.html` (the embed page loads it as `./camera.js`).

- **Zoom** is eased: wheel, trackpad pinch (ctrl+wheel) and the ＋/－ buttons set a target zoom, and deltas are clamped, so
  one flick cannot lurch. In free mode zoom keeps the point under the pointer still; in follow mode it zooms on the explorer.
- **Follow** tracks the *selected* explorer (the embed page follows the group until you tap one), with a dead zone and
  exponential easing; explorers glide between tiles instead of jumping.
- **Pointers** (mouse, pen, touch share one model): drag pans · tap an explorer selects and follows it · tap a tile pins
  its info · double-tap zooms to an explorer or toggles whole-island · long-press or right-click *pokes* a tile
  (`on.poke`, the hook for future orders). Two-finger pinch zooms and pans. Keys: + − zoom, 0 fit, f follow, 1-4 explorers.
- On narrow screens the follow zoom is raised so a tile is at least ~26 screen px.

The top bar has fixed-width cells with tabular digits (day, clock, tick, settlements, mapped, places, words, loss on one
row; the less important figures on a second), so a ticking number cannot shake the layout.

To keep a larger map affordable the engine uses a typed-array heap Dijkstra, replaces volatile facts in place, skips
shape paths that are only admitted and never constrained, and staggers each explorer's SHACL evaluation. Larger islands
need more time to settle, so the charter allows up to 6 settlements and a 36-day horizon. Measured with mdld-parse
1.3.0: about 8–12 ms per step.

## Hearsay, questions and "Ask why?"

Memory keeps *provenance*. A fact an explorer saw itself is first-hand (confidence 1; it carries only its sighting time).
A fact it was told is **hearsay**: confidence 0.8 of the teller's, thinning with each retelling, plus the chain of tellers
(`a.src`, sparse: absence means first-hand). Hearsay is full knowledge — explorers plan with it — just at lower confidence.
When a witness later meets someone holding the same fact as hearsay, that witness *answers*: it is lifted to 0.95 and
marked confirmed, with no visit to the place (the exchange answers first what the listener still has open tasks about,
and the story tells it: "Bo had only heard of …; Cy had seen for real and settled it"). A fresh sighting makes it first-hand again.

**Ask why?** Long-press (or right-click) any tile: a card lists, per explorer, what it holds about the tile and its feature —
value, first-hand or hearsay with confidence and tellers, when it was seen — and its open tasks there. It is read-only
(`why(sim, x, y)`; headless: `node index.js 3 24 --why 16,16`), so asking never changes a run: same seed, same history.

## Legs: knowing places by their relations, not their coordinates

A **leg** is a small graph node, written as ordinary MD-LD facts whose parts are IRIs, not strings:
`leg-37-14-40-15  a w:Leg ; w:from w:f-37-14 ; w:to w:f-40-15 ; w:bearing w:W ; w:band w:Adjacent`.
Eight winds (`w:N … w:NW`) and four bands (`w:Adjacent`, `w:Near`, `w:Far`, `w:Distant`; thresholds in the workbench Rules
`bandAdjacent/bandNear/bandFar`) say *which way* and *how far* — "a little north-east of the Spring". A trail now reveals a
leg; a teller can give a leg from the landmark the listener already knows; legs are admitted by a `LegShape` in the Trails stage,
so they obey the lens, carry hearsay confidence and chains of tellers, and show up in **Ask why?** (🧭 lines).

`Rules.legs` (workbench.md): **0** off · **1** alongside (default: legs are held, traded and shown; coordinates stay) ·
**2** landmark-only (coordinates are withheld; an explorer follows the best leg toward a place it has never placed, searches in a
ring round the estimate, and the council places heard-of sites by their legs and sends survey requests).

Measured, same seeds, 36 days (loss vs the 30% limit):

| `legs` | seed 3 | seed 5 | seed 11 | ms/step |
|---|---|---|---|---|
| 0 | 27 ✓ | 23 ✓ | 22 ✓ | 8–13 |
| 1 | 30 ✓ | 25 ✓ | 20 ✓ | 9–13 |
| 2 | 39 ✗ | 59 ✗ | 20 ✓ | 9–11 |

Mode 2 works mechanically (explorers placed about 45 features by coordinates instead of 77 and found the rest by landmark and
bearing) but hurts the commons: the council could not propose sites it had not been to, and exploration plateaued at about 60% of the
map. What would close the gap is a council that reasons over legs end-to-end and an explorer that records legs it walks itself
(dead reckoning between landmarks) — the next step, not done.

Design notes, from the literature: Lynch, *The Image of the City* (1960): people hold cities as landmarks, paths, nodes, edges and
districts — the units here. Levinson, *Space in Language and Cognition* (2003): languages differ in frames of reference (absolute /
relative / intrinsic); our winds are an absolute frame anchored on a named landmark. Talmy, *Toward a Cognitive Semantics* (2000): a
figure located against a ground, with distance schematised into a few categories — a leg and its bands. Schank & Abelson, *Scripts,
Plans, Goals and Understanding* (1977): knowledge as routine sequences of steps — a route is a script of legs.
