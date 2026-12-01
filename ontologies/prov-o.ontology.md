[owl] <http://www.w3.org/2002/07/owl#>

# comment {=comment .owl:AnnotationProperty}
[[object Object]] {comment @en}
[W3C PROVenance Interchange Ontology (PROV-O)] {+http://www.w3.org/ns/prov-o# ?isDefinedBy}

# isDefinedBy {=isDefinedBy .owl:AnnotationProperty}

# label {=label .owl:AnnotationProperty}
[[object Object]] {comment @en}
[W3C PROVenance Interchange Ontology (PROV-O)] {+http://www.w3.org/ns/prov-o# ?isDefinedBy}

# seeAlso {=seeAlso .owl:AnnotationProperty}
[[object Object]] {comment @en}

# versionInfo {=owl:versionInfo .owl:AnnotationProperty}

#  {=prov: .owl:Ontology}

# Activity {=prov:Activity .owl:Class label}
[starting-point] {prov:category}
[entities-activities] {prov:component}
[http://www.w3.org/TR/2013/REC-prov-constraints-20130430/#prov-dm-constraints-fig] {prov:constraints ^^xsd:anyURI}
[An activity is something that occurs over a period of time and acts upon or with entities; it may include consuming, processing, transforming, modifying, relocating, using, or generating entities.] {prov:definition}
[http://www.w3.org/TR/2013/REC-prov-dm-20130430/#term-Activity] {prov:dm ^^xsd:anyURI}
[http://www.w3.org/TR/2013/REC-prov-n-20130430/#expression-Activity] {prov:n ^^xsd:anyURI}
[W3C PROVenance Interchange Ontology (PROV-O)] {+http://www.w3.org/ns/prov-o# ?isDefinedBy}
[Entity] {+prov:Entity ?owl:disjointWith}

# ActivityInfluence {=prov:ActivityInfluence .owl:Class label}
[ActivityInfluence provides additional descriptions of an Activity's binary influence upon any other kind of resource. Instances of ActivityInfluence use the prov:activity property to cite the influencing Activity.] {comment @en}
[It is not recommended that the type ActivityInfluence be asserted without also asserting one of its more specific subclasses.] {comment @en}
[qualified] {prov:category}
[ActivitiyInfluence is the capacity of an activity to have an effect on the character, development, or behavior of another by means of generation, invalidation, communication, or other.] {prov:editorsDefinition @en}
[W3C PROVenance Interchange Ontology (PROV-O)] {+http://www.w3.org/ns/prov-o# ?isDefinedBy}
[activity] {+prov:activity ?seeAlso}
[Influence] {+prov:Influence ?subClassOf}
[EntityInfluence] {+prov:EntityInfluence ?owl:disjointWith}

# Agent {=prov:Agent .owl:Class label}
[starting-point] {prov:category}
[agents-responsibility] {prov:component}
[An agent is something that bears some form of responsibility for an activity taking place, for the existence of an entity, or for another agent's activity. ] {prov:definition @en}
[http://www.w3.org/TR/2013/REC-prov-dm-20130430/#term-agent] {prov:dm ^^xsd:anyURI}
[http://www.w3.org/TR/2013/REC-prov-n-20130430/#expression-Agent] {prov:n ^^xsd:anyURI}
[W3C PROVenance Interchange Ontology (PROV-O)] {+http://www.w3.org/ns/prov-o# ?isDefinedBy}
[InstantaneousEvent] {+prov:InstantaneousEvent ?owl:disjointWith}

# AgentInfluence {=prov:AgentInfluence .owl:Class label}
[AgentInfluence provides additional descriptions of an Agent's binary influence upon any other kind of resource. Instances of AgentInfluence use the prov:agent property to cite the influencing Agent.] {comment @en}
[It is not recommended that the type AgentInfluence be asserted without also asserting one of its more specific subclasses.] {comment @en}
[qualified] {prov:category}
[AgentInfluence is the capacity of an agent to have an effect on the character, development, or behavior of another by means of attribution, association, delegation, or other.] {prov:editorsDefinition @en}
[W3C PROVenance Interchange Ontology (PROV-O)] {+http://www.w3.org/ns/prov-o# ?isDefinedBy}
[agent] {+prov:agent ?seeAlso}
[Influence] {+prov:Influence ?subClassOf}

# Association {=prov:Association .owl:Class label}
[An instance of prov:Association provides additional descriptions about the binary prov:wasAssociatedWith relation from an prov:Activity to some prov:Agent that had some responsiblity for it. For example, :baking prov:wasAssociatedWith :baker; prov:qualifiedAssociation [ a prov:Association; prov:agent :baker; :foo :bar ].] {comment @en}
[qualified] {prov:category}
[agents-responsibility] {prov:component}
[An activity association is an assignment of responsibility to an agent for an activity, indicating that the agent had a role in the activity. It further allows for a plan to be specified, which is the plan intended by the agent to achieve some goals in the context of this activity.] {prov:definition @en}
[http://www.w3.org/TR/2013/REC-prov-dm-20130430/#term-Association] {prov:dm ^^xsd:anyURI}
[http://www.w3.org/TR/2013/REC-prov-n-20130430/#expression-Association] {prov:n ^^xsd:anyURI}
[W3C PROVenance Interchange Ontology (PROV-O)] {+http://www.w3.org/ns/prov-o# ?isDefinedBy}
[AgentInfluence] {+prov:AgentInfluence ?subClassOf}
[wasAssociatedWith] {+prov:wasAssociatedWith ?prov:unqualifiedForm}

# Attribution {=prov:Attribution .owl:Class label}
[An instance of prov:Attribution provides additional descriptions about the binary prov:wasAttributedTo relation from an prov:Entity to some prov:Agent that had some responsible for it. For example, :cake prov:wasAttributedTo :baker; prov:qualifiedAttribution [ a prov:Attribution; prov:entity :baker; :foo :bar ].] {comment @en}
[qualified] {prov:category}
[agents-responsibility] {prov:component}
[http://www.w3.org/TR/2013/REC-prov-constraints-20130430/#prov-dm-constraints-fig] {prov:constraints ^^xsd:anyURI}
~~~ {prov:definition @en}
Attribution is the ascribing of an entity to an agent.

When an entity e is attributed to agent ag, entity e was generated by some unspecified activity that in turn was associated to agent ag. Thus, this relation is useful when the activity is not known, or irrelevant.
~~~

[http://www.w3.org/TR/2013/REC-prov-dm-20130430/#term-attribution] {prov:dm ^^xsd:anyURI}
[http://www.w3.org/TR/2013/REC-prov-n-20130430/#expression-attribution] {prov:n ^^xsd:anyURI}
[W3C PROVenance Interchange Ontology (PROV-O)] {+http://www.w3.org/ns/prov-o# ?isDefinedBy}
[AgentInfluence] {+prov:AgentInfluence ?subClassOf}
[wasAttributedTo] {+prov:wasAttributedTo ?prov:unqualifiedForm}

# Bundle {=prov:Bundle .owl:Class label}
[Note that there are kinds of bundles (e.g. handwritten letters, audio recordings, etc.) that are not expressed in PROV-O, but can be still be described by PROV-O.] {comment @en}
[expanded] {prov:category}
[A bundle is a named set of provenance descriptions, and is itself an Entity, so allowing provenance of provenance to be expressed.] {prov:definition @en}
[http://www.w3.org/TR/2013/REC-prov-dm-20130430/#term-bundle-entity] {prov:dm ^^xsd:anyURI}
[http://www.w3.org/TR/2013/REC-prov-n-20130430/#expression-bundle-declaration] {prov:n ^^xsd:anyURI}
[W3C PROVenance Interchange Ontology (PROV-O)] {+http://www.w3.org/ns/prov-o# ?isDefinedBy}
[Entity] {+prov:Entity ?subClassOf}

# Collection {=prov:Collection .owl:Class label}
[expanded] {prov:category}
[collections] {prov:component}
[A collection is an entity that provides a structure to some constituents, which are themselves entities. These constituents are said to be member of the collections.] {prov:definition @en}
[http://www.w3.org/TR/2013/REC-prov-dm-20130430/#term-collection] {prov:dm ^^xsd:anyURI}
[W3C PROVenance Interchange Ontology (PROV-O)] {+http://www.w3.org/ns/prov-o# ?isDefinedBy}
[Entity] {+prov:Entity ?subClassOf}

# Communication {=prov:Communication .owl:Class label}
[An instance of prov:Communication provides additional descriptions about the binary prov:wasInformedBy relation from an informed prov:Activity to the prov:Activity that informed it. For example, :you_jumping_off_bridge prov:wasInformedBy :everyone_else_jumping_off_bridge; prov:qualifiedCommunication [ a prov:Communication; prov:activity :everyone_else_jumping_off_bridge; :foo :bar ].] {comment @en}
[qualified] {prov:category}
[entities-activities] {prov:component}
[http://www.w3.org/TR/2013/REC-prov-constraints-20130430/#prov-dm-constraints-fig] {prov:constraints ^^xsd:anyURI}
[Communication is the exchange of an entity by two activities, one activity using the entity generated by the other.] {prov:definition}
[http://www.w3.org/TR/2013/REC-prov-dm-20130430/#term-Communication] {prov:dm ^^xsd:anyURI}
[http://www.w3.org/TR/2013/REC-prov-n-20130430/#expression-wasInformedBy] {prov:n ^^xsd:anyURI}
[W3C PROVenance Interchange Ontology (PROV-O)] {+http://www.w3.org/ns/prov-o# ?isDefinedBy}
[ActivityInfluence] {+prov:ActivityInfluence ?subClassOf}
[wasInformedBy] {+prov:wasInformedBy ?prov:unqualifiedForm}

# Delegation {=prov:Delegation .owl:Class label}
[An instance of prov:Delegation provides additional descriptions about the binary prov:actedOnBehalfOf relation from a performing prov:Agent to some prov:Agent for whom it was performed. For example, :mixing prov:wasAssociatedWith :toddler . :toddler prov:actedOnBehalfOf :mother; prov:qualifiedDelegation [ a prov:Delegation; prov:entity :mother; :foo :bar ].] {comment @en}
[qualified] {prov:category}
[agents-responsibility] {prov:component}
~~~ {prov:definition @en}
Delegation is the assignment of authority and responsibility to an agent (by itself or by another agent) to carry out a specific activity as a delegate or representative, while the agent it acts on behalf of retains some responsibility for the outcome of the delegated work.

For example, a student acted on behalf of his supervisor, who acted on behalf of the department chair, who acted on behalf of the university; all those agents are responsible in some way for the activity that took place but we do not say explicitly who bears responsibility and to what degree.
~~~

[http://www.w3.org/TR/2013/REC-prov-dm-20130430/#term-delegation] {prov:dm ^^xsd:anyURI}
[http://www.w3.org/TR/2013/REC-prov-n-20130430/#expression-delegation] {prov:n ^^xsd:anyURI}
[W3C PROVenance Interchange Ontology (PROV-O)] {+http://www.w3.org/ns/prov-o# ?isDefinedBy}
[AgentInfluence] {+prov:AgentInfluence ?subClassOf}
[actedOnBehalfOf] {+prov:actedOnBehalfOf ?prov:unqualifiedForm}

# Derivation {=prov:Derivation .owl:Class label}
[An instance of prov:Derivation provides additional descriptions about the binary prov:wasDerivedFrom relation from some derived prov:Entity to another prov:Entity from which it was derived. For example, :chewed_bubble_gum prov:wasDerivedFrom :unwrapped_bubble_gum; prov:qualifiedDerivation [ a prov:Derivation; prov:entity :unwrapped_bubble_gum; :foo :bar ].] {comment @en}
[The more specific forms of prov:Derivation (i.e., prov:Revision, prov:Quotation, prov:PrimarySource) should be asserted if they apply.] {comment @en}
[qualified] {prov:category}
[derivations] {prov:component}
[http://www.w3.org/TR/2013/REC-prov-constraints-20130430/#prov-dm-constraints-fig] {prov:constraints ^^xsd:anyURI}
[A derivation is a transformation of an entity into another, an update of an entity resulting in a new one, or the construction of a new entity based on a pre-existing entity.] {prov:definition @en}
[http://www.w3.org/TR/2013/REC-prov-dm-20130430/#term-Derivation] {prov:dm ^^xsd:anyURI}
[http://www.w3.org/TR/2013/REC-prov-n-20130430/#Derivation-Relation] {prov:n ^^xsd:anyURI}
[W3C PROVenance Interchange Ontology (PROV-O)] {+http://www.w3.org/ns/prov-o# ?isDefinedBy}
[EntityInfluence] {+prov:EntityInfluence ?subClassOf}
[wasDerivedFrom] {+prov:wasDerivedFrom ?prov:unqualifiedForm}

# EmptyCollection {=prov:EmptyCollection .owl:Class .owl:NamedIndividual label @en}
[expanded] {prov:category}
[collections] {prov:component}
[An empty collection is a collection without members.] {prov:definition @en}
[W3C PROVenance Interchange Ontology (PROV-O)] {+http://www.w3.org/ns/prov-o# ?isDefinedBy}
[Collection] {+prov:Collection ?subClassOf}

# End {=prov:End .owl:Class label}
[An instance of prov:End provides additional descriptions about the binary prov:wasEndedBy relation from some ended prov:Activity to an prov:Entity that ended it. For example, :ball_game prov:wasEndedBy :buzzer; prov:qualifiedEnd [ a prov:End; prov:entity :buzzer; :foo :bar; prov:atTime '2012-03-09T08:05:08-05:00'^^xsd:dateTime ].] {comment @en}
[qualified] {prov:category}
[entities-activities] {prov:component}
[http://www.w3.org/TR/2013/REC-prov-constraints-20130430/#prov-dm-constraints-fig] {prov:constraints ^^xsd:anyURI}
[End is when an activity is deemed to have been ended by an entity, known as trigger. The activity no longer exists after its end. Any usage, generation, or invalidation involving an activity precedes the activity's end. An end may refer to a trigger entity that terminated the activity, or to an activity, known as ender that generated the trigger.] {prov:definition @en}
[http://www.w3.org/TR/2013/REC-prov-dm-20130430/#term-End] {prov:dm ^^xsd:anyURI}
[http://www.w3.org/TR/2013/REC-prov-n-20130430/#expression-End] {prov:n ^^xsd:anyURI}
[W3C PROVenance Interchange Ontology (PROV-O)] {+http://www.w3.org/ns/prov-o# ?isDefinedBy}
[EntityInfluence] {+prov:EntityInfluence ?subClassOf}
[InstantaneousEvent] {+prov:InstantaneousEvent ?subClassOf}
[wasEndedBy] {+prov:wasEndedBy ?prov:unqualifiedForm}

# Entity {=prov:Entity .owl:Class label}
[starting-point] {prov:category}
[entities-activities] {prov:component}
[http://www.w3.org/TR/2013/REC-prov-constraints-20130430/#prov-dm-constraints-fig] {prov:constraints ^^xsd:anyURI}
[An entity is a physical, digital, conceptual, or other kind of thing with some fixed aspects; entities may be real or imaginary. ] {prov:definition @en}
[http://www.w3.org/TR/2013/REC-prov-dm-20130430/#term-entity] {prov:dm ^^xsd:anyURI}
[http://www.w3.org/TR/2013/REC-prov-n-20130430/#expression-Entity] {prov:n ^^xsd:anyURI}
[W3C PROVenance Interchange Ontology (PROV-O)] {+http://www.w3.org/ns/prov-o# ?isDefinedBy}
[InstantaneousEvent] {+prov:InstantaneousEvent ?owl:disjointWith}

# EntityInfluence {=prov:EntityInfluence .owl:Class label}
[EntityInfluence provides additional descriptions of an Entity's binary influence upon any other kind of resource. Instances of EntityInfluence use the prov:entity property to cite the influencing Entity.] {comment @en}
[It is not recommended that the type EntityInfluence be asserted without also asserting one of its more specific subclasses.] {comment @en}
[qualified] {prov:category}
[EntityInfluence is the capacity of an entity to have an effect on the character, development, or behavior of another by means of usage, start, end, derivation, or other. ] {prov:editorsDefinition @en}
[W3C PROVenance Interchange Ontology (PROV-O)] {+http://www.w3.org/ns/prov-o# ?isDefinedBy}
[entity] {+prov:entity ?seeAlso}
[Influence] {+prov:Influence ?subClassOf}

# Generation {=prov:Generation .owl:Class label}
[An instance of prov:Generation provides additional descriptions about the binary prov:wasGeneratedBy relation from a generated prov:Entity to the prov:Activity that generated it. For example, :cake prov:wasGeneratedBy :baking; prov:qualifiedGeneration [ a prov:Generation; prov:activity :baking; :foo :bar ].] {comment @en}
[qualified] {prov:category}
[entities-activities] {prov:component}
[http://www.w3.org/TR/2013/REC-prov-constraints-20130430/#prov-dm-constraints-fig] {prov:constraints ^^xsd:anyURI}
[Generation is the completion of production of a new entity by an activity. This entity did not exist before generation and becomes available for usage after this generation.] {prov:definition @en}
[http://www.w3.org/TR/2013/REC-prov-dm-20130430/#term-Generation] {prov:dm ^^xsd:anyURI}
[http://www.w3.org/TR/2013/REC-prov-n-20130430/#expression-Generation] {prov:n ^^xsd:anyURI}
[W3C PROVenance Interchange Ontology (PROV-O)] {+http://www.w3.org/ns/prov-o# ?isDefinedBy}
[ActivityInfluence] {+prov:ActivityInfluence ?subClassOf}
[InstantaneousEvent] {+prov:InstantaneousEvent ?subClassOf}
[wasGeneratedBy] {+prov:wasGeneratedBy ?prov:unqualifiedForm}

# Influence {=prov:Influence .owl:Class label}
[An instance of prov:Influence provides additional descriptions about the binary prov:wasInfluencedBy relation from some influenced Activity, Entity, or Agent to the influencing Activity, Entity, or Agent. For example, :stomach_ache prov:wasInfluencedBy :spoon; prov:qualifiedInfluence [ a prov:Influence; prov:entity :spoon; :foo :bar ] . Because prov:Influence is a broad relation, the more specific relations (Communication, Delegation, End, etc.) should be used when applicable.] {comment @en}
[Because prov:Influence is a broad relation, its most specific subclasses (e.g. prov:Communication, prov:Delegation, prov:End, prov:Revision, etc.) should be used when applicable.] {comment @en}
[qualified] {prov:category}
[derivations] {prov:component}
[Influence is the capacity of an entity, activity, or agent to have an effect on the character, development, or behavior of another by means of usage, start, end, generation, invalidation, communication, derivation, attribution, association, or delegation.] {prov:definition @en}
[http://www.w3.org/TR/2013/REC-prov-dm-20130430/#term-influence] {prov:dm ^^xsd:anyURI}
[http://www.w3.org/TR/2013/REC-prov-n-20130430/#expression-influence] {prov:n ^^xsd:anyURI}
[W3C PROVenance Interchange Ontology (PROV-O)] {+http://www.w3.org/ns/prov-o# ?isDefinedBy}
[wasInfluencedBy] {+prov:wasInfluencedBy ?prov:unqualifiedForm}

# InstantaneousEvent {=prov:InstantaneousEvent .owl:Class label}
[An instantaneous event, or event for short, happens in the world and marks a change in the world, in its activities and in its entities. The term 'event' is commonly used in process algebra with a similar meaning. Events represent communications or interactions; they are assumed to be atomic and instantaneous.] {comment @en}
[qualified] {prov:category}
[entities-activities] {prov:component}
[http://www.w3.org/TR/2013/REC-prov-constraints-20130430/#dfn-event] {prov:constraints ^^xsd:anyURI}
[The PROV data model is implicitly based on a notion of instantaneous events (or just events), that mark transitions in the world. Events include generation, usage, or invalidation of entities, as well as starting or ending of activities. This notion of event is not first-class in the data model, but it is useful for explaining its other concepts and its semantics.] {prov:definition @en}
[W3C PROVenance Interchange Ontology (PROV-O)] {+http://www.w3.org/ns/prov-o# ?isDefinedBy}

# Invalidation {=prov:Invalidation .owl:Class label}
[An instance of prov:Invalidation provides additional descriptions about the binary prov:wasInvalidatedBy relation from an invalidated prov:Entity to the prov:Activity that invalidated it. For example, :uncracked_egg prov:wasInvalidatedBy :baking; prov:qualifiedInvalidation [ a prov:Invalidation; prov:activity :baking; :foo :bar ].] {comment @en}
[qualified] {prov:category}
[entities-activities] {prov:component}
[http://www.w3.org/TR/2013/REC-prov-constraints-20130430/#prov-dm-constraints-fig] {prov:constraints ^^xsd:anyURI}
[Invalidation is the start of the destruction, cessation, or expiry of an existing entity by an activity. The entity is no longer available for use (or further invalidation) after invalidation. Any generation or usage of an entity precedes its invalidation.] {prov:definition}
[http://www.w3.org/TR/2013/REC-prov-dm-20130430/#term-Invalidation] {prov:dm ^^xsd:anyURI}
[http://www.w3.org/TR/2013/REC-prov-n-20130430/#expression-Invalidation] {prov:n ^^xsd:anyURI}
[W3C PROVenance Interchange Ontology (PROV-O)] {+http://www.w3.org/ns/prov-o# ?isDefinedBy}
[ActivityInfluence] {+prov:ActivityInfluence ?subClassOf}
[InstantaneousEvent] {+prov:InstantaneousEvent ?subClassOf}
[wasInvalidatedBy] {+prov:wasInvalidatedBy ?prov:unqualifiedForm}

# Location {=prov:Location .owl:Class label}
[expanded] {prov:category}
[A location can be an identifiable geographic place (ISO 19112), but it can also be a non-geographic place such as a directory, row, or column. As such, there are numerous ways in which location can be expressed, such as by a coordinate, address, landmark, and so forth.] {prov:definition @en}
[http://www.w3.org/TR/2013/REC-prov-dm-20130430/#term-attribute-location] {prov:dm ^^xsd:anyURI}
[http://www.w3.org/TR/2013/REC-prov-n-20130430/#expression-attribute] {prov:n ^^xsd:anyURI}
[W3C PROVenance Interchange Ontology (PROV-O)] {+http://www.w3.org/ns/prov-o# ?isDefinedBy}
[atLocation] {+prov:atLocation ?seeAlso}

# Organization {=prov:Organization .owl:Class label}
[expanded] {prov:category}
[agents-responsibility] {prov:component}
[An organization is a social or legal institution such as a company, society, etc.] {prov:definition}
[http://www.w3.org/TR/2013/REC-prov-dm-20130430/#term-agent] {prov:dm ^^xsd:anyURI}
[http://www.w3.org/TR/2013/REC-prov-n-20130430/#expression-types] {prov:n ^^xsd:anyURI}
[W3C PROVenance Interchange Ontology (PROV-O)] {+http://www.w3.org/ns/prov-o# ?isDefinedBy}
[Agent] {+prov:Agent ?subClassOf}

# Person {=prov:Person .owl:Class label}
[expanded] {prov:category}
[agents-responsibility] {prov:component}
[Person agents are people.] {prov:definition @en}
[http://www.w3.org/TR/2013/REC-prov-dm-20130430/#term-agent] {prov:dm ^^xsd:anyURI}
[http://www.w3.org/TR/2013/REC-prov-n-20130430/#expression-types] {prov:n ^^xsd:anyURI}
[W3C PROVenance Interchange Ontology (PROV-O)] {+http://www.w3.org/ns/prov-o# ?isDefinedBy}
[Agent] {+prov:Agent ?subClassOf}

# Plan {=prov:Plan .owl:Class label}
[There exist no prescriptive requirement on the nature of plans, their representation, the actions or steps they consist of, or their intended goals. Since plans may evolve over time, it may become necessary to track their provenance, so plans themselves are entities. Representing the plan explicitly in the provenance can be useful for various tasks: for example, to validate the execution as represented in the provenance record, to manage expectation failures, or to provide explanations.] {comment @en}
[expanded] {prov:category}
[qualified] {prov:category}
[agents-responsibility] {prov:component}
[A plan is an entity that represents a set of actions or steps intended by one or more agents to achieve some goals.] {prov:definition}
[http://www.w3.org/TR/2013/REC-prov-dm-20130430/#term-Association] {prov:dm ^^xsd:anyURI}
[http://www.w3.org/TR/2013/REC-prov-n-20130430/#expression-Association] {prov:n ^^xsd:anyURI}
[W3C PROVenance Interchange Ontology (PROV-O)] {+http://www.w3.org/ns/prov-o# ?isDefinedBy}
[Entity] {+prov:Entity ?subClassOf}

# PrimarySource {=prov:PrimarySource .owl:Class label}
[An instance of prov:PrimarySource provides additional descriptions about the binary prov:hadPrimarySource relation from some secondary prov:Entity to an earlier, primary prov:Entity. For example, :blog prov:hadPrimarySource :newsArticle; prov:qualifiedPrimarySource [ a prov:PrimarySource; prov:entity :newsArticle; :foo :bar ] .] {comment @en}
[qualified] {prov:category}
[derivations] {prov:component}
~~~ {prov:definition @en}
A primary source for a topic refers to something produced by some agent with direct experience and knowledge about the topic, at the time of the topic's study, without benefit from hindsight.

Because of the directness of primary sources, they 'speak for themselves' in ways that cannot be captured through the filter of secondary sources. As such, it is important for secondary sources to reference those primary sources from which they were derived, so that their reliability can be investigated.

A primary source relation is a particular case of derivation of secondary materials from their primary sources. It is recognized that the determination of primary sources can be up to interpretation, and should be done according to conventions accepted within the application's domain.
~~~

[http://www.w3.org/TR/2013/REC-prov-dm-20130430/#term-primary-source] {prov:dm ^^xsd:anyURI}
[http://www.w3.org/TR/2013/REC-prov-n-20130430/#expression-original-source] {prov:n ^^xsd:anyURI}
[W3C PROVenance Interchange Ontology (PROV-O)] {+http://www.w3.org/ns/prov-o# ?isDefinedBy}
[Derivation] {+prov:Derivation ?subClassOf}
[hadPrimarySource] {+prov:hadPrimarySource ?prov:unqualifiedForm}

# Quotation {=prov:Quotation .owl:Class label}
[An instance of prov:Quotation provides additional descriptions about the binary prov:wasQuotedFrom relation from some taken prov:Entity from an earlier, larger prov:Entity. For example, :here_is_looking_at_you_kid prov:wasQuotedFrom :casablanca_script; prov:qualifiedQuotation [ a prov:Quotation; prov:entity :casablanca_script; :foo :bar ].] {comment @en}
[qualified] {prov:category}
[derivations] {prov:component}
[A quotation is the repeat of (some or all of) an entity, such as text or image, by someone who may or may not be its original author. Quotation is a particular case of derivation.] {prov:definition @en}
[http://www.w3.org/TR/2013/REC-prov-dm-20130430/#term-quotation] {prov:dm ^^xsd:anyURI}
[http://www.w3.org/TR/2013/REC-prov-n-20130430/#expression-quotation] {prov:n ^^xsd:anyURI}
[W3C PROVenance Interchange Ontology (PROV-O)] {+http://www.w3.org/ns/prov-o# ?isDefinedBy}
[Derivation] {+prov:Derivation ?subClassOf}
[wasQuotedFrom] {+prov:wasQuotedFrom ?prov:unqualifiedForm}

# Revision {=prov:Revision .owl:Class label}
[An instance of prov:Revision provides additional descriptions about the binary prov:wasRevisionOf relation from some newer prov:Entity to an earlier prov:Entity. For example, :draft_2 prov:wasRevisionOf :draft_1; prov:qualifiedRevision [ a prov:Revision; prov:entity :draft_1; :foo :bar ].] {comment @en}
[qualified] {prov:category}
[derivations] {prov:component}
[A revision is a derivation for which the resulting entity is a revised version of some original. The implication here is that the resulting entity contains substantial content from the original. Revision is a particular case of derivation.] {prov:definition @en}
[http://www.w3.org/TR/2013/REC-prov-dm-20130430/#term-revision] {prov:dm ^^xsd:anyURI}
[http://www.w3.org/TR/2013/REC-prov-n-20130430/#expression-Revision] {prov:n ^^xsd:anyURI}
[W3C PROVenance Interchange Ontology (PROV-O)] {+http://www.w3.org/ns/prov-o# ?isDefinedBy}
[Derivation] {+prov:Derivation ?subClassOf}
[wasRevisionOf] {+prov:wasRevisionOf ?prov:unqualifiedForm}

# Role {=prov:Role .owl:Class label}
[qualified] {prov:category}
[agents-responsibility] {prov:component}
[A role is the function of an entity or agent with respect to an activity, in the context of a usage, generation, invalidation, association, start, and end.] {prov:definition @en}
[http://www.w3.org/TR/2013/REC-prov-dm-20130430/#term-attribute-role] {prov:dm ^^xsd:anyURI}
[http://www.w3.org/TR/2013/REC-prov-n-20130430/#expression-attribute] {prov:n ^^xsd:anyURI}
[W3C PROVenance Interchange Ontology (PROV-O)] {+http://www.w3.org/ns/prov-o# ?isDefinedBy}
[hadRole] {+prov:hadRole ?seeAlso}

# SoftwareAgent {=prov:SoftwareAgent .owl:Class label}
[expanded] {prov:category}
[agents-responsibility] {prov:component}
[A software agent is running software.] {prov:definition @en}
[http://www.w3.org/TR/2013/REC-prov-dm-20130430/#term-agent] {prov:dm ^^xsd:anyURI}
[http://www.w3.org/TR/2013/REC-prov-n-20130430/#expression-types] {prov:n ^^xsd:anyURI}
[W3C PROVenance Interchange Ontology (PROV-O)] {+http://www.w3.org/ns/prov-o# ?isDefinedBy}
[Agent] {+prov:Agent ?subClassOf}

# Start {=prov:Start .owl:Class label}
[An instance of prov:Start provides additional descriptions about the binary prov:wasStartedBy relation from some started prov:Activity to an prov:Entity that started it. For example, :foot_race prov:wasStartedBy :bang; prov:qualifiedStart [ a prov:Start; prov:entity :bang; :foo :bar; prov:atTime '2012-03-09T08:05:08-05:00'^^xsd:dateTime ] .] {comment @en}
[qualified] {prov:category}
[entities-activities] {prov:component}
[http://www.w3.org/TR/2013/REC-prov-constraints-20130430/#prov-dm-constraints-fig] {prov:constraints ^^xsd:anyURI}
[Start is when an activity is deemed to have been started by an entity, known as trigger. The activity did not exist before its start. Any usage, generation, or invalidation involving an activity follows the activity's start. A start may refer to a trigger entity that set off the activity, or to an activity, known as starter, that generated the trigger.] {prov:definition @en}
[http://www.w3.org/TR/2013/REC-prov-dm-20130430/#term-Start] {prov:dm ^^xsd:anyURI}
[http://www.w3.org/TR/2013/REC-prov-n-20130430/#expression-Start] {prov:n ^^xsd:anyURI}
[W3C PROVenance Interchange Ontology (PROV-O)] {+http://www.w3.org/ns/prov-o# ?isDefinedBy}
[EntityInfluence] {+prov:EntityInfluence ?subClassOf}
[InstantaneousEvent] {+prov:InstantaneousEvent ?subClassOf}
[wasStartedBy] {+prov:wasStartedBy ?prov:unqualifiedForm}

# Usage {=prov:Usage .owl:Class label}
[An instance of prov:Usage provides additional descriptions about the binary prov:used relation from some prov:Activity to an prov:Entity that it used. For example, :keynote prov:used :podium; prov:qualifiedUsage [ a prov:Usage; prov:entity :podium; :foo :bar ].] {comment @en}
[qualified] {prov:category}
[entities-activities] {prov:component}
[http://www.w3.org/TR/2013/REC-prov-constraints-20130430/#prov-dm-constraints-fig] {prov:constraints ^^xsd:anyURI}
[Usage is the beginning of utilizing an entity by an activity. Before usage, the activity had not begun to utilize this entity and could not have been affected by the entity.] {prov:definition @en}
[http://www.w3.org/TR/2013/REC-prov-dm-20130430/#term-Usage] {prov:dm ^^xsd:anyURI}
[http://www.w3.org/TR/2013/REC-prov-n-20130430/#expression-Usage] {prov:n ^^xsd:anyURI}
[W3C PROVenance Interchange Ontology (PROV-O)] {+http://www.w3.org/ns/prov-o# ?isDefinedBy}
[EntityInfluence] {+prov:EntityInfluence ?subClassOf}
[InstantaneousEvent] {+prov:InstantaneousEvent ?subClassOf}
[used] {+prov:used ?prov:unqualifiedForm}

# actedOnBehalfOf {=prov:actedOnBehalfOf .owl:ObjectProperty label}
[An object property to express the accountability of an agent towards another agent. The subordinate agent acted on behalf of the responsible agent in an actual activity. ] {comment @en}
[starting-point] {prov:category}
[agents-responsibility] {prov:component}
[hadDelegate] {prov:inverse}
[Agent] {+prov:Agent ?domain}
[W3C PROVenance Interchange Ontology (PROV-O)] {+http://www.w3.org/ns/prov-o# ?isDefinedBy}
[Agent] {+prov:Agent ?range}
[wasInfluencedBy] {+prov:wasInfluencedBy ?subPropertyOf}
[Delegation] {+prov:Delegation ?prov:qualifiedForm}
[qualifiedDelegation] {+prov:qualifiedDelegation ?prov:qualifiedForm}

# activity {=prov:activity .owl:ObjectProperty label}
[qualified] {prov:category}
[This property behaves in spirit like rdf:object; it references the object of a prov:wasInfluencedBy triple.] {prov:editorialNote @en}
[The prov:activity property references an prov:Activity which influenced a resource. This property applies to an prov:ActivityInfluence, which is given by a subproperty of prov:qualifiedInfluence from the influenced prov:Entity, prov:Activity or prov:Agent.] {prov:editorsDefinition}
[activityOfInfluence] {prov:inverse}
[ActivityInfluence] {+prov:ActivityInfluence ?domain}
[W3C PROVenance Interchange Ontology (PROV-O)] {+http://www.w3.org/ns/prov-o# ?isDefinedBy}
[Activity] {+prov:Activity ?range}
[influencer] {+prov:influencer ?subPropertyOf}

# agent {=prov:agent .owl:ObjectProperty label}
[qualified] {prov:category}
[This property behaves in spirit like rdf:object; it references the object of a prov:wasInfluencedBy triple.] {prov:editorialNote @en}
[The prov:agent property references an prov:Agent which influenced a resource. This property applies to an prov:AgentInfluence, which is given by a subproperty of prov:qualifiedInfluence from the influenced prov:Entity, prov:Activity or prov:Agent.] {prov:editorsDefinition @en}
[agentOfInfluence] {prov:inverse}
[AgentInfluence] {+prov:AgentInfluence ?domain}
[W3C PROVenance Interchange Ontology (PROV-O)] {+http://www.w3.org/ns/prov-o# ?isDefinedBy}
[Agent] {+prov:Agent ?range}
[influencer] {+prov:influencer ?subPropertyOf}

# alternateOf {=prov:alternateOf .owl:ObjectProperty label}
[expanded] {prov:category}
[alternate] {prov:component}
[http://www.w3.org/TR/2013/REC-prov-constraints-20130430/#prov-dm-constraints-fig] {prov:constraints ^^xsd:anyURI}
[Two alternate entities present aspects of the same thing. These aspects may be the same or different, and the alternate entities may or may not overlap in time.] {prov:definition @en}
[http://www.w3.org/TR/2013/REC-prov-dm-20130430/#term-alternate] {prov:dm ^^xsd:anyURI}
[alternateOf] {prov:inverse}
[http://www.w3.org/TR/2013/REC-prov-n-20130430/#expression-alternate] {prov:n ^^xsd:anyURI}
[Entity] {+prov:Entity ?domain}
[W3C PROVenance Interchange Ontology (PROV-O)] {+http://www.w3.org/ns/prov-o# ?isDefinedBy}
[Entity] {+prov:Entity ?range}
[specializationOf] {+prov:specializationOf ?seeAlso}

# aq {=prov:aq .owl:AnnotationProperty}
[W3C PROVenance Interchange Ontology (PROV-O)] {+http://www.w3.org/ns/prov-o# ?isDefinedBy}
[seeAlso] {+seeAlso ?subPropertyOf}

# atLocation {=prov:atLocation .owl:ObjectProperty label}
[The Location of any resource.] {comment @en}
[This property has multiple RDFS domains to suit multiple OWL Profiles. See <a href="#owl-profile">PROV-O OWL Profile</a>.] {comment}
[expanded] {prov:category}
[The naming of prov:atLocation parallels prov:atTime, and is not named prov:hadLocation to avoid conflicting with the convention that prov:had* properties are used on prov:Influence classes.] {prov:editorialNote @en}
[This property is not functional because the many values could be at a variety of granularies (In this building, in this room, in that chair).] {prov:editorialNote @en}
[locationOf] {prov:inverse}
[W3C PROVenance Interchange Ontology (PROV-O)] {+http://www.w3.org/ns/prov-o# ?isDefinedBy}
[Location] {+prov:Location ?range}
[Location] {+prov:Location ?prov:sharesDefinitionWith}

# atTime {=prov:atTime .owl:DatatypeProperty label}
[The time at which an InstantaneousEvent occurred, in the form of xsd:dateTime.] {comment @en}
[qualified] {prov:category}
[entities-activities] {prov:component}
[InstantaneousEvent] {+prov:InstantaneousEvent ?domain}
[W3C PROVenance Interchange Ontology (PROV-O)] {+http://www.w3.org/ns/prov-o# ?isDefinedBy}
[xsd:dateTime] {+xsd:dateTime ?range}
[InstantaneousEvent] {+prov:InstantaneousEvent ?prov:sharesDefinitionWith}
[endedAtTime] {+prov:endedAtTime ?prov:unqualifiedForm}
[generatedAtTime] {+prov:generatedAtTime ?prov:unqualifiedForm}
[invalidatedAtTime] {+prov:invalidatedAtTime ?prov:unqualifiedForm}
[startedAtTime] {+prov:startedAtTime ?prov:unqualifiedForm}

# category {=prov:category .owl:AnnotationProperty}
[Classify prov-o terms into three categories, including 'starting-point', 'qualifed', and 'extended'. This classification is used by the prov-o html document to gently introduce prov-o terms to its users. ] {comment @en}
[W3C PROVenance Interchange Ontology (PROV-O)] {+http://www.w3.org/ns/prov-o# ?isDefinedBy}

# component {=prov:component .owl:AnnotationProperty}
[Classify prov-o terms into six components according to prov-dm, including 'agents-responsibility', 'alternate', 'annotations', 'collections', 'derivations', and 'entities-activities'. This classification is used so that readers of prov-o specification can find its correspondence with the prov-dm specification.] {comment @en}
[W3C PROVenance Interchange Ontology (PROV-O)] {+http://www.w3.org/ns/prov-o# ?isDefinedBy}

# constraints {=prov:constraints .owl:AnnotationProperty}
[A reference to the principal section of the PROV-CONSTRAINTS document that describes this concept.] {comment @en}
[W3C PROVenance Interchange Ontology (PROV-O)] {+http://www.w3.org/ns/prov-o# ?isDefinedBy}
[seeAlso] {+seeAlso ?subPropertyOf}

# definition {=prov:definition .owl:AnnotationProperty}
[A definition quoted from PROV-DM or PROV-CONSTRAINTS that describes the concept expressed with this OWL term.] {comment @en}
[W3C PROVenance Interchange Ontology (PROV-O)] {+http://www.w3.org/ns/prov-o# ?isDefinedBy}

# dm {=prov:dm .owl:AnnotationProperty}
[A reference to the principal section of the PROV-DM document that describes this concept.] {comment @en}
[W3C PROVenance Interchange Ontology (PROV-O)] {+http://www.w3.org/ns/prov-o# ?isDefinedBy}
[seeAlso] {+seeAlso ?subPropertyOf}

# editorialNote {=prov:editorialNote .owl:AnnotationProperty}
[A note by the OWL development team about how this term expresses the PROV-DM concept, or how it should be used in context of semantic web or linked data.] {comment @en}
[W3C PROVenance Interchange Ontology (PROV-O)] {+http://www.w3.org/ns/prov-o# ?isDefinedBy}

# editorsDefinition {=prov:editorsDefinition .owl:AnnotationProperty}
[When the prov-o term does not have a definition drawn from prov-dm, and the prov-o editor provides one.] {comment @en}
[W3C PROVenance Interchange Ontology (PROV-O)] {+http://www.w3.org/ns/prov-o# ?isDefinedBy}
[prov:definition] {+prov:definition ?subPropertyOf}

# endedAtTime {=prov:endedAtTime .owl:DatatypeProperty label}
[The time at which an activity ended. See also prov:startedAtTime.] {comment @en}
[starting-point] {prov:category}
[entities-activities] {prov:component}
[It is the intent that the property chain holds: (prov:qualifiedEnd o prov:atTime) rdfs:subPropertyOf prov:endedAtTime.] {prov:editorialNote @en}
[Activity] {+prov:Activity ?domain}
[W3C PROVenance Interchange Ontology (PROV-O)] {+http://www.w3.org/ns/prov-o# ?isDefinedBy}
[xsd:dateTime] {+xsd:dateTime ?range}
[atTime] {+prov:atTime ?prov:qualifiedForm}
[End] {+prov:End ?prov:qualifiedForm}

# entity {=prov:entity .owl:ObjectProperty label}
[qualified] {prov:category}
[This property behaves in spirit like rdf:object; it references the object of a prov:wasInfluencedBy triple.] {prov:editorialNote @en}
[The prov:entity property references an prov:Entity which influenced a resource. This property applies to an prov:EntityInfluence, which is given by a subproperty of prov:qualifiedInfluence from the influenced prov:Entity, prov:Activity or prov:Agent.] {prov:editorsDefinition}
[entityOfInfluence] {prov:inverse}
[EntityInfluence] {+prov:EntityInfluence ?domain}
[W3C PROVenance Interchange Ontology (PROV-O)] {+http://www.w3.org/ns/prov-o# ?isDefinedBy}
[Entity] {+prov:Entity ?range}
[influencer] {+prov:influencer ?subPropertyOf}

# generated {=prov:generated .owl:ObjectProperty label}
[expanded] {prov:category}
[entities-activities] {prov:component}
[prov:generated is one of few inverse property defined, to allow Activity-oriented assertions in addition to Entity-oriented assertions.] {prov:editorialNote @en}
[wasGeneratedBy] {prov:inverse}
[Activity] {+prov:Activity ?domain}
[W3C PROVenance Interchange Ontology (PROV-O)] {+http://www.w3.org/ns/prov-o# ?isDefinedBy}
[Entity] {+prov:Entity ?range}
[influenced] {+prov:influenced ?subPropertyOf}
[wasGeneratedBy] {+prov:wasGeneratedBy ?owl:inverseOf}
[Generation] {+prov:Generation ?prov:sharesDefinitionWith}

# generatedAtTime {=prov:generatedAtTime .owl:DatatypeProperty label}
[The time at which an entity was completely created and is available for use.] {comment @en}
[expanded] {prov:category}
[entities-activities] {prov:component}
[It is the intent that the property chain holds: (prov:qualifiedGeneration o prov:atTime) rdfs:subPropertyOf prov:generatedAtTime.] {prov:editorialNote @en}
[Entity] {+prov:Entity ?domain}
[W3C PROVenance Interchange Ontology (PROV-O)] {+http://www.w3.org/ns/prov-o# ?isDefinedBy}
[xsd:dateTime] {+xsd:dateTime ?range}
[atTime] {+prov:atTime ?prov:qualifiedForm}
[Generation] {+prov:Generation ?prov:qualifiedForm}

# hadActivity {=prov:hadActivity .owl:ObjectProperty label}
[The _optional_ Activity of an Influence, which used, generated, invalidated, or was the responsibility of some Entity. This property is _not_ used by ActivityInfluence (use prov:activity instead).] {comment @en}
[This property has multiple RDFS domains to suit multiple OWL Profiles. See <a href="#owl-profile">PROV-O OWL Profile</a>.] {comment}
[qualified] {prov:category}
[derivations] {prov:component}
[The multiple rdfs:domain assertions are intended. One is simpler and works for OWL-RL, the union is more specific but is not recognized by OWL-RL.] {prov:editorialNote @en}
[wasActivityOfInfluence] {prov:inverse}
[Influence] {+prov:Influence ?domain}
[W3C PROVenance Interchange Ontology (PROV-O)] {+http://www.w3.org/ns/prov-o# ?isDefinedBy}
[Activity] {+prov:Activity ?range}
[Activity] {+prov:Activity ?prov:sharesDefinitionWith}

# hadGeneration {=prov:hadGeneration .owl:ObjectProperty label}
[The _optional_ Generation involved in an Entity's Derivation.] {comment @en}
[qualified] {prov:category}
[derivations] {prov:component}
[generatedAsDerivation] {prov:inverse}
[Derivation] {+prov:Derivation ?domain}
[W3C PROVenance Interchange Ontology (PROV-O)] {+http://www.w3.org/ns/prov-o# ?isDefinedBy}
[Generation] {+prov:Generation ?range}
[Generation] {+prov:Generation ?prov:sharesDefinitionWith}

# hadMember {=prov:hadMember .owl:ObjectProperty label}
[expanded] {prov:category}
[expanded] {prov:component}
[wasMemberOf] {prov:inverse}
[Collection] {+prov:Collection ?domain}
[W3C PROVenance Interchange Ontology (PROV-O)] {+http://www.w3.org/ns/prov-o# ?isDefinedBy}
[Entity] {+prov:Entity ?range}
[wasInfluencedBy] {+prov:wasInfluencedBy ?subPropertyOf}
[Collection] {+prov:Collection ?prov:sharesDefinitionWith}

# hadPlan {=prov:hadPlan .owl:ObjectProperty label}
[The _optional_ Plan adopted by an Agent in Association with some Activity. Plan specifications are out of the scope of this specification.] {comment @en}
[qualified] {prov:category}
[agents-responsibility] {prov:component}
[wasPlanOf] {prov:inverse}
[Association] {+prov:Association ?domain}
[W3C PROVenance Interchange Ontology (PROV-O)] {+http://www.w3.org/ns/prov-o# ?isDefinedBy}
[Plan] {+prov:Plan ?range}
[Plan] {+prov:Plan ?prov:sharesDefinitionWith}

# hadPrimarySource {=prov:hadPrimarySource .owl:ObjectProperty label}
[expanded] {prov:category}
[derivations] {prov:component}
[wasPrimarySourceOf] {prov:inverse}
[Entity] {+prov:Entity ?domain}
[W3C PROVenance Interchange Ontology (PROV-O)] {+http://www.w3.org/ns/prov-o# ?isDefinedBy}
[Entity] {+prov:Entity ?range}
[wasDerivedFrom] {+prov:wasDerivedFrom ?subPropertyOf}
[PrimarySource] {+prov:PrimarySource ?prov:qualifiedForm}
[qualifiedPrimarySource] {+prov:qualifiedPrimarySource ?prov:qualifiedForm}

# hadRole {=prov:hadRole .owl:ObjectProperty label}
[The _optional_ Role that an Entity assumed in the context of an Activity. For example, :baking prov:used :spoon; prov:qualified [ a prov:Usage; prov:entity :spoon; prov:hadRole roles:mixing_implement ].] {comment @en}
[This property has multiple RDFS domains to suit multiple OWL Profiles. See <a href="#owl-profile">PROV-O OWL Profile</a>.] {comment}
[qualified] {prov:category}
[agents-responsibility] {prov:component}
[prov:hadRole references the Role (i.e. the function of an entity with respect to an activity), in the context of an instantaneous usage, generation, association, start, and end.] {prov:editorsDefinition @en}
[wasRoleIn] {prov:inverse}
[Influence] {+prov:Influence ?domain}
[W3C PROVenance Interchange Ontology (PROV-O)] {+http://www.w3.org/ns/prov-o# ?isDefinedBy}
[Role] {+prov:Role ?range}
[Role] {+prov:Role ?prov:sharesDefinitionWith}

# hadUsage {=prov:hadUsage .owl:ObjectProperty label}
[The _optional_ Usage involved in an Entity's Derivation.] {comment @en}
[qualified] {prov:category}
[derivations] {prov:component}
[wasUsedInDerivation] {prov:inverse}
[Derivation] {+prov:Derivation ?domain}
[W3C PROVenance Interchange Ontology (PROV-O)] {+http://www.w3.org/ns/prov-o# ?isDefinedBy}
[Usage] {+prov:Usage ?range}
[Usage] {+prov:Usage ?prov:sharesDefinitionWith}

# influenced {=prov:influenced .owl:ObjectProperty label}
[expanded] {prov:category}
[agents-responsibility] {prov:component}
[wasInfluencedBy] {prov:inverse}
[W3C PROVenance Interchange Ontology (PROV-O)] {+http://www.w3.org/ns/prov-o# ?isDefinedBy}
[wasInfluencedBy] {+prov:wasInfluencedBy ?owl:inverseOf}
[Influence] {+prov:Influence ?prov:sharesDefinitionWith}

# influencer {=prov:influencer .owl:ObjectProperty label}
[Subproperties of prov:influencer are used to cite the object of an unqualified PROV-O triple whose predicate is a subproperty of prov:wasInfluencedBy (e.g. prov:used, prov:wasGeneratedBy). prov:influencer is used much like rdf:object is used.] {comment @en}
[qualified] {prov:category}
[http://www.w3.org/TR/2013/REC-prov-dm-20130430/#term-influence] {prov:dm ^^xsd:anyURI}
[This property and its subproperties are used in the same way as the rdf:object property, i.e. to reference the object of an unqualified prov:wasInfluencedBy or prov:influenced triple.] {prov:editorialNote @en}
[This property is used as part of the qualified influence pattern. Subclasses of prov:Influence use these subproperties to reference the resource (Entity, Agent, or Activity) whose influence is being qualified.] {prov:editorsDefinition @en}
[hadInfluence] {prov:inverse}
[Influence] {+prov:Influence ?domain}
[W3C PROVenance Interchange Ontology (PROV-O)] {+http://www.w3.org/ns/prov-o# ?isDefinedBy}
[owl:Thing] {+owl:Thing ?range}

# invalidated {=prov:invalidated .owl:ObjectProperty label}
[expanded] {prov:category}
[entities-activities] {prov:component}
[prov:invalidated is one of few inverse property defined, to allow Activity-oriented assertions in addition to Entity-oriented assertions.] {prov:editorialNote @en}
[wasInvalidatedBy] {prov:inverse}
[Activity] {+prov:Activity ?domain}
[W3C PROVenance Interchange Ontology (PROV-O)] {+http://www.w3.org/ns/prov-o# ?isDefinedBy}
[Entity] {+prov:Entity ?range}
[influenced] {+prov:influenced ?subPropertyOf}
[wasInvalidatedBy] {+prov:wasInvalidatedBy ?owl:inverseOf}
[Invalidation] {+prov:Invalidation ?prov:sharesDefinitionWith}

# invalidatedAtTime {=prov:invalidatedAtTime .owl:DatatypeProperty label}
[The time at which an entity was invalidated (i.e., no longer usable).] {comment @en}
[expanded] {prov:category}
[entities-activities] {prov:component}
[It is the intent that the property chain holds: (prov:qualifiedInvalidation o prov:atTime) rdfs:subPropertyOf prov:invalidatedAtTime.] {prov:editorialNote @en}
[Entity] {+prov:Entity ?domain}
[W3C PROVenance Interchange Ontology (PROV-O)] {+http://www.w3.org/ns/prov-o# ?isDefinedBy}
[xsd:dateTime] {+xsd:dateTime ?range}
[atTime] {+prov:atTime ?prov:qualifiedForm}
[Invalidation] {+prov:Invalidation ?prov:qualifiedForm}

# inverse {=prov:inverse .owl:AnnotationProperty}
[PROV-O does not define all property inverses. The directionalities defined in PROV-O should be given preference over those not defined. However, if users wish to name the inverse of a PROV-O property, the local name given by prov:inverse should be used.] {comment @en}
[W3C PROVenance Interchange Ontology (PROV-O)] {+http://www.w3.org/ns/prov-o# ?isDefinedBy}
[http://www.w3.org/TR/prov-o/#names-of-inverse-properties] {+http://www.w3.org/TR/prov-o/#names-of-inverse-properties ?seeAlso}

# n {=prov:n .owl:AnnotationProperty}
[A reference to the principal section of the PROV-DM document that describes this concept.] {comment @en}
[W3C PROVenance Interchange Ontology (PROV-O)] {+http://www.w3.org/ns/prov-o# ?isDefinedBy}
[seeAlso] {+seeAlso ?subPropertyOf}

# order {=prov:order .owl:AnnotationProperty}
[The position that this OWL term should be listed within documentation. The scope of the documentation (e.g., among all terms, among terms within a prov:category, among properties applying to a particular class, etc.) is unspecified.] {comment @en}
[W3C PROVenance Interchange Ontology (PROV-O)] {+http://www.w3.org/ns/prov-o# ?isDefinedBy}

# qualifiedAssociation {=prov:qualifiedAssociation .owl:ObjectProperty label}
[If this Activity prov:wasAssociatedWith Agent :ag, then it can qualify the Association using prov:qualifiedAssociation [ a prov:Association;  prov:agent :ag; :foo :bar ].] {comment @en}
[qualified] {prov:category}
[agents-responsibility] {prov:component}
[qualifiedAssociationOf] {prov:inverse}
[Activity] {+prov:Activity ?domain}
[W3C PROVenance Interchange Ontology (PROV-O)] {+http://www.w3.org/ns/prov-o# ?isDefinedBy}
[Association] {+prov:Association ?range}
[qualifiedInfluence] {+prov:qualifiedInfluence ?subPropertyOf}
[Association] {+prov:Association ?prov:sharesDefinitionWith}
[wasAssociatedWith] {+prov:wasAssociatedWith ?prov:unqualifiedForm}

# qualifiedAttribution {=prov:qualifiedAttribution .owl:ObjectProperty label}
[If this Entity prov:wasAttributedTo Agent :ag, then it can qualify how it was influenced using prov:qualifiedAttribution [ a prov:Attribution;  prov:agent :ag; :foo :bar ].] {comment @en}
[qualified] {prov:category}
[agents-responsibility] {prov:component}
[qualifiedAttributionOf] {prov:inverse}
[Entity] {+prov:Entity ?domain}
[W3C PROVenance Interchange Ontology (PROV-O)] {+http://www.w3.org/ns/prov-o# ?isDefinedBy}
[Attribution] {+prov:Attribution ?range}
[qualifiedInfluence] {+prov:qualifiedInfluence ?subPropertyOf}
[Attribution] {+prov:Attribution ?prov:sharesDefinitionWith}
[wasAttributedTo] {+prov:wasAttributedTo ?prov:unqualifiedForm}

# qualifiedCommunication {=prov:qualifiedCommunication .owl:ObjectProperty label}
[If this Activity prov:wasInformedBy Activity :a, then it can qualify how it was influenced using prov:qualifiedCommunication [ a prov:Communication;  prov:activity :a; :foo :bar ].] {comment @en}
[qualified] {prov:category}
[entities-activities] {prov:component}
[qualifiedCommunicationOf] {prov:inverse}
[Activity] {+prov:Activity ?domain}
[W3C PROVenance Interchange Ontology (PROV-O)] {+http://www.w3.org/ns/prov-o# ?isDefinedBy}
[Communication] {+prov:Communication ?range}
[qualifiedInfluence] {+prov:qualifiedInfluence ?subPropertyOf}
[Communication] {+prov:Communication ?prov:qualifiedForm}
[Communication] {+prov:Communication ?prov:sharesDefinitionWith}

# qualifiedDelegation {=prov:qualifiedDelegation .owl:ObjectProperty label}
[If this Agent prov:actedOnBehalfOf Agent :ag, then it can qualify how with prov:qualifiedResponsibility [ a prov:Responsibility;  prov:agent :ag; :foo :bar ].] {comment @en}
[qualified] {prov:category}
[agents-responsibility] {prov:component}
[qualifiedDelegationOf] {prov:inverse}
[Agent] {+prov:Agent ?domain}
[W3C PROVenance Interchange Ontology (PROV-O)] {+http://www.w3.org/ns/prov-o# ?isDefinedBy}
[Delegation] {+prov:Delegation ?range}
[qualifiedInfluence] {+prov:qualifiedInfluence ?subPropertyOf}
[Delegation] {+prov:Delegation ?prov:sharesDefinitionWith}
[actedOnBehalfOf] {+prov:actedOnBehalfOf ?prov:unqualifiedForm}

# qualifiedDerivation {=prov:qualifiedDerivation .owl:ObjectProperty label}
[If this Entity prov:wasDerivedFrom Entity :e, then it can qualify how it was derived using prov:qualifiedDerivation [ a prov:Derivation;  prov:entity :e; :foo :bar ].] {comment @en}
[qualified] {prov:category}
[derivations] {prov:component}
[qualifiedDerivationOf] {prov:inverse}
[Entity] {+prov:Entity ?domain}
[W3C PROVenance Interchange Ontology (PROV-O)] {+http://www.w3.org/ns/prov-o# ?isDefinedBy}
[Derivation] {+prov:Derivation ?range}
[qualifiedInfluence] {+prov:qualifiedInfluence ?subPropertyOf}
[Derivation] {+prov:Derivation ?prov:sharesDefinitionWith}
[wasDerivedFrom] {+prov:wasDerivedFrom ?prov:unqualifiedForm}

# qualifiedEnd {=prov:qualifiedEnd .owl:ObjectProperty label}
[If this Activity prov:wasEndedBy Entity :e1, then it can qualify how it was ended using prov:qualifiedEnd [ a prov:End;  prov:entity :e1; :foo :bar ].] {comment @en}
[qualified] {prov:category}
[entities-activities] {prov:component}
[qualifiedEndOf] {prov:inverse}
[Activity] {+prov:Activity ?domain}
[W3C PROVenance Interchange Ontology (PROV-O)] {+http://www.w3.org/ns/prov-o# ?isDefinedBy}
[End] {+prov:End ?range}
[qualifiedInfluence] {+prov:qualifiedInfluence ?subPropertyOf}
[End] {+prov:End ?prov:sharesDefinitionWith}
[wasEndedBy] {+prov:wasEndedBy ?prov:unqualifiedForm}

# qualifiedForm {=prov:qualifiedForm .owl:AnnotationProperty}
~~~ {comment @en}
This annotation property links a subproperty of prov:wasInfluencedBy with the subclass of prov:Influence and the qualifying property that are used to qualify it.

Example annotation:

    prov:wasGeneratedBy prov:qualifiedForm prov:qualifiedGeneration, prov:Generation .

Then this unqualified assertion:

    :entity1 prov:wasGeneratedBy :activity1 .

can be qualified by adding:

   :entity1 prov:qualifiedGeneration :entity1Gen .
   :entity1Gen
       a prov:Generation, prov:Influence;
       prov:activity :activity1;
       :customValue 1337 .

Note how the value of the unqualified influence (prov:wasGeneratedBy :activity1) is mirrored as the value of the prov:activity (or prov:entity, or prov:agent) property on the influence class.
~~~

[W3C PROVenance Interchange Ontology (PROV-O)] {+http://www.w3.org/ns/prov-o# ?isDefinedBy}
[seeAlso] {+seeAlso ?subPropertyOf}

# qualifiedGeneration {=prov:qualifiedGeneration .owl:ObjectProperty label}
[If this Activity prov:generated Entity :e, then it can qualify how it performed the Generation using prov:qualifiedGeneration [ a prov:Generation;  prov:entity :e; :foo :bar ].] {comment @en}
[qualified] {prov:category}
[entities-activities] {prov:component}
[qualifiedGenerationOf] {prov:inverse}
[Entity] {+prov:Entity ?domain}
[W3C PROVenance Interchange Ontology (PROV-O)] {+http://www.w3.org/ns/prov-o# ?isDefinedBy}
[Generation] {+prov:Generation ?range}
[qualifiedInfluence] {+prov:qualifiedInfluence ?subPropertyOf}
[Generation] {+prov:Generation ?prov:sharesDefinitionWith}
[wasGeneratedBy] {+prov:wasGeneratedBy ?prov:unqualifiedForm}

# qualifiedInfluence {=prov:qualifiedInfluence .owl:ObjectProperty label}
[Because prov:qualifiedInfluence is a broad relation, the more specific relations (qualifiedCommunication, qualifiedDelegation, qualifiedEnd, etc.) should be used when applicable.] {comment @en}
[qualified] {prov:category}
[derivations] {prov:component}
[qualifiedInfluenceOf] {prov:inverse}
[W3C PROVenance Interchange Ontology (PROV-O)] {+http://www.w3.org/ns/prov-o# ?isDefinedBy}
[Influence] {+prov:Influence ?range}
[Influence] {+prov:Influence ?prov:sharesDefinitionWith}
[wasInfluencedBy] {+prov:wasInfluencedBy ?prov:unqualifiedForm}

# qualifiedInvalidation {=prov:qualifiedInvalidation .owl:ObjectProperty label}
[If this Entity prov:wasInvalidatedBy Activity :a, then it can qualify how it was invalidated using prov:qualifiedInvalidation [ a prov:Invalidation;  prov:activity :a; :foo :bar ].] {comment @en}
[qualified] {prov:category}
[entities-activities] {prov:component}
[qualifiedInvalidationOf] {prov:inverse}
[Entity] {+prov:Entity ?domain}
[W3C PROVenance Interchange Ontology (PROV-O)] {+http://www.w3.org/ns/prov-o# ?isDefinedBy}
[Invalidation] {+prov:Invalidation ?range}
[qualifiedInfluence] {+prov:qualifiedInfluence ?subPropertyOf}
[Invalidation] {+prov:Invalidation ?prov:sharesDefinitionWith}
[wasInvalidatedBy] {+prov:wasInvalidatedBy ?prov:unqualifiedForm}

# qualifiedPrimarySource {=prov:qualifiedPrimarySource .owl:ObjectProperty label}
[If this Entity prov:hadPrimarySource Entity :e, then it can qualify how using prov:qualifiedPrimarySource [ a prov:PrimarySource; prov:entity :e; :foo :bar ].] {comment @en}
[qualified] {prov:category}
[derivations] {prov:component}
[qualifiedSourceOf] {prov:inverse}
[Entity] {+prov:Entity ?domain}
[W3C PROVenance Interchange Ontology (PROV-O)] {+http://www.w3.org/ns/prov-o# ?isDefinedBy}
[PrimarySource] {+prov:PrimarySource ?range}
[qualifiedInfluence] {+prov:qualifiedInfluence ?subPropertyOf}
[PrimarySource] {+prov:PrimarySource ?prov:sharesDefinitionWith}
[hadPrimarySource] {+prov:hadPrimarySource ?prov:unqualifiedForm}

# qualifiedQuotation {=prov:qualifiedQuotation .owl:ObjectProperty label}
[If this Entity prov:wasQuotedFrom Entity :e, then it can qualify how using prov:qualifiedQuotation [ a prov:Quotation;  prov:entity :e; :foo :bar ].] {comment @en}
[qualified] {prov:category}
[derivations] {prov:component}
[qualifiedQuotationOf] {prov:inverse}
[Entity] {+prov:Entity ?domain}
[W3C PROVenance Interchange Ontology (PROV-O)] {+http://www.w3.org/ns/prov-o# ?isDefinedBy}
[Quotation] {+prov:Quotation ?range}
[qualifiedInfluence] {+prov:qualifiedInfluence ?subPropertyOf}
[Quotation] {+prov:Quotation ?prov:sharesDefinitionWith}
[wasQuotedFrom] {+prov:wasQuotedFrom ?prov:unqualifiedForm}

# qualifiedRevision {=prov:qualifiedRevision .owl:ObjectProperty label}
[If this Entity prov:wasRevisionOf Entity :e, then it can qualify how it was revised using prov:qualifiedRevision [ a prov:Revision;  prov:entity :e; :foo :bar ].] {comment @en}
[qualified] {prov:category}
[derivations] {prov:component}
[revisedEntity] {prov:inverse}
[Entity] {+prov:Entity ?domain}
[W3C PROVenance Interchange Ontology (PROV-O)] {+http://www.w3.org/ns/prov-o# ?isDefinedBy}
[Revision] {+prov:Revision ?range}
[qualifiedInfluence] {+prov:qualifiedInfluence ?subPropertyOf}
[Revision] {+prov:Revision ?prov:sharesDefinitionWith}
[wasRevisionOf] {+prov:wasRevisionOf ?prov:unqualifiedForm}

# qualifiedStart {=prov:qualifiedStart .owl:ObjectProperty label}
[If this Activity prov:wasStartedBy Entity :e1, then it can qualify how it was started using prov:qualifiedStart [ a prov:Start;  prov:entity :e1; :foo :bar ].] {comment @en}
[qualified] {prov:category}
[entities-activities] {prov:component}
[qualifiedStartOf] {prov:inverse}
[Activity] {+prov:Activity ?domain}
[W3C PROVenance Interchange Ontology (PROV-O)] {+http://www.w3.org/ns/prov-o# ?isDefinedBy}
[Start] {+prov:Start ?range}
[qualifiedInfluence] {+prov:qualifiedInfluence ?subPropertyOf}
[Start] {+prov:Start ?prov:sharesDefinitionWith}
[wasStartedBy] {+prov:wasStartedBy ?prov:unqualifiedForm}

# qualifiedUsage {=prov:qualifiedUsage .owl:ObjectProperty label}
[If this Activity prov:used Entity :e, then it can qualify how it used it using prov:qualifiedUsage [ a prov:Usage; prov:entity :e; :foo :bar ].] {comment @en}
[qualified] {prov:category}
[entities-activities] {prov:component}
[qualifiedUsingActivity] {prov:inverse}
[Activity] {+prov:Activity ?domain}
[W3C PROVenance Interchange Ontology (PROV-O)] {+http://www.w3.org/ns/prov-o# ?isDefinedBy}
[Usage] {+prov:Usage ?range}
[qualifiedInfluence] {+prov:qualifiedInfluence ?subPropertyOf}
[Usage] {+prov:Usage ?prov:sharesDefinitionWith}
[used] {+prov:used ?prov:unqualifiedForm}

# sharesDefinitionWith {=prov:sharesDefinitionWith .owl:AnnotationProperty}
[W3C PROVenance Interchange Ontology (PROV-O)] {+http://www.w3.org/ns/prov-o# ?isDefinedBy}
[seeAlso] {+seeAlso ?subPropertyOf}

# specializationOf {=prov:specializationOf .owl:AnnotationProperty .owl:ObjectProperty label}
[expanded] {prov:category}
[alternate] {prov:component}
[http://www.w3.org/TR/2013/REC-prov-constraints-20130430/#prov-dm-constraints-fig] {prov:constraints ^^xsd:anyURI}
[An entity that is a specialization of another shares all aspects of the latter, and additionally presents more specific aspects of the same thing as the latter. In particular, the lifetime of the entity being specialized contains that of any specialization. Examples of aspects include a time period, an abstraction, and a context associated with the entity.] {prov:definition @en}
[http://www.w3.org/TR/2013/REC-prov-dm-20130430/#term-specialization] {prov:dm ^^xsd:anyURI}
[generalizationOf] {prov:inverse}
[http://www.w3.org/TR/2013/REC-prov-n-20130430/#expression-specialization] {prov:n ^^xsd:anyURI}
[Entity] {+prov:Entity ?domain}
[W3C PROVenance Interchange Ontology (PROV-O)] {+http://www.w3.org/ns/prov-o# ?isDefinedBy}
[Entity] {+prov:Entity ?range}
[alternateOf] {+prov:alternateOf ?seeAlso}
[alternateOf] {+prov:alternateOf ?subPropertyOf}

# startedAtTime {=prov:startedAtTime .owl:DatatypeProperty label}
[The time at which an activity started. See also prov:endedAtTime.] {comment @en}
[starting-point] {prov:category}
[entities-activities] {prov:component}
[It is the intent that the property chain holds: (prov:qualifiedStart o prov:atTime) rdfs:subPropertyOf prov:startedAtTime.] {prov:editorialNote @en}
[Activity] {+prov:Activity ?domain}
[W3C PROVenance Interchange Ontology (PROV-O)] {+http://www.w3.org/ns/prov-o# ?isDefinedBy}
[xsd:dateTime] {+xsd:dateTime ?range}
[atTime] {+prov:atTime ?prov:qualifiedForm}
[Start] {+prov:Start ?prov:qualifiedForm}

# todo {=prov:todo .owl:AnnotationProperty}

# unqualifiedForm {=prov:unqualifiedForm .owl:AnnotationProperty}
[Classes and properties used to qualify relationships are annotated with prov:unqualifiedForm to indicate the property used to assert an unqualified provenance relation.] {comment @en}
[W3C PROVenance Interchange Ontology (PROV-O)] {+http://www.w3.org/ns/prov-o# ?isDefinedBy}
[seeAlso] {+seeAlso ?subPropertyOf}

# used {=prov:used .owl:ObjectProperty label}
[A prov:Entity that was used by this prov:Activity. For example, :baking prov:used :spoon, :egg, :oven .] {comment @en}
[starting-point] {prov:category}
[entities-activities] {prov:component}
[wasUsedBy] {prov:inverse}
[Activity] {+prov:Activity ?domain}
[W3C PROVenance Interchange Ontology (PROV-O)] {+http://www.w3.org/ns/prov-o# ?isDefinedBy}
[Entity] {+prov:Entity ?range}
[wasInfluencedBy] {+prov:wasInfluencedBy ?subPropertyOf}
[qualifiedUsage] {+prov:qualifiedUsage ?prov:qualifiedForm}
[Usage] {+prov:Usage ?prov:qualifiedForm}

# value {=prov:value .owl:DatatypeProperty label}
[expanded] {prov:category}
[entities-activities] {prov:component}
[Provides a value that is a direct representation of an entity.] {prov:definition @en}
[http://www.w3.org/TR/2013/REC-prov-dm-20130430/#term-attribute-value] {prov:dm ^^xsd:anyURI}
[The editor's definition comes from http://www.w3.org/TR/rdf-primer/#rdfvalue] {prov:editorialNote}
[This property serves the same purpose as rdf:value, but has been reintroduced to avoid some of the definitional ambiguity in the RDF specification (specifically, 'may be used in describing structured values').] {prov:editorialNote @en}
[Entity] {+prov:Entity ?domain}
[W3C PROVenance Interchange Ontology (PROV-O)] {+http://www.w3.org/ns/prov-o# ?isDefinedBy}

# wasAssociatedWith {=prov:wasAssociatedWith .owl:ObjectProperty label}
[An prov:Agent that had some (unspecified) responsibility for the occurrence of this prov:Activity.] {comment @en}
[starting-point] {prov:category}
[agents-responsibility] {prov:component}
[wasAssociateFor] {prov:inverse}
[Activity] {+prov:Activity ?domain}
[W3C PROVenance Interchange Ontology (PROV-O)] {+http://www.w3.org/ns/prov-o# ?isDefinedBy}
[Agent] {+prov:Agent ?range}
[wasInfluencedBy] {+prov:wasInfluencedBy ?subPropertyOf}
[Association] {+prov:Association ?prov:qualifiedForm}
[qualifiedAssociation] {+prov:qualifiedAssociation ?prov:qualifiedForm}

# wasAttributedTo {=prov:wasAttributedTo .owl:ObjectProperty label}
[Attribution is the ascribing of an entity to an agent.] {comment @en}
[starting-point] {prov:category}
[agents-responsibility] {prov:component}
[Attribution is the ascribing of an entity to an agent.] {prov:definition @en}
[contributed] {prov:inverse}
[Entity] {+prov:Entity ?domain}
[W3C PROVenance Interchange Ontology (PROV-O)] {+http://www.w3.org/ns/prov-o# ?isDefinedBy}
[Agent] {+prov:Agent ?range}
[wasInfluencedBy] {+prov:wasInfluencedBy ?subPropertyOf}
[Attribution] {+prov:Attribution ?prov:qualifiedForm}
[qualifiedAttribution] {+prov:qualifiedAttribution ?prov:qualifiedForm}

# wasDerivedFrom {=prov:wasDerivedFrom .owl:ObjectProperty label}
[The more specific subproperties of prov:wasDerivedFrom (i.e., prov:wasQuotedFrom, prov:wasRevisionOf, prov:hadPrimarySource) should be used when applicable.] {comment @en}
[starting-point] {prov:category}
[derivations] {prov:component}
[A derivation is a transformation of an entity into another, an update of an entity resulting in a new one, or the construction of a new entity based on a pre-existing entity.] {prov:definition @en}
[hadDerivation] {prov:inverse}
[Entity] {+prov:Entity ?domain}
[W3C PROVenance Interchange Ontology (PROV-O)] {+http://www.w3.org/ns/prov-o# ?isDefinedBy}
[Entity] {+prov:Entity ?range}
[wasInfluencedBy] {+prov:wasInfluencedBy ?subPropertyOf}
[Derivation] {+prov:Derivation ?prov:qualifiedForm}
[qualifiedDerivation] {+prov:qualifiedDerivation ?prov:qualifiedForm}

# wasEndedBy {=prov:wasEndedBy .owl:ObjectProperty label}
[End is when an activity is deemed to have ended. An end may refer to an entity, known as trigger, that terminated the activity.] {comment @en}
[expanded] {prov:category}
[entities-activities] {prov:component}
[ended] {prov:inverse}
[Activity] {+prov:Activity ?domain}
[W3C PROVenance Interchange Ontology (PROV-O)] {+http://www.w3.org/ns/prov-o# ?isDefinedBy}
[Entity] {+prov:Entity ?range}
[wasInfluencedBy] {+prov:wasInfluencedBy ?subPropertyOf}
[End] {+prov:End ?prov:qualifiedForm}
[qualifiedEnd] {+prov:qualifiedEnd ?prov:qualifiedForm}

# wasGeneratedBy {=prov:wasGeneratedBy .owl:ObjectProperty label}
[starting-point] {prov:category}
[entities-activities] {prov:component}
[generated] {prov:inverse}
[Entity] {+prov:Entity ?domain}
[W3C PROVenance Interchange Ontology (PROV-O)] {+http://www.w3.org/ns/prov-o# ?isDefinedBy}
[Activity] {+prov:Activity ?range}
[wasInfluencedBy] {+prov:wasInfluencedBy ?subPropertyOf}
[Generation] {+prov:Generation ?prov:qualifiedForm}
[qualifiedGeneration] {+prov:qualifiedGeneration ?prov:qualifiedForm}

# wasInfluencedBy {=prov:wasInfluencedBy .owl:ObjectProperty label}
[Because prov:wasInfluencedBy is a broad relation, its more specific subproperties (e.g. prov:wasInformedBy, prov:actedOnBehalfOf, prov:wasEndedBy, etc.) should be used when applicable.] {comment @en}
[This property has multiple RDFS domains to suit multiple OWL Profiles. See <a href="#owl-profile">PROV-O OWL Profile</a>.] {comment}
[qualified] {prov:category}
[agents-responsibility] {prov:component}
~~~ {prov:editorialNote @en}
The sub-properties of prov:wasInfluencedBy can be elaborated in more detail using the Qualification Pattern. For example, the binary relation :baking prov:used :spoon can be qualified by asserting :baking prov:qualifiedUsage [ a prov:Usage; prov:entity :spoon; prov:atLocation :kitchen ] .

Subproperties of prov:wasInfluencedBy may also be asserted directly without being qualified.

prov:wasInfluencedBy should not be used without also using one of its subproperties.

~~~

[influenced] {prov:inverse}
[W3C PROVenance Interchange Ontology (PROV-O)] {+http://www.w3.org/ns/prov-o# ?isDefinedBy}
[Influence] {+prov:Influence ?prov:qualifiedForm}
[qualifiedInfluence] {+prov:qualifiedInfluence ?prov:qualifiedForm}
[Influence] {+prov:Influence ?prov:sharesDefinitionWith}

# wasInformedBy {=prov:wasInformedBy .owl:ObjectProperty label}
[An activity a2 is dependent on or informed by another activity a1, by way of some unspecified entity that is generated by a1 and used by a2.] {comment @en}
[starting-point] {prov:category}
[entities-activities] {prov:component}
[informed] {prov:inverse}
[Activity] {+prov:Activity ?domain}
[W3C PROVenance Interchange Ontology (PROV-O)] {+http://www.w3.org/ns/prov-o# ?isDefinedBy}
[Activity] {+prov:Activity ?range}
[wasInfluencedBy] {+prov:wasInfluencedBy ?subPropertyOf}
[Communication] {+prov:Communication ?prov:qualifiedForm}
[qualifiedCommunication] {+prov:qualifiedCommunication ?prov:qualifiedForm}

# wasInvalidatedBy {=prov:wasInvalidatedBy .owl:ObjectProperty label}
[expanded] {prov:category}
[entities-activities] {prov:component}
[invalidated] {prov:inverse}
[Entity] {+prov:Entity ?domain}
[W3C PROVenance Interchange Ontology (PROV-O)] {+http://www.w3.org/ns/prov-o# ?isDefinedBy}
[Activity] {+prov:Activity ?range}
[wasInfluencedBy] {+prov:wasInfluencedBy ?subPropertyOf}
[Invalidation] {+prov:Invalidation ?prov:qualifiedForm}
[qualifiedInvalidation] {+prov:qualifiedInvalidation ?prov:qualifiedForm}

# wasQuotedFrom {=prov:wasQuotedFrom .owl:ObjectProperty label}
[An entity is derived from an original entity by copying, or 'quoting', some or all of it.] {comment @en}
[expanded] {prov:category}
[derivations] {prov:component}
[quotedAs] {prov:inverse}
[Entity] {+prov:Entity ?domain}
[W3C PROVenance Interchange Ontology (PROV-O)] {+http://www.w3.org/ns/prov-o# ?isDefinedBy}
[Entity] {+prov:Entity ?range}
[wasDerivedFrom] {+prov:wasDerivedFrom ?subPropertyOf}
[qualifiedQuotation] {+prov:qualifiedQuotation ?prov:qualifiedForm}
[Quotation] {+prov:Quotation ?prov:qualifiedForm}

# wasRevisionOf {=prov:wasRevisionOf .owl:AnnotationProperty .owl:ObjectProperty label}
[A revision is a derivation that revises an entity into a revised version.] {comment @en}
[expanded] {prov:category}
[derivations] {prov:component}
[hadRevision] {prov:inverse}
[Entity] {+prov:Entity ?domain}
[W3C PROVenance Interchange Ontology (PROV-O)] {+http://www.w3.org/ns/prov-o# ?isDefinedBy}
[Entity] {+prov:Entity ?range}
[wasDerivedFrom] {+prov:wasDerivedFrom ?subPropertyOf}
[qualifiedRevision] {+prov:qualifiedRevision ?prov:qualifiedForm}
[Revision] {+prov:Revision ?prov:qualifiedForm}

# wasStartedBy {=prov:wasStartedBy .owl:ObjectProperty label}
[Start is when an activity is deemed to have started. A start may refer to an entity, known as trigger, that initiated the activity.] {comment @en}
[expanded] {prov:category}
[entities-activities] {prov:component}
[started] {prov:inverse}
[Activity] {+prov:Activity ?domain}
[W3C PROVenance Interchange Ontology (PROV-O)] {+http://www.w3.org/ns/prov-o# ?isDefinedBy}
[Entity] {+prov:Entity ?range}
[wasInfluencedBy] {+prov:wasInfluencedBy ?subPropertyOf}
[qualifiedStart] {+prov:qualifiedStart ?prov:qualifiedForm}
[Start] {+prov:Start ?prov:qualifiedForm}

# W3C PROVenance Interchange Ontology (PROV-O) {=http://www.w3.org/ns/prov-o# .owl:Ontology label @en}
~~~ {comment @en}
This document is published by the Provenance Working Group (http://www.w3.org/2011/prov/wiki/Main_Page).

If you wish to make comments regarding this document, please send them to public-prov-comments@w3.org (subscribe public-prov-comments-request@w3.org, archives http://lists.w3.org/Archives/Public/public-prov-comments/). All feedback is welcome.
~~~

[Recommendation version 2013-04-30] {owl:versionInfo @en}
[http://www.w3.org/ns/prov] {+http://www.w3.org/ns/prov ?seeAlso}
[http://www.w3.org/TR/prov-o/] {+http://www.w3.org/TR/prov-o/ ?seeAlso}
[http://www.w3.org/ns/prov-o-20130430] {+http://www.w3.org/ns/prov-o-20130430 ?owl:versionIRI}
[http://www.w3.org/ns/prov-o] {+http://www.w3.org/ns/prov-o ?prov:specializationOf}
[http://www.w3.org/ns/prov-o-20130312] {+http://www.w3.org/ns/prov-o-20130312 ?prov:wasRevisionOf}
