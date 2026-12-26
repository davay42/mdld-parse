[re] <https://mdld.js.org/examples/games/relay/>

# The Universal Turn Based Relay {=re:TurnRelay .prov:Entity label}

SHACL violations are the game loop — and they arrive **one at a time**, each carrying its own instructions. Every state demands an actor, then an action, then a successor or an ending; each prompt unlocks only after the previous answer lands. The document opens on Turn 1, an empty state, firing exactly one violation.

## Turns {=re:Turns .sh:NodeShape !isDefinedBy label}

The Relay judges every [turn] {+re:Turn ?sh:targetClass} in sequence — first an **actor** {+#actorRule ?sh:property sh:name}, the token holder, then an **action** {+#actionRule ?sh:property sh:name}, anything at all, then a typed **successor** {+#nextType ?sh:property sh:name} or an **ending** {+#endRule ?sh:property sh:name} — and a [gate] {+re:gateAction ?sh:not} keeps the action question locked until the actor is answered. So it shows a [warning] {+sh:Warning ?sh:severity} message if there is no action on the state: `What is their move? Missing on {$focusNode} — append '[their move] {re:hasAction}' while the subject is still the open state; the action accepts anything: coordinates, prose, JSON, a URL.` {sh:message}

`Who holds the token? Missing on {$focusNode} — append '[Alice] {+re:alice ?re:hasActor}' (any name) while the subject is still the open state.` {=#actorRule .sh:PropertyShape sh:message} rule as [warning] {+sh:Warning ?sh:severity} demands exactly [1] {sh:minCount sh:maxCount ^^xsd:integer} *Has Actor* {+re:hasActor .rdf:Property ?sh:path label} relation. `Any move is legal — {$focusNode}` {=#actionRule .sh:PropertyShape sh:message} records whatever [move] {+re:hasAction ?sh:path} the player makes — coordinates, prose, JSON, a URL. `The End. — {$focusNode}` {=#endRule .sh:PropertyShape sh:message} records whatever *Has End* {+re:hasEnd .rdf:Property ?sh:path label} the player writes. `Successor must be a state — {$focusNode}; point hasNext at a node typed .re:Turn.` {=#nextType .sh:PropertyShape sh:message} requires every *Has Next* {+re:hasNext .rdf:Property ?sh:path label} to be typed as a [turn] {+re:Turn ?sh:class}.

## The Action Gate {=re:gateAction .sh:NodeShape}

The Action Gate conforms only while the actor is answered and the action is not — it is the lock on the second question. `Actor answered` {=#gateA_actor ?sh:property .sh:PropertyShape} rule requires at least [1] {sh:minCount ^^xsd:integer} recorded [actor]{+re:hasActor ?sh:path}.
[and] {=re:gateAction} the other one is `Action still missing` {=#gateA_action ?sh:property .sh:PropertyShape} - it allows at most [0] {sh:maxCount ^^xsd:integer} records of `Has Action` {=re:hasAction .rdf:Property ?sh:path label}.

## The Handoff Gate {=re:gateNext .sh:NodeShape}

The Handoff Gate conforms only while the action is answered and neither successor nor ending is — the lock on the third question. `Action answered` {=#gateN_action .sh:PropertyShape ?sh:property label} check that requires at least [1] {sh:minCount ^^xsd:integer} recorded [action] {+re:hasAction ?sh:path}. [Second] {=re:gateNext} rule - `Successor still missing` {=#gateN_next ?sh:property .sh:PropertyShape label} check that allows at most [0] {sh:maxCount ^^xsd:integer} recorded [successors] {+re:hasNext ?sh:path}. And [last] {=re:gateNext} we have  `Ending still missing` {=#gateN_end ?sh:property .sh:PropertyShape label} check that allows at most [0] {sh:maxCount ^^xsd:integer} recorded [endings] {+re:hasEnd ?sh:path}.

## The Relay Sequence {=re:RelaySeq .sh:NodeShape label}

The Relay Sequence judges every [turn] {+re:Turn ?sh:targetClass} a second time, this one guarded by a [handoff gate] {+re:gateNext ?sh:not} that opens only once the action is on record and neither exit has been written. It says: `Pass the turn — or end the game. Missing on {$focusNode} — spawn '# Turn N {=re:game#tN .re:Turn ?re:hasNext label}' (bump N) or append '[The End] {re:hasEnd}'.` {sh:message} as [warning] {+sh:Warning ?sh:severity} message.

# Game {=re:game} 
Opens on Turn 1:

## Turn 1 {=#t1 .re:Turn label}
[Alice] {+re:alice ?re:hasActor}
[her move] {re:hasAction}

## Turn 2 {=#t2 .re:Turn ?re:hasNext label}
[Bob] {+re:bob ?re:hasActor}
[Second player move] {re:hasAction}