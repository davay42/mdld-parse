#!/usr/bin/env node
// relay.mjs — a randomized player for The Universal Relay (./relay.md)
//
// The document IS the game: evaluate() violations are the prompts, and this
// driver answers them with random-but-legal MD-LD appends until the graph
// conforms. Each round re-parses the whole document, exactly like a player
// editing the file by hand.
//
// Usage: node examples/games/relay.mjs [--seed N] [--out file.md] [--quiet]

import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { evaluate } from '../../src/index.js';

const here = dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const opt = (name, dflt) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 ? args[i + 1] : dflt;
};
const SEED = Number(opt('seed', Date.now() & 0xffffffff));
const OUT = opt('out', null);
const QUIET = args.includes('--quiet');

// Deterministic RNG so games are replayable: --seed 42 plays the same game.
let rngState = SEED >>> 0;
const rand = () => {
  rngState = (rngState + 0x6d2b79f5) >>> 0;
  let t = rngState;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const pick = (arr) => arr[Math.floor(rand() * arr.length)];

const ACTORS = ['Alice', 'Bob', 'Carol', 'Dave', 'Erin', 'Frank', 'Grace', 'Heidi'];
const ACTIONS = [
  'e2-e4', 'Nf3', 'resigns', 'passes',
  'rolls 3d6 → 14', 'offers a truce', 'reveals a card',
  'moves the piece to f3', 'declares check', 'says "hello"',
];
const MAX_STATES = 8;   // safety bound — the end is always reachable before this
const END_BIAS = 0.25;  // per-handoff chance of ending the game

const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

let text = readFileSync(join(here, 'relay.md'), 'utf8');
let states = 1;
let steps = 0;
const MAX_STEPS = 200;
let lastPrompt = '';
let repeats = 0;

const say = (...a) => { if (!QUIET) console.log(...a); };

say(`The Universal Relay — seed ${SEED}`);
say('─'.repeat(60));

while (steps++ < MAX_STEPS) {
  const { conforms, violations } = await evaluate({ text });
  if (conforms) {
    console.log(`conforms: true — the relay rests after ${states} state(s), ${steps - 1} moves (seed ${SEED}).`);
    break;
  }
  if (!violations.length) {
    say('no violations but not conforming — giving up.');
    break;
  }

  const v = violations[0];
  const shape = v.shape?.value ?? '';
  const path = v.path?.value ?? '';
  const focus = v.focusNode?.value ?? '?';
  const prompt = `${focus}|${v.message}`;
  repeats = prompt === lastPrompt ? repeats + 1 : 0;
  lastPrompt = prompt;
  if (repeats >= 2) {
    say(`\nstalled — "${v.message}" survived 3 answers. Giving up.`);
    break;
  }
  say(`\n[${focus}] ${v.message}`);

  // Route on the offending shape: gate violations surface on the NodeShape
  // that holds sh:not (ex:Relay / ex:RelaySeq) with no sh:path, so path-based
  // routing alone misses them.
  let line;
  if (shape.endsWith('actorRule') || path.endsWith('hasActor')) {
    const name = pick(ACTORS);
    line = `[${name}] {+ex:${slug(name)} ?ex:hasActor}`;
  } else if (shape.endsWith('RelaySeq')) {
    // Handoff prompt: pass the turn or end the game.
    const mustEnd = states >= MAX_STATES;
    if (mustEnd || rand() < END_BIAS) {
      line = '[The End] {ex:hasEnd}';
    } else {
      states++;
      line = `# Turn ${states} {=ex:game#t${states} .ex:State ?ex:hasNext label}`;
    }
  } else {
    // Action gate (ex:Relay sh:not) or any hasAction path violation.
    line = `[${pick(ACTIONS)}] {ex:hasAction}`;
  }
  say(`  ↳ ${line}`);
  text += `\n${line}\n`;
}

if (OUT) {
  writeFileSync(OUT, text);
  say(`\nwrote ${OUT}`);
}
