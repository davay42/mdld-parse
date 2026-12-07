[owl] <http://www.w3.org/2002/07/owl#>

# The Walk

Knowledge graphs become possible because of use of IRIs (Internationalized Resource Identifiers) which are kind of URLs that uniquely identify resources - anything we can talk about. So we can define an IRI in many ways, for example:
- `http://example.org/person#alice`
- `https://schema.org/Person`
- `tag:example.com,2025:person#alice`
- `urn:isbn:0451450523`
- `mailto:alice@example.org`

Any IRI is kind of like a pointer for data - it can point at anything, from a person to a book to a concept. Then we can use it to point at a subject in a triple by using the `=` annotation: `Resource` {=Resource .Class label} is anything we can point at with an IRI. It can have a `Type` {+rdf:type .rdf:Property label} property that makes it an instance of a `Class` {+Class .Class label}, a `Label` {+rdfs:label .rdf:Property label} property that gives it a human-readable name, and a `Comment` {+rdfs:comment .rdf:Property label} property that provides additional information. These are two most generic properties of any given node in the knowledge graph: pointer, what kind is it, how is it called, what is said about it. 

## Resource Definition Framework

RDF defines the very basic building blocks of the semantic web. The core concept is the **triple** - a *Statement* {=rdf:Statement .rdfs:Class label} having 3 parts: a *Subject* {=rdf:subject .rdf:Property label} - what we are talking about, a *Predicate* {=rdf:predicate .rdf:Property label} - what we are saying about it, and an *Object* {=rdf:object .rdf:Property label} - the value of our statement. This forms the fundamental unit of knowledge representation. It is as simple as "I like bananas" - "I" is the subject, "like" is the predicate, and "bananas" is the object.

So subjects are always IRIs, predicates are always IRIs, and objects can be other IRIs or `Literal` {=rdfs:Literal .rdfs:Class label} values like `100` number or *conforms* text. Predicate IRIs are a bit special - they are called `Property` {=rdf:Property .rdfs:Class label} - ways things can relate to each other. The most basic relations are just having a generic `Value` {=rdf:value .rdf:Property label} or having a type which means being an instance of some class.

- `First List Item` {=rdf:first .rdf:Property label}
- `Rest List Item` {=rdf:rest .rdf:Property label}
- `nil` {=rdf:nil .rdf:List label}
- `List` {=rdf:List .rdfs:Class label}
- `Bag` {=rdf:Bag .rdfs:Class label}
- `Seq` {=rdf:Seq .rdfs:Class label}
- `Alt` {=rdf:Alt .rdfs:Class label}
- `CompoundLiteral` {=rdf:CompoundLiteral .rdfs:Class}
- `Language-tagged String` {=rdf:langString .rdfs:Datatype label}
- `Plain Literal` {=rdf:PlainLiteral .rdfs:Datatype label}
- `HTML` {=rdf:HTML .rdfs:Datatype label}
- `XMLLiteral` {=rdf:XMLLiteral .rdfs:Datatype label}
- `JSON` {=rdf:JSON .rdfs:Datatype label}
- `Language` {=rdf:language .rdf:Property label}
- `Compound Literal Direction` {=rdf:direction .rdf:Property label}

### RDFS
 
- `Datatype` {=rdfs:Datatype .rdfs:Class label}


- `seeAlso` {=rdfs:seeAlso .rdf:Property label}
- `isDefinedBy` {=rdfs:isDefinedBy .rdf:Property label}
- `subClassOf` {=rdfs:subClassOf .rdf:Property label}
- `subPropertyOf` {=rdfs:subPropertyOf .rdf:Property label}
- `domain` {=rdfs:domain .rdf:Property label}
- `range` {=rdfs:range .rdf:Property label}
- `member` {=rdfs:member .rdf:Property label}
- `Container` {=rdfs:Container .rdfs:Class label}
- `ContainerMembershipProperty` {=rdfs:ContainerMembershipProperty .rdfs:Class label}

### XSD
- `anyType` {=xsd:anyType .rdfs:Datatype label}
- `anySimpleType` {=xsd:anySimpleType .rdfs:Datatype label}
- `anyAtomicType` {=xsd:anyAtomicType .rdfs:Datatype label}
- `string` {=xsd:string .rdfs:Datatype label}
- `normalizedString` {=xsd:normalizedString .rdfs:Datatype label}
- `token` {=xsd:token .rdfs:Datatype label}
- `language` {=xsd:language .rdfs:Datatype label}
- `anyURI` {=xsd:anyURI .rdfs:Datatype label}
- `QName` {=xsd:QName .rdfs:Datatype label}
- `Name` {=xsd:Name .rdfs:Datatype label}
- `NCName` {=xsd:NCName .rdfs:Datatype label}
- `NMTOKEN` {=xsd:NMTOKEN .rdfs:Datatype label}
- `NMTOKENS` {=xsd:NMTOKENS .rdfs:Datatype label}
- `boolean` {=xsd:boolean .rdfs:Datatype label}
- `decimal` {=xsd:decimal .rdfs:Datatype label}
- `integer` {=xsd:integer .rdfs:Datatype label}
- `int` {=xsd:int .rdfs:Datatype label}
- `long` {=xsd:long .rdfs:Datatype label}
- `short` {=xsd:short .rdfs:Datatype label}
- `byte` {=xsd:byte .rdfs:Datatype label}
- `nonNegativeInteger` {=xsd:nonNegativeInteger .rdfs:Datatype label}
- `positiveInteger` {=xsd:positiveInteger .rdfs:Datatype label}
- `nonPositiveInteger` {=xsd:nonPositiveInteger .rdfs:Datatype label}
- `negativeInteger` {=xsd:negativeInteger .rdfs:Datatype label}
- `unsignedByte` {=xsd:unsignedByte .rdfs:Datatype label}
- `unsignedShort` {=xsd:unsignedShort .rdfs:Datatype label}
- `unsignedInt` {=xsd:unsignedInt .rdfs:Datatype label}
- `unsignedLong` {=xsd:unsignedLong .rdfs:Datatype label}
- `float` {=xsd:float .rdfs:Datatype label}
- `double` {=xsd:double .rdfs:Datatype label}
- `dateTime` {=xsd:dateTime .rdfs:Datatype label}
- `dateTimeStamp` {=xsd:dateTimeStamp .rdfs:Datatype label}
- `date` {=xsd:date .rdfs:Datatype label}
- `time` {=xsd:time .rdfs:Datatype label}
- `duration` {=xsd:duration .rdfs:Datatype label}
- `dayTimeDuration` {=xsd:dayTimeDuration .rdfs:Datatype label}
- `yearMonthDuration` {=xsd:yearMonthDuration .rdfs:Datatype label}
- `gYear` {=xsd:gYear .rdfs:Datatype label}
- `gYearMonth` {=xsd:gYearMonth .rdfs:Datatype label}
- `gMonth` {=xsd:gMonth .rdfs:Datatype label}
- `gMonthDay` {=xsd:gMonthDay .rdfs:Datatype label}
- `gDay` {=xsd:gDay .rdfs:Datatype label}
- `hexBinary` {=xsd:hexBinary .rdfs:Datatype label}
- `base64Binary` {=xsd:base64Binary .rdfs:Datatype label}
- `ID` {=xsd:ID .rdfs:Datatype label}
- `IDREF` {=xsd:IDREF .rdfs:Datatype label}
- `IDREFS` {=xsd:IDREFS .rdfs:Datatype label}
- `ENTITY` {=xsd:ENTITY .rdfs:Datatype label}
- `ENTITIES` {=xsd:ENTITIES .rdfs:Datatype label}
- `NOTATION` {=xsd:NOTATION .rdfs:Datatype label}

### SHACL
- `sh:Shape` {=sh:Shape .rdfs:Class}
  [Shape] {label}
- `sh:NodeShape` {=sh:NodeShape .rdfs:Class}
  [Node shape] {label}
- `sh:PropertyShape` {=sh:PropertyShape .rdfs:Class}
  [Property shape] {label}
- `sh:Parameterizable` {=sh:Parameterizable .rdfs:Class}
  [Parameterizable] {label}
- `sh:targetClass` {=sh:targetClass .rdf:Property}
  [target class] {label}
- `sh:targetNode` {=sh:targetNode .rdf:Property}
  [target node] {label}
- `sh:targetSubjectsOf` {=sh:targetSubjectsOf .rdf:Property}
  [target subjects of] {label}
- `sh:targetObjectsOf` {=sh:targetObjectsOf .rdf:Property}
  [target objects of] {label}
- `sh:target` {=sh:target .rdf:Property}
  [target] {label}
- `sh:path` {=sh:path .rdf:Property}
  [path] {label}
- `sh:alternativePath` {=sh:alternativePath .rdf:Property}
  [alternative path] {label}
- `sh:inversePath` {=sh:inversePath .rdf:Property}
  [inverse path] {label}
- `sh:zeroOrMorePath` {=sh:zeroOrMorePath .rdf:Property}
  [zero or more path] {label}
- `sh:oneOrMorePath` {=sh:oneOrMorePath .rdf:Property}
  [one or more path] {label}
- `sh:zeroOrOnePath` {=sh:zeroOrOnePath .rdf:Property}
  [zero or one path] {label}
- `sh:property` {=sh:property .rdf:Property}
  [property] {label}
- `sh:class` {=sh:class .rdf:Property}
  [class] {label}
- `sh:datatype` {=sh:datatype .rdf:Property}
  [datatype] {label}
- `sh:nodeKind` {=sh:nodeKind .rdf:Property}
  [node kind] {label}
- `sh:node` {=sh:node .rdf:Property}
  [node] {label}
- `sh:in` {=sh:in .rdf:Property}
  [in] {label}
- `sh:hasValue` {=sh:hasValue .rdf:Property}
  [has value] {label}
- `sh:closed` {=sh:closed .rdf:Property}
  [closed] {label}
- `sh:ignoredProperties` {=sh:ignoredProperties .rdf:Property}
  [ignored properties] {label}
- `sh:minCount` {=sh:minCount .rdf:Property}
  [min count] {label}
- `sh:maxCount` {=sh:maxCount .rdf:Property}
  [max count] {label}
- `sh:qualifiedValueShape` {=sh:qualifiedValueShape .rdf:Property}
  [qualified value shape] {label}
- `sh:qualifiedMinCount` {=sh:qualifiedMinCount .rdf:Property}
  [qualified min count] {label}
- `sh:qualifiedMaxCount` {=sh:qualifiedMaxCount .rdf:Property}
  [qualified max count] {label}
- `sh:qualifiedValueShapesDisjoint` {=sh:qualifiedValueShapesDisjoint .rdf:Property}
  [qualified value shapes disjoint] {label}
- `sh:minLength` {=sh:minLength .rdf:Property}
  [min length] {label}
- `sh:maxLength` {=sh:maxLength .rdf:Property}
  [max length] {label}
- `sh:pattern` {=sh:pattern .rdf:Property}
  [pattern] {label}
- `sh:flags` {=sh:flags .rdf:Property}
  [flags] {label}
- `sh:languageIn` {=sh:languageIn .rdf:Property}
  [language in] {label}
- `sh:uniqueLang` {=sh:uniqueLang .rdf:Property}
  [unique languages] {label}
- `sh:equals` {=sh:equals .rdf:Property}
  [equals] {label}
- `sh:disjoint` {=sh:disjoint .rdf:Property}
  [disjoint] {label}
- `sh:lessThan` {=sh:lessThan .rdf:Property}
  [less than] {label}
- `sh:lessThanOrEquals` {=sh:lessThanOrEquals .rdf:Property}
  [less than or equals] {label}
- `sh:minInclusive` {=sh:minInclusive .rdf:Property}
  [min inclusive] {label}
- `sh:maxInclusive` {=sh:maxInclusive .rdf:Property}
  [max inclusive] {label}
- `sh:minExclusive` {=sh:minExclusive .rdf:Property}
  [min exclusive] {label}
- `sh:maxExclusive` {=sh:maxExclusive .rdf:Property}
  [max exclusive] {label}
- `sh:not` {=sh:not .rdf:Property}
  [not] {label}
- `sh:and` {=sh:and .rdf:Property}
  [and] {label}
- `sh:or` {=sh:or .rdf:Property}
  [or] {label}
- `sh:xone` {=sh:xone .rdf:Property}
  [exactly one] {label}
- `sh:ValidationReport` {=sh:ValidationReport .rdfs:Class}
  [Validation report] {label}
- `sh:ValidationResult` {=sh:ValidationResult .rdfs:Class}
  [Validation result] {label}
- `sh:result` {=sh:result .rdf:Property}
  [result] {label}
- `sh:resultSeverity` {=sh:resultSeverity .rdf:Property}
  [result severity] {label}
- `sh:resultMessage` {=sh:resultMessage .rdf:Property}
  [result message] {label}
- `sh:resultPath` {=sh:resultPath .rdf:Property}
  [result path] {label}
- `sh:sourceShape` {=sh:sourceShape .rdf:Property}
  [source shape] {label}
- `sh:sourceConstraint` {=sh:sourceConstraint .rdf:Property}
  [source constraint] {label}
- `sh:sourceConstraintComponent` {=sh:sourceConstraintComponent .rdf:Property}
  [source constraint component] {label}
- `sh:resultAnnotation` {=sh:resultAnnotation .rdf:Property}
  [result annotation] {label}
- `sh:severity` {=sh:severity .rdf:Property}
  [severity] {label}
- `sh:message` {=sh:message .rdf:Property}
  [message] {label}
- `sh:defaultValue` {=sh:defaultValue .rdf:Property}
  [default value] {label}
- `sh:deactivated` {=sh:deactivated .rdf:Property}
  [deactivated] {label}
- `sh:name` {=sh:name .rdf:Property}
  [name] {label}
- `sh:description` {=sh:description .rdf:Property}
  [description] {label}
- `sh:order` {=sh:order .rdf:Property}
  [order] {label}
- `sh:group` {=sh:group .rdf:Property}
  [group] {label}
- `sh:ConstraintComponent` {=sh:ConstraintComponent .rdfs:Class}
  [Constraint component] {label}
- `sh:Parameter` {=sh:Parameter .rdfs:Class}
  [Parameter] {label}
- `sh:parameter` {=sh:parameter .rdf:Property}
  [parameter] {label}
- `sh:Validator` {=sh:Validator .rdfs:Class}
  [Validator] {label}
- `sh:SPARQLConstraint` {=sh:SPARQLConstraint .rdfs:Class}
  [SPARQL constraint] {label}
- `sh:SPARQLExecutable` {=sh:SPARQLExecutable .rdfs:Class}
  [SPARQL executable] {label}
- `sh:SPARQLSelectExecutable` {=sh:SPARQLSelectExecutable .rdfs:Class}
  [SPARQL SELECT executable] {label}
- `sh:SPARQLAskExecutable` {=sh:SPARQLAskExecutable .rdfs:Class}
  [SPARQL ASK executable] {label}
- `sh:SPARQLConstructExecutable` {=sh:SPARQLConstructExecutable .rdfs:Class}
  [SPARQL CONSTRUCT executable] {label}
- `sh:SPARQLUpdateExecutable` {=sh:SPARQLUpdateExecutable .rdfs:Class}
  [SPARQL UPDATE executable] {label}
- `sh:SPARQLSelectValidator` {=sh:SPARQLSelectValidator .rdfs:Class}
  [SPARQL SELECT validator] {label}
- `sh:SPARQLAskValidator` {=sh:SPARQLAskValidator .rdfs:Class}
  [SPARQL ASK validator] {label}
- `sh:SPARQLFunction` {=sh:SPARQLFunction .rdfs:Class}
  [SPARQL function] {label}
- `sh:SPARQLRule` {=sh:SPARQLRule .rdfs:Class}
  [SPARQL CONSTRUCT rule] {label}
- `sh:JSConstraint` {=sh:JSConstraint .rdfs:Class}
  [JavaScript-based constraint] {label}
- `sh:JSExecutable` {=sh:JSExecutable .rdfs:Class}
  [JavaScript executable] {label}
- `sh:JSLibrary` {=sh:JSLibrary .rdfs:Class}
  [JavaScript library] {label}
- `sh:JSFunction` {=sh:JSFunction .rdfs:Class}
  [JavaScript function] {label}
- `sh:JSRule` {=sh:JSRule .rdfs:Class}
  [JavaScript rule] {label}
- `sh:JSValidator` {=sh:JSValidator .rdfs:Class}
  [JavaScript validator] {label}
- `sh:TripleRule` {=sh:TripleRule .rdfs:Class}
  [A rule based on triple (subject, predicate, object) pattern.] {label}
- `sh:Function` {=sh:Function .rdfs:Class}
  [Function] {label}
- `sh:Target` {=sh:Target .rdfs:Class}
  [Target] {label}
- `sh:TargetType` {=sh:TargetType .rdfs:Class}
  [Target type] {label}
- `sh:SPARQLTarget` {=sh:SPARQLTarget .rdfs:Class}
  [SPARQL target] {label}
- `sh:SPARQLTargetType` {=sh:SPARQLTargetType .rdfs:Class}
  [SPARQL target type] {label}
- `sh:JSTarget` {=sh:JSTarget .rdfs:Class}
  [JavaScript target] {label}
- `sh:JSTargetType` {=sh:JSTargetType .rdfs:Class}
  [JavaScript target type] {label}
- `sh:Rule` {=sh:Rule .rdfs:Class}
  [Rule] {label}
- `sh:PropertyGroup` {=sh:PropertyGroup .rdfs:Class}
  [Property group] {label}
- `sh:ResultAnnotation` {=sh:ResultAnnotation .rdfs:Class}
  [Result annotation] {label}
- `sh:NodeKind` {=sh:NodeKind .rdfs:Class}
  [Node kind] {label}
- `sh:PrefixDeclaration` {=sh:PrefixDeclaration .rdfs:Class}
  [Prefix declaration] {label}
- `sh:Severity` {=sh:Severity .rdfs:Class}
  [Severity] {label}
- `sh:jsLibraryURL` {=sh:jsLibraryURL .rdf:Property}
  [JavaScript library URL] {label}
- `sh:AbstractResult` {=sh:AbstractResult .rdfs:Class}
  [Abstract result] {label}
- `sh:this` {=sh:this .rdfs:Resource}
  [this] {label}
- `sh:subject` {=sh:subject .rdf:Property}
  [subject] {label}
- `sh:predicate` {=sh:predicate .rdf:Property}
  [predicate] {label}
- `sh:object` {=sh:object .rdf:Property}
  [object] {label}
- `sh:value` {=sh:value .rdf:Property}
  [value] {label}
- `sh:nodes` {=sh:nodes .rdf:Property}
  [nodes] {label}
- `sh:union` {=sh:union .rdf:Property}
  [union] {label}
- `sh:intersection` {=sh:intersection .rdf:Property}
  [intersection] {label}
- `sh:focusNode` {=sh:focusNode .rdf:Property}
  [focus node] {label}
- `sh:rule` {=sh:rule .rdf:Property}
  [rule] {label}
- `sh:validator` {=sh:validator .rdf:Property}
  [validator] {label}
- `sh:nodeValidator` {=sh:nodeValidator .rdf:Property}
  [shape validator] {label}
- `sh:propertyValidator` {=sh:propertyValidator .rdf:Property}
  [property validator] {label}
- `sh:sparql` {=sh:sparql .rdf:Property}
  [constraint (in SPARQL)] {label}
- `sh:js` {=sh:js .rdf:Property}
  [JavaScript constraint] {label}
- `sh:jsLibrary` {=sh:jsLibrary .rdf:Property}
  [JavaScript library] {label}
- `sh:jsFunctionName` {=sh:jsFunctionName .rdf:Property}
  [JavaScript function name] {label}
- `sh:select` {=sh:select .rdf:Property}
  [select] {label}
- `sh:ask` {=sh:ask .rdf:Property}
  [ask] {label}
- `sh:construct` {=sh:construct .rdf:Property}
  [construct] {label}
- `sh:update` {=sh:update .rdf:Property}
  [update] {label}
- `sh:expression` {=sh:expression .rdf:Property}
  [expression] {label}
- `sh:condition` {=sh:condition .rdf:Property}
  [condition] {label}
- `sh:filterShape` {=sh:filterShape .rdf:Property}
  [filter shape] {label}
- `sh:optional` {=sh:optional .rdf:Property}
  [optional] {label}
- `sh:returnType` {=sh:returnType .rdf:Property}
  [return type] {label}
- `sh:conforms` {=sh:conforms .rdf:Property}
  [conforms] {label}
- `sh:entailment` {=sh:entailment .rdf:Property}
  [entailment] {label}
- `sh:detail` {=sh:detail .rdf:Property}
  [detail] {label}
- `sh:annotationProperty` {=sh:annotationProperty .rdf:Property}
  [annotation property] {label}
- `sh:annotationValue` {=sh:annotationValue .rdf:Property}
  [annotation value] {label}
- `sh:annotationVarName` {=sh:annotationVarName .rdf:Property}
  [annotation variable name] {label}
- `sh:labelTemplate` {=sh:labelTemplate .rdf:Property}
  [label template] {label}
- `sh:prefix` {=sh:prefix .rdf:Property}
  [prefix] {label}
- `sh:prefixes` {=sh:prefixes .rdf:Property}
  [prefixes] {label}
- `sh:namespace` {=sh:namespace .rdf:Property}
  [namespace] {label}
- `sh:declare` {=sh:declare .rdf:Property}
  [declare] {label}
- `sh:shapesGraph` {=sh:shapesGraph .rdf:Property}
  [shapes graph] {label}
- `sh:shapesGraphWellFormed` {=sh:shapesGraphWellFormed .rdf:Property}
  [shapes graph well-formed] {label}
- `sh:suggestedShapesGraph` {=sh:suggestedShapesGraph .rdf:Property}
  [suggested shapes graph] {label}
- `sh:IRI` {=sh:IRI .sh:NodeKind}
  [IRI] {label}
- `sh:BlankNode` {=sh:BlankNode .sh:NodeKind}
  [Blank node] {label}
- `sh:Literal` {=sh:Literal .sh:NodeKind}
  [Literal] {label}
- `sh:IRIOrLiteral` {=sh:IRIOrLiteral .sh:NodeKind}
  [IRI or literal] {label}
- `sh:BlankNodeOrIRI` {=sh:BlankNodeOrIRI .sh:NodeKind}
  [Blank node or IRI] {label}
- `sh:BlankNodeOrLiteral` {=sh:BlankNodeOrLiteral .sh:NodeKind}
  [Blank node or literal] {label}
- `sh:Violation` {=sh:Violation .sh:Severity}
  [Violation] {label}
- `sh:Warning` {=sh:Warning .sh:Severity}
  [Warning] {label}
- `sh:Info` {=sh:Info .sh:Severity}
  [Info] {label}
- `sh:AndConstraintComponent` {=sh:AndConstraintComponent .sh:ConstraintComponent}
  [And constraint component] {label}
- `sh:OrConstraintComponent` {=sh:OrConstraintComponent .sh:ConstraintComponent}
  [Or constraint component] {label}
- `sh:XoneConstraintComponent` {=sh:XoneConstraintComponent .sh:ConstraintComponent}
  [Exactly one constraint component] {label}
- `sh:NotConstraintComponent` {=sh:NotConstraintComponent .sh:ConstraintComponent}
  [Not constraint component] {label}
- `sh:ClassConstraintComponent` {=sh:ClassConstraintComponent .sh:ConstraintComponent}
  [Class constraint component] {label}
- `sh:DatatypeConstraintComponent` {=sh:DatatypeConstraintComponent .sh:ConstraintComponent}
  [Datatype constraint component] {label}
- `sh:NodeConstraintComponent` {=sh:NodeConstraintComponent .sh:ConstraintComponent}
  [Node constraint component] {label}
- `sh:NodeKindConstraintComponent` {=sh:NodeKindConstraintComponent .sh:ConstraintComponent}
  [Node-kind constraint component] {label}
- `sh:InConstraintComponent` {=sh:InConstraintComponent .sh:ConstraintComponent}
  [In constraint component] {label}
- `sh:HasValueConstraintComponent` {=sh:HasValueConstraintComponent .sh:ConstraintComponent}
  [Has-value constraint component] {label}
- `sh:MinCountConstraintComponent` {=sh:MinCountConstraintComponent .sh:ConstraintComponent}
  [Min-count constraint component] {label}
- `sh:MaxCountConstraintComponent` {=sh:MaxCountConstraintComponent .sh:ConstraintComponent}
  [Max-count constraint component] {label}
- `sh:MinLengthConstraintComponent` {=sh:MinLengthConstraintComponent .sh:ConstraintComponent}
  [Min-length constraint component] {label}
- `sh:MaxLengthConstraintComponent` {=sh:MaxLengthConstraintComponent .sh:ConstraintComponent}
  [Max-length constraint component] {label}
- `sh:PatternConstraintComponent` {=sh:PatternConstraintComponent .sh:ConstraintComponent}
  [Pattern constraint component] {label}
- `sh:LanguageInConstraintComponent` {=sh:LanguageInConstraintComponent .sh:ConstraintComponent}
  [Language-in constraint component] {label}
- `sh:UniqueLangConstraintComponent` {=sh:UniqueLangConstraintComponent .sh:ConstraintComponent}
  [Unique-languages constraint component] {label}
- `sh:EqualsConstraintComponent` {=sh:EqualsConstraintComponent .sh:ConstraintComponent}
  [Equals constraint component] {label}
- `sh:DisjointConstraintComponent` {=sh:DisjointConstraintComponent .sh:ConstraintComponent}
  [Disjoint constraint component] {label}
- `sh:LessThanConstraintComponent` {=sh:LessThanConstraintComponent .sh:ConstraintComponent}
  [Less-than constraint component] {label}
- `sh:LessThanOrEqualsConstraintComponent` {=sh:LessThanOrEqualsConstraintComponent .sh:ConstraintComponent}
  [less-than-or-equals constraint component] {label}
- `sh:MinInclusiveConstraintComponent` {=sh:MinInclusiveConstraintComponent .sh:ConstraintComponent}
  [Min-inclusive constraint component] {label}
- `sh:MaxInclusiveConstraintComponent` {=sh:MaxInclusiveConstraintComponent .sh:ConstraintComponent}
  [Max-inclusive constraint component] {label}
- `sh:MinExclusiveConstraintComponent` {=sh:MinExclusiveConstraintComponent .sh:ConstraintComponent}
  [Min-exclusive constraint component] {label}
- `sh:MaxExclusiveConstraintComponent` {=sh:MaxExclusiveConstraintComponent .sh:ConstraintComponent}
  [Max-exclusive constraint component] {label}
- `sh:ClosedConstraintComponent` {=sh:ClosedConstraintComponent .sh:ConstraintComponent}
  [Closed constraint component] {label}
- `sh:PropertyConstraintComponent` {=sh:PropertyConstraintComponent .sh:ConstraintComponent}
  [Property constraint component] {label}
- `sh:QualifiedMinCountConstraintComponent` {=sh:QualifiedMinCountConstraintComponent .sh:ConstraintComponent}
  [Qualified-min-count constraint component] {label}
- `sh:QualifiedMaxCountConstraintComponent` {=sh:QualifiedMaxCountConstraintComponent .sh:ConstraintComponent}
  [Qualified-max-count constraint component] {label}
- `sh:ExpressionConstraintComponent` {=sh:ExpressionConstraintComponent .sh:ConstraintComponent}
  [Expression constraint component] {label}
- `sh:SPARQLConstraintComponent` {=sh:SPARQLConstraintComponent .sh:ConstraintComponent}
  [SPARQL constraint component] {label}
- `sh:JSConstraintComponent` {=sh:JSConstraintComponent .sh:ConstraintComponent}
  [JavaScript constraint component] {label}
- `sh:AndConstraintComponent-and` {=sh:AndConstraintComponent-and .sh:Parameter}
  [And Constraint Component-and] {label}
- `sh:OrConstraintComponent-or` {=sh:OrConstraintComponent-or .sh:Parameter}
  [Or Constraint Component-or] {label}
- `sh:XoneConstraintComponent-xone` {=sh:XoneConstraintComponent-xone .sh:Parameter}
  [Xone Constraint Component-xone] {label}
- `sh:NotConstraintComponent-not` {=sh:NotConstraintComponent-not .sh:Parameter}
  [Not Constraint Component-not] {label}
- `sh:ClassConstraintComponent-class` {=sh:ClassConstraintComponent-class .sh:Parameter}
  [Class Constraint Component-class] {label}
- `sh:DatatypeConstraintComponent-datatype` {=sh:DatatypeConstraintComponent-datatype .sh:Parameter}
  [Datatype Constraint Component-datatype] {label}
- `sh:NodeConstraintComponent-node` {=sh:NodeConstraintComponent-node .sh:Parameter}
  [Node Constraint Component-node] {label}
- `sh:NodeKindConstraintComponent-nodeKind` {=sh:NodeKindConstraintComponent-nodeKind .sh:Parameter}
  [Node Kind Constraint Component-node Kind] {label}
- `sh:InConstraintComponent-in` {=sh:InConstraintComponent-in .sh:Parameter}
  [In Constraint Component-in] {label}
- `sh:HasValueConstraintComponent-hasValue` {=sh:HasValueConstraintComponent-hasValue .sh:Parameter}
  [Has Value Constraint Component-has Value] {label}
- `sh:MinCountConstraintComponent-minCount` {=sh:MinCountConstraintComponent-minCount .sh:Parameter .xsd:integer}
  [Min Count Constraint Component-min Count] {label}
- `sh:MaxCountConstraintComponent-maxCount` {=sh:MaxCountConstraintComponent-maxCount .sh:Parameter .xsd:integer}
  [Max Count Constraint Component-max Count] {label}
- `sh:MinLengthConstraintComponent-minLength` {=sh:MinLengthConstraintComponent-minLength .sh:Parameter .xsd:integer}
  [Min Length Constraint Component-min Length] {label}
- `sh:MaxLengthConstraintComponent-maxLength` {=sh:MaxLengthConstraintComponent-maxLength .sh:Parameter .xsd:integer}
  [Max Length Constraint Component-max Length] {label}
- `sh:PatternConstraintComponent-pattern` {=sh:PatternConstraintComponent-pattern .sh:Parameter .xsd:string}
  [Pattern Constraint Component-pattern] {label}
- `sh:PatternConstraintComponent-flags` {=sh:PatternConstraintComponent-flags .sh:Parameter .xsd:string}
  [Pattern Constraint Component-flags] {label}
- `sh:LanguageInConstraintComponent-languageIn` {=sh:LanguageInConstraintComponent-languageIn .sh:Parameter}
  [Language In Constraint Component-language In] {label}
- `sh:UniqueLangConstraintComponent-uniqueLang` {=sh:UniqueLangConstraintComponent-uniqueLang .sh:Parameter .xsd:boolean}
  [Unique Lang Constraint Component-unique Lang] {label}
- `sh:EqualsConstraintComponent-equals` {=sh:EqualsConstraintComponent-equals .sh:Parameter}
  [Equals Constraint Component-equals] {label}
- `sh:DisjointConstraintComponent-disjoint` {=sh:DisjointConstraintComponent-disjoint .sh:Parameter}
  [Disjoint Constraint Component-disjoint] {label}
- `sh:LessThanConstraintComponent-lessThan` {=sh:LessThanConstraintComponent-lessThan .sh:Parameter}
  [Less Than Constraint Component-less Than] {label}
- `sh:LessThanOrEqualsConstraintComponent-lessThanOrEquals` {=sh:LessThanOrEqualsConstraintComponent-lessThanOrEquals .sh:Parameter}
  [Less Than Or Equals Constraint Component-less Than Or Equals] {label}
- `sh:MinInclusiveConstraintComponent-minInclusive` {=sh:MinInclusiveConstraintComponent-minInclusive .sh:Parameter}
  [Min Inclusive Constraint Component-min Inclusive] {label}
- `sh:MaxInclusiveConstraintComponent-maxInclusive` {=sh:MaxInclusiveConstraintComponent-maxInclusive .sh:Parameter}
  [Max Inclusive Constraint Component-max Inclusive] {label}
- `sh:MinExclusiveConstraintComponent-minExclusive` {=sh:MinExclusiveConstraintComponent-minExclusive .sh:Parameter}
  [Min Exclusive Constraint Component-min Exclusive] {label}
- `sh:MaxExclusiveConstraintComponent-maxExclusive` {=sh:MaxExclusiveConstraintComponent-maxExclusive .sh:Parameter}
  [Max Exclusive Constraint Component-max Exclusive] {label}
- `sh:ClosedConstraintComponent-closed` {=sh:ClosedConstraintComponent-closed .sh:Parameter .xsd:boolean}
  [Closed Constraint Component-closed] {label}
- `sh:ClosedConstraintComponent-ignoredProperties` {=sh:ClosedConstraintComponent-ignoredProperties .sh:Parameter}
  [Closed Constraint Component-ignored Properties] {label}
- `sh:PropertyConstraintComponent-property` {=sh:PropertyConstraintComponent-property .sh:Parameter}
  [Property Constraint Component-property] {label}
- `sh:QualifiedMinCountConstraintComponent-qualifiedMinCount` {=sh:QualifiedMinCountConstraintComponent-qualifiedMinCount .sh:Parameter .xsd:integer}
  [Qualified Min Count Constraint Component-qualified Min Count] {label}
- `sh:QualifiedMinCountConstraintComponent-qualifiedValueShape` {=sh:QualifiedMinCountConstraintComponent-qualifiedValueShape .sh:Parameter}
  [Qualified Min Count Constraint Component-qualified Value Shape] {label}
- `sh:QualifiedMinCountConstraintComponent-qualifiedValueShapesDisjoint` {=sh:QualifiedMinCountConstraintComponent-qualifiedValueShapesDisjoint .sh:Parameter .xsd:boolean}
  [Qualified Min Count Constraint Component-qualified Value Shapes Disjoint] {label}
- `sh:QualifiedMaxCountConstraintComponent-qualifiedMaxCount` {=sh:QualifiedMaxCountConstraintComponent-qualifiedMaxCount .sh:Parameter .xsd:integer}
  [Qualified Max Count Constraint Component-qualified Max Count] {label}
- `sh:QualifiedMaxCountConstraintComponent-qualifiedValueShape` {=sh:QualifiedMaxCountConstraintComponent-qualifiedValueShape .sh:Parameter}
  [Qualified Max Count Constraint Component-qualified Value Shape] {label}
- `sh:QualifiedMaxCountConstraintComponent-qualifiedValueShapesDisjoint` {=sh:QualifiedMaxCountConstraintComponent-qualifiedValueShapesDisjoint .sh:Parameter .xsd:boolean}
  [Qualified Max Count Constraint Component-qualified Value Shapes Disjoint] {label}
- `sh:ExpressionConstraintComponent-expression` {=sh:ExpressionConstraintComponent-expression .sh:Parameter}
  [Expression Constraint Component-expression] {label}
- `sh:SPARQLConstraintComponent-sparql` {=sh:SPARQLConstraintComponent-sparql .sh:Parameter}
  [SPARQLConstraint Component-sparql] {label}
- `sh:JSConstraint-js` {=sh:JSConstraint-js .sh:Parameter}
  [JSConstraint-js] {label}

### PROV-O
- `prov:Entity` {=prov:Entity .owl:Class}
  [Entity] {label}
- `prov:Activity` {=prov:Activity .owl:Class}
  [Activity] {label}
- `prov:Agent` {=prov:Agent .owl:Class}
  [Agent] {label}
- `prov:Person` {=prov:Person .owl:Class}
  [Person] {label}
- `prov:Organization` {=prov:Organization .owl:Class}
  [Organization] {label}
- `prov:SoftwareAgent` {=prov:SoftwareAgent .owl:Class}
  [SoftwareAgent] {label}
- `prov:wasDerivedFrom` {=prov:wasDerivedFrom .owl:ObjectProperty}
  [wasDerivedFrom] {label}
- `prov:wasAttributedTo` {=prov:wasAttributedTo .owl:ObjectProperty}
  [wasAttributedTo] {label}
- `prov:wasAssociatedWith` {=prov:wasAssociatedWith .owl:ObjectProperty}
  [wasAssociatedWith] {label}
- `prov:wasInformedBy` {=prov:wasInformedBy .owl:ObjectProperty}
  [wasInformedBy] {label}
- `prov:used` {=prov:used .owl:ObjectProperty}
  [used] {label}
- `prov:generated` {=prov:generated .owl:ObjectProperty}
  [generated] {label}
- `prov:wasGeneratedBy` {=prov:wasGeneratedBy .owl:ObjectProperty}
  [wasGeneratedBy] {label}
- `prov:invalidated` {=prov:invalidated .owl:ObjectProperty}
  [invalidated] {label}
- `prov:wasInvalidatedBy` {=prov:wasInvalidatedBy .owl:ObjectProperty}
  [wasInvalidatedBy] {label}
- `prov:wasStartedBy` {=prov:wasStartedBy .owl:ObjectProperty}
  [wasStartedBy] {label}
- `prov:wasEndedBy` {=prov:wasEndedBy .owl:ObjectProperty}
  [wasEndedBy] {label}
- `prov:wasQuotedFrom` {=prov:wasQuotedFrom .owl:ObjectProperty}
  [wasQuotedFrom] {label}
- `prov:wasInfluencedBy` {=prov:wasInfluencedBy .owl:ObjectProperty}
  [wasInfluencedBy] {label}
- `prov:actedOnBehalfOf` {=prov:actedOnBehalfOf .owl:ObjectProperty}
  [actedOnBehalfOf] {label}
- `prov:atLocation` {=prov:atLocation .owl:ObjectProperty}
  [atLocation] {label}
- `prov:value` {=prov:value .owl:DatatypeProperty}
  [value] {label}
- `prov:startedAtTime` {=prov:startedAtTime .owl:DatatypeProperty}
  [startedAtTime] {label}
- `prov:endedAtTime` {=prov:endedAtTime .owl:DatatypeProperty}
  [endedAtTime] {label}
- `prov:generatedAtTime` {=prov:generatedAtTime .owl:DatatypeProperty}
  [generatedAtTime] {label}
- `prov:invalidatedAtTime` {=prov:invalidatedAtTime .owl:DatatypeProperty}
  [invalidatedAtTime] {label}
- `prov:atTime` {=prov:atTime .owl:DatatypeProperty}
  [atTime] {label}
- `prov:Influence` {=prov:Influence .owl:Class}
  [Influence] {label}
- `prov:entity` {=prov:entity .owl:ObjectProperty}
  [entity] {label}
- `prov:activity` {=prov:activity .owl:ObjectProperty}
  [activity] {label}
- `prov:agent` {=prov:agent .owl:ObjectProperty}
  [agent] {label}
- `prov:influencer` {=prov:influencer .owl:ObjectProperty}
  [influencer] {label}
- `prov:hadActivity` {=prov:hadActivity .owl:ObjectProperty}
  [hadActivity] {label}
- `prov:hadRole` {=prov:hadRole .owl:ObjectProperty}
  [hadRole] {label}
- `prov:InstantaneousEvent` {=prov:InstantaneousEvent .owl:Class}
  [InstantaneousEvent] {label}
- `prov:EntityInfluence` {=prov:EntityInfluence .owl:Class}
  [EntityInfluence] {label}
- `prov:ActivityInfluence` {=prov:ActivityInfluence .owl:Class}
  [ActivityInfluence] {label}
- `prov:AgentInfluence` {=prov:AgentInfluence .owl:Class}
  [AgentInfluence] {label}
- `prov:Usage` {=prov:Usage .owl:Class}
  [Usage] {label}
- `prov:Generation` {=prov:Generation .owl:Class}
  [Generation] {label}
- `prov:Invalidation` {=prov:Invalidation .owl:Class}
  [Invalidation] {label}
- `prov:Start` {=prov:Start .owl:Class}
  [Start] {label}
- `prov:End` {=prov:End .owl:Class}
  [End] {label}
- `prov:Communication` {=prov:Communication .owl:Class}
  [Communication] {label}
- `prov:Derivation` {=prov:Derivation .owl:Class}
  [Derivation] {label}
- `prov:Revision` {=prov:Revision .owl:Class}
  [Revision] {label}
- `prov:Quotation` {=prov:Quotation .owl:Class}
  [Quotation] {label}
- `prov:PrimarySource` {=prov:PrimarySource .owl:Class}
  [PrimarySource] {label}
- `prov:Attribution` {=prov:Attribution .owl:Class}
  [Attribution] {label}
- `prov:Association` {=prov:Association .owl:Class}
  [Association] {label}
- `prov:Delegation` {=prov:Delegation .owl:Class}
  [Delegation] {label}
- `prov:Collection` {=prov:Collection .owl:Class}
  [Collection] {label}
- `prov:Bundle` {=prov:Bundle .owl:Class}
  [Bundle] {label}
- `prov:EmptyCollection` {=prov:EmptyCollection .owl:Class .owl:NamedIndividual}
  [EmptyCollection] {label}
- `prov:hadMember` {=prov:hadMember .owl:ObjectProperty}
  [hadMember] {label}
- `prov:Plan` {=prov:Plan .owl:Class}
  [Plan] {label}
- `prov:hadPlan` {=prov:hadPlan .owl:ObjectProperty}
  [hadPlan] {label}
- `prov:Role` {=prov:Role .owl:Class}
  [Role] {label}
- `prov:Location` {=prov:Location .owl:Class}
  [Location] {label}
- `prov:qualifiedUsage` {=prov:qualifiedUsage .owl:ObjectProperty}
  [qualifiedUsage] {label}
- `prov:qualifiedGeneration` {=prov:qualifiedGeneration .owl:ObjectProperty}
  [qualifiedGeneration] {label}
- `prov:qualifiedInvalidation` {=prov:qualifiedInvalidation .owl:ObjectProperty}
  [qualifiedInvalidation] {label}
- `prov:qualifiedStart` {=prov:qualifiedStart .owl:ObjectProperty}
  [qualifiedStart] {label}
- `prov:qualifiedEnd` {=prov:qualifiedEnd .owl:ObjectProperty}
  [qualifiedEnd] {label}
- `prov:qualifiedCommunication` {=prov:qualifiedCommunication .owl:ObjectProperty}
  [qualifiedCommunication] {label}
- `prov:qualifiedDerivation` {=prov:qualifiedDerivation .owl:ObjectProperty}
  [qualifiedDerivation] {label}
- `prov:qualifiedRevision` {=prov:qualifiedRevision .owl:ObjectProperty}
  [qualifiedRevision] {label}
- `prov:qualifiedQuotation` {=prov:qualifiedQuotation .owl:ObjectProperty}
  [qualifiedQuotation] {label}
- `prov:qualifiedPrimarySource` {=prov:qualifiedPrimarySource .owl:ObjectProperty}
  [qualifiedPrimarySource] {label}
- `prov:qualifiedAttribution` {=prov:qualifiedAttribution .owl:ObjectProperty}
  [qualifiedAttribution] {label}
- `prov:qualifiedAssociation` {=prov:qualifiedAssociation .owl:ObjectProperty}
  [qualifiedAssociation] {label}
- `prov:qualifiedDelegation` {=prov:qualifiedDelegation .owl:ObjectProperty}
  [qualifiedDelegation] {label}
- `prov:qualifiedInfluence` {=prov:qualifiedInfluence .owl:ObjectProperty}
  [qualifiedInfluence] {label}
- `prov:specializationOf` {=prov:specializationOf .owl:AnnotationProperty .owl:ObjectProperty}
  [specializationOf] {label}
- `prov:alternateOf` {=prov:alternateOf .owl:ObjectProperty}
  [alternateOf] {label}
- `prov:wasRevisionOf` {=prov:wasRevisionOf .owl:AnnotationProperty .owl:ObjectProperty}
  [wasRevisionOf] {label}
- `prov:hadPrimarySource` {=prov:hadPrimarySource .owl:ObjectProperty}
  [hadPrimarySource] {label}
- `prov:influenced` {=prov:influenced .owl:ObjectProperty}
  [influenced] {label}
- `prov:hadUsage` {=prov:hadUsage .owl:ObjectProperty}
  [hadUsage] {label}
- `prov:hadGeneration` {=prov:hadGeneration .owl:ObjectProperty}
  [hadGeneration] {label}
- `prov:category` {=prov:category .owl:AnnotationProperty}
  [Category] {label}
- `prov:component` {=prov:component .owl:AnnotationProperty}
  [Component] {label}
- `prov:definition` {=prov:definition .owl:AnnotationProperty}
  [Definition] {label}
- `prov:dm` {=prov:dm .owl:AnnotationProperty}
  [Dm] {label}
- `prov:n` {=prov:n .owl:AnnotationProperty}
  [N] {label}
- `prov:constraints` {=prov:constraints .owl:AnnotationProperty}
  [Constraints] {label}
- `prov:editorialNote` {=prov:editorialNote .owl:AnnotationProperty}
  [Editorial Note] {label}
- `prov:editorsDefinition` {=prov:editorsDefinition .owl:AnnotationProperty}
  [Editors Definition] {label}
- `prov:inverse` {=prov:inverse .owl:AnnotationProperty}
  [Inverse] {label}
- `prov:qualifiedForm` {=prov:qualifiedForm .owl:AnnotationProperty}
  [Qualified Form] {label}
- `prov:unqualifiedForm` {=prov:unqualifiedForm .owl:AnnotationProperty}
  [Unqualified Form] {label}
- `prov:sharesDefinitionWith` {=prov:sharesDefinitionWith .owl:AnnotationProperty}
  [Shares Definition With] {label}
- `prov:aq` {=prov:aq .owl:AnnotationProperty}
  [Aq] {label}
- `prov:order` {=prov:order .owl:AnnotationProperty}
  [Order] {label}
- `prov:todo` {=prov:todo .owl:AnnotationProperty}
  [Todo] {label}
