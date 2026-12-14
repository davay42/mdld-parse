<!-- 1. Node.js example: replace the import line and the "Tokenize" lines -->

```javascript
import { parse, generate, merge, render, deconstruct, semanticSpans } from 'mdld-parse';

// Semantic spans of MD-LD text (character offsets, no DOM needed)
const spans = semanticSpans(text); // [{ start, end, kind, iri, … }]
```

<!-- 2. Installation: replace "the token-based highlighter (…)" with -->

the semantic highlighter (`semanticSpans`, `highlight`, `highlightElement`,
`<mdld-editor>`)

<!-- 3. Replace the whole "✏️ <mdld-editor>" section with everything below -->

## ✏️ `<mdld-editor>` and semantic highlighting

Highlighter pens over a plain-text notebook. The text stays one untouched
plain-text node; an SVG layer beneath it draws what the parser understood, so
caret, selection, IME, paste and undo remain native. If something lights up, it
parsed.

```html
<mdld-editor id="editor" height="80svh"></mdld-editor>
<script type="module">
  import { parse } from 'mdld-parse';
  const editor = document.getElementById('editor');
  editor.value = '[ex] <tag:demo,2026:>\n# Alice {=ex:alice .prov:Person label}';

  editor.addEventListener('input', () => {
    const { quads } = parse({ text: editor.value });
    document.querySelector('quad-graph').quads = quads;
  });

  // Double-click any term or annotated text
  editor.addEventListener('mdld-iri', (e) => console.log(e.detail.iri));
</script>
```

### Reading the marks

Color identifies the **IRI**, shape identifies the **role**.

| Source | Mark |
|--------|------|
| `=subject` | double underline |
| `+object` | single underline |
| `?predicate` | dashed underline |
| `!reverse` | dotted underline |
| `literalPredicate` | sparse dots |
| `.Class` | wavy underline |
| `^^datatype` | a small smile under the carets |
| `-?p` `-.C` `-p` | red strike through the term |
| `{…}` | faint gray block |
| Literal value | fill in its predicate's color (the last one wins) |
| Other annotated text | fill in the color of its `+object`, else `=subject`, else neutral |
| Code block, multiline value | one filled rectangle with a side rail |
| `#` … `####` | rule above the heading, thinner and lighter with depth |
| Current subject | rail in the left margin |

`@language` and `^^datatype` draw nothing else.

### Editor

| Attribute | Default | Description |
|-----------|---------|-------------|
| `value` | `''` | Initial content |
| `height` | `320px` | Editor height (`80svh`, `400px`, …) |
| `line-width` | `1.5` | Underline width in px |
| `placeholder` | — | Placeholder text |
| `readonly` | off | Read-only mode |

| Member | Description |
|--------|-------------|
| `value` | Get or set the text |
| `styles` | Per-kind style overrides (see below) |
| `context` | Extra prefix context used to expand IRIs |
| `spans` | Semantic spans of the current text |
| `spanAt(x, y)` | Narrowest span with an IRI at a viewport point |

**Events:** `input` (native) and `mdld-iri`. **Keys:** Tab inserts two spaces;
paste is normalized to plain text. `MdldEditor` is `undefined` outside the DOM.

### Double-click: `mdld-iri`

The event bubbles and crosses shadow roots, so one listener can serve every
highlighted element on a page.

```js
document.addEventListener('mdld-iri', (e) => {
  const { iri, predicate, kind, retract, text, start, end } = e.detail;
  openNode(iri);
});
```

For a term, `iri` is the term's own IRI. For annotated text and `{…}`, it is the
node being described, and `predicate` carries the literal predicate of a value.

### Highlighting any element

```js
import { highlight, highlightElement } from 'mdld-parse';

// Read-only view: sets the text and highlights it, reusing the layer next time
highlightElement(pre, mdldText);

// An element you manage yourself
const layer = highlight(element, { width: 2 });
layer.update();                               // after the text changes
layer.configure({ styles: { scope: null } }); // change options
layer.spanAt(x, y);                           // hit test
layer.destroy();
```

The SVG layer is inserted just before the element, so the element needs a
parent. It follows scrolling and resizing, ignores the pointer, and draws only
what is near the viewport. `clearHighlights(element)` removes it.

`semanticSpans(text, { context })` is the pure function underneath. Each span is
`{ start, end, kind, iri?, predicate?, tint?, retract?, block?, level? }`, where
`tint` is the IRI that colors a text fill.

### Styles

Each kind takes `{ line, fill, opacity, color, width }`, a line name as
shorthand, or `null` to hide it. Overrides merge with the defaults.

```js
editor.styles = {
  annotation: null,                    // no gray blocks
  language: 'dotted',                  // off by default
  literal: { color: 'gray' },          // keep the dots, change the color
  value: { opacity: 0.25 }
};
```

- **Kinds:** `subject`, `object`, `predicate`, `reverse`, `literal`, `class`,
  `datatype`, `language`, `retract`, `carrier`, `value`, `block`, `annotation`,
  `heading`, `scope`
- **Lines:** `single`, `double`, `dashed`, `dotted`, `sparse-dotted`, `wavy`,
  `strike`, `smile`, `rail`, `rule`

### Theming

`getIRIColor(iri)` gives the same color everywhere you need it (labels, lists,
graph nodes).

| CSS variable | Controls |
|--------------|----------|
| `--mdld-iri-0` … `--mdld-iri-15` | IRI palette slots |
| `--mdld-value-opacity` | Text fill strength (`.16`) |
| `--mdld-carrier` | Fill for text with no IRI color |
| `--mdld-annotation` | `{…}` blocks |
| `--mdld-retract` | Retraction strike |
| `--mdld-heading` | Heading rule with no subject |
| `--mdld-text`, `--mdld-caret`, `--mdld-placeholder` | Editor text |

Add the `dark` class or `data-mdld-theme="dark"` to an ancestor for dark
backgrounds.
