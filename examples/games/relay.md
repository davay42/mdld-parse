# The Universal Relay

SHACL violations are the game loop — and they arrive **one at a time**. Every state demands an actor, then an action, then a successor; each prompt unlocks only after the previous answer lands. The document opens on Turn 1, an empty state, firing exactly one violation.

Answer while the subject is still the open state:

`[Alice] {+ex:alice ?ex:hasActor}`
`[Moves Knight to F3] {ex:hasAction}`

Pass the turn — link first, heading second (the subject is still Turn 1):

`# Turn 2 {=ex:game#t2 .ex:State ?ex:hasNext label}`

Or end the game instead — the state is complete and every violation closes:

`[The End] {ex:hasEnd}`

Turn 1 is complete; Turn 2 fires its own actor prompt — the loop is self-perpetuating. The action field accepts anything: coordinates, prose, JSON, a URL.

[ex] <tag:example,2026:relay/>

# The Relay Shape {=ex:Relay .sh:NodeShape label}
`What is their move? Missing on {$focusNode}` {sh:message}
Every [state] {+ex:State ?sh:targetClass} is judged in sequence — an **actor** {+#actorRule ?sh:property}, an **action** {+#actionRule ?sh:property}, a typed **successor** {+#nextType ?sh:property} or an **ending** {+#endRule ?sh:property}, and a [gate] {+ex:gateAction ?sh:not} that fires only once the actor is answered.

`Who holds the token? Missing on {$focusNode}` {=#actorRule .sh:PropertyShape sh:message} expects exactly [1] {sh:minCount sh:maxCount ^^xsd:integer} [it] {+ex:hasActor ?sh:path}.

`Any move is legal — {$focusNode}` {=#actionRule .sh:PropertyShape sh:message} records [it] {+ex:hasAction ?sh:path} — coordinates, prose, JSON, a URL.

`The End. — {$focusNode}` {=#endRule .sh:PropertyShape sh:message} records [it] {+ex:hasEnd ?sh:path}.

`Successor must be a state — {$focusNode}` {=#nextType .sh:PropertyShape sh:message} types every [next] {+ex:hasNext ?sh:path} as a [state] {+ex:State ?sh:class}.

# The Action Gate {=ex:gateAction .sh:NodeShape}
Conforms only while the actor is answered and the action is not — **actor present** {+#gateA_actor ?sh:property}, **action absent** {+#gateA_action ?sh:property}.

`Actor answered` {=#gateA_actor .sh:PropertyShape} requires at least [1] {sh:minCount ^^xsd:integer} [of] {+ex:hasActor ?sh:path}.

`Action still missing` {=#gateA_action .sh:PropertyShape} allows at most [0] {sh:maxCount ^^xsd:integer} [of] {+ex:hasAction ?sh:path}.

# The Handoff Gate {=ex:gateNext .sh:NodeShape}
Conforms only while the action is answered and neither successor nor ending is — **action present** {+#gateN_action ?sh:property}, **successor absent** {+#gateN_next ?sh:property}, **ending absent** {+#gateN_end ?sh:property}.

`Action answered` {=#gateN_action .sh:PropertyShape} requires at least [1] {sh:minCount ^^xsd:integer} [of] {+ex:hasAction ?sh:path}.

`Successor still missing` {=#gateN_next .sh:PropertyShape} allows at most [0] {sh:maxCount ^^xsd:integer} [of] {+ex:hasNext ?sh:path}.

`Ending still missing` {=#gateN_end .sh:PropertyShape} allows at most [0] {sh:maxCount ^^xsd:integer} [of] {+ex:hasEnd ?sh:path}.

# The Relay Sequence {=ex:RelaySeq .sh:NodeShape label}
`Pass the turn — or end the game. Missing on {$focusNode}` {sh:message}
Every [state] {+ex:State ?sh:targetClass} is judged here too — [it] {+ex:gateNext ?sh:not}.

[game] {=ex:game}
The game opens on Turn 1, an empty state:
# Turn 1 {=ex:game#t1 .ex:State label}
