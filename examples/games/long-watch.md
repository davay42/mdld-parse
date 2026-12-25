# The Long Watch

A lighthouse vigil played entirely in violations. Every watch demands three fields — keeper, a die roll (xsd:integer, 1–6), and a log line (at least 3 characters) — plus a choice enforced by `sh:or`: link `hasNext` to the next watch, or end the vigil with `hasDawn`.

This document starts with `ex:w1` empty, firing four violations. Answer them by appending — the explicit subject prefix keeps each line robust:

`[Denis] {=ex:w1 ex:hasKeeper}`
`[4] {=ex:w1 ex:hasRoll ^^xsd:integer}`
`[Saw a comet over the reef] {=ex:w1 ex:hasEntry}`

Then either continue the watch — link first, heading second:

`[Next Watch] {=ex:w1 +ex:w2 ?ex:hasNext}`
`# Next {=ex:w2 .ex:Watch label}`

…or let dawn break and finish:

`[Dawn breaks, relief boat sighted] {=ex:w1 ex:hasDawn}`

`ex:w2` inherits the same four prompts — the cascade never stops until you choose `hasDawn`.

---

[ex] <tag:example,2026:watch/>


## WatchShape {=ex:WatchShape .sh:NodeShape}
[The watch must continue or end — {$focusNode} still owes a successor or dawn] {sh:message}
[ex:orL1] {+ex:orL1 ?sh:or}
[ex:entryRule] {+ex:entryRule ?sh:property}
[ex:keeperRule] {+ex:keeperRule ?sh:property}
[ex:rollRule] {+ex:rollRule ?sh:property}
[ex:Watch] {+ex:Watch ?sh:targetClass}


## endRule {=ex:endRule .sh:PropertyShape}
`1` {sh:maxCount ^^xsd:integer}
`1` {sh:minCount ^^xsd:integer}
[Dawn] {sh:name}
[ex:hasDawn] {+ex:hasDawn ?sh:path}


## entryRule {=ex:entryRule .sh:PropertyShape}
`1` {sh:maxCount ^^xsd:integer}
[Log what happened on the watch — at least 3 characters, on {$focusNode}] {sh:message}
`1` {sh:minCount ^^xsd:integer}
`3` {sh:minLength ^^xsd:integer}
[Log] {sh:name}
[ex:hasEntry] {+ex:hasEntry ?sh:path}


## goRule {=ex:goRule .sh:PropertyShape}
`1` {sh:maxCount ^^xsd:integer}
`1` {sh:minCount ^^xsd:integer}
[Continue] {sh:name}
[ex:Watch] {+ex:Watch ?sh:class}
[ex:hasNext] {+ex:hasNext ?sh:path}


## keeperRule {=ex:keeperRule .sh:PropertyShape}
`1` {sh:maxCount ^^xsd:integer}
[Who keeps the light? Missing on {$focusNode}] {sh:message}
`1` {sh:minCount ^^xsd:integer}
[Keeper] {sh:name}
[ex:hasKeeper] {+ex:hasKeeper ?sh:path}


## orL1 {=ex:orL1 .rdf:List}
[ex:goRule] {+ex:goRule ?rdf:first}
[ex:orL2] {+ex:orL2 ?rdf:rest}


## orL2 {=ex:orL2}
[ex:endRule] {+ex:endRule ?rdf:first}
[rdf:nil] {+rdf:nil ?rdf:rest}


## rollRule {=ex:rollRule .sh:PropertyShape}
`1` {sh:maxCount ^^xsd:integer}
`6` {sh:maxInclusive ^^xsd:integer}
[Roll the die — an xsd:integer between 1 and 6 on {$focusNode}] {sh:message}
`1` {sh:minCount ^^xsd:integer}
`1` {sh:minInclusive ^^xsd:integer}
[Roll] {sh:name}
[xsd:integer] {+xsd:integer ?sh:datatype}
[ex:hasRoll] {+ex:hasRoll ?sh:path}


## First Watch {=ex:w1 .ex:Watch label}
