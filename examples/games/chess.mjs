#!/usr/bin/env node
// chess.mjs — a randomized player for The Chess Scorebook (./chess.md)
//
// chess.md ships as a *finished* game, so this driver reuses only its shapes
// section (everything before "# The Game") and plays a fresh scorebook:
// evaluate() violations are the prompts — first ply, SAN, move number, and
// the continue-or-end gate on every ply.
//
// The shapes police notation and structure, not board legality — the bot
// plays plausible SAN from a small pool and lets the scorebook referee.
//
// Usage: node examples/games/chess.mjs [--seed N] [--out file.md] [--quiet]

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

let rngState = SEED >>> 0;
const rand = () => {
  rngState = (rngState + 0x6d2b79f5) >>> 0;
  let t = rngState;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const pick = (arr) => arr[Math.floor(rand() * arr.length)];

// Plausible SAN — the scorebook checks shape, not whether the move is legal.
const SAN_POOL = [
  'e4', 'e5', 'd4', 'd5', 'Nf3', 'Nc6', 'c4', 'c5', 'Nf6', 'Bb5',
  'a6', 'Ba4', 'O-O', 'd6', 'Be2', 'Bg4', 'Nbd7', 'Bc4', 'Qe2', 'h6',
];
const SCORES = ['1-0', '0-1', '1/2-1/2'];
const MIN_PLIES = 4;
const END_BIAS = 0.18;   // chance of ending on each continue-or-end prompt
const MAX_PLIES = 40;
const MAX_STEPS = 500;

const doc = readFileSync(join(here, 'chess.md'), 'utf8');
const shapes = doc.slice(0, doc.indexOf('# The Game'));

let text = shapes + `
# The Game {=ex:game .ex:ChessGame label}
[Paperbot] {ex:whitePlayer}
[Deepbot] {ex:blackPlayer}
`;

let plies = 0;
let steps = 0;
let lastPrompt = '';
let repeats = 0;
const plySans = {};   // ply number → SAN chosen at spawn time (for the heading label)

const sideOf = (k) => (k % 2 === 1 ? 'White' : 'Black');
const fullMoveOf = (k) => Math.ceil(k / 2);

const say = (...a) => { if (!QUIET) console.log(...a); };

say(`The Chess Scorebook — seed ${SEED}`);
say('─'.repeat(60));

while (steps++ < MAX_STEPS) {
  const { conforms, violations } = await evaluate({ text });
  if (conforms) {
    console.log(`conforms: true — game recorded after ${plies} ply/plies (seed ${SEED}).`);
    break;
  }
  if (!violations.length) {
    console.log('no violations but not conforming — giving up.');
    break;
  }

  // Answer property-level prompts (san/fullMove/result/firstPly) before the
  // node-level continue-or-end gate — advancing while a ply is incomplete
  // would strand its missing fields on the wrong subject.
  const v = violations.find(x => x.path) ?? violations[0];
  const shape = v.shape?.value ?? '';
  const path = v.path?.value ?? '';
  const focus = v.focusNode?.value?.split('/').pop() ?? '?';
  const prompt = `${focus}|${v.message}`;
  repeats = prompt === lastPrompt ? repeats + 1 : 0;
  lastPrompt = prompt;
  if (repeats >= 2) {
    console.log(`\nstalled — "${v.message}" survived 3 answers. Giving up.`);
    break;
  }
  say(`\n[${focus}] ${v.message}`);

  // Route on the violation's sh:path: property-level prompts name their
  // predicate; the continue-or-end prompt is a node-level gate (no path).
  let line;
  if (path.endsWith('/firstPly')) {
    // First ply missing: link it from the game, then open ply 1.
    const san = pick(SAN_POOL);
    plySans[1] = san;
    plies = 1;
    line = `[${san}] {+ex:game#p1 ?ex:firstPly}\n# 1. ${san} {=ex:game#p1 .ex:WhitePly label}`;
  } else if (path.endsWith('/san')) {
    // Current ply's SAN — reuse the one chosen when the ply was spawned.
    const k = plies || 1;
    line = `[${plySans[k] ?? pick(SAN_POOL)}] {ex:san}`;
  } else if (path.endsWith('/fullMove')) {
    line = `[${fullMoveOf(plies || 1)}] {ex:fullMove ^^xsd:integer}`;
  } else {
    // Unfinished gate on the current ply: continue or end the game.
    const k = plies || 1;
    const mustEnd = k >= MAX_PLIES || (k >= MIN_PLIES && rand() < END_BIAS);
    if (mustEnd) {
      line = `[${pick(SCORES)}] {ex:result}`;
    } else {
      plies++;
      const san = pick(SAN_POOL);
      plySans[plies] = san;
      const fm = fullMoveOf(plies);
      line = `# ${fm}. ${san} {=ex:game#p${plies} .ex:${sideOf(plies)}Ply ?ex:hasNext label}`;
    }
  }
  say(`  ↳ ${line}`);
  text += `\n${line}\n`;
}

if (OUT) {
  writeFileSync(OUT, text);
  say(`\nwrote ${OUT}`);
}
