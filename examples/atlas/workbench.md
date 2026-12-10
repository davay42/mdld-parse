[w] <tag:atlas.world,2026:>

# The Atlas Workbench {=w:workbench .w:Workbench label}

*An intention, written before any code: **a world that asks to be understood.** Explorers who know nothing, whose only senses are shapes.*

This document is the whole design. Four explorers walk a world they cannot see. Each carries a **worldview** — a set of SHACL shapes — and nothing else. The loop is the one this repository teaches, bent into a game:

1. **Perception is the evaluated record.** An explorer only commits a fact to memory if one of its shapes targets the subject *and* names the predicate. Scenery that no shape asks about never enters its mind.
2. **Violations are the work list.** A missing value (`sh:minCount`) is a task: *go where the answer lives*. A value the world contradicts is a *finding*, not a task — the shape, not the explorer, is wrong.
3. **Ontology first.** The first shapes cannot ask about places, because the explorer has no words for them. They ask for *definitions*: every class needs a label and a comment, and the atlas must define eight words. Only when those hold does the next stage unfold.
4. **Deepen by promotion.** Each stage is a dormant module below. When an explorer's own gate shape has enough complete records, the next module is appended to its worldview — append-only, never rewritten. Humans may edit any worldview at any moment; the gate does not care who wrote the shape.
5. **Collaboration is merging.** Explorers who meet exchange memories — but only facts that fit the *receiver's* lens. A Naturalist can hand a Prospector a map, never a vitality reading the Prospector has no shape for.

| Stage | Demands | Asks the world for | Unlocks |
|-------|---------|--------------------|---------|
| 0 — Vocabulary | every class has a label and a comment; atlas defines ≥ 8 words | *words*: terrain and feature kinds, learned by standing on an instance | the noticing of places |
| 1 — Places | every Feature is located and has richness 1–5; atlas holds ≥ 6 places | *instances*: where things are, how rich | role-specific depth |
| 2 — Depth | per role: vitality / grade / age, or wider extent (≥ 12 places) | *properties* that only a specialist has a word for | the shared view |
| 3 — Trails | every Feature knows ≥ 1 trail; atlas holds ≥ 20 places | *relations*: which places connect, revealing places never yet seen | the human's turn |

| 4 — Living | thirst and hunger within tolerance; never exposed at night | *a body*: needs that deplete the shared land | the daily rhythm |
| Chronicle | every event well-formed: day, agent, swing, mood | *a life*, told in md-ld | the biography tab |
| Commons | the Charter: each viewpoint's standard for a shared place | *joins* — facts no one explorer can hold at once | a settlement: the world changes, and asks for new words |

**Beside the ladder runs the Commons.** It is a mind of its own, reading the union of everyone's memory through the Charter below. A *Site* is a living place with an ore and a relic nearby; the Charter says what each role needs before it will settle there. A site that lacks a measurement sends a *request* to whoever owns the word for it; a site that fails a standard is *unfit*; a site that satisfies everyone is *viable*, and the explorers gather to found it. A founding is a **shared consequence**: a Settlement appears in the world, so the ontology grows (new words to define) and explorers who share its market exchange memories.

**The Goal.** The Charter's second half asks for a *network*: every settlement fed (no deficit) and joined by road. Settlements need water and food every day and a little ore and lore; they draw what lies near and the explorers carry the rest from wherever it is spare. Fed settlements grow, hungry ones shrink, and trails worn by carriers turn into roads. After a fixed number of days the whole run is judged by one **loss function** — unmet demand, isolation and collapses — and the seed is declared sustained or failed.

**After stage 3 the shapes are yours.** Write a new shape in any worldview — say, every tile needs an `elevation`, or every Ruin must be near a Spring — and watch the explorer turn toward the work. A shape the world cannot answer shows up as a *blocked* task: the signal to tighten or loosen the shape, never to bypass the gate.

## Shell Shapes

Two shapes keep this workbench honest before any module is unfolded. **Steps** {=w:StepShape .sh:NodeShape label} are instances of [Step] {+w:Step ?sh:targetClass} and each must declare a **rank** {+#sRank ?sh:property sh:name}, a **gate** {+#sGate ?sh:property sh:name} and a dormant **payload** {+#sPay ?sh:property sh:name} — a module without content is an empty promise.
[A step needs a rank — {$focusNode}] {=#sRank .sh:PropertyShape sh:message}
[1] {sh:minCount ^^xsd:integer}
[rank] {+w:rank ?sh:path}
[A step needs a gate shape — {$focusNode}] {=#sGate .sh:PropertyShape sh:message}
[1] {sh:minCount ^^xsd:integer}
[gate] {+w:gate ?sh:path}
[A step needs a payload — {$focusNode}] {=#sPay .sh:PropertyShape sh:message}
[1] {sh:minCount ^^xsd:integer}
[payload] {+w:payload ?sh:path}

## Explorers {=w:ExplorerShape .sh:NodeShape label}
Every [Agent] {+w:Agent ?sh:targetClass} must wear a **role** {+#aRole ?sh:property sh:name} and carry a **color** {+#aCol ?sh:property sh:name} to be told apart on the map.
[An explorer needs a role — {$focusNode}] {=#aRole .sh:PropertyShape sh:message}
[1] {sh:minCount ^^xsd:integer}
[role] {+w:role ?sh:path}
[An explorer needs a color — {$focusNode}] {=#aCol .sh:PropertyShape sh:message}
[1] {sh:minCount ^^xsd:integer}
[color] {+w:color ?sh:path}

---

## The Explorers

Four roles, one shared ladder. The roles diverge only at stage 2, where each learns a word the others lack — so no single explorer can finish the atlas alone.

## Cartographer {=w:cartographer .w:Role label}
Reads the world as an extent: *how much of it is there?* Pulled outward by wide demands, so it finds places the others later specialise on.

## Naturalist {=w:naturalist .w:Role label}
Reads the world as a living system: springs, groves, herds. Wants their *vitality*.

## Prospector {=w:prospector .w:Role label}
Reads the world as a seam of resources: ore and caves. Wants their *grade*.

## Archivist {=w:archivist .w:Role label}
Reads the world as a record of people: ruins, shrines, wrecks. Wants their *age*.

## Ada {=w:agent-ada .w:Agent label}
[cartographer] {+w:cartographer ?w:role}
[#f2b134] {w:color}

## Bo {=w:agent-bo .w:Agent label}
[naturalist] {+w:naturalist ?w:role}
[#5fd38d] {w:color}

## Cy {=w:agent-cy .w:Agent label}
[prospector] {+w:prospector ?w:role}
[#6aa9ff] {w:color}

## Di {=w:agent-di .w:Agent label}
[archivist] {+w:archivist ?w:role}
[#ff7a90] {w:color}

## Animals {=w:animals .w:Kingdom label}
Not minds: they carry no shapes and learn no words. Each species is a habit, declared here and read by the engine. The explorers see and name them like anything else on the island.

## Dog {=w:dog .w:Species label}
Friendly. Attaches to whoever it sees most and trots after them at a respectful distance. Sight builds a bond, absence lets it fade, and the dog follows the strongest bond. Follow someone long enough, still at a good distance, and they share a bite.
[follow] {w:habit}
[5] {w:sight ^^xsd:integer}
[2] {w:bondGain ^^xsd:integer}
[1] {w:bondFade ^^xsd:integer}
[6] {w:bondMin ^^xsd:integer}
[2] {w:keepBack ^^xsd:integer}
[30] {w:fedAfter ^^xsd:integer}

## Cat {=w:cat .w:Species label}
Wild. Keeps a base deep in the forest, far from any camp or settlement, and never comes in to eat. It stalks only what passes through its forest, follows it to the edge of its range, and if the traveller carries food it takes one share and slips away.
[wild] {w:habit}
[Forest] {+w:Forest ?w:home}
[7] {w:shy ^^xsd:integer}
[5] {w:sight ^^xsd:integer}
[8] {w:leash ^^xsd:integer}
[1] {w:toll ^^xsd:integer}
[40] {w:cooldown ^^xsd:integer}

## Animals must be told apart {=w:AnimalShape .sh:NodeShape label}
Every [Animal] {+w:Animal ?sh:targetClass} must belong to a **species** {+#anSp ?sh:property sh:name} and carry a **color** {+#anCol ?sh:property sh:name}.
[An animal needs a species — {$focusNode}] {=#anSp .sh:PropertyShape sh:message}
[1] {sh:minCount ^^xsd:integer}
[species] {+w:species ?sh:path}
[An animal needs a color — {$focusNode}] {=#anCol .sh:PropertyShape sh:message}
[1] {sh:minCount ^^xsd:integer}
[color] {+w:color ?sh:path}

## Rex {=w:animal-rex .w:Animal label}
[dog] {+w:dog ?w:species}
[#c98a4b] {w:color}
[🐕] {w:glyph}

## Pepper {=w:animal-pepper .w:Animal label}
[dog] {+w:dog ?w:species}
[#e8e2d0] {w:color}
[🐶] {w:glyph}

## Miso {=w:animal-miso .w:Animal label}
[cat] {+w:cat ?w:species}
[#f2a65a] {w:color}
[🐈] {w:glyph}

## Soot {=w:animal-soot .w:Animal label}
[cat] {+w:cat ?w:species}
[#8a8f9c] {w:color}
[🐈‍⬛] {w:glyph}

## Pip {=w:animal-pip .w:Animal label}
[cat] {+w:cat ?w:species}
[#f4efe6] {w:color}
[🐱] {w:glyph}

## Tuna {=w:animal-tuna .w:Animal label}
[cat] {+w:cat ?w:species}
[#6b5a4a] {w:color}
[😼] {w:glyph}

---

## The Ladder

Each module below is dormant: its words stay sealed in a literal until an explorer earns it. The gate names the shape whose complete records open the way forward.

## Stage 0 — Vocabulary {=w:stage0 .w:Step label}
[0] {w:rank ^^xsd:integer}
[ClassShape] {+w:ClassShape ?w:gate}
[10] {w:gateRecords ^^xsd:integer}

~~~~~~md {=w:stage0 w:payload}
# Stage 0 — Vocabulary

Nothing exists in this world until it has a name. Before it can notice a single place, an explorer must learn the *words* — and a word is not learned from a sign, but by standing on something that bears it.

## Classes {=w:ClassShape .sh:NodeShape label}
Every [Class] {+rdfs:Class ?sh:targetClass} must carry a **label** {+#clL ?sh:property sh:name} and a **comment** {+#clC ?sh:property sh:name} — a word without a definition is noise.
[A class needs a name — {$focusNode}] {=#clL .sh:PropertyShape sh:message}
[1] {sh:minCount ^^xsd:integer}
[label] {+rdfs:label ?sh:path}
[A class needs a definition — {$focusNode}] {=#clC .sh:PropertyShape sh:message}
[1] {sh:minCount ^^xsd:integer}
[comment] {+rdfs:comment ?sh:path}

## Vocabulary {=w:VocabularyShape .sh:NodeShape label}
[The atlas] {+w:atlas ?sh:targetNode} is an empty book until it **defines** {+#voD ?sh:property sh:name} its first words — at least eight.
[The atlas must define at least eight words — {$focusNode}] {=#voD .sh:PropertyShape sh:message}
[8] {sh:minCount ^^xsd:integer}
[defines] {+w:defines ?sh:path}
~~~~~~

## Stage 1 — Places {=w:stage1 .w:Step label}
[1] {w:rank ^^xsd:integer}
[PlaceShape] {+w:PlaceShape ?w:gate}
[6] {w:gateRecords ^^xsd:integer}

~~~~~~md {=w:stage1 w:payload}
# Stage 1 — Places

Now there are words, the world has things. A **Feature** is a place worth a trip — it must be *located*, and it must be weighed: **richness** from one to five. Features seen from afar are only half-known; the rest is a walk away.

## Places {=w:PlaceShape .sh:NodeShape label}
Every [Feature] {+w:Feature ?sh:targetClass} must be **located** {+#plA ?sh:property sh:name} on a tile and carry a **richness** {+#plR ?sh:property sh:name} from one to five.
[A place must be located — {$focusNode}] {=#plA .sh:PropertyShape sh:message}
[1] {sh:minCount ^^xsd:integer}
[at] {+w:at ?sh:path}
[Richness is unknown — {$focusNode}] {=#plR .sh:PropertyShape sh:message}
[1] {sh:minCount ^^xsd:integer}
[1] {sh:minInclusive ^^xsd:integer}
[5] {sh:maxInclusive ^^xsd:integer}
[xsd:integer] {+xsd:integer ?sh:datatype}
[richness] {+w:richness ?sh:path}

## Holdings {=w:HoldingsShape .sh:NodeShape label}
[The atlas] {+w:atlas ?sh:targetNode} is more than a dictionary once it **holds** {+#hoH ?sh:property sh:name} places — at least six.
[The atlas must hold at least six places — {$focusNode}] {=#hoH .sh:PropertyShape sh:message}
[6] {sh:minCount ^^xsd:integer}
[holds] {+w:holds ?sh:path}
~~~~~~

## Stage 2 — Cartographer depth {=w:stage2-cartographer .w:Step label}
[2] {w:rank ^^xsd:integer}
[cartographer] {+w:cartographer ?w:forRole}
[ExtentShape] {+w:ExtentShape ?w:gate}
[1] {w:gateRecords ^^xsd:integer}

~~~~~~md {=w:stage2-cartographer w:payload}
# Stage 2 — Extent

The Cartographer's word is *extent*: a place is only a place if there are many of them. Its depth is not a new property but a wider appetite — and with no anchor to walk to, the only way to satisfy it is to go and see.

## Extent {=w:ExtentShape .sh:NodeShape label}
[The atlas] {+w:atlas ?sh:targetNode} must **hold** {+#exH ?sh:property sh:name} at least twelve places before the Cartographer will call it a map.
[The atlas must hold at least twelve places — {$focusNode}] {=#exH .sh:PropertyShape sh:message}
[12] {sh:minCount ^^xsd:integer}
[holds] {+w:holds ?sh:path}
~~~~~~

## Stage 2 — Naturalist depth {=w:stage2-naturalist .w:Step label}
[2] {w:rank ^^xsd:integer}
[naturalist] {+w:naturalist ?w:forRole}
[VitalityShape] {+w:VitalityShape ?w:gate}
[4] {w:gateRecords ^^xsd:integer}

~~~~~~md {=w:stage2-naturalist w:payload}
# Stage 2 — Vitality

Living places differ in how alive they are. A **Natural** feature — spring, grove or herd — must report its **vitality**, and only a Naturalist has the word for it.

## Vitality {=w:VitalityShape .sh:NodeShape label}
Every [Natural] {+w:Natural ?sh:targetClass} must report a **vitality** {+#viV ?sh:property sh:name} from one to five.
[Vitality is unknown — {$focusNode}] {=#viV .sh:PropertyShape sh:message}
[1] {sh:minCount ^^xsd:integer}
[1] {sh:minInclusive ^^xsd:integer}
[5] {sh:maxInclusive ^^xsd:integer}
[xsd:integer] {+xsd:integer ?sh:datatype}
[vitality] {+w:vitality ?sh:path}
~~~~~~

## Stage 2 — Prospector depth {=w:stage2-prospector .w:Step label}
[2] {w:rank ^^xsd:integer}
[prospector] {+w:prospector ?w:forRole}
[GradeShape] {+w:GradeShape ?w:gate}
[3] {w:gateRecords ^^xsd:integer}

~~~~~~md {=w:stage2-prospector w:payload}
# Stage 2 — Grade

Seams are worth what they yield. A **Mineral** feature — ore or cave — must report its **grade**, and only a Prospector has the word for it.

## Grade {=w:GradeShape .sh:NodeShape label}
Every [Mineral] {+w:Mineral ?sh:targetClass} must report a **grade** {+#grG ?sh:property sh:name} from one to five.
[Grade is unknown — {$focusNode}] {=#grG .sh:PropertyShape sh:message}
[1] {sh:minCount ^^xsd:integer}
[1] {sh:minInclusive ^^xsd:integer}
[5] {sh:maxInclusive ^^xsd:integer}
[xsd:integer] {+xsd:integer ?sh:datatype}
[grade] {+w:grade ?sh:path}
~~~~~~

## Stage 2 — Archivist depth {=w:stage2-archivist .w:Step label}
[2] {w:rank ^^xsd:integer}
[archivist] {+w:archivist ?w:forRole}
[AgeShape] {+w:AgeShape ?w:gate}
[5] {w:gateRecords ^^xsd:integer}

~~~~~~md {=w:stage2-archivist w:payload}
# Stage 2 — Age

Traces of the past are only legible with a date. A **Relic** — ruin, shrine or wreck — must report its **age** in years, and no relic is younger than a century.

## Age {=w:AgeShape .sh:NodeShape label}
Every [Relic] {+w:Relic ?sh:targetClass} must report an **age** {+#agA ?sh:property sh:name} of at least a hundred years.
[Age is unknown — {$focusNode}] {=#agA .sh:PropertyShape sh:message}
[1] {sh:minCount ^^xsd:integer}
[100] {sh:minInclusive ^^xsd:integer}
[xsd:integer] {+xsd:integer ?sh:datatype}
[age] {+w:age ?sh:path}
~~~~~~

## Stage 3 — Trails {=w:stage3 .w:Step label}
[3] {w:rank ^^xsd:integer}
[TrailShape] {+w:TrailShape ?w:gate}
[12] {w:gateRecords ^^xsd:integer}

~~~~~~md {=w:stage3 w:payload}
# Stage 3 — Trails

A place alone is a point; a place with a trail is a *network*. Standing on a feature reveals where its trails lead — including places never yet seen. Following trails is how the last of the atlas gets filled in.

## Trails {=w:TrailShape .sh:NodeShape label}
Every [Feature] {+w:Feature ?sh:targetClass} must know at least one **trail** {+#trT ?sh:property sh:name} to another place.
[A place must know a trail — {$focusNode}] {=#trT .sh:PropertyShape sh:message}
[1] {sh:minCount ^^xsd:integer}
[linkedTo] {+w:linkedTo ?sh:path}

## Legs {=w:LegShape .sh:NodeShape label}
A trail used to say *where* a place is. A **leg** says how to get from one named place to another: [Every Leg] {+w:Leg ?sh:targetClass} starts **from** {+#lgF ?sh:property sh:name} a place, goes **to** {+#lgT ?sh:property sh:name} one, **bears** {+#lgB ?sh:property sh:name} toward a wind and **spans** {+#lgS ?sh:property sh:name} a band: beside, near, far or very far. Nothing here is a number of tiles; the explorers carry this, trade it, and doubt it.
[A leg starts somewhere — {$focusNode}] {=#lgF .sh:PropertyShape sh:message}
[from] {+w:from ?sh:path}
[A leg goes somewhere — {$focusNode}] {=#lgT .sh:PropertyShape sh:message}
[to] {+w:to ?sh:path}
[A leg bears toward a wind — {$focusNode}] {=#lgB .sh:PropertyShape sh:message}
[bearing] {+w:bearing ?sh:path}
[A leg spans a band — {$focusNode}] {=#lgS .sh:PropertyShape sh:message}
[band] {+w:band ?sh:path}

## Reach {=w:ReachShape .sh:NodeShape label}
[The atlas] {+w:atlas ?sh:targetNode} is a finished survey once it **holds** {+#reH ?sh:property sh:name} twenty places or more.
[The atlas must hold at least twenty places — {$focusNode}] {=#reH .sh:PropertyShape sh:message}
[20] {sh:minCount ^^xsd:integer}
[holds] {+w:holds ?sh:path}
~~~~~~

## Stage 4 — Living {=w:stage4 .w:Step label}
[4] {w:rank ^^xsd:integer}
[BodyShape] {+w:BodyShape ?w:gate}
[1] {w:gateRecords ^^xsd:integer}

~~~~~~md {=w:stage4 w:payload}
# Stage 4 — Living

A mapped world is not a finished one: days pass, bodies tire, and springs run dry. The worldview now gains a **body** — a node that carries thirst, hunger and exposure, which the shapes may judge like anything else. A body outside its tolerance is a *violation*, and the world answers each kind with the same verb every time: drink, eat, take shelter. Change a threshold and you change how needy the explorer is — and how hard it leans on the shared springs.

## Body {=w:BodyShape .sh:NodeShape label}
Every [Body] {+w:Body ?sh:targetClass} must keep its **thirst** {+#bdT ?sh:property sh:name} and its **hunger** {+#bdH ?sh:property sh:name} below six, and must not be **exposed** {+#bdE ?sh:property sh:name} to the night.
[Thirst is rising — {$focusNode}] {=#bdT .sh:PropertyShape sh:message}
[1] {sh:minCount ^^xsd:integer}
[5] {sh:maxInclusive ^^xsd:integer}
[xsd:integer] {+xsd:integer ?sh:datatype}
[thirst] {+w:thirst ?sh:path}
[Hunger is rising — {$focusNode}] {=#bdH .sh:PropertyShape sh:message}
[1] {sh:minCount ^^xsd:integer}
[5] {sh:maxInclusive ^^xsd:integer}
[xsd:integer] {+xsd:integer ?sh:datatype}
[hunger] {+w:hunger ?sh:path}
[Caught out in the dark — {$focusNode}] {=#bdE .sh:PropertyShape sh:message}
[1] {sh:minCount ^^xsd:integer}
[0] {sh:maxInclusive ^^xsd:integer}
[xsd:integer] {+xsd:integer ?sh:datatype}
[exposed] {+w:exposed ?sh:path}

## Names {=w:NameShape .sh:NodeShape label}
Everything on the map that has been agreed a name — a forest, a shrine, a road, a settlement — is an **instance** of what it is, and must carry a **label** {+#nmL ?sh:property sh:name}. A name is a fact about a thing, not a new kind of thing.
[Every [Named] {+w:Named ?sh:targetClass} thing needs a name — {$focusNode}] {=#nmL .sh:PropertyShape sh:message}
[label] {+label ?sh:path}

## Watching the ground {=w:WatchTerrain .sh:NodeShape label}
Ground and places change. A mind that wants to know the **moisture** {+#wtM ?sh:property sh:name} of a [Terrain] {+w:Terrain ?sh:targetClass} tile will have to see it again.
[Watching moisture — {$focusNode}] {=#wtM .sh:PropertyShape sh:message}
[moisture] {+w:moisture ?sh:path}

A tile that belongs to a named region or road is remembered as **part of it** {+#wtP ?sh:property sh:name}: the Atlas groups tiles into the places the explorers named.
[Part of — {$focusNode}] {=#wtP .sh:PropertyShape sh:message}
[partOf] {+w:partOf ?sh:path}

## Watching the places {=w:WatchFeature .sh:NodeShape label}
Springs and groves run low and settlements grow: to keep the **stock** {+#wfS ?sh:property sh:name} and the **population** {+#wfP ?sh:property sh:name} of a [Feature] {+w:Feature ?sh:targetClass} in mind is to keep going back.
[Watching stock — {$focusNode}] {=#wfS .sh:PropertyShape sh:message}
[stock] {+w:stock ?sh:path}
[Watching population — {$focusNode}] {=#wfP .sh:PropertyShape sh:message}
[population] {+w:population ?sh:path}
~~~~~~

## The Quests {=w:quests .w:Quests label}
Writing shapes from scratch is slow. A **quest** is a shape someone else already wrote: one click on the Orders tab appends it to an explorer's worldview, and the explorer turns toward whatever it now cannot answer. A quest is done when enough nodes conform to its gate shape; finishing it is written into the explorer's biography, and may open the quest it leads *to*. The ladder above is just the quests the workbench issues by itself.

## Survey the Heights {=w:q-heights .w:Quest label}
[Every tile has a height, and nobody has stood on most of them. Climb, look, write it down.] {w:brief}
[⛰️] {w:glyph}
[HeightsShape] {+w:HeightsShape ?w:gate}
[120] {w:gateRecords ^^xsd:integer}
[q-wells] {+w:q-wells ?w:then}

~~~~~~md {=w:q-heights w:payload}
## Heights {=w:HeightsShape .sh:NodeShape label}
Every [Terrain] {+w:Terrain ?sh:targetClass} needs its **elevation** {+#qhe ?sh:property sh:name} known.
[Heights: elevation unknown — {$focusNode}] {=#qhe .sh:PropertyShape sh:message}
[1] {sh:minCount ^^xsd:integer}
[elevation] {+w:elevation ?sh:path}
~~~~~~

## Sound the Wells {=w:q-wells .w:Quest label}
[Springs run low. Whoever knows how much each holds knows where the island can afford to live.] {w:brief}
[💧] {w:glyph}
[WellsShape] {+w:WellsShape ?w:gate}
[2] {w:gateRecords ^^xsd:integer}
[q-census] {+w:q-census ?w:then}

~~~~~~md {=w:q-wells w:payload}
## Wells {=w:WellsShape .sh:NodeShape label}
Every [Spring] {+w:Spring ?sh:targetClass} needs its **stock** {+#qwe ?sh:property sh:name} known.
[Wells: stock unknown — {$focusNode}] {=#qwe .sh:PropertyShape sh:message}
[1] {sh:minCount ^^xsd:integer}
[stock] {+w:stock ?sh:path}
~~~~~~

## Count Heads {=w:q-census .w:Quest label}
[A settlement that is not counted is only a rumour with a roof.] {w:brief}
[🏘️] {w:glyph}
[CensusShape] {+w:CensusShape ?w:gate}
[2] {w:gateRecords ^^xsd:integer}

~~~~~~md {=w:q-census w:payload}
## Census {=w:CensusShape .sh:NodeShape label}
Every [Settlement] {+w:Settlement ?sh:targetClass} needs its **population** {+#qce ?sh:property sh:name} known.
[Census: population unknown — {$focusNode}] {=#qce .sh:PropertyShape sh:message}
[1] {sh:minCount ^^xsd:integer}
[population] {+w:population ?sh:path}
~~~~~~

## Date the Ruins {=w:q-ruins .w:Quest label}
[Walls and wrecks that nobody has dated might be a thousand years old, or last winter.] {w:brief}
[🏛️] {w:glyph}
[RuinsShape] {+w:RuinsShape ?w:gate}
[3] {w:gateRecords ^^xsd:integer}
[q-pilgrim] {+w:q-pilgrim ?w:then}

~~~~~~md {=w:q-ruins w:payload}
## Ruins {=w:RuinsShape .sh:NodeShape label}
Every [Ruin] {+w:Ruin ?sh:targetClass} [Wreck] {+w:Wreck ?sh:targetClass} needs its **age** {+#qru ?sh:property sh:name} known.
[Ruins: age unknown — {$focusNode}] {=#qru .sh:PropertyShape sh:message}
[1] {sh:minCount ^^xsd:integer}
[age] {+w:age ?sh:path}
~~~~~~

## Walk the Pilgrim’s Road {=w:q-pilgrim .w:Quest label}
[Every shrine is said to stand on two roads. Find them, and find out who was walking.] {w:brief}
[⛩️] {w:glyph}
[PilgrimShape] {+w:PilgrimShape ?w:gate}
[2] {w:gateRecords ^^xsd:integer}

~~~~~~md {=w:q-pilgrim w:payload}
## Pilgrim {=w:PilgrimShape .sh:NodeShape label}
Every [Shrine] {+w:Shrine ?sh:targetClass} needs its **linkedTo** {+#qpi ?sh:property sh:name} known twice over.
[Pilgrim: linkedTo unknown — {$focusNode}] {=#qpi .sh:PropertyShape sh:message}
[2] {sh:minCount ^^xsd:integer}
[linkedTo] {+w:linkedTo ?sh:path}
~~~~~~

---

## The Night {=w:night .w:Night label}

~~~~~~md {=w:night w:payload}
# The Night — what a day's walking must become by morning

By night every explorer reads a second, smaller graph: not tiles but **patterns**, stretches of ground walked often enough to count as *solid*. The night shape asks that each solid pattern be given a name before morning. A violation here is a **meta-task**: the answer is not a place to walk to but a word to coin. Named patterns are what the explorers tell each other at dusk, and what a listener who has never been there sets out to see.

## Patterns {=w:PatternShape .sh:NodeShape label}
Every [Solid] {+w:Solid ?sh:targetClass} stretch of ground needs a **name** {+#paN ?sh:property sh:name} before the morning, and must have been seen lately: its **age** {+#paA ?sh:property sh:name} in days may not pass six.
[Name the ground that was walked today — {$focusNode}] {=#paN .sh:PropertyShape sh:message}
[1] {sh:minCount ^^xsd:integer}
[name] {+w:name ?sh:path}
[Walk back and see it again — {$focusNode}] {=#paA .sh:PropertyShape sh:message}
[1] {sh:minCount ^^xsd:integer}
[6] {sh:maxInclusive ^^xsd:integer}
[xsd:integer] {+xsd:integer ?sh:datatype}
[age] {+w:age ?sh:path}

## Dusk {=w:DuskShape .sh:NodeShape label}
At the circle, every [Duty] {+w:Duty ?sh:targetClass} that someone has not found time for needs a **taker** {+#duT ?sh:property sh:name} before the circle breaks. Taking it is a *pact*, and a pact is reciprocal: the taker travels and is excused the village; the giver keeps the village and does not roam. Each side has switched a behaviour off for the length of the promise, as if `sh:deactivated true` were set on it.
[Someone must take this on — {$focusNode}] {=#duT .sh:PropertyShape sh:message}
[1] {sh:minCount ^^xsd:integer}
[taker] {+w:taker ?sh:path}
~~~~~~

## The Charter {=w:charter .w:Charter label}
[6] {w:spacing ^^xsd:integer}
[3] {w:quorum ^^xsd:integer}
[4] {w:maxSettlements ^^xsd:integer}
[36] {w:horizonDays ^^xsd:integer}
[30] {w:maxLossPercent ^^xsd:integer}

~~~~~~md {=w:charter w:payload}
# The Charter — what four viewpoints need from one place

No explorer can judge a site alone: the water belongs to the Naturalist, the ore to the Prospector, the age of the ruins to the Archivist, the roads to the Cartographer. The Commons joins what each has measured, and the Charter says what each will accept. Raise a number and fewer places qualify; lower it and settlements come sooner.

## Sites {=w:SiteShape .sh:NodeShape label}
Every [Site] {+w:Site ?sh:targetClass} needs an **ore** {+#siO ?sh:property sh:name} and a **relic** {+#siR ?sh:property sh:name} within reach, and then each viewpoint speaks: **vitality** {+#siV ?sh:property sh:name}, **grade** {+#siG ?sh:property sh:name}, **age** {+#siA ?sh:property sh:name} and **trails** {+#siT ?sh:property sh:name}.
[No ore within reach — {$focusNode}] {=#siO .sh:PropertyShape sh:message}
[1] {sh:minCount ^^xsd:integer}
[ore] {+w:ore ?sh:path}
[No relic within reach — {$focusNode}] {=#siR .sh:PropertyShape sh:message}
[1] {sh:minCount ^^xsd:integer}
[relic] {+w:relic ?sh:path}
[Bo will not settle beside poor water — {$focusNode}] {=#siV .sh:PropertyShape sh:message}
[1] {sh:minCount ^^xsd:integer}
[3] {sh:minInclusive ^^xsd:integer}
[xsd:integer] {+xsd:integer ?sh:datatype}
[vitality] {+w:vitality ?sh:path}
[Cy will not settle without workable ore — {$focusNode}] {=#siG .sh:PropertyShape sh:message}
[1] {sh:minCount ^^xsd:integer}
[2] {sh:minInclusive ^^xsd:integer}
[xsd:integer] {+xsd:integer ?sh:datatype}
[grade] {+w:grade ?sh:path}
[Di will not settle without old foundations — {$focusNode}] {=#siA .sh:PropertyShape sh:message}
[1] {sh:minCount ^^xsd:integer}
[1000] {sh:minInclusive ^^xsd:integer}
[xsd:integer] {+xsd:integer ?sh:datatype}
[age] {+w:age ?sh:path}
[Ada wants a crossroads — {$focusNode}] {=#siT .sh:PropertyShape sh:message}
[1] {sh:minCount ^^xsd:integer}
[3] {sh:minInclusive ^^xsd:integer}
[xsd:integer] {+xsd:integer ?sh:datatype}
[trails] {+w:trails ?sh:path}

## Provisions {=w:ProvisionShape .sh:NodeShape label}
The second half of the Charter is the **goal**: a network of settlements that feeds itself from the land. Every [Settlement] {+w:Settlement ?sh:targetClass} must report no **deficit** {+#prD ?sh:property sh:name} — yesterday's unmet need — and must be joined to the network by at least one road: **links** {+#prL ?sh:property sh:name}. A deficit is the number of goods the settlement lacks today (water, food, ore, lore): each one sends an explorer to *carry* it from wherever it is spare. A missing road is only a verdict — nobody builds roads; they appear where people keep walking.
[A settlement went hungry — {$focusNode}] {=#prD .sh:PropertyShape sh:message}
[1] {sh:minCount ^^xsd:integer}
[0] {sh:maxInclusive ^^xsd:integer}
[xsd:integer] {+xsd:integer ?sh:datatype}
[deficit] {+w:deficit ?sh:path}
[A settlement is cut off — {$focusNode}] {=#prL .sh:PropertyShape sh:message}
[1] {sh:minCount ^^xsd:integer}
[1] {sh:minInclusive ^^xsd:integer}
[xsd:integer] {+xsd:integer ?sh:datatype}
[links] {+w:links ?sh:path}
~~~~~~

---

## The Rules {=w:rules .w:Rules label}
The numbers the world runs on are data, not code. Each is a literal on this node: change one and press *Apply* to restart. The loss function is its own contract, below. Naming is data too: how many layers of surroundings a place name uses, how long a road must be to deserve one, how big a stretch of terrain must be to become a region. The assembly is the hour each day when everyone walks to the same place to compare words.
[30] {w:foodPerPop ^^xsd:integer}
[80] {w:orePerPop ^^xsd:integer}
[8] {w:growthPct ^^xsd:integer}
[10] {w:shrinkPct ^^xsd:integer}
[6] {w:load ^^xsd:integer}
[4] {w:range ^^xsd:integer}
[8] {w:roadAt ^^xsd:integer}
[85] {w:fadePct ^^xsd:integer}
[3] {w:roadKeep ^^xsd:integer}
[3] {w:swing ^^xsd:integer}
[2] {w:settlementLayers ^^xsd:integer}
[4] {w:roadLayers ^^xsd:integer}
[4] {w:roadMin ^^xsd:integer}
[14] {w:regionMin ^^xsd:integer}
[14] {w:assemblyAt ^^xsd:integer}
[5] {w:assemblyFor ^^xsd:integer}
[2] {w:beds ^^xsd:integer}
[3] {w:roughHunger ^^xsd:integer}
[7] {w:feastEvery ^^xsd:integer}
[1] {w:legs ^^xsd:integer}
[1] {w:forget ^^xsd:integer}
[8] {w:forgetDays ^^xsd:integer}
[16] {w:keepNear ^^xsd:integer}
[1] {w:reflect ^^xsd:integer}
[6] {w:patternBlock ^^xsd:integer}
[12] {w:patternMin ^^xsd:integer}
[10] {w:patternCap ^^xsd:integer}
[1] {w:pacts ^^xsd:integer}
[14] {w:ruinDays ^^xsd:integer}
[75] {w:revivePct ^^xsd:integer}
[28] {w:reviveAfter ^^xsd:integer}
[8] {w:moveAfter ^^xsd:integer}
[12] {w:moveEvery ^^xsd:integer}
[20] {w:pactFar ^^xsd:integer}
[3] {w:pactChain ^^xsd:integer}
[5] {w:leadRank ^^xsd:integer}
[3] {w:bandAdjacent ^^xsd:integer}
[8] {w:bandNear ^^xsd:integer}
[16] {w:bandFar ^^xsd:integer}

## Elevation {=w:elevation .w:Bands label}
Elevation is a gradient until someone names its steps. Each literal is the highest elevation a band covers; the explorers must agree on each band's word like any other, and a new band is a new word.
[3] {w:Lowland ^^xsd:integer}
[6] {w:Upland ^^xsd:integer}
[9] {w:Highland ^^xsd:integer}

## Goods {=w:goods .w:Goods label}
Which kind of place gives which good. Add a line and a new kind of place joins the economy.
[water] {w:Spring}
[food] {w:Grove}
[food] {w:Herd}
[ore] {w:Ore}
[ore] {w:Cave}
[lore] {w:Ruin}
[lore] {w:Shrine}
[lore] {w:Wreck}

## Evolution {=w:evolution .w:Rules label}
The ground is not still, and these are its declared rates. Every dawn a share of tiles drift by one step of **moisture**; springs and groves refill with the **season** (period and swing below); settlements grow or shrink by the rates under *The Rules*. Memory fades with a **half-life** in days — slowly for ground, quickly for places — and ground not seen for **staleAfterDays** is worth a second look. A remembered number counts as right if it is within **tolerance** of the truth. The audit scores each class by coverage × fidelity × freshness.
[3] {w:driftPct ^^xsd:integer}
[20] {w:halfLifeTerrain ^^xsd:integer}
[6] {w:halfLifeFeature ^^xsd:integer}
[1] {w:tolerance ^^xsd:integer}
[6] {w:staleAfterDays ^^xsd:integer}
[10] {w:seasonDays ^^xsd:integer}
[50] {w:seasonPct ^^xsd:integer}

## Hours {=w:hours .w:Hours label}
A day is forty ticks. Each literal is the last tick of an hour; the explorers must agree on its word like any other — and then can arrange to meet by it.
[13] {w:Morning ^^xsd:integer}
[19] {w:Midday ^^xsd:integer}
[27] {w:Evening ^^xsd:integer}
[39] {w:Night ^^xsd:integer}

## Appointment {=w:appointment .w:Appointment label}
Everyone who knows the word comes to the biggest settlement at this hour — and the others do not know when.
[Midday] {w:assembly}

## The Loss {=w:loss .w:Loss label}
The day is scored against this contract, term by term. Each term reads one **measure** from the day's ledger (a percentage, or a count per day), is satisfied up to its **target**, and counts fully wrong once the measure strays one **scale** past it (`over`: above the target is bad; `under`: below it). The loss is the weighted sum, so the weights say what the community values. The first three terms are bodies and roads; the others are curiosity — whether the community keeps building *verifiable* shared knowledge: claims two witnesses have seen, a graph that stays connected, words for what it has seen, new claims every day, and a map that stays *actual* instead of fading.

## Unmet need {=w:term-unmet .w:Term label}
[1] {w:order ^^xsd:integer}
[unmet] {w:measure}
[15] {w:weight ^^xsd:integer}
[10] {w:target ^^xsd:integer}
[60] {w:scale ^^xsd:integer}
[over] {w:side}

## Isolation {=w:term-isolation .w:Term label}
[2] {w:order ^^xsd:integer}
[isolation] {w:measure}
[7] {w:weight ^^xsd:integer}
[0] {w:target ^^xsd:integer}
[100] {w:scale ^^xsd:integer}
[over] {w:side}

## Collapse {=w:term-collapse .w:Term label}
[3] {w:order ^^xsd:integer}
[collapse] {w:measure}
[7] {w:weight ^^xsd:integer}
[0] {w:target ^^xsd:integer}
[100] {w:scale ^^xsd:integer}
[over] {w:side}

## Discord {=w:term-discord .w:Term label}
Words, names and hours that not every explorer shares.
[4] {w:order ^^xsd:integer}
[discord] {w:measure}
[8] {w:weight ^^xsd:integer}
[5] {w:target ^^xsd:integer}
[50] {w:scale ^^xsd:integer}
[over] {w:side}

## Unverified claims {=w:term-unverified .w:Term label}
Claims — names, places, who lives where — that fewer than two explorers have vouched for.
[5] {w:order ^^xsd:integer}
[unverified] {w:measure}
[14] {w:weight ^^xsd:integer}
[30] {w:target ^^xsd:integer}
[70] {w:scale ^^xsd:integer}
[over] {w:side}

## Fragmented knowledge {=w:term-fragmented .w:Term label}
How much of the knowledge graph lies outside its largest connected piece.
[6] {w:order ^^xsd:integer}
[fragmented] {w:measure}
[8] {w:weight ^^xsd:integer}
[10] {w:target ^^xsd:integer}
[90] {w:scale ^^xsd:integer}
[over] {w:side}

## Unnamed wonder {=w:term-wonder .w:Term label}
Things that have been seen but that no two explorers have yet agreed a word for.
[7] {w:order ^^xsd:integer}
[wonder] {w:measure}
[8] {w:weight ^^xsd:integer}
[10] {w:target ^^xsd:integer}
[60] {w:scale ^^xsd:integer}
[over] {w:side}

## Sleeping rough {=w:term-rough .w:Term label}
Nights spent outside because no bed was within reach. Every home has only a few beds, so a community that grows without building stays cold.
[10] {w:order ^^xsd:integer}
[rough] {w:measure}
[6] {w:weight ^^xsd:integer}
[15] {w:target ^^xsd:integer}
[60] {w:scale ^^xsd:integer}
[over] {w:side}

## New claims each day {=w:term-growth .w:Term label}
Curiosity does not cap: the mean of new claims per day over the last four should not fall below the target. No ceiling — a community that stops learning is failing.
[8] {w:order ^^xsd:integer}
[growth] {w:measure}
[9] {w:weight ^^xsd:integer}
[3] {w:target ^^xsd:integer}
[3] {w:scale ^^xsd:integer}
[under] {w:side}

## A stale map {=w:term-stale .w:Term label}
One minus the actuality of the community's map (coverage × fidelity × freshness, over every class of terrain and place).
[9] {w:order ^^xsd:integer}
[stale] {w:measure}
[18] {w:weight ^^xsd:integer}
[40] {w:target ^^xsd:integer}
[50] {w:scale ^^xsd:integer}
[over] {w:side}

## Language {=w:language .w:Language label}
Names are an overlay. Every concept has a stable IRI (`w:Forest`); an explorer learns its *word* only when two explorers who have both seen the thing meet and agree. The label they agree on is read from here — rewrite a line (say `[Wald] {w:Forest}`) and every later agreement, place name and biography speaks that language. Places are named by their surroundings: the terrain around, then what feeds them, such as *Forest Sand Spring*, using only words all founders share.
[Sea] {w:Sea}
[Sand] {w:Sand}
[Plains] {w:Plains}
[Forest] {w:Forest}
[Hills] {w:Hills}
[Mountain] {w:Mountain}
[Dunes] {w:Dunes}
[Spring] {w:Spring}
[Grove] {w:Grove}
[Herd] {w:Herd}
[Ore] {w:Ore}
[Cave] {w:Cave}
[Ruin] {w:Ruin}
[Shrine] {w:Shrine}
[Wreck] {w:Wreck}
[Settlement] {w:Settlement}
[Lowland] {w:Lowland}
[Upland] {w:Upland}
[Highland] {w:Highland}
[North] {w:North}
[South] {w:South}
[East] {w:East}
[West] {w:West}
[Central] {w:Central}
[Near] {w:Near}

## Epithets {=w:epithets .w:Epithets label}
Names never carry numbers. When two places would share a name the ladder says more: where it lies from the camp (*North*), how high (*Upland*), what stands close (*Forest Shrine Near Spring*), and only then an epithet from here, taken in order. These are overlay words: pure language, known to all, free to rewrite or translate.
[Elder] {w:Elder}
[Younger] {w:Younger}
[Greater] {w:Greater}
[Lesser] {w:Lesser}
[Hither] {w:Hither}
[Further] {w:Further}
[Quiet] {w:Quiet}
[Bright] {w:Bright}
[Hidden] {w:Hidden}
[Lonely] {w:Lonely}

## Narration {=w:narration .w:Narration label}
How events are told. Each line is a template: `%name%` is filled from the event. A rewrite here rewrites every biography.
[%who% set out from the camp.] {w:began}
[%who% learned a new way of seeing: %what%.] {w:learned}
[%who% took up a quest: %what%.] {w:questTaken}
[%who% and %other% met for the first time, and made camp where they stood.] {w:camped}
[%other% has settled beside %who% and follows no one else.] {w:bonded}
[%who% shared a bite with %other%, who had trotted after for a long while.] {w:fed}
[%other%, a forest cat, slipped out of the trees and took a share of %who%'s food.] {w:snatched}
[%who% slept rough with no bed in reach, and woke stiff and hungry.] {w:rough}
[%who% shared the feast at %where%.] {w:feast}
[%who% named the ground walked that day: %what%.] {w:reflected}
[%who% walked back out to %what%, which nobody had seen for %days% days.] {w:sought}
[%who% saw the settlement at %where% fall to ruin; its name stays on the map.] {w:ruined}
[%who% helped raise %where% from its ruins.] {w:revived}
[%who% left %where% with the others, and went looking for better ground.] {w:migrated}
[%who% promised %other% to go and see %what% before dusk, and not to think about the village while away: %other% will mind it.] {w:pact}
[%who% handed %what% over to %other%, and stayed to mind the village instead of roaming.] {w:handed}
[%who% kept the promise to %other%: %what% seen, and the news carried back.] {w:kept}
[%who% heard from %other% how %what% stood, and struck it from the list.] {w:told}
[%who% did not get to %what% in time, and %other% was left waiting.] {w:broken}
[%who% finished a quest: %what%.] {w:questDone}
[%who% carried %n% %good% to the settlement at %where%.] {w:carried}
[%who% helped found the settlement at %where% beside %water%.] {w:founded}
[%who% and %other% compared maps for the first time.] {w:met}
[%who% met the others at %where% at %hour% and compared what each had seen.] {w:assembled}
[%who% and %other% pointed at the same things and agreed on %n% word(s): %words%.] {w:agreed}
[%who% learned %n% new word(s) from %other%: %words%.] {w:worded}
[%who% had only heard of %what%; %other% had seen for real and settled it, no journey needed.] {w:answered}
[The tide turned against them: the loss, which had been falling, began to rise (%from%%% to %to%%%).] {w:turnUp}
[The tide turned: the loss, which had been rising, began to fall (%from%%% to %to%%%).] {w:turnDown}
[%what%] {w:episode}
[The settlement at %where% collapsed while %who% looked on.] {w:collapsed}
[A road took shape under many feet and was named %what%.] {w:roadNamed}
[The explorers agreed where a stretch of land begins and ends, and called it %what%.] {w:regionNamed}
[Things got better: the loss fell from %from%%% to %to%%%.] {w:relief}
[Things got worse: the loss rose from %from%%% to %to%%%.] {w:setback}

## Episodes {=w:episodes .w:Episodes label}
Dormant blocks: each stays literal text until its day arrives, then it is parsed and *released* into the world — the quads it contains (`factor`, `good`, `days`) are the whole effect. Each block also **defines a new word** (an `rdfs:Class` with a label and a comment) that explorers learn only by standing at the daily assembly; every word they do not all share is *discord*, and discord is loss. Add a block and the weather — and the vocabulary — changes.

## Drought {=w:ep-drought .w:Episode label}
[8] {w:day ^^xsd:integer}
[16] {w:every ^^xsd:integer}
~~~~~~md {=w:ep-drought w:payload}
# Drought {=w:drought .rdfs:Class label}
[A dry spell: the springs sink for a few days.] {comment}
[0.2] {w:factor ^^xsd:decimal}
[water] {w:good}
[4] {w:days ^^xsd:integer}
~~~~~~

## Bloom {=w:ep-bloom .w:Episode label}
[5] {w:day ^^xsd:integer}
[11] {w:every ^^xsd:integer}
~~~~~~md {=w:ep-bloom w:payload}
# Bloom {=w:bloom .rdfs:Class label}
[A bloom: fruit and herds come in plenty.] {comment}
[2.5] {w:factor ^^xsd:decimal}
[food] {w:good}
[3] {w:days ^^xsd:integer}
~~~~~~

## Landslide {=w:ep-slide .w:Episode label}
[17] {w:day ^^xsd:integer}
[20] {w:every ^^xsd:integer}
~~~~~~md {=w:ep-slide w:payload}
# Landslide {=w:slide .rdfs:Class label}
[A landslide buries the diggings: ore comes slowly.] {comment}
[0.1] {w:factor ^^xsd:decimal}
[ore] {w:good}
[5] {w:days ^^xsd:integer}
~~~~~~

## The Chronicle {=w:chronicle .w:Chronicle label}
Every explorer's life is told as md-ld: events chained with `prov:wasInformedBy`, each carrying the swing it caused in the shared loss. This shape judges the telling — and the records it extracts are the timeline you read.

~~~~~~md {=w:chronicle w:payload}
[prov] <http://www.w3.org/ns/prov#>

## Events {=w:EventShape .sh:NodeShape label}
Every [Event] {+w:Event ?sh:targetClass} must say on which **day** {+#evD ?sh:property sh:name} it happened, who it happened to (**agent** {+#evA ?sh:property sh:name}), what it did to the loss (**swing** {+#evS ?sh:property sh:name}), and how it felt (**mood** {+#evM ?sh:property sh:name}).
[An event needs a day — {$focusNode}] {=#evD .sh:PropertyShape sh:message}
[1] {sh:minCount ^^xsd:integer}
[xsd:integer] {+xsd:integer ?sh:datatype}
[day] {+w:day ?sh:path}
[An event needs someone it happened to — {$focusNode}] {=#evA .sh:PropertyShape sh:message}
[1] {sh:minCount ^^xsd:integer}
[agent] {+prov:wasAssociatedWith ?sh:path}
[An event needs a swing — {$focusNode}] {=#evS .sh:PropertyShape sh:message}
[1] {sh:minCount ^^xsd:integer}
[xsd:integer] {+xsd:integer ?sh:datatype}
[swing] {+w:swing ?sh:path}
[An event needs a mood — {$focusNode}] {=#evM .sh:PropertyShape sh:message}
[1] {sh:minCount ^^xsd:integer}
[mood] {+w:mood ?sh:path}
~~~~~~

---

## What the shapes do not yet say

Ideas left dormant on purpose — each would pull the explorers somewhere new. Paste one into any worldview and watch the tasks change:

- *Every Terrain tile has an `elevation`.* The explorer starts noticing tiles at all, and sweeps the map to survey them.
- *Every Ruin must `linkedTo` a Spring.* A relation the world mostly does not offer — a good way to see a **blocked** task.
- *Every `rdf:Property` has a `domain` and a `range`.* Ontology first, one level deeper: the vocabulary must describe its own predicates.
