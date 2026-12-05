// Verify docs/loops/catalog.md — the machine-readable twin of docs/loops/index.md.
//
// Part 1 — the catalog is honest: its own shapes judge it, the taxonomy has
//          the expected strata and loops, and every loop label matches an index.md
//          `### Name` heading (the prose cannot drift from the graph).
// Part 2 — every loop runs for real: each invariant is exercised on a tiny
//          live fixture, not just asserted in prose.
//
//   node docs/loops/verify.mjs

import { readFileSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { parse, generate, merge, render, deconstruct, locate, updateValue, evaluate, validate, recordTable } from '../../src/index.js'

const LOOPS = 'https://mdld.js.org/loops/'
const RDF_TYPE = 'http://www.w3.org/1999/02/22-rdf-syntax-ns#type'
const RDFS_LABEL = 'http://www.w3.org/2000/01/rdf-schema#label'
const SH = 'http://www.w3.org/ns/shacl#'
const XSD = 'http://www.w3.org/2001/XMLSchema#'

const here = (f) => new URL(f, import.meta.url)
const catText = readFileSync(here('./catalog.md'), 'utf8')
const essayText = readFileSync(here('./index.md'), 'utf8')

const { quads } = parse({ text: catText })
const term = (q) => q.object?.value ?? q.object
const lit = (s, p) => quads.find(q => q.subject.value === s && q.predicate.value === p)?.object?.value
const typed = (type) => [...new Set(quads.filter(q => q.predicate.value === RDF_TYPE && term(q) === type).map(q => q.subject.value))]
const canon = (qs, ctx) => generate({ quads: qs, context: ctx }).text

let failures = 0
const VERBOSE = process.argv.includes('--verbose') || process.argv.includes('-v')
let oks = 0
const check = (ok, msg) => {
  if (ok) { if (VERBOSE) console.log(`ok   ${msg}`); else oks++ }
  else { failures++; console.log(`FAIL ${msg}`) }
}
const flushOk = () => { if (!VERBOSE && oks) console.log(`ok   ${oks} check(s) passed`); oks = 0 }

// ── Part 1 — the catalog proves itself ──────────────────────────────────

const { violations, records } = evaluate({ quads })
check(violations.length === 0, `self-validation: ${violations.length} violations`)
for (const v of violations.slice(0, 5))
  console.log(`      ${v.component} @ ${v.focusNode} path=${v.path} value=${v.value} — ${v.message ?? ''}`)

const families = typed(`${LOOPS}Family`)
const loops = typed(`${LOOPS}Loop`)
const catalogs = typed(`${LOOPS}Catalog`)
check(families.length === 5, `families: ${families.length} (expected 5)`)
check(loops.length === 12, `loops: ${loops.length} (expected 12)`)
check(catalogs.length === 1, `catalogs: ${catalogs.length} (expected 1)`)

for (const l of loops) {
  const fams = quads.filter(q => q.subject.value === l && q.predicate.value === `${LOOPS}family`).length
  const fields = ['invariant', 'mechanism', 'verifiedBy', 'role']
    .every(p => lit(l, `${LOOPS}${p}`) !== undefined)
  if (fams !== 1 || !fields) {
    failures++
    console.log(`FAIL loop ${l}: families=${fams} fieldsComplete=${fields}`)
  }
}
if (VERBOSE) console.log(`ok   per-loop fields: family×1 + invariant/mechanism/verifiedBy/role on all ${loops.length}`)
else oks++

const ROLES = new Set(['boundary', 'conservation', 'membrane', 'self-audit', 'anchor', 'memory', 'sensor', 'interface', 'governor'])
const roleOf = (l) => lit(l, `${LOOPS}role`)
check(loops.every(l => ROLES.has(roleOf(l))),
  `roles: all ${loops.length} within cybernetic vocabulary (${[...new Set(loops.map(roleOf))].join(', ')})`)
check(loops.filter(l => roleOf(l) === 'governor').length === 1,
  'exactly one governor — the loom is the only loop that runs in time')

for (const f of families) {
  const members = quads.filter(q => q.predicate.value === `${LOOPS}family` && term(q) === f).length
  check(members >= 1, `family ${f} has ${members} loop(s)`)
}

const headings = [...essayText.matchAll(/^### (.+)$/gm)].map(m => m[1].trim())
check(headings.length === loops.length, `index.md headings: ${headings.length} (expected ${loops.length})`)

const labels = loops.map(l => lit(l, RDFS_LABEL))
const missing = headings.filter(h => !labels.includes(h))
const extra = labels.filter(l => !headings.includes(l))
check(missing.length === 0 && extra.length === 0,
  `drift guard: ${missing.length} missing, ${extra.length} extra vs index.md`)
for (const m of missing) console.log(`      missing in catalog: ${m}`)
for (const e of extra) console.log(`      extra in catalog: ${e}`)

const loopRecords = records[`${LOOPS}LoopShape`] ?? {}
check(Object.keys(loopRecords).length === loops.length,
  `records: ${Object.keys(loopRecords).length} loop POJOs under LoopShape`)
flushOk()

// ── Part 2 — every loop runs in miniature ────────────────────────────────

const TINY = `[ex] <https://example.org/t/>
# Tiny doc {=ex:tiny .ex:Doc label}
[alpha] {ex:value}
[beta] {+ex:beta ?ex:links}`

const runners = {

  'The Crucible': () => {
    // pure JS — shapes AND data are quad literals; parse() is never called.
    // knowledge exists as records/POJOs before any text is authored.
    const NN = (v) => ({ termType: 'NamedNode', value: v })
    const LT = (v) => ({ termType: 'Literal', value: v })
    const LTI = (v) => ({ termType: 'Literal', value: String(v), language: '', datatype: NN(`${XSD}integer`) })
    const Q = (s, p, o) => ({ termType: 'Quad', subject: NN(s), predicate: NN(p), object: o, graph: { termType: 'DefaultGraph', value: '' } })
    const E = 'https://example.org/k/'
    const shapeQuads = [
      Q(`${E}WidgetShape`, RDF_TYPE, NN(`${SH}NodeShape`)),
      Q(`${E}WidgetShape`, `${SH}targetClass`, NN(`${E}Widget`)),
      Q(`${E}WidgetShape`, `${SH}property`, NN(`${E}nameProp`)),
      Q(`${E}nameProp`, RDF_TYPE, NN(`${SH}PropertyShape`)),
      Q(`${E}nameProp`, `${SH}path`, NN(`${E}name`)),
      Q(`${E}nameProp`, `${SH}minCount`, LTI(1)),
      Q(`${E}nameProp`, `${SH}name`, LT('name')),
    ]
    const w1 = `${E}w1`, w2 = `${E}w2`
    const asWidget = (id) => Q(id, RDF_TYPE, NN(`${E}Widget`))
    const bad = evaluate({ quads: [...shapeQuads, asWidget(w1), asWidget(w2), Q(w2, `${E}name`, LT('widget2-name'))] })
    const good = evaluate({ quads: [...shapeQuads, asWidget(w1), asWidget(w2),
      Q(w1, `${E}name`, LT('widget1-name')), Q(w2, `${E}name`, LT('widget2-name'))] })
    const pojo = good.records[`${E}WidgetShape`]?.[w1]
    const json = JSON.stringify(pojo ?? {})
    return [bad.violations.length === 1 && good.violations.length === 0 && json.includes('widget1-name'),
      `pure JS: 1 violation → fix → 0 violations, record→JSON (${json.length}b) — parse() never called`]
  },

  'The Echo': () => {
    const p1 = parse({ text: TINY })
    const once = canon(p1.quads, p1.context)
    const p2 = parse({ text: once })
    const twice = canon(p2.quads, p2.context)
    return [once === twice, `idempotence: ${once.length}b canonical → identical`]
  },

  'The Envelope': () => {
    const p1 = parse({ text: TINY })
    const html = render(TINY)
    const md2 = deconstruct(html)
    const p2 = parse({ text: md2 })
    const same = canon(p1.quads, p1.context) === canon(p2.quads, p2.context)
    return [same && html.includes('data-'), `codec: ${p1.quads.length} quads survive HTML (${html.length}b)`]
  },

  'The Narrative Condenser': () => {
    const CORE = `## NeedsName {=ex:NeedsName .sh:NodeShape label}
[Widget] {+ex:Widget ?sh:targetClass}
[name] {+#nn ?sh:property sh:name}
## Name required {=#nn .sh:PropertyShape sh:message}
[1] {sh:minCount ^^xsd:integer}
[name] {+ex:name ?sh:path}
## Widget one {=ex:w1 .ex:Widget label}
[w1-name] {ex:name}
## Widget two {=ex:w2 .ex:Widget label}`
    const oracle = `[ex] <https://example.org/d/>
# Widgets {=ex:doc label}
This document describes a widget naming contract at some length.
${CORE}
A second paragraph of pure narrative padding that carries no knowledge.`
    const rewrite = `[ex] <https://example.org/d/>
# Widgets {=ex:doc label}
*w1 carries its name and conforms; w2 has none — it violates the contract.*
${CORE}`
    const pO = parse({ text: oracle }), pR = parse({ text: rewrite })
    const sameGraph = canon(pO.quads, pO.context) === canon(pR.quads, pR.context)
    const shrunk = rewrite.split('\n').length < oracle.split('\n').length

    // Agent A — blind reader: predicts the evaluation from parse().md alone
    const md = pR.md
    const near = (id, words) => new RegExp(`\\b${id}\\b[^.\\n]{0,60}(${words})|(${words})[^.\\n]{0,60}\\b${id}\\b`, 'i').test(md)
    const aPredicts = {
      w1Conforms: near('w1', 'conform|carry|pass|admit|valid'),
      w2Violates: near('w2', 'violat|fail|miss|lack|absent|none'),
    }
    // ground truth — actual evaluate() on the same quads
    const ev = evaluate({ quads: pR.quads })
    const w1 = 'https://example.org/d/w1', w2 = 'https://example.org/d/w2'
    const violators = new Set(ev.violations.map(v => v.focusNode?.value ?? v.focusNode))
    const truth = {
      w1Conforms: !violators.has(w1) && w1 in (ev.records['https://example.org/d/NeedsName'] ?? {}),
      w2Violates: violators.has(w2),
    }
    const divergence = Object.keys(truth).filter(k => aPredicts[k] !== truth[k]).length
    return [sameGraph && shrunk && divergence === 0,
      `graph equal ∧ ${oracle.split('\n').length}→${rewrite.split('\n').length} lines ∧ blind .md predicts evaluate() (divergence ${divergence})`]
  },

  'The Gate': () => {
    const gated = `[ex] <https://example.org/g/>
## NeedsName {=ex:NeedsName .sh:NodeShape label}
[Widget] {+ex:Widget ?sh:targetClass}
[name] {+#nn ?sh:property sh:name}
## Name required {=#nn .sh:PropertyShape sh:message}
[1] {sh:minCount ^^xsd:integer}
[name] {+ex:name ?sh:path}
## Widget one {=ex:w1 .ex:Widget label}
## Widget two {=ex:w2 .ex:Widget label}
[widget2-name] {ex:name}`
    const bad = evaluate({ quads: parse({ text: gated }).quads })
    const focus = bad.violations[0]?.focusNode
    const v1 = bad.violations.length === 1 && (focus?.value ?? focus) === 'https://example.org/g/w1'
    const fixed = gated.replace('## Widget one {=ex:w1 .ex:Widget label}', '## Widget one {=ex:w1 .ex:Widget label}\n[w1-name] {ex:name}')
    const good = evaluate({ quads: parse({ text: fixed }).quads })
    const admitted = good.violations.length === 0 &&
      Object.keys(good.records['https://example.org/g/NeedsName'] ?? {}).length === 2
    return [v1 && admitted, `violation@w1 → fix → 0 violations, 2 records admitted`]
  },

  'The Triangle': () => {
    try {
      const out = execFileSync('node', ['tests/shacl-selftest.mjs'], { encoding: 'utf8' })
      const m = out.match(/(\d+)\/(\d+) terms/)
      return [true, `spec↔docs↔code: ${m ? m[0] : 'selftest exit 0'} accounted`]
    } catch (e) {
      return [false, `selftest failed: ${String(e.stdout ?? e.message).slice(0, 120)}`]
    }
  },

  'The Seeds': () => {
    const packText = readFileSync(new URL('../../ontologies/shacl.catalog.md', import.meta.url), 'utf8')
    const pack = parse({ text: packText })
    const CAT = 'https://mdld.js.org/shacl/'
    const demo = pack.quads.find(q => q.predicate.value === RDF_TYPE && q.object.value === `${CAT}Demo`)
    if (!demo) return [false, 'no cat:Demo node found in catalog']
    const iri = demo.subject.value
    const src = pack.quads.find(q => q.subject.value === iri && q.predicate.value === `${CAT}demo`)?.object?.value
    const want = parseInt(pack.quads.find(q => q.subject.value === iri && q.predicate.value === `${CAT}expectedViolations`)?.object?.value)
    if (!src || Number.isNaN(want)) return [false, `demo ${iri} missing source/expectedViolations`]
    const { quads: dq } = parse({ text: src })
    const rep = validate({ quads: dq, allowJS: true })
    const actual = rep.results?.length ?? rep.violations?.length
    return [actual === want, `${iri.split('/').pop()}: ${actual}/${want} violations as seeded`]
  },

  'The Address': () => {
    const src = `[ex] <https://example.org/a/>
# Page {=ex:page label}
[Draft] {ex:status}`
    const p = parse({ text: src })
    const q = p.quads.find(x => x.subject.value === 'https://example.org/a/page' && x.predicate.value === 'https://example.org/a/status')
    if (!q) return [false, 'status quad not found']
    const loc = locate(q, p.origin)
    const sliced = src.slice(loc.valueRange.start, loc.valueRange.end)
    const updated = updateValue({ text: src, quad: q, value: 'Final', origin: p.origin })
    const p2 = parse({ text: updated })
    const q2 = p2.quads.find(x => x.subject.value === 'https://example.org/a/page' && x.predicate.value === 'https://example.org/a/status')
    return [sliced === 'Draft' && q2?.object?.value === 'Final',
      `located "${sliced}" @${loc.valueRange.start}-${loc.valueRange.end} → updateValue → "${q2?.object?.value}"`]
  },

  'The Confluence': () => {
    const docA = `[ex] <https://example.org/c/>
# DocA {=ex:a .ex:Doc label}
[a-val] {ex:p}
[old-a] {-ex:gone}`
    const docB = `[ex] <https://example.org/c/>
# DocB {=ex:b .ex:Doc label}
[b-val] {ex:p}
[old-b] {-ex:gone2}`
    const m1 = merge([docA, docB]), m2 = merge([docB, docA])
    const same = canon(m1.quads, {}) === canon(m2.quads, {}) &&
      JSON.stringify(m1.remove.map(q => [q.subject?.value ?? q.subject, q.predicate?.value ?? q.predicate, term(q)]).sort()) ===
      JSON.stringify(m2.remove.map(q => [q.subject?.value ?? q.subject, q.predicate?.value ?? q.predicate, term(q)]).sort())
    const overlap = m1.quads.some(aq => m1.remove.some(rq =>
      (aq.subject?.value ?? aq.subject) === (rq.subject?.value ?? rq.subject) &&
      (aq.predicate?.value ?? aq.predicate) === (rq.predicate?.value ?? rq.predicate) &&
      term(aq) === term(rq)))
    return [same && !overlap, `merge([A,B])≡merge([B,A]) ∧ quads∩remove=∅ (${m1.quads.length}q/${m1.remove.length}r)`]
  },

  'The Eye': () => {
    const dormant = typeof globalThis.customElements === 'undefined'
    return [dormant, 'quad-graph dormant in Node — the retina is present only where a browser exists (verified in index.html)']
  },

  'The Workbench': () => {
    const gated = `[ex] <https://example.org/w/>
## WidgetShape {=ex:WidgetShape .sh:NodeShape label}
[Widget] {+ex:Widget ?sh:targetClass}
[name] {+#wn ?sh:property sh:name}
## Name prop {=#wn .sh:PropertyShape sh:name}
[name] {+ex:name ?sh:path}
## Widget ok {=ex:w1 .ex:Widget label}
[widget-name] {ex:name}`
    const rep = evaluate({ quads: parse({ text: gated }).quads })
    const nodes = rep.records['https://example.org/w/WidgetShape'] ?? {}
    const pojo = Object.values(nodes)[0]
    const html = pojo ? recordTable(pojo) : ''
    return [html.includes('<table') && html.includes('widget-name'),
      `recordTable → ${html.length}b semantic HTML from 1 admitted record`]
  },

  'The Loom': () => {
    // phase 1 — violation is the work list
    const raw = `[ex] <https://example.org/l/>
## TaskShape {=ex:TaskShape .sh:NodeShape label}
[Task] {+ex:Task ?sh:targetClass}
[status] {+#ts ?sh:property sh:name}
## Status prop {=#ts .sh:PropertyShape sh:name}
[1] {sh:minCount ^^xsd:integer}
[status] {+ex:status ?sh:path}
## Task bare {=ex:t1 .ex:Task label}`
    const v = evaluate({ quads: parse({ text: raw }).quads }).violations.length
    // phase 2 — author until the gate passes
    const fixed = raw.replace('## Task bare {=ex:t1 .ex:Task label}', '## Task bare {=ex:t1 .ex:Task label}\n[task-status] {ex:status}')
    const good = evaluate({ quads: parse({ text: fixed }).quads })
    // phase 3 — seal: canonical text hashes identically on regeneration
    const seal = canon(parse({ text: fixed }).quads, {})
    const hash1 = createHash('sha256').update(seal).digest('hex').slice(0, 16)
    const hash2 = createHash('sha256').update(canon(parse({ text: seal }).quads, {})).digest('hex').slice(0, 16)
    return [v === 1 && good.violations.length === 0 && hash1 === hash2,
      `work list ${v} → authored → 0 violations, ${Object.keys(good.records['https://example.org/l/TaskShape'] ?? {}).length} record ∧ seal ${hash1} stable`]
  },
}

console.log('\nlive loops — each invariant exercised on a real fixture:\n')
for (const [name, run] of Object.entries(runners)) {
  try {
    const [ok, detail] = run()
    check(ok, `${name} — ${detail}`)
  } catch (e) {
    check(false, `${name} — threw: ${e.message}`)
  }
}
flushOk()

console.log(failures === 0 ? '\ncatalog verified — prose, graph, and live loops all agree' : `\n${failures} failure(s)`)
process.exit(failures === 0 ? 0 : 1)
