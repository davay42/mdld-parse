#!/usr/bin/env node
// Condenser blind-test scorer — the portable half of the two-agent loop.
//
//   node score.mjs prompt <doc.md>              print the Agent A prompt (paste into ANY LLM chat)
//   node score.mjs truth  <doc.md>              print ground-truth JSON (keep hidden from Agent A)
//   node score.mjs score  <doc.md> <answer.json> diff Agent A's predictions vs evaluate()
//
// The prompt is plain text — works in ChatGPT, Claude, Gemini, a local model,
// anything that returns JSON. Scoring is local and deterministic.

import { readFileSync } from 'node:fs'
import { parse, evaluate } from '../../../src/index.js'

const [mode, file, answerFile] = process.argv.slice(2)
if (!mode || !file) {
  console.error('usage: node score.mjs <prompt|truth|score> <doc.md> [answer.json]')
  process.exit(1)
}

const text = readFileSync(file, 'utf8')
const { quads, md, context } = parse({ text })
const result = evaluate({ quads })

const RDF = 'http://www.w3.org/1999/02/22-rdf-syntax-ns#'
const RDFS = 'http://www.w3.org/2000/01/rdf-schema#'
const SH = 'http://www.w3.org/ns/shacl#'
const short = iri => (iri ?? '').split(/[/#]/).pop()
const compShort = iri => short(iri).replace('ConstraintComponent', '')

// NodeShapes → the classes they judge
const judgedClasses = new Set()
for (const q of quads) {
  if (q.predicate.value === `${SH}targetClass`) judgedClasses.add(q.object.value)
}

// Every rdf:type'd node: judged iff its type is a shaped class
const nodes = new Map() // iri → {names:Set, judged:bool}
for (const q of quads) {
  if (q.predicate.value !== `${RDF}type`) continue
  const subj = q.subject.value, type = q.object.value
  if (type.startsWith(SH) || type === RDFS + 'Class' || type === RDF + 'Property' || type === RDF + 'List') continue
  const e = nodes.get(subj) ?? { names: new Set(), judged: false }
  e.judged = e.judged || judgedClasses.has(type)
  const label = quads.find(x => x.subject.value === subj && x.predicate.value === `${RDFS}label`)
  if (label) e.names.add(label.object.value)
  e.names.add(short(subj))
  nodes.set(subj, e)
}

const violsByNode = new Map()
for (const v of result.violations) {
  const iri = v.focusNode?.value ?? v.focusNode
  const list = violsByNode.get(iri) ?? []
  list.push({ field: short(v.path?.value), component: compShort(v.component?.value) })
  violsByNode.set(iri, list)
}
const recorded = new Set()
for (const [shapeIri, byNode] of Object.entries(result.records ?? {}))
  for (const nodeIri of Object.keys(byNode)) recorded.add(nodeIri)

const truth = [...nodes.entries()].map(([iri, e]) => ({
  iri,
  names: [...e.names],
  judged: e.judged,
  conforms: e.judged ? (violsByNode.get(iri)?.length ?? 0) === 0 : null,
  recorded: recorded.has(iri),
  problems: violsByNode.get(iri) ?? [],
}))

// ---------- modes ----------

if (mode === 'prompt') {
  const tpl = readFileSync(new URL('./prompt.md', import.meta.url), 'utf8')
  process.stdout.write(tpl.replace('{{NARRATIVE}}', md))
} else if (mode === 'truth') {
  console.log(JSON.stringify({ predictions: truth.map(t => ({
    name: t.names[0], judged: t.judged, conforms: t.conforms, recorded: t.recorded,
    problems: t.problems.map(p => `${p.field}:${p.component}`),
  })) }, null, 2))
} else if (mode === 'score') {
  if (!answerFile) { console.error('score needs <answer.json>'); process.exit(1) }
  const raw = readFileSync(answerFile, 'utf8')
  const json = JSON.parse(raw.replace(/```(?:json)?|```/g, '').match(/\{[\s\S]*\}/)?.[0] ?? raw)
  const preds = json.predictions ?? []

  const norm = s => String(s).toLowerCase().replace(/[^a-z0-9]+/g, '')
  const tokens = s => new Set(norm(s).match(/[a-z0-9]+/g) ?? [])
  const score = (a, b) => {
    const na = norm(a), nb = norm(b)
    if (na === nb) return 1
    if (na.includes(nb) || nb.includes(na)) return 0.9
    const [small, big] = na.length < nb.length ? [tokens(a), tokens(b)] : [tokens(b), tokens(a)]
    const inter = [...small].filter(t => big.has(t)).length
    return small.size ? inter / small.size : 0
  }

  let correct = 0, total = 0
  const rows = []
  const usedPreds = new Set()
  for (const t of truth) {
    // best prediction across all name aliases
    let best = null, bestScore = 0
    for (const p of preds) {
      if (usedPreds.has(p)) continue
      for (const alias of t.names) {
        const s = score(alias, p.name ?? '')
        if (s > bestScore) { bestScore = s; best = p }
      }
    }
    if (best && bestScore >= 0.5) usedPreds.add(best)
    const judgedOK = best ? (best.judged ?? true) === t.judged : false
    const conformsOK = !t.judged ? true : (best ? (best.conforms === true) === t.conforms : false)
    const ok = judgedOK && conformsOK
    correct += ok ? 1 : 0; total++
    rows.push({ name: t.names[0], truth: t.judged ? `judged conforms=${t.conforms} problems=${t.problems.map(p=>p.field+':'+p.component)}` : 'not judged',
      pred: best ? `judged=${best.judged ?? true} conforms=${best.conforms} problems=${JSON.stringify(best.problems ?? [])}` : 'NO MATCH', ok })
  }
  const extras = preds.filter(p => !usedPreds.has(p)).map(p => p.name)

  console.log(`\n=== blind-test divergence: ${correct}/${total} nodes correct ===\n`)
  for (const r of rows) console.log(`${r.ok ? 'ok  ' : 'DIFF'} ${r.name}\n      truth: ${r.truth}\n      pred:  ${r.pred}`)
  if (extras.length) console.log(`\nextra predictions (not in document): ${extras.join(', ')}`)
  console.log(`\nscore: ${(100 * correct / total).toFixed(0)}% — ${total - correct} divergence(s)`)
} else {
  console.error(`unknown mode: ${mode}`)
  process.exit(1)
}
