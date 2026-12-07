#!/usr/bin/env node
/**
 * test.mjs — cross-language consistency check for the localized project.*.md
 * variants. Every translation must produce the same graph shape: identical
 * quad count, violation count, and — critically — identical POJO key
 * structure in evaluated records (sh:name keys are the stable contract;
 * only prose and literal language may differ).
 */
import { readFileSync, readdirSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'
import { parse } from '../../src/index.js'
import { evaluate } from '../../src/evaluate.js'

const dir = dirname(fileURLToPath(import.meta.url))
const files = readdirSync(dir).filter(f => /^project(\.[a-z]+)?\.md$/.test(f) && f !== 'project.multi.md').sort()

const SEE_ALSO = 'http://www.w3.org/2000/01/rdf-schema#seeAlso'
const PROJ_NS = 'tag:alice@example.com,2026:project/'
const isCustom = v => typeof v === 'string' && v.includes('alice@example.com,2026:')

/** Structural signature: everything except literal values and node IRIs. */
function signature(file) {
  const { quads, context } = parse({ text: readFileSync(join(dir, file), 'utf8') })
  const report = evaluate({ quads, context })

  // rdfs:seeAlso anchors are cross-language links, not structure — excluded
  // from the quad count so variants stay comparable to the English baseline.
  const structural = quads.filter(q => q.predicate.value !== SEE_ALSO)
  const seeAlso = quads.filter(q => q.predicate.value === SEE_ALSO)

  // Every native (non-proj:) custom IRI must anchor to its proj: English
  // counterpart via rdfs:seeAlso — the machine-readable language bridge.
  const anchored = new Set(seeAlso.map(q => q.subject.value))
  const nativeIRIs = new Set()
  for (const q of quads) {
    for (const t of [q.subject, q.predicate, q.object]) {
      if (t?.termType === 'NamedNode' && isCustom(t.value) && !t.value.startsWith(PROJ_NS)) nativeIRIs.add(t.value)
    }
  }
  const unanchored = [...nativeIRIs].filter(iri => !anchored.has(iri))
  const badTargets = seeAlso.filter(q => q.object.termType !== 'NamedNode' || !q.object.value.startsWith(PROJ_NS))

  // Per record: sorted sh:name keys + value JS types. Node keys differ per
  // language (native IRIs), so records are compared as an unordered multiset.
  const records = []
  for (const shapeRecs of Object.values(report.records)) {
    for (const pojo of Object.values(shapeRecs)) {
      if (!pojo || typeof pojo !== 'object') continue
      records.push(
        Object.keys(pojo).sort().map(k => `${k}:${pojo[k] === null ? 'null' : Array.isArray(pojo[k]) ? 'array' : typeof pojo[k]}`).join(',')
      )
    }
  }
  records.sort()

  return {
    file,
    quads: structural.length,
    seeAlso: seeAlso.length,
    unanchored,
    badTargets,
    violations: report.violations.length,
    illTyped: report.illTyped.length,
    recordCount: records.length,
    records,
  }
}

const results = files.map(signature)
let failed = false

// Baseline = English project.md (or first file alphabetically if absent)
const baseline = results.find(r => r.file === 'project.md') ?? results[0]

console.log('file            quads  see  viol  ill  records')
for (const r of results) {
  const ok = r.quads === baseline.quads && r.violations === baseline.violations
    && r.illTyped === baseline.illTyped
    && r.recordCount === baseline.recordCount && JSON.stringify(r.records) === JSON.stringify(baseline.records)
    && r.unanchored.length === 0 && r.badTargets.length === 0
  if (!ok) failed = true
  console.log(`${r.file.padEnd(15)} ${String(r.quads).padStart(5)} ${String(r.seeAlso).padStart(4)} ${String(r.violations).padStart(5)} ${String(r.illTyped).padStart(4)} ${String(r.recordCount).padStart(8)}  ${ok ? 'ok' : 'MISMATCH'}`)
  if (r.unanchored.length) console.log(`  unanchored: ${r.unanchored.slice(0, 3).join(', ')}`)
  if (r.badTargets.length) console.log(`  bad seeAlso targets: ${r.badTargets.length}`)
}

// ── NFC normalization guard ──────────────────────────────────────────────────
// Canonical seals require one identity per visually-identical IRI: NFC and
// NFD spellings of the same name must collapse to a single subject by
// default, and stay distinct only under the explicit normalize:false opt-out.
{
  const nfc = 'http://x/Müller'
  const nfd = 'http://x/Müller'.normalize('NFD')
  const doc = iri => `[p] <http://x/>\n# A {=${iri} .prov:Plan}\n`
  const subjectsOf = r => new Set(r.quads.map(q => q.subject.value))

  const unified = new Set([...subjectsOf(parse({ text: doc(nfc) })), ...subjectsOf(parse({ text: doc(nfd) }))])
  const split = new Set([...subjectsOf(parse({ text: doc(nfc), normalize: false })), ...subjectsOf(parse({ text: doc(nfd), normalize: false }))])

  if (unified.size !== 1) { console.error('FAIL: NFC/NFD spellings did not unify — got', unified.size, 'subjects'); process.exit(1) }
  if (split.size !== 2) { console.error('FAIL: normalize:false did not preserve distinct forms — got', split.size, 'subjects'); process.exit(1) }
  console.log('nfc:        ok — canonical-equivalent IRIs unify by default, split under normalize:false')
}

if (failed) {
  const base = new Set(baseline.records)
  for (const r of results.filter(x => x.file !== baseline.file)) {
    const diff = r.records.filter(x => !base.has(x))
    const missing = baseline.records.filter(x => !new Set(r.records).has(x))
    if (diff.length || missing.length) {
      console.log(`\n${r.file} vs ${baseline.file}:`)
      diff.slice(0, 5).forEach(x => console.log('  +', x))
      missing.slice(0, 5).forEach(x => console.log('  -', x))
    }
  }
  process.exit(1)
}
console.log(`\n${results.length} variants consistent with ${baseline.file} — same graph shape, same POJO contract`)
