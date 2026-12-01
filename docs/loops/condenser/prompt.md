# Blind Evaluation Prediction — Agent A

You are Agent A in a two-agent document experiment. You receive **only the
narrative projection** of an MD-LD document — every machine carrier has been
stripped. Hidden from you are the actual shapes and data graph. An automated
SHACL-style validator will judge the document's items against a contract that
the narrative describes.

## Task

Read the narrative below. For **every named item** it describes, predict the
validator's verdict:

- `judged` — is this item subject to the contract at all? Items of other
  kinds may appear in the text; they are not judged.
- `conforms` — if judged, does it satisfy every rule?
- `problems` — if it does not conform, what specifically is wrong: a missing
  required field, a value that is too short, a number out of range, a value
  not on an allowed list, an undeclared field, wrong type. Use short phrases.
  Empty array if it conforms.

## Output

Reply with **only** a JSON object — no prose, no markdown fences:

```json
{"predictions":[{"name":"<item name>","judged":true,"conforms":true,"problems":[]}]}
```

`name` must match the item's name as it appears in the narrative. Cover every
named item — do not skip any, do not invent any.

## Narrative

{{NARRATIVE}}
