#!/usr/bin/env node
/**
 * walk.mjs — verifies ontologies/walk.md declares every term of the five
 * foundation ontologies (rdf, rdfs, xsd, shacl, prov-o) as a typed, labeled
 * node in the walk's own parse graph.
 *
 * walk.md is now hand-authored narrative — this script does NOT generate it.
 * It parses the document and checks, for every IRI defined by the five source
 * ontologies, that the walk graph contains:
 *   - at least one rdf:type triple            (error if absent)
 *   - at least one rdfs:label triple          (error if absent)
 *   - declared types matching the ontology's  (warning if different —
 *     modulo the owl:→rdfs:/rdf: translation documented at TYPE_CANON)
 *   - label text matching the ontology's      (warning if different)
 *
 * It also reports progress toward the end state: walk.md's quad set vs the
 * merged five-ontology quad set, excluding rdfs:isDefinedBy and rdfs:comment
 * noise. That diff is informational for now — the walk narrates axioms
 * (domain/range/subClassOf/…) step by step.
 *
 * Exit 0 = full coverage; exit 1 = gaps found.
 *
 * Usage:  node ontologies/walk.mjs                          # coverage + merged-graph report
 *         node ontologies/walk.mjs --snapshot <file>        # save walk quad set
 *         node ontologies/walk.mjs --oracle <file>          # verify quad set unchanged
 *
 * The oracle compares QUAD SETS, not generate() text — generate preserves
 * document order, but narrative condensation is free to reorder carriers as
 * long as the graph itself is untouched.
 */
import { readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'
import { parse, evaluate } from '../src/index.js'

const here = dirname(fileURLToPath(import.meta.url))
const WALK = join(here, 'walk.md')
const arg = flag => { const i = process.argv.indexOf(flag); return i >= 0 ? process.argv[i + 1] : null }
const SNAPSHOT = arg('--snapshot')
const ORACLE = arg('--oracle')

const LAYERS = [
  { name: 'RDF', file: 'rdf.md', ns: 'http://www.w3.org/1999/02/22-rdf-syntax-ns#' },
  { name: 'RDFS', file: 'rdfs.md', ns: 'http://www.w3.org/2000/01/rdf-schema#' },
  { name: 'XSD', file: 'xsd.md', ns: 'http://www.w3.org/2001/XMLSchema#' },
  { name: 'SHACL', file: 'shacl.md', ns: 'http://www.w3.org/ns/shacl#' },
  { name: 'PROV-O', file: 'prov-o.md', ns: 'http://www.w3.org/ns/prov#' },
]

const RDF_TYPE = 'http://www.w3.org/1999/02/22-rdf-syntax-ns#type'
const RDFS_LABEL = 'http://www.w3.org/2000/01/rdf-schema#label'
const OWL_NS = 'http://www.w3.org/2002/07/owl#'

// walk.md deliberately translates OWL typing into the RDF/RDFS vocabulary:
//   owl:Class                -> rdfs:Class
//   owl:ObjectProperty       -> rdf:Property
//   owl:DatatypeProperty     -> rdf:Property
//   owl:AnnotationProperty   -> rdf:Property
//   owl:NamedIndividual      -> (dropped — walk carries no OWL individuals)
// Canonicalize rdf:type objects through this map on BOTH sides so the
// translation compares equal; NamedIndividual type quads are ignored as noise.
const TYPE_CANON = new Map([
  [`${OWL_NS}Class`, 'http://www.w3.org/2000/01/rdf-schema#Class'],
  [`${OWL_NS}ObjectProperty`, 'http://www.w3.org/1999/02/22-rdf-syntax-ns#Property'],
  [`${OWL_NS}DatatypeProperty`, 'http://www.w3.org/1999/02/22-rdf-syntax-ns#Property'],
  [`${OWL_NS}AnnotationProperty`, 'http://www.w3.org/1999/02/22-rdf-syntax-ns#Property'],
])
const OWL_NAMED_INDIVIDUAL = `${OWL_NS}NamedIndividual`
const isTypeQuad = q => q.predicate.value === RDF_TYPE
const canonType = q => isTypeQuad(q) ? (TYPE_CANON.get(q.object.value) ?? q.object.value) : q.object.value
const isIgnoredType = q => isTypeQuad(q) && q.object.value === OWL_NAMED_INDIVIDUAL

// ── term index: iri -> { types:Set, label } from the source ontologies ───────
const NOISE = new Set([
  'http://www.w3.org/2000/01/rdf-schema#isDefinedBy',
  'http://www.w3.org/2000/01/rdf-schema#comment',
])

// Terms excluded from walk.md - implementation-specific noise not relevant for MD-LD
const SHACL_NS = 'http://www.w3.org/ns/shacl#'
const XSD_NS = 'http://www.w3.org/2001/XMLSchema#'
const PROV_NS = 'http://www.w3.org/ns/prov#'
const EXCLUDED_TERMS = new Set([
  // PROV-O self-documentation properties (annotation properties for ontology docs)
  `${PROV_NS}category`,
  `${PROV_NS}component`,
  `${PROV_NS}constraints`,
  `${PROV_NS}definition`,
  `${PROV_NS}editorsDefinition`,
  `${PROV_NS}dm`,
  `${PROV_NS}n`,
  `${PROV_NS}editorialNote`,
  `${PROV_NS}inverse`,
  `${PROV_NS}qualifiedForm`,
  `${PROV_NS}unqualifiedForm`,
  `${PROV_NS}sharesDefinitionWith`,
  `${PROV_NS}aq`,
  `${PROV_NS}order`,
  `${PROV_NS}todo`,
  // Legacy XSD - DTD-era identity machinery
  `${XSD_NS}ID`,
  `${XSD_NS}IDREF`,
  `${XSD_NS}IDREFS`,
  `${XSD_NS}ENTITY`,
  `${XSD_NS}ENTITIES`,
  `${XSD_NS}NOTATION`,
  // Legacy XSD - XML-specific naming rules
  `${XSD_NS}QName`,
  `${XSD_NS}Name`,
  `${XSD_NS}NCName`,
  `${XSD_NS}NMTOKEN`,
  `${XSD_NS}NMTOKENS`,
  // Legacy XSD - obscure numeric variants (integer covers most use cases)
  `${XSD_NS}int`,
  `${XSD_NS}long`,
  `${XSD_NS}short`,
  `${XSD_NS}byte`,
  `${XSD_NS}unsignedByte`,
  `${XSD_NS}unsignedShort`,
  `${XSD_NS}unsignedInt`,
  `${XSD_NS}unsignedLong`,
  `${XSD_NS}nonNegativeInteger`,
  `${XSD_NS}positiveInteger`,
  `${XSD_NS}nonPositiveInteger`,
  `${XSD_NS}negativeInteger`,
  // Legacy XSD - Gregorian calendar types (dateTime/date/time cover most use cases)
  `${XSD_NS}gYear`,
  `${XSD_NS}gYearMonth`,
  `${XSD_NS}gMonth`,
  `${XSD_NS}gMonthDay`,
  `${XSD_NS}gDay`,
  // Legacy XSD - text normalization (string covers most use cases)
  `${XSD_NS}normalizedString`,
  `${XSD_NS}token`,
  // Legacy XSD - wildcard types
  `${XSD_NS}anyType`,
  `${XSD_NS}anySimpleType`,
  `${XSD_NS}anyAtomicType`,
  // Legacy XSD - anyURI (IRIs are used directly)
  `${XSD_NS}anyURI`,
  // Legacy XSD - language (@lang tags are used instead)
  `${XSD_NS}language`,
  // Legacy XSD - dateTimeStamp (dateTime covers most use cases)
  `${XSD_NS}dateTimeStamp`,
  // JavaScript extension (implementation-specific)
  `${SHACL_NS}JSConstraint`,
  `${SHACL_NS}JSLibrary`,
  `${SHACL_NS}jsLibraryURL`,
  `${SHACL_NS}js`,
  `${SHACL_NS}jsLibrary`,
  `${SHACL_NS}jsFunctionName`,
  `${SHACL_NS}JSConstraint-js`,
  `${SHACL_NS}JSExecutable`,
  `${SHACL_NS}JSFunction`,
  `${SHACL_NS}JSRule`,
  `${SHACL_NS}JSValidator`,
  `${SHACL_NS}JSTarget`,
  `${SHACL_NS}JSTargetType`,
  // Constraint components (implementation machinery - users use constraint properties instead)
  `${SHACL_NS}AndConstraintComponent`,
  `${SHACL_NS}OrConstraintComponent`,
  `${SHACL_NS}XoneConstraintComponent`,
  `${SHACL_NS}NotConstraintComponent`,
  `${SHACL_NS}ClassConstraintComponent`,
  `${SHACL_NS}DatatypeConstraintComponent`,
  `${SHACL_NS}NodeConstraintComponent`,
  `${SHACL_NS}NodeKindConstraintComponent`,
  `${SHACL_NS}InConstraintComponent`,
  `${SHACL_NS}HasValueConstraintComponent`,
  `${SHACL_NS}MinCountConstraintComponent`,
  `${SHACL_NS}MaxCountConstraintComponent`,
  `${SHACL_NS}MinLengthConstraintComponent`,
  `${SHACL_NS}MaxLengthConstraintComponent`,
  `${SHACL_NS}PatternConstraintComponent`,
  `${SHACL_NS}LanguageInConstraintComponent`,
  `${SHACL_NS}UniqueLangConstraintComponent`,
  `${SHACL_NS}EqualsConstraintComponent`,
  `${SHACL_NS}DisjointConstraintComponent`,
  `${SHACL_NS}LessThanConstraintComponent`,
  `${SHACL_NS}LessThanOrEqualsConstraintComponent`,
  `${SHACL_NS}MinInclusiveConstraintComponent`,
  `${SHACL_NS}MaxInclusiveConstraintComponent`,
  `${SHACL_NS}MinExclusiveConstraintComponent`,
  `${SHACL_NS}MaxExclusiveConstraintComponent`,
  `${SHACL_NS}ClosedConstraintComponent`,
  `${SHACL_NS}PropertyConstraintComponent`,
  `${SHACL_NS}QualifiedMinCountConstraintComponent`,
  `${SHACL_NS}QualifiedMaxCountConstraintComponent`,
  `${SHACL_NS}ExpressionConstraintComponent`,
  `${SHACL_NS}SPARQLConstraintComponent`,
  `${SHACL_NS}JSConstraintComponent`,
  // Constraint component parameters (implementation machinery)
  `${SHACL_NS}AndConstraintComponent-and`,
  `${SHACL_NS}OrConstraintComponent-or`,
  `${SHACL_NS}XoneConstraintComponent-xone`,
  `${SHACL_NS}NotConstraintComponent-not`,
  `${SHACL_NS}ClassConstraintComponent-class`,
  `${SHACL_NS}DatatypeConstraintComponent-datatype`,
  `${SHACL_NS}NodeConstraintComponent-node`,
  `${SHACL_NS}NodeKindConstraintComponent-nodeKind`,
  `${SHACL_NS}InConstraintComponent-in`,
  `${SHACL_NS}HasValueConstraintComponent-hasValue`,
  `${SHACL_NS}MinCountConstraintComponent-minCount`,
  `${SHACL_NS}MaxCountConstraintComponent-maxCount`,
  `${SHACL_NS}MinLengthConstraintComponent-minLength`,
  `${SHACL_NS}MaxLengthConstraintComponent-maxLength`,
  `${SHACL_NS}PatternConstraintComponent-pattern`,
  `${SHACL_NS}PatternConstraintComponent-flags`,
  `${SHACL_NS}LanguageInConstraintComponent-languageIn`,
  `${SHACL_NS}UniqueLangConstraintComponent-uniqueLang`,
  `${SHACL_NS}EqualsConstraintComponent-equals`,
  `${SHACL_NS}DisjointConstraintComponent-disjoint`,
  `${SHACL_NS}LessThanConstraintComponent-lessThan`,
  `${SHACL_NS}LessThanOrEqualsConstraintComponent-lessThanOrEquals`,
  `${SHACL_NS}MinInclusiveConstraintComponent-minInclusive`,
  `${SHACL_NS}MaxInclusiveConstraintComponent-maxInclusive`,
  `${SHACL_NS}MinExclusiveConstraintComponent-minExclusive`,
  `${SHACL_NS}MaxExclusiveConstraintComponent-maxExclusive`,
  `${SHACL_NS}ClosedConstraintComponent-closed`,
  `${SHACL_NS}ClosedConstraintComponent-ignoredProperties`,
  `${SHACL_NS}PropertyConstraintComponent-property`,
  `${SHACL_NS}QualifiedMinCountConstraintComponent-qualifiedMinCount`,
  `${SHACL_NS}QualifiedMinCountConstraintComponent-qualifiedValueShape`,
  `${SHACL_NS}QualifiedMinCountConstraintComponent-qualifiedValueShapesDisjoint`,
  `${SHACL_NS}QualifiedMaxCountConstraintComponent-qualifiedMaxCount`,
  `${SHACL_NS}QualifiedMaxCountConstraintComponent-qualifiedValueShape`,
  `${SHACL_NS}QualifiedMaxCountConstraintComponent-qualifiedValueShapesDisjoint`,
  `${SHACL_NS}ExpressionConstraintComponent-expression`,
  `${SHACL_NS}SPARQLConstraintComponent-sparql`,
  // SPARQL extension (implementation-specific)
  `${SHACL_NS}SPARQLConstraint`,
  `${SHACL_NS}SPARQLExecutable`,
  `${SHACL_NS}SPARQLSelectExecutable`,
  `${SHACL_NS}SPARQLAskExecutable`,
  `${SHACL_NS}SPARQLConstructExecutable`,
  `${SHACL_NS}SPARQLUpdateExecutable`,
  `${SHACL_NS}SPARQLSelectValidator`,
  `${SHACL_NS}SPARQLAskValidator`,
  `${SHACL_NS}SPARQLFunction`,
  `${SHACL_NS}SPARQLRule`,
  `${SHACL_NS}SPARQLTarget`,
  `${SHACL_NS}SPARQLTargetType`,
  `${SHACL_NS}sparql`,
  `${SHACL_NS}select`,
  `${SHACL_NS}ask`,
  `${SHACL_NS}construct`,
  `${SHACL_NS}update`,
  // SHACL rules and targets (advanced features not needed for core MD-LD)
  `${SHACL_NS}Rule`,
  `${SHACL_NS}TripleRule`,
  `${SHACL_NS}Function`,
  `${SHACL_NS}Target`,
  `${SHACL_NS}TargetType`,
  `${SHACL_NS}rule`,
  `${SHACL_NS}expression`,
  `${SHACL_NS}condition`,
  `${SHACL_NS}filterShape`,
  `${SHACL_NS}this`,
  `${SHACL_NS}subject`,
  `${SHACL_NS}predicate`,
  `${SHACL_NS}object`,
  `${SHACL_NS}value`,
  `${SHACL_NS}nodes`,
  `${SHACL_NS}union`,
  `${SHACL_NS}intersection`,
  `${SHACL_NS}focusNode`,
  `${SHACL_NS}entailment`,
  `${SHACL_NS}detail`,
  `${SHACL_NS}returnType`,
  `${SHACL_NS}labelTemplate`,
  // SHACL validation result machinery (advanced features)
  `${SHACL_NS}AbstractResult`,
  `${SHACL_NS}ResultAnnotation`,
  `${SHACL_NS}resultPath`,
  `${SHACL_NS}sourceShape`,
  `${SHACL_NS}sourceConstraint`,
  `${SHACL_NS}sourceConstraintComponent`,
  `${SHACL_NS}resultAnnotation`,
  `${SHACL_NS}annotationProperty`,
  `${SHACL_NS}annotationValue`,
  `${SHACL_NS}annotationVarName`,
  // SHACL prefixes and graph machinery (advanced features)
  `${SHACL_NS}PrefixDeclaration`,
  `${SHACL_NS}PropertyGroup`,
  `${SHACL_NS}prefix`,
  `${SHACL_NS}prefixes`,
  `${SHACL_NS}namespace`,
  `${SHACL_NS}declare`,
  `${SHACL_NS}shapesGraph`,
  `${SHACL_NS}shapesGraphWellFormed`,
  `${SHACL_NS}suggestedShapesGraph`,
  // SHACL validators (implementation machinery)
  `${SHACL_NS}validator`,
  `${SHACL_NS}nodeValidator`,
  `${SHACL_NS}propertyValidator`,
])

const quadKey = q => JSON.stringify([
  q.subject.value, q.predicate.value, canonType(q),
  q.object.datatype ?? null, q.object.language ?? null,
])
const ontologyQuads = new Map() // key -> file
const terms = new Map()
for (const { name, file, ns } of LAYERS) {
  const { quads: oq } = parse({ text: readFileSync(join(here, file), 'utf8') })
  for (const q of oq) {
    if (!NOISE.has(q.predicate.value) && !isIgnoredType(q)) ontologyQuads.set(quadKey(q), name)
    const s = q.subject.value
    if (!s.startsWith(ns) || s === ns) continue
    if (EXCLUDED_TERMS.has(s)) continue // skip excluded terms
    if (!terms.has(s)) terms.set(s, { layer: file, types: new Set(), label: null })
    const t = terms.get(s)
    if (isTypeQuad(q) && !isIgnoredType(q)) t.types.add(canonType(q))
    if (q.predicate.value === RDFS_LABEL && !t.label) t.label = q.object.value
  }
}

// ── walk graph: iri -> { types:Set, labels:[] }, plus full quad set ──────────
const walkText = readFileSync(WALK, 'utf8')
const { quads } = parse({ text: walkText })
const declared = new Map()
const walkQuads = new Set()
for (const q of quads) {
  walkQuads.add(quadKey(q))
  const s = q.subject.value
  if (!terms.has(s)) continue // only track ontology terms
  if (!declared.has(s)) declared.set(s, { types: new Set(), labels: [] })
  const d = declared.get(s)
  if (isTypeQuad(q)) d.types.add(canonType(q))
  if (q.predicate.value === RDFS_LABEL) d.labels.push(q.object.value)
}

// ── check coverage ───────────────────────────────────────────────────────────
const errors = []
const warnings = []
const stats = { total: 0, typed: 0, labeled: 0 }

for (const [iri, src] of terms) {
  stats.total++
  const local = iri.split(/[#/]/).pop()
  const tok = `${src.layer.replace('.md', '')}:${local}`
  const d = declared.get(iri)

  if (!d || d.types.size === 0) {
    errors.push(`${tok} — no rdf:type declared`)
    continue
  }
  stats.typed++

  // label required only when the ontology defines one (sh:*Parameter IRIs
  // carry no rdfs:label in shacl.md — walk must not invent one either)
  if (src.label) {
    if (d.labels.length === 0) {
      errors.push(`${tok} — no rdfs:label declared`)
      continue
    }
    stats.labeled++
  }

  // declared types should cover the ontology's types
  const missingTypes = [...src.types].filter(t => !d.types.has(t))
  if (missingTypes.length) {
    warnings.push(`${tok} — missing type(s): ${missingTypes.map(t => t.split(/[#/]/).pop()).join(', ')}`)
  }
  // label should match the ontology's label (codespan backticks are a parse
  // artifact of the carrier text, not authorial intent — strip them)
  const clean = d.labels.map(l => l.replace(/^`|`$/g, ''))
  if (src.label && !clean.includes(src.label)) {
    warnings.push(`${tok} — label "${clean[0]}" != ontology "${src.label}"`)
  }
}

// ── merged-ontology diff (informational — the walk narrates axioms over time)
const missingByPred = new Map()
let missing = 0, extra = 0
for (const [k] of ontologyQuads) {
  if (!walkQuads.has(k)) {
    missing++
    const p = JSON.parse(k)[1].split(/[#/]/).pop()
    missingByPred.set(p, (missingByPred.get(p) ?? 0) + 1)
  }
}
for (const k of walkQuads) if (!ontologyQuads.has(k)) extra++

console.log(`\n${stats.total} ontology terms — ${stats.typed} typed, ${stats.labeled} labeled, ${errors.length} errors, ${warnings.length} warnings`)
console.log(`merged graph: ${ontologyQuads.size} ontology quads vs ${walkQuads.size} walk quads — ${missing} not yet narrated, ${extra} not in ontologies`)
if (missingByPred.size) {
  const top = [...missingByPred.entries()].sort((a, b) => b[1] - a[1]).slice(0, 12)
  console.log('  next predicates to narrate: ' + top.map(([p, n]) => `${p} (${n})`).join(', '))
}

// ── shape lint: the walk's own shapes must be well-formed ────────────────────
const SH = 'http://www.w3.org/ns/shacl#'
const WALK_BASE = 'https://mdld.js.org/ontologies/walk/'
const sh = l => `${SH}${l}`
const subjSet = new Set(quads.map(q => q.subject.value))
const predsOf = new Map()
for (const q of quads) {
  if (!predsOf.has(q.subject.value)) predsOf.set(q.subject.value, new Set())
  predsOf.get(q.subject.value).add(q.predicate.value)
}
const isShape = s => quads.some(q => q.subject.value === s && q.predicate.value === RDF_TYPE &&
  (q.object.value === sh('NodeShape') || q.object.value === sh('PropertyShape')))
const shapeNodes = [...subjSet].filter(isShape)
const propShapes = shapeNodes.filter(s => quads.some(q =>
  q.subject.value === s && q.predicate.value === RDF_TYPE && q.object.value === sh('PropertyShape')))
const local = iri => iri.split(/[#/]/).pop()

// naming: walk-authored shapes should live under the walk/ path namespace
for (const s of shapeNodes) {
  if (!s.startsWith(WALK_BASE)) warnings.push(`shape ${local(s)} — IRI outside walk/ namespace: ${s}`)
}

// orphans: every PropertyShape must hang off a NodeShape via sh:property
const attached = new Set(quads.filter(q => q.predicate.value === sh('property')).map(q => q.object.value))
for (const s of propShapes) {
  if (!attached.has(s)) warnings.push(`property shape ${local(s)} — not attached via sh:property`)
}

// structure: an attached PropertyShape needs sh:path; a constraint makes it
// validate rather than merely extract
const CONSTRAINT_PARAMS = new Set([
  'class', 'datatype', 'nodeKind', 'minCount', 'maxCount', 'minLength',
  'maxLength', 'pattern', 'in', 'hasValue', 'node', 'or', 'and', 'not',
  'xone', 'equals', 'disjoint', 'lessThan', 'lessThanOrEquals',
  'minInclusive', 'maxInclusive', 'minExclusive', 'maxExclusive',
  'closed', 'languageIn', 'uniqueLang', 'fills',
])
for (const s of propShapes) {
  if (!attached.has(s)) continue
  const ps = [...(predsOf.get(s) ?? [])].map(local)
  if (!ps.includes('path')) errors.push(`property shape ${local(s)} — missing sh:path`)
  else if (!ps.some(p => CONSTRAINT_PARAMS.has(p)))
    warnings.push(`property shape ${local(s)} — path but no constraint (extractive-only?)`)
}

// targets: targetClass/targetSubjectsOf/targetObjectsOf must resolve to nodes
// the document actually declares
const TARGET_PREDS = new Set([sh('targetClass'), sh('targetSubjectsOf'), sh('targetObjectsOf')])
for (const q of quads) {
  if (TARGET_PREDS.has(q.predicate.value) && !subjSet.has(q.object.value)) {
    errors.push(`shape ${local(q.subject.value)} — ${local(q.predicate.value)} target ${local(q.object.value)} is not a declared node`)
  }
}

// duplicate section headings at the same level (annotations stripped; ###
// under ## Shapes is a different layer than ## under PROV-O, not a duplicate)
{
  const seen = new Map()
  walkText.split('\n').forEach((line, i) => {
    const m = line.match(/^(#{1,6})\s+(.+?)\s*$/)
    if (!m) return
    const key = `${m[1].length}:${m[2].replace(/\{[^}]*\}/g, '').replace(/\*\*/g, '').trim().toLowerCase()}`
    if (seen.has(key)) warnings.push(`duplicate heading "${key.split(':')[1]}" at level ${m[1].length} (lines ${seen.get(key)} and ${i + 1})`)
    else seen.set(key, i + 1)
  })
}

// ── specimen pass: merge example instances into the walk graph and check that
// the declared shapes extract records and validate them — one specimen per
// foundation namespace (rdf, rdfs, xsd, shacl, prov-o) ──────────────────────
const SPEC = 'https://mdld.js.org/ontologies/walk/spec/'
const SPECIMEN = `[spec] <${SPEC}>

[Robot class] {=spec:Robot .Class label}
[machine] {+spec:Machine ?subClassOf}

[Machine class] {=spec:Machine .Class label}

[Maker property] {=spec:madeBy .rdf:Property label}
[robot] {+spec:Robot ?domain}
[agent] {+prov:Agent ?range}

[Maker shape] {=spec:MakerShape .sh:NodeShape label}
[robot] {+spec:Robot ?sh:targetClass}
[Name rule] {+spec:NameRule ?sh:property}

[Name rule shape] {=spec:NameRule .sh:PropertyShape label}
[label path] {+label ?sh:path}

[Park location] {=spec:Park .prov:Location label}

[Claim statement] {=spec:claim1 .rdf:Statement label}
[robot instance] {+spec:robot1 ?rdf:subject}
[Maker property] {+spec:madeBy ?rdf:predicate}
[agent instance] {+spec:agent1 ?rdf:object}
[robot instance] {=spec:robot1 .spec:Robot label}

[Robot list] {=spec:robotList .rdf:List label}
[robot instance] {+spec:robot1 ?rdf:first}
[the end] {+rdf:nil ?rdf:rest}

[Spec agent] {=spec:agent1 .prov:Agent label}
[park] {+spec:Park ?prov:atLocation}
[Spec activity] {=spec:act1 .prov:Activity label}
\`2024-05-01T10:00:00\` {prov:startedAtTime ^^xsd:dateTime}
[Spec entity] {=spec:ent1 .prov:Entity label}
\`2024-06-01T09:30:00\` {prov:generatedAtTime ^^xsd:dateTime}
[Spec influence] {=spec:inf1 .prov:Influence label}
[Spec agent] {+spec:agent1 ?prov:influencer}
`

// Deliberately broken specimens — the shapes must reject them.
const SPECIMEN_BAD = `[spec] <${SPEC}>
[Bad influence] {=spec:badInf .prov:Influence label}
[Park] {+spec:Park ?prov:influencer}

[Bad claim] {=spec:badClaim .rdf:Statement label}
[robot instance] {+spec:robot1 ?rdf:subject}
`

const specQuads = parse({ text: SPECIMEN }).quads
const badQuads = parse({ text: SPECIMEN_BAD }).quads
const merged = [...quads, ...specQuads]
const report = evaluate({ quads: merged })

// shape IRI suffix → specimen node suffix → expected record fields (subset match)
const EXPECTED_RECORDS = [
  ['/Classes', '/Robot', { label: 'Robot class' }],
  ['/rdf/Properties', '/madeBy', { label: 'Maker property' }],
  ['/Statements', '/claim1', { subject: `${SPEC}robot1` }],
  ['/rdf/ListShape', '/robotList', { item: `${SPEC}robot1` }],
  ['/Agents', '/agent1', { location: `${SPEC}Park` }],
  ['/Entities', '/ent1', { generatedAt: '2024-06-01T02:30:00.000Z' }],
  ['/Activities', '/act1', { 'started at': '2024-05-01T03:00:00.000Z' }],
  ['/prov/InfluenceShape', '/inf1', { influencer: `${SPEC}agent1` }],
  ['/spec/MakerShape', '/robot1', { label: 'robot instance' }],
]

const shapeRecords = suffix => {
  const key = Object.keys(report.records).find(k => k.endsWith(suffix))
  return key ? report.records[key] : null
}
let specimenOk = 0
for (const [shapeSuffix, nodeSuffix, fields] of EXPECTED_RECORDS) {
  const recs = shapeRecords(shapeSuffix)
  const entry = recs && Object.entries(recs).find(([k]) => k.endsWith(nodeSuffix))
  const pojo = entry?.[1]
  const ok = pojo && Object.entries(fields).every(([f, v]) => JSON.stringify(pojo[f]) === JSON.stringify(v))
  if (ok) specimenOk++
  else errors.push(`specimen ${nodeSuffix} — no record under ${shapeSuffix} with ${JSON.stringify(fields)} (got ${JSON.stringify(pojo)})`)
}
if (report.conforms !== true || report.violations.length !== 0) {
  errors.push(`specimens — expected clean merge, got ${report.violations.length} violation(s)`)
}

// bad specimens must violate: OrConstraint on the Location influencer, and
// MinCount on the statement missing predicate + object
const badReport = evaluate({ quads: [...merged, ...badQuads] })
const badComponents = badReport.violations.map(v => v.component?.value?.split('#').pop())
for (const [component, focusSuffix, min] of [
  ['OrConstraintComponent', '/badInf', 1],
  ['MinCountConstraintComponent', '/badClaim', 2],
]) {
  const n = badReport.violations.filter(v =>
    v.component?.value?.endsWith(component) && v.focusNode?.value?.endsWith(focusSuffix)).length
  if (n < min) errors.push(`bad specimen ${focusSuffix} — expected ≥${min} ${component}, got ${n}`)
}
void badComponents

console.log(`specimens: ${specimenOk}/${EXPECTED_RECORDS.length} records extracted across 5 namespaces; bad specimens rejected (${badReport.violations.length} violations)`)

// ── doc-declared specimens: shapes name their examples via walk:specimen ────
// A specimen node carries prov:value (its MD-LD source, self-contained with
// prefix declarations), walk:expectedRecord (JSON subset of the POJO the
// shape should extract) and/or walk:expectedViolation (message substring).
const SPEC_LINK = `${WALK_BASE}specimen`
const EXP_REC = `${WALK_BASE}expectedRecord`
const EXP_VIO = `${WALK_BASE}expectedViolation`
const PROV_VALUE = 'http://www.w3.org/ns/prov#value'
const vals = (s, p) => quads.filter(q => q.subject.value === s && q.predicate.value === p).map(q => q.object.value)
const specimenIRIs = [...new Set(quads.filter(q => q.predicate.value === SPEC_LINK).map(q => q.object.value))]
let docSpecOK = 0, docSpecTotal = 0
for (const iri of specimenIRIs) {
  const shapes = quads.filter(q => q.predicate.value === SPEC_LINK && q.object.value === iri).map(q => q.subject.value)
  const sources = vals(iri, PROV_VALUE)
  const expRecs = vals(iri, EXP_REC)
  const expVios = vals(iri, EXP_VIO)
  if (!sources.length) { errors.push(`specimen ${local(iri)} — no prov:value source`); continue }
  const specQuads = []
  for (const src of sources) {
    try { specQuads.push(...parse({ text: src }).quads) }
    catch (e) { errors.push(`specimen ${local(iri)} — source does not parse: ${e.message}`) }
  }
  const rep = evaluate({ quads: [...quads, ...specQuads] })
  for (const exp of expRecs) {
    docSpecTotal++
    let want
    try { want = JSON.parse(exp) } catch { errors.push(`specimen ${local(iri)} — expectedRecord is not JSON: ${exp}`); continue }
    const hit = shapes.some(shape => Object.values(rep.records[shape] ?? {})
      .some(pojo => Object.entries(want).every(([k, v]) => JSON.stringify(pojo[k]) === JSON.stringify(v))))
    if (hit) docSpecOK++
    else errors.push(`specimen ${local(iri)} — expected record ${exp} not extracted under ${shapes.map(local).join('/')}`)
  }
  for (const exp of expVios) {
    docSpecTotal++
    if (rep.violations.some(v => (v.message ?? '').includes(exp))) docSpecOK++
    else errors.push(`specimen ${local(iri)} — expected violation containing "${exp}" not reported`)
  }
}
console.log(`doc specimens: ${docSpecOK}/${docSpecTotal} expectations met across ${specimenIRIs.length} specimen(s)`)

for (const w of warnings) console.log(`warn: ${w}`)
for (const e of errors) console.log(`FAIL: ${e}`)

// ── narrative oracle: quad-set equality across condensation rewrites ─────────
if (SNAPSHOT) {
  writeFileSync(SNAPSHOT, [...walkQuads].sort().join('\n') + '\n')
  console.log(`oracle: snapshotted ${walkQuads.size} quads → ${SNAPSHOT}`)
}
if (ORACLE) {
  const before = new Set(readFileSync(ORACLE, 'utf8').trim().split('\n'))
  const lost = [...before].filter(k => !walkQuads.has(k))
  const gained = [...walkQuads].filter(k => !before.has(k))
  if (lost.length || gained.length) {
    console.log(`oracle: FAIL — ${lost.length} quad(s) lost, ${gained.length} gained`)
    for (const k of [...lost, ...gained].slice(0, 10)) console.log('  ', k.slice(0, 160))
    process.exit(1)
  }
  console.log(`oracle: OK — ${walkQuads.size} quads identical (set equality)`)
}
process.exit(errors.length ? 1 : 0)
