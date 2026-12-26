[re] <https://mdld.js.org/examples/games/relay/>

# The Universal Turn Based Relay {=re:TurnRelay .prov:Entity label}

SHACL violations are the game loop. The game is a ring: it opens on a first turn, turns chain forward, and the last one points back to the game. Each step is one shape. The app reads the violated `sh:path`, then asks the predicate what kind of answer it takes.

## Vocabulary

**Start the game** {=re:hasFirst .rdf:Property label} is answered by a new [turn] {+re:Turn ?rdfs:range}.

**Takes the token** {=re:hasActor .rdf:Property label} is answered by a [player] {+re:Player ?rdfs:range}.

**Play** {=re:hasAction .rdf:Property label} is answered by any text.

A turn [continues] {=re:continues .rdf:Property label} in one of two ways.

**Pass the turn** {=re:hasNext .rdf:Property label} is one [way to continue] {+re:continues ?rdfs:subPropertyOf}, answered by a new [turn] {+re:Turn ?rdfs:range}.

**End the game** {=re:ends .rdf:Property label} is the other [way to continue] {+re:continues ?rdfs:subPropertyOf}, answered by pointing back to [this game] {+re:game ?sh:defaultValue}.

[Ended by] {=re:endedBy} is the [ending] {+re:ends ?sh:inversePath} seen from the game.

## 0. Game {=re:GameStep .sh:NodeShape label}

Every [game] {+re:Game ?sh:targetClass} needs a [first turn] {+#first ?sh:property} and may be [closed] {+#closing ?sh:property} by its last turn.

[Ready to open the first turn?] {=#first .sh:PropertyShape sh:message} Exactly [1] {sh:minCount sh:maxCount ^^xsd:integer} [first turn] {+re:hasFirst ?sh:path}, which must be a [turn] {+re:Turn ?sh:class}.

[A game is ended once, by a turn.] {=#closing .sh:PropertyShape sh:message} At most [1] {sh:maxCount ^^xsd:integer} [ending] {+re:endedBy ?sh:path}, coming from a [turn] {+re:Turn ?sh:class}.

## 1. Who {=re:ActorStep .sh:NodeShape label}

Every [turn] {+re:Turn ?sh:targetClass} needs one [actor] {+#rule ?sh:property}.

[Who holds the token?] {=#rule .sh:PropertyShape sh:message} It takes exactly [1] {sh:minCount sh:maxCount ^^xsd:integer} [actor] {+re:hasActor ?sh:path}.

## 2. What {=re:ActionStep .sh:NodeShape label}

Once a turn has an [actor] {+re:hasActor ?sh:targetSubjectsOf}, it needs a [move] {+#rule ?sh:property}.

[What is their move?] {=#rule .sh:PropertyShape sh:message} At least [1] {sh:minCount ^^xsd:integer} [move] {+re:hasAction ?sh:path}.

## 3. Then {=re:HandoffStep .sh:NodeShape label}

Once a turn has a [move] {+re:hasAction ?sh:targetSubjectsOf}, it needs a [handoff] {+#rule ?sh:property}, any [successor] {+#successor ?sh:property} must be a turn, and any [ending] {+#ending ?sh:property} must reach a game.

[Pass the turn, or end the game?] {=#rule .sh:PropertyShape sh:message} Exactly [1] {sh:minCount sh:maxCount ^^xsd:integer} way to [continue] {+re:continues ?sh:path}.

[The successor must be a turn.] {=#successor .sh:PropertyShape sh:message} It checks [next] {+re:hasNext ?sh:path} against the [turn] {+re:Turn ?sh:class} class.

[A turn can only end a game.] {=#ending .sh:PropertyShape sh:message} It checks [ends] {+re:ends ?sh:path} against the [game] {+re:Game ?sh:class} class.

# Game {=re:game .re:Game label}
