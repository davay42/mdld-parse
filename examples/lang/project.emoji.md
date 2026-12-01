[🚀] <tag:alice@example.com,2026:launch/>
[proj] <tag:alice@example.com,2026:project/>

# Website Redesign {=🚀:🌐 .🚀:🗂️ .prov:Plan label}

The Q2 2026 website redesign is a [$25,000] {🚀:💰 ^^xsd:decimal} initiative running from [2026-06-01] {prov:startedAtTime ^^xsd:date} through [2026-08-31] {prov:endedAtTime ^^xsd:date}, currently in [planning] {🚀:🚦} status. It is backed by the [Marketing Department] {+🚀:📣 ?🚀:🫶 .prov:Organization label} and [Customer Support] {+🚀:🎧 ?🚀:🧑‍🤝‍🧑 .prov:Organization label}, both of whom provided the brief. ([English: website] {+proj:website ?rdfs:seeAlso})

## Team

Three people assembled under the [Q2 Website Plan] {+🚀:📅 .prov:Plan label} to staff this project.

[📣] {=🚀:📣} means in English [Marketing] {+proj:marketing ?rdfs:seeAlso}
[📅] {=🚀:📅} means in English [Q2 plan] {+proj:q2-plan ?rdfs:seeAlso}
[🧑‍🤝‍🧑] {=🚀:🧑‍🤝‍🧑} means in English [Stakeholder] {+proj:stakeholder ?rdfs:seeAlso}
[🎧] {=🚀:🎧} means in English [Customer support] {+proj:support ?rdfs:seeAlso}.

### Alice Johnson {=🚀:👩‍💼 .prov:Person label}

[alice@example.com] {🚀:📧} — [Project Manager] {🚀:🎭}, responsible for overall delivery and stakeholder communication. ([English: alice] {+proj:alice ?rdfs:seeAlso})

### Bob Smith {=🚀:👨‍💻 .prov:Person label}

[bob@example.com] {🚀:📧} — [Lead Developer] {🚀:🎭}, leading all frontend and backend implementation work. Bob acts on behalf of [Alice] {+🚀:👩‍💼 ?prov:actedOnBehalfOf} as the technical authority for the project. ([English: bob] {+proj:bob ?rdfs:seeAlso})

### Carol Davis {=🚀:👩‍🎨 .prov:Person label}

[carol@example.com] {🚀:📧} — [UX Designer] {🚀:🎭}, responsible for user research through to final visual design. ([English: carol] {+proj:carol ?rdfs:seeAlso})

## Team Formation {=🚀:🤝 .prov:Activity label}

On [2026-05-15T09:00:00Z] {prov:startedAtTime ^^xsd:dateTime} Alice convened the team and formalised the plan. She was [associated with] {+🚀:👩‍💼 ?prov:wasAssociatedWith} the activity directly, and it produced the [assembled team entity] {+🚀:🏗️ .prov:Entity ?prov:generated label} — the agreed roster and responsibility assignments that subsequent phases depend on. ([English: team-formation] {+proj:team-formation ?rdfs:seeAlso})

[🏗️] {=🚀:🏗️} means in English [Team structure] {+proj:team-structure ?rdfs:seeAlso}.
{=🚀:🤝}

## Design Phase {=🚀:🖌️ .prov:Activity ?prov:wasInformedBy label}

Kicking off on [2026-06-01] {prov:startedAtTime ^^xsd:date} and wrapping by [2026-06-15] {prov:endedAtTime ^^xsd:date}, the design phase was led by [Carol] {+🚀:👩‍🎨 ?prov:wasAssociatedWith}. It drew on the [assembled team entity] {+🚀:🏗️ ?prov:used} established during team formation and consumed the [existing design system] {+🚀:📐 .prov:Entity ?prov:used label} as a constraint baseline. The phase moved from user interviews through wireframes to polished mockups, producing the [design documentation] {+🚀:📄 .prov:Entity ?prov:generated label} that development would build from. ([English: design-phase] {+proj:design-phase ?rdfs:seeAlso})

[📄] {=🚀:📄} means in English [Design docs] {+proj:design-docs ?rdfs:seeAlso}
[📐] {=🚀:📐} means in English [Design system] {+proj:design-system ?rdfs:seeAlso}.
{=🚀:🖌️}

## Development Phase {=🚀:🛠️ .prov:Activity ?prov:wasInformedBy label}

Development ran from [2026-06-16] {prov:startedAtTime ^^xsd:date} to [2026-07-30] {prov:endedAtTime ^^xsd:date}, led by [Bob] {+🚀:👨‍💻 ?prov:wasAssociatedWith}. The team used the [design documentation] {+🚀:📄 ?prov:used} directly — no redesign, just implementation — alongside the [API documentation] {+🚀:🔌 .prov:Entity ?prov:used label} for backend contracts. The phase generated the [working prototype] {+🚀:🧪 .prov:Entity ?prov:generated label} deployed to staging. ([English: dev-phase] {+proj:dev-phase ?rdfs:seeAlso})

[🔌] {=🚀:🔌} means in English [API docs] {+proj:api-docs ?rdfs:seeAlso}
[🧪] {=🚀:🧪} means in English [Prototype] {+proj:prototype ?rdfs:seeAlso}.

## Validation Shapes

Every project document should be self-consistent. These shapes enforce the minimum structural expectations for a project, its team, and its deliverables.

### Project Shape {=🚀:🧭 .sh:NodeShape label}

Validates every [🚀:🗂️] {+🚀:🗂️ ?sh:targetClass} to carry a [budget] {+#💰 ?sh:property sh:name}, a [status] {+#🚦 ?sh:property sh:name}, and at least one [sponsor] {+#🫶 ?sh:property sh:name}. ([English: ProjectShape] {+proj:ProjectShape ?rdfs:seeAlso})

[🗂️] {=🚀:🗂️} means in English [Project] {+proj:Project ?rdfs:seeAlso}.
{=🚀:🧭}

#### Budget decimal is required {=#💰 .sh:PropertyShape sh:message}
[🚀:💰] {+🚀:💰 ?sh:path} must appear exactly [1] {sh:minCount sh:maxCount ^^xsd:integer} time, be a [decimal] {+xsd:decimal ?sh:datatype} and pass the [decimal check] {+🚀:DecimalCheck ?sh:js}. ([English: ProjectShape#budget] {+proj:ProjectShape#budget ?rdfs:seeAlso})

```js {+🚀:DecimalCheck .sh:JSConstraint sh:script}
return /^[+-]?(\d+(\.\d*)?|\.\d+)$/.test(value.value);
```

[💰] {=🚀:💰} means in English [Budget] {+proj:budget ?rdfs:seeAlso}
[DecimalCheck] {=🚀:DecimalCheck} means in English [DecimalCheck] {+proj:DecimalCheck ?rdfs:seeAlso}.
{=🚀:🧭}

#### Status is required {=#🚦 .sh:PropertyShape sh:message}
[🚀:🚦] {+🚀:🚦 ?sh:path} must appear at least [1] {sh:minCount ^^xsd:integer} time. ([English: ProjectShape#status] {+proj:ProjectShape#status ?rdfs:seeAlso})

[🚦] {=🚀:🚦} means in English [Status] {+proj:status ?rdfs:seeAlso}.
{=🚀:🧭}

#### Sponsor is required {=#🫶 .sh:PropertyShape sh:message}
A project must be backed by at least [1] {sh:minCount ^^xsd:integer} [🚀:🫶] {+🚀:🫶 ?sh:path}. ([English: ProjectShape#sponsor] {+proj:ProjectShape#sponsor ?rdfs:seeAlso})

[🫶] {=🚀:🫶} means in English [Sponsor] {+proj:sponsor ?rdfs:seeAlso}.

### Team Member Shape {=🚀:🪪 .sh:NodeShape label}

Validates every [prov:Person] {+prov:Person ?sh:targetClass} in this project to have an [email] {+#📧 ?sh:property sh:name} and a [role] {+#🎭 ?sh:property sh:name}. ([English: PersonShape] {+proj:PersonShape ?rdfs:seeAlso})

#### Email is required {=#📧 .sh:PropertyShape sh:message}
[🚀:📧] {+🚀:📧 ?sh:path} must appear exactly [1] {sh:minCount sh:maxCount ^^xsd:integer} time and match the pattern [^.+@.+$] {sh:pattern}. ([English: PersonShape#email] {+proj:PersonShape#email ?rdfs:seeAlso})

[📧] {=🚀:📧} means in English [Email] {+proj:email ?rdfs:seeAlso}.
{=🚀:🪪}

#### Role is required {=#🎭 .sh:PropertyShape sh:message}
[🚀:🎭] {+🚀:🎭 ?sh:path} must appear at least [1] {sh:minCount ^^xsd:integer} time. ([English: PersonShape#role] {+proj:PersonShape#role ?rdfs:seeAlso})

[🎭] {=🚀:🎭} means in English [Role] {+proj:role ?rdfs:seeAlso}.

### Deliverable Shape {=🚀:📦 .sh:NodeShape label}

Validates every [prov:Entity] {+prov:Entity ?sh:targetClass} produced by a project activity to have a [label] {+#🏷️ ?sh:property sh:name} and a [wasGeneratedBy] {+#🔗 ?sh:property sh:name} link. ([English: DeliverableShape] {+proj:DeliverableShape ?rdfs:seeAlso})

#### Label is required {=#🏷️ .sh:PropertyShape sh:message}
Every deliverable must have at least [1] {sh:minCount ^^xsd:integer} [rdfs:label] {+rdfs:label ?sh:path}. ([English: DeliverableShape#dlabel] {+proj:DeliverableShape#dlabel ?rdfs:seeAlso})

#### Generation link is required {=#🔗 .sh:PropertyShape sh:message}
Every deliverable must trace back to at least [1] {sh:minCount ^^xsd:integer} [prov:wasGeneratedBy] {+prov:wasGeneratedBy ?sh:path} activity. ([English: DeliverableShape#generated] {+proj:DeliverableShape#generated ?rdfs:seeAlso})

## Project Is On Schedule {=🚀:⏱️ .rdf:Statement .prov:Entity label}

**The working prototype** {+🚀:🧪 ?rdf:subject} *was delivered by* {+🚀:📤 ?rdf:predicate} **2026-07-30, within the original timeline** {+🚀:🗓️ ?rdf:object}.
Generated by: [Development Phase] {+🚀:🛠️ ?prov:wasGeneratedBy}
Derived from: [Design Documentation] {+🚀:📄 ?prov:wasDerivedFrom}
Established: [2026-07-30T00:00:00Z] {prov:generatedAtTime ^^xsd:dateTime} ([English: stmt-schedule] {+proj:stmt-schedule ?rdfs:seeAlso})

[📤] {=🚀:📤} means in English [Delivered by] {+proj:deliveredBy ?rdfs:seeAlso}
[🗓️] {=🚀:🗓️} means in English [Original timeline] {+proj:original-timeline ?rdfs:seeAlso}.

## Design System Adopted as Foundation {=🚀:🏛️ .rdf:Statement .prov:Entity label}

**The design documentation** {+🚀:📄 ?rdf:subject} *was derived from* {+prov:wasDerivedFrom ?rdf:predicate} **the existing design system** {+🚀:📐 ?rdf:object}.
Generated by: [Design Phase] {+🚀:🖌️ ?prov:wasGeneratedBy}
Derived from: [Team Formation] {+🚀:🤝 ?prov:wasDerivedFrom}
Established: [2026-06-15T00:00:00Z] {prov:generatedAtTime ^^xsd:dateTime} ([English: stmt-design-system] {+proj:stmt-design-system ?rdfs:seeAlso})
