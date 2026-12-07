[owl] <http://www.w3.org/2002/07/owl#>

# The Walk

This document is a knowledge graph. Not a description of one — it *is* one: every fact lives inside the sentence that states it, and `parse()` from mdld-parse.js reads the whole file into quads in any JavaScript environment — no server, no database, no build step. `generate()` writes the graph back as canonical Markdown, `render()` draws it as HTML, and the shapes declared in the SHACL layer evaluate it — a self-evaluating knowledge system authored as plain prose.

It works because every statement carries its own identity. Knowledge graphs become possible through IRIs (Internationalized Resource Identifiers) — kind of URLs that uniquely identify anything we can talk about:
- `http://example.org/person#alice`
- `https://schema.org/Person`
- `tag:example.com,2025:person#alice`
- `urn:isbn:0451450523`
- `mailto:alice@example.org`

Any IRI is a pointer for data — it can point at a person, a book, a concept. A [Resource] {=rdfs:Resource .Class label} is anything an IRI can point at. Inside `{...}` annotations we point words at IRIs: `=` declares the subject, `?p`, `!p` and `p` attach predicates, `[...]`, `^^dt` and `@lang` shape literals, `{+IRI}` borrows an object without losing the subject, and the subject stays sticky until `{=}` resets it. None of it shows in `parse().md` — the reader sees only the story; `parse().quads` sees only the graph.

The rest of this document is the curriculum. RDF gives you assertions, RDFS gives them meaning, XSD types the leaves, SHACL lets the graph evaluate itself, and PROV-O records who made it — each layer narrating its own vocabulary as it goes.

## Resource Definition Framework

RDF defines the very basic building blocks of the semantic web. The core concept is the **triple** — a [Statement] {=rdf:Statement .Class label}, a [subclass] {+rdfs:Resource ?subClassOf} of the root, that reifies any fact through three facets. The [subject] {=rdf:subject .rdf:Property label} names what the fact is about — a [statement] {+rdf:Statement ?domain} facet pointing to a [resource] {+rdfs:Resource ?range}; the [predicate] {=rdf:predicate .rdf:Property label} names the relation — a [statement] {+rdf:Statement ?domain} to a [resource] {+rdfs:Resource ?range}; the [object] {=rdf:object .rdf:Property label} names the target — a [statement] {+rdf:Statement ?domain} to a [resource] {+rdfs:Resource ?range}. It is as simple as "I like bananas" — "I" is the subject, "like" is the predicate, "bananas" is the object.

[type] {=rdf:type .rdf:Property label} is the assertion itself — any [resource] {+rdfs:Resource ?domain} may become an instance of a [class] {+rdfs:Class ?range}. [Property] {=rdf:Property .Class label} is the shared kind of every predicate — a [subclass] {+rdfs:Resource ?subClassOf} of Resource; [value] {=rdf:value .rdf:Property label} is the idiomatic slot where any [resource] {+rdfs:Resource ?domain} may carry another [resource] {+rdfs:Resource ?range}.

The class tower describes itself: [Class] {=rdfs:Class .Class label} is the category of categories — a [subclass] {+rdfs:Resource ?subClassOf} of Resource, the root everything is a resource of; [Literal] {=rdfs:Literal .Class label} is a [subclass] {+rdfs:Resource ?subClassOf} of Resource — the typed leaves objects can be; [Datatype] {=rdfs:Datatype .Class label} is a [subclass] {+rdfs:Class ?subClassOf} of Class — datatypes are classes of typed leaves.

[label] {=rdfs:label .rdf:Property label} gives any [resource] {+rdfs:Resource ?domain} a human-readable [literal] {+rdfs:Literal ?range}; [comment] {=rdfs:comment .rdf:Property label} gives any [resource] {+rdfs:Resource ?domain} an explanatory [literal] {+rdfs:Literal ?range}; [seeAlso] {=rdfs:seeAlso .rdf:Property label} points any [resource] {+rdfs:Resource ?domain} to related [resources] {+rdfs:Resource ?range}; [isDefinedBy] {=rdfs:isDefinedBy .rdf:Property label} points any [resource] {+rdfs:Resource ?domain} to defining [resources] {+rdfs:Resource ?range}. The machinery is declared the same way: [subClassOf] {=rdfs:subClassOf .rdf:Property label} relates a [class] {+rdfs:Class ?domain} to the [class] {+rdfs:Class ?range} below it; [subPropertyOf] {=rdfs:subPropertyOf .rdf:Property label} relates a [property] {+rdf:Property ?domain} to the [property] {+rdf:Property ?range} it refines; [domain] {=rdfs:domain .rdf:Property label} says a [property] {+rdf:Property ?domain} applies to a [class] {+rdfs:Class ?range}; [range] {=rdfs:range .rdf:Property label} says a [property] {+rdf:Property ?domain} may produce a [class] {+rdfs:Class ?range}.

[First List Item] {=rdf:first .rdf:Property label} reads a [list] {+rdf:List ?domain} to a [resource] {+rdfs:Resource ?range}; [Rest List Item] {=rdf:rest .rdf:Property label} reads a [list] {+rdf:List ?domain} to the next [list] {+rdf:List ?range} — the chain terminating at [nil] {=rdf:nil .rdf:List label}, the empty list itself. [List] {=rdf:List .Class label} is a [subclass] {+rdfs:Resource ?subClassOf} of Resource; [Bag] {=rdf:Bag .Class label} — a [subclass] {+rdfs:Container ?subClassOf}; [Seq] {=rdf:Seq .Class label} — a [subclass] {+rdfs:Container ?subClassOf}; [Alt] {=rdf:Alt .Class label} — a [subclass] {+rdfs:Container ?subClassOf}: the unordered, ordered and alternative containers under [Container] {=rdfs:Container .Class label}, itself a [subclass] {+rdfs:Resource ?subClassOf} of Resource. [member] {=rdfs:member .rdf:Property label} ties any [resource] {+rdfs:Resource ?domain} to another [resource] {+rdfs:Resource ?range}; [ContainerMembershipProperty] {=rdfs:ContainerMembershipProperty .Class label} is a [subclass] {+rdf:Property ?subClassOf} marking which properties may play that role.

A [CompoundLiteral] {=rdf:CompoundLiteral .Class label} is a [subclass] {+rdfs:Resource ?subClassOf} of Resource bundling a value with its [Compound Literal Language] {=rdf:language .rdf:Property label} — a [property] {+rdf:CompoundLiteral ?domain} — and [Compound Literal Direction] {=rdf:direction .rdf:Property label} — a [property] {+rdf:CompoundLiteral ?domain}. Literal payloads come typed as [Language-tagged String] {=rdf:langString .rdfs:Datatype label} — a [literal] {+rdfs:Literal ?subClassOf}; [Plain Literal] {=rdf:PlainLiteral .rdfs:Datatype label} — a [literal] {+rdfs:Literal ?subClassOf}; [HTML] {=rdf:HTML .rdfs:Datatype label} — a [literal] {+rdfs:Literal ?subClassOf}; [XMLLiteral] {=rdf:XMLLiteral .rdfs:Datatype label} — a [literal] {+rdfs:Literal ?subClassOf}; [JSON] {=rdf:JSON .rdfs:Datatype label} — a [literal] {+rdfs:Literal ?subClassOf}.

## XSD

Every literal leaf in the graph carries a datatype, and the XSD vocabulary is the catalogue of what a leaf may be. At the top sit three theoretical wildcards: [xsd:anyType] {=xsd:anyType .rdfs:Datatype label} permits anything at all, [xsd:anySimpleType] {=xsd:anySimpleType .rdfs:Datatype label} restricts to structureless scalars, and [xsd:anyAtomicType] {=xsd:anyAtomicType .rdfs:Datatype label} narrows further to indivisible values — the roots from which every concrete type descends.

From there the tree branches first into text. [string] {=xsd:string .rdfs:Datatype label} is the unconstrained starting point; [xsd:normalizedString] {=xsd:normalizedString .rdfs:Datatype label} forbids carriage returns and tabs while keeping spaces intact; [xsd:token] {=xsd:token .rdfs:Datatype label} strips the edges and collapses inner runs to single spaces — the normalized form ideal for tags and keywords. Beside them sit the identifier family: [xsd:anyURI] {=xsd:anyURI .rdfs:Datatype label} for web addresses kept as raw text, [xsd:QName] {=xsd:QName .rdfs:Datatype label} for namespace-qualified names, and the XML naming rules — [xsd:Name] {=xsd:Name .rdfs:Datatype label}, [xsd:NCName] {=xsd:NCName .rdfs:Datatype label}, [xsd:NMTOKEN] {=xsd:NMTOKEN .rdfs:Datatype label} and [xsd:NMTOKENS] {=xsd:NMTOKENS .rdfs:Datatype label} — each tightening what a name may contain. [xsd:language] {=xsd:language .rdfs:Datatype label} carries language codes, though `@en`-style tags on plain strings are usually the better tool.

[boolean] {=xsd:boolean .rdfs:Datatype label} covers the two logical states, and then numbers split into exact and approximate. On the exact side [decimal] {=xsd:decimal .rdfs:Datatype label} is the precise workhorse — money and metrics where rounding is unacceptable — while [integer] {=xsd:integer .rdfs:Datatype label} anchors a family bounded by bit width: [xsd:int] {=xsd:int .rdfs:Datatype label}, [xsd:long] {=xsd:long .rdfs:Datatype label}, [xsd:short] {=xsd:short .rdfs:Datatype label} and [xsd:byte] {=xsd:byte .rdfs:Datatype label} descend through 32, 64, 16 and 8 bits, and the sign-aware variants — [xsd:nonNegativeInteger] {=xsd:nonNegativeInteger .rdfs:Datatype label}, [xsd:positiveInteger] {=xsd:positiveInteger .rdfs:Datatype label}, [xsd:nonPositiveInteger] {=xsd:nonPositiveInteger .rdfs:Datatype label}, [xsd:negativeInteger] {=xsd:negativeInteger .rdfs:Datatype label} — plus the unsigned ladder [xsd:unsignedByte] {=xsd:unsignedByte .rdfs:Datatype label}, [xsd:unsignedShort] {=xsd:unsignedShort .rdfs:Datatype label}, [xsd:unsignedInt] {=xsd:unsignedInt .rdfs:Datatype label} and [xsd:unsignedLong] {=xsd:unsignedLong .rdfs:Datatype label} spell out exactly which ranges a value may occupy. [xsd:float] {=xsd:float .rdfs:Datatype label} and [xsd:double] {=xsd:double .rdfs:Datatype label} cover the approximate side — 32 and 64-bit floating point for scientific scales where exactness is not the point.

Time gets its own subtree. [xsd:dateTime] {=xsd:dateTime .rdfs:Datatype label} pins a moment with an optional zone and [xsd:dateTimeStamp] {=xsd:dateTimeStamp .rdfs:Datatype label} makes the zone mandatory; [xsd:date] {=xsd:date .rdfs:Datatype label} and [xsd:time] {=xsd:time .rdfs:Datatype label} split the components; [xsd:duration] {=xsd:duration .rdfs:Datatype label} expresses spans in strict year-month-day-hour-minute-second order, refined by [xsd:dayTimeDuration] {=xsd:dayTimeDuration .rdfs:Datatype label} below and [xsd:yearMonthDuration] {=xsd:yearMonthDuration .rdfs:Datatype label} above. The g-types recur annually or monthly — [xsd:gYear] {=xsd:gYear .rdfs:Datatype label} and [xsd:gYearMonth] {=xsd:gYearMonth .rdfs:Datatype label} for years and months, [xsd:gMonth] {=xsd:gMonth .rdfs:Datatype label}, [xsd:gMonthDay] {=xsd:gMonthDay .rdfs:Datatype label} and [xsd:gDay] {=xsd:gDay .rdfs:Datatype label} for the days and months that repeat — fiscal years, birthdays, paydays.

The last two families are humbler. [xsd:hexBinary] {=xsd:hexBinary .rdfs:Datatype label} and [xsd:base64Binary] {=xsd:base64Binary .rdfs:Datatype label} carry raw bytes as text — checksums, hashes, embedded files. And the DTD-era identity machinery: [xsd:ID] {=xsd:ID .rdfs:Datatype label} names a unique in-document identifier, [xsd:IDREF] {=xsd:IDREF .rdfs:Datatype label} and [xsd:IDREFS] {=xsd:IDREFS .rdfs:Datatype label} point back to one or many IDs, [xsd:ENTITY] {=xsd:ENTITY .rdfs:Datatype label} and [xsd:ENTITIES] {=xsd:ENTITIES .rdfs:Datatype label} reference unparsed external entities, [xsd:NOTATION] {=xsd:NOTATION .rdfs:Datatype label} binds a name to an external format — tools modern graphs mostly outgrow, but the vocabulary still defines them.


## PROV-O

Until now this graph could only describe itself. PROV-O turns the walk outward — the vocabulary for recording the world as a graph: who did what to which thing, when and where, and why it matters. Where XSD is the core every literal stands on, PROV-O is the core every IRI stands on — the primitives that agent-entity-activity systems subclass and subproperty their way into meaning.

Three classes are the starting points. [Entity] {=prov:Entity .Class label} is a thing — physical, digital, conceptual, real or imaginary — with some fixed aspects, never an [event] {+prov:InstantaneousEvent ?owl:disjointWith}. [Activity] {=prov:Activity .Class label} is something that occurs over a period of time and acts upon or with entities — consuming, transforming, generating them — never an [entity] {+prov:Entity ?owl:disjointWith} either. [Agent] {=prov:Agent .Class label} bears responsibility for an activity, an entity, or another agent — and never an [event] {+prov:InstantaneousEvent ?owl:disjointWith}. Between them all runs [InstantaneousEvent] {=prov:InstantaneousEvent .Class label}: the transitions — generation, usage, invalidation, start, end — that mark the world changing state.

Agents come in three everyday shapes — [Person] {=prov:Person .Class label}, a [subclass] {+prov:Agent ?subClassOf}; [Organization] {=prov:Organization .Class label}, a [subclass] {+prov:Agent ?subClassOf}; [SoftwareAgent] {=prov:SoftwareAgent .Class label}, a [subclass] {+prov:Agent ?subClassOf}: people, institutions, running software.

The world is then recorded through binary relations, each hanging somewhere under the influence umbrella. [used] {=prov:used .rdf:Property label} says an [activity] {+prov:Activity ?domain} consumed an [entity] {+prov:Entity ?range} — [qualified] {+prov:Usage ?prov:qualifiedForm} through [qualifiedUsage] {+prov:qualifiedUsage ?prov:qualifiedForm}, answering to [wasUsedBy] {prov:inverse}. [generated] {=prov:generated .rdf:Property label} flips it — an [activity] {+prov:Activity ?domain} produced an [entity] {+prov:Entity ?range}, a [subproperty] {+prov:influenced ?subPropertyOf}, answering to [wasGeneratedBy] {prov:inverse}, formally [inverse] {+prov:wasGeneratedBy ?owl:inverseOf}, [sharing] {+prov:Generation ?prov:sharesDefinitionWith} its definition with Generation — the expanded form naming its record class directly instead of qualifying through it. [wasGeneratedBy] {=prov:wasGeneratedBy .rdf:Property label} reads it from the entity's side — an [entity] {+prov:Entity ?domain} owes its being to an [activity] {+prov:Activity ?range}, a [subproperty] {+prov:wasInfluencedBy ?subPropertyOf}, [qualified] {+prov:Generation ?prov:qualifiedForm} through [qualifiedGeneration] {+prov:qualifiedGeneration ?prov:qualifiedForm}, [generated] {prov:inverse}. [invalidated] {=prov:invalidated .rdf:Property label} is the sunset — an [activity] {+prov:Activity ?domain} ended an [entity] {+prov:Entity ?range}, a [subproperty] {+prov:influenced ?subPropertyOf}, answering to [wasInvalidatedBy] {prov:inverse}, formally [inverse] {+prov:wasInvalidatedBy ?owl:inverseOf}, [sharing] {+prov:Invalidation ?prov:sharesDefinitionWith} its definition with Invalidation. [wasInvalidatedBy] {=prov:wasInvalidatedBy .rdf:Property label} — an [entity] {+prov:Entity ?domain} perished through an [activity] {+prov:Activity ?range}, a [subproperty] {+prov:wasInfluencedBy ?subPropertyOf}, [qualified] {+prov:Invalidation ?prov:qualifiedForm} through [qualifiedInvalidation] {+prov:qualifiedInvalidation ?prov:qualifiedForm}, [invalidated] {prov:inverse}.

[wasStartedBy] {=prov:wasStartedBy .rdf:Property label} — an [activity] {+prov:Activity ?domain} triggered by an [entity] {+prov:Entity ?range}, a [subproperty] {+prov:wasInfluencedBy ?subPropertyOf}, [qualified] {+prov:Start ?prov:qualifiedForm} through [qualifiedStart] {+prov:qualifiedStart ?prov:qualifiedForm}, [started] {prov:inverse}. [wasEndedBy] {=prov:wasEndedBy .rdf:Property label} — an [activity] {+prov:Activity ?domain} terminated by an [entity] {+prov:Entity ?range}, a [subproperty] {+prov:wasInfluencedBy ?subPropertyOf}, [qualified] {+prov:End ?prov:qualifiedForm} through [qualifiedEnd] {+prov:qualifiedEnd ?prov:qualifiedForm}, [ended] {prov:inverse}. [wasDerivedFrom] {=prov:wasDerivedFrom .rdf:Property label} is lineage — an [entity] {+prov:Entity ?domain} transformed out of another [entity] {+prov:Entity ?range}, a [subproperty] {+prov:wasInfluencedBy ?subPropertyOf}, [qualified] {+prov:Derivation ?prov:qualifiedForm} through [qualifiedDerivation] {+prov:qualifiedDerivation ?prov:qualifiedForm}, [hadDerivation] {prov:inverse}. [wasQuotedFrom] {=prov:wasQuotedFrom .rdf:Property label} repeats the words — an [entity] {+prov:Entity ?domain} copied from another [entity] {+prov:Entity ?range}, a [subproperty] {+prov:wasDerivedFrom ?subPropertyOf}, [qualified] {+prov:Quotation ?prov:qualifiedForm} through [qualifiedQuotation] {+prov:qualifiedQuotation ?prov:qualifiedForm}, [quotedAs] {prov:inverse}. [wasInformedBy] {=prov:wasInformedBy .rdf:Property label} is the whisper down the line — an [activity] {+prov:Activity ?domain} shaped by another [activity] {+prov:Activity ?range}, a [subproperty] {+prov:wasInfluencedBy ?subPropertyOf}, [qualified] {+prov:Communication ?prov:qualifiedForm} through [qualifiedCommunication] {+prov:qualifiedCommunication ?prov:qualifiedForm}, [informed] {prov:inverse}.

Responsibility gets its own relations. [wasAttributedTo] {=prov:wasAttributedTo .rdf:Property label} ascribes an [entity] {+prov:Entity ?domain} to an [agent] {+prov:Agent ?range} — a [subproperty] {+prov:wasInfluencedBy ?subPropertyOf}, [qualified] {+prov:Attribution ?prov:qualifiedForm} through [qualifiedAttribution] {+prov:qualifiedAttribution ?prov:qualifiedForm}, [contributed] {prov:inverse}. [wasAssociatedWith] {=prov:wasAssociatedWith .rdf:Property label} links an [activity] {+prov:Activity ?domain} to the [agent] {+prov:Agent ?range} who had a hand in it — a [subproperty] {+prov:wasInfluencedBy ?subPropertyOf}, [qualified] {+prov:Association ?prov:qualifiedForm} through [qualifiedAssociation] {+prov:qualifiedAssociation ?prov:qualifiedForm}, [wasAssociateFor] {prov:inverse}. [actedOnBehalfOf] {=prov:actedOnBehalfOf .rdf:Property label} delegates — an [agent] {+prov:Agent ?domain} acting for another [agent] {+prov:Agent ?range}, a [subproperty] {+prov:wasInfluencedBy ?subPropertyOf}, [qualified] {+prov:Delegation ?prov:qualifiedForm} through [qualifiedDelegation] {+prov:qualifiedDelegation ?prov:qualifiedForm}, [hadDelegate] {prov:inverse}. [atLocation] {=prov:atLocation .rdf:Property label} places things — tying any resource to a [location] {+prov:Location ?range}, [locationOf] {prov:inverse}, [sharing] {+prov:Location ?prov:sharesDefinitionWith} its definition with Location. And at the root sit two umbrellas: [wasInfluencedBy] {=prov:wasInfluencedBy .rdf:Property label} — the qualified umbrella, [qualified] {+prov:Influence ?prov:qualifiedForm} through [qualifiedInfluence] {+prov:qualifiedInfluence ?prov:qualifiedForm}, [influenced] {prov:inverse}, [sharing] {+prov:Influence ?prov:sharesDefinitionWith} its definition with Influence — and [influenced] {=prov:influenced .rdf:Property label}, its plain-language twin, [wasInfluencedBy] {prov:inverse}, formally [inverse] {+prov:wasInfluencedBy ?owl:inverseOf}, [sharing] {+prov:Influence ?prov:sharesDefinitionWith} the same definition. [value] {=prov:value .rdf:Property label} is the plain slot — any [entity] {+prov:Entity ?domain} carrying a literal worth quoting.

Time brackets everything. [atTime] {=prov:atTime .rdf:Property label} stamps any [event] {+prov:InstantaneousEvent ?domain} with an [xsd:dateTime] {+xsd:dateTime ?range} — and the four concrete stamps are its [unqualified] {+prov:endedAtTime ?prov:unqualifiedForm}, [unqualified] {+prov:generatedAtTime ?prov:unqualifiedForm}, [unqualified] {+prov:invalidatedAtTime ?prov:unqualifiedForm} and [unqualified] {+prov:startedAtTime ?prov:unqualifiedForm} forms, [sharing] {+prov:InstantaneousEvent ?prov:sharesDefinitionWith} their definition with the event itself. [startedAtTime] {=prov:startedAtTime .rdf:Property label} brackets an [activity] {+prov:Activity ?domain} at an [xsd:dateTime] {+xsd:dateTime ?range} — [qualified] {+prov:atTime ?prov:qualifiedForm} through atTime and [Start] {+prov:Start ?prov:qualifiedForm}. [endedAtTime] {=prov:endedAtTime .rdf:Property label} closes it — an [activity] {+prov:Activity ?domain} at an [xsd:dateTime] {+xsd:dateTime ?range}, [qualified] {+prov:atTime ?prov:qualifiedForm} through atTime and [End] {+prov:End ?prov:qualifiedForm}. [generatedAtTime] {=prov:generatedAtTime .rdf:Property label} marks an [entity] {+prov:Entity ?domain} coming into being at an [xsd:dateTime] {+xsd:dateTime ?range} — [qualified] {+prov:atTime ?prov:qualifiedForm} through atTime and [Generation] {+prov:Generation ?prov:qualifiedForm}. [invalidatedAtTime] {=prov:invalidatedAtTime .rdf:Property label} marks an [entity] {+prov:Entity ?domain} perishing at an [xsd:dateTime] {+xsd:dateTime ?range} — [qualified] {+prov:atTime ?prov:qualifiedForm} through atTime and [Invalidation] {+prov:Invalidation ?prov:qualifiedForm}.

Binary relations say that something happened; the qualified pattern says how. [Influence] {=prov:Influence .Class label} is the capacity of an entity, activity or agent to affect another — its [unqualified] {+prov:wasInfluencedBy ?prov:unqualifiedForm} form being wasInfluencedBy itself. Three families qualify it: [EntityInfluence] {=prov:EntityInfluence .Class label}, a [subclass] {+prov:Influence ?subClassOf}; [ActivityInfluence] {=prov:ActivityInfluence .Class label} — [disjoint] {+prov:EntityInfluence ?owl:disjointWith} from its entity cousin — a [subclass] {+prov:Influence ?subClassOf}; [AgentInfluence] {=prov:AgentInfluence .Class label}, a [subclass] {+prov:Influence ?subClassOf}: entity-, activity- and agent-side influence. Inside each record the participants are named by [entity] {=prov:entity .rdf:Property label} — an [entity] {+prov:EntityInfluence ?domain} pointing to an [entity] {+prov:Entity ?range}, a [subproperty] {+prov:influencer ?subPropertyOf}, [entityOfInfluence] {prov:inverse}; [activity] {=prov:activity .rdf:Property label} — an [activity] {+prov:ActivityInfluence ?domain} pointing to an [activity] {+prov:Activity ?range}, a [subproperty] {+prov:influencer ?subPropertyOf}, [activityOfInfluence] {prov:inverse}; [agent] {=prov:agent .rdf:Property label} — an [agent] {+prov:AgentInfluence ?domain} pointing to an [agent] {+prov:Agent ?range}, a [subproperty] {+prov:influencer ?subPropertyOf}, [agentOfInfluence] {prov:inverse}; and [influencer] {=prov:influencer .rdf:Property label}, the shared pointer any [influence] {+prov:Influence ?domain} aims at a [thing] {+owl:Thing ?range}, [hadInfluence] {prov:inverse}. [hadActivity] {=prov:hadActivity .rdf:Property label} hangs an [activity] {+prov:Activity ?range} on any [influence] {+prov:Influence ?domain}, [wasActivityOfInfluence] {prov:inverse}, [sharing] {+prov:Activity ?prov:sharesDefinitionWith} its definition with Activity. [hadRole] {=prov:hadRole .rdf:Property label} hangs a [role] {+prov:Role ?range} on any [influence] {+prov:Influence ?domain}, [wasRoleIn] {prov:inverse}, [sharing] {+prov:Role ?prov:sharesDefinitionWith} its definition with Role.

The records themselves form a small taxonomy. On the entity side: [Usage] {=prov:Usage .Class label} — an [entity] {+prov:EntityInfluence ?subClassOf} and an [event] {+prov:InstantaneousEvent ?subClassOf}, [unqualified] {+prov:used ?prov:unqualifiedForm}; [Generation] {=prov:Generation .Class label} — an [activity] {+prov:ActivityInfluence ?subClassOf} and an [event] {+prov:InstantaneousEvent ?subClassOf}, [unqualified] {+prov:wasGeneratedBy ?prov:unqualifiedForm}; [Invalidation] {=prov:Invalidation .Class label} — an [activity] {+prov:ActivityInfluence ?subClassOf} and an [event] {+prov:InstantaneousEvent ?subClassOf}, [unqualified] {+prov:wasInvalidatedBy ?prov:unqualifiedForm}; [Derivation] {=prov:Derivation .Class label} — an [entity] {+prov:EntityInfluence ?subClassOf}, [unqualified] {+prov:wasDerivedFrom ?prov:unqualifiedForm}; [Start] {=prov:Start .Class label} — an [entity] {+prov:EntityInfluence ?subClassOf} and an [event] {+prov:InstantaneousEvent ?subClassOf}, [unqualified] {+prov:wasStartedBy ?prov:unqualifiedForm}; [End] {=prov:End .Class label} — an [entity] {+prov:EntityInfluence ?subClassOf} and an [event] {+prov:InstantaneousEvent ?subClassOf}, [unqualified] {+prov:wasEndedBy ?prov:unqualifiedForm}. Three derivations specialize further: [Revision] {=prov:Revision .Class label} — a [derivation] {+prov:Derivation ?subClassOf}, [unqualified] {+prov:wasRevisionOf ?prov:unqualifiedForm}; [Quotation] {=prov:Quotation .Class label} — a [derivation] {+prov:Derivation ?subClassOf}, [unqualified] {+prov:wasQuotedFrom ?prov:unqualifiedForm}; [PrimarySource] {=prov:PrimarySource .Class label} — a [derivation] {+prov:Derivation ?subClassOf}, [unqualified] {+prov:hadPrimarySource ?prov:unqualifiedForm}. And responsibility records: [Attribution] {=prov:Attribution .Class label} — an [agent] {+prov:AgentInfluence ?subClassOf}, [unqualified] {+prov:wasAttributedTo ?prov:unqualifiedForm}; [Association] {=prov:Association .Class label} — an [agent] {+prov:AgentInfluence ?subClassOf}, [unqualified] {+prov:wasAssociatedWith ?prov:unqualifiedForm}; [Delegation] {=prov:Delegation .Class label} — an [agent] {+prov:AgentInfluence ?subClassOf}, [unqualified] {+prov:actedOnBehalfOf ?prov:unqualifiedForm}; [Communication] {=prov:Communication .Class label} — an [activity] {+prov:ActivityInfluence ?subClassOf}, [unqualified] {+prov:wasInformedBy ?prov:unqualifiedForm}.

Each binary relation has its qualified counterpart — a subproperty of [qualifiedInfluence] {=prov:qualifiedInfluence .rdf:Property label}, which itself only [ranges] {+prov:Influence ?range} over Influence, [qualifiedInfluenceOf] {prov:inverse}, [unqualified] {+prov:wasInfluencedBy ?prov:unqualifiedForm}, [sharing] {+prov:Influence ?prov:sharesDefinitionWith} its definition with Influence. [qualifiedUsage] {=prov:qualifiedUsage .rdf:Property label} — a [subproperty] {+prov:qualifiedInfluence ?subPropertyOf} from an [activity] {+prov:Activity ?domain} to a [usage] {+prov:Usage ?range}, [qualifiedUsingActivity] {prov:inverse}, [unqualified] {+prov:used ?prov:unqualifiedForm}, [sharing] {+prov:Usage ?prov:sharesDefinitionWith}. [qualifiedGeneration] {=prov:qualifiedGeneration .rdf:Property label} — a [subproperty] {+prov:qualifiedInfluence ?subPropertyOf} from an [entity] {+prov:Entity ?domain} to a [generation] {+prov:Generation ?range}, [qualifiedGenerationOf] {prov:inverse}, [unqualified] {+prov:wasGeneratedBy ?prov:unqualifiedForm}, [sharing] {+prov:Generation ?prov:sharesDefinitionWith}. [qualifiedInvalidation] {=prov:qualifiedInvalidation .rdf:Property label} — a [subproperty] {+prov:qualifiedInfluence ?subPropertyOf} from an [entity] {+prov:Entity ?domain} to an [invalidation] {+prov:Invalidation ?range}, [qualifiedInvalidationOf] {prov:inverse}, [unqualified] {+prov:wasInvalidatedBy ?prov:unqualifiedForm}, [sharing] {+prov:Invalidation ?prov:sharesDefinitionWith}. [qualifiedStart] {=prov:qualifiedStart .rdf:Property label} — a [subproperty] {+prov:qualifiedInfluence ?subPropertyOf} from an [activity] {+prov:Activity ?domain} to a [start] {+prov:Start ?range}, [qualifiedStartOf] {prov:inverse}, [unqualified] {+prov:wasStartedBy ?prov:unqualifiedForm}, [sharing] {+prov:Start ?prov:sharesDefinitionWith}. [qualifiedEnd] {=prov:qualifiedEnd .rdf:Property label} — a [subproperty] {+prov:qualifiedInfluence ?subPropertyOf} from an [activity] {+prov:Activity ?domain} to an [end] {+prov:End ?range}, [qualifiedEndOf] {prov:inverse}, [unqualified] {+prov:wasEndedBy ?prov:unqualifiedForm}, [sharing] {+prov:End ?prov:sharesDefinitionWith}. [qualifiedCommunication] {=prov:qualifiedCommunication .rdf:Property label} — a [subproperty] {+prov:qualifiedInfluence ?subPropertyOf} from an [activity] {+prov:Activity ?domain} to a [communication] {+prov:Communication ?range}, [qualifiedCommunicationOf] {prov:inverse}, [qualified] {+prov:Communication ?prov:qualifiedForm}, [sharing] {+prov:Communication ?prov:sharesDefinitionWith}. [qualifiedDerivation] {=prov:qualifiedDerivation .rdf:Property label} — a [subproperty] {+prov:qualifiedInfluence ?subPropertyOf} from an [entity] {+prov:Entity ?domain} to a [derivation] {+prov:Derivation ?range}, [qualifiedDerivationOf] {prov:inverse}, [unqualified] {+prov:wasDerivedFrom ?prov:unqualifiedForm}, [sharing] {+prov:Derivation ?prov:sharesDefinitionWith}. [qualifiedRevision] {=prov:qualifiedRevision .rdf:Property label} — a [subproperty] {+prov:qualifiedInfluence ?subPropertyOf} from an [entity] {+prov:Entity ?domain} to a [revision] {+prov:Revision ?range}, [revisedEntity] {prov:inverse}, [unqualified] {+prov:wasRevisionOf ?prov:unqualifiedForm}, [sharing] {+prov:Revision ?prov:sharesDefinitionWith}. [qualifiedQuotation] {=prov:qualifiedQuotation .rdf:Property label} — a [subproperty] {+prov:qualifiedInfluence ?subPropertyOf} from an [entity] {+prov:Entity ?domain} to a [quotation] {+prov:Quotation ?range}, [qualifiedQuotationOf] {prov:inverse}, [unqualified] {+prov:wasQuotedFrom ?prov:unqualifiedForm}, [sharing] {+prov:Quotation ?prov:sharesDefinitionWith}. [qualifiedPrimarySource] {=prov:qualifiedPrimarySource .rdf:Property label} — a [subproperty] {+prov:qualifiedInfluence ?subPropertyOf} from an [entity] {+prov:Entity ?domain} to a [primary source] {+prov:PrimarySource ?range}, [qualifiedSourceOf] {prov:inverse}, [unqualified] {+prov:hadPrimarySource ?prov:unqualifiedForm}, [sharing] {+prov:PrimarySource ?prov:sharesDefinitionWith}. [qualifiedAttribution] {=prov:qualifiedAttribution .rdf:Property label} — a [subproperty] {+prov:qualifiedInfluence ?subPropertyOf} from an [entity] {+prov:Entity ?domain} to an [attribution] {+prov:Attribution ?range}, [qualifiedAttributionOf] {prov:inverse}, [unqualified] {+prov:wasAttributedTo ?prov:unqualifiedForm}, [sharing] {+prov:Attribution ?prov:sharesDefinitionWith}. [qualifiedAssociation] {=prov:qualifiedAssociation .rdf:Property label} — a [subproperty] {+prov:qualifiedInfluence ?subPropertyOf} from an [activity] {+prov:Activity ?domain} to an [association] {+prov:Association ?range}, [qualifiedAssociationOf] {prov:inverse}, [unqualified] {+prov:wasAssociatedWith ?prov:unqualifiedForm}, [sharing] {+prov:Association ?prov:sharesDefinitionWith}. [qualifiedDelegation] {=prov:qualifiedDelegation .rdf:Property label} — a [subproperty] {+prov:qualifiedInfluence ?subPropertyOf} from an [agent] {+prov:Agent ?domain} to a [delegation] {+prov:Delegation ?range}, [qualifiedDelegationOf] {prov:inverse}, [unqualified] {+prov:actedOnBehalfOf ?prov:unqualifiedForm}, [sharing] {+prov:Delegation ?prov:sharesDefinitionWith}.

Collections gather, plans guide, roles explain. [Collection] {=prov:Collection .Class label} is an [entity] {+prov:Entity ?subClassOf} with members; [Bundle] {=prov:Bundle .Class label} is an [entity] {+prov:Entity ?subClassOf} that bundles provenance descriptions — provenance of provenance; [EmptyCollection] {=prov:EmptyCollection .Class label @en} is a [collection] {+prov:Collection ?subClassOf} with none; [Plan] {=prov:Plan .Class label} is an [entity] {+prov:Entity ?subClassOf} describing intended steps; [Role] {=prov:Role .Class label} is the function an entity or agent plays; [Location] {=prov:Location .Class label} is anywhere a thing can be — coordinates, addresses, rows. [hadMember] {=prov:hadMember .rdf:Property label} ties a [collection] {+prov:Collection ?domain} to an [entity] {+prov:Entity ?range}, a [subproperty] {+prov:wasInfluencedBy ?subPropertyOf}, [wasMemberOf] {prov:inverse}, [sharing] {+prov:Collection ?prov:sharesDefinitionWith}. [hadPlan] {=prov:hadPlan .rdf:Property label} ties an [association] {+prov:Association ?domain} to its [plan] {+prov:Plan ?range}, [wasPlanOf] {prov:inverse}, [sharing] {+prov:Plan ?prov:sharesDefinitionWith}.

Two relations handle identity across descriptions. [alternateOf] {=prov:alternateOf .rdf:Property label} says two [entities] present aspects of the same thing — an [entity] {+prov:Entity ?domain} and another [entity] {+prov:Entity ?range}, [alternateOf] {prov:inverse}, [seeAlso] {+prov:specializationOf ?seeAlso}. [specializationOf] {=prov:specializationOf .rdf:Property label} narrows it — an [entity] {+prov:Entity ?domain} sharing all aspects of a more general [entity] {+prov:Entity ?range}, a [subproperty] {+prov:alternateOf ?subPropertyOf}, [generalizationOf] {prov:inverse}, [seeAlso] {+prov:alternateOf ?seeAlso}. And the derivation family deepens: [wasRevisionOf] {=prov:wasRevisionOf .rdf:Property label} — an [entity] {+prov:Entity ?domain} revised from another [entity] {+prov:Entity ?range}, a [subproperty] {+prov:wasDerivedFrom ?subPropertyOf}, [qualified] {+prov:Revision ?prov:qualifiedForm} through [qualifiedRevision] {+prov:qualifiedRevision ?prov:qualifiedForm}, [hadRevision] {prov:inverse}; [hadPrimarySource] {=prov:hadPrimarySource .rdf:Property label} — an [entity] {+prov:Entity ?domain} grounded in a [primary source] {+prov:Entity ?range}, a [subproperty] {+prov:wasDerivedFrom ?subPropertyOf}, [qualified] {+prov:PrimarySource ?prov:qualifiedForm} through [qualifiedPrimarySource] {+prov:qualifiedPrimarySource ?prov:qualifiedForm}, [wasPrimarySourceOf] {prov:inverse}. [hadUsage] {=prov:hadUsage .rdf:Property label} reaches back from a [derivation] {+prov:Derivation ?domain} to a [usage] {+prov:Usage ?range}, [wasUsedInDerivation] {prov:inverse}, [sharing] {+prov:Usage ?prov:sharesDefinitionWith}. [hadGeneration] {=prov:hadGeneration .rdf:Property label} reaches back from a [derivation] {+prov:Derivation ?domain} to a [generation] {+prov:Generation ?range}, [generatedAsDerivation] {prov:inverse}, [sharing] {+prov:Generation ?prov:sharesDefinitionWith}.

Finally the vocabulary describes itself. Seventeen annotation properties keep the documentation inside the graph: [category] {=prov:category .rdf:Property}, [component] {=prov:component .rdf:Property}; [constraints] {=prov:constraints .rdf:Property} — a [subproperty] {+rdfs:seeAlso ?subPropertyOf}; [definition] {=prov:definition .rdf:Property}, with [editorsDefinition] {=prov:editorsDefinition .rdf:Property} a [subproperty] {+prov:definition ?subPropertyOf} of it; [dm] {=prov:dm .rdf:Property} — a [subproperty] {+rdfs:seeAlso ?subPropertyOf}; [n] {=prov:n .rdf:Property} — a [subproperty] {+rdfs:seeAlso ?subPropertyOf}; [editorialNote] {=prov:editorialNote .rdf:Property}; [inverse] {=prov:inverse .rdf:Property}; [qualifiedForm] {=prov:qualifiedForm .rdf:Property} — a [subproperty] {+rdfs:seeAlso ?subPropertyOf}; [unqualifiedForm] {=prov:unqualifiedForm .rdf:Property} — a [subproperty] {+rdfs:seeAlso ?subPropertyOf}; [sharesDefinitionWith] {=prov:sharesDefinitionWith .rdf:Property} — a [subproperty] {+rdfs:seeAlso ?subPropertyOf}; [aq] {=prov:aq .rdf:Property} — a [subproperty] {+rdfs:seeAlso ?subPropertyOf}; [order] {=prov:order .rdf:Property}; [todo] {=prov:todo .rdf:Property}.

## SHACL

`Shape` {=sh:Shape .Class label @en}
`Node shape` {=sh:NodeShape .Class label @en}
`Property shape` {=sh:PropertyShape .Class label @en}
`target class` {=sh:targetClass .rdf:Property label @en}
`target node` {=sh:targetNode .rdf:Property label @en}
`target subjects of` {=sh:targetSubjectsOf .rdf:Property label @en}
`target objects of` {=sh:targetObjectsOf .rdf:Property label @en}
`target` {=sh:target .rdf:Property label @en}
`path` {=sh:path .rdf:Property label @en}
`alternative path` {=sh:alternativePath .rdf:Property label @en}
`inverse path` {=sh:inversePath .rdf:Property label @en}
`zero or more path` {=sh:zeroOrMorePath .rdf:Property label @en}
`one or more path` {=sh:oneOrMorePath .rdf:Property label @en}
`zero or one path` {=sh:zeroOrOnePath .rdf:Property label @en}
`property` {=sh:property .rdf:Property label @en}
`class` {=sh:class .rdf:Property label @en}
`datatype` {=sh:datatype .rdf:Property label @en}
`node kind` {=sh:nodeKind .rdf:Property label @en}
`node` {=sh:node .rdf:Property label @en}
`in` {=sh:in .rdf:Property label @en}
`has value` {=sh:hasValue .rdf:Property label @en}
`closed` {=sh:closed .rdf:Property label @en}
`ignored properties` {=sh:ignoredProperties .rdf:Property label @en}
`min count` {=sh:minCount .rdf:Property label @en}
`max count` {=sh:maxCount .rdf:Property label @en}
`qualified value shape` {=sh:qualifiedValueShape .rdf:Property label @en}
`qualified min count` {=sh:qualifiedMinCount .rdf:Property label @en}
`qualified max count` {=sh:qualifiedMaxCount .rdf:Property label @en}
`min length` {=sh:minLength .rdf:Property label @en}
`max length` {=sh:maxLength .rdf:Property label @en}
`pattern` {=sh:pattern .rdf:Property label @en}
`flags` {=sh:flags .rdf:Property label @en}
`language in` {=sh:languageIn .rdf:Property label @en}
`unique languages` {=sh:uniqueLang .rdf:Property label @en}
`equals` {=sh:equals .rdf:Property label @en}
`disjoint` {=sh:disjoint .rdf:Property label @en}
`less than` {=sh:lessThan .rdf:Property label @en}
`less than or equals` {=sh:lessThanOrEquals .rdf:Property label @en}
`min inclusive` {=sh:minInclusive .rdf:Property label @en}
`max inclusive` {=sh:maxInclusive .rdf:Property label @en}
`min exclusive` {=sh:minExclusive .rdf:Property label @en}
`max exclusive` {=sh:maxExclusive .rdf:Property label @en}
`not` {=sh:not .rdf:Property label @en}
`and` {=sh:and .rdf:Property label @en}
`or` {=sh:or .rdf:Property label @en}
`exactly one` {=sh:xone .rdf:Property label @en}
`severity` {=sh:severity .rdf:Property label @en}
`message` {=sh:message .rdf:Property label @en}
`default value` {=sh:defaultValue .rdf:Property label @en}
`deactivated` {=sh:deactivated .rdf:Property label @en}
`name` {=sh:name .rdf:Property label @en}
`description` {=sh:description .rdf:Property label @en}
`order` {=sh:order .rdf:Property label @en}
`group` {=sh:group .rdf:Property label @en}
`Constraint component` {=sh:ConstraintComponent .Class label @en}
`Parameter` {=sh:Parameter .Class label @en}
`parameter` {=sh:parameter .rdf:Property label @en}
`Parameterizable` {=sh:Parameterizable .Class label @en}
`Node kind` {=sh:NodeKind .Class label @en}
`Severity` {=sh:Severity .Class label @en}
`optional` {=sh:optional .rdf:Property label @en}
`IRI` {=sh:IRI .sh:NodeKind label @en}
`Blank node` {=sh:BlankNode .sh:NodeKind label @en}
`Literal` {=sh:Literal .sh:NodeKind label @en}
`IRI or literal` {=sh:IRIOrLiteral .sh:NodeKind label @en}
`Blank node or IRI` {=sh:BlankNodeOrIRI .sh:NodeKind label @en}
`Blank node or literal` {=sh:BlankNodeOrLiteral .sh:NodeKind label @en}
`Violation` {=sh:Violation .sh:Severity label @en}
`Warning` {=sh:Warning .sh:Severity label @en}
`Info` {=sh:Info .sh:Severity label @en}


`And constraint component` {=sh:AndConstraintComponent .sh:ConstraintComponent label @en}
`Or constraint component` {=sh:OrConstraintComponent .sh:ConstraintComponent label @en}
`Exactly one constraint component` {=sh:XoneConstraintComponent .sh:ConstraintComponent label @en}
`Not constraint component` {=sh:NotConstraintComponent .sh:ConstraintComponent label @en}
`Class constraint component` {=sh:ClassConstraintComponent .sh:ConstraintComponent label @en}
`Datatype constraint component` {=sh:DatatypeConstraintComponent .sh:ConstraintComponent label @en}
`Node constraint component` {=sh:NodeConstraintComponent .sh:ConstraintComponent label @en}
`Node-kind constraint component` {=sh:NodeKindConstraintComponent .sh:ConstraintComponent label @en}
`In constraint component` {=sh:InConstraintComponent .sh:ConstraintComponent label @en}
`Has-value constraint component` {=sh:HasValueConstraintComponent .sh:ConstraintComponent label @en}
`Min-count constraint component` {=sh:MinCountConstraintComponent .sh:ConstraintComponent label @en}
`Max-count constraint component` {=sh:MaxCountConstraintComponent .sh:ConstraintComponent label @en}
`Min-length constraint component` {=sh:MinLengthConstraintComponent .sh:ConstraintComponent label @en}
`Max-length constraint component` {=sh:MaxLengthConstraintComponent .sh:ConstraintComponent label @en}
`Pattern constraint component` {=sh:PatternConstraintComponent .sh:ConstraintComponent label @en}
`Language-in constraint component` {=sh:LanguageInConstraintComponent .sh:ConstraintComponent label @en}
`Unique-languages constraint component` {=sh:UniqueLangConstraintComponent .sh:ConstraintComponent label @en}
`Equals constraint component` {=sh:EqualsConstraintComponent .sh:ConstraintComponent label @en}
`Disjoint constraint component` {=sh:DisjointConstraintComponent .sh:ConstraintComponent label @en}
`Less-than constraint component` {=sh:LessThanConstraintComponent .sh:ConstraintComponent label @en}
`less-than-or-equals constraint component` {=sh:LessThanOrEqualsConstraintComponent .sh:ConstraintComponent label @en}
`Min-inclusive constraint component` {=sh:MinInclusiveConstraintComponent .sh:ConstraintComponent label @en}
`Max-inclusive constraint component` {=sh:MaxInclusiveConstraintComponent .sh:ConstraintComponent label @en}
`Min-exclusive constraint component` {=sh:MinExclusiveConstraintComponent .sh:ConstraintComponent label @en}
`Max-exclusive constraint component` {=sh:MaxExclusiveConstraintComponent .sh:ConstraintComponent label @en}
`Closed constraint component` {=sh:ClosedConstraintComponent .sh:ConstraintComponent label @en}
`Property constraint component` {=sh:PropertyConstraintComponent .sh:ConstraintComponent label @en}
`Qualified-min-count constraint component` {=sh:QualifiedMinCountConstraintComponent .sh:ConstraintComponent label @en}
`Qualified-max-count constraint component` {=sh:QualifiedMaxCountConstraintComponent .sh:ConstraintComponent label @en}
`Expression constraint component` {=sh:ExpressionConstraintComponent .sh:ConstraintComponent label @en}
`SPARQL constraint component` {=sh:SPARQLConstraintComponent .sh:ConstraintComponent label @en}
`JavaScript constraint component` {=sh:JSConstraintComponent .sh:ConstraintComponent label @en}

## Exclude 

`JavaScript-based constraint` {=sh:JSConstraint .Class label @en}
`JavaScript library` {=sh:JSLibrary .Class label @en}
`JavaScript library URL` {=sh:jsLibraryURL .rdf:Property label @en}
`JavaScript constraint` {=sh:js .rdf:Property label @en}
`JavaScript library` {=sh:jsLibrary .rdf:Property label @en}
`JavaScript function name` {=sh:jsFunctionName .rdf:Property label @en}
`JSConstraint-js` {=sh:JSConstraint-js .sh:Parameter}
`JavaScript executable` {=sh:JSExecutable .Class label @en}
`JavaScript function` {=sh:JSFunction .Class label @en}

`Validator` {=sh:Validator .Class label @en}
`qualified value shapes disjoint` {=sh:qualifiedValueShapesDisjoint .rdf:Property label @en}
`conforms` {=sh:conforms .rdf:Property label @en}
`Validation report` {=sh:ValidationReport .Class label @en}
`Validation result` {=sh:ValidationResult .Class label @en}
`result` {=sh:result .rdf:Property label @en}
`result severity` {=sh:resultSeverity .rdf:Property label @en}
`result message` {=sh:resultMessage .rdf:Property label @en}
`result path` {=sh:resultPath .rdf:Property label @en}
`source shape` {=sh:sourceShape .rdf:Property label @en}
`source constraint` {=sh:sourceConstraint .rdf:Property label @en}
`source constraint component` {=sh:sourceConstraintComponent .rdf:Property label @en}
`result annotation` {=sh:resultAnnotation .rdf:Property label @en}
`Result annotation` {=sh:ResultAnnotation .Class label @en}
`Prefix declaration` {=sh:PrefixDeclaration .Class label @en}
`Property group` {=sh:PropertyGroup .Class label @en}
`A rule based on triple (subject, predicate, object) pattern.` {=sh:TripleRule .Class label @en}
`Function` {=sh:Function .Class label @en}
`Target` {=sh:Target .Class label @en}
`Target type` {=sh:TargetType .Class label @en}
`JavaScript target` {=sh:JSTarget .Class label @en}
`JavaScript target type` {=sh:JSTargetType .Class label @en}
`Rule` {=sh:Rule .Class label @en}
`Abstract result` {=sh:AbstractResult .Class label @en}
`this` {=sh:this .rdfs:Resource label @en}
`subject` {=sh:subject .rdf:Property label @en}
`predicate` {=sh:predicate .rdf:Property label @en}
`object` {=sh:object .rdf:Property label @en}
`value` {=sh:value .rdf:Property label @en}
`nodes` {=sh:nodes .rdf:Property label @en}
`union` {=sh:union .rdf:Property label @en}
`intersection` {=sh:intersection .rdf:Property label @en}
`focus node` {=sh:focusNode .rdf:Property label @en}
`entailment` {=sh:entailment .rdf:Property label @en}
`detail` {=sh:detail .rdf:Property label @en}
`return type` {=sh:returnType .rdf:Property label @en}
`label template` {=sh:labelTemplate .rdf:Property label @en}
`prefix` {=sh:prefix .rdf:Property label @en}
`prefixes` {=sh:prefixes .rdf:Property label @en}
`namespace` {=sh:namespace .rdf:Property label @en}
`declare` {=sh:declare .rdf:Property label @en}
`rule` {=sh:rule .rdf:Property label @en}
`expression` {=sh:expression .rdf:Property label @en}
`condition` {=sh:condition .rdf:Property label @en}
`filter shape` {=sh:filterShape .rdf:Property label @en}
`validator` {=sh:validator .rdf:Property label @en}
`shape validator` {=sh:nodeValidator .rdf:Property label @en}
`property validator` {=sh:propertyValidator .rdf:Property label @en}
`constraint (in SPARQL)` {=sh:sparql .rdf:Property label @en}
`JavaScript rule` {=sh:JSRule .Class label @en}
`JavaScript validator` {=sh:JSValidator .Class label @en}
`shapes graph` {=sh:shapesGraph .rdf:Property label @en}
`shapes graph well-formed` {=sh:shapesGraphWellFormed .rdf:Property label @en}
`suggested shapes graph` {=sh:suggestedShapesGraph .rdf:Property label @en}
`annotation property` {=sh:annotationProperty .rdf:Property label @en}
`annotation value` {=sh:annotationValue .rdf:Property label @en}
`annotation variable name` {=sh:annotationVarName .rdf:Property label @en}
`select` {=sh:select .rdf:Property label @en}
`ask` {=sh:ask .rdf:Property label @en}
`construct` {=sh:construct .rdf:Property label @en}
`update` {=sh:update .rdf:Property label @en}
`SPARQLConstraint Component-sparql` {=sh:SPARQLConstraintComponent-sparql .sh:Parameter}
`SPARQL target` {=sh:SPARQLTarget .Class label @en}
`SPARQL target type` {=sh:SPARQLTargetType .Class label @en}
`SPARQL constraint` {=sh:SPARQLConstraint .Class label @en}
`SPARQL executable` {=sh:SPARQLExecutable .Class label @en}
`SPARQL SELECT executable` {=sh:SPARQLSelectExecutable .Class label @en}
`SPARQL ASK executable` {=sh:SPARQLAskExecutable .Class label @en}
`SPARQL CONSTRUCT executable` {=sh:SPARQLConstructExecutable .Class label @en}
`SPARQL UPDATE executable` {=sh:SPARQLUpdateExecutable .Class label @en}
`SPARQL SELECT validator` {=sh:SPARQLSelectValidator .Class label @en}
`SPARQL ASK validator` {=sh:SPARQLAskValidator .Class label @en}
`SPARQL function` {=sh:SPARQLFunction .Class label @en}
`SPARQL CONSTRUCT rule` {=sh:SPARQLRule .Class label @en}

`And Constraint Component-and` {=sh:AndConstraintComponent-and .sh:Parameter}
`Or Constraint Component-or` {=sh:OrConstraintComponent-or .sh:Parameter}
`Xone Constraint Component-xone` {=sh:XoneConstraintComponent-xone .sh:Parameter}
`Not Constraint Component-not` {=sh:NotConstraintComponent-not .sh:Parameter}
`Class Constraint Component-class` {=sh:ClassConstraintComponent-class .sh:Parameter}
`Datatype Constraint Component-datatype` {=sh:DatatypeConstraintComponent-datatype .sh:Parameter}
`Node Constraint Component-node` {=sh:NodeConstraintComponent-node .sh:Parameter}
`Node Kind Constraint Component-node Kind` {=sh:NodeKindConstraintComponent-nodeKind .sh:Parameter}
`In Constraint Component-in` {=sh:InConstraintComponent-in .sh:Parameter}
`Has Value Constraint Component-has Value` {=sh:HasValueConstraintComponent-hasValue .sh:Parameter}
`Min Count Constraint Component-min Count` {=sh:MinCountConstraintComponent-minCount .sh:Parameter}
`Max Count Constraint Component-max Count` {=sh:MaxCountConstraintComponent-maxCount .sh:Parameter}
`Min Length Constraint Component-min Length` {=sh:MinLengthConstraintComponent-minLength .sh:Parameter}
`Max Length Constraint Component-max Length` {=sh:MaxLengthConstraintComponent-maxLength .sh:Parameter}
`Pattern Constraint Component-pattern` {=sh:PatternConstraintComponent-pattern .sh:Parameter}
`Pattern Constraint Component-flags` {=sh:PatternConstraintComponent-flags .sh:Parameter}
`Language In Constraint Component-language In` {=sh:LanguageInConstraintComponent-languageIn .sh:Parameter}
`Unique Lang Constraint Component-unique Lang` {=sh:UniqueLangConstraintComponent-uniqueLang .sh:Parameter}
`Equals Constraint Component-equals` {=sh:EqualsConstraintComponent-equals .sh:Parameter}
`Disjoint Constraint Component-disjoint` {=sh:DisjointConstraintComponent-disjoint .sh:Parameter}
`Less Than Constraint Component-less Than` {=sh:LessThanConstraintComponent-lessThan .sh:Parameter}
`Less Than Or Equals Constraint Component-less Than Or Equals` {=sh:LessThanOrEqualsConstraintComponent-lessThanOrEquals .sh:Parameter}
`Min Inclusive Constraint Component-min Inclusive` {=sh:MinInclusiveConstraintComponent-minInclusive .sh:Parameter}
`Max Inclusive Constraint Component-max Inclusive` {=sh:MaxInclusiveConstraintComponent-maxInclusive .sh:Parameter}
`Min Exclusive Constraint Component-min Exclusive` {=sh:MinExclusiveConstraintComponent-minExclusive .sh:Parameter}
`Max Exclusive Constraint Component-max Exclusive` {=sh:MaxExclusiveConstraintComponent-maxExclusive .sh:Parameter}
`Closed Constraint Component-closed` {=sh:ClosedConstraintComponent-closed .sh:Parameter}
`Closed Constraint Component-ignored Properties` {=sh:ClosedConstraintComponent-ignoredProperties .sh:Parameter}
`Property Constraint Component-property` {=sh:PropertyConstraintComponent-property .sh:Parameter}
`Qualified Min Count Constraint Component-qualified Min Count` {=sh:QualifiedMinCountConstraintComponent-qualifiedMinCount .sh:Parameter}
`Qualified Min Count Constraint Component-qualified Value Shape` {=sh:QualifiedMinCountConstraintComponent-qualifiedValueShape .sh:Parameter}
`Qualified Min Count Constraint Component-qualified Value Shapes Disjoint` {=sh:QualifiedMinCountConstraintComponent-qualifiedValueShapesDisjoint .sh:Parameter}
`Qualified Max Count Constraint Component-qualified Max Count` {=sh:QualifiedMaxCountConstraintComponent-qualifiedMaxCount .sh:Parameter}
`Qualified Max Count Constraint Component-qualified Value Shape` {=sh:QualifiedMaxCountConstraintComponent-qualifiedValueShape .sh:Parameter}
`Qualified Max Count Constraint Component-qualified Value Shapes Disjoint` {=sh:QualifiedMaxCountConstraintComponent-qualifiedValueShapesDisjoint .sh:Parameter}
`Expression Constraint Component-expression` {=sh:ExpressionConstraintComponent-expression .sh:Parameter}