#!/usr/bin/env node
/**
 * selftest.mjs — validates every ontology validation pack in this directory.
 *
 * For each <name>.shapes.md:
 *   1. PACK    — the pack merged with its sibling <name>.md ontology must
 *                produce zero violations (vocabularies are well-formed).
 *   2. EXAMPLE — every ~~~~~~md {pack:example} block must validate clean.
 *   3. VIOLATION — every ~~~~~~md {pack:violation} block must produce ≥1
 *                violation (the pack actually catches what it claims).
 *
 * Usage:  node ontologies/selftest.mjs
 * Exit:   0 = all packs pass, 1 = any failure
 */
import { readFileSync, readdirSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'
import { parse, merge } from '../src/index.js'
import { evaluate } from '../src/evaluate.js'

const here = dirname(fileURLToPath(import.meta.url))

function sortKeys(o) { if (o instanceof Date) return o.toISOString(); if (Array.isArray(o)) return o.map(sortKeys); if (o && typeof o === 'object' && o.constructor === Object) { return Object.fromEntries(Object.keys(o).sort().map(k => [k, sortKeys(o[k])])) } return o }

let failures = 0
const problems = []
const VERBOSE = process.argv.includes('--verbose') || process.argv.includes('-v')
let oks = []
function ok(msg) { if (VERBOSE) console.log('  ok  ', msg); else oks.push(msg) }
function flushOk() { if (!VERBOSE && oks.length) console.log(`  ${oks.length} check(s) ok`); oks = [] }
function fail(msg) { failures++; problems.push(msg) }

const packs = readdirSync(here).filter(f => f.endsWith('.shapes.md')).sort()
if (packs.length === 0) { console.log('no *.shapes.md packs found'); process.exit(0) }

for (const file of packs) {
  const name = file.replace(/\.shapes\.md$/, '')
  console.log(`\n${file}`)
  oks = []

  const packText = readFileSync(join(here, file), 'utf8')
  const { quads: packQuads } = parse({ text: packText })

  // 1. PACK — merge with sibling ontology if present
  let ontQuads = []
  try {
    const ontFile = join(here, name + '.md')
    let quads = packQuads
    try {
      const { quads: oq } = parse({ text: readFileSync(ontFile, 'utf8') })
      ontQuads = oq
      quads = merge({ quads: packQuads }, { quads: ontQuads }).quads
    } catch { /* no sibling ontology — pack stands alone */ }
    const r = evaluate({ quads })
    if (r.violations.length === 0) ok(`pack + ontology: 0 violations`)
    else fail(`pack violations: ${r.violations.map(v => v.message?.slice(0, 60)).join(' | ')}`)
  } catch (e) { fail(`pack parse/validate error: ${e.message}`) }

  // 2/3/4. Demo nodes — source + expectations all in the graph.
  // Two vocabularies: legacy pack: (ns/pack/) and unified cat: (mdld:shacl/).
  const EXS = ['https://mdld.js.org/ns/pack/', 'https://mdld.js.org/shacl/']
  const isType = q => q.predicate.value.endsWith('type')
  const examples = packQuads.filter(q => isType(q) && EXS.some(ex => q.object.value === ex + 'Demo'))
    .map(q => q.subject.value)
  const shapeIris = packQuads.filter(q => isType(q) && q.object.value.endsWith('NodeShape'))
    .map(q => q.subject.value)
  for (const exIri of examples) {
    const name = exIri.split('/').pop()
    const local = p => EXS.map(ex => ex + p)
    const srcQ = packQuads.find(q => q.subject.value === exIri && local('demo').includes(q.predicate.value))
    const expVQ = packQuads.find(q => q.subject.value === exIri && local('expectedViolations').includes(q.predicate.value))
    const expPQ = packQuads.find(q => q.subject.value === exIri && local('extractedPOJO').includes(q.predicate.value))
    const withOntQ = packQuads.find(q => q.subject.value === exIri && local('withOntology').includes(q.predicate.value))
    if (!srcQ) { fail(`${name}: no source literal`); continue }
    let quads, context
    try { ({ quads, context } = parse({ text: srcQ.object.value })) }
    catch (e) { fail(`${name} source parse error: ${e.message}`); continue }
    // Explicit partition: demo sources may themselves be shape documents
    // (SHACL meta-shapes), so auto-classification would eat them as shapes.
    // pack:withOntology ^^xsd:boolean → evaluate against sibling vocabulary + data.
    const dataQuads = withOntQ && withOntQ.object.value === 'true' ? [...ontQuads, ...quads] : quads
    const report = evaluate({ shapes: packQuads, data: dataQuads, context })
    const wantV = expVQ ? parseInt(expVQ.object.value) : null
    if (wantV != null && report.violations.length === wantV) ok(`${name}: ${wantV} violation(s) as declared`)
    else if (wantV != null) fail(`${name}: expected ${wantV} violations, got ${report.violations.length}`)
    if (expPQ) {
      try {
        const expected = JSON.parse(expPQ.object.value)
        const actual = {}
        for (const si of shapeIris) {
          const nm = si.split('/').pop()
          if (expected[nm] !== undefined) actual[nm] = report.records[si] ?? {}
        }
        const same = JSON.stringify(sortKeys(actual)) === JSON.stringify(sortKeys(expected))
        if (same) ok(`${name} POJO matches graph contract`)
        else fail(`${name} POJO mismatch — graph contract drifted: ${JSON.stringify(actual)} vs ${JSON.stringify(expected)}`)
      } catch (e) { fail(`${name} extractedPOJO check error: ${e.message}`) }
    }
  }
  flushOk()
}

// Catalog contracts — *.catalog.md */Demo nodes verified against sibling packs.
// WIP catalogs are excluded loudly until their packs land — a skipped file is
// reported, never silently dropped.
const WIP_CATALOGS = new Set(['prov-o.catalog.md'])
const allCatalogs = readdirSync(here).filter(f => f.endsWith('.catalog.md') && f !== 'shacl.catalog.md').sort()
for (const w of WIP_CATALOGS) if (allCatalogs.includes(w)) console.log(`\n${w}  [skipped — work in progress]`)
const catalogs = allCatalogs.filter(f => !WIP_CATALOGS.has(f))
const localName = v => String(v || '').split(/[#/]/).pop()
for (const file of catalogs) {
  const base = file.replace(/\.catalog\.md$/, '')
  console.log(`\n${file}`)
  oks = []
  const { quads: catQuads } = parse({ text: readFileSync(join(here, file), 'utf8') })
  let shapeQuads = []
  let vocabQuads = []
  try { shapeQuads = parse({ text: readFileSync(join(here, base + '.shapes.md'), 'utf8') }).quads } catch { /* catalog demos may be self-contained */ }
  try { vocabQuads = parse({ text: readFileSync(join(here, base + '.md'), 'utf8') }).quads } catch { /* no sibling vocabulary */ }
  const isType = q => q.predicate.value.endsWith('type')
  const shapeIris = shapeQuads.filter(q => isType(q) && localName(q.object.value) === 'NodeShape').map(q => q.subject.value)
  const shapeByLocal = new Map(shapeIris.map(s => [localName(s), s]))
  const demos = new Map()
  for (const q of catQuads) {
    if (isType(q) && localName(q.object.value) === 'Demo') {
      const iri = q.subject.value
      if (!demos.has(iri)) demos.set(iri, { name: iri.split(/[#/]/).pop(), source: null, expected: null, messages: [], pojo: null, withOntology: false })
    }
  }
  for (const q of catQuads) {
    const d = demos.get(q.subject.value)
    if (!d) continue
    const p = localName(q.predicate.value)
    if (p === 'demo') d.source = q.object.value
    else if (p === 'expectedViolations') d.expected = parseInt(q.object.value, 10)
    else if (p === 'expectedViolationMessage') d.messages.push(q.object.value)
    else if (p === 'extractedPOJO') d.pojo = q.object.value
    else if (p === 'withOntology') d.withOntology = q.object.value === 'true'
  }
  if (demos.size === 0) { console.log('  no */Demo contracts'); continue }
  for (const d of demos.values()) {
    if (!d.source) { fail(`${file} ${d.name}: no demo source`); continue }
    let parsed
    try { parsed = parse({ text: d.source }) } catch (e) { fail(`${file} ${d.name} source parse error: ${e.message}`); continue }
    const report = evaluate({ shapes: shapeQuads, data: d.withOntology ? [...vocabQuads, ...parsed.quads] : parsed.quads, context: parsed.context })
    if (d.expected != null && report.violations.length === d.expected) ok(`${d.name}: ${d.expected} violation(s) as declared`)
    else if (d.expected != null) fail(`${file} ${d.name}: expected ${d.expected} violations, got ${report.violations.length}`)
    for (const m of d.messages) {
      if (!report.violations.some(v => (v.message || '').includes(m))) fail(`${file} ${d.name}: expected violation message unmatched: ${m}`)
    }
    if (d.pojo != null) {
      try {
        const expected = JSON.parse(d.pojo)
        const actual = {}
        for (const key of Object.keys(expected)) {
          const si = shapeByLocal.get(key) || shapeIris.find(s => s === key || s.endsWith('/' + key))
          if (!si) { fail(`${file} ${d.name}: no shape for POJO key ${key}`); continue }
          actual[key] = report.records[si] ?? {}
        }
        if (JSON.stringify(sortKeys(actual)) === JSON.stringify(sortKeys(expected))) ok(`${d.name} POJO matches graph contract`)
        else fail(`${file} ${d.name} POJO mismatch — graph contract drifted: ${JSON.stringify(actual)} vs ${JSON.stringify(expected)}`)
      } catch (e) { fail(`${file} ${d.name} extractedPOJO check error: ${e.message}`) }
    }
  }
  flushOk()
}

console.log(`\n${packs.length} pack(s), ${catalogs.length} catalog(s): ${failures === 0 ? 'all pass' : failures + ' failure(s)'}`)
for (const p of problems) console.log('  FAIL', p)
process.exit(failures === 0 ? 0 : 1)
