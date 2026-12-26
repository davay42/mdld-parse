# The Introduction

SHACL shapes are how RDF says *must*. This game teaches the vocabulary by playing it: each turn, one player joins the circle **and** adds one rule that every player must follow — label, comment, seeAlso, knows. Every rule ever declared judges every player, including the one who wrote it. The three sealed turns below wait inside fences; remove a fence and that patch joins the circle — the document is unordered, so only the rules matter, not the order they arrived in. The circle is complete when no Warnings remain.

Note the vocabulary doing real work: `@vocab` is already `rdfs:`, so `label`, `comment` and `seeAlso` need no prefix at all, `knows` is declared as an `rdf:Property`, and every class carries its `rdfs:label` — enforced by a shape, not by convention.

---

[g] <tag:gates,2026:>

## The Circle {=g:circle .g:Game label}

Every document is a small universe; this node names the game itself — an instance of `g:Game`, the first class the ontology declares.

## Game {=g:Game .Class label}

Before anyone can play, the ontology says what kinds of things exist. `Game` is the first class — and notice the heading does double duty: the `label` token stores "Game" as its `rdfs:label`, which the class-label rule below will require of every class.

## Player {=g:Player .Class label}

The class everyone will join. Declaring it is cheap; the shapes below are what make it mean something.

## knows {=g:knows .rdf:Property label}

The one custom predicate, declared up front as an `rdf:Property` — a proper ontology types its properties, not just uses them.

## ClassShape {=g:ClassShape .sh:NodeShape}
[g:csLabel] {+g:csLabel ?sh:property}
[Class] {+Class ?sh:targetClass}

## csLabel {=g:csLabel .sh:PropertyShape}
[Every class needs a label — a 'label' token on the declaration heading supplies it.] {sh:message}
`1` {sh:minCount ^^xsd:integer}
[label] {+label ?sh:path}
[sh:Violation] {+sh:Violation ?sh:severity}

The meta-rule, and the only Violation in the game: every `rdfs:Class` must carry a label. `Game` and `Player` already comply — their headings supplied it. An unnamed class isn't a style problem, it's a malformed ontology, so this one is red.

## PlayerShape {=g:PlayerShape .sh:NodeShape}
[g:labelRule] {+g:labelRule ?sh:property}
[Player] {+g:Player ?sh:targetClass}

One shape judges every player — `targetClass` does the routing, so `g:p1`, `g:p2`, `g:p3` all answer to it without being named.

## labelRule {=g:labelRule .sh:PropertyShape}
[Every player needs a label — 'label' on the declaration heading supplies it.] {sh:message}
`1` {sh:minCount ^^xsd:integer}
[label] {+label ?sh:path}
[sh:Warning] {+sh:Warning ?sh:severity}

The first player rule, severity Warning — contract debt, not crime. It is already satisfied: Player1's heading carries the label.

## Player1 {=g:p1 .g:Player label}

Ash opens the circle. `.g:Player` types her as a player; `label` stores "Player1" — and that single heading token is what the label rule counts. The circle opens clean: zero violations, because the first rule was written to be keepable.

**Turn 2 — Player2 joins, and brings a rule.** Remove the fence; the whole patch evaluates at once. Player2 appears with a label and a comment, `commentRule` is born, and `PlayerShape` adopts it. The moment it lands, the rule reaches backward: Player1 has no comment, and a Warning appears on `g:p1` — not on the player who wrote the rule, but on the one who hasn't answered it yet.

```md
[g] <tag:gates,2026:>

## Player2 {=g:p2 .g:Player label}
[Second voice] {comment}


## commentRule {=g:commentRule .sh:PropertyShape}
[Every player needs a comment — append _text_ {comment} while the subject is that player.] {sh:message}
`1` {sh:minCount ^^xsd:integer}
[comment] {+comment ?sh:path}
[sh:Warning] {+sh:Warning ?sh:severity}


## PlayerShape {=g:PlayerShape}
[g:commentRule] {+g:commentRule ?sh:property}
```

**Turn 3 — Player3 joins pointing at Player1, and adds the seeAlso rule.** Now the warnings compound: Player1 still owes a comment *and* a seeAlso, Player2 owes a seeAlso. Every rule ever declared keeps judging — the circle only grows stricter.

```md
[g] <tag:gates,2026:>

## Player3 {=g:p3 .g:Player label}
[Third voice] {comment}
[g:p1] {+g:p1 ?seeAlso}


## seeAlsoRule {=g:seeAlsoRule .sh:PropertyShape}
[Every player needs a seeAlso — point it at another player, like [Player1] {+g:p1 ?seeAlso}.] {sh:message}
`1` {sh:minCount ^^xsd:integer}
[seeAlso] {+seeAlso ?sh:path}
[sh:Warning] {+sh:Warning ?sh:severity}


## PlayerShape {=g:PlayerShape}
[g:seeAlsoRule] {+g:seeAlsoRule ?sh:property}
```

**Turn 4 — Player1 returns and settles every debt at once**: a comment, a seeAlso to Player3, `knows` Player2 — and the knows rule itself. What remains is the endgame: Player2 and Player3 must each know at least one other player before the circle rests.

```md
[g] <tag:gates,2026:>

## Player1 returns {=g:p1}
[A first voice returns] {comment}
[g:p3] {+g:p3 ?seeAlso}
[g:p2] {+g:p2 ?g:knows}


## knowsRule {=g:knowsRule .sh:PropertyShape}
[Every player must know at least one other — [Player2] {+g:p2 ?g:knows} shows the shape.] {sh:message}
`1` {sh:minCount ^^xsd:integer}
[g:knows] {+g:knows ?sh:path}
[sh:Warning] {+sh:Warning ?sh:severity}


## PlayerShape {=g:PlayerShape}
[g:knowsRule] {+g:knowsRule ?sh:property}
```

One honest limit: `minCount` cannot exclude self-reference — `p2 seeAlso p2` technically satisfies "needs a seeAlso". The circle runs on trust; SHACL validates shape, not intent.
