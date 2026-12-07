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
import { parse } from '../src/index.js'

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
    if (!terms.has(s)) terms.set(s, { layer: file, types: new Set(), label: null })
    const t = terms.get(s)
    if (isTypeQuad(q) && !isIgnoredType(q)) t.types.add(canonType(q))
    if (q.predicate.value === RDFS_LABEL && !t.label) t.label = q.object.value
  }
}

// ── walk graph: iri -> { types:Set, labels:[] }, plus full quad set ──────────
const { quads } = parse({ text: readFileSync(WALK, 'utf8') })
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

for (const w of warnings) console.log(`warn: ${w}`)
for (const e of errors) console.log(`FAIL: ${e}`)

console.log(`\n${stats.total} ontology terms — ${stats.typed} typed, ${stats.labeled} labeled, ${errors.length} errors, ${warnings.length} warnings`)
console.log(`merged graph: ${ontologyQuads.size} ontology quads vs ${walkQuads.size} walk quads — ${missing} not yet narrated, ${extra} not in ontologies`)
if (missingByPred.size) {
  const top = [...missingByPred.entries()].sort((a, b) => b[1] - a[1]).slice(0, 12)
  console.log('  next predicates to narrate: ' + top.map(([p, n]) => `${p} (${n})`).join(', '))
}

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
