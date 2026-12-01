[🚀] <tag:alice@example.com,2026:launch/>
[proj] <tag:alice@example.com,2026:project/>

# Website Redesign {=🚀:🌐 .🚀:🗂️ .prov:Plan label}

The Q2 2026 website redesign is a [$25,000] {🚀:💰 ^^xsd:decimal} initiative running from [2026-06-01] {prov:startedAtTime ^^xsd:date} through [2026-08-31] {prov:endedAtTime ^^xsd:date}, currently in [planning] {🚀:🚦} status. It is backed by the [Marketing Department] {+🚀:📣 ?🚀:🫶 .prov:Organization label} and [Customer Support] {+🚀:🎧 ?🚀:🧑‍🤝‍🧑 .prov:Organization label}, both of whom provided the brief.

## Team

Three people assembled under the [Q2 Website Plan] {+🚀:📅 .prov:Plan label} to staff this project.

### Alice Johnson {=🚀:👩‍💼 .prov:Person label}

[alice@example.com] {🚀:📧} — [Project Manager] {🚀:🎭}, responsible for overall delivery and stakeholder communication.

### Bob Smith {=🚀:👨‍💻 .prov:Person label}

[bob@example.com] {🚀:📧} — [Lead Developer] {🚀:🎭}, leading all frontend and backend implementation work. Bob acts on behalf of [Alice] {+🚀:👩‍💼 ?prov:actedOnBehalfOf} as the technical authority for the project.

### Carol Davis {=🚀:👩‍🎨 .prov:Person label}

[carol@example.com] {🚀:📧} — [UX Designer] {🚀:🎭}, responsible for user research through to final visual design.

## Team Formation {=🚀:🤝 .prov:Activity label}

On [2026-05-15T09:00:00Z] {prov:startedAtTime ^^xsd:dateTime} Alice convened the team and formalised the plan. She was [associated with] {+🚀:👩‍💼 ?prov:wasAssociatedWith} the activity directly, and it produced the [assembled team entity] {+🚀:🏗️ .prov:Entity ?prov:generated label} — the agreed roster and responsibility assignments that subsequent phases depend on.

## Design Phase {=🚀:🖌️ .prov:Activity ?prov:wasInformedBy label}

Kicking off on [2026-06-01] {prov:startedAtTime ^^xsd:date} and wrapping by [2026-06-15] {prov:endedAtTime ^^xsd:date}, the design phase was led by [Carol] {+🚀:👩‍🎨 ?prov:wasAssociatedWith}. It drew on the [assembled team entity] {+🚀:🏗️ ?prov:used} established during team formation and consumed the [existing design system] {+🚀:📐 .prov:Entity ?prov:used label} as a constraint baseline. The phase moved from user interviews through wireframes to polished mockups, producing the [design documentation] {+🚀:📄 .prov:Entity ?prov:generated label} that development would build from.

## Development Phase {=🚀:🛠️ .prov:Activity ?prov:wasInformedBy label}

Development ran from [2026-06-16] {prov:startedAtTime ^^xsd:date} to [2026-07-30] {prov:endedAtTime ^^xsd:date}, led by [Bob] {+🚀:👨‍💻 ?prov:wasAssociatedWith}. The team used the [design documentation] {+🚀:📄 ?prov:used} directly — no redesign, just implementation — alongside the [API documentation] {+🚀:🔌 .prov:Entity ?prov:used label} for backend contracts. The phase generated the [working prototype] {+🚀:🧪 .prov:Entity ?prov:generated label} deployed to staging.

## Validation Shapes

Every project document should be self-consistent. These shapes enforce the minimum structural expectations for a project, its team, and its deliverables.

### Project Shape {=🚀:🧭 .sh:NodeShape label}

Validates every [🚀:🗂️] {+🚀:🗂️ ?sh:targetClass} to carry a [budget] {+#💰 ?sh:property sh:name}, a [status] {+#🚦 ?sh:property sh:name}, and at least one [sponsor] {+#🫶 ?sh:property sh:name}.

#### Budget decimal is required {=#💰 .sh:PropertyShape sh:message}
[🚀:💰] {+🚀:💰 ?sh:path} must appear exactly [1] {sh:minCount sh:maxCount ^^xsd:integer} time, be a [decimal] {+xsd:decimal ?sh:datatype} and pass the [decimal check] {+🚀:DecimalCheck ?sh:js}.

```js {+🚀:DecimalCheck .sh:JSConstraint sh:script}
return /^[+-]?(\d+(\.\d*)?|\.\d+)$/.test(value.value);
```

#### Status is required {=#🚦 .sh:PropertyShape sh:message}
[🚀:🚦] {+🚀:🚦 ?sh:path} must appear at least [1] {sh:minCount ^^xsd:integer} time.

#### Sponsor is required {=#🫶 .sh:PropertyShape sh:message}
A project must be backed by at least [1] {sh:minCount ^^xsd:integer} [🚀:🫶] {+🚀:🫶 ?sh:path}.

### Team Member Shape {=🚀:🪪 .sh:NodeShape label}

Validates every [prov:Person] {+prov:Person ?sh:targetClass} in this project to have an [email] {+#📧 ?sh:property sh:name} and a [role] {+#🎭 ?sh:property sh:name}.

#### Email is required {=#📧 .sh:PropertyShape sh:message}
[🚀:📧] {+🚀:📧 ?sh:path} must appear exactly [1] {sh:minCount sh:maxCount ^^xsd:integer} time and match the pattern [^.+@.+$] {sh:pattern}.

#### Role is required {=#🎭 .sh:PropertyShape sh:message}
[🚀:🎭] {+🚀:🎭 ?sh:path} must appear at least [1] {sh:minCount ^^xsd:integer} time.

### Deliverable Shape {=🚀:📦 .sh:NodeShape label}

Validates every [prov:Entity] {+prov:Entity ?sh:targetClass} produced by a project activity to have a [label] {+#🏷️ ?sh:property sh:name} and a [wasGeneratedBy] {+#🔗 ?sh:property sh:name} link.

#### Label is required {=#🏷️ .sh:PropertyShape sh:message}
Every deliverable must have exactly [1] {sh:minCount sh:maxCount ^^xsd:integer} [rdfs:label] {+rdfs:label ?sh:path}.

#### Generation link is required {=#🔗 .sh:PropertyShape sh:message}
Every deliverable must trace back to at least [1] {sh:minCount ^^xsd:integer} [prov:wasGeneratedBy] {+prov:wasGeneratedBy ?sh:path} activity.

## Project Is On Schedule {=🚀:⏱️ .rdf:Statement .prov:Entity label}

**The working prototype** {+🚀:🧪 ?rdf:subject} *was delivered by* {+🚀:📤 ?rdf:predicate} **2026-07-30, within the original timeline** {+🚀:🗓️ ?rdf:object}.
Generated by: [Development Phase] {+🚀:🛠️ ?prov:wasGeneratedBy}
Derived from: [Design Documentation] {+🚀:📄 ?prov:wasDerivedFrom}
Established: [2026-07-30T00:00:00Z] {prov:generatedAtTime ^^xsd:dateTime}

## Design System Adopted as Foundation {=🚀:🏛️ .rdf:Statement .prov:Entity label}

**The design documentation** {+🚀:📄 ?rdf:subject} *was derived from* {+prov:wasDerivedFrom ?rdf:predicate} **the existing design system** {+🚀:📐 ?rdf:object}.
Generated by: [Design Phase] {+🚀:🖌️ ?prov:wasGeneratedBy}
Derived from: [Team Formation] {+🚀:🤝 ?prov:wasDerivedFrom}
Established: [2026-06-15T00:00:00Z] {prov:generatedAtTime ^^xsd:dateTime}


## English Anchors

{=🚀:👩‍💼}
[alice] {+proj:alice ?rdfs:seeAlso}
{=🚀:🔌}
[api-docs] {+proj:api-docs ?rdfs:seeAlso}
{=🚀:👨‍💻}
[bob] {+proj:bob ?rdfs:seeAlso}
{=🚀:💰}
[budget] {+proj:budget ?rdfs:seeAlso}
{=🚀:👩‍🎨}
[carol] {+proj:carol ?rdfs:seeAlso}
{=🚀:DecimalCheck}
[DecimalCheck] {+proj:DecimalCheck ?rdfs:seeAlso}
{=🚀:📦}
[DeliverableShape] {+proj:DeliverableShape ?rdfs:seeAlso}
{=🚀:📦#🏷️}
[DeliverableShape#dlabel] {+proj:DeliverableShape#dlabel ?rdfs:seeAlso}
{=🚀:📦#🔗}
[DeliverableShape#generated] {+proj:DeliverableShape#generated ?rdfs:seeAlso}
{=🚀:📤}
[deliveredBy] {+proj:deliveredBy ?rdfs:seeAlso}
{=🚀:📄}
[design-docs] {+proj:design-docs ?rdfs:seeAlso}
{=🚀:🖌️}
[design-phase] {+proj:design-phase ?rdfs:seeAlso}
{=🚀:📐}
[design-system] {+proj:design-system ?rdfs:seeAlso}
{=🚀:🛠️}
[dev-phase] {+proj:dev-phase ?rdfs:seeAlso}
{=🚀:📧}
[email] {+proj:email ?rdfs:seeAlso}
{=🚀:📣}
[marketing] {+proj:marketing ?rdfs:seeAlso}
{=🚀:🗓️}
[original-timeline] {+proj:original-timeline ?rdfs:seeAlso}
{=🚀:🪪}
[PersonShape] {+proj:PersonShape ?rdfs:seeAlso}
{=🚀:🪪#📧}
[PersonShape#email] {+proj:PersonShape#email ?rdfs:seeAlso}
{=🚀:🪪#🎭}
[PersonShape#role] {+proj:PersonShape#role ?rdfs:seeAlso}
{=🚀:🗂️}
[Project] {+proj:Project ?rdfs:seeAlso}
{=🚀:🧭}
[ProjectShape] {+proj:ProjectShape ?rdfs:seeAlso}
{=🚀:🧭#💰}
[ProjectShape#budget] {+proj:ProjectShape#budget ?rdfs:seeAlso}
{=🚀:🧭#🫶}
[ProjectShape#sponsor] {+proj:ProjectShape#sponsor ?rdfs:seeAlso}
{=🚀:🧭#🚦}
[ProjectShape#status] {+proj:ProjectShape#status ?rdfs:seeAlso}
{=🚀:🧪}
[prototype] {+proj:prototype ?rdfs:seeAlso}
{=🚀:📅}
[q2-plan] {+proj:q2-plan ?rdfs:seeAlso}
{=🚀:🎭}
[role] {+proj:role ?rdfs:seeAlso}
{=🚀:🫶}
[sponsor] {+proj:sponsor ?rdfs:seeAlso}
{=🚀:🧑‍🤝‍🧑}
[stakeholder] {+proj:stakeholder ?rdfs:seeAlso}
{=🚀:🚦}
[status] {+proj:status ?rdfs:seeAlso}
{=🚀:🏛️}
[stmt-design-system] {+proj:stmt-design-system ?rdfs:seeAlso}
{=🚀:⏱️}
[stmt-schedule] {+proj:stmt-schedule ?rdfs:seeAlso}
{=🚀:🎧}
[support] {+proj:support ?rdfs:seeAlso}
{=🚀:🤝}
[team-formation] {+proj:team-formation ?rdfs:seeAlso}
{=🚀:🏗️}
[team-structure] {+proj:team-structure ?rdfs:seeAlso}
{=🚀:🌐}
[website] {+proj:website ?rdfs:seeAlso}
