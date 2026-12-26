# Gates

A game of contracts. The account must satisfy every rule ever declared — including the ones it writes itself. Gates arrive one at a time as sealed contracts; **Warning** marks work owed, **Info** marks optional flavor, **Violation** marks out-of-bounds play. The game is won when no Warning or Violation remains.

[g] <tag:gates,2026:>

# The Game {=g:game .g:Game label}
# Player {=g:player .g:Player label}
The player's [account] is a ledger — every declared rule judges all of it, including rules the player writes. Sealed contracts below are dormant inside their fences; removing a fence activates the contract and its marker in place.

# Gate 1 — The Name {=g:gate1 .sh:NodeShape label}
Every [player] {+g:Player ?sh:targetClass} is judged by this first contract — a **name** {+#g1name ?sh:property} and the **next gate** {+#g1next ?sh:property}.

`The ledger is unnamed — append '[Ash] {=g:player g:name}' (any name).` {=#g1name .sh:PropertyShape sh:message}
[Warning] {+sh:Warning ?sh:severity}
expects exactly [1] {sh:minCount sh:maxCount ^^xsd:integer} [name] {+g:name ?sh:path}.

`Gate 1 is nearly sealed — Gate 2's contract is fenced below; remove its fence to activate the rule and its marker.` {=#g1next .sh:PropertyShape sh:message}
[Warning] {+sh:Warning ?sh:severity}
expects at least [1] {sh:minCount ^^xsd:integer} [open gate] {+g:open2 ?sh:path} as [boolean] {+xsd:boolean ?sh:datatype}.

# No Dragons {=g:taboo .sh:NodeShape label}
Every [player] {+g:Player ?sh:targetClass} holds [no dragons] {+#taboo ?sh:property} — out-of-bounds play is a Violation, fixed only by retraction.

`Out of bounds — {$focusNode} carries a dragon; retract it with '[Smaug] {=g:player -g:dragon}'.` {=#taboo .sh:PropertyShape sh:message}
[Violation] {+sh:Violation ?sh:severity}
allows at most [0] {sh:maxCount ^^xsd:integer} [dragons] {+g:dragon ?sh:path}.

# A Motto Would Be Nice {=g:motto .sh:NodeShape label}
[The game] {+g:game ?sh:targetNode} would happily accept a [motto] {+#motto ?sh:property} — optional flavor, never required.

`Flavor — the game could use a motto; append '[x] {=g:game g:motto}'.` {=#motto .sh:PropertyShape sh:message}
[Info] {+sh:Info ?sh:severity}
expects at least [1] {sh:minCount ^^xsd:integer} [motto] {+g:motto ?sh:path}.

[The player] {=g:player}

```md
# Gate 2 — The Tool {=g:gate2 .sh:NodeShape label}
[The player] {+g:Player ?sh:targetClass}
Every [player] {+g:Player ?sh:targetClass} now carries a **tool** {+#g2tool ?sh:property} and an **ending** {+#g2end ?sh:property}.

`Carry a tool — append '[Rope] {=g:player g:tool}' (any object).` {=#g2tool .sh:PropertyShape sh:message}
[Warning] {+sh:Warning ?sh:severity}
expects exactly [1] {sh:minCount sh:maxCount ^^xsd:integer} [tool] {+g:tool ?sh:path}.

`The contract is fulfilled — append '[done] {=g:player g:end}'.` {=#g2end .sh:PropertyShape sh:message}
[Warning] {+sh:Warning ?sh:severity}
expects exactly [1] {sh:minCount sh:maxCount ^^xsd:integer} [ending] {+g:end ?sh:path}.

[true] {=g:player g:open2 ^^xsd:boolean}
```
