#!/usr/bin/env node
/**
 * merge.mjs — compile project.multi.md: the canonical merged graph.
 *
 * Every project.*.md variant links its native IRIs to the English proj:
 * vocabulary via rdfs:seeAlso (see the "English Anchors" appendix). This
 * script follows those links, rewrites every quad onto proj: IRIs, keeps
 * the English shape layer as the single contract, and merges all literal
 * values — so each entity accumulates its labels/prose in every language
 * as @lang langStrings. generate() then emits the deterministic MD-LD.
 *
 * Run: node examples/lang/merge.mjs   →   examples/lang/project.multi.md
 */
import { readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'
import { parse, generate } from '../../src/index.js'

const dir = dirname(fileURLToPath(import.meta.url))
const PROJ_NS = 'tag:alice@example.com,2026:project/'
const SEE_ALSO = 'http://www.w3.org/2000/01/rdf-schema#seeAlso'
const SHAPE_NS = 'http://www.w3.org/ns/shacl#'
const RDF_TYPE = 'http://www.w3.org/1999/02/22-rdf-syntax-ns#type'

const isCustom = v => typeof v === 'string' && v.includes('alice@example.com,2026:')
const termVal = t => (t?.termType === 'NamedNode' ? t.value : null)

const files = readdirSync(dir).filter(f => /^project(\.[a-z]+)?\.md$/.test(f) && f !== 'project.multi.md').sort()

// Pass 1 — collect seeAlso bridges: native IRI → proj: IRI (per file)
const bridges = new Map() // file -> Map
for (const f of files) {
  const { quads } = parse({ text: readFileSync(join(dir, f), 'utf8') })
  const m = new Map()
  for (const q of quads) {
    if (q.predicate.value === SEE_ALSO && q.object.termType === 'NamedNode' && q.object.value.startsWith(PROJ_NS))
      m.set(q.subject.value, q.object.value)
  }
  bridges.set(f, m)
}

// English shape-node set: subjects typed as SHACL shapes in project.md
const enQuads = parse({ text: readFileSync(join(dir, 'project.md'), 'utf8') }).quads
const shapeSubjects = new Set(
  enQuads.filter(q => q.predicate.value === RDF_TYPE && q.object.value.startsWith(SHAPE_NS)).map(q => q.subject.value)
)

const rewrite = (v, bridge) => {
  if (!isCustom(v)) return v
  return bridge.get(v) ?? (v.startsWith(PROJ_NS) ? v : v) // unmapped native IRIs stay (shouldn't happen)
}

const mapTerm = (t, bridge) => {
  if (!t || t.termType !== 'NamedNode' || !isCustom(t.value)) return t
  return { ...t, value: rewrite(t.value, bridge) }
}

// Pass 2 — merge
const merged = new Map() // quadKey -> quad
let droppedShape = 0, droppedSelf = 0
for (const f of files) {
  const bridge = bridges.get(f)
  const { quads } = parse({ text: readFileSync(join(dir, f), 'utf8') })
  const isEn = f === 'project.md'
  for (const q of quads) {
    if (q.predicate.value === SEE_ALSO) { droppedSelf++; continue } // bridge metadata, not project fact
    const s = mapTerm(q.subject, bridge)
    const p = mapTerm(q.predicate, bridge)
    const o = q.object?.termType === 'NamedNode' ? mapTerm(q.object, bridge) : q.object
    // Non-English shape-internal quads: the English shape layer is canonical.
    if (!isEn && shapeSubjects.has(s.value)) { droppedShape++; continue }
    const key = [s.value, p.value, o.value ?? o, o.language ?? '', o.datatype?.value ?? ''].join('|')
    if (!merged.has(key)) merged.set(key, { subject: s, predicate: p, object: o, graph: q.graph })
  }
}

const all = [...merged.values()]
console.log(`${files.length} files → ${all.length} unique quads (${droppedShape} non-en shape quads skipped, ${droppedSelf} seeAlso bridges consumed)`)

const { text } = generate({ quads: all, context: { proj: PROJ_NS } })
writeFileSync(join(dir, 'project.multi.md'), text)
console.log('wrote project.multi.md')
