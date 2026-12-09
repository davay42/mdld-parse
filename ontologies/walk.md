[owl] <http://www.w3.org/2002/07/owl#>
[walk] <https://mdld.js.org/ontologies/walk/>

# The Ontological Walk

This document is a knowledge graph. Not a description of one — it *is* one: every fact lives inside the sentence that states it, and `parse()` from mdld-parse.js reads the whole file into quads in any JavaScript environment — no server, no database, no build step. `generate()` writes the graph back as canonical Markdown, `render()` draws it as HTML, and the shapes declared in the SHACL layer `evaluate()` it — a self-evaluating knowledge system authored as plain prose. Read it as an article and you learn how meaning is built; read it as source and you watch that meaning become data. By the last line you will be able to write one yourself.

It works because every statement carries its own identity. Knowledge graphs become possible through IRIs (Internationalized Resource Identifiers) — kind of URLs that uniquely identify anything we can talk about:
- `http://example.org/person#alice`
- `https://schema.org/Person`
- `tag:example.com,2025:person#alice`
- `urn:isbn:0451450523`
- `mailto:alice@example.org`

Any IRI is a pointer for data — it can point at a person, a book, a concept. Inside `{...}` annotations we point words at IRIs: `=` declares the subject, `?p`, `!p` and `p` attach predicates, `[...]`, `^^dt` and `@lang` shape literals, `{+IRI}` borrows an object without losing the subject, and the subject stays sticky until `{=}` resets it. None of it shows in `parse().md` — the reader sees only the story; `parse().quads` sees only the graph. That split is the whole trick: you are about to read a story that is also a database, and the two never disagree.

But before any fact, there is a problem. To say what *kind* of thing something is, I must already know what a "kind" is. To call a category a category, the category of categories must itself be a category — otherwise the word "class" points at nothing, and every classification floats in air. Push this back far enough and you face an infinite regress: meaning seems to require prior meaning, forever. There is exactly one escape, and it is not a foundation laid *under* the system but a knot tied *in* it — a statement that is its own precondition, borrowing its legitimacy from nothing earlier because it asserts the very thing it needs in order to be meaningful. This is the uroboros, the serpent that bites its own tail, and it is where knowledge begins. Everything that follows is the body of the serpent growing out of that single self-grounding bite, and we will justify each term by the problem it answers, never using one before it has been earned.

Two strands twist through that body like the two rails of a DNA helix. One is **RDF**, the strand of *assertion*: that things are connected, that a fact has a subject, a relation, and a target. The other is **RDFS**, the strand of *meaning*: that connections have kinds, that kinds inherit, that a relation constrains what it may join. Assertion without meaning is noise; meaning without assertion is empty. Each rail is laid only where the other already holds it. The `rdf:type` relation is so important that we have special notation to add it to any subject via the `.Class` dot notation, `rdf:langString` has `@lang` notation for multilingual support and also `^^datatype` for preserving the data through text transformation - all inside the `{}` annotations we are about to start adding.  The `rdfs:` domain is so fundamental that we use it as the `@vocab` default vocabulary — its terms need no prefix, because they are the grammar of meaning itself - we can use `?subClassOf` and `!member` anywhere. And the atom we will be laying, over and over, is the triple: a subject we are talking about, a predicate naming the relationship, and an object holding its content — another IRI, or a literal value. So let's define our first triple, and let it be the one that needs nothing before it.

The first act of knowledge is categorization, so the first thing we must ground is the category of categories itself. A **Class** {=Class .Class label} is that category: the kind whose members are kinds. Here is the knot — we declare it a class *by the very annotation that introduces it*, so `rdfs:Class rdf:type rdfs:Class` is asserted and justified in one breath. It is its own precondition: the classhood it consumes is the classhood it creates. Nothing earlier is needed, and nothing earlier could be given. Every triple below stands on this one, directly or at a distance. Notice how we use `rdfs:` namespace for subjects and objects while `rdf:` holds the relation.

A category, once grounded, is already *something* — it can be pointed at, named, related to other things. So we need a name for the most general something of all, whatever an IRI can point at. A [Resource] {=Resource .Class label} is exactly that: the root of everything, the universal thing, a class whose members are all things whatsoever. And now the first relation follows of necessity, because a category is a thing: [Class] {=Class} is a subclass of a [Resource] {+Resource ?subClassOf}. This is the RDFS strand's first move — meaning inheriting from the most general meaning — and it rests on both endpoints already being classes.

Knowledge, though, is not only things; it is things *connected*. And a connection is itself something we can talk about — we can name it, classify it, say what it may join. So relations must be things too. A [Property] {=rdf:Property .Class label} is the shared kind of predicate, the class whose members are relations; and since a relation is a thing, Property is itself a subclass of [Resource] {+Resource ?subClassOf}. The RDF strand of assertion now has its ground: to assert is to use a property, and a property is a resource. The act of assertion is itself a thing in the graph, and it earns its place only now. Asserting a [domain] {=domain .rdf:Property label} to a [property] {+rdf:Property ?domain} implies that the subject of the assertion must be an instance of the [class] {+Class ?range}. Asserting a [range] {=range .rdf:Property label} to a [property] {+rdf:Property ?domain} means that the object of the assertion must be an instance of the [class] {+Class ?range}. 

With things, relations, and values all grounded, we can name the act of categorization itself. A [type] {=rdf:type .rdf:Property label} relation is the assertion "is an instance of" — any [resource] {+Resource ?domain} may become an instance of a [class] {+Class ?range}. Notice what just happened: we declared `rdf:type` to be a Property, which is to say `rdf:type rdf:type rdf:Property` — typing types itself. This could not have come earlier. To call typing a property, Property must already be a class; to call Property a class, the seed must already hold. 

Asserting a [subClassOf] {=subClassOf .rdf:Property label} relates a [class] {+Class ?domain} to the [class] {+Class ?range} above it, so that membership climbs the hierarchy: whatever is a member of the lower kind is thereby a member of the higher. Asserting a [subPropertyOf] {=subPropertyOf .rdf:Property label} relates a [property] {+rdf:Property ?domain} to the [property] {+rdf:Property ?range} it refines, so that using the specific relation counts as using the general one. These four are the joints of the helix: they let the RDF strand of assertion carry the RDFS strand of meaning. 

Knowledge is also navigable, so [seeAlso] {=seeAlso .rdf:Property label} points any [resource] {+Resource ?domain} to related [resources] {+Resource ?range}, the loose web of association. Using [isDefinedBy] {=isDefinedBy .rdf:Property label} is more strict as it points a [resource] {+Resource ?domain} to defining it [resource] {+Resource ?range}, the tighter link of provenance which ontology defines a term's meaning. And generic [member] {=member .rdf:Property label} property ties a [resource] {+Resource ?domain} to another [resource] {+Resource ?range}, the general notion of belonging that the containers below will specialize.

Not every object is a pointer, though. Some objects are *values* — a piece of text, a number — that do not point onward but simply *are*. The graph needs leaves. [Literal] {=Literal .Class label} is the class of those values, and since a value is still a thing, Literal is a subclass of [Resource] {+Resource ?subClassOf}. But values come in kinds — text is not a number — so we need a category of value-kinds. [Datatype] {=Datatype .Class label} is that category: a datatype is a class whose members are values, which is why Datatype is a subclass of [Class] {+Class ?subClassOf} rather than of Resource directly. The leaves are typed, and the typing of leaves is itself a class.

Values are not bare, either; text has a language and a reading direction, and every value has a kind. A [CompoundLiteral] {=rdf:CompoundLiteral .Class label} is a subclass of [Resource] {+Resource ?subClassOf} bundling a value with its [Compound Literal Language] {+rdf:language .rdf:Property !domain label} — and its [Compound Literal Direction] {+rdf:direction .rdf:Property !domain label}. 

The recognized kinds of literal payload are declared as datatypes, and each is a subclass of Literal for one and the same reason: a datatype's members are values. [Language-tagged String] {=rdf:langString .rdfs:Datatype label} is text that carries a language tag, so a reader knows whether it is English or Arabic and can read it accordingly; it is a [literal] {+Literal ?subClassOf}. [Plain Literal] {=rdf:PlainLiteral .rdfs:Datatype label} is untagged text, the simplest leaf a value can be; it too is a [literal] {+Literal ?subClassOf}. [HTML] {=rdf:HTML .rdfs:Datatype label} is markup meant to be rendered as a page rather than read as raw characters; it is a [literal] {+Literal ?subClassOf}. [XMLLiteral] {=rdf:XMLLiteral .rdfs:Datatype label} is XML content exchanged between systems that must parse its structure; it is a [literal] {+Literal ?subClassOf}. [JSON] {=rdf:JSON .rdfs:Datatype label} is structured data a program can read directly; it is a [literal] {+Literal ?subClassOf}. Five kinds, one justification each, and all resting on Literal.

A graph of bare IRIs is opaque to a human reader. Meaning must be reachable, so every node deserves a name. The most generic property is [label] {=label .rdf:Property label} — it gives a [resource] {+Resource ?domain} a human-readable short [literal] {+Literal ?range} text value. A name alone, though, is not understanding — a label tells you what to call a node, not what it means. So [comment] {=comment .rdf:Property label} gives a [resource] {+Resource ?domain} an explanatory [literal] {+Literal ?range} text value — the place where a node says what it is *for*. Both reach any resource and both produce text, because naming and explaining are acts of language, not of pointer-chasing. Beside it sits [value] {=rdf:value .rdf:Property label}, the idiomatic slot where any [resource] {+Resource ?domain} may carry another [resource] {+Resource ?range} — the generic way to attach content when no more specific relation is meant. 

The serpent is now whole: meaning grounds itself, assertion rides on meaning, and the whole body is justified. 

## Containers

A bag of triples has no sequence, yet thought does: a list of steps, a ranked set of alternatives. RDF builds order out of unordered atoms. [List] {=rdf:List .Class label} is the class of list-cells, and a cell is a thing, so List is a subclass of [Resource] {+Resource ?subClassOf}. For collecting things without sequence there is [Container] {=Container .Class label}, itself a subclass of [Resource] {+Resource ?subClassOf}, and under it sit three kinds: [Bag] {=rdf:Bag .Class label}, an unordered collection, a subclass of [Container] {+Container ?subClassOf}; [Seq] {=rdf:Seq .Class label}, an ordered one, a subclass of [Container] {+Container ?subClassOf}; and [Alt] {=rdf:Alt .Class label}, a set of alternatives, a subclass of [Container] {+Container ?subClassOf}. Which properties may mark membership in a container is itself a kind: [ContainerMembershipProperty] {=ContainerMembershipProperty .Class label} is a subclass of [Property] {+rdf:Property ?subClassOf}. With the classes in place, the list properties can read them. [First List Item] {=rdf:first .rdf:Property label} reads a [list] {+rdf:List ?domain} to a [resource] {+Resource ?range} — the item held in this cell. [Rest List Item] {=rdf:rest .rdf:Property label} reads a [list] {+rdf:List ?domain} to the next [list] {+rdf:List ?range} — the tail of the chain. The chain must end somewhere, and it ends at [nil] {=rdf:nil .rdf:List label}, the empty list itself: the base case of structure, just as the seed was the base case of meaning. A list is a finite walk from a cell to nil.

## Statements

Sometimes we must speak *about* an assertion rather than merely make it: who claimed it, when, whether it is trusted. To do that, a triple must become a thing we can annotate. A reified [Statement] {=rdf:Statement .Class label} is a subclass of a [resource] {+Resource ?subClassOf} that reifies a fact through three facets. The [subject] {=rdf:subject .rdf:Property label} names what the fact is about — a [statement] {+rdf:Statement ?domain} facet pointing to a [resource] {+Resource ?range}; the [predicate] {=rdf:predicate .rdf:Property label} names the relation — a [statement] {+rdf:Statement ?domain} to a [resource] {+Resource ?range}; the [object] {=rdf:object .rdf:Property label} names the target — a [statement] {+rdf:Statement ?domain} to a [resource] {+Resource ?range}. It is as simple as "I like bananas" — "I" is the subject, "like" is the predicate, "bananas" is the object — but now the whole sentence is itself a resource the graph can talk about.

## XSD

Every literal leaf in the graph carries a datatype, and the XSD vocabulary is the catalogue of what a leaf may be. At the top sit three theoretical wildcards: [xsd:anyType] {=xsd:anyType .rdfs:Datatype label} permits anything at all, [xsd:anySimpleType] {=xsd:anySimpleType .rdfs:Datatype label} restricts to structureless scalars, and [xsd:anyAtomicType] {=xsd:anyAtomicType .rdfs:Datatype label} narrows further to indivisible values — the roots from which every concrete type descends.

From there the tree branches first into text. [string] {=xsd:string .rdfs:Datatype label} is the unconstrained starting point; [xsd:normalizedString] {=xsd:normalizedString .rdfs:Datatype label} forbids carriage returns and tabs while keeping spaces intact; [xsd:token] {=xsd:token .rdfs:Datatype label} strips the edges and collapses inner runs to single spaces — the normalized form ideal for tags and keywords.

[boolean] {=xsd:boolean .rdfs:Datatype label} covers the two logical states, and then numbers split into exact and approximate. On the exact side [decimal] {=xsd:decimal .rdfs:Datatype label} is the precise workhorse — money and metrics where rounding is unacceptable — while [integer] {=xsd:integer .rdfs:Datatype label} anchors a family bounded by bit width: [xsd:int] {=xsd:int .rdfs:Datatype label}, [xsd:long] {=xsd:long .rdfs:Datatype label}, [xsd:short] {=xsd:short .rdfs:Datatype label} and [xsd:byte] {=xsd:byte .rdfs:Datatype label} descend through 32, 64, 16 and 8 bits, and sign-aware variants — [xsd:nonNegativeInteger] {=xsd:nonNegativeInteger .rdfs:Datatype label}, [xsd:positiveInteger] {=xsd:positiveInteger .rdfs:Datatype label}, [xsd:nonPositiveInteger] {=xsd:nonPositiveInteger .rdfs:Datatype label}, [xsd:negativeInteger] {=xsd:negativeInteger .rdfs:Datatype label} — plus the unsigned ladder [xsd:unsignedByte] {=xsd:unsignedByte .rdfs:Datatype label}, [xsd:unsignedShort] {=xsd:unsignedShort .rdfs:Datatype label}, [xsd:unsignedInt] {=xsd:unsignedInt .rdfs:Datatype label} and [xsd:unsignedLong] {=xsd:unsignedLong .rdfs:Datatype label} spell out exactly which ranges a value may occupy. [xsd:float] {=xsd:float .rdfs:Datatype label} and [xsd:double] {=xsd:double .rdfs:Datatype label} cover the approximate side — 32 and 64-bit floating point for scientific scales where exactness is not the point.

Time gets its own subtree. [xsd:dateTime] {=xsd:dateTime .rdfs:Datatype label} pins a moment with an optional zone and [xsd:dateTimeStamp] {=xsd:dateTimeStamp .rdfs:Datatype label} makes the zone mandatory; [xsd:date] {=xsd:date .rdfs:Datatype label} and [xsd:time] {=xsd:time .rdfs:Datatype label} split the components; [xsd:duration] {=xsd:duration .rdfs:Datatype label} expresses spans in strict year-month-day-hour-minute-second order, refined by [xsd:dayTimeDuration] {=xsd:dayTimeDuration .rdfs:Datatype label} below and [xsd:yearMonthDuration] {=xsd:yearMonthDuration .rdfs:Datatype label} above. The g-types recur annually or monthly — [xsd:gYear] {=xsd:gYear .rdfs:Datatype label} and [xsd:gYearMonth] {=xsd:gYearMonth .rdfs:Datatype label} for years and months, [xsd:gMonth] {=xsd:gMonth .rdfs:Datatype label}, [xsd:gMonthDay] {=xsd:gMonthDay .rdfs:Datatype label} and [xsd:gDay] {=xsd:gDay .rdfs:Datatype label} for the days and months that repeat — fiscal years, birthdays, paydays.

The last two families are humbler. [xsd:hexBinary] {=xsd:hexBinary .rdfs:Datatype label} and [xsd:base64Binary] {=xsd:base64Binary .rdfs:Datatype label} carry raw bytes as text — checksums, hashes, embedded files.

## SHACL

SHACL completes the walk — the vocabulary that lets the graph evaluate itself. Where RDF, RDFS, XSD, and PROV-O describe the world, SHACL describes what the world must be like. A [Shape] {=sh:Shape .Class label} is any constraint that can be validated; the two concrete kinds are [Node shape] {+sh:NodeShape .Class !subClassOf label}, which validates a focus node itself, and [Property shape] {+sh:PropertyShape .Class !subClassOf label}, which validates the values reached through a path from the focus node.

Shapes reach their targets through five mechanisms. [target class] {=sh:targetClass .rdf:Property label} says any [instance] {+Class ?domain} of a given [class] {+Class ?range} must conform; [target node] {=sh:targetNode .rdf:Property label} pins a specific [node] {+Resource ?range} to a [shape] {+sh:Shape ?domain}; [target subjects of] {=sh:targetSubjectsOf .rdf:Property label} selects every [subject] {+Resource ?range} that bears a given [predicate] {+rdf:Property ?domain}; [target objects of] {=sh:targetObjectsOf .rdf:Property label} selects every [object] {+Resource ?range} reached through a given [predicate] {+rdf:Property ?domain}; and [target] {=sh:target .rdf:Property label} is the umbrella that groups these selectors under a [shape] {+sh:Shape ?domain}.

Property shapes navigate the graph through paths. [path] {=sh:path .rdf:Property label} is the simple case — a [property shape] {+sh:PropertyShape ?domain} points directly at a [predicate] {+rdf:Property ?range}. [alternative path] {=sh:alternativePath .rdf:Property label} offers choices — a [list] {+rdf:List ?range} of paths, any of which may satisfy the shape. [inverse path] {=sh:inversePath .rdf:Property label} reverses direction — following a [predicate] {+rdf:Property ?range} from object to subject. [zero or more path] {=sh:zeroOrMorePath .rdf:Property label} traverses a [predicate] {+rdf:Property ?range} any number of times, including zero; [one or more path] {=sh:oneOrMorePath .rdf:Property label} requires at least one traversal; [zero or one path] {=sh:zeroOrOnePath .rdf:Property label} allows either zero or one — the optional path.

The property shape itself is declared by [property] {=sh:property .rdf:Property label}, which hangs a [property shape] {+sh:PropertyShape ?range} on a [node shape] {+sh:NodeShape ?domain}. Within each property shape, the constraints govern what values are allowed. [class] {=sh:class .rdf:Property label} requires each [value] {+Resource ?domain} to be an instance of a given [class] {+Class ?range}. [datatype] {=sh:datatype .rdf:Property label} requires each [literal] {+Literal ?domain} to match a given [datatype] {+Datatype ?range}. [node kind] {=sh:nodeKind .rdf:Property label} specifies whether a [value] {+Resource ?domain} must be an [IRI] {+sh:IRI .sh:NodeKind label}, a [Blank node] {+sh:BlankNode .sh:NodeKind label}, a [Literal] {+sh:Literal .sh:NodeKind label}, or a combination like [IRI or literal] {+sh:IRIOrLiteral .sh:NodeKind label}, [Blank node or IRI] {+sh:BlankNodeOrIRI .sh:NodeKind label}, or [Blank node or literal] {+sh:BlankNodeOrLiteral .sh:NodeKind label}. [node] {=sh:node .rdf:Property label} requires each [value] {+Resource ?domain} to conform to a given [node shape] {+sh:NodeShape ?range}.

Value set constraints limit what is acceptable. [in] {=sh:in .rdf:Property label} requires each [value] {+Resource ?domain} to appear in a given [list] {+rdf:List ?range}. [has value] {=sh:hasValue .rdf:Property label} requires a [shape] {+sh:Shape ?domain} to have exactly that [value] {+Resource ?range}.

The closed shape pattern enforces strictness. [closed] {=sh:closed .rdf:Property label} on a [shape] {+sh:Shape ?domain} says only properties explicitly declared may be present; [ignored properties] {=sh:ignoredProperties .rdf:Property label} lists [predicates] {+rdf:Property ?range} exempted from this rule.

Cardinality constraints count occurrences. [min count] {=sh:minCount .rdf:Property label} requires at least a given number of [values] {+Resource ?domain}; [max count] {=sh:maxCount .rdf:Property label} requires at most a given number. Qualified counting refines this: [qualified value shape] {=sh:qualifiedValueShape .rdf:Property label} specifies which [shape] {+sh:Shape ?range} values must be counted; [qualified min count] {=sh:qualifiedMinCount .rdf:Property label} and [qualified max count] {=sh:qualifiedMaxCount .rdf:Property label} then bound that subset.

String constraints govern literals. [min length] {=sh:minLength .rdf:Property label} requires a [literal] {+Literal ?domain} to be at least a given length; [max length] {=sh:maxLength .rdf:Property label} requires it to be at most a given length. [pattern] {=sh:pattern .rdf:Property label} requires a [literal] {+Literal ?domain} to match a regular [expression] {+xsd:string ?range}; [flags] {=sh:flags .rdf:Property label} controls how the pattern is interpreted. [language in] {=sh:languageIn .rdf:Property label} requires a [literal] {+Literal ?domain} to carry one of a given [list] {+rdf:List ?range} of language tags; [unique languages] {=sh:uniqueLang .rdf:Property label} requires all language-tagged [literals] {+Literal ?domain} to have distinct tags.

Value comparison constraints relate two values. [equals] {=sh:equals .rdf:Property label} requires each [value] {+Resource ?domain} to equal the value of another [property] {+rdf:Property ?range}. [disjoint] {=sh:disjoint .rdf:Property label} requires [values] {+Resource ?domain} to be distinct from those of another [property] {+rdf:Property ?range}. [less than] {=sh:lessThan .rdf:Property label} requires each [value] {+Literal ?domain} to be less than the value of another [property] {+rdf:Property ?range}; [less than or equals] {=sh:lessThanOrEquals .rdf:Property label} allows equality as well.

Numeric range constraints bound literals. [min inclusive] {=sh:minInclusive .rdf:Property label} requires a [literal] {+Literal ?domain} to be at least a given [value] {+Literal ?range}; [max inclusive] {=sh:maxInclusive .rdf:Property label} requires it to be at most a given [value] {+Literal ?range}. [min exclusive] {=sh:minExclusive .rdf:Property label} requires a [literal] {+Literal ?domain} to be greater than a given [value] {+Literal ?range}; [max exclusive] {=sh:maxExclusive .rdf:Property label} requires it to be less than a given [value] {+Literal ?range}.

Logical constraints combine shapes. [not] {=sh:not .rdf:Property label} requires a [value] {+Resource ?domain} not to conform to a given [shape] {+sh:Shape ?range}. [and] {=sh:and .rdf:Property label} requires a [value] {+Resource ?domain} to conform to all shapes in a given [list] {+rdf:List ?range}. [or] {=sh:or .rdf:Property label} requires it to conform to at least one; [exactly one] {=sh:xone .rdf:Property label} requires it to conform to exactly one.

Annotation properties document shapes. [severity] {=sh:severity .rdf:Property label} classifies violations — its [value] {+sh:Severity ?range} is one of [Violation] {=sh:Violation .sh:Severity label}, [Warning] {=sh:Warning .sh:Severity label}, or [Info] {=sh:Info .sh:Severity label}. [message] {=sh:message .rdf:Property label} provides human-readable [text] {+xsd:string ?range} for a violation. [default value] {=sh:defaultValue .rdf:Property label} suggests a [value] {+Resource ?range} for a [property] {+rdf:Property ?domain}. [deactivated] {=sh:deactivated .rdf:Property label} marks a [shape] {+sh:Shape ?domain} as temporarily ignored. [name] {=sh:name .rdf:Property label} gives a [property shape] {+sh:PropertyShape ?domain} a human-readable [label] {+xsd:string ?range}; [description] {=sh:description .rdf:Property label} provides explanatory [text] {+xsd:string ?range}. [order] {=sh:order .rdf:Property label} suggests display [sequence] {+xsd:decimal ?range} for [property shapes] {+sh:PropertyShape ?domain}; [group] {=sh:group .rdf:Property label} organizes them under a [label] {+xsd:string ?range}.

Constraint components are the machinery that validates. A [Constraint component] {=sh:ConstraintComponent .Class label} declares how a particular constraint works; each takes [Parameter] {=sh:Parameter .Class label} through the [parameter] {=sh:parameter .rdf:Property label} property. [Parameterizable] {=sh:Parameterizable .Class label} is the superclass of anything that can be parameterized — shapes and components alike. [Node kind] {=sh:NodeKind .Class label} enumerates the four node types; [Severity] {=sh:Severity .Class label} enumerates the three violation levels. [optional] {=sh:optional .rdf:Property label} marks a [parameter] {+sh:Parameter ?domain} as not required.

Validation produces reports. A [Validator] {=sh:Validator .Class label} is the engine that executes shapes. [qualified value shapes disjoint] {=sh:qualifiedValueShapesDisjoint .rdf:Property label} on a [shape] {+sh:Shape ?domain} requires that no single [value] {+Resource ?range} satisfy more than one qualified value shape. [conforms] {=sh:conforms .rdf:Property label} is the boolean verdict on a [Validation report] {+sh:ValidationReport ?domain} — true if no violations occurred. A [Validation report] {=sh:ValidationReport .Class label} collects the results; each [Validation result] {=sh:ValidationResult .Class label} describes a single failure. [result] {=sh:result .rdf:Property label} attaches a [result] {+sh:ValidationResult ?range} to a [report] {+sh:ValidationReport ?domain}. [result severity] {=sh:resultSeverity .rdf:Property label} classifies a [result] {+sh:ValidationResult ?domain} as a [severity] {+sh:Severity ?range} — violation, warning, or info. [result message] {=sh:resultMessage .rdf:Property label} provides the human-readable [text] {+xsd:string ?range} of a [result] {+sh:ValidationResult ?domain}.

## PROV-O

Until now this graph could only describe itself. PROV-O turns the walk outward — the vocabulary for recording the world as a graph: who did what to which thing, when and where, and why it matters. PROV-O is the core every IRI stands on — the primitives that agent-entity-activity systems subclass and subproperty their way into meaning. It borrows the OWL dialect for its edge cases, and OWL names its own universal: [Thing] {=owl:Thing .Class label} is the top class of that dialect — a [subclass] {+Resource ?subClassOf} of resource — which is why a range may point at it without naming any narrower kind.

Three classes are the starting points. [Entity] {=prov:Entity .Class label} is a thing — physical, digital, conceptual, real or imaginary — with some fixed aspects, never an [event] {+prov:InstantaneousEvent ?owl:disjointWith}. [Activity] {=prov:Activity .Class label} is something that occurs over a period of time and acts upon or with entities — consuming, transforming, generating them — never an [entity] {+prov:Entity ?owl:disjointWith} either. [Agent] {=prov:Agent .Class label} bears responsibility for an activity, an entity, or another agent — and never an [event] {+prov:InstantaneousEvent ?owl:disjointWith}. Between them all runs [InstantaneousEvent] {=prov:InstantaneousEvent .Class label}: the transitions — generation, usage, invalidation, start, end — that mark the world changing state.

## Agents

Agents come in three everyday shapes — [Person] {=prov:Person .Class label}, a [subclass] {+prov:Agent ?subClassOf}; [Organization] {=prov:Organization .Class label}, a [subclass] {+prov:Agent ?subClassOf}; [SoftwareAgent] {=prov:SoftwareAgent .Class label}, a subclass of a generic [agent] {+prov:Agent ?subClassOf}: people, institutions, running software.

## Relations

The world is then recorded through binary relations, each hanging somewhere under the influence umbrella. [used] {=prov:used .rdf:Property label} says an [activity] {+prov:Activity ?domain} consumed an [entity] {+prov:Entity ?range} — [qualified] {+prov:Usage ?prov:qualifiedForm} through [qualifiedUsage] {+prov:qualifiedUsage ?prov:qualifiedForm}, answering to [wasUsedBy] {prov:inverse}. [generated] {=prov:generated .rdf:Property label} flips it — an [activity] {+prov:Activity ?domain} produced an [entity] {+prov:Entity ?range}, a [subproperty] {+prov:influenced ?subPropertyOf}, answering to [wasGeneratedBy] {prov:inverse}, formally [inverse] {+prov:wasGeneratedBy ?owl:inverseOf}, [sharing] {+prov:Generation ?prov:sharesDefinitionWith} its definition with Generation — the expanded form naming its record class directly instead of qualifying through it. [wasGeneratedBy] {=prov:wasGeneratedBy .rdf:Property label} reads it from the entity's side — an [entity] {+prov:Entity ?domain} owes its being to an [activity] {+prov:Activity ?range}, a [subproperty] {+prov:wasInfluencedBy ?subPropertyOf}, [qualified] {+prov:Generation ?prov:qualifiedForm} through [qualifiedGeneration] {+prov:qualifiedGeneration ?prov:qualifiedForm}, [generated] {prov:inverse}. [invalidated] {=prov:invalidated .rdf:Property label} is the sunset — an [activity] {+prov:Activity ?domain} ended an [entity] {+prov:Entity ?range}, a [subproperty] {+prov:influenced ?subPropertyOf}, answering to [wasInvalidatedBy] {prov:inverse}, formally [inverse] {+prov:wasInvalidatedBy ?owl:inverseOf}, [sharing] {+prov:Invalidation ?prov:sharesDefinitionWith} its definition with Invalidation. [wasInvalidatedBy] {=prov:wasInvalidatedBy .rdf:Property label} — an [entity] {+prov:Entity ?domain} perished through an [activity] {+prov:Activity ?range}, a [subproperty] {+prov:wasInfluencedBy ?subPropertyOf}, [qualified] {+prov:Invalidation ?prov:qualifiedForm} through [qualifiedInvalidation] {+prov:qualifiedInvalidation ?prov:qualifiedForm}, [invalidated] {prov:inverse}.

[wasStartedBy] {=prov:wasStartedBy .rdf:Property label} — an [activity] {+prov:Activity ?domain} triggered by an [entity] {+prov:Entity ?range}, a [subproperty] {+prov:wasInfluencedBy ?subPropertyOf}, [qualified] {+prov:Start ?prov:qualifiedForm} through [qualifiedStart] {+prov:qualifiedStart ?prov:qualifiedForm}, [started] {prov:inverse}. [wasEndedBy] {=prov:wasEndedBy .rdf:Property label} — an [activity] {+prov:Activity ?domain} terminated by an [entity] {+prov:Entity ?range}, a [subproperty] {+prov:wasInfluencedBy ?subPropertyOf}, [qualified] {+prov:End ?prov:qualifiedForm} through [qualifiedEnd] {+prov:qualifiedEnd ?prov:qualifiedForm}, [ended] {prov:inverse}. [wasDerivedFrom] {=prov:wasDerivedFrom .rdf:Property label} is lineage — an [entity] {+prov:Entity ?domain} transformed out of another [entity] {+prov:Entity ?range}, a [subproperty] {+prov:wasInfluencedBy ?subPropertyOf}, [qualified] {+prov:Derivation ?prov:qualifiedForm} through [qualifiedDerivation] {+prov:qualifiedDerivation ?prov:qualifiedForm}, [hadDerivation] {prov:inverse}. [wasQuotedFrom] {=prov:wasQuotedFrom .rdf:Property label} repeats the words — an [entity] {+prov:Entity ?domain} copied from another [entity] {+prov:Entity ?range}, a [subproperty] {+prov:wasDerivedFrom ?subPropertyOf}, [qualified] {+prov:Quotation ?prov:qualifiedForm} through [qualifiedQuotation] {+prov:qualifiedQuotation ?prov:qualifiedForm}, [quotedAs] {prov:inverse}. [wasInformedBy] {=prov:wasInformedBy .rdf:Property label} is the whisper down the line — an [activity] {+prov:Activity ?domain} shaped by another [activity] {+prov:Activity ?range}, a [subproperty] {+prov:wasInfluencedBy ?subPropertyOf}, [qualified] {+prov:Communication ?prov:qualifiedForm} through [qualifiedCommunication] {+prov:qualifiedCommunication ?prov:qualifiedForm}, [informed] {prov:inverse}.

Responsibility gets its own relations. [wasAttributedTo] {=prov:wasAttributedTo .rdf:Property label} ascribes an [entity] {+prov:Entity ?domain} to an [agent] {+prov:Agent ?range} — a [subproperty] {+prov:wasInfluencedBy ?subPropertyOf}, [qualified] {+prov:Attribution ?prov:qualifiedForm} through [qualifiedAttribution] {+prov:qualifiedAttribution ?prov:qualifiedForm}, [contributed] {prov:inverse}. [wasAssociatedWith] {=prov:wasAssociatedWith .rdf:Property label} links an [activity] {+prov:Activity ?domain} to the [agent] {+prov:Agent ?range} who had a hand in it — a [subproperty] {+prov:wasInfluencedBy ?subPropertyOf}, [qualified] {+prov:Association ?prov:qualifiedForm} through [qualifiedAssociation] {+prov:qualifiedAssociation ?prov:qualifiedForm}, [wasAssociateFor] {prov:inverse}. [actedOnBehalfOf] {=prov:actedOnBehalfOf .rdf:Property label} delegates — an [agent] {+prov:Agent ?domain} acting for another [agent] {+prov:Agent ?range}, a [subproperty] {+prov:wasInfluencedBy ?subPropertyOf}, [qualified] {+prov:Delegation ?prov:qualifiedForm} through [qualifiedDelegation] {+prov:qualifiedDelegation ?prov:qualifiedForm}, [hadDelegate] {prov:inverse}. [atLocation] {=prov:atLocation .rdf:Property label} places things — tying any resource to a [location] {+prov:Location ?range}, [locationOf] {prov:inverse}, [sharing] {+prov:Location ?prov:sharesDefinitionWith} its definition with Location. And at the root sit two umbrellas: [wasInfluencedBy] {=prov:wasInfluencedBy .rdf:Property label} — the qualified umbrella, [qualified] {+prov:Influence ?prov:qualifiedForm} through [qualifiedInfluence] {+prov:qualifiedInfluence ?prov:qualifiedForm}, [influenced] {prov:inverse}, [sharing] {+prov:Influence ?prov:sharesDefinitionWith} its definition with Influence — and [influenced] {=prov:influenced .rdf:Property label}, its plain-language twin, [wasInfluencedBy] {prov:inverse}, formally [inverse] {+prov:wasInfluencedBy ?owl:inverseOf}, [sharing] {+prov:Influence ?prov:sharesDefinitionWith} the same definition.

Time brackets everything. [atTime] {=prov:atTime .rdf:Property label} stamps any [event] {+prov:InstantaneousEvent ?domain} with an [xsd:dateTime] {+xsd:dateTime ?range} — and the four concrete stamps are its [unqualified] {+prov:endedAtTime ?prov:unqualifiedForm}, [unqualified] {+prov:generatedAtTime ?prov:unqualifiedForm}, [unqualified] {+prov:invalidatedAtTime ?prov:unqualifiedForm} and [unqualified] {+prov:startedAtTime ?prov:unqualifiedForm} forms, [sharing] {+prov:InstantaneousEvent ?prov:sharesDefinitionWith} their definition with the event itself. [startedAtTime] {=prov:startedAtTime .rdf:Property label} brackets an [activity] {+prov:Activity ?domain} at an [xsd:dateTime] {+xsd:dateTime ?range} — [qualified] {+prov:atTime ?prov:qualifiedForm} through atTime and [Start] {+prov:Start ?prov:qualifiedForm}. [endedAtTime] {=prov:endedAtTime .rdf:Property label} closes it — an [activity] {+prov:Activity ?domain} at an [xsd:dateTime] {+xsd:dateTime ?range}, [qualified] {+prov:atTime ?prov:qualifiedForm} through atTime and [End] {+prov:End ?prov:qualifiedForm}. [generatedAtTime] {=prov:generatedAtTime .rdf:Property label} marks an [entity] {+prov:Entity ?domain} coming into being at an [xsd:dateTime] {+xsd:dateTime ?range} — [qualified] {+prov:atTime ?prov:qualifiedForm} through atTime and [Generation] {+prov:Generation ?prov:qualifiedForm}. [invalidatedAtTime] {=prov:invalidatedAtTime .rdf:Property label} marks an [entity] {+prov:Entity ?domain} perishing at an [xsd:dateTime] {+xsd:dateTime ?range} — [qualified] {+prov:atTime ?prov:qualifiedForm} through atTime and [Invalidation] {+prov:Invalidation ?prov:qualifiedForm}.

Binary relations say that something happened; the qualified pattern says how. [Influence] {=prov:Influence .Class label} is the capacity of an entity, activity or agent to affect another — its unqualified form being [wasInfluencedBy] {+prov:wasInfluencedBy ?prov:unqualifiedForm}. Three families qualify it: [EntityInfluence] {=prov:EntityInfluence .Class label}, a subclass of an [influence] {+prov:Influence ?subClassOf}; [ActivityInfluence] {=prov:ActivityInfluence .Class label} — [disjoint] {+prov:EntityInfluence ?owl:disjointWith} from its entity cousin — a [subclass] {+prov:Influence ?subClassOf}; [AgentInfluence] {=prov:AgentInfluence .Class label}, a [subclass] {+prov:Influence ?subClassOf}: entity-, activity- and agent-side influence. Inside each record the participants are named by [entity] {=prov:entity .rdf:Property label} — an [entity] {+prov:EntityInfluence ?domain} pointing to an [entity] {+prov:Entity ?range}, a [subproperty] {+prov:influencer ?subPropertyOf}, [entityOfInfluence] {prov:inverse}; [activity] {=prov:activity .rdf:Property label} — an [activity] {+prov:ActivityInfluence ?domain} pointing to an [activity] {+prov:Activity ?range}, a [subproperty] {+prov:influencer ?subPropertyOf}, [activityOfInfluence] {prov:inverse}; [agent] {=prov:agent .rdf:Property label} — an [agent] {+prov:AgentInfluence ?domain} pointing to an [agent] {+prov:Agent ?range}, a [subproperty] {+prov:influencer ?subPropertyOf}, [agentOfInfluence] {prov:inverse}; and [influencer] {=prov:influencer .rdf:Property label}, the shared pointer any [influence] {+prov:Influence ?domain} aims at a [thing] {+owl:Thing ?range}, [hadInfluence] {prov:inverse}. [hadActivity] {=prov:hadActivity .rdf:Property label} hangs an [activity] {+prov:Activity ?range} on any [influence] {+prov:Influence ?domain}, [wasActivityOfInfluence] {prov:inverse}, [sharing] {+prov:Activity ?prov:sharesDefinitionWith} its definition with Activity. [hadRole] {=prov:hadRole .rdf:Property label} hangs a [role] {+prov:Role ?range} on any [influence] {+prov:Influence ?domain}, [wasRoleIn] {prov:inverse}, [sharing] {+prov:Role ?prov:sharesDefinitionWith} its definition with Role.

The records themselves form a small taxonomy. On the entity side: [Usage] {=prov:Usage .Class label} — an [entity] {+prov:EntityInfluence ?subClassOf} and an [event] {+prov:InstantaneousEvent ?subClassOf}, [unqualified] {+prov:used ?prov:unqualifiedForm}; [Generation] {=prov:Generation .Class label} — an [activity] {+prov:ActivityInfluence ?subClassOf} and an [event] {+prov:InstantaneousEvent ?subClassOf}, [unqualified] {+prov:wasGeneratedBy ?prov:unqualifiedForm}; [Invalidation] {=prov:Invalidation .Class label} — an [activity] {+prov:ActivityInfluence ?subClassOf} and an [event] {+prov:InstantaneousEvent ?subClassOf}, [unqualified] {+prov:wasInvalidatedBy ?prov:unqualifiedForm}; [Derivation] {=prov:Derivation .Class label} — an [entity] {+prov:EntityInfluence ?subClassOf}, [unqualified] {+prov:wasDerivedFrom ?prov:unqualifiedForm}; [Start] {=prov:Start .Class label} — an [entity] {+prov:EntityInfluence ?subClassOf} and an [event] {+prov:InstantaneousEvent ?subClassOf}, [unqualified] {+prov:wasStartedBy ?prov:unqualifiedForm}; [End] {=prov:End .Class label} — an [entity] {+prov:EntityInfluence ?subClassOf} and an [event] {+prov:InstantaneousEvent ?subClassOf}, [unqualified] {+prov:wasEndedBy ?prov:unqualifiedForm}. Three derivations specialize further: [Revision] {=prov:Revision .Class label} — a [derivation] {+prov:Derivation ?subClassOf}, [unqualified] {+prov:wasRevisionOf ?prov:unqualifiedForm}; [Quotation] {=prov:Quotation .Class label} — a [derivation] {+prov:Derivation ?subClassOf}, [unqualified] {+prov:wasQuotedFrom ?prov:unqualifiedForm}; [PrimarySource] {=prov:PrimarySource .Class label} — a [derivation] {+prov:Derivation ?subClassOf}, [unqualified] {+prov:hadPrimarySource ?prov:unqualifiedForm}. And responsibility records: [Attribution] {=prov:Attribution .Class label} — an [agent] {+prov:AgentInfluence ?subClassOf}, [unqualified] {+prov:wasAttributedTo ?prov:unqualifiedForm}; [Association] {=prov:Association .Class label} — an [agent] {+prov:AgentInfluence ?subClassOf}, [unqualified] {+prov:wasAssociatedWith ?prov:unqualifiedForm}; [Delegation] {=prov:Delegation .Class label} — an [agent] {+prov:AgentInfluence ?subClassOf}, [unqualified] {+prov:actedOnBehalfOf ?prov:unqualifiedForm}; [Communication] {=prov:Communication .Class label} — an [activity] {+prov:ActivityInfluence ?subClassOf}, [unqualified] {+prov:wasInformedBy ?prov:unqualifiedForm}.

Each binary relation has its qualified counterpart — a subproperty of [qualifiedInfluence] {=prov:qualifiedInfluence .rdf:Property label}, which itself only [ranges] {+prov:Influence ?range} over Influence, [qualifiedInfluenceOf] {prov:inverse}, [unqualified] {+prov:wasInfluencedBy ?prov:unqualifiedForm}, [sharing] {+prov:Influence ?prov:sharesDefinitionWith} its definition with Influence. [qualifiedUsage] {=prov:qualifiedUsage .rdf:Property label} — a [subproperty] {+prov:qualifiedInfluence ?subPropertyOf} from an [activity] {+prov:Activity ?domain} to a [usage] {+prov:Usage ?range}, [qualifiedUsingActivity] {prov:inverse}, [unqualified] {+prov:used ?prov:unqualifiedForm}, [sharing] {+prov:Usage ?prov:sharesDefinitionWith}. [qualifiedGeneration] {=prov:qualifiedGeneration .rdf:Property label} — a [subproperty] {+prov:qualifiedInfluence ?subPropertyOf} from an [entity] {+prov:Entity ?domain} to a [generation] {+prov:Generation ?range}, [qualifiedGenerationOf] {prov:inverse}, [unqualified] {+prov:wasGeneratedBy ?prov:unqualifiedForm}, [sharing] {+prov:Generation ?prov:sharesDefinitionWith}. [qualifiedInvalidation] {=prov:qualifiedInvalidation .rdf:Property label} — a [subproperty] {+prov:qualifiedInfluence ?subPropertyOf} from an [entity] {+prov:Entity ?domain} to an [invalidation] {+prov:Invalidation ?range}, [qualifiedInvalidationOf] {prov:inverse}, [unqualified] {+prov:wasInvalidatedBy ?prov:unqualifiedForm}, [sharing] {+prov:Invalidation ?prov:sharesDefinitionWith}. [qualifiedStart] {=prov:qualifiedStart .rdf:Property label} — a [subproperty] {+prov:qualifiedInfluence ?subPropertyOf} from an [activity] {+prov:Activity ?domain} to a [start] {+prov:Start ?range}, [qualifiedStartOf] {prov:inverse}, [unqualified] {+prov:wasStartedBy ?prov:unqualifiedForm}, [sharing] {+prov:Start ?prov:sharesDefinitionWith}. [qualifiedEnd] {=prov:qualifiedEnd .rdf:Property label} — a [subproperty] {+prov:qualifiedInfluence ?subPropertyOf} from an [activity] {+prov:Activity ?domain} to an [end] {+prov:End ?range}, [qualifiedEndOf] {prov:inverse}, [unqualified] {+prov:wasEndedBy ?prov:unqualifiedForm}, [sharing] {+prov:End ?prov:sharesDefinitionWith}. [qualifiedCommunication] {=prov:qualifiedCommunication .rdf:Property label} — a [subproperty] {+prov:qualifiedInfluence ?subPropertyOf} from an [activity] {+prov:Activity ?domain} to a [communication] {+prov:Communication ?range}, [qualifiedCommunicationOf] {prov:inverse}, [qualified] {+prov:Communication ?prov:qualifiedForm}, [sharing] {+prov:Communication ?prov:sharesDefinitionWith}. [qualifiedDerivation] {=prov:qualifiedDerivation .rdf:Property label} — a [subproperty] {+prov:qualifiedInfluence ?subPropertyOf} from an [entity] {+prov:Entity ?domain} to a [derivation] {+prov:Derivation ?range}, [qualifiedDerivationOf] {prov:inverse}, [unqualified] {+prov:wasDerivedFrom ?prov:unqualifiedForm}, [sharing] {+prov:Derivation ?prov:sharesDefinitionWith}. [qualifiedRevision] {=prov:qualifiedRevision .rdf:Property label} — a [subproperty] {+prov:qualifiedInfluence ?subPropertyOf} from an [entity] {+prov:Entity ?domain} to a [revision] {+prov:Revision ?range}, [revisedEntity] {prov:inverse}, [unqualified] {+prov:wasRevisionOf ?prov:unqualifiedForm}, [sharing] {+prov:Revision ?prov:sharesDefinitionWith}. [qualifiedQuotation] {=prov:qualifiedQuotation .rdf:Property label} — a [subproperty] {+prov:qualifiedInfluence ?subPropertyOf} from an [entity] {+prov:Entity ?domain} to a [quotation] {+prov:Quotation ?range}, [qualifiedQuotationOf] {prov:inverse}, [unqualified] {+prov:wasQuotedFrom ?prov:unqualifiedForm}, [sharing] {+prov:Quotation ?prov:sharesDefinitionWith}. [qualifiedPrimarySource] {=prov:qualifiedPrimarySource .rdf:Property label} — a [subproperty] {+prov:qualifiedInfluence ?subPropertyOf} from an [entity] {+prov:Entity ?domain} to a [primary source] {+prov:PrimarySource ?range}, [qualifiedSourceOf] {prov:inverse}, [unqualified] {+prov:hadPrimarySource ?prov:unqualifiedForm}, [sharing] {+prov:PrimarySource ?prov:sharesDefinitionWith}. [qualifiedAttribution] {=prov:qualifiedAttribution .rdf:Property label} — a [subproperty] {+prov:qualifiedInfluence ?subPropertyOf} from an [entity] {+prov:Entity ?domain} to an [attribution] {+prov:Attribution ?range}, [qualifiedAttributionOf] {prov:inverse}, [unqualified] {+prov:wasAttributedTo ?prov:unqualifiedForm}, [sharing] {+prov:Attribution ?prov:sharesDefinitionWith}. [qualifiedAssociation] {=prov:qualifiedAssociation .rdf:Property label} — a [subproperty] {+prov:qualifiedInfluence ?subPropertyOf} from an [activity] {+prov:Activity ?domain} to an [association] {+prov:Association ?range}, [qualifiedAssociationOf] {prov:inverse}, [unqualified] {+prov:wasAssociatedWith ?prov:unqualifiedForm}, [sharing] {+prov:Association ?prov:sharesDefinitionWith}. [qualifiedDelegation] {=prov:qualifiedDelegation .rdf:Property label} — a [subproperty] {+prov:qualifiedInfluence ?subPropertyOf} from an [agent] {+prov:Agent ?domain} to a [delegation] {+prov:Delegation ?range}, [qualifiedDelegationOf] {prov:inverse}, [unqualified] {+prov:actedOnBehalfOf ?prov:unqualifiedForm}, [sharing] {+prov:Delegation ?prov:sharesDefinitionWith}.

Two relations handle identity across descriptions. [alternateOf] {=prov:alternateOf .rdf:Property label} says two [entities] present aspects of the same thing — an [entity] {+prov:Entity ?domain} and another [entity] {+prov:Entity ?range}, [alternateOf] {prov:inverse}, [seeAlso] {+prov:specializationOf ?seeAlso}. [specializationOf] {=prov:specializationOf .rdf:Property label} narrows it — an [entity] {+prov:Entity ?domain} sharing all aspects of a more general [entity] {+prov:Entity ?range}, a [subproperty] {+prov:alternateOf ?subPropertyOf}, [generalizationOf] {prov:inverse}, [seeAlso] {+prov:alternateOf ?seeAlso}. And the derivation family deepens: [wasRevisionOf] {=prov:wasRevisionOf .rdf:Property label} — an [entity] {+prov:Entity ?domain} revised from another [entity] {+prov:Entity ?range}, a [subproperty] {+prov:wasDerivedFrom ?subPropertyOf}, [qualified] {+prov:Revision ?prov:qualifiedForm} through [qualifiedRevision] {+prov:qualifiedRevision ?prov:qualifiedForm}, [hadRevision] {prov:inverse}; [hadPrimarySource] {=prov:hadPrimarySource .rdf:Property label} — an [entity] {+prov:Entity ?domain} grounded in a [primary source] {+prov:Entity ?range}, a [subproperty] {+prov:wasDerivedFrom ?subPropertyOf}, [qualified] {+prov:PrimarySource ?prov:qualifiedForm} through [qualifiedPrimarySource] {+prov:qualifiedPrimarySource ?prov:qualifiedForm}, [wasPrimarySourceOf] {prov:inverse}. [hadUsage] {=prov:hadUsage .rdf:Property label} reaches back from a [derivation] {+prov:Derivation ?domain} to a [usage] {+prov:Usage ?range}, [wasUsedInDerivation] {prov:inverse}, [sharing] {+prov:Usage ?prov:sharesDefinitionWith}. [hadGeneration] {=prov:hadGeneration .rdf:Property label} reaches back from a [derivation] {+prov:Derivation ?domain} to a [generation] {+prov:Generation ?range}, [generatedAsDerivation] {prov:inverse}, [sharing] {+prov:Generation ?prov:sharesDefinitionWith}.

### Collection Types

Collections gather, plans guide, roles explain. [Collection] {=prov:Collection .Class label} is an [entity] {+prov:Entity ?subClassOf} with members. [hadMember] {=prov:hadMember .rdf:Property !prov:sharesDefinitionWith label} ties a [collection] {+prov:Collection ?domain} to an [entity] {+prov:Entity ?range}, a [subproperty] {+prov:wasInfluencedBy ?subPropertyOf}, [wasMemberOf] {prov:inverse}. 

[EmptyCollection] {=prov:EmptyCollection .Class label @en} is a [collection] {+prov:Collection ?subClassOf} with none.

[Bundle] {=prov:Bundle .Class label} is an [entity] {+prov:Entity ?subClassOf} that bundles provenance descriptions — provenance of provenance;  [Plan] {=prov:Plan .Class label} is an [entity] {+prov:Entity ?subClassOf} describing intended steps; [Role] {=prov:Role .Class label} is the function an entity or agent plays; [Location] {=prov:Location .Class label} is anywhere a thing can be — coordinates, addresses, rows. [hadPlan] {=prov:hadPlan .rdf:Property label} ties an [association] {+prov:Association ?domain} to its [plan] {+prov:Plan ?range}, [wasPlanOf] {prov:inverse}, [sharing] {+prov:Plan ?prov:sharesDefinitionWith}.

## Shapes

But a knowledge system should do more than hold facts — it should *evaluate* them. This is the SHACL stratum, a second ring hooked onto the first from outside. It borrows `sh:NodeShape` and `sh:PropertyShape` from the SHACL vocabulary — those classes are not re-proved here, they rest on the same seed through the SHACL specification — and it turns the naming principle into a rule. A name is not optional courtesy; it is what makes a node reachable. So the **Mandatory Label** {=walk:mandatoryLabel .sh:PropertyShape label} rule expects exactly [1] {sh:minCount sh:maxCount ^^xsd:integer} [label] {+label ?sh:path} on a node. It would render as *label* {sh:name} in the evaluated record or else it reports an [informational] {+sh:Info ?sh:severity} message: `Label is required for {$focusNode}` {sh:message}. The severity is informational rather than fatal because the bootstrap is forgiving — a missing name is a warning, not a collapse. Understanding may follow naming: the **Optional comment** {=walk:optionalComment .sh:PropertyShape label} rule reads an optional [comment] {+comment ?sh:path} if present, never demanding it. It would render as *comment* {sh:name} in the records. 

To be listed as **Classes** {=walk:Classes .sh:NodeShape label} record a [class] {+Class ?sh:targetClass} — specimens: a [labeled class] {+walk:specimen/labeledClass ?walk:specimen} and an [unlabeled class] {+walk:specimen/unlabeledClass ?walk:specimen} that should fail — must have a **label** {+walk:mandatoryLabel ?sh:property} and may carry a minimal contextual **comment** {+walk:optionalComment ?sh:property} — a class without a name is a category error waiting to happen. The same courtesy extends to the kinds of values: the [Datatypes] {=walk:rdfs/Datatypes .sh:NodeShape label} gathers every [datatype] {+Datatype ?sh:targetClass} — specimens: a [named datatype] {+walk:specimen/namedDatatype ?walk:specimen} and an [unnamed datatype] {+walk:specimen/unnamedDatatype ?walk:specimen} that should fail — that has a **label** {+walk:mandatoryLabel ?sh:property}, because a datatype without a name can't be documented for users.

These rules are gathered into shapes that target whole kinds. **Properties** {=walk:rdf/Properties .sh:NodeShape label} lists every [property] {+rdf:Property ?sh:targetClass} — specimens: a [labeled property] {+walk:specimen/labeledProperty ?walk:specimen} and an [unlabeled property] {+walk:specimen/unlabeledProperty ?walk:specimen} that should fail — that has a mandatory *label* {+walk:mandatoryLabel ?sh:property} and may carry an optional *comment* {+walk:optionalComment ?sh:property} — for an unnamed predicate is a verb without a subject. Also we would check if *domain* {+walk:optionalDomain ?sh:property sh:name} and *range* {+walk:optionalRange ?sh:property sh:name} is present. **Optional domain** {=walk:optionalDomain .sh:PropertyShape label} rule reads an optional [domain] {+domain ?sh:path} if present, never demanding it — and when present its [value] {+Class ?sh:class} must be a class.  **Optional range** {=walk:optionalRange .sh:PropertyShape label} rule reads an optional [range] {+range ?sh:path} if present — and when present its [value] {+Class ?sh:class} must be a class.

Every shape may carry worked examples a reader — or the workbench — can replay. A [specimen] {=walk:Specimen .Class label} is a small dataset kept beside its shape. A [shape] {+sh:NodeShape ?domain} names its specimens through [specimen] {=walk:specimen .rdf:Property label}, a [shape] {+sh:NodeShape ?domain} pointing to a [specimen] {+walk:Specimen ?range}; and the specimen states its expectations through [expected record] {=walk:expectedRecord .rdf:Property label} — a [specimen] {+walk:Specimen ?domain} whose extracted [record] {+xsd:string ?range} should appear — and through [expected violation] {=walk:expectedViolation .rdf:Property label} — a [specimen] {+walk:Specimen ?domain} whose [message] {+xsd:string ?range} should be reported.

**Labeled class** {=walk:specimen/labeledClass .walk:Specimen label}
The specimen extracts `{"label":"Labeled class"}` {walk:expectedRecord}.
~~~md {prov:value}
[Labeled class] {=https://mdld.js.org/ontologies/walk/spec/ .Class label}
~~~

**Unlabeled class** {=walk:specimen/unlabeledClass .walk:Specimen label}
The specimen reports `Label is required for` {walk:expectedViolation}.
~~~md {prov:value}
[Spec class] {=https://mdld.js.org/ontologies/walk/spec/clsBad .Class}
~~~

**Named datatype** {=walk:specimen/namedDatatype .walk:Specimen label}
The specimen extracts `{"label":"Spec datatype"}` {walk:expectedRecord}.
~~~md {prov:value}
[Spec datatype] {=https://mdld.js.org/ontologies/walk/spec/dtDoc1 .Datatype label}
~~~

**Unnamed datatype** {=walk:specimen/unnamedDatatype .walk:Specimen label}
The specimen reports `Label is required for` {walk:expectedViolation}.
~~~md {prov:value}
[Spec datatype] {=https://mdld.js.org/ontologies/walk/spec/dtBad .Datatype}
~~~

**Labeled property** {=walk:specimen/labeledProperty .walk:Specimen label}
The specimen extracts `{"label":"Spec property"}` {walk:expectedRecord}.
~~~md {prov:value}
[Spec property] {=https://mdld.js.org/ontologies/walk/spec/pDoc1 .rdf:Property label}
~~~

**Unlabeled property** {=walk:specimen/unlabeledProperty .walk:Specimen label}
The specimen reports `Label is required for` {walk:expectedViolation}.
~~~md {prov:value}
[Spec property] {=https://mdld.js.org/ontologies/walk/spec/pBad .rdf:Property}
~~~

### Statements

A reified claim must have all three legs, or it is not a claim at all. To be listed in reified **Statements** {=walk:Statements .sh:NodeShape label} list a [statement] {+rdf:Statement ?sh:targetClass} — a reified claim, with specimens a [whole claim] {+walk:specimen/wholeClaim ?walk:specimen} and a [one-legged claim] {+walk:specimen/oneLeggedClaim ?walk:specimen} that should fail — carries exactly one *subject* {+walk:rdf/StatementSubject ?sh:property sh:name}, exactly one *predicate* {+walk:rdf/StatementPredicate ?sh:property sh:name}, and exactly one *object* {+walk:rdf/StatementObject ?sh:property sh:name}. A statement missing any leg isn't a statement — it's a rumor. The **Statement Subject** {=walk:rdf/StatementSubject .sh:PropertyShape label} rule expects exactly [1] {sh:minCount sh:maxCount ^^xsd:integer} [subject] {+rdf:subject ?sh:path} or it reports `Statement "{$focusNode}" is missing subject` {sh:message}. The **Statement Predicate** {=walk:rdf/StatementPredicate .sh:PropertyShape label} rule expects exactly [1] {sh:minCount sh:maxCount ^^xsd:integer} [predicate] {+rdf:predicate ?sh:path} or it reports `Statement "{$focusNode}" is missing predicate` {sh:message}. The **Statement Object** {=walk:rdf/StatementObject .sh:PropertyShape label} rule expects exactly [1] {sh:minCount sh:maxCount ^^xsd:integer} [object] {+rdf:object ?sh:path} or it reports `Statement "{$focusNode}" is missing object` {sh:message}. And a list-cell must be a proper cell: the [RDF List Shape] {=walk:rdf/ListShape .sh:NodeShape label} targets every [list cell] {+rdf:first ?sh:targetSubjectsOf} — a node that *is* the subject of `rdf:first`, with specimens a [proper list] {+walk:specimen/properList ?walk:specimen} and a [restless cell] {+walk:specimen/restlessCell ?walk:specimen} that should fail — which holds exactly one **item** {+walk:rdf/ListItem ?sh:property sh:name} and exactly one **rest** {+walk:rdf/ListRest ?sh:property sh:name} pointing onward. `rdf:nil` terminates the chain and is never a subject of `rdf:first`, so it is correctly never targeted — the base case is exempt from the rule that governs the steps. `List item — {$focusNode}` {=walk:rdf/ListItem .sh:PropertyShape sh:name} expects exactly [1] {sh:minCount sh:maxCount ^^xsd:integer} [first] {+rdf:first ?sh:path}. `List rest — {$focusNode} missing {$path}` {=walk:rdf/ListRest .sh:PropertyShape sh:message} expects exactly [1] {sh:minCount sh:maxCount ^^xsd:integer} [rest] {+rdf:rest ?sh:path}.

**Whole claim** {=walk:specimen/wholeClaim .walk:Specimen label}
The specimen extracts `{"subject":"https://mdld.js.org/ontologies/walk/spec/agDoc3"}` {walk:expectedRecord}.
~~~md {prov:value}
[spec] <https://mdld.js.org/ontologies/walk/spec/>
[Spec agent] {=spec:agDoc3 .prov:Agent label}
[Spec claim] {=spec:claimDoc1 .rdf:Statement label}
[agent] {+spec:agDoc3 ?rdf:subject}
[used] {+prov:used ?rdf:predicate}
[agent] {+spec:agDoc3 ?rdf:object}
~~~

**One-legged claim** {=walk:specimen/oneLeggedClaim .walk:Specimen label}
The specimen reports `is missing predicate` {walk:expectedViolation}.
~~~md {prov:value}
[spec] <https://mdld.js.org/ontologies/walk/spec/>
[Spec agent] {=spec:agDoc4 .prov:Agent label}
[Spec claim] {=spec:claimBad .rdf:Statement label}
[agent] {+spec:agDoc4 ?rdf:subject}
~~~

**Proper list** {=walk:specimen/properList .walk:Specimen label}
The specimen extracts `{"item":"https://mdld.js.org/ontologies/walk/spec/itemDoc1"}` {walk:expectedRecord}.
~~~md {prov:value}
[spec] <https://mdld.js.org/ontologies/walk/spec/>
[Spec item] {=spec:itemDoc1 .prov:Entity label}
[List cell] {=spec:cellDoc1 .rdf:List label}
[item] {+spec:itemDoc1 ?rdf:first}
[end] {+rdf:nil ?rdf:rest}
~~~

**Restless cell** {=walk:specimen/restlessCell .walk:Specimen label}
The specimen reports `List rest` {walk:expectedViolation}.
~~~md {prov:value}
[spec] <https://mdld.js.org/ontologies/walk/spec/>
[Spec item] {=spec:itemDoc2 .prov:Entity label}
[List cell] {=spec:cellBad .rdf:List label}
[item] {+spec:itemDoc2 ?rdf:first}
~~~

### Entities {=walk:prov/Entities .sh:NodeShape label}

Every [entity] {+prov:Entity ?sh:targetClass} may carry a generic **value** {+walk:prov/EntityValue ?sh:property sh:name}, a **generatedAt** {+walk:prov/EntityGeneratedAt ?sh:property sh:name} time it was created, **invalidatedAt** {+walk:prov/EntityInvalidatedAt ?sh:property sh:name} time it was removed/destroyed/invalidated, **derivedFrom** {+walk:prov/EntityDerivedFrom ?sh:property sh:name} source entity, **revisionOf** {+walk:prov/EntityRevisionOf ?sh:property sh:name} previous version, **quotedFrom** {+walk:prov/EntityQuotedFrom ?sh:property sh:name} original source, **primarySource** {+walk:prov/EntityPrimarySource ?sh:property sh:name} original source, **alternateOf** {+walk:prov/EntityAlternateOf ?sh:property sh:name} alternative version, **specializationOf** {+walk:prov/EntitySpecializationOf ?sh:property sh:name} more specific version, **attributedTo** {+walk:prov/EntityAttributedTo ?sh:property sh:name} agent, **generatedBy** {+walk:prov/EntityGeneratedBy ?sh:property sh:name} activity, **invalidatedBy** {+walk:prov/EntityInvalidatedBy ?sh:property sh:name} activity, **influencedBy** {+walk:prov/EntityInfluencedBy ?sh:property sh:name} activity, or **location** {+walk:prov/EntityLocation ?sh:property sh:name} it may be found. Its specimens — worked examples the workbench replays — are a [dated entity] {+walk:specimen/datedEntity ?walk:specimen} and a [mis-derived entity] {+walk:specimen/misDerivedEntity ?walk:specimen} that should fail.

**Entity value** {=walk:prov/EntityValue .sh:PropertyShape label} shape reads a [value] {=prov:value .rdf:Property label ?sh:path} of an [entity] {+prov:Entity ?domain} - the plain slot carrying a literal worth quoting.
**Generated At** {=walk:prov/EntityGeneratedAt .sh:PropertyShape label} rule states that [generated at] {+prov:generatedAtTime ?sh:path} must be [dateTime] {+xsd:dateTime ?sh:datatype} and would *warn* {+sh:Warning ?sh:severity} if violated: `Generated at on "{$focusNode}" entity is not dateTime` {sh:message}. 
**Invalidated At** {=walk:prov/EntityInvalidatedAt .sh:PropertyShape label} rule states that [invalidated at] {+prov:invalidatedAtTime ?sh:path} must be [dateTime] {+xsd:dateTime ?sh:datatype} and would *warn* {+sh:Warning ?sh:severity} if violated: `Invalidated at on "{$focusNode}" entity is not dateTime` {sh:message}. 
**Was Derived From** {=walk:prov/EntityDerivedFrom .sh:PropertyShape label} rule states that the object of [derived from] {+prov:wasDerivedFrom ?sh:path} relation must be an [entity] {+prov:Entity ?sh:class}. Would report a *warning* {+sh:Warning ?sh:severity}: `Derived from not an entity` {sh:message} if violated.
**Was Revision Of** {=walk:prov/EntityRevisionOf .sh:PropertyShape label} rule states that the object of [revision of] {+prov:wasRevisionOf ?sh:path} relation must be an [entity] {+prov:Entity ?sh:class}. `Revision of on "{$focusNode}" entity is not an entity` {sh:message}
**Was Quoted From** {=walk:prov/EntityQuotedFrom .sh:PropertyShape label} rule expects the object of [quoted from] {+prov:wasQuotedFrom ?sh:path} relation to be an [entity] {+prov:Entity ?sh:class}. `Quoted from on "{$focusNode}" entity is not an entity` {sh:message}
**Had Primary Source** {=walk:prov/EntityPrimarySource .sh:PropertyShape label} rule expects the object of [primary source] {+prov:hadPrimarySource ?sh:path} relation to be an [entity] {+prov:Entity ?sh:class}. `Primary source on "{$focusNode}" entity is not an entity` {sh:message}
**Was Alternate Of** {=walk:prov/EntityAlternateOf .sh:PropertyShape sh:message} rule  expects the object of [alternate of] {+prov:alternateOf ?sh:path} relation to be an [entity] {+prov:Entity ?sh:class}. `Alternate of on "{$focusNode}" entity is not an entity` {sh:message}
**Was Specialization Of** {=walk:prov/EntitySpecializationOf .sh:PropertyShape sh:message} rule expects the object of [specialization of] {+prov:specializationOf ?sh:path} relation to be an [entity] {+prov:Entity ?sh:class}. `Specialization of on "{$focusNode}" entity is not an entity` {sh:message}
**Was Attributed To** {=walk:prov/EntityAttributedTo .sh:PropertyShape sh:message} rule expects the object of [attributed to] {+prov:wasAttributedTo ?sh:path} relation to be an [agent] {+prov:Agent ?sh:class}. Reports `Was Attributed To not an agent` {sh:message} if violated.
**Was Generated By** {=walk:prov/EntityGeneratedBy .sh:PropertyShape sh:message} rule expects the object of [generated by] {+prov:wasGeneratedBy ?sh:path} relation to be an [activity] {+prov:Activity ?sh:class}. Reports `Was Generated By on "{$focusNode}" entity is not an activity` {sh:message} if violated.
**Was Invalidated By** {=walk:prov/EntityInvalidatedBy .sh:PropertyShape sh:message} rule expects the object of [invalidated by] {+prov:wasInvalidatedBy ?sh:path} relation to be an [activity] {+prov:Activity ?sh:class}. Reports `Was Invalidated By on "{$focusNode}" entity is not an activity` {sh:message} if violated.
**Was Influenced By** {=walk:prov/EntityInfluencedBy .sh:PropertyShape label} rule expects the object of [influenced by] {+prov:wasInfluencedBy ?sh:path} relation to be an [agent] or an [activity], as listed in the agent-or-activity [options] {+walk:prov/agentOrActivity ?sh:or}. Reports `Was Influenced By on "{$focusNode}" entity is not an agent or activity` {sh:message} if violated.
**At Location** {=walk:prov/EntityLocation .sh:PropertyShape label} Our [location] {+prov:atLocation ?sh:path} must be a [location] {+prov:Location ?sh:class}. Reports `Location of the entity "{$focusNode}" is not a location` {sh:message} if violated.

**Dated entity** {=walk:specimen/datedEntity .walk:Specimen label}
The specimen extracts `{"generatedAt":"2024-06-01T02:30:00.000Z"}` {walk:expectedRecord}.
~~~md {prov:value}
[spec] <https://mdld.js.org/ontologies/walk/spec/>
[Spec entity] {=spec:entDoc1 .prov:Entity label}
`2024-06-01T09:30:00` {prov:generatedAtTime ^^xsd:dateTime}
~~~

**Mis-derived entity** {=walk:specimen/misDerivedEntity .walk:Specimen label}
The specimen reports `Derived from not an entity` {walk:expectedViolation}.
~~~md {prov:value}
[spec] <https://mdld.js.org/ontologies/walk/spec/>
[Spec agent] {=spec:agentDoc1 .prov:Agent label}
[Spec entity] {=spec:entBad1 .prov:Entity label}
[agent] {+spec:agentDoc1 ?prov:wasDerivedFrom}
~~~

### Agents {=walk:prov/Agents .sh:NodeShape label}

Every [agent] {+prov:Agent ?sh:targetClass} may carry **actedOnBehalfOf** {+walk:prov/AgentActedOnBehalfOf ?sh:property sh:name}, **influencedBy** {+walk:prov/AgentInfluencedBy ?sh:property sh:name}, or **location** {+walk:prov/AgentLocation ?sh:property sh:name}. Its specimens — worked examples the workbench replays — are a [park-side agent] {+walk:specimen/parkAgent ?walk:specimen} and a [misplaced agent] {+walk:specimen/misplacedAgent ?walk:specimen} that should fail.

**Acted On Behalf Of** {=walk:prov/AgentActedOnBehalfOf .sh:PropertyShape label} rule expects the [acted on behalf of] {+prov:actedOnBehalfOf ?sh:path} relation object to be an [agent] {+prov:Agent ?sh:class}. `Agent {$focusNode} acted on behalf of not an agent` {sh:message}

**Influenced By** {=walk:prov/AgentInfluencedBy .sh:PropertyShape label} rule expects the [influenced by] {+prov:wasInfluencedBy ?sh:path} relation object to be an [agent] {+prov:Agent ?sh:class}. `Agent {$focusNode} influenced by not an agent` {sh:message}

**Location** {=walk:prov/AgentLocation .sh:PropertyShape label} rule expects the [location] {+prov:atLocation ?sh:path} relation object to be a [location] {+prov:Location ?sh:class}. `Agent {$focusNode} location is not a location` {sh:message}

**Park-side agent** {=walk:specimen/parkAgent .walk:Specimen label}
The specimen extracts `{"location":"https://mdld.js.org/ontologies/walk/spec/park"}` {walk:expectedRecord}.
~~~md {prov:value}
[spec] <https://mdld.js.org/ontologies/walk/spec/>
[Spec park] {=spec:park .prov:Location label}
[Spec agent] {=spec:agent1 .prov:Agent label}
[park] {+spec:park ?prov:atLocation}
~~~

**Misplaced agent** {=walk:specimen/misplacedAgent .walk:Specimen label}
The specimen reports `location is not a location` {walk:expectedViolation}.
~~~md {prov:value}
[spec] <https://mdld.js.org/ontologies/walk/spec/>
[Bad agent] {=spec:badAgent1 .prov:Agent label}
[Spec agent] {+spec:agent1 ?prov:atLocation}
~~~

### Activities {=walk:prov/Activities .sh:NodeShape label}

Every [activity] {+prov:Activity ?sh:targetClass} may carry **started at** {+walk:ActivityStartedAt ?sh:property sh:name}, **ended at** {+walk:ActivityEndedAt ?sh:property sh:name}, **used** {+walk:ActivityUsed ?sh:property sh:name}, **generated** {+walk:ActivityGenerated ?sh:property sh:name}, **invalidated** {+walk:ActivityInvalidated ?sh:property sh:name}, **informed by** {+walk:ActivityInformedBy ?sh:property sh:name}, **associated with** {+walk:ActivityAssociatedWith ?sh:property sh:name}, **started by** {+walk:ActivityStartedBy ?sh:property sh:name}, **ended by** {+walk:ActivityEndedBy ?sh:property sh:name}, **influenced by** {+walk:ActivityInfluencedBy ?sh:property sh:name}, or **location** {+walk:ActivityLocation ?sh:property sh:name}. Its specimens — worked examples the workbench replays — are a [started activity] {+walk:specimen/startedActivity ?walk:specimen} and a [mis-used activity] {+walk:specimen/misUsedActivity ?walk:specimen} that should fail.

**Started At** {=walk:ActivityStartedAt .sh:PropertyShape label} rule expects [started at] {+prov:startedAtTime ?sh:path} to be of [dateTime] {+xsd:dateTime ?sh:datatype} datatype. `"{$focusNode}" activity started at is not dateTime` {sh:message}

**Ended At** {=walk:ActivityEndedAt .sh:PropertyShape label} rule expects [ended at] {+prov:endedAtTime ?sh:path} to be of [dateTime] {+xsd:dateTime ?sh:datatype} datatype. `"{$focusNode}" activity ended at is not dateTime` {sh:message}

**Used** {=walk:ActivityUsed .sh:PropertyShape label} rule expects [used] {+prov:used ?sh:path} to be an [entity] {+prov:Entity ?sh:class}. `"{$focusNode}" activity used is not an entity` {sh:message}

**Generated** {=walk:ActivityGenerated .sh:PropertyShape label} rule expects [generated] {+prov:generated ?sh:path} to be an [entity] {+prov:Entity ?sh:class}. `"{$focusNode}" activity generated is not an entity` {sh:message}

**Invalidated** {=walk:ActivityInvalidated .sh:PropertyShape label} rule expects [invalidated] {+prov:invalidated ?sh:path} to be an [entity] {+prov:Entity ?sh:class}. `"{$focusNode}" activity invalidated is not an entity` {sh:message}

**Informed By** {=walk:ActivityInformedBy .sh:PropertyShape label} rule expects [informed by] {+prov:wasInformedBy ?sh:path} to be an [activity] {+prov:Activity ?sh:class}. `"{$focusNode}" activity informed by is not an activity` {sh:message}

**Associated With** {=walk:ActivityAssociatedWith .sh:PropertyShape label} rule expects [associated with] {+prov:wasAssociatedWith ?sh:path} to be an [agent] {+prov:Agent ?sh:class}. `"{$focusNode}" activity associated with is not an agent` {sh:message}

**Started By** {=walk:ActivityStartedBy .sh:PropertyShape label} rule expects [started by] {+prov:wasStartedBy ?sh:path} to be an [entity] {+prov:Entity ?sh:class}. `"{$focusNode}" activity started by is not an entity` {sh:message}

**Ended By** {=walk:ActivityEndedBy .sh:PropertyShape label} rule expects [ended by] {+prov:wasEndedBy ?sh:path} to be an [entity] {+prov:Entity ?sh:class}. `"{$focusNode}" activity ended by is not an entity` {sh:message}

**Influenced By** {=walk:ActivityInfluencedBy .sh:PropertyShape label} rule expects [influenced by] {+prov:wasInfluencedBy ?sh:path} to be an [agent] or an [activity], as listed in the agent-or-activity [options] {+walk:prov/agentOrActivity ?sh:or}. Reports `Was Influenced By on "{$focusNode}" activity is not an agent or activity` {sh:message} if violated.

**Location** {=walk:ActivityLocation .sh:PropertyShape label} rule expects [location] {+prov:atLocation ?sh:path} to be a [location] {+prov:Location ?sh:class}. `"{$focusNode}" activity location is not a location` {sh:message}

**Started activity** {=walk:specimen/startedActivity .walk:Specimen label}
The specimen extracts `{"started at":"2024-05-01T03:00:00.000Z"}` {walk:expectedRecord}.
~~~md {prov:value}
[spec] <https://mdld.js.org/ontologies/walk/spec/>
[Spec activity] {=spec:actDoc1 .prov:Activity label}
`2024-05-01T10:00:00` {prov:startedAtTime ^^xsd:dateTime}
~~~

**Mis-used activity** {=walk:specimen/misUsedActivity .walk:Specimen label}
The specimen reports `activity used is not an entity` {walk:expectedViolation}.
~~~md {prov:value}
[spec] <https://mdld.js.org/ontologies/walk/spec/>
[Spec agent] {=spec:agentDoc2 .prov:Agent label}
[Spec activity] {=spec:actBad1 .prov:Activity label}
[agent] {+spec:agentDoc2 ?prov:used}
~~~

### Association Shape {=walk:prov/AssociationShape .sh:NodeShape label}

Every [association] {+prov:Association ?sh:targetClass} may carry **plan** {+walk:prov/AssociationPlan ?sh:property sh:name}. Its specimens are a [planned association] {+walk:specimen/plannedAssociation ?walk:specimen} and a [mis-planned association] {+walk:specimen/misPlannedAssociation ?walk:specimen} that should fail.

`Association plan — {$focusNode} wrong type` {=walk:prov/AssociationPlan .sh:PropertyShape sh:message} Our [plan] {+prov:hadPlan ?sh:path} must be a [plan] {+prov:Plan ?sh:class}.

**Planned association** {=walk:specimen/plannedAssociation .walk:Specimen label}
The specimen extracts `{"plan":"https://mdld.js.org/ontologies/walk/spec/planDoc1"}` {walk:expectedRecord}.
~~~md {prov:value}
[spec] <https://mdld.js.org/ontologies/walk/spec/>
[Spec plan] {=spec:planDoc1 .prov:Plan label}
[Spec association] {=spec:assocDoc1 .prov:Association label}
[plan] {+spec:planDoc1 ?prov:hadPlan}
~~~

**Mis-planned association** {=walk:specimen/misPlannedAssociation .walk:Specimen label}
The specimen reports `Association plan` {walk:expectedViolation}.
~~~md {prov:value}
[spec] <https://mdld.js.org/ontologies/walk/spec/>
[Spec entity] {=spec:entDoc2 .prov:Entity label}
[Spec association] {=spec:assocBad .prov:Association label}
[entity] {+spec:entDoc2 ?prov:hadPlan}
~~~

### Influence Shape {=walk:prov/InfluenceShape .sh:NodeShape label}

Every [influence] {+prov:Influence ?sh:targetClass} — a qualified relation record — may carry **influencer** {+walk:prov/Influencer ?sh:property sh:name}, **at time** {+walk:prov/atTime ?sh:property sh:name}, **had activity** {+walk:prov/hadActivity ?sh:property sh:name}, or **role** {+walk:prov/hadRole ?sh:property sh:name}. Its specimens are a [full influence] {+walk:specimen/fullInfluence ?walk:specimen} and a [misdirected influence] {+walk:specimen/misdirectedInfluence ?walk:specimen} that should fail.

**Influence influencer** {=walk:prov/Influencer .sh:PropertyShape label} reads the [influencer] {+prov:influencer ?sh:path} path — every target must be an entity, an activity, or an agent, the three core kinds an influence can move.

`Influence target must be an entity, activity or agent — {$value}` {=walk:prov/Influencer .sh:PropertyShape sh:message}

Its **options** {=walk:prov/influencerOr ?sh:or .rdf:List} are an [entity kind] {+walk:prov/EntityKind ?rdf:first}, [followed by] {=walk:prov/influencerOrRest1 ?rdf:rest} an [activity kind] {+walk:prov/ActivityKind ?rdf:first}, [followed by] {=walk:prov/influencerOrRest2 ?rdf:rest} an [agent kind] {+walk:prov/AgentKind ?rdf:first}, and [the end] {+rdf:nil ?rdf:rest}. {=}

**Entity kind** {=walk:prov/EntityKind .sh:NodeShape label} accepts any value [typed] {+prov:Entity ?sh:class} as an entity.

**Activity kind** {=walk:prov/ActivityKind .sh:NodeShape label} accepts any value [typed] {+prov:Activity ?sh:class} as an activity.

**Agent kind** {=walk:prov/AgentKind .sh:NodeShape label} accepts any value [typed] {+prov:Agent ?sh:class} as an agent.

**Agent or activity** {=walk:prov/agentOrActivity .rdf:List label} is a list of two kinds: an [activity kind] {+walk:prov/ActivityKind ?rdf:first}, [followed by] {=walk:prov/agentOrActivityRest ?rdf:rest} an [agent kind] {+walk:prov/AgentKind ?rdf:first}, and [the end] {+rdf:nil ?rdf:rest}. {=}

**Influence At Time** {=walk:prov/atTime .sh:PropertyShape label} expects exact moment [at time] {+prov:atTime ?sh:path} to be [dateTime] {+xsd:dateTime ?sh:datatype} or it would report `Influence at time is not dateTime` {sh:message} as a [warning] {+sh:Warning ?sh:severity}.

`Influence had activity — {$focusNode} wrong type` {=walk:prov/hadActivity .sh:PropertyShape sh:message} Our [had activity] {+prov:hadActivity ?sh:path} must be an [activity] {+prov:Activity ?sh:class}.

`Influence role — {$focusNode} wrong type` {=walk:prov/hadRole .sh:PropertyShape sh:message} Our [role] {+prov:hadRole ?sh:path} must be a [role] {+prov:Role ?sh:class}.

**Full influence** {=walk:specimen/fullInfluence .walk:Specimen label}
The specimen extracts `{"influencer":"https://mdld.js.org/ontologies/walk/spec/agInf"}` {walk:expectedRecord}.
~~~md {prov:value}
[spec] <https://mdld.js.org/ontologies/walk/spec/>
[Spec agent] {=spec:agInf .prov:Agent label}
[Spec activity] {=spec:actInf .prov:Activity label}
[Spec role] {=spec:roleDoc1 .prov:Role label}
[Spec influence] {=spec:infDoc1 .prov:Influence label}
[agent] {+spec:agInf ?prov:influencer}
[activity] {+spec:actInf ?prov:hadActivity}
[role] {+spec:roleDoc1 ?prov:hadRole}
`2024-05-01T10:00:00` {prov:atTime ^^xsd:dateTime}
~~~

**Misdirected influence** {=walk:specimen/misdirectedInfluence .walk:Specimen label}
The specimen reports `Influence target must be` {walk:expectedViolation}.
~~~md {prov:value}
[spec] <https://mdld.js.org/ontologies/walk/spec/>
[Spec park] {=spec:parkInf .prov:Location label}
[Spec influence] {=spec:infBad .prov:Influence label}
[park] {+spec:parkInf ?prov:influencer}
~~~

### Collections

**Collections** {=walk:prov/Collections .sh:NodeShape label} shape applies to every [collection] {+prov:Collection ?sh:targetClass} — its specimens are a [membered collection] {+walk:specimen/memberedCollection ?walk:specimen} and a [mis-membered collection] {+walk:specimen/misMemberedCollection ?walk:specimen} that should fail — and expects it to have **Collection members** {=walk:prov/hadMember .sh:PropertyShape ?sh:property label}. This rule expects all [member] {+prov:hadMember ?sh:path} relations to point to an [entity] {+prov:Entity ?sh:class}. Extracts as *member* {sh:name} record or shows a [warning] {+sh:Warning ?sh:severity} with message `Collection member {$focusNode} is not an entity` {sh:message} if violated.

**Empty Collections** {=walk:prov/EmptyCollections .sh:NodeShape label} shape applies to every [empty collection] {+prov:EmptyCollection ?sh:targetClass} — a `prov:Collection` without members, with one specimen: a [membered empty collection] {+walk:specimen/memberedEmptyCollection ?walk:specimen} that should fail — and expects them to have **No members** {=walk:prov/noMembers .sh:PropertyShape ?sh:property label}. This rule expects exactly [0] {sh:maxCount ^^xsd:integer} [member] {+prov:hadMember ?sh:path} relations or i would report a message: `Empty collection has members` {sh:message}.

**Membered collection** {=walk:specimen/memberedCollection .walk:Specimen label}

The specimen extracts `{"member":"https://mdld.js.org/ontologies/walk/spec/m1"}` {walk:expectedRecord}.

~~~md {prov:value}
[spec] <https://mdld.js.org/ontologies/walk/spec/>
[Spec member] {=spec:m1 .prov:Entity label}
[Spec collection] {=spec:coll1 .prov:Collection label}
[member] {+spec:m1 ?prov:hadMember}
~~~



**Mis-membered collection** {=walk:specimen/misMemberedCollection .walk:Specimen label}

The specimen reports `Collection member` {walk:expectedViolation}.

~~~md {prov:value}
[spec] <https://mdld.js.org/ontologies/walk/spec/>
[Spec agent] {=spec:ag1 .prov:Agent label}
[Spec collection] {=spec:collBad .prov:Collection label}
[agent] {+spec:ag1 ?prov:hadMember}
~~~



**Membered empty collection** {=walk:specimen/memberedEmptyCollection .walk:Specimen label}

The specimen reports `Empty collection has members` {walk:expectedViolation}.

~~~md {prov:value}
[spec] <https://mdld.js.org/ontologies/walk/spec/>
[Spec member] {=spec:m2 .prov:Entity label}
[Spec collection] {=spec:collE .prov:EmptyCollection label}
[member] {+spec:m2 ?prov:hadMember}
~~~

You have now walked the whole serpent, from a single self-grounding bite to a graph that checks its own facts. And you have everything you need to author one: pick an IRI for your subject, declare its kind with `.Class` or any class you have defined, give it a `label` so a reader can find it and a `comment` so they can understand it, and connect it to other things with `?predicate`. Write a shape when you want the graph to enforce a rule, and `evaluate()` will tell you, in one pass, both what failed and what passed. The annotations disappear into `parse().md`, leaving only the story you wrote — but the story *is* the graph, and the graph is yours. That is the walk: meaning, grounded in itself, growing one justified triple at a time, until the prose you write is knowledge a machine can read.
