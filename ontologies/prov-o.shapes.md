[pack] <https://mdld.js.org/ns/pack/>
[prov] <http://www.w3.org/ns/prov#>
[xsd] <http://www.w3.org/2001/XMLSchema#>

# PROV-O Vocabulary Shapes

Validation pack for graphs that *use* PROV-O — provenance records, not the ontology itself. Merge with a data document and `validate()` enforces the qualification pattern: every qualified influence node must cite its influencer — `prov:entity` for entity influence, `prov:activity` for activity influence, `prov:agent` for agent influence.

======

# Entity Influence Shape {=pack:EntityInfluenceShape .sh:NodeShape label}

Every [entity influence] — [Usage] {+prov:Usage ?sh:targetClass}, [Derivation] {+prov:Derivation ?sh:targetClass}, [Revision] {+prov:Revision ?sh:targetClass}, [Quotation] {+prov:Quotation ?sh:targetClass}, [PrimarySource] {+prov:PrimarySource ?sh:targetClass}, [Start] {+prov:Start ?sh:targetClass}, or [End] {+prov:End ?sh:targetClass} — cites the [entity] {+#eeEntity ?sh:property sh:name} that influenced it.

`Entity influence — {$focusNode} missing {$path}` {=#eeEntity .sh:PropertyShape sh:message} expects at least [1] {sh:minCount ^^xsd:integer} [entity] {+prov:entity ?sh:path}.

# Activity Influence Shape {=pack:ActivityInfluenceShape .sh:NodeShape label}

Every [activity influence] — [Generation] {+prov:Generation ?sh:targetClass}, [Invalidation] {+prov:Invalidation ?sh:targetClass}, or [Communication] {+prov:Communication ?sh:targetClass} — cites the [activity] {+#aiActivity ?sh:property sh:name} that influenced it.

`Activity influence — {$focusNode} missing {$path}` {=#aiActivity .sh:PropertyShape sh:message} expects at least [1] {sh:minCount ^^xsd:integer} [activity] {+prov:activity ?sh:path}.

# Agent Influence Shape {=pack:AgentInfluenceShape .sh:NodeShape label}

Every [agent influence] — [Association] {+prov:Association ?sh:targetClass}, [Delegation] {+prov:Delegation ?sh:targetClass}, or [Attribution] {+prov:Attribution ?sh:targetClass} — cites the [agent] {+#giAgent ?sh:property sh:name} that influenced it.

`Agent influence — {$focusNode} missing {$path}` {=#giAgent .sh:PropertyShape sh:message} expects at least [1] {sh:minCount ^^xsd:integer} [agent] {+prov:agent ?sh:path}.

======

## Examples

Each `pack:Demo` node carries its own contract in the graph: the source lives in the annotated fence, expectations are quads — `pack:expectedViolations` for validation. `node ontologies/selftest.mjs` verifies all of them (partition is explicit: pack shapes vs demo data).

## Qualified influence that cites its influencers {=pack:example .pack:Demo label}

[0] {pack:expectedViolations ^^xsd:integer}

~~~~~~md {pack:demo}
[ex] <tag:example,2026:prov-pack/>

# Baking {=ex:baking .prov:Activity label}

Uses [spoon] {+ex:spoon ?prov:used}, was associated with [Ada] {+ex:ada ?prov:wasAssociatedWith}, generated [cake] {+ex:cake ?prov:generated}.

# Spoon Usage {=ex:spoonUsage .prov:Usage label}

[spoon] {+ex:spoon ?prov:entity}

# Cake Generation {=ex:cakeGeneration .prov:Generation label}

[baking] {+ex:baking ?prov:activity}

# Ada Association {=ex:adaAssociation .prov:Association label}

[Ada] {+ex:ada ?prov:agent}
~~~~~~

## Qualified influence missing its influencers {=pack:violation .pack:Demo label}

[3] {pack:expectedViolations ^^xsd:integer}

~~~~~~md {pack:demo}
[ex] <tag:example,2026:prov-pack/>

# Broken Usage {=ex:brokenUsage .prov:Usage label}

No [entity] cited.

# Broken Generation {=ex:brokenGeneration .prov:Generation label}

No [activity] cited.

# Broken Attribution {=ex:brokenAttribution .prov:Attribution label}

Cites [Ada] {+ex:ada ?prov:entity} — agent influence needs `prov:agent`, not `prov:entity`.
~~~~~~
