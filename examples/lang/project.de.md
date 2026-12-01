[projekt] <tag:alice@example.com,2026:projekt/>
[proj] <tag:alice@example.com,2026:project/>

# Website-Relaunch {=projekt:website .projekt:Projekt .prov:Plan label @de}

Das Website-Relaunch Q2 2026 ist eine Initiative über [$25,000] {projekt:budget ^^xsd:decimal} mit dem Zeitraum vom [2026-06-01] {prov:startedAtTime ^^xsd:date} bis [2026-08-31] {prov:endedAtTime ^^xsd:date} und befindet sich derzeit im Status [Planung] {projekt:status @de}. Es wird getragen vom [Marketing Department] {+projekt:marketing ?projekt:sponsor .prov:Organization label @de} und dem [Customer Support] {+projekt:support ?projekt:stakeholder .prov:Organization label @de}, die beide das Briefing bereitgestellt haben. ([English: website] {+proj:website ?rdfs:seeAlso})

## Team

Drei Personen wurden im Rahmen des [Q2 Website Plan] {+projekt:q2-plan .prov:Plan label @de} zusammengezogen, um dieses Projekt zu besetzen.

[„Marketing“] {=projekt:marketing} bedeutet auf Englisch [„Marketing“] {+proj:marketing ?rdfs:seeAlso}
[„Q2 plan“] {=projekt:q2-plan} bedeutet auf Englisch [„Q2 plan“] {+proj:q2-plan ?rdfs:seeAlso}
[„Stakeholder“] {=projekt:stakeholder} bedeutet auf Englisch [„Stakeholder“] {+proj:stakeholder ?rdfs:seeAlso}
[„Support“] {=projekt:support} bedeutet auf Englisch [„Customer support“] {+proj:support ?rdfs:seeAlso}.

### Alice Johnson {=projekt:alice .prov:Person label @de}

[alice@example.com] {projekt:email} — [Projektleiterin] {projekt:rolle @de}, verantwortlich für die Gesamtlieferung und die Stakeholder-Kommunikation. ([English: alice] {+proj:alice ?rdfs:seeAlso})

### Bob Smith {=projekt:bob .prov:Person label @de}

[bob@example.com] {projekt:email} — [Lead-Entwickler] {projekt:rolle @de}, verantwortlich für die gesamte Frontend- und Backend-Implementierung. Bob handelt im Auftrag von [Alice] {+projekt:alice ?prov:actedOnBehalfOf} als technische Autorität des Projekts. ([English: bob] {+proj:bob ?rdfs:seeAlso})

### Carol Davis {=projekt:carol .prov:Person label @de}

[carol@example.com] {projekt:email} — [UX-Designerin] {projekt:rolle @de}, verantwortlich für die Nutzerforschung bis zum finalen visuellen Design. ([English: carol] {+proj:carol ?rdfs:seeAlso})

## Team-Bildung {=projekt:team-bildung .prov:Activity label @de}

Am [2026-05-15T09:00:00Z] {prov:startedAtTime ^^xsd:dateTime} berief Alice das Team ein und formalisierte den Plan. Sie war direkt an der Aktivität [beteiligt] {+projekt:alice ?prov:wasAssociatedWith} und erzeugte die [zusammengestellte Team-Entität] {+projekt:team-struktur .prov:Entity ?prov:generated label @de} — die vereinbarte Besetzung und die Verantwortlichkeiten, von denen die folgenden Phasen abhängen. ([English: team-formation] {+proj:team-formation ?rdfs:seeAlso})

[„Team struktur“] {=projekt:team-struktur} bedeutet auf Englisch [„Team structure“] {+proj:team-structure ?rdfs:seeAlso}.
{=projekt:team-bildung}

## Designphase {=projekt:design-phase .prov:Activity ?prov:wasInformedBy label @de}

Die Designphase startete am [2026-06-01] {prov:startedAtTime ^^xsd:date} und endete am [2026-06-15] {prov:endedAtTime ^^xsd:date}; sie wurde von [Carol] {+projekt:carol ?prov:wasAssociatedWith} geleitet. Sie stützte sich auf die [zusammengestellte Team-Entität] {+projekt:team-struktur ?prov:used} aus der Team-Bildung und nutzte das [vorhandene Designsystem] {+projekt:designsystem .prov:Entity ?prov:used label @de} als Constraint-Baseline. Die Phase führte von Nutzerinterviews über Wireframes zu ausgereiften Mockups und erzeugte die [Design-Dokumentation] {+projekt:design-doku .prov:Entity ?prov:generated label @de}, von der die Entwicklung ausgehen sollte. ([English: design-phase] {+proj:design-phase ?rdfs:seeAlso})

[„Design doku“] {=projekt:design-doku} bedeutet auf Englisch [„Design docs“] {+proj:design-docs ?rdfs:seeAlso}
[„Designsystem“] {=projekt:designsystem} bedeutet auf Englisch [„Design system“] {+proj:design-system ?rdfs:seeAlso}.
{=projekt:design-phase}

## Entwicklungsphase {=projekt:entwicklung .prov:Activity ?prov:wasInformedBy label @de}

Die Entwicklung lief vom [2026-06-16] {prov:startedAtTime ^^xsd:date} bis zum [2026-07-30] {prov:endedAtTime ^^xsd:date} und wurde von [Bob] {+projekt:bob ?prov:wasAssociatedWith} geleitet. Das Team nutzte die [Design-Dokumentation] {+projekt:design-doku ?prov:used} direkt — kein Redesign, nur Umsetzung — sowie die [API-Dokumentation] {+projekt:api-doku .prov:Entity ?prov:used label @de} für die Backend-Verträge. Die Phase erzeugte den [funktionsfähigen Prototyp] {+projekt:prototyp .prov:Entity ?prov:generated label @de}, der ins Staging deployed wurde. ([English: dev-phase] {+proj:dev-phase ?rdfs:seeAlso})

[„Api doku“] {=projekt:api-doku} bedeutet auf Englisch [„API docs“] {+proj:api-docs ?rdfs:seeAlso}
[„Prototyp“] {=projekt:prototyp} bedeutet auf Englisch [„Prototype“] {+proj:prototype ?rdfs:seeAlso}.

## Validierungs-Shapes

Jedes Projekt-Dokument sollte in sich stimmig sein. Diese Shapes erzwingen die minimalen strukturellen Erwartungen an ein Projekt, sein Team und seine Ergebnisse.

### Projekt-Shape {=projekt:ProjektShape .sh:NodeShape label @de}

Validiert jedes [projekt:Projekt] {+projekt:Projekt ?sh:targetClass} darauf, ein [budget] {+#budget ?sh:property sh:name}, einen [status] {+#status ?sh:property sh:name} und mindestens einen [sponsor] {+#sponsor ?sh:property sh:name} zu tragen. ([English: ProjectShape] {+proj:ProjectShape ?rdfs:seeAlso})

[„Projekt“] {=projekt:Projekt} bedeutet auf Englisch [„Project“] {+proj:Project ?rdfs:seeAlso}.
{=projekt:ProjektShape}

#### Budget-Dezimalzahl ist erforderlich {=#budget .sh:PropertyShape sh:message}
[projekt:budget] {+projekt:budget ?sh:path} muss genau [1] {sh:minCount sh:maxCount ^^xsd:integer} Mal vorkommen, ein [decimal] {+xsd:decimal ?sh:datatype} sein und die [decimal check] {+projekt:DecimalCheck ?sh:js} bestehen. ([English: ProjectShape#budget] {+proj:ProjectShape#budget ?rdfs:seeAlso})

```js {+projekt:DecimalCheck .sh:JSConstraint sh:script}
return /^[+-]?(\d+(\.\d*)?|\.\d+)$/.test(value.value);
```

[„Budget“] {=projekt:budget} bedeutet auf Englisch [„Budget“] {+proj:budget ?rdfs:seeAlso}
[„DecimalCheck“] {=projekt:DecimalCheck} bedeutet auf Englisch [„DecimalCheck“] {+proj:DecimalCheck ?rdfs:seeAlso}.
{=projekt:ProjektShape}

#### Status ist erforderlich {=#status .sh:PropertyShape sh:message}
[projekt:status] {+projekt:status ?sh:path} muss mindestens [1] {sh:minCount ^^xsd:integer} Mal vorkommen. ([English: ProjectShape#status] {+proj:ProjectShape#status ?rdfs:seeAlso})

[„Status“] {=projekt:status} bedeutet auf Englisch [„Status“] {+proj:status ?rdfs:seeAlso}.
{=projekt:ProjektShape}

#### Sponsor ist erforderlich {=#sponsor .sh:PropertyShape sh:message}
Ein Projekt muss von mindestens [1] {sh:minCount ^^xsd:integer} [projekt:sponsor] {+projekt:sponsor ?sh:path} getragen werden. ([English: ProjectShape#sponsor] {+proj:ProjectShape#sponsor ?rdfs:seeAlso})

[„Sponsor“] {=projekt:sponsor} bedeutet auf Englisch [„Sponsor“] {+proj:sponsor ?rdfs:seeAlso}.

### Teammitglieder-Shape {=projekt:PersonShape .sh:NodeShape label @de}

Validiert jede [prov:Person] {+prov:Person ?sh:targetClass} in diesem Projekt darauf, eine [email] {+#email ?sh:property sh:name} und eine [role] {+#role ?sh:property sh:name} zu haben. ([English: PersonShape] {+proj:PersonShape ?rdfs:seeAlso})

#### E-Mail ist erforderlich {=#email .sh:PropertyShape sh:message}
[projekt:email] {+projekt:email ?sh:path} muss genau [1] {sh:minCount sh:maxCount ^^xsd:integer} Mal vorkommen und dem Muster [^.+@.+$] {sh:pattern} entsprechen. ([English: PersonShape#email] {+proj:PersonShape#email ?rdfs:seeAlso})

[„Email“] {=projekt:email} bedeutet auf Englisch [„Email“] {+proj:email ?rdfs:seeAlso}.
{=projekt:PersonShape}

#### Rolle ist erforderlich {=#role .sh:PropertyShape sh:message}
[projekt:rolle] {+projekt:rolle ?sh:path} muss mindestens [1] {sh:minCount ^^xsd:integer} Mal vorkommen. ([English: PersonShape#role] {+proj:PersonShape#role ?rdfs:seeAlso})

[„Rolle“] {=projekt:rolle} bedeutet auf Englisch [„Role“] {+proj:role ?rdfs:seeAlso}.

### Ergebnis-Shape {=projekt:ErgebnisShape .sh:NodeShape label @de}

Validiert jede [prov:Entity] {+prov:Entity ?sh:targetClass}, die von einer Projektaktivität erzeugt wurde, darauf, ein [label] {+#dlabel ?sh:property sh:name} und einen [wasGeneratedBy] {+#generated ?sh:property sh:name}-Link zu haben. ([English: DeliverableShape] {+proj:DeliverableShape ?rdfs:seeAlso})

#### Label ist erforderlich {=#dlabel .sh:PropertyShape sh:message}
Jedes Ergebnis muss mindestens [1] {sh:minCount ^^xsd:integer} [rdfs:label] {+rdfs:label ?sh:path} haben. ([English: DeliverableShape#dlabel] {+proj:DeliverableShape#dlabel ?rdfs:seeAlso})

#### Erzeugungs-Link ist erforderlich {=#generated .sh:PropertyShape sh:message}
Jedes Ergebnis muss auf mindestens [1] {sh:minCount ^^xsd:integer} [prov:wasGeneratedBy] {+prov:wasGeneratedBy ?sh:path}-Aktivität zurückführbar sein. ([English: DeliverableShape#generated] {+proj:DeliverableShape#generated ?rdfs:seeAlso})

## Das Projekt liegt im Zeitplan {=projekt:aussage-zeitplan .rdf:Statement .prov:Entity label @de}

**Der funktionsfähige Prototyp** {+projekt:prototyp ?rdf:subject} *wurde geliefert am* {+projekt:geliefert-am ?rdf:predicate} **2026-07-30, innerhalb des ursprünglichen Zeitplans** {+projekt:ursprungs-zeitplan ?rdf:object}.
Erzeugt durch: [Entwicklungsphase] {+projekt:entwicklung ?prov:wasGeneratedBy}
Abgeleitet aus: [Design-Dokumentation] {+projekt:design-doku ?prov:wasDerivedFrom}
Festgelegt: [2026-07-30T00:00:00Z] {prov:generatedAtTime ^^xsd:dateTime} ([English: stmt-schedule] {+proj:stmt-schedule ?rdfs:seeAlso})

[„Geliefert am“] {=projekt:geliefert-am} bedeutet auf Englisch [„Delivered by“] {+proj:deliveredBy ?rdfs:seeAlso}
[„Ursprünglicher Zeitplan“] {=projekt:ursprungs-zeitplan} bedeutet auf Englisch [„Original timeline“] {+proj:original-timeline ?rdfs:seeAlso}.

## Designsystem als Grundlage übernommen {=projekt:aussage-designsystem .rdf:Statement .prov:Entity label @de}

**Die Design-Dokumentation** {+projekt:design-doku ?rdf:subject} *wurde abgeleitet aus* {+prov:wasDerivedFrom ?rdf:predicate} **dem vorhandenen Designsystem** {+projekt:designsystem ?rdf:object}.
Erzeugt durch: [Designphase] {+projekt:design-phase ?prov:wasGeneratedBy}
Abgeleitet aus: [Team-Bildung] {+projekt:team-bildung ?prov:wasDerivedFrom}
Festgelegt: [2026-06-15T00:00:00Z] {prov:generatedAtTime ^^xsd:dateTime} ([English: stmt-design-system] {+proj:stmt-design-system ?rdfs:seeAlso})
