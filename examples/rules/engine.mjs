// The graph is the config: violation.path → predicate(s) → rdfs:range / sh:defaultValue → widget → MD-LD.
export function createEngine({ parse, evaluate, shortenIRI }) {
  const local = iri => iri.split(/[\/#]/).pop()
  const key = q => `${q.subject.value}\u0001${q.predicate.value}\u0001${q.object.value}`
  const clean = s => s.replace(/[\[\]{}<>`*\r\n]/g, '').trim()
  const slug = s => s.trim().normalize('NFC').toLowerCase().replace(/\s+/g, '-').replace(/[^\p{L}\p{M}\p{N}_-]/gu, '')
    || [...s.trim()].map(c => c.codePointAt(0).toString(36)).join('-')      // emoji-only names still get an IRI
  const fenced = (value, annotation) => {
    const f = '~'.repeat(Math.max(3, ...(value.match(/~+/g) ?? []).map(m => m.length)) + 1)
    return `${f} {${annotation}}\n${value}\n${f}`
  }

  function inspect(doc) {
    const { quads, context } = parse({ text: doc })
    const { conforms, violations } = evaluate({ quads, context })
    const g = {}                                   // g[subject][localPredicate] = [objects]
    for (const q of quads) ((g[q.subject.value] ??= {})[local(q.predicate.value)] ??= []).push(q.object.value)
    const all = (k, v) => Object.keys(g).filter(s => g[s][k]?.includes(v))
    const name = iri => g[iri]?.label?.[0] ?? local(iri)
    const classes = key => new Set(Object.values(g).flatMap(n => n[key] ?? []))
    const targets = classes('targetClass')
    const turnClasses = new Set(Object.values(g).filter(n => !n.defaultValue && targets.has(n.range?.[0])).map(n => n.range[0]))
    const entityClasses = [...classes('range')].filter(c => !targets.has(c))

    const offer = p => {
      const range = g[p]?.range?.[0]
      const value = g[p]?.defaultValue?.[0]
      return { predicate: p, label: name(p), range, value,
        kind: g[value] ? 'link' : !range ? 'text' : turnClasses.has(range) ? 'turn' : 'entity' }
    }
    const steps = violations.map(v => {
      const path = v.path?.value ?? v.path
      const subs = all('subPropertyOf', path)
      const open = v.component.value.includes('MinCount')   // only missing facts can be appended
      return { focus: v.focusNode.value, question: v.message, offers: open ? (subs.length ? subs : [path]).map(offer) : [] }
    })

    const nodes = list => [...list].flatMap(c => all('type', c))
    const players = nodes(entityClasses).map(iri => ({ iri, name: name(iri) }))
    const turns = nodes(turnClasses).map(iri => ({
      iri, label: name(iri),
      facts: quads.filter(q => q.subject.value === iri && g[q.predicate.value]?.type?.some(t => local(t) === 'Property'))
        .map(q => ({ ...offer(q.predicate.value), object: q.object.value, shown: q.object.termType === 'NamedNode' ? name(q.object.value) : q.object.value }))
    }))
    return { quads, context, conforms, steps, players, turns, entityClasses, name, curie: iri => shortenIRI(iri, context) }
  }

  // The one MD-LD line that answers an offer.
  function snippet(s, offer, value) {
    const p = s.curie(offer.predicate), { focus } = s.steps[0]
    if (offer.kind === 'text') return { object: value, md: `[${value}] {${p}}` }
    if (offer.kind === 'link') return { object: offer.value, md: `[${offer.label}] {+${s.curie(offer.value)} ?${p}}` }
    const C = s.curie(offer.range)
    if (offer.kind === 'turn') {
      const n = s.turns.length + 1, object = `${focus.split('#')[0]}#${local(offer.range)[0].toLowerCase()}${n}`
      return { object, md: `# ${local(offer.range)} ${n} {=${s.curie(object)} .${C} ?${p} label}` }
    }
    const id = slug(value), object = offer.range.replace(/[^\/#]*$/, id)
    return { object, md: `[${clean(value) || id}] {+${s.curie(object)} ?${p} .${C}}` }
  }

  // Append, re-parse, and accept only if the new facts are exactly the intended ones.
  function append(doc, md, allowed) {
    const next = `${doc.trimEnd()}\n\n${md}\n`
    const before = new Set(parse({ text: doc }).quads.map(key))
    const after = parse({ text: next }).quads
    const fresh = after.filter(q => !before.has(key(q)))
    return after.length - fresh.length === before.size && allowed(fresh) ? next : null
  }

  // Register a player once: slug for the IRI, the exact input for rdfs:label.
  function join(doc, value) {
    const s = inspect(doc), range = s.entityClasses[0], label = String(value).trim()
    if (!label) throw new Error('Type a name first')
    const iri = range.replace(/[^\/#]*$/, slug(label))
    if (s.players.some(p => p.iri === iri)) return doc
    const P = s.curie(iri), C = s.curie(range)
    const exact = f => f.every(q => q.subject.value === iri) && f.some(q => local(q.predicate.value) === 'label' && q.object.value === label)
    const inline = append(doc, `[${label}] {+${P} .${C} label}`, exact)
    if (inline) return inline
    // A fenced label moves the current subject, so hand it back or the turn chain breaks
    const here = parse({ text: `${doc}\n\n[.] {re:here}\n` }).quads.find(q => local(q.predicate.value) === 'here').subject.value
    const next = append(doc, `${fenced(label, `=${P} .${C} rdfs:label`)}\n\n{=${s.curie(here)}}`, exact)
    if (!next) throw new Error('That name cannot be stored safely')
    return next
  }

  function answer(doc, offer, value = '') {
    value = String(value).replace(/\r\n?/g, '\n').trim()
    if (!value && (offer.kind === 'text' || offer.kind === 'entity')) throw new Error('Type something first')
    if (offer.kind === 'entity') doc = join(doc, value)
    const s = inspect(doc), { focus } = s.steps[0]
    const { md, object } = snippet(s, offer, value)
    const link = q => q.subject.value === focus && q.predicate.value === offer.predicate && q.object.value === object
    const exact = fresh => fresh.some(link) && fresh.every(q => link(q) || (offer.kind === 'turn' && q.subject.value === object))
    const next = append(doc, md, exact)
      ?? (offer.kind === 'text' && append(doc, fenced(value, s.curie(offer.predicate)), exact))
    if (!next) throw new Error('That answer cannot be stored safely')
    return next
  }

  function agentPrompt(doc) {
    const s = inspect(doc), [step] = s.steps
    if (!step) return ''
    const lines = step.offers.map(o => `${o.label}:  ${snippet(s, o, o.kind === 'entity' ? 'YourName' : 'your answer').md.replace(/(\.[\w-]+:[\w-]+)\}$/, '$1 label}')}`)
    return `Resolve the open violation on ${s.curie(step.focus)}: ${step.question}\nReply with only one of these MD-LD lines, filled in:\n${lines.join('\n')}\n\n---\n${doc}`
  }

  return { inspect, answer, join, agentPrompt }
}
