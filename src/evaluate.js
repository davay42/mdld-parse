/**
 * mdld-shapes.js — Zero-dependency SHACL Core validator for the MD-LD ecosystem.
 *
 * Single-file implementation: ~1200 LOC, no external deps.
 * Implements W3C SHACL Core (REC-shacl-20170720 + 1.2 Core WD).
 *
 * Usage:
 *   import { validate, Validator, createShapeDetector } from './mdld-shapes.js'
 *   const report = validate({ quads })           // auto-classify shapes + data
 *   const report = validate({ shapes, data })     // pre-separated
 */

import { DataFactory, isNamedNode, isBlankNode, isLiteral, isIRI } from './utils.js'
import { checkLiterals, DATATYPES } from './datatypes.js'
import { DEFAULT_CONTEXT } from './constants.js'
import { parse } from './parse.js'

// ─── Namespaces ────────────────────────────────────────────────────────────────

const RDF = DEFAULT_CONTEXT.rdf
const RDFS = DEFAULT_CONTEXT.rdfs
const SH = DEFAULT_CONTEXT.sh


// Canonical named nodes via the interning factory — identity (===) is
// equality, and termKey below memoizes on the shared instance.
const nn = (v) => DataFactory.namedNode(v)

function isDate(v) {
  return Object.prototype.toString.call(v) === '[object Date]'
}

const RDF_TYPE = nn(RDF + 'type')
const RDF_LIST = nn(RDF + 'List')
const RDF_FIRST = nn(RDF + 'first')
const RDF_REST = nn(RDF + 'rest')
const RDF_NIL = nn(RDF + 'nil')

const SH_NS = SH  // shortcut

// ─── Term helpers ──────────────────────────────────────────────────────────────

const TERM_KEY = Symbol('mdld.termKey')
function termKey(t) {
  if (!t) return ''
  let k = t[TERM_KEY]
  if (k === undefined) {
    k = t.termType === 'Literal'
      ? `"${t.value}"${t.datatype?.value || ''}@${t.language || ''}`
      : `${t.termType}:${t.value}`
    try { t[TERM_KEY] = k } catch { /* frozen term — recompute each call */ }
  }
  return k
}

function termEquals(a, b) {
  if (!a || !b) return false
  if (a === b) return true
  if (typeof a.equals === 'function') return a.equals(b)
  if (a.termType !== b.termType) return false
  if (a.value !== b.value) return false
  if (a.termType === 'Literal') {
    if ((a.language || '') !== (b.language || '')) return false
    const ad = a.datatype?.value || ''
    const bd = b.datatype?.value || ''
    if (ad !== bd) return false
  }
  return true
}


// ─── Store ─────────────────────────────────────────────────────────────────────

class Store {
  #quads = new Set()
  #bySubject = new Map()
  #byPredicate = new Map()
  #byObject = new Map()
  #bySP = null
  #propsCache = null // subject termKey → Map<predicate termKey, frozen object-term[]>

  constructor(quads) {
    if (quads) for (const q of quads) this.add(q)
  }

  get size() { return this.#quads.size }

  add(q) {
    if (this.#quads.has(q)) return this
    this.#quads.add(q)
    this.#addToIndex(this.#bySubject, q.subject, q)
    this.#addToIndex(this.#byPredicate, q.predicate, q)
    this.#addToIndex(this.#byObject, q.object, q)
    this.#bySP = null
    this.#propsCache?.clear()
    return this
  }

  "delete"(q) {
    for (const x of this.matchArr(q.subject, q.predicate, q.object)) {
      if (!quadEq(x, q)) continue
      this.#quads.delete(x)
      this.#deleteFromIndex(this.#bySubject, x.subject, x)
      this.#deleteFromIndex(this.#byPredicate, x.predicate, x)
      this.#deleteFromIndex(this.#byObject, x.object, x)
      this.#bySP = null
      this.#propsCache?.clear()
      break
    }
    return this
  }

  has(q) {
    for (const x of this.matchArr(q.subject, q.predicate, q.object)) if (quadEq(x, q)) return true
    return false
  }
  *[Symbol.iterator]() { yield* this.#quads }

  match(s, p, o, g) {
    let candidates = this.#quads
    if (s) candidates = this.#getSmaller(candidates, this.#bySubject, s)
    if (p) candidates = this.#getSmaller(candidates, this.#byPredicate, p)
    if (o) candidates = this.#getSmaller(candidates, this.#byObject, o)

    const r = []
    for (const q of candidates) {
      if ((!s || termEquals(q.subject, s)) &&
        (!p || termEquals(q.predicate, p)) &&
        (!o || termEquals(q.object, o)) &&
        (!g || termEquals(q.graph, g))) {
        r.push(q)
      }
    }
    return new Store(r)
  }

  /** Internal fast path: same matching, plain array out — no Store rebuild. */
  matchArr(s, p, o, g) {
    let candidates = this.#quads
    if (s) candidates = this.#getSmaller(candidates, this.#bySubject, s)
    if (p) candidates = this.#getSmaller(candidates, this.#byPredicate, p)
    if (o) candidates = this.#getSmaller(candidates, this.#byObject, o)

    const r = []
    for (const q of candidates) {
      if ((!s || termEquals(q.subject, s)) &&
        (!p || termEquals(q.predicate, p)) &&
        (!o || termEquals(q.object, o)) &&
        (!g || termEquals(q.graph, g))) {
        r.push(q)
      }
    }
    return r
  }

  #addToIndex(index, term, quad) {
    const key = termKey(term)
    let quads = index.get(key)
    if (!quads) index.set(key, quads = new Set())
    quads.add(quad)
  }

  #deleteFromIndex(index, term, quad) {
    const key = termKey(term)
    const quads = index.get(key)
    if (!quads) return
    quads.delete(quad)
    if (quads.size === 0) index.delete(key)
  }

  #getSmaller(current, index, term) {
    const indexed = index.get(termKey(term))
    if (!indexed) return EMPTY_QUADS
    return indexed.size < current.size ? indexed : current
  }

  /**
   * Lazily-built (subject,predicate) → object-terms adjacency — the hot
   * valuesOf(focus, path) pattern. Returns the internal array; callers that
   * mutate must copy. Graph term is not indexed (matches matchArr with g=null).
   */
  objectsOf(s, p) {
    if (!this.#bySP) {
      this.#bySP = new Map()
      for (const q of this.#quads) {
        const sk = termKey(q.subject)
        let m = this.#bySP.get(sk)
        if (!m) this.#bySP.set(sk, m = new Map())
        const pk = termKey(q.predicate)
        let arr = m.get(pk)
        if (!arr) m.set(pk, arr = [])
        arr.push(q.object)
      }
    }
    return this.#bySP.get(termKey(s))?.get(termKey(p)) || EMPTY_ARRAY
  }

  /**
   * valuesOf fast path: (subject,predicate) → object terms, memoized per
   * store on term identity. Returns a shared frozen array — callers must not
   * mutate (misses are indistinguishable from hits, so mutation would corrupt
   * the cache; freeze makes that a loud error instead). Identity keys stay
   * correct for non-interned terms: an equal-but-distinct term simply gets
   * its own entry computed through the value-based objectsOf above.
   */
  valuesCached(s, p) {
    if (!s || !p) return FROZEN_EMPTY
    return this.propsOf(s).get(termKey(p)) || FROZEN_EMPTY
  }

  /**
   * All (predicate → object terms) for one subject, built once per subject
   * from the subject index. Validation queries dozens of paths per focus
   * node; this turns each into a single Map.get on memoized termKey strings
   * instead of a nested lookup + allocation. Value-keyed, so equal-but-
   * distinct term objects (non-interned user quads) still hit correctly.
   */
  propsOf(s) {
    const sk = termKey(s)
    let c = this.#propsCache
    if (!c) this.#propsCache = c = new Map()
    let m = c.get(sk)
    if (m === undefined) {
      m = new Map()
      const quads = this.#bySubject.get(sk)
      if (quads) for (const q of quads) {
        const pk = termKey(q.predicate)
        let arr = m.get(pk)
        if (!arr) m.set(pk, arr = [])
        arr.push(q.object)
      }
      for (const [k, arr] of m) m.set(k, Object.freeze(arr))
      c.set(sk, m)
    }
    return m
  }
}

const EMPTY_ARRAY = []
const FROZEN_EMPTY = Object.freeze([])

const EMPTY_QUADS = new Set()

function quadEq(a, b) {
  return termEquals(a.subject, b.subject) &&
    termEquals(a.predicate, b.predicate) &&
    termEquals(a.object, b.object) &&
    termEquals(a.graph, b.graph)
}

// ─── Graph helpers ─────────────────────────────────────────────────────────────

function valuesOf(ds, subject, predicate) {
  if (subject && predicate && typeof ds.valuesCached === 'function') {
    return ds.valuesCached(subject, predicate)
  }
  const out = []
  for (const q of ds.matchArr(subject, predicate, null)) out.push(q.object)
  return out
}

function subjectsOf(ds, predicate, object) {
  const out = []
  for (const q of ds.matchArr(null, predicate, object)) out.push(q.subject)
  return out
}

const RDFS_SUB_PROPERTY_OF = nn(RDFS + 'subPropertyOf')

/** Values of predicate p on subject s, including rdfs:subPropertyOf descendants (data-side entailment). */
function valuesOfWithSubProps(ds, subject, predicate) {
  const out = valuesOf(ds, subject, predicate).slice()  // may push below; valuesOf result is shared/frozen
  const { keys: supers } = subPropertyInfo(ds, termKey(predicate))
  if (supers.size > 1 && subject) {
    const props = ds.propsOf(subject)
    for (const [pk, arr] of props) {
      if (!supers.has(pk)) continue
      for (const v of arr) if (!out.some(x => termEquals(x, v))) out.push(v)
    }
  }
  return out
}

/** Subjects pointing at `object` via predicate p or any rdfs:subPropertyOf descendant. */
function subjectsOfWithSubProps(ds, object, predicate) {
  const { keys } = subPropertyInfo(ds, termKey(predicate))
  if (keys.size === 1) return subjectsOf(ds, predicate, object)
  const out = []
  for (const q of ds.matchArr(null, null, object)) {
    if (keys.has(termKey(q.predicate))) out.push(q.subject)
  }
  return out
}

/** Read an RDF list (rdf:first / rdf:rest chain) into a plain array of terms. */
function readList(ds, head) {
  const items = []
  const visited = new Set()
  let cur = head
  while (cur && !termEquals(cur, RDF_NIL)) {
    const key = termKey(cur)
    if (visited.has(key)) throw new Error(`Circular RDF list at ${cur.value}`)
    visited.add(key)
    const firsts = valuesOf(ds, cur, RDF_FIRST)
    const rests = valuesOf(ds, cur, RDF_REST)
    if (firsts.length !== 1 || rests.length !== 1)
      throw new Error(`Malformed RDF list at ${cur.value} (first:${firsts.length}, rest:${rests.length})`)
    items.push(firsts[0])
    cur = rests[0]
  }
  return items
}

// Per-Store graph indexes — built lazily, shared across an entire evaluate()
// run. subclass adjacency and the rdf:type index are O(vocab+types) once,
// then every closure/instance lookup is a memoized graph walk.
const storeCaches = new WeakMap()
function graphCache(ds) {
  let c = storeCaches.get(ds)
  if (!c) { c = { subParents: null, subChildren: null, typeIdx: null, closure: new Map(), instances: new Map(), subPropChildren: null, subPropInfo: new Map() }; storeCaches.set(ds, c) }
  return c
}
function subParentsOf(ds, c) {
  if (!c.subParents) {
    c.subParents = new Map(); c.subChildren = new Map()
    for (const q of ds.matchArr(null, nn(RDFS + 'subClassOf'), null)) {
      const sk = termKey(q.subject), ok = termKey(q.object)
        ; (c.subParents.get(sk) || c.subParents.set(sk, []).get(sk)).push(ok)
        ; (c.subChildren.get(ok) || c.subChildren.set(ok, []).get(ok)).push(sk)
    }
  }
  return c.subParents
}
function subChildrenOf(ds, c) { subParentsOf(ds, c); return c.subChildren }
function typeIndex(ds, c) {
  if (!c.typeIdx) {
    c.typeIdx = new Map(); c.keyToTerm = new Map()
    for (const q of ds.matchArr(null, RDF_TYPE, null)) {
      const ok = termKey(q.object)
      let set = c.typeIdx.get(ok); if (!set) c.typeIdx.set(ok, set = new Set())
      const sk = termKey(q.subject)
      set.add(sk)
      if (!c.keyToTerm.has(sk)) c.keyToTerm.set(sk, q.subject)
    }
  }
  return c.typeIdx
}
/** All superclasses of key (incl. itself), memoized. */
function superclassClosure(ds, key, c) {
  let out = c.closure.get(key)
  if (out) return out
  out = new Set([key])
  const parents = subParentsOf(ds, c)
  const queue = [key]
  while (queue.length) {
    for (const p of parents.get(queue.pop()) || []) {
      if (!out.has(p)) { out.add(p); queue.push(p) }
    }
  }
  c.closure.set(key, out)
  return out
}
/** All subclasses of key (incl. itself), memoized. */
function subclassClosure(ds, key, c) {
  const seen = new Set([key]); const queue = [key]
  const children = subChildrenOf(ds, c)
  while (queue.length) {
    for (const ch of children.get(queue.pop()) || []) {
      if (!seen.has(ch)) { seen.add(ch); queue.push(ch) }
    }
  }
  return seen
}

/** Get all instances of a class (including rdfs:subClassOf chain). */
function instancesOf(ds, classIRI) {
  const c = graphCache(ds)
  const ck = termKey(classIRI)
  let out = c.instances.get(ck)
  if (out) return out
  const classes = subclassClosure(ds, ck, c)
  const tidx = typeIndex(ds, c)
  const subjects = new Set()
  for (const cls of classes) for (const sk of tidx.get(cls) || []) subjects.add(sk)
  out = []
  for (const sk of subjects) {
    const t = c.keyToTerm.get(sk)
    if (t) out.push(t)
  }
  c.instances.set(ck, out)
  return out
}

function subPropChildrenOf(ds, c) {
  if (!c.subPropChildren) {
    c.subPropChildren = new Map()
    for (const q of ds.matchArr(null, RDFS_SUB_PROPERTY_OF, null)) {
      const pk = termKey(q.object)
      let arr = c.subPropChildren.get(pk)
      if (!arr) c.subPropChildren.set(pk, arr = [])
      arr.push(q.subject)
    }
  }
  return c.subPropChildren
}

/**
 * rdfs:subPropertyOf entailment closure for a predicate termKey: the key
 * itself plus every transitive sub-property key — the set of predicates
 * whose triples also satisfy a path declared on the super-property.
 * `terms` holds the real subject terms seen in subPropertyOf quads (the
 * seed term is not included — callers holding it prepend it themselves).
 */
function subPropertyInfo(ds, key) {
  const c = graphCache(ds)
  let info = c.subPropInfo.get(key)
  if (info) return info
  const keys = new Set([key])
  const terms = []
  const seen = new Set([key])
  const queue = [key]
  const children = subPropChildrenOf(ds, c)
  while (queue.length) {
    for (const child of children.get(queue.pop()) || []) {
      const ck = termKey(child)
      if (seen.has(ck)) continue
      seen.add(ck); keys.add(ck); terms.push(child); queue.push(ck)
    }
  }
  info = { keys, terms }
  c.subPropInfo.set(key, info)
  return info
}

// ─── Shape detector ────────────────────────────────────────────────────────────

function createShapeDetector() {
  const shapeSubjects = new Set()
  const listNodes = new Set()
  const shapeRefs = new Set()

  function classify(quad) {
    if (!quad?.predicate?.value) return false
    const p = quad.predicate.value
    const o = quad.object?.value
    const s = quad.subject?.value

    // Rule 1: rdf:type sh:NodeShape / sh:PropertyShape
    if (p === RDF + 'type' && (o === SH + 'NodeShape' || o === SH + 'PropertyShape')) {
      shapeSubjects.add(s); return true
    }
    // Rule 2: any sh:* predicate
    if (p.startsWith(SH_NS)) {
      shapeRefs.add(o); return true
    }
    // Rule 3: known shape subject
    if (shapeSubjects.has(s)) return true
    // Rule 4: rdf:first / rdf:rest for shape-related lists
    if (p === RDF + 'first' || p === RDF + 'rest') {
      if (shapeRefs.has(s) || shapeSubjects.has(s) || listNodes.has(s)) {
        listNodes.add(s)
        if (p === RDF + 'rest' && o !== RDF + 'nil') listNodes.add(o)
        return true
      }
    }
    // Rule 5: rdf:type rdf:List for shape-referenced nodes
    if (p === RDF + 'type' && o === RDF + 'List' && shapeRefs.has(s)) {
      listNodes.add(s); return true
    }
    return false
  }

  return {
    classify,
    // Seed shape subjects before the single classify pass: type triples like
    // `rdf:type rdfs:Class` on a NodeShape+Class shape may precede the
    // sh:NodeShape assertion in document order (SHACL §2.1.3 implicit targets).
    prime(quads) {
      for (const q of quads) {
        if (q?.predicate?.value === RDF + 'type' &&
          (q.object?.value === SH + 'NodeShape' || q.object?.value === SH + 'PropertyShape'))
          shapeSubjects.add(q.subject.value)
      }
    },
    getStats: () => ({ shapeSubjects: shapeSubjects.size, listNodes: listNodes.size, shapeRefs: shapeRefs.size }),
    reset: () => { shapeSubjects.clear(); listNodes.clear(); shapeRefs.clear() }
  }
}

// ─── Supported vocabulary ─────────────────────────────────────────────────────
// Exported so selftest.js can verify catalog ↔ validator synchronization.

/** Constraint predicate names implemented by evalConstraint. */
const CONSTRAINT_PREDICATES = [
  'class', 'datatype', 'nodeKind',
  'minCount', 'maxCount',
  'minExclusive', 'maxExclusive', 'minInclusive', 'maxInclusive',
  'minLength', 'maxLength', 'pattern', 'flags', 'languageIn', 'uniqueLang',
  'equals', 'disjoint', 'lessThan', 'lessThanOrEquals',
  'not', 'and', 'or', 'xone', 'node',
  'hasValue', 'in', 'closed', 'ignoredProperties',
  'qualifiedValueShape', 'qualifiedMinCount', 'qualifiedMaxCount',
]

/** Targeting predicates implemented by resolveTargets. */
const TARGET_PREDICATES = ['targetClass', 'targetNode', 'targetSubjectsOf', 'targetObjectsOf', 'target']

/** Property-path predicates implemented by resolvePath (sequence paths are plain RDF lists). */
const PATH_PREDICATES = ['inversePath', 'alternativePath', 'zeroOrMorePath', 'oneOrMorePath', 'zeroOrOnePath']

/** Shape-structure predicates the validator reads directly. */
const STRUCTURE_PREDICATES = ['property', 'path']

/** Annotation predicates honored on shapes (severity/message/deactivated) or ignored as pure metadata. */
const ANNOTATION_PREDICATES = ['name', 'order', 'group', 'defaultValue', 'description', 'message', 'severity', 'deactivated']

const SUPPORTED_VOCABULARY = {
  constraints: new Set(CONSTRAINT_PREDICATES),
  targets: new Set(TARGET_PREDICATES),
  paths: new Set(PATH_PREDICATES),
  structure: new Set(STRUCTURE_PREDICATES),
  annotation: new Set(ANNOTATION_PREDICATES),
}

function isSupportedTerm(name) {
  return SUPPORTED_VOCABULARY.constraints.has(name) ||
    SUPPORTED_VOCABULARY.targets.has(name) ||
    SUPPORTED_VOCABULARY.paths.has(name) ||
    SUPPORTED_VOCABULARY.structure.has(name) ||
    SUPPORTED_VOCABULARY.annotation.has(name)
}

// ─── Shape / constraint extraction ─────────────────────────────────────────────

function sh(v) { return nn(SH + v) }

function findShapes(shapesDS) {
  const shapes = new Set()
  // Only NodeShapes are root entry points for validation
  for (const q of shapesDS.matchArr(null, RDF_TYPE, nn(SH + 'NodeShape'))) shapes.add(termKey(q.subject))

  // Also catch any shape that has an explicit target, regardless of type declaration
  for (const pred of ['targetClass', 'targetNode', 'targetSubjectsOf', 'targetObjectsOf', 'target']) {
    for (const q of shapesDS.matchArr(null, sh(pred), null)) shapes.add(termKey(q.subject))
  }
  return [...shapes]
}

function getShapeTerm(shapesDS, key) {
  for (const q of shapesDS) {
    if (termKey(q.subject) === key) return q.subject
  }
  return null
}

/** Extract all constraints declared directly on a shape node. */
function extractConstraints(shapesDS, shapeTerm) {
  const constraints = []
  const params = {}
  for (const pred of CONSTRAINT_PREDICATES) {
    const vals = valuesOf(shapesDS, shapeTerm, sh(pred))
    if (vals.length > 0) {
      params[pred] = vals.length === 1 ? vals[0] : vals
    }
  }

  // sh:message and sh:severity
  const messages = valuesOf(shapesDS, shapeTerm, sh('message'))
  const severities = valuesOf(shapesDS, shapeTerm, sh('severity'))
  const deactivated = valuesOf(shapesDS, shapeTerm, sh('deactivated'))

  const add = (component, params) => constraints.push({ component, params, messages, severities })
  const asArray = (v) => Array.isArray(v) ? v : [v]
  const readListParam = (v) => readList(shapesDS, Array.isArray(v) ? v[0] : v)
  const intParam = (v) => parseInt(v.value)
  const boolParam = (v) => v.value === 'true'

  // Ordered to match the previous emission order; params with custom shapes use build().
  const specs = [
    // Value type
    { param: 'class', component: 'ClassConstraintComponent' },
    { param: 'datatype', component: 'DatatypeConstraintComponent' },
    { param: 'nodeKind', component: 'NodeKindConstraintComponent' },
    // Cardinality
    { param: 'minCount', component: 'MinCountConstraintComponent', value: intParam },
    { param: 'maxCount', component: 'MaxCountConstraintComponent', value: intParam },
    // Range
    { param: 'minExclusive', component: 'MinExclusiveConstraintComponent' },
    { param: 'maxExclusive', component: 'MaxExclusiveConstraintComponent' },
    { param: 'minInclusive', component: 'MinInclusiveConstraintComponent' },
    { param: 'maxInclusive', component: 'MaxInclusiveConstraintComponent' },
    // String
    { param: 'minLength', component: 'MinLengthConstraintComponent', value: intParam },
    { param: 'maxLength', component: 'MaxLengthConstraintComponent', value: intParam },
    { param: 'pattern', component: 'PatternConstraintComponent', many: true, build: (raw, p) => ({ pattern: raw.value, flags: p.flags?.value || '' }) },
    { param: 'languageIn', component: 'LanguageInConstraintComponent', list: true },
    { param: 'uniqueLang', component: 'UniqueLangConstraintComponent', value: boolParam },
    // Property pair
    { param: 'equals', component: 'EqualsConstraintComponent' },
    { param: 'disjoint', component: 'DisjointConstraintComponent' },
    { param: 'lessThan', component: 'LessThanConstraintComponent' },
    { param: 'lessThanOrEquals', component: 'LessThanOrEqualsConstraintComponent' },
    // Logical
    { param: 'not', component: 'NotConstraintComponent', many: true },
    { param: 'and', component: 'AndConstraintComponent', list: true },
    { param: 'or', component: 'OrConstraintComponent', list: true },
    { param: 'xone', component: 'XoneConstraintComponent', list: true },
    // Shape-based
    { param: 'node', component: 'NodeConstraintComponent' },
    { param: 'hasValue', component: 'HasValueConstraintComponent' },
    { param: 'in', component: 'InConstraintComponent', list: true },
    {
      param: 'closed', component: 'ClosedConstraintComponent', build: (raw, p) => ({
        closed: raw !== false && !(isLiteral(raw) && ['false', '0'].includes(raw.value.toLowerCase())),
        ignoredProperties: p.ignoredProperties ? readListParam(p.ignoredProperties) : []
      })
    },
  ]

  for (const spec of specs) {
    const raw = params[spec.param]
    if (raw == null) continue
    for (const item of spec.many ? asArray(raw) : [raw]) {
      const value = spec.list ? readListParam(item) : item
      const mapped = spec.value ? spec.value(value) : value
      add(spec.component, spec.build ? spec.build(item, params) : { [spec.param]: mapped })
    }
  }

  // Qualified - split into separate components per SHACL spec
  if (params.qualifiedValueShape) {
    if (params.qualifiedMinCount != null) {
      constraints.push({
        component: 'QualifiedMinCountConstraintComponent', params: {
          qualifiedValueShape: params.qualifiedValueShape,
          qualifiedMinCount: parseInt(params.qualifiedMinCount.value),
        }, messages, severities
      })
    }
    if (params.qualifiedMaxCount != null) {
      constraints.push({
        component: 'QualifiedMaxCountConstraintComponent', params: {
          qualifiedValueShape: params.qualifiedValueShape,
          qualifiedMaxCount: parseInt(params.qualifiedMaxCount.value),
        }, messages, severities
      })
    }
  }

  return { constraints, deactivated: deactivated.length > 0 && (deactivated[0].value === 'true' || deactivated[0] === true) }
}

function getShapeInfo(shapesDS, shapeTerm, cache) {
  const key = termKey(shapeTerm)
  if (cache.has(key)) return cache.get(key)

  const { constraints, deactivated } = extractConstraints(shapesDS, shapeTerm)
  const info = {
    constraints,
    deactivated,
    isPropertyShape: valuesOf(shapesDS, shapeTerm, RDF_TYPE).some(t => t.value === SH + 'PropertyShape') ||
      valuesOf(shapesDS, shapeTerm, sh('path')).length > 0,
    pathTerms: valuesOf(shapesDS, shapeTerm, sh('path')),
    propertyShapes: valuesOf(shapesDS, shapeTerm, sh('property')),
    // True when every constraint is value-level: on empty path values the
    // per-value loop runs zero times, so the shape cannot violate at all.
    vacuousOnEmpty: constraints.every(c => !PROPERTY_LEVEL_COMPONENTS.has(c.component))
  }
  cache.set(key, info)
  return info
}

// ─── Target resolution ─────────────────────────────────────────────────────────

function resolveTargets(dataDS, shapesDS, shapeTerm) {
  const targets = []

  for (const cls of valuesOf(shapesDS, shapeTerm, sh('targetClass'))) {
    targets.push(...instancesOf(dataDS, cls))
  }
  // Implicit class target (SHACL §2.1.3): a NodeShape that is also an
  // rdfs:Class is a targetClass of itself — no sh:targetClass needed.
  const types = valuesOf(shapesDS, shapeTerm, RDF_TYPE)
  if (types.some(t => t.value === SH + 'NodeShape') && types.some(t => t.value === RDFS + 'Class')) {
    targets.push(...instancesOf(dataDS, shapeTerm))
  }
  for (const node of valuesOf(shapesDS, shapeTerm, sh('targetNode'))) {
    targets.push(node)
  }
  // sh:target — generic target; values are treated like sh:targetNode
  for (const node of valuesOf(shapesDS, shapeTerm, sh('target'))) {
    targets.push(node)
  }
  for (const pred of valuesOf(shapesDS, shapeTerm, sh('targetSubjectsOf'))) {
    const { keys, terms } = subPropertyInfo(dataDS, termKey(pred))
    const preds = keys.size === 1 ? [pred] : [pred, ...terms]
    for (const p of preds) for (const q of dataDS.matchArr(null, p, null)) targets.push(q.subject)
  }
  for (const pred of valuesOf(shapesDS, shapeTerm, sh('targetObjectsOf'))) {
    const { keys, terms } = subPropertyInfo(dataDS, termKey(pred))
    const preds = keys.size === 1 ? [pred] : [pred, ...terms]
    for (const p of preds) for (const q of dataDS.matchArr(null, p, null)) targets.push(q.object)
  }

  // Deduplicate
  const seen = new Set()
  return targets.filter(t => {
    const k = termKey(t)
    if (seen.has(k)) return false
    seen.add(k)
    return true
  })
}

// ─── Property path resolution ──────────────────────────────────────────────────

function resolvePath(dataDS, shapesDS, focusNode, pathTerm) {
  if (!pathTerm) return []
  // Simple predicate path
  // Predicate path: a named node that carries no path-structure description.
  // MD-LD expresses complex paths with IRIs instead of blank nodes, so an IRI
  // with sh:*Path predicates (or rdf:first/rest) is a structure, not a predicate.
  if (isNamedNode(pathTerm) && !hasPathStructure(shapesDS, pathTerm)) {
    return valuesOfWithSubProps(dataDS, focusNode, pathTerm)
  }
  // Complex path (blank node or IRI structure with sh:inversePath, etc.)
  if (isBlankNode(pathTerm) || isNamedNode(pathTerm)) {
    const [inverse] = valuesOf(shapesDS, pathTerm, sh('inversePath'))
    if (inverse) {
      const pred = isBlankNode(inverse) ? null : inverse
      if (pred) return subjectsOfWithSubProps(dataDS, focusNode, pred)
    }
    const [alt] = valuesOf(shapesDS, pathTerm, sh('alternativePath'))
    if (alt) {
      const paths = readList(shapesDS, alt)
      const out = []
      for (const p of paths) out.push(...resolvePath(dataDS, shapesDS, focusNode, p))
      return out
    }
    const [zeroOrMore] = valuesOf(shapesDS, pathTerm, sh('zeroOrMorePath'))
    if (zeroOrMore) return transitive(dataDS, focusNode, zeroOrMore, true)
    const [oneOrMore] = valuesOf(shapesDS, pathTerm, sh('oneOrMorePath'))
    if (oneOrMore) return transitive(dataDS, focusNode, oneOrMore, false)
    const [zeroOrOne] = valuesOf(shapesDS, pathTerm, sh('zeroOrOnePath'))
    if (zeroOrOne) return [focusNode, ...valuesOfWithSubProps(dataDS, focusNode, zeroOrOne)]
    // Sequence path: the term itself is an rdf:List of predicates
    try {
      const steps = readList(shapesDS, pathTerm)
      if (steps.length > 0) {
        let nodes = [focusNode]
        for (const step of steps) {
          nodes = nodes.flatMap(n => resolvePath(dataDS, shapesDS, n, step))
        }
        return nodes
      }
    } catch { /* not a list, fall through */ }
  }
  return []
}

/** Does this term describe a complex path structure in the shapes graph? */
function hasPathStructure(shapesDS, term) {
  for (const p of ['inversePath', 'alternativePath', 'zeroOrMorePath', 'oneOrMorePath', 'zeroOrOnePath']) {
    if (valuesOf(shapesDS, term, sh(p)).length > 0) return true
  }
  // Sequence path: must be explicitly typed as rdf:List
  return isListHead(shapesDS, term)
}

// shapesDS → termKey → isSimplePredicatePath. Path structure is fixed per
// shapes graph, so classify once per store instead of per focus node.
const simplePathCache = new WeakMap()
function isSimplePathTerm(shapesDS, term) {
  if (!isNamedNode(term)) return false
  let m = simplePathCache.get(shapesDS)
  if (!m) simplePathCache.set(shapesDS, m = new Map())
  const k = termKey(term)
  let v = m.get(k)
  if (v === undefined) { v = !hasPathStructure(shapesDS, term); m.set(k, v) }
  return v
}

/**
 * Does `fprops` (a Store.propsOf map for one focus node) hold pathTerm or
 * any rdfs:subPropertyOf descendant of it? Mirrors the entailment
 * resolvePath applies, so "path absent" never skips present sub-values.
 */
function simplePathPresent(dataDS, fprops, pathTerm) {
  const pk = termKey(pathTerm)
  if (fprops.has(pk)) return true
  const { keys } = subPropertyInfo(dataDS, pk)
  if (keys.size === 1) return false
  for (const k of fprops.keys()) if (keys.has(k)) return true
  return false
}

/**
 * All predicate IRIs reachable inside a path term — the plain predicate for
 * simple paths, or every member predicate for path structures
 * (alternativePath lists, inversePath, transitives, sequence lists).
 * Used by sh:closed whitelists and subgraph predicate filtering.
 */
function pathPredicates(shapesDS, pathTerm) {
  const out = new Set()
  const walk = (t) => {
    if (!t || isLiteral(t)) return
    if (isNamedNode(t) && !hasPathStructure(shapesDS, t)) { out.add(termKey(t)); return }
    const inv = valuesOf(shapesDS, t, sh('inversePath'))
    if (inv.length > 0) { inv.forEach(walk); return }
    const alt = valuesOf(shapesDS, t, sh('alternativePath'))
    if (alt.length > 0) {
      try { readList(shapesDS, alt[0]).forEach(walk) } catch { /* not a list */ }
      return
    }
    for (const p of ['zeroOrMorePath', 'oneOrMorePath', 'zeroOrOnePath']) {
      const v = valuesOf(shapesDS, t, sh(p))
      if (v.length > 0) { v.forEach(walk); return }
    }
    try {
      const steps = readList(shapesDS, t)
      if (steps.length > 0) { steps.forEach(walk); return }
    } catch { /* not a list */ }
  }
  walk(pathTerm)
  return out
}

function transitive(ds, start, pred, includeStart) {
  const c = graphCache(ds)
  c.trans ??= new Map()
  const ck = termKey(start) + '|' + termKey(pred) + '|' + (includeStart ? 1 : 0)
  const hit = c.trans.get(ck)
  if (hit) return hit
  const results = includeStart ? [start] : []
  const visited = new Set()   // expanded nodes
  const enqueued = new Set([termKey(start)])
  const queue = [start]
  for (let cursor = 0; cursor < queue.length; cursor++) {
    const cur = queue[cursor]
    if (visited.has(termKey(cur))) continue
    visited.add(termKey(cur))
    for (const next of valuesOfWithSubProps(ds, cur, pred)) {
      const nk = termKey(next)
      if (!enqueued.has(nk)) { enqueued.add(nk); results.push(next); queue.push(next) }
    }
  }
  c.trans.set(ck, results)
  return results
}

// ─── XSD comparison helpers ────────────────────────────────────────────────────

function toNumber(t) {
  if (!isLiteral(t)) return NaN
  const def = t.datatype ? DATATYPES[t.datatype.value] : null
  const n = def?.cast ? def.cast(t.value) : Number(t.value)
  return typeof n === 'number' ? n : NaN
}

function toDate(t) {
  if (!isLiteral(t)) return NaN
  const d = new Date(t.value)
  return isNaN(d.getTime()) ? NaN : d.getTime()
}

function compareValues(a, b) {
  // Try numeric
  const na = toNumber(a), nb = toNumber(b)
  if (!isNaN(na) && !isNaN(nb)) return na - nb
  // Try date
  const da = toDate(a), db = toDate(b)
  if (!isNaN(da) && !isNaN(db)) return da - db
  // Lexicographic
  return a.value < b.value ? -1 : a.value > b.value ? 1 : 0
}

// ─── Node kind check ──────────────────────────────────────────────────────────

function checkNodeKind(value, nodeKindIRI) {
  const kind = nodeKindIRI.value.replace(SH, '')
  switch (kind) {
    case 'IRI': return isNamedNode(value)
    case 'BlankNode': return isBlankNode(value)
    case 'Literal': return isLiteral(value)
    case 'BlankNodeOrIRI': return isBlankNode(value) || isNamedNode(value)
    case 'BlankNodeOrLiteral': return isBlankNode(value) || isLiteral(value)
    case 'IRIOrLiteral': return isNamedNode(value) || isLiteral(value)
    default: return true
  }
}

/** Invert an MD-LD context {prefix: iri} into a longest-first [iri, prefix] list for message shortening. */
function buildPrefixes(context) {
  if (!context || typeof context !== 'object') return null
  const pairs = []
  for (const [prefix, iri] of Object.entries(context)) {
    const ns = typeof iri === 'string' ? iri : iri?.['@id']
    if (typeof ns === 'string' && ns) pairs.push([ns, prefix === '@vocab' ? '' : prefix])
  }
  return pairs.sort((a, b) => b[0].length - a[0].length)
}

/** Shorten a term for human-facing sh:message output: prefix:local when a context prefix matches, else local name. */
function shortenTerm(term, prefixes) {
  if (!term) return ''
  if (isLiteral(term)) return term.value
  const iri = term.value
  if (prefixes) {
    for (const [ns, prefix] of prefixes) {
      if (iri.startsWith(ns)) return prefix ? `${prefix}:${iri.slice(ns.length)}` : iri.slice(ns.length)
    }
  }
  const i = Math.max(iri.lastIndexOf('/'), iri.lastIndexOf('#'))
  return i >= 0 ? iri.slice(i + 1) : iri
}

// ─── Constraint evaluation ─────────────────────────────────────────────────────

/**
 * Instructive default messages — every violation says what to do, not just
 * what failed. sh:message always wins; these fill the null case so flags are
 * actionable by definition. Imperative voice: add / remove / change / point.
 */
function defaultMessage({ component, params, value, values, focusNode, path, prefixes }) {
  const t = x => shortenTerm(x, prefixes) || ''
  const list = v => (Array.isArray(v) ? v : [v]).map(t).join(', ')
  const pathL = path ? t(path) : ''
  const focusL = focusNode ? t(focusNode) : ''
  const valL = value ? t(value) : ''
  const n = values?.length ?? 0
  switch (component) {
    case 'MinCountConstraintComponent':
      return `add ${params.minCount - n} more ${pathL} to ${focusL} (has ${n}, needs ${params.minCount})`
    case 'MaxCountConstraintComponent':
      return `remove ${n - params.maxCount} ${pathL} from ${focusL} (has ${n}, allows ${params.maxCount})`
    case 'DatatypeConstraintComponent':
      return `${valL} is not a valid ${t(params.datatype)} — fix the value or the datatype`
    case 'ClassConstraintComponent':
      return `${valL} is not a ${t(params['class'])} — point it at an instance of that class`
    case 'NodeKindConstraintComponent':
      return `${valL} has the wrong node kind — expected ${t(params.nodeKind)}`
    case 'MinLengthConstraintComponent':
      return `lengthen ${pathL || valL} to at least ${params.minLength} characters`
    case 'MaxLengthConstraintComponent':
      return `shorten ${pathL || valL} to at most ${params.maxLength} characters`
    case 'PatternConstraintComponent':
      return `${valL} does not match ${params.pattern ? `/${params.pattern.pattern}/${params.pattern.flags || ''}` : 'the required pattern'}`
    case 'LanguageInConstraintComponent':
      return `${valL} must be in one of: ${list(params.languageIn)}`
    case 'UniqueLangConstraintComponent':
      return `${focusL} has multiple values in one language — keep a single value per language`
    case 'MinInclusiveConstraintComponent':
      return `${valL} must be at least ${t(params.minInclusive)}`
    case 'MaxInclusiveConstraintComponent':
      return `${valL} must be at most ${t(params.maxInclusive)}`
    case 'MinExclusiveConstraintComponent':
      return `${valL} must be greater than ${t(params.minExclusive)}`
    case 'MaxExclusiveConstraintComponent':
      return `${valL} must be less than ${t(params.maxExclusive)}`
    case 'EqualsConstraintComponent':
      return `${valL} must equal ${t(params.equals)}`
    case 'DisjointConstraintComponent':
      return `${valL} must differ from ${t(params.disjoint)}`
    case 'LessThanConstraintComponent':
      return `${valL} must be less than ${t(params.lessThan)}`
    case 'LessThanOrEqualsConstraintComponent':
      return `${valL} must be at most ${t(params.lessThanOrEquals)}`
    case 'NotConstraintComponent':
      return `${valL} must not satisfy the forbidden shape`
    case 'AndConstraintComponent':
      return `${focusL} must satisfy all of the required shapes`
    case 'OrConstraintComponent':
      return `${focusL} must satisfy at least one of the alternative shapes`
    case 'XoneConstraintComponent':
      return `${focusL} must satisfy exactly one of the alternative shapes`
    case 'NodeConstraintComponent':
      return `${valL} does not satisfy the nested shape — fix the value or the shape`
    case 'HasValueConstraintComponent':
      return `${focusL} must have ${t(params.hasValue)}`
    case 'InConstraintComponent':
      return `${valL} must be one of: ${list(params.in)}`
    case 'ClosedConstraintComponent':
      return `remove ${pathL} from ${focusL} — the shape does not declare it`
    case 'QualifiedMinCountConstraintComponent':
      return `at least ${params.qualifiedMinCount} ${pathL} values must satisfy the qualified shape`
    case 'QualifiedMaxCountConstraintComponent':
      return `at most ${params.qualifiedMaxCount} ${pathL} values may satisfy the qualified shape`
    default:
      return null
  }
}

const COUNT_CHECKS = {
  MinCountConstraintComponent: { param: 'minCount', fail: (n, limit) => n < limit },
  MaxCountConstraintComponent: { param: 'maxCount', fail: (n, limit) => n > limit },
}

const LENGTH_CHECKS = {
  MinLengthConstraintComponent: { param: 'minLength', fail: (len, limit) => len < limit },
  MaxLengthConstraintComponent: { param: 'maxLength', fail: (len, limit) => len > limit },
}

const RANGE_CHECKS = {
  MinInclusiveConstraintComponent: { param: 'minInclusive', fail: cmp => cmp < 0 },
  MaxInclusiveConstraintComponent: { param: 'maxInclusive', fail: cmp => cmp > 0 },
  MinExclusiveConstraintComponent: { param: 'minExclusive', fail: cmp => cmp <= 0 },
  MaxExclusiveConstraintComponent: { param: 'maxExclusive', fail: cmp => cmp >= 0 },
}

/**
 * Evaluate a single constraint against a value.
 * @returns {Array} array of violation objects (empty if passes)
 */
function evalConstraint(constraint, dataDS, shapesDS, focusNode, value, values, ctx) {
  const { component, params } = constraint
  const violations = []
  const severity = constraint.severities?.[0] || nn(SH + 'Violation')
  const rawMessage = constraint.messages?.[0]?.value || null

  // sh:message template substitution: {$value}, {$path}, {$focusNode};
  // absent a template, an instructive default names the fix. extra.path /
  // extra.value (e.g. sh:closed's offending predicate) feed both paths.
  function renderMessage(pathTerm = ctx.path, valueTerm = value) {
    if (rawMessage) {
      return rawMessage
        .replaceAll('{$value}', shortenTerm(valueTerm, ctx.prefixes) ?? '')
        .replaceAll('{$path}', shortenTerm(pathTerm, ctx.prefixes) ?? '')
        .replaceAll('{$focusNode}', shortenTerm(focusNode, ctx.prefixes) ?? '')
    }
    return defaultMessage({ component, params, value: valueTerm, values, focusNode, path: pathTerm, prefixes: ctx.prefixes })
  }

  function viol(extra = {}) {
    const v = { focusNode, value, severity, component: nn(SH + component), message: renderMessage(extra.path ?? ctx.path, 'value' in extra ? extra.value : value), shape: ctx.shapeTerm, path: ctx.path, ...extra }
    return v
  }

  const countCheck = COUNT_CHECKS[component]
  if (countCheck) {
    if (countCheck.fail(values.length, params[countCheck.param])) violations.push(viol())
    return violations
  }

  const lengthCheck = LENGTH_CHECKS[component]
  if (lengthCheck) {
    if (isLiteral(value) && lengthCheck.fail(value.value.length, params[lengthCheck.param])) violations.push(viol())
    return violations
  }

  const rangeCheck = RANGE_CHECKS[component]
  if (rangeCheck) {
    if (isLiteral(value)) {
      const cmp = compareValues(value, params[rangeCheck.param])
      if (!isNaN(cmp) && rangeCheck.fail(cmp)) violations.push(viol())
    }
    return violations
  }

  switch (component) {
    case 'ClassConstraintComponent': {
      if (!isNamedNode(value) && !isBlankNode(value)) { violations.push(viol()); break }
      const types = valuesOf(dataDS, value, RDF_TYPE)
      const gc = graphCache(dataDS)
      const ok = types.some(t => superclassClosure(dataDS, termKey(t), gc).has(termKey(params.class)))
      if (!ok) violations.push(viol())
      break
    }
    case 'DatatypeConstraintComponent': {
      if (!isLiteral(value) || !termEquals(value.datatype, params.datatype)) violations.push(viol())
      break
    }
    case 'NodeKindConstraintComponent': {
      if (!checkNodeKind(value, params.nodeKind)) violations.push(viol())
      break
    }
    case 'PatternConstraintComponent': {
      if (!isLiteral(value)) { violations.push(viol()); break }
      const ci = params.flags && params.flags.includes('i')
      const pat = params.pattern, raw = String(value.value)
      const str = ci ? raw.toLowerCase() : raw
      const hasAnchor = pat[0] === '^'
      const starts = hasAnchor ? [0] : Array.from({ length: str.length + 1 }, (_, i) => i)
      let matched = false
      for (const s0 of starts) {
        let si = s0, pi = hasAnchor ? 1 : 0, ok = true
        while (pi < pat.length && ok) {
          const c = pat[pi]
          if (c === '$') { ok = si === str.length; pi++; continue }
          if (si >= str.length) { ok = false; break }
          if (c === '\\' && pi + 1 < pat.length) {
            const esc = pat[++pi]
            ok = str[si] === (ci ? esc.toLowerCase() : esc); si++; pi++; continue
          }
          if (c === '.') { si++; pi++; continue }
          if (c === '[') {
            const end = pat.indexOf(']', pi + 1)
            if (end === -1) { ok = false; break }
            const body = pat.slice(pi + 1, end), ch = str.charCodeAt(si)
            let hit = false
            for (let j = 0; j < body.length && !hit; j++) {
              if (body[j + 1] === '-' && body[j + 2]) {
                const lo = body.charCodeAt(j), hi = body.charCodeAt(j + 2)
                if (ch >= lo && ch <= hi) hit = true
                j += 2
              } else if (body.charCodeAt(j) === ch) hit = true
            }
            ok = hit; si++; pi = end + 1; continue
          }
          const pc = ci ? c.toLowerCase() : c
          ok = str[si] === pc; si++; pi++
        }
        if (ok && pi >= pat.length) { matched = true; break }
      }
      if (!matched) violations.push(viol())
      break
    }
    case 'LanguageInConstraintComponent': {
      if (!isLiteral(value) || !value.language) { violations.push(viol()); break }
      const lang = value.language.toLowerCase()
      const ok = params.languageIn.some(allowed => {
        const a = (isLiteral(allowed) ? allowed.value : allowed.value || '').toLowerCase()
        return lang === a || lang.startsWith(a + '-')
      })
      if (!ok) violations.push(viol())
      break
    }
    case 'UniqueLangConstraintComponent': {
      if (!params.uniqueLang) break
      const langs = values.filter(v => isLiteral(v) && v.language).map(v => v.language.toLowerCase())
      const seen = new Set()
      for (const l of langs) {
        if (seen.has(l)) { violations.push(viol()); break }
        seen.add(l)
      }
      break
    }
    case 'EqualsConstraintComponent': {
      const otherVals = valuesOfWithSubProps(dataDS, focusNode, params.equals)
      const thisSet = new Set(values.map(termKey))
      const otherSet = new Set(otherVals.map(termKey))
      if (thisSet.size !== otherSet.size || ![...thisSet].every(k => otherSet.has(k))) violations.push(viol())
      break
    }
    case 'DisjointConstraintComponent': {
      const otherVals = valuesOfWithSubProps(dataDS, focusNode, params.disjoint)
      const overlap = values.some(v => otherVals.some(o => termEquals(v, o)))
      if (overlap) violations.push(viol())
      break
    }
    case 'LessThanConstraintComponent': {
      const otherVals = valuesOfWithSubProps(dataDS, focusNode, params.lessThan)
      for (const v of values) {
        if (!isLiteral(v)) continue  // Only applies to literals
        for (const o of otherVals) {
          if (!isLiteral(o)) continue
          if (compareValues(v, o) >= 0) { violations.push(viol()); break }
        }
      }
      break
    }
    case 'LessThanOrEqualsConstraintComponent': {
      const otherVals = valuesOfWithSubProps(dataDS, focusNode, params.lessThanOrEquals)
      for (const v of values) {
        if (!isLiteral(v)) continue  // Only applies to literals
        for (const o of otherVals) {
          if (!isLiteral(o)) continue
          if (compareValues(v, o) > 0) { violations.push(viol()); break }
        }
      }
      break
    }
    case 'HasValueConstraintComponent': {
      // sh:hasValue is a property-level constraint, not value-level
      // It checks if the property has at least one value equal to the specified value
      // This should only be evaluated once per property, not per value
      const ok = values.some(v => termEquals(v, params.hasValue))
      if (!ok) violations.push(viol())
      break
    }
    case 'InConstraintComponent': {
      const ok = params.in.some(item => termEquals(value, item))
      if (!ok) violations.push(viol())
      break
    }
    case 'NotConstraintComponent': {
      // sh:not takes a single shape (or list of shapes). Normalize to an array of shape terms:
      const notShapes = Array.isArray(params.not) ? params.not : (params.not ? [params.not] : [])
      for (const targetShape of notShapes) {
        const innerCtx = { ...ctx, shapeTerm: targetShape, visited: ctx.visited }
        const innerViolations = validateNodeAgainstShape(dataDS, shapesDS, targetShape, value, innerCtx)
        // sh:not fails if the inner shape conforms (i.e. yields 0 violations)
        if (innerViolations.length === 0) {
          violations.push(viol())
        }
      }
      break
    }
    case 'AndConstraintComponent': {
      for (const shapeTerm of params.and) {
        const inner = validateNodeAgainstShape(dataDS, shapesDS, shapeTerm, value, ctx)
        if (inner.length > 0) { violations.push(viol()); break }
      }
      break
    }
    case 'OrConstraintComponent': {
      const anyConforms = params.or.some(shapeTerm => {
        const inner = validateNodeAgainstShape(dataDS, shapesDS, shapeTerm, value, ctx)
        return inner.length === 0
      })
      if (!anyConforms) violations.push(viol())
      break
    }
    case 'XoneConstraintComponent': {
      const conforming = params.xone.filter(shapeTerm => {
        const inner = validateNodeAgainstShape(dataDS, shapesDS, shapeTerm, value, ctx)
        return inner.length === 0
      })
      if (conforming.length !== 1) violations.push(viol())
      break
    }
    case 'NodeConstraintComponent': {
      if (!params.node) break
      const innerCtx = { ...ctx, shapeTerm: params.node, visited: ctx.visited }
      const inner = validateNodeAgainstShape(dataDS, shapesDS, params.node, value, innerCtx)
      if (inner.length > 0) violations.push(viol())
      break
    }
    case 'ClosedConstraintComponent': {
      if (!params.closed) break
      const allowedPreds = new Set()
      // Collect predicates from sh:property constraints on this shape
      for (const propShape of valuesOf(shapesDS, ctx.shapeTerm, sh('property'))) {
        const paths = valuesOf(shapesDS, propShape, sh('path'))
        for (const p of paths) {
          for (const k of pathPredicates(shapesDS, p)) allowedPreds.add(k)
        }
      }
      // Add ignored properties
      for (const ig of (params.ignoredProperties || [])) {
        allowedPreds.add(termKey(ig))
      }
      // Always allow rdf:type in closed shapes according to SHACL spec
      allowedPreds.add(termKey(RDF_TYPE))

      // rdfs:subPropertyOf entailment: a predicate is permitted when it is
      // a sub-property of an allowed path predicate — the entailed
      // super-property triple is what the shape actually permits.
      for (const k of [...allowedPreds]) {
        for (const sk of subPropertyInfo(dataDS, k).keys) allowedPreds.add(sk)
      }

      // Check all predicates of focus node
      for (const q of dataDS.matchArr(focusNode, null, null)) {
        if (!allowedPreds.has(termKey(q.predicate))) {
          violations.push(viol({ path: q.predicate, value: q.object }))
        }
      }
      break
    }
    case 'QualifiedMinCountConstraintComponent': {
      const conforming = values.filter(v => {
        const innerCtx = { ...ctx, shapeTerm: params.qualifiedValueShape, visited: ctx.visited }
        const inner = validateNodeAgainstShape(dataDS, shapesDS, params.qualifiedValueShape, v, innerCtx)
        return inner.length === 0
      })
      if (conforming.length < params.qualifiedMinCount) {
        violations.push(viol())
      }
      break
    }
    case 'QualifiedMaxCountConstraintComponent': {
      const conforming = values.filter(v => {
        const innerCtx = { ...ctx, shapeTerm: params.qualifiedValueShape, visited: ctx.visited }
        const inner = validateNodeAgainstShape(dataDS, shapesDS, params.qualifiedValueShape, v, innerCtx)
        return inner.length === 0
      })
      if (conforming.length > params.qualifiedMaxCount) {
        violations.push(viol())
      }
      break
    }
  }

  return violations
}

// Components evaluated once against the values array on property shapes.
const PROPERTY_LEVEL_COMPONENTS = new Set([
  'MinCountConstraintComponent', 'MaxCountConstraintComponent', 'EqualsConstraintComponent',
  'DisjointConstraintComponent', 'LessThanConstraintComponent', 'LessThanOrEqualsConstraintComponent',
  'UniqueLangConstraintComponent', 'HasValueConstraintComponent',
  'QualifiedMinCountConstraintComponent', 'QualifiedMaxCountConstraintComponent',
  'ClosedConstraintComponent',
])

// Components skipped when evaluating a NodeShape directly (Closed stays node-level).
const NODE_LEVEL_SKIPPED_COMPONENTS = new Set([
  'MinCountConstraintComponent', 'MaxCountConstraintComponent', 'EqualsConstraintComponent',
  'DisjointConstraintComponent', 'LessThanConstraintComponent', 'LessThanOrEqualsConstraintComponent',
  'UniqueLangConstraintComponent', 'HasValueConstraintComponent',
  'QualifiedMinCountConstraintComponent', 'QualifiedMaxCountConstraintComponent',
])

// ─── Core validation ───────────────────────────────────────────────────────────

function validateNodeAgainstShape(dataDS, shapesDS, shapeTerm, focusNode, parentCtx, opts = {}) {
  const key = `${termKey(shapeTerm)}|${termKey(focusNode)}`
  if (parentCtx.visited.has(key)) return []  // cycle → optimistic
  parentCtx.visited.add(key)

  // Nested sh:node/logical recursion is stack-bound: each level costs several
  // frames, and the real overflow point varies with shape weight and host
  // stack size (~1k levels on Node, less in browsers). Cap well below the
  // observed cliff so the guard fires deterministically; deep chains belong
  // in transitive paths/targets anyway. Callers can override via
  // options.maxShapeDepth.
  const depth = (parentCtx.depth || 0) + 1
  const maxShapeDepth = parentCtx.maxShapeDepth ?? 256
  if (depth > maxShapeDepth) {
    parentCtx.visited.delete(key)
    throw new Error(`SHACL shape recursion depth ${maxShapeDepth} exceeded at ${focusNode?.value ?? focusNode} via ${shapeTerm?.value ?? shapeTerm} — raise options.maxShapeDepth or flatten recursive shapes into paths/targets`)
  }

  const shapeInfo = getShapeInfo(shapesDS, shapeTerm, parentCtx.shapeCache)
  const { constraints, deactivated, isPropertyShape, pathTerms } = shapeInfo
  if (deactivated) { parentCtx.visited.delete(key); return [] }

  const violations = []
  const ctx = { ...parentCtx, shapeTerm, depth }

  // Lazy per-focus predicate index: a simple predicate path whose IRI the
  // focus node does not use resolves to [] — skip the call chain entirely.
  // Complex paths always resolve (inverse/transitive may reach the node).
  let fprops = null
  const pathPresent = (pathTerm) => {
    if (!isSimplePathTerm(shapesDS, pathTerm)) return true
    if (!fprops) fprops = dataDS.propsOf(focusNode)
    return simplePathPresent(dataDS, fprops, pathTerm)
  }

  if (isPropertyShape) {
    // PropertyShape: resolve path and evaluate constraints against values
    for (const pathTerm of pathTerms) {
      const present = pathPresent(pathTerm)
      if (!present && shapeInfo.vacuousOnEmpty) continue
      const values = present ? resolvePath(dataDS, shapesDS, focusNode, pathTerm) : FROZEN_EMPTY
      const propCtx = { ...ctx, path: pathTerm }

      for (const c of constraints) {
        // Property-level constraints (operate on values array)
        if (PROPERTY_LEVEL_COMPONENTS.has(c.component)) {
          violations.push(...evalConstraint(c, dataDS, shapesDS, focusNode, focusNode, values, propCtx))
        } else {
          // Value-level constraints (operate on each value)
          for (const v of values) {
            violations.push(...evalConstraint(c, dataDS, shapesDS, focusNode, v, values, propCtx))
          }
        }
      }
    }
    ctx.conforms?.set(key, violations.length === 0)
  } else {
    // NodeShape: evaluate node-level constraints against the focus node itself
    for (const c of constraints) {
      // Skip property-level constraints at node level
      if (NODE_LEVEL_SKIPPED_COMPONENTS.has(c.component)) continue
      violations.push(...evalConstraint(c, dataDS, shapesDS, focusNode, focusNode, [focusNode], ctx))
    }

    // Process sh:property shapes (skipped in nodeLevelOnly mode — used by
    // extract to gate whole records on node-level constraints only)
    for (const propShape of opts.nodeLevelOnly ? [] : shapeInfo.propertyShapes) {
      const propInfo = getShapeInfo(shapesDS, propShape, parentCtx.shapeCache)
      const { constraints: propConstraints, deactivated: propDeactivated, pathTerms: propPathTerms } = propInfo
      if (propDeactivated) { ctx.conforms?.set(`${termKey(propShape)}|${termKey(focusNode)}`, true); continue }
      const vBefore = violations.length

      for (const pathTerm of propPathTerms) {
        const present = pathPresent(pathTerm)
        if (!present && propInfo.vacuousOnEmpty) continue
        const values = present ? resolvePath(dataDS, shapesDS, focusNode, pathTerm) : FROZEN_EMPTY
        const propCtx = { ...ctx, shapeTerm: propShape, path: pathTerm }

        for (const c of propConstraints) {
          // Property-level constraints (operate on values array)
          if (PROPERTY_LEVEL_COMPONENTS.has(c.component)) {
            violations.push(...evalConstraint(c, dataDS, shapesDS, focusNode, focusNode, values, propCtx))
          } else {
            // Value-level constraints (operate on each value)
            for (const v of values) {
              violations.push(...evalConstraint(c, dataDS, shapesDS, focusNode, v, values, propCtx))
            }
          }
        }
      }
      ctx.conforms?.set(`${termKey(propShape)}|${termKey(focusNode)}`, violations.length === vBefore)
    }
  }

  parentCtx.visited.delete(key)
  return violations
}

// ─── Projection ────────────────────────────────────────────────────────────────
// SHACL shapes are not only constraints — they are extraction schemas.
// These functions project a quad array through a shape, rdf-lens style:
//   extractGraph → the quads an entity is allowed to have
//   extract     → plain JavaScript objects with typed values

function resolveDatasets(input) {
  const options = Array.isArray(input) ? { quads: input } : (input || {})
  const quads = options.quads
  if (quads) {
    const detector = options.classify ? null : createShapeDetector()
    detector?.prime(quads)
    const sq = [], dq = []
    for (const q of quads) {
      const isShape = options.classify ? options.classify(q) : detector.classify(q)
        ; (isShape ? sq : dq).push(q)
    }
    return { shapesDS: new Store(sq), dataDS: new Store(dq) }
  }
  return { shapesDS: new Store(options.shapes || []), dataDS: new Store(options.data || []) }
}

function findShapeTerm(shapesDS, iri) {
  const key = `NamedNode:${iri}`
  for (const q of shapesDS) if (termKey(q.subject) === key) return q.subject
  return null
}

function defaultShapeTerm(shapesDS) {
  for (const key of findShapes(shapesDS)) {
    const t = getShapeTerm(shapesDS, key)
    if (!t) continue
    const d = valuesOf(shapesDS, t, sh('deactivated'))
    if (d.length > 0 && d[0].value === 'true') continue
    return t
  }
  return null
}

function resolveShapeTerm(shapesDS, shapeIRI) {
  const term = shapeIRI ? findShapeTerm(shapesDS, shapeIRI) : defaultShapeTerm(shapesDS)
  if (!term) throw new Error(`extract: no matching NodeShape${shapeIRI ? ` for ${shapeIRI}` : ''}`)
  return term
}

// ── POJO projection ──

function localName(iri) {
  const i = Math.max(iri.lastIndexOf('#'), iri.lastIndexOf('/'), iri.lastIndexOf(':'))
  return i >= 0 ? iri.slice(i + 1) : iri
}

/** Cast an RDF literal to a native JS value based on its datatype. */
function castLiteral(term) {
  const def = term.datatype ? DATATYPES[term.datatype.value] : null
  return def?.cast ? def.cast(term.value) : term.value
}

/** Shorten an IRI to prefix:local for POJO output when a context prefix matches; full IRI otherwise. */
function shortenDataIRI(iri, prefixes) {
  if (prefixes) {
    for (const [ns, prefix] of prefixes) {
      if (iri.startsWith(ns)) return prefix ? `${prefix}:${iri.slice(ns.length)}` : iri.slice(ns.length)
    }
  }
  return iri
}

function termToPOJO(term, prefixes) {
  if (!term) return null
  if (isLiteral(term)) return castLiteral(term)
  return shortenDataIRI(term.value, prefixes)
}

function pathKey(pathTerm) {
  return isNamedNode(pathTerm) ? localName(pathTerm.value) : termKey(pathTerm)
}

/**
 * Property shapes extractable from a node shape: direct sh:property links plus
 * PropertyShape members of sh:and/sh:or/sh:xone compositions (sh:not excluded —
 * negated shapes describe what must NOT appear). Node-shape members contribute
 * their own properties recursively.
 * @returns {Map<string, Term>} termKey → shape term
 */
function collectPropertyShapes(shapesDS, shapeTerm, shapeCache) {
  const out = new Map()
  const seen = new Set()
  function visit(term) {
    const key = termKey(term)
    if (seen.has(key)) return
    seen.add(key)
    const info = getShapeInfo(shapesDS, term, shapeCache)
    for (const p of info.propertyShapes) {
      const k = termKey(p)
      if (!out.has(k)) out.set(k, p)
    }
    // A shape carrying its own sh:path is property-shape-like (the validator
    // treats it the same way) — its path is an implicit property of itself.
    if (info.pathTerms.length > 0) {
      const k = termKey(term)
      if (!out.has(k)) out.set(k, term)
    }
    for (const pred of ['and', 'or', 'xone']) {
      for (const head of valuesOf(shapesDS, term, sh(pred))) {
        let members
        try { members = readList(shapesDS, head) } catch { members = [head] }
        for (const m of members) {
          if (!m || isLiteral(m)) continue
          const minfo = getShapeInfo(shapesDS, m, shapeCache)
          if (minfo.isPropertyShape || minfo.pathTerms.length > 0) {
            const k = termKey(m)
            if (!out.has(k)) out.set(k, m)
          } else {
            visit(m)
          }
        }
      }
    }
  }
  visit(shapeTerm)
  return out
}

function sameValue(a, b) {
  if (Object.is(a, b)) return true
  if (a && b && typeof a === 'object' && typeof b === 'object') {
    return JSON.stringify(a) === JSON.stringify(b)
  }
  return false
}

/** A projected object with no keys — carries no validated facts. */
/**
 * Precomputed extraction plan for a node shape, memoized on its shapeInfo:
 * one entry per extractable property shape with name/nested/paths resolved
 * once instead of per focus node.
 */
function projectionPlanFor(shapesDS, shapeTerm, shapeCache) {
  const info = getShapeInfo(shapesDS, shapeTerm, shapeCache)
  if (info.projectionPlan) return info.projectionPlan
  const plan = []
  for (const propShape of collectPropertyShapes(shapesDS, shapeTerm, shapeCache).values()) {
    const pInfo = getShapeInfo(shapesDS, propShape, shapeCache)
    if (pInfo.deactivated) continue
    const names = valuesOf(shapesDS, propShape, sh('name'))
    const nodeShapes = valuesOf(shapesDS, propShape, sh('node'))
    const qualified = valuesOf(shapesDS, propShape, sh('qualifiedValueShape'))
    plan.push({
      shape: propShape,
      name: names[0]?.value || null,
      nested: nodeShapes[0] || (qualified.length > 0 ? qualified[0] : null),
      pathTerms: pInfo.pathTerms,
      gated: pInfo.constraints.length > 0,
    })
  }
  info.projectionPlan = plan
  return plan
}

function isEmptyPOJO(v) {
  return v !== null && typeof v === 'object' && !Array.isArray(v) && !isDate(v) && Object.keys(v).length === 0
}

// Walk an rdf:List chain in the data graph; tolerant — stops on nil, cycles,
// or malformed cells. Returns member terms (rdf:first values).
function listMembersOf(ds, head) {
  const members = []
  const seen = new Set()
  let cur = head
  while (cur && !termEquals(cur, RDF_NIL) && !seen.has(termKey(cur))) {
    seen.add(termKey(cur))
    const f = valuesOf(ds, cur, RDF_FIRST)
    const r = valuesOf(ds, cur, RDF_REST)
    if (f.length === 1) members.push(f[0])
    cur = r.length === 1 ? r[0] : null
  }
  return members
}

// classIRI → NodeShape term, for typing list members / plain nodes during projection
const CLASS_SHAPES = Symbol('classShapes')
function classShapeFor(shapesDS, shapeCache, node, dataDS) {
  let idx = shapeCache.get(CLASS_SHAPES)
  if (!idx) {
    idx = new Map()
    for (const q of shapesDS.matchArr(null, sh('targetClass'), null)) {
      const k = termKey(q.object)
      if (!idx.has(k)) idx.set(k, q.subject)
    }
    shapeCache.set(CLASS_SHAPES, idx)
  }
  for (const t of valuesOf(dataDS, node, RDF_TYPE)) {
    const s = idx.get(termKey(t))
    if (s) return s
  }
  return null
}

function isListHead(ds, term) {
  if (!isNamedNode(term) && !isBlankNode(term)) return false
  const types = valuesOf(ds, term, RDF_TYPE)
  return types.some(t => termEquals(t, RDF_LIST))
}

/**
 * Project a single term: literals are cast, nodes with a declared sh:node
 * shape recurse into nested POJOs, RDF list heads resolve to arrays.
 */
function projectTerm(dataDS, shapesDS, term, nodeShape, shapeCache, stack, maxDepth, options) {
  if (isLiteral(term)) return castLiteral(term)
  if (nodeShape) {
    const key = `${termKey(nodeShape)}|${termKey(term)}`
    if (stack.has(key) || stack.size >= maxDepth) return term.value
    stack.add(key)
    try {
      return pojoForNode(dataDS, shapesDS, nodeShape, term, shapeCache, stack, maxDepth, options)
    } finally {
      stack.delete(key)
    }
  }
  return termToPOJO(term, options?.prefixes)
}

function pojoForNode(dataDS, shapesDS, shapeTerm, focusNode, shapeCache, stack, maxDepth, options) {
  const obj = {}
  const pending = new Map()  // key → projected values across all property shapes
  let fprops = null
  const pathPresent = (pathTerm) => {
    if (!isSimplePathTerm(shapesDS, pathTerm)) return true
    if (!fprops) fprops = dataDS.propsOf(focusNode)
    return simplePathPresent(dataDS, fprops, pathTerm)
  }

  for (const entry of projectionPlanFor(shapesDS, shapeTerm, shapeCache)) {
    // validFields semantics: a property is emitted only if it conforms to
    // its shape — every key in the POJO is a validated fact.
    // Constraint-free property shapes skip the gate entirely.
    if (entry.gated) {
      const gk = `${termKey(entry.shape)}|${termKey(focusNode)}`
      const ok = options?.conforms?.get(gk)
      if (ok === undefined
        ? validateNodeAgainstShape(dataDS, shapesDS, entry.shape, focusNode,
          { visited: new Set(), shapeCache, maxShapeDepth: options?.maxShapeDepth }).length > 0
        : !ok) continue
    }
    for (const pathTerm of entry.pathTerms) {
      const key = entry.name || pathKey(pathTerm)
      const values = pathPresent(pathTerm) ? resolvePath(dataDS, shapesDS, focusNode, pathTerm) : FROZEN_EMPTY
      if (values.length === 0) continue
      if (!pending.has(key)) pending.set(key, [])
      const bucket = pending.get(key)
      // rdf:first/rdf:rest are the list's own structure — they yield cons
      // cells, not members. Domain predicates pointing at a list head expand.
      const isStructPath = isSimplePathTerm(shapesDS, pathTerm) &&
        (termEquals(pathTerm, RDF_FIRST) || termEquals(pathTerm, RDF_REST))
      for (const v of values) {
        const isList = !isStructPath && isListHead(dataDS, v)
        const items = isList ? listMembersOf(dataDS, v) : [v]
        for (const m of items) {
          // List members may nest under their rdf:type's targetClass shape;
          // direct values keep the declared sh:node-only behavior.
          const memberShape = entry.nested || (isList ? classShapeFor(shapesDS, shapeCache, m, dataDS) : null)
          const projected = projectTerm(dataDS, shapesDS, m, memberShape, shapeCache, stack, maxDepth, options)
          if (isEmptyPOJO(projected)) continue
          // List members are positional — never dedup (repeated letters are distinct varṇas)
          if (isList || !bucket.some(x => sameValue(x, projected))) bucket.push(projected)
        }
      }
    }
  }

  for (const [key, vals] of pending) {
    if (vals.length === 0) continue
    obj[key] = (options.arrays || vals.length > 1) ? vals : vals[0]
  }
  return obj
}

// ── POJO -> HTML ──

const escHTML = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';')

function recordValueHTML(v) {
  if (v === null || v === undefined || v === '') return '<i>—</i>'
  if (typeof v === 'boolean') return v ? 'true' : 'false'
  if (typeof v === 'number' || typeof v === 'bigint') return String(v)
  if (isDate(v)) {
    if (isNaN(v)) return '<i>invalid date</i>'
    const iso = v.toISOString()
    const txt = !(v % 86400000)
      ? v.toLocaleDateString(undefined, { dateStyle: 'medium', timeZone: 'UTC' })
      : v.toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' })
    return `<time datetime="${escHTML(iso)}">${escHTML(txt)}</time>`
  }
  if (Array.isArray(v)) {
    return v.length ? `<ul>${v.map(x => `<li>${recordValueHTML(x)}</li>`).join('')}</ul>` : '<i>empty</i>'
  }
  if (typeof v === 'object') {
    const rows = Object.entries(v)
    return rows.length
      ? `<table><tbody>${rows.map(([k, x]) => `<tr><th scope="row">${escHTML(k)}</th><td>${recordValueHTML(x)}</td></tr>`).join('')}</tbody></table>`
      : '<i>empty</i>'
  }
  return escHTML(v)
}

/** Render one evaluate()/extract() POJO record as a semantic HTML table (no CSS). */
function recordTable(pojo) {
  const rows = Object.entries(pojo || {})
  return `<table><tbody>${rows.map(([k, v]) => `<tr><th scope="row">${escHTML(k)}</th><td>${recordValueHTML(v)}</td></tr>`).join('')}</tbody></table>`
}

// ── Subgraph projection ──

function quadKey(q) {
  return `${termKey(q.subject)}|${termKey(q.predicate)}|${termKey(q.object)}|${termKey(q.graph)}`
}

/**
 * Extract the sub-graph of `input` permitted by a shape.
 * For each targeted node, keeps quads whose predicate is declared by a
 * sh:property path (plus rdf:type), then recurses into object nodes via
 * sh:node shapes or shapes targeting the object's rdf:type.
 * RDF list chains hanging off kept quads are included whole.
 */
function extractGraph(input, shapeIRI) {
  if (typeof input.text === 'string') { Object.assign(input, parse({ text: input.text })) }
  const { shapesDS, dataDS } = resolveDatasets(input)
  const shapeTerm = resolveShapeTerm(shapesDS, shapeIRI)
  const shapeCache = new Map()

  // Index node shapes by their sh:targetClass for nested entity discovery.
  const shapeByClass = new Map()
  for (const key of findShapes(shapesDS)) {
    const t = getShapeTerm(shapesDS, key)
    if (!t) continue
    for (const cls of valuesOf(shapesDS, t, sh('targetClass'))) {
      if (!shapeByClass.has(termKey(cls))) shapeByClass.set(termKey(cls), t)
    }
  }

  const out = []
  const outKeys = new Set()
  const visited = new Set()
  const queue = resolveTargets(dataDS, shapesDS, shapeTerm).map(node => ({ node, shape: shapeTerm }))

  function emit(q) {
    const k = quadKey(q)
    if (outKeys.has(k)) return
    outKeys.add(k)
    out.push(q)
  }

  // Include an rdf:first/rdf:rest chain wholesale; returns member terms.
  function emitList(head) {
    const members = []
    const seen = new Set()
    let cur = head
    while (cur && !termEquals(cur, RDF_NIL) && !seen.has(termKey(cur))) {
      seen.add(termKey(cur))
      for (const q of dataDS.matchArr(cur, null, null)) {
        if (termEquals(q.predicate, RDF_FIRST) || termEquals(q.predicate, RDF_REST)) emit(q)
      }
      const f = valuesOf(dataDS, cur, RDF_FIRST)
      const r = valuesOf(dataDS, cur, RDF_REST)
      if (f.length === 1) members.push(f[0])
      cur = r.length === 1 ? r[0] : null
    }
    return members
  }

  // Shape that governs `node` as a nested entity, if any.
  function childShape(node, viaShape) {
    if (viaShape) return viaShape
    for (const t of valuesOf(dataDS, node, RDF_TYPE)) {
      const s = shapeByClass.get(termKey(t))
      if (s) return s
    }
    return null
  }

  while (queue.length > 0) {
    const { node, shape } = queue.pop()
    const vkey = `${termKey(shape)}|${termKey(node)}`
    if (visited.has(vkey)) continue
    visited.add(vkey)

    const info = getShapeInfo(shapesDS, shape, shapeCache)
    const plan = projectionPlanFor(shapesDS, shape, shapeCache)
    // null = unconstrained node shape → keep every predicate on the subject
    const allowed = plan.length === 0 && info.propertyShapes.length === 0 ? null : new Set()
    const childShapes = new Map()  // object termKey → declared sh:node shape

    for (const entry of plan) {
      for (const pathTerm of entry.pathTerms) {
        if (allowed) for (const k of pathPredicates(shapesDS, pathTerm)) {
          allowed.add(k)
          // rdfs:subPropertyOf entailment: sub-property triples satisfy the path too
          for (const sk of subPropertyInfo(dataDS, k).keys) allowed.add(sk)
        }
        for (const v of resolvePath(dataDS, shapesDS, node, pathTerm)) {
          if (entry.nested && (isNamedNode(v) || isBlankNode(v))) childShapes.set(termKey(v), entry.nested)
        }
      }
    }

    for (const q of dataDS.matchArr(node, null, null)) {
      const isType = termEquals(q.predicate, RDF_TYPE)
      if (allowed && !isType && !allowed.has(termKey(q.predicate)) && !childShapes.has(termKey(q.object))) continue
      emit(q)
      if (isType || isLiteral(q.object)) continue

      // Object is a node: enqueue under its declared/inferred shape.
      const members = isListHead(dataDS, q.object) ? emitList(q.object) : [q.object]
      for (const m of members) {
        if (isLiteral(m)) continue
        const cs = childShape(m, childShapes.get(termKey(m)))
        if (cs) queue.push({ node: m, shape: cs })
      }
    }
  }

  return out
}

/**
 * Project `input` through a shape into plain JavaScript objects.
 * Literals are cast by sh:datatype/xsd type, sh:name (or the path's local
 * name) becomes the key, sh:node recurses into nested objects, and RDF
 * lists become arrays. Single-target shapes return one object; multiple
 * targets return an array.
 *
 * @param {Quad[]|{quads?:Quad[], shapes?:Quad[], data?:Quad[], text?:string}} input
 * @param {string} [shapeIRI]  NodeShape IRI (defaults to first non-deactivated shape)
 * @param {Object} [options]   { arrays?: boolean (always emit arrays), maxDepth?: number,
 *                               byNode?: boolean (return {focusValue: pojo} instead of pojo(s)) }
 */
function resolveShapeTermKey(input, shapeIRI) {
  const { shapesDS } = resolveDatasets(input)
  const t = resolveShapeTerm(shapesDS, shapeIRI)
  return t ? t.value : shapeIRI
}

function extract(input, shapeIRI, options = {}) {
  if (typeof input.text === 'string') { Object.assign(input, parse({ text: input.text })) }
  const report = evaluate({ ...input, shape: shapeIRI, ...options, byNode: options.byNode === true })
  const rec = report.records[resolveShapeTermKey(input, shapeIRI)] ??
    Object.values(report.records)[0] ?? (options.byNode ? {} : [])
  if (options.byNode) return rec
  if (Array.isArray(rec)) return rec.length === 1 ? rec[0] : rec
  return rec && Object.keys(rec).length ? rec : {}
}

// ─── evaluate(): one traversal, two views ─────────────────────────────────────
// The unified operation: per (shape, focusNode) the same constraint evaluation
// yields violations AND the conforming values that become the POJO — mutually
// exclusive by construction. validate() and extract() are views of this.

const EVAL_NODE_LEVEL_SKIP = ['MinCountConstraintComponent', 'MaxCountConstraintComponent',
  'EqualsConstraintComponent', 'DisjointConstraintComponent', 'LessThanConstraintComponent',
  'LessThanOrEqualsConstraintComponent', 'UniqueLangConstraintComponent',
  'HasValueConstraintComponent', 'QualifiedMinCountConstraintComponent',
  'QualifiedMaxCountConstraintComponent']

/**
 * Evaluate a graph against SHACL shapes — violations and records in one pass.
 *
 * @param {Object} options
 * @param {Array}  [options.quads]   - All quads (auto-classified)
 * @param {Array}  [options.shapes]  - Shape quads only
 * @param {Array}  [options.data]    - Data quads only
 * @param {string} [options.text]    - MD-LD source; parsed when no quad source is given
 * @param {string} [options.shape]   - Restrict to one shape IRI
 * @param {Object} [options.context] - Prefix context for messages/keys
 * @param {boolean}[options.byNode]  - Key records by focus IRI (default true)
 * @param {number} [options.maxDepth] - Projection recursion cap (default 32)
 * @returns {{ conforms: boolean, violations: Array, records: Object, illTyped: Array, md?: string, quads?: Array }}
 */
function evaluate(options = {}) {
  const parsed = {}
  if (typeof options.text === 'string') {
    Object.assign(parsed, parse({ text: options.text }))
    Object.assign(options, parsed)
  }
  const { shapesDS, dataDS } = resolveDatasets(options)
  const illTyped = [...checkLiterals(dataDS), ...checkLiterals(shapesDS)]
  const prefixes = buildPrefixes(options.context)
  const byNode = options.byNode !== false
  const maxDepth = options.maxDepth ?? 32
  const shapeCache = new Map()
  const conforms = new Map()  // (shape|focus) → zero-violation, shared pass1→projection

  let shapeTerms = findShapes(shapesDS).map(k => getShapeTerm(shapesDS, k)).filter(Boolean)
  if (options.shape) {
    const wanted = resolveShapeTerm(shapesDS, options.shape)
    shapeTerms = wanted ? [wanted] : []
  }

  const allViolations = []
  const records = {}

  for (const shapeTerm of shapeTerms) {
    const deactivated = valuesOf(shapesDS, shapeTerm, sh('deactivated'))
    if (deactivated.length > 0 && (deactivated[0].value === 'true' || deactivated[0] === true)) continue

    const shapeKey = shapeTerm.value
    const targets = resolveTargets(dataDS, shapesDS, shapeTerm)
    const vctx = { visited: new Set(), shapeTerm, shapeCache, prefixes, conforms, maxShapeDepth: options.maxShapeDepth }

    // Pass 1 — violations (full constraint evaluation per focus node)
    for (const focusNode of targets) {
      allViolations.push(...validateNodeAgainstShape(dataDS, shapesDS, shapeTerm, focusNode, vctx))
    }

    // Pass 2 — records (node-level gate + property conformance via shared caches)
    const nodeInfo = getShapeInfo(shapesDS, shapeTerm, shapeCache)
    const hasNodeConstraints = nodeInfo.constraints.some(c => !EVAL_NODE_LEVEL_SKIP.includes(c.component))
    const kept = !hasNodeConstraints ? targets : targets.filter(t =>
      validateNodeAgainstShape(dataDS, shapesDS, shapeTerm, t,
        { visited: new Set(), shapeCache, prefixes, conforms, maxShapeDepth: options.maxShapeDepth },
        { nodeLevelOnly: true }).length === 0)

    const pojoOptions = { ...options, prefixes, conforms }
    const pojos = kept.map(t => pojoForNode(dataDS, shapesDS, shapeTerm, t, shapeCache, new Set(), maxDepth, pojoOptions))
    if (byNode) {
      const out = {}
      kept.forEach((t, i) => { if (!isEmptyPOJO(pojos[i])) out[shortenDataIRI(t.value, prefixes)] = pojos[i] })
      records[shapeKey] = out
    } else {
      records[shapeKey] = pojos.filter(p => !isEmptyPOJO(p))
    }
  }

  const uniqueViolations = []
  const seen = new Set()
  for (const v of allViolations) {
    const k = `${v.focusNode?.value}|${v.path?.value || ''}|${v.component?.value}|${v.value?.value || ''}`
    if (!seen.has(k)) { seen.add(k); uniqueViolations.push(v) }
  }

  return { conforms: uniqueViolations.length === 0, violations: uniqueViolations, records, illTyped, ...parsed }
}

// ─── Public API ────────────────────────────────────────────────────────────────

/**
 * Validate data against SHACL shapes.
 *
 * @param {Object} options
 * @param {Array}  [options.quads]   - All quads (auto-classified into shapes + data)
 * @param {Array}  [options.shapes]  - Shape quads only
 * @param {Array}  [options.data]    - Data quads only
 * @param {string} [options.text]    - MD-LD source; parsed when no quad source is given
 * @param {Function} [options.classify] - Custom quad classifier
 * Convenience lens over evaluate() — same single pass, violations-only view.
 * `violations` is the canonical field name (matching evaluate()); `results`
 * is kept as a back-compat alias for older callers.
 *
 * @returns {{ conforms: boolean, violations: Array, results: Array, illTyped: Array }}
 */
function validate(options) {
  const report = evaluate(options)
  return { conforms: report.conforms, violations: report.violations, results: report.violations, illTyped: report.illTyped }
}

/**
 * Stateful validator for repeated validation against the same shapes.
 */
class Validator {
  #shapeQuads
  #options

  constructor(shapeQuads, options = {}) {
    this.#shapeQuads = shapeQuads
    this.#options = options
  }

  validate(dataQuads) {
    return validate({ shapes: this.#shapeQuads, data: dataQuads, context: this.#options.context })
  }
}

export { validate, Validator, createShapeDetector, Store, SUPPORTED_VOCABULARY, isSupportedTerm, extractGraph, extract, evaluate, recordTable }
export default evaluate
