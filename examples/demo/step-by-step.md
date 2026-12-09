First what we need to write to make a document contain a knowledge graph is a prefix declaration. It allows us to use short names for long IRIs that are used to identify resources in the graph. It is you local authority over the namespace:

[my] <tag:alice@example.com,2026:minimal/>

So it's `tag:`, then your email/domain, then date (year is enough), then optional suffix after the `:` and closing on `/` to be a good prefix for nested IRIs - this is your namespace that you can use as just `my:` prefix. So now we can use the `{}` curly bracket annotations to define our first resource.

# Simple Note {=my:note .my:Note label}

Look how we use the `=` to set the subject to the new IRI ending with `note`, then we use the `.` to set the `rdf:type` of it to `my:Note` and assign the `rdfs:label` to it. Now let's add an `rdfs:comment` to it:

> This demonstrates basic MD-LD annotation patterns. {comment}

These are all predicates defined by default context provided by W3C - the 5 core ontologies: RDF, RDFS, SH, PROV and XSD. For other properties we would define our own prefixes and predicates.

So yes, we can pick from many kinds of value carriers: the title reads [Hello World] {my:title}, the status is *draft* {my:status}, and the priority is **medium**{my:priority} — plain `xsd:string` by default, override it with the `^^` syntax when needed.

The creation date is `2026-05-06`{my:created ^^xsd:date}, a counter `42`{my:count ^^xsd:integer} counts things, a rating `4.5`{my:rating ^^xsd:decimal} scores it, and an active flag **true**{my:active ^^xsd:boolean} marks it live — every combination works, because it's still your Markdown document, just annotated.

Annotations also support language tags, so we can say the title is **Hello World**{my:title @en} in English and **Bonjour le Monde**{my:title @fr} in French, plus an emoji `✨`{my:emoji @und-Zsye} that also answers to [stars] {my:emoji @en}.

We can use code blocks to define more multiline content:
```js {my:jsCode}
console.log('Hello World');
```
and also store MD-LD content as dormant blocks inside the literal values with infinite nesting if needed:
~~~~~~md {my:content}
[my] <tag:alice@example.com,2026:notes/>
# Hello World {=my:hello-world .my:Note label}
~~~md {my:inner-content}
This is an **inner** markdown content.
~~~
This is a markdown content block.
~~~~~~

We can create new entities like [Example Project] {=my:example-project .my:Project label} that goes by the title *Example* {my:title}, and [Example Project 2] {=my:example-project-2 .my:Project label} that answers to *Example 2* {my:title} title.

We can also add connections between entities: [this note] {=my:note} points to [Example Project] {+my:example-project ?my:relatedToProject}, while [Example Project 2] {=my:example-project-2 !my:relatedToNote} reaches back — the `!` flips the arrow, so the project relates *to* the note.

This was the easy part — growing the note one predicate at a time until it became a graph. Informative, yes — but not yet *accountable*. The hard part is the ontology: deciding what exists, what connects to what, and what must be true. Not rocket science — just decisions.

## The ontology — what exists

A [Note] {=my:Note .Class label} is a class of [Entity] {+prov:Entity ?subClassOf label} defined by the `prov:` prefix which ships built in — the W3C provenance vocabulary, handy for tracking where things came from. A [Project] {=my:Project .Class label} is a class of [entities] {+prov:Entity ?subClassOf} too — same parent, bigger scope. 

Now the vocabulary — properties declare what may connect: **Related To Project**{=my:relatedToProject .rdf:Property label} runs from [notes] {+my:Note ?domain} to [projects] {+my:Project ?range}, while **Related To Note**{=my:relatedToNote .rdf:Property label} runs the other way, from [projects] {+my:Project ?domain} back to [notes] {+my:Note ?range}.

The graph so far says what *exists*. Now it says what *must be true* — and here is the elegant part: the contract is itself just quads. SHACL shapes are data describing data, that can be expressed as natural narrative.

To be listed in **Notes** {=my:Notes .sh:NodeShape label} records with no violations every [note] {+my:Note ?sh:targetClass} must carry a **title**{+my:rules/title ?sh:property sh:name} field, a **status**{+my:rules/status ?sh:property sh:name} field, and may carry a **priority**{+my:rules/priority ?sh:property sh:name} field and the literal [content] {+my:rules/content ?sh:property sh:name}.

First rule is shared by projects and notes - the **Mandatory title**{=my:rules/title .sh:PropertyShape label} rule that expects at least [1] {sh:minCount ^^xsd:integer} value for a [title] {+my:title ?sh:path} of at least [3] {sh:minLength ^^xsd:integer} characters. If violated it would report a *warning* {+sh:Warning ?sh:severity} message: `Note "{$focusNode}" is missing required title (min 3 chars)`{sh:message}. **Mandatory content** {=my:rules/content .sh:PropertyShape label} rule expects at least [1] {sh:minCount ^^xsd:integer} value for a [content] {+my:content ?sh:path} field — a [text] {+xsd:string ?sh:datatype} marker of its content or it reports `Note "{$focusNode}" has no content` {sh:message} in case of violation.

**Note status** {=my:rules/status .sh:PropertyShape label} rule expects at least [1] {sh:minCount ^^xsd:integer} value for a [status] {+my:status ?sh:path} field — every note has a [string] {+xsd:string ?sh:datatype} state. Reports `Note "{$focusNode}" is missing required status` {sh:message} in case of violation. And also **Note priority** {=my:rules/priority .sh:PropertyShape label} rule expects at least [1] {sh:minCount ^^xsd:integer} value for a [priority] {+my:priority ?sh:path} field — a [text] {+xsd:string ?sh:datatype} marker of its priority or it reports `Note "{$focusNode}" has invalid priority` {sh:message} in case of violation.

To be listed in **Projects** {=my:Projects .sh:NodeShape label} every [project] {+my:Project ?sh:targetClass} must carry a **title**{+my:rules/title ?sh:property sh:name} field.

## The verdict — violations and records

One more note joins the graph — this one cuts corners:

## Corner-Cut Note {=my:corner-note .my:Note label}
It titles itself [x] {my:title} — a single character — claims a priority of **low**{my:priority}, and never mentions a status at all.

Now `evaluate()` splits the whole graph into two views — what broke, and what earned admission:

```js
import { readFileSync } from 'node:fs'
import { parse, evaluate } from 'mdld-parse'

const { quads } = parse({ text: readFileSync('step-by-step.md', 'utf8') })
const { violations, records } = evaluate({ quads })
```

The corner-cut note fails twice: its title "x" is under three characters (`MinLength`), and it has no status at all (`MinCount`). But `priority: "low"` conforms — so a **partial record survives**: the node stays, the bad fields are dropped. The good note and both projects come through as clean records.

That is the whole loop in a single file: prose became quads, quads became a graph, the graph declared its own contract — and `evaluate()` rendered the verdict. A violation and a record, decided by shapes that are themselves just more quads.