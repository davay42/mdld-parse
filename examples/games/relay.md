# The Universal Relay

SHACL violations are the game loop — and they arrive **one at a time**, each carrying its own instructions. Every state demands an actor, then an action, then a successor or an ending; each prompt unlocks only after the previous answer lands. The document opens on Turn 1, an empty state, firing exactly one violation.

[ex] <tag:example,2026:relay/>

# The Relay Shape {=ex:Relay .sh:NodeShape label}
`What is their move? Missing on {$focusNode} — append '[their move] {ex:hasAction}' while the subject is still the open state; the action accepts anything: coordinates, prose, JSON, a URL.` {sh:message}

The Relay judges every [state]{+ex:State ?sh:targetClass} in sequence — first an **actor**{+#actorRule ?sh:property}, the token holder, then an **action**{+#actionRule ?sh:property}, anything at all, then a typed **successor**{+#nextType ?sh:property} or an **ending**{+#endRule ?sh:property} — and a [gate]{+ex:gateAction ?sh:not} keeps the action question locked until the actor is answered.

`Who holds the token? Missing on {$focusNode} — append '[Alice] {+ex:alice ?ex:hasActor}' (any name) while the subject is still the open state.` {=#actorRule .sh:PropertyShape sh:message} demands exactly [1] {sh:minCount sh:maxCount ^^xsd:integer} named [actor]{+ex:hasActor ?sh:path}.

`Any move is legal — {$focusNode}` {=#actionRule .sh:PropertyShape sh:message} records whatever [move]{+ex:hasAction ?sh:path} the player makes — coordinates, prose, JSON, a URL.

`The End. — {$focusNode}` {=#endRule .sh:PropertyShape sh:message} records whatever [ending]{+ex:hasEnd ?sh:path} the player writes.

`Successor must be a state — {$focusNode}; point hasNext at a node typed .ex:State.` {=#nextType .sh:PropertyShape sh:message} requires every [successor]{+ex:hasNext ?sh:path} to be typed as a [state]{+ex:State ?sh:class}.

# The Action Gate {=ex:gateAction .sh:NodeShape}
The Action Gate conforms only while the actor is answered and the action is not — it is the lock on the second question, built from an **actor present**{+#gateA_actor ?sh:property} check and an **action absent**{+#gateA_action ?sh:property} check.

`Actor answered` {=#gateA_actor .sh:PropertyShape} requires at least [1] {sh:minCount ^^xsd:integer} recorded [actor]{+ex:hasActor ?sh:path}.

`Action still missing` {=#gateA_action .sh:PropertyShape} allows at most [0] {sh:maxCount ^^xsd:integer} recorded [actions]{+ex:hasAction ?sh:path}.

# The Handoff Gate {=ex:gateNext .sh:NodeShape}
The Handoff Gate conforms only while the action is answered and neither successor nor ending is — the lock on the third question, built from an **action present**{+#gateN_action ?sh:property} check, a **successor absent**{+#gateN_next ?sh:property} check, and an **ending absent**{+#gateN_end ?sh:property} check.

`Action answered` {=#gateN_action .sh:PropertyShape} requires at least [1] {sh:minCount ^^xsd:integer} recorded [action] {+ex:hasAction ?sh:path}.

`Successor still missing` {=#gateN_next .sh:PropertyShape} allows at most [0] {sh:maxCount ^^xsd:integer} recorded [successors]{+ex:hasNext ?sh:path}.

`Ending still missing` {=#gateN_end .sh:PropertyShape} allows at most [0] {sh:maxCount ^^xsd:integer} recorded [endings]{+ex:hasEnd ?sh:path}.

# The Relay Sequence {=ex:RelaySeq .sh:NodeShape label}
`Pass the turn — or end the game. Missing on {$focusNode} — spawn '# Turn N {=ex:game#tN .ex:State ?ex:hasNext label}' (bump N) or append '[The End] {ex:hasEnd}'.` {sh:message}

The Relay Sequence judges every [state]{+ex:State ?sh:targetClass} a second time, this one guarded by a [handoff gate]{+ex:gateNext ?sh:not} that opens only once the action is on record and neither exit has been written.

The [game] {=ex:game} opens on Turn 1, an empty state:
# Turn 1 {=ex:game#t1 .ex:State label}
