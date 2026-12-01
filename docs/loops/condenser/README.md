# Condenser blind test — canonical experiment kit

Verifies the two-agent condenser hypothesis: **a narrative is meaningful iff
a blind reader can predict the evaluation from `parse().md` alone.**

## Files

| File | Role |
|---|---|
| `fixture.md` | Canonical MD-LD test doc — condensed, Agent-B-quality narrative. 5 items: 2 conform, 2 fail (one with 3 violations), 1 unjudged distractor. |
| `canonical.md` | `generate()` output of the same quads — the negative control. Same 52 quads, hostile IRI-soup `.md`. |
| `prompt.md` | Agent A prompt template — service-agnostic, `{{NARRATIVE}}` slot. |
| `score.mjs` | Emits the prompt, prints ground truth, scores answers. |

## Protocol — run on ANY chat service

From the **repo root**:

```bash
# 1. Generate the blind prompt (plain text — paste the whole thing)
node docs/loops/condenser/score.mjs prompt docs/loops/condenser/fixture.md > /tmp/prompt.txt

# 2. Paste /tmp/prompt.txt into ChatGPT / Claude / Gemini / a local model.
#    Save the JSON reply:

# 3. Score it against the real evaluate()
node docs/loops/condenser/score.mjs score docs/loops/condenser/fixture.md answer.json
```

Or from inside `docs/loops/condenser/` — same commands minus the `docs/loops/condenser/` prefix:

```bash
cd docs/loops/condenser
node score.mjs prompt fixture.md > /tmp/prompt.txt
node score.mjs score fixture.md answer.json
```

`node score.mjs truth docs/loops/condenser/fixture.md` prints the ground truth —
**never paste it into the prompt**, or the test is void.

## The experiment

| Run | Expected |
|---|---|
| Agent A on `fixture.md` `.md` | high score — narrative carries the contract |
| Agent A on `canonical.md` `.md` | low score — same literals, no legibility |

Same quads, two narratives, different predictability — that *is* the
condenser's claim. Repeat across models to map which readers extract meaning
from prose.

## Closing the loop (Agent B)

Rewrite `fixture.md` — move blocks, change carrier markers, glue prose —
subject to:

1. `generate(parse(oracle)) ≡ generate(parse(rewrite))` — quads identical
2. `countLOC(rewrite) < countLOC(oracle)`
3. blind-test divergence does not increase

Each iteration is scored by `score.mjs` — divergence is the error signal,
`evaluate()` is the setpoint. That is the condenser as a homeostat.
