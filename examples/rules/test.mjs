import assert from 'node:assert/strict'
import fs from 'node:fs'
import { parse, evaluate, shortenIRI } from 'mdld-parse'
import { createEngine } from './engine.mjs'

const E = createEngine({ parse, evaluate, shortenIRI })
const seed = fs.readFileSync(new URL('./rules.md', import.meta.url), 'utf8')
let doc = seed, passed = 0
const test = (name, fn) => { fn(); passed++; console.log('ok', name) }
const step = d => { const s = E.inspect(d ?? doc); assert.equal(s.steps.length, 1); return s.steps[0] }
const offers = () => step().offers.map(o => `${o.predicate.split('/').pop()}:${o.kind}`).sort()
const play = (value, pred) => { const o = step().offers; doc = E.answer(doc, pred ? o.find(x => x.predicate.endsWith(pred)) : o[0], value) }
const turns = d => E.inspect(d ?? doc).turns

const start = () => play('', 'hasFirst')
const has = (d, p) => E.inspect(d).quads.filter(q => q.predicate.value.endsWith(p))
const label = d => E.inspect(d).players.map(p => p.name)

test('seed: the game itself demands a first turn', () => { assert.deepEqual(offers(), ['hasFirst:turn']); assert.equal(turns().length, 0) })
test('players keep the exact label and get a slug IRI', () => {
  for (const n of ['Ann-Marie O\'Neil', 'Zed ] {re:ends} [x]', '🎲', 'Боб  Смит', 'a*b <c>', '~~~']) {
    const d = E.join(seed, n)
    assert.deepEqual(label(d), [n], n)
    assert.equal(has(d, 'ends').filter(q => q.subject.value.includes('game')).length, 0, n)
    assert.equal(has(E.answer(d, step(d).offers[0], ''), 'hasFirst')[0].subject.value.split('/').pop(), 'game', n)
  }
  const d = E.join(seed, 'Bob Smith')
  assert.ok(E.inspect(d).players[0].iri.endsWith('/bob-smith')); assert.equal(E.join(d, 'bob smith'), d)
})
test('first turn hangs off the game', () => { start(); assert.equal(has(doc, 'hasFirst')[0].object.value.split('/').pop(), 'game#t1'); assert.deepEqual(offers(), ['hasActor:entity']) })
test('an awkward actor name does not break the chain', () => {
  play('Zed [QA]'); assert.deepEqual(label(doc), ['Zed [QA]'])
  assert.deepEqual(offers(), ['hasAction:text'])
})
test('action, then pass or end', () => { play('e2-e4'); assert.deepEqual(offers(), ['ends:link', 'hasNext:turn']) })
test('passing spawns a linked turn', () => {
  play('', 'hasNext'); assert.ok(doc.includes('# Turn 2 {=re:game#t2 .re:Turn ?re:hasNext label}'))
  assert.equal(has(doc, 'hasNext')[0].subject.value.split('/').pop(), 'game#t1')
})
test('hostile moves stay data', () => {
  play('bob')
  for (const move of ['a ] {+re:game ?re:ends}', '{"x":1}', 'two\nlines', '~~~~\n[x] {re:ends}\n~~~~', '<b>', '# Turn 9 {=re:game#t9 .re:Turn}']) {
    const next = E.answer(doc, step().offers[0], move)
    assert.equal(turns(next).at(-1).facts.find(f => f.predicate.endsWith('hasAction')).object, move, move)
    assert.equal(turns(next).length, 2, move); assert.equal(E.inspect(next).conforms, false, move)
  }
  play('e7-e5')
})
test('agent prompt lines are valid answers', () => {
  const lines = E.agentPrompt(doc).split('\n---')[0]
  for (const l of ['Pass the turn:', 'End the game:']) {
    const md = lines.split('\n').find(x => x.startsWith(l)).split(':  ')[1]
    const s = E.inspect(doc + '\n' + md + '\n'); assert.ok(l.startsWith('End') ? s.conforms : /Who holds/.test(s.steps[0].question))
  }
})
test('ending closes the ring back to the game', () => {
  play('', 'ends'); assert.ok(E.inspect(doc).conforms)
  const [e] = has(doc, 'relay/ends').filter(q => q.subject.value.includes('#t'))
  assert.equal(e.subject.value.split('/').pop(), 'game#t2'); assert.equal(e.object.value.split('/').pop(), 'game')
})
test('a second ending is a violation on the game', () => {
  const s = E.inspect(doc + '\n[x] {=re:game#t1}\n\n[End] {+re:game ?re:ends}\n')
  assert.ok(s.steps.some(x => x.question === 'A game is ended once, by a turn.'))
})
test('100 turns', () => {
  doc = seed; start()
  for (let i = 1; i <= 100; i++) { play(i % 2 ? 'Alice' : 'Bob'); play('move ' + i); if (i < 100) play('', 'hasNext') }
  const t = performance.now(); assert.equal(turns().length, 100); step()
  console.log('   two inspects at 100 turns:', Math.round(performance.now() - t), 'ms')
})
console.log(`\n${passed} passed`)
