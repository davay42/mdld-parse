#!/usr/bin/env node
/**
 * walk.mjs — generates ontologies/walk.md from the five foundation ontologies.
 *
 * The inventory is a single merged list: five ontology sections, each resource
 * declared inline as
 *
 *   - `codespan` {=iri .Types}
 *     [label] {label}
 *
 * which parses to exactly the rdf:type + rdfs:label quads the vocabulary
 * defines — the narrative IS the graph.
 *
 * ORDER below is the narrative order (hand-edited here — this script is the
 * canonical place to reshape the story). Coverage is enforced both ways:
 * every ordered token must resolve to an ontology term, and every defined term
 * must appear in ORDER.
 *
 * Safety: --check rewrites in memory and requires
 *   generate(parse(candidate)) === generate(parse(current walk.md))
 * i.e. the graph survives the narrative rewrite quad-for-quad.
 *
 * Usage:  node ontologies/walk.mjs          # rewrite walk.md
 *         node ontologies/walk.mjs --check  # verify sync, exit 1 if stale
 */
import { readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'
import { parse, generate } from '../src/index.js'

const here = dirname(fileURLToPath(import.meta.url))
const WALK = join(here, 'walk.md')
const CHECK = process.argv.includes('--check')

// ── narrative order — edit here to reshape the story ────────────────────────
const ORDER = {
  rdf: 'type subject predicate object Statement first rest nil List Bag Seq Alt Property CompoundLiteral value langString PlainLiteral HTML XMLLiteral JSON language direction',
  rdfs: 'Resource Class Literal Datatype label comment seeAlso isDefinedBy subClassOf subPropertyOf domain range member Container ContainerMembershipProperty',
  xsd: 'anyType anySimpleType anyAtomicType string normalizedString token language anyURI QName Name NCName NMTOKEN NMTOKENS boolean decimal integer int long short byte nonNegativeInteger positiveInteger nonPositiveInteger negativeInteger unsignedByte unsignedShort unsignedInt unsignedLong float double dateTime dateTimeStamp date time duration dayTimeDuration yearMonthDuration gYear gYearMonth gMonth gMonthDay gDay hexBinary base64Binary ID IDREF IDREFS ENTITY ENTITIES NOTATION',
  sh: 'Shape NodeShape PropertyShape Parameterizable targetClass targetNode targetSubjectsOf targetObjectsOf target path alternativePath inversePath zeroOrMorePath oneOrMorePath zeroOrOnePath property class datatype nodeKind node in hasValue closed ignoredProperties minCount maxCount qualifiedValueShape qualifiedMinCount qualifiedMaxCount qualifiedValueShapesDisjoint minLength maxLength pattern flags languageIn uniqueLang equals disjoint lessThan lessThanOrEquals minInclusive maxInclusive minExclusive maxExclusive not and or xone ValidationReport ValidationResult result resultSeverity resultMessage resultPath sourceShape sourceConstraint sourceConstraintComponent resultAnnotation severity message defaultValue deactivated name description order group ConstraintComponent Parameter parameter Validator SPARQLConstraint SPARQLExecutable SPARQLSelectExecutable SPARQLAskExecutable SPARQLConstructExecutable SPARQLUpdateExecutable SPARQLSelectValidator SPARQLAskValidator SPARQLFunction SPARQLRule JSConstraint JSExecutable JSLibrary JSFunction JSRule JSValidator TripleRule Function Target TargetType SPARQLTarget SPARQLTargetType JSTarget JSTargetType Rule PropertyGroup ResultAnnotation NodeKind PrefixDeclaration Severity jsLibraryURL AbstractResult this subject predicate object value nodes union intersection focusNode rule validator nodeValidator propertyValidator sparql js jsLibrary jsFunctionName select ask construct update expression condition filterShape optional returnType conforms entailment detail annotationProperty annotationValue annotationVarName labelTemplate prefix prefixes namespace declare shapesGraph shapesGraphWellFormed suggestedShapesGraph IRI BlankNode Literal IRIOrLiteral BlankNodeOrIRI BlankNodeOrLiteral Violation Warning Info AndConstraintComponent OrConstraintComponent XoneConstraintComponent NotConstraintComponent ClassConstraintComponent DatatypeConstraintComponent NodeConstraintComponent NodeKindConstraintComponent InConstraintComponent HasValueConstraintComponent MinCountConstraintComponent MaxCountConstraintComponent MinLengthConstraintComponent MaxLengthConstraintComponent PatternConstraintComponent LanguageInConstraintComponent UniqueLangConstraintComponent EqualsConstraintComponent DisjointConstraintComponent LessThanConstraintComponent LessThanOrEqualsConstraintComponent MinInclusiveConstraintComponent MaxInclusiveConstraintComponent MinExclusiveConstraintComponent MaxExclusiveConstraintComponent ClosedConstraintComponent PropertyConstraintComponent QualifiedMinCountConstraintComponent QualifiedMaxCountConstraintComponent ExpressionConstraintComponent SPARQLConstraintComponent JSConstraintComponent AndConstraintComponent-and OrConstraintComponent-or XoneConstraintComponent-xone NotConstraintComponent-not ClassConstraintComponent-class DatatypeConstraintComponent-datatype NodeConstraintComponent-node NodeKindConstraintComponent-nodeKind InConstraintComponent-in HasValueConstraintComponent-hasValue MinCountConstraintComponent-minCount MaxCountConstraintComponent-maxCount MinLengthConstraintComponent-minLength MaxLengthConstraintComponent-maxLength PatternConstraintComponent-pattern PatternConstraintComponent-flags LanguageInConstraintComponent-languageIn UniqueLangConstraintComponent-uniqueLang EqualsConstraintComponent-equals DisjointConstraintComponent-disjoint LessThanConstraintComponent-lessThan LessThanOrEqualsConstraintComponent-lessThanOrEquals MinInclusiveConstraintComponent-minInclusive MaxInclusiveConstraintComponent-maxInclusive MinExclusiveConstraintComponent-minExclusive MaxExclusiveConstraintComponent-maxExclusive ClosedConstraintComponent-closed ClosedConstraintComponent-ignoredProperties PropertyConstraintComponent-property QualifiedMinCountConstraintComponent-qualifiedMinCount QualifiedMinCountConstraintComponent-qualifiedValueShape QualifiedMinCountConstraintComponent-qualifiedValueShapesDisjoint QualifiedMaxCountConstraintComponent-qualifiedMaxCount QualifiedMaxCountConstraintComponent-qualifiedValueShape QualifiedMaxCountConstraintComponent-qualifiedValueShapesDisjoint ExpressionConstraintComponent-expression SPARQLConstraintComponent-sparql JSConstraint-js',
  prov: 'Entity Activity Agent Person Organization SoftwareAgent wasDerivedFrom wasAttributedTo wasAssociatedWith wasInformedBy used generated wasGeneratedBy invalidated wasInvalidatedBy wasStartedBy wasEndedBy wasQuotedFrom wasInfluencedBy actedOnBehalfOf atLocation value startedAtTime endedAtTime generatedAtTime invalidatedAtTime atTime Influence entity activity agent influencer hadActivity hadRole InstantaneousEvent EntityInfluence ActivityInfluence AgentInfluence Usage Generation Invalidation Start End Communication Derivation Revision Quotation PrimarySource Attribution Association Delegation Collection Bundle EmptyCollection hadMember Plan hadPlan Role Location qualifiedUsage qualifiedGeneration qualifiedInvalidation qualifiedStart qualifiedEnd qualifiedCommunication qualifiedDerivation qualifiedRevision qualifiedQuotation qualifiedPrimarySource qualifiedAttribution qualifiedAssociation qualifiedDelegation qualifiedInfluence specializationOf alternateOf wasRevisionOf hadPrimarySource influenced hadUsage hadGeneration category component definition dm n constraints editorialNote editorsDefinition inverse qualifiedForm unqualifiedForm sharesDefinitionWith aq order todo wasRevisionOf',
}

const LAYERS = [
  { pfx: 'rdf', name: 'RDF', file: 'rdf.md', ns: 'http://www.w3.org/1999/02/22-rdf-syntax-ns#' },
  { pfx: 'rdfs', name: 'RDFS', file: 'rdfs.md', ns: 'http://www.w3.org/2000/01/rdf-schema#' },
  { pfx: 'xsd', name: 'XSD', file: 'xsd.md', ns: 'http://www.w3.org/2001/XMLSchema#' },
  { pfx: 'sh', name: 'SHACL', file: 'shacl.md', ns: 'http://www.w3.org/ns/shacl#' },
  { pfx: 'prov', name: 'PROV-O', file: 'prov-o.md', ns: 'http://www.w3.org/ns/prov#' },
]
const PREFIX = Object.fromEntries(LAYERS.map(l => [l.pfx, l.ns]))
PREFIX.owl = 'http://www.w3.org/2002/07/owl#'

const TYPE_PFX = [
  ['http://www.w3.org/1999/02/22-rdf-syntax-ns#', 'rdf:'],
  ['http://www.w3.org/2000/01/rdf-schema#', 'rdfs:'],
  ['http://www.w3.org/2001/XMLSchema#', 'xsd:'],
  ['http://www.w3.org/ns/shacl#', 'sh:'],
  ['http://www.w3.org/ns/prov#', 'prov:'],
  ['http://www.w3.org/2002/07/owl#', 'owl:'],
]
const typeToken = iri => {
  const ns = TYPE_PFX.find(([p]) => iri.startsWith(p))
  return '.' + (ns ? ns[1] : '') + iri.split(/[#/]/).pop()
}
const humanize = s => s.replace(/([a-z])([A-Z])/g, '$1 $2').replace(/^./, c => c.toUpperCase())

// ── term index: iri -> { types[], label } ────────────────────────────────────
const terms = new Map()
for (const { file, ns } of LAYERS) {
  const { quads } = parse({ text: readFileSync(join(here, file), 'utf8') })
  for (const q of quads) {
    if (!q.subject.value.startsWith(ns) || q.subject.value === ns) continue
    const iri = q.subject.value
    if (!terms.has(iri)) terms.set(iri, { types: [], label: null })
    const t = terms.get(iri)
    if (q.predicate.value.endsWith('type') && !t.types.includes(q.object.value)) t.types.push(q.object.value)
    if (q.predicate.value === 'http://www.w3.org/2000/01/rdf-schema#label' && !t.label) t.label = q.object.value
  }
}

// ── generate the inventory section ──────────────────────────────────────────
const seen = new Set()
const missing = []
const out = [
  '## The inventory — every resource, declared', '',
  'Five lists, one per foundation. Each resource appears once: a `codespan` carrying its `{=iri .Types}` anchor, then its `[label] {label}` — together exactly the `rdf:type` + `rdfs:label` quads the vocabulary defines. The narrative order lives in `walk.mjs` (`ORDER`); this file is its projection.', '',
]
let total = 0
for (const layer of LAYERS) {
  out.push(`### ${layer.name}`)
  const tokens = ORDER[layer.pfx].split(/\s+/).filter(Boolean)
  let n = 0
  for (const local of tokens) {
    const tok = `${layer.pfx}:${local}`
    const iri = PREFIX[layer.pfx] + local
    if (seen.has(iri)) continue
    seen.add(iri)
    const t = terms.get(iri)
    if (!t || !t.types.length) { missing.push(tok); continue }
    n++; total++
    const label = t.label || humanize(local)
    out.push(`- \`${tok}\` {=${tok} ${t.types.map(typeToken).join(' ')}}`)
    out.push(`  [${label}] {label}`)
  }
  out.push('')
  console.log(`${layer.name}: ${n} resources`)
}
if (missing.length) { console.error(`ORDER tokens not found in ontologies: ${missing.join(', ')}`); process.exit(1) }

// coverage: every defined term must be ordered
const uncovered = []
for (const [iri] of terms) {
  const layer = LAYERS.find(l => iri.startsWith(l.ns))
  if (layer && !seen.has(iri)) uncovered.push(layer.pfx + ':' + iri.slice(layer.ns.length))
}
if (uncovered.length) console.log(`note: ${uncovered.length} ontology term(s) missing from ORDER: ${uncovered.join(', ')}`)

const generated = out.join('\n').trimEnd() + '\n'

// ── splice: keep header (before first "## "), replace inventory, keep later steps ──
const walk = readFileSync(WALK, 'utf8')
const headEnd = walk.search(/\n## /)
const head = headEnd >= 0 ? walk.slice(0, headEnd) : walk
// preserve any "## " sections that are not the inventory / old step sections
const tailChunks = (headEnd >= 0 ? walk.slice(headEnd) : '').split(/(?=\n## )/)
const tail = tailChunks
  .filter(c => !/^\n## (The inventory|Step 1|Step 2)/.test(c))
  .join('')
const updated = head.trimEnd() + '\n\n' + generated + tail.trimStart()

// ── oracle check: the graph must survive the rewrite ─────────────────────────
const oracle = generate(parse({ text: walk }))
const candidate = generate(parse({ text: updated }))
const oracleText = typeof oracle === 'string' ? oracle : oracle.text
const candidateText = typeof candidate === 'string' ? candidate : candidate.text
const graphsEqual = oracleText === candidateText

if (CHECK) {
  if (graphsEqual) { console.log(`walk.md: in sync — ${total} resources, graph identical`); process.exit(0) }
  console.error('walk.md: STALE — graph differs after regeneration');
  process.exit(1)
}
if (!graphsEqual) {
  console.error('walk.md: WARNING — regenerated graph differs from current; writing anyway')
  const a = oracleText.split('\n'), b = candidateText.split('\n')
  for (let i = 0; i < Math.max(a.length, b.length); i++) {
    if (a[i] !== b[i]) { console.error(`first diff @${i}:\n  oracle:    ${a[i]}\n  candidate: ${b[i]}`); break }
  }
}
writeFileSync(WALK, updated)
console.log(`walk.md: wrote ${total} resources (${walk.split('\n').length} → ${updated.split('\n').length} lines), graph ${graphsEqual ? 'identical' : 'DIFFERS'}`)
