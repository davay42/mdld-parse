# MD-LD — Core Specification

**Markdown-Linked Data**

A deterministic, streaming-friendly semantic annotation layer for CommonMark Markdown that emits RDF quads **only** from explicit `{...}` annotations.

---

## 1. What MD-LD Guarantees

MD-LD follows these strict rules to make it predictable and reliable:

1. **Markdown stays valid** - If you remove all `{...}` blocks, you get perfectly normal Markdown
2. **No hidden meanings** - MD-LD never guesses what you meant. Everything must be explicit. RDFS vocabulary is used by default.
3. **Every fact comes from `{...}`** - All RDF data comes directly from your annotations
4. **One-pass processing** - MD-LD can read your document from start to finish just once
5. **No blank nodes** - Every entity has a proper identifier
6. **No guessing games** - MD-LD doesn't infer or assume anything from structure
7. **Traceable origins** - Every fact can be traced back to exactly where you wrote it

These rules make MD-LD **deterministic** - the same input always produces the same output.

---

## 2. How MD-LD Creates Data

MD-LD turns your annotations into **facts** about things. Think of it like creating sentences:

**Subject → Predicate → Object**

For example:
- "Apollo 11 → has name → "Apollo 11""
- "Apollo 11 → is a → Space Mission"
- "Apollo 11 → launched in → 1969"

### The Building Blocks

MD-LD uses two types of things:

1. **IRIs** - Unique identifiers for entities (like web addresses)
   - `http://schema.org/Person` - the concept of "Person"
   - `https://www.wikidata.org/entity/Q43653` - Apollo 11 mission
   - `urn:isbn:0060831014` - A book global identifier
   - `tag:alice@example.com,2026:doc` - A local tag

2. **Literals** - Actual data values (text, numbers, dates)
   - "Apollo 11" (text)
   - 1969 (number)
   - "1969"^^xsd:gYear (typed date)

### The Rules

- **IRIs** can be subjects or objects - they can point to things or be pointed at
- **Literals** are always objects - they can only be pointed at (never subjects)
- Every fact connects exactly two things through a predicate

This creates a **graph** - a network of connected facts that computers can process.

---

## 3. What's Available When You Write `{...}`

When you add a `{...}` annotation, MD-LD knows about three things:

### **S - The Current Subject** (What we're talking about)
- This is the main entity we're describing
- Set by `{=IRI}` or `{=#fragment}` 
- Stays current until you change it or reset with `{=}`

**Example:**
```md
[nasa] <https://nasa.gov/>
# Apollo 11 {=wd:Q43653 .nasa:Mission label}  ← Sets S to Apollo 11
[1969] {nasa:launchYear}       ← S is still Apollo 11
```

### **O - The Object Resource** (What we're linking to)
- Comes from links, images, or `{=IRI}`/`{+IRI}` inside the annotation
- Only available when you explicitly provide it

**Examples:**
```md
[nasa] <https://nasa.gov>

# NASA {=nasa:orgranization .nasa:class:Organization label}

Is operating in **USA** {+nasa:usa ?nasa:countryOfOrigin}
<https://nasa.gov> {?seeAlso}
[NASA website](https://nasa.gov) {?website .Website label}
![NASA Logo](https://nasa.gov/logo.png) {?logo .Image label}

```

### **L - The Literal Value** (The actual text)
- The text content of what you're annotating
- Can have datatypes (`^^xsd:gYear`) or languages (`@en`)

**Example:**
```md
[Successful] {status} ← L = "Successful"
[1969] {launchYear ^^xsd:gYear}      ← L = "1969"^^xsd:gYear
[July 20] {launchDate @en} ← L = "July 20"@en
```

These three pieces let MD-LD create the right facts from your annotations.

---

## 4. What Can Carry Annotations

A `{...}` block can attach to exactly one **value carrier** - the piece of Markdown that provides the literal value.

### Inline Elements (text-level)

| Markdown | What it captures | Example |
|----------|------------------|---------|
| `[text] {...}` | Link text | `[Apollo 11] {label}` |
| `*text* {...}` | Italic text | `*important* {emphasis}` |
| `_text_ {...}` | Italic text | `_important_ {emphasis}` |
| `**text** {...}` | Bold text | `**warning** {alert}` |
| `__text__ {...}` | Bold text | `__warning__ {alert}` |
| `` `text` {...}` | Code text | `` `console.log()` {code}`` |

### Block Elements (structure-level)

| Markdown | What it captures | Example |
|----------|------------------|---------|
| `# Heading {...}` | Heading text | `# Apollo 11 {=ex:mission .Mission name}` |
| `- item {...}` | List item text | `- Neil Armstrong {=ex:person .Person name}` |
| `> quote {...}` | Quote text | `> "One small step" {comment}` |
| ````lang {...}`` | Code block content | ````js {=ex:code .ex:SoftwareSourceCode}` |
| `~~~lang {...}` | Tilde code block content | `~~~js {=ex:code ex:codecontent}` |

**Multiline blockquotes:** consecutive `>` lines form a single quoted block. A `{...}` annotation binds to all unannotated lines accumulated since the previous annotation (or the quote start). Each annotated line closes its own segment, so `> a {x}` / `> b {y}` remain independent.

**Precedence inside block carriers:** when a heading, list item, or blockquote ends with `{...}`, an inline carrier inside the block that touches that annotation claims it first — the block only claims a trailing `{...}` that no inline carrier touches. This matches paragraph semantics, where `{...}` always binds to the nearest preceding inline carrier.

```md
- also known as _Artificial Intelligence_{skos:altLabel}
# → skos:altLabel "Artificial Intelligence"  (bound to the emphasis)

- plain value {skos:altLabel}
# → skos:altLabel "plain value"  (bare trailing annotation — block claims it)

- see [docs](https://d) for details {ex:note}
# → ex:note "see [docs](https://d) for details"  (mid-item carrier doesn't claim it)
```

### Links and Media (with URLs)

| Markdown | What it captures | Literal behavior | Type behavior |
|----------|------------------|------------------|---------------|
| `<URL> {...}` | The URL itself | No literals (ignored) | URL becomes subject |
| `[label](URL) {...}` | Label text + URL | Uses label as literal | URL becomes subject |
| `![alt](URL) {...}` | Alt text + URL | Uses alt as literal | URL becomes subject |

**Examples:**
- `<https://nasa.gov> {?website}` → current subject → website → URL
- `[NASA](https://nasa.gov) {label}` → URL → rdfs:label → "NASA"  
- `[NASA](https://nasa.gov) {.schema:Organization}` → URL → rdf:type → schema:Organization
- `![Photo](photo.jpg) {caption}` → URL → caption → "Photo"

URLs when used as IRIs have `{+IRI}` **soft subject** behavior - properties in the annotation are applied to the URL, but current subject is not changed.

### URL vs IRI Priority

When both a markdown link URL and an explicit IRI (`{=IRI}` or `{+IRI}`) are present in the same annotation, explicit IRIs take priority according to these rules:

**Priority Rules:**
1. **Type declarations**: Explicit subject (`{=IRI}`) > Soft object (`{+IRI}`) > URL > Current subject
2. **Literal predicates** (`p`): Explicit subject (`{=IRI}`) > Current subject, URL only when no explicit subject
3. **Object predicates** (`?p`): Current subject → Explicit object (`{+IRI}`) or URL
4. **Reverse predicates** (`!p`): Explicit object (`{+IRI}`) or URL → Current subject

**Examples:**
```md
# Case 1: Explicit subject overrides URL
[Link](https://example.com) {=ex:subject .Type label}
# Results: ex:subject → rdf:type → Type, ex:subject → rdfs:label → "Link"

# Case 2: Soft object with URL present  
[Link](https://example.com) {+ex:object ?predicate}
# Results: currentSubject → predicate → ex:object (URL ignored)

# Case 3: Mixed predicates
[Link](https://example.com) {=ex:subject label ?object}
# Results: ex:subject → label → "Link", currentSubject → object → ex:subject

# Case 4: No explicit subject (backward compatibility)
[Link](https://example.com) {.Type label}
# Results: URL → rdf:type → Type, URL → rdfs:label → "Link"
```

**Key Principles:**
- Explicit IRIs (`{=IRI}`, `{+IRI}`) override URL-based subjects when present
- URLs become purely navigational when explicit IRIs are present
- Link text remains available as literal value for predicates
- Backward compatibility maintained for existing documents
- Round-trip safety through predictable priority rules

**Key Rules:**
- Type declarations use URL as subject (soft subject behavior) when no explicit IRI is present
- Object predicates use current subject as subject
- Reverse predicates use URL as subject
- Link text is treated as a value carrier for the literal value
- Images work the same way but use alt text for literals

**Example:**
```md
[Berlin](https://en.wikipedia.org/wiki/Berlin) {.Place label ?mentions}
```
Generates:
- `https://en.wikipedia.org/wiki/Berlin` → `rdf:type` → `Place`
- `https://en.wikipedia.org/wiki/Berlin` → `rdfs:label` → `"Berlin"`
- `currentSubject` → `mentions` → `https://en.wikipedia.org/wiki/Berlin`

### What CAN'T Carry Annotations

- Plain paragraphs without inline formatting
- Bare URLs without angle brackets and `{...}` (use `<URL> {...}` instead)
- Text that's not in one of the formats above
- Multiple elements at once (one `{...}` per carrier)

**Key Rule:** The `{...}` block must come **immediately after** the value carrier.

---

## 5. How `{...}` Blocks Attach

A `{...}` block needs to know what it's describing. MD-LD follows simple rules to figure this out.

### The Attachment Rules

1. **Attach to the nearest value carrier** - The `{...}` grabs the closest thing that can carry it
2. **Or stand alone** - If on its own line, it applies to the current subject or the next list.

### Rule 1: Attach to Nearest Inline Carrier

```md
[Apollo 11] {label} was launched in [1969] {nasa:launchYear}.
```

- `{label}` attaches to `[Apollo 11]` → L = "Apollo 11"
- `{nasa:launchYear}` attaches to `[1969]` → L = "1969"

### Rule 2: Attach to block-level Value Carrier

```md
# Apollo 11 Mission {=ex:apollo11 .Mission label}
```

- `{=ex:apollo11 .Mission label}` is attached to the heading block
- Sets the current subject to `ex:apollo11`
- Declares it's a `.Mission`
- Gets its `rdfs:label` as `Apollo 11 Mission`

### Rule 3: Stand Alone for Lists

```md
Crew members: {?crew .Person name}
- Neil Armstrong {=ex:neil}
- Buzz Aldrin {=ex:buzz}
```

- `{?crew .Person name}` stands alone before the list, must have non-empty text before it on the same line.
- Applies to ALL list items that follow

### What Happens When It's Ambiguous?

If MD-LD can't figure out what the `{...}` should attach to, **no data is emitted**. This prevents mistakes.

**Ambiguous example:**
```md
Some text here {name}
```
- "Some text here" isn't a valid value carrier
- Result: No RDF data is created

**Clear example:**
```md
[Some text here] {name}
```
- `[Some text here]` is a valid value carrier
- Result: Creates the expected RDF data

---

## 6. Setting the Subject

The **subject** is what you're talking about. Once set, it stays current until you change it.

### Full IRI Subject

```
{=IRI}
```

Sets the current subject to a complete identifier.

**Example:**
```md
# Apollo 11 {=wd:Q43653}
[1969] {nasa:launchYear}
```

**Result:**
```turtle
wd:Q43653 nasa:launchYear "1969" .
```

### Fragment Subject

```
{=#fragment}
```

Creates a local identifier relative to the current subject base.

**Rules:**
- Requires a current subject to exist
- Replaces any existing fragment
- Creates `currentSubjectBase#fragment`

**Example:**
```md
[schema] {http://schema.org/}

# Document {=tag:alice@example.com,2026:doc}
## Section 1 {=#section1}
[Section content] {schema:text}

## Section 2 {=#section2}
[More content] {schema:text}
```

**Result:**
```turtle
tag:alice@example.com,2026:doc#section1 schema:text "Section content" .
tag:alice@example.com,2026:doc#section2 schema:text "More content" .
```

### Soft Object IRI (Temporary)

```
{+iri}
```

Declares a temporary object for use with `?` and `!` predicates, without changing the current subject. 

### Soft Fragment (Temporary)

```
{+#fragment}
```

Creates a temporary fragment relative to the current subject base.

**Use cases:**
- `[Related Item] {+ex:related ?schema:isRelatedTo}` - Links to a local fragment
- `[Parent] {+ex:parent !schema:hasPart}` - Reverse relationship
- `[Section] {+#section1 name ?hasPart}` - Object property with fragment

The soft IRI only exists within the current annotation block.

---

## 7. Declaring Types

Types tell us **what something is**. Use the dot notation.

```
.Class
```

**What it creates:**
```
S rdf:type rdfs:Class
```

**Example:**
```md
# Apollo 11 {=wd:Q43653 .nasa:SpaceMission}
```

**Result:**
```turtle
wd:Q43653 a nasa:SpaceMission .
```

**Multiple types are allowed:**
```md
# Neil Armstrong {=nasa:neil .prov:Person .nasa:Astronaut}
```

**Result:**
```turtle
nasa:neil a prov:Person, nasa:Astronaut .
```

**Key points:**
- Types are declared with a leading dot `.ClassName`
- Multiple types can be listed in the same `{...}`
- The current subject gets the type(s)

---

## 8. How Predicates Work

Predicates create the actual **facts** by connecting subjects to objects. The syntax determines the direction.

### The Three Predicate Forms

| Syntax | Direction         | What it means      | Example use case       |
|--------|-------------------|--------------------|------------------------|
| `p`    | Subject → Literal | "Has property"     | `[Apollo 11] {name}`   |
| `?p`   | Subject → Object  | "Points to"        | `[NASA] {?operator}`   |
| `!p`   | Object → Subject  | "Is pointed at by" | `[Mission] {!hasPart}` |

### How They Work

**`p` - Subject to Literal**
```md
[Apollo 11] {label}
```
Creates: `S → rdfs:label → "Apollo 11"`

**`?p` - Subject to Object**  
```md
[NASA](https://nasa.gov) {?nasa:operator}
```
Creates: `S → nasa:operator → https://nasa.gov`

**`!p` - Object to Subject**
```md
[Mission] {=ex:mission !member}
```
Creates: `ex:mission → rdfs:member → S`

### When Facts Are Created

A predicate creates a fact only when:
- All required pieces exist (subject, predicate, object)
- The roles make sense (literals can't be subjects)

If anything is missing, **no fact is created** - this prevents errors.

### All Forms Are Required

MD-LD implementations must support all three forms. They're not optional - they're core to how MD-LD works.

### 8.5 Diff Polarity: Remove Tokens

MD-LD supports per-predicate remove polarity using the `-` prefix. This enables diff authoring by allowing tokens to retract quads against the live graph state during parsing.

#### Remove Token Syntax

| Token | Normal Form | Remove Form | Effect |
|-------|-------------|-------------|--------|
| Literal predicate | `p` | `-p` | Remove S→L fact |
| Object predicate | `?p` | `-?p` | Remove S→O fact |
| Reverse predicate | `!p` | `-!p` | Remove O→S fact |
| Type declaration | `.C` | `-.C` | Remove rdf:type fact |

#### Live State Routing

The parser maintains a live quad buffer representing the current graph state. Remove tokens route against this state:

1. **If quad exists in buffer** → Cancel immediately (appears nowhere)
2. **If quad absent from buffer** → Add to remove array (external retract)

#### Examples

**Intra-document cancellation:**
```md
[my] <tag:hr@example.com,2026:>
# Employee {=my:emp456 .my:Employee}
[Software Engineer] {my:jobTitle}
[Software Engineer] {-my:jobTitle}    # Cancel previous
[Senior Software Engineer] {my:jobTitle}
```
Result: `quads` contains only Senior Engineer title, `remove` is empty.

**External retraction:**
```md
# Employee {=my:emp456}
[Software Engineer] {-my:jobTitle}  # External retract
[Senior Software Engineer] {my:jobTitle}
```
Result: `quads` contains Senior Engineer, `remove` contains Software Engineer.

**Mixed polarity:**
```md
# Doc {=my:doc -.my:Draft .my:Published -my:version}
[2.0] {my:version}
```
Same annotation can contain both add and remove tokens.

#### Invalid Remove Syntax

These tokens warn but don't support remove polarity:
- `-=IRI` - Subject declarations have no polarity
- `-+IRI` - Object declarations have no polarity
- `-^^datatype` - Datatype modifiers have no polarity
- `-@lang` - Language tags have no polarity

#### Return Structure

Parse results include a `remove` array:
```javascript
{
  quads: [...],      // Final resolved graph state
  remove: [...],     // External retractions targeting prior state
  origin: {...},     // Origin tracking with polarity
  context: {...}     // Final context
}
```

**Hard invariant:** `quads ∩ remove = ∅` - no quad appears in both arrays.

---

## 9. Working with Literals

Literals are the actual text values - the data itself.

### Where Literals Come From

The literal value `L` comes **only** from the value carrier you're annotating.

**Good:**
```md
[Apollo 11] {label}  ← L = "Apollo 11"
```

**Bad:**
```md
Apollo 11 {label}  ← "Apollo 11" is not in a value carrier
```
Result: No data is created

### Adding Datatypes and Languages

```
^^datatypeIRI    # For typed data
@lang           # For language-specific text
```

**Rules:**
- Use only one per literal (datatype OR language, not both)
- Never inferred - you must specify them explicitly

**Examples:**
```md
[1969] {nasa:launchYear ^^xsd:gYear}
[July] {ex:month @en}
[Juillet] {ex:month @fr}
```

**Results:**
```turtle
S nasa:launchYear "1969"^^xsd:gYear .
S ex:month "July"@en .
S ex:month "Juillet"@fr .
```

### Common Datatypes

- `^^xsd:string` - Plain text (default)
- `^^xsd:integer` - Whole numbers
- `^^xsd:gYear` - Years (like 1969)
- `^^xsd:date` - Full dates
- `^^xsd:boolean` - true/false values

---

## 10. Working with Object Resources

Object resources are the **things** you link to, not the text about them.

### Where Objects Come From

The object `O` is available only from:
- Link URLs: `[text](URL)`
- Image URLs: `![alt](URL)`
- Explicit IRIs: `{=IRI}`/`{+IRI}` inside the annotation

### Examples

```md
## References {=tag:alice@example.com,2026:refs}

[Alice] {=tag:alice@example.com,2026:alice ?ex:author ex:name}
[W3C RDF](https://www.w3.org/RDF) {?dct:references label}
![Example image](https://www.example.com/image.jpg) {?ex:image label}
```

### What This Creates

```turtle
tag:alice@example.com,2026:refs ex:author <tag:alice@example.com,2026:alice> .
<tag:alice@example.com,2026:alice> ex:name "Alice" .

tag:alice@example.com,2026:refs dct:references <https://www.w3.org/RDF> .
<https://www.w3.org/RDF> rdfs:label "W3C RDF" .

tag:alice@example.com,2026:refs ex:image <https://www.example.com/image.jpg> .
<https://www.example.com/image.jpg> rdfs:label "Example image" .
```

### How It Works

1. **Link URLs**: The URL becomes the object
2. **Predicate `?`**: Connects subject to the URL object
3. **Predicate without `?`**: Creates a fact about the URL object itself

### Key Points

- Objects are always IRIs (web identifiers)
- Objects can be subjects of other facts in the same annotation
- Use `?` to point to objects, no prefix for facts about them

---

## 11. Working with Lists

Lists are pure Markdown structure with **no semantic scope**. Each list item requires explicit annotations.

### Explicit List Annotations

Lists do not propagate semantics. Each list item must have its own explicit annotation.

**Example:** Crew members of a mission
```md
Crew {=ex:crew .Container}

- Neil Armstrong {+ex:neil ?crew .Person name}
- Buzz Aldrin {+ex:buzz ?crew .Person name}
- Michael Collins {+ex:michael ?crew .Person name}
```

**Key Rules:**
- No semantic propagation from list scope
- Each item must have explicit annotations
- Use `+IRI` to maintain subject chaining for repeated object properties
- Nested lists have no inheritance
- Lists are pure Markdown formatting

### List Item Requirements

Each list item is a **single-value block carrier** - the entire text after the marker becomes the literal value.

**✅ CORRECT Patterns**

```md
# Clean subject declaration
- **Flour** {=ex:flour}

# Subject with additional local predicates
- **Flour** {=ex:flour .c:Food label}

# Explicit subject chaining for repeated properties
- **Flour** {+ex:flour ?ingredient .c:Food label}
- **Water** {+ex:water ?ingredient .c:Food label}
```

**Critical Rule**: **All list items must have explicit subject (`{=iri}` or `{+iri}`) to participate in semantic relationships.**

### Valid Alternatives for Additional Information

**✅ Use Nested Lists (Pure Structure)**
```md
- **Flour** {=ex:flour}
  Properties:
  - **Organic** {+ex:organic ?hasProperty .rdf:Property label}
  - **Fine ground** {+ex:grind ?hasProperty .rdf:Property label}
```

**✅ Use Separate Sections**
```md
- **Flour** {=ex:flour}

## Flour Properties {=ex:flour .Important}
[*Important*] {ex:priority}
```

### Nested Lists

Each indentation level is pure Markdown structure with no semantic inheritance:

```md
[#vocab] <http://schema.org/>

## Recipe {=tag:alice@example.com,2026:recipe .Recipe name}

Ingredients:

- **Flour** {+tag:alice@example.com,2026:flour ?hasPart .Ingredient name}
- **Water** {+tag:alice@example.com,2026:water ?hasPart .Ingredient name}
```

**What This Creates:**
```turtle
tag:alice@example.com,2026:recipe a schema:Recipe ; 
          schema:name "Recipe" ;
          schema:hasPart tag:alice@example.com,2026:flour, tag:alice@example.com,2026:water .

tag:alice@example.com,2026:flour a schema:Ingredient ; 
         schema:name "Flour" .
                
tag:alice@example.com,2026:water a schema:Ingredient ; 
         schema:name "Water" .
```

### Ordered lists

For legacy scenarios like SHACL `sh:in`, `sh:or`, you can manually construct `.rdf:List` structures using explicit syntax:

```md
[ex] <http://example.org/>

# Manual list construction {=ex:manualList label}
[head] {=ex:l1 ?sh:in .rdf:List}
[a] {+ex:A ?rdf:first}
[list2] {=ex:l2 ?rdf:rest}
[b] {+ex:B ?rdf:first}
[nil] {+rdf:nil ?rdf:rest}
```

---

## 12. Reverse Relationships

Reverse predicates flip the direction of a relationship without changing its meaning.

### How It Works

**Normal predicate (`p`):** Subject → Object

```md
# The Mission {ex:mission}
Includes parts: [Crew] {=ex:crew member}
```

Creates: `Mission → mamber → Crew`

**Reverse predicate (`!p`):** Object → Subject  

```md
# The Crew {=ex:crew}
Is included in [The Mission] {=ex:mission !member}
```

Creates the same triple: `Mission → member → Crew`

### Practical Example

```md
# Flour {=ex:flour}
Used in: {!ex:hasPart}
- Bread {=ex:bread}
```

**Result:**
```turtle
ex:bread ex:hasPart ex:flour .
```

### When to Use Reverse Relationships

Use `!` when you want to:
- Point back to the current subject from an object
- Create bidirectional relationships
- Express "is part of" vs "has part"

**Example:**
```md
[book] <tag:alice@example.com,2026:book:>

# Chapter 1 {=book:chapter1 .book:Chapter label}
Is part of the [Book] {=book:book !book:hasPart ?book:partOf .book:Book book:title}
```

**Creates:**
```turtle
book:chapter1 a book:Chapter ;
             rdfs:label "Chapter 1";
             book:partOf book:Book .
             
book:book a book:Book ;
         book:title "Book" ;
         book:hasPart book:chapter1 .
```

### Key Points

- `!` only flips direction, not meaning
- Useful for creating inverse and mutual relationships
- The object becomes the subject in the resulting fact

---

## 13. Code Blocks

Code blocks can carry annotations when you put `{...}` on the opening fence.

### How It Works

```md
``js {=ex:code .exSoftwareSourceCode ex:text}
console.log("hi")
``
```

The code block content is not parsed as MDLD and is available as the literal value.

### Example

````md
```js {=ex:code .ex:SoftwareSourceCode ex:text}
console.log("hi")
```

We can add a programming language or any additional info after the block as regular property annotations - *JavaScript* {ex:language}.
````

### What It Creates

```turtle
ex:code a ex:SoftwareSourceCode ;
  ex:text "console.log(\"hi\")" ;
  ex:language "JavaScript" .
```

### Key Points

- The `{...}` goes on the opening fence line
- The entire code content becomes the literal
- Useful for documenting code, scripts, and configuration

---

## 14. Semantic Reset (normative)

An empty subject declaration `{=}` establishes a semantic reset boundary.

Upon encountering `{=}`, an MD-LD processor MUST:
- Reset the current subject
- Reset all active predicates
- Reset list scopes and reverse predicates
- Clear any pending annotation context

## 15. Context and Vocabulary

Context tells MD-LD how to expand short names into full identifiers.

### Default Context

MD-LD always provides this context by default:

```json
{
    "@vocab": "http://www.w3.org/2000/01/rdf-schema#",
    "rdf": "http://www.w3.org/1999/02/22-rdf-syntax-ns#",
    "rdfs": "http://www.w3.org/2000/01/rdf-schema#",
    "xsd": "http://www.w3.org/2001/XMLSchema#",
    "sh": "http://www.w3.org/ns/shacl#",
    "prov": "http://www.w3.org/ns/prov#"
}
```

This means:
- `label` expands to `http://www.w3.org/2000/01/rdf-schema#label`
- `rdf:type` expands to `http://www.w3.org/1999/02/22-rdf-syntax-ns#type`


### Adding Prefixes

Declare prefixes for your own identifiers:

```md
[alice] <tag:alice@example.com,2026:>
[wd] <https://www.wikidata.org/entity/>
```

Now you can use:
- `alice:person` → `tag:alice@example.com,2026:person`
- `wd:Q43653` → `https://www.wikidata.org/entity/Q43653`

### Prefix Folding: Hierarchical IRI Authoring

Build namespace hierarchies by referencing previously declared prefixes:

```md
# Domain authority
[my] <tag:mymail@domain.com,2026:>

# Hierarchical prefixes
[j] <my:journal:>
[p] <my:property:>
[c] <my:class:>
[person] <my:people:>

# Multi-level nesting
[org] <https://org.example.com/>
[person] <org:person/>
[emp] <person:employee/>
[dev] <emp:developer/>
```

**Resolution Rules:**
- Prefixes must be declared before they can be referenced (forward-reference only)
- References are resolved immediately during declaration
- Circular references are treated as literal strings
- Later declarations override earlier ones

**Examples:**
- `j:2026-01-27` → `tag:mymail@domain.com,2026:journal:2026-01-27`
- `emp:harry` → `https://org.example.com/person/employee/harry`
- `dev:john` → `https://org.example.com/person/employee/developer/john`

This enables lightweight IRI authoring without external ontology dependencies, perfect for personal knowledge graphs and domain-specific namespaces.

### Setting Vocabulary

Change the default vocabulary (http://www.w3.org/2000/01/rdf-schema#):

```md
[@vocab] <http://schema.org/>
```

Now unprefixed terms use your namespace:
- `name` → `http://schema.org/name`
- `Person` → `http://schema.org/Person`

### Context Rules

- Context applies forward from where you declare it
- Later declarations override earlier ones
- Initial context can't be removed, only overridden
- Works in a single pass - no look-ahead needed


## 16. What MD-LD Doesn't Do

To keep things simple and predictable, MD-LD explicitly avoids these features:

### Forbidden Constructs

- **Implicit labels** - No automatic naming from structure
- **Structural inference** - No guessing from document layout
- **Auto-subjects** - No automatic subject creation
- **Literal lists** - Structure doesn't imply semantics
- **Blank nodes** - Every entity must have a proper identifier
- **key=value syntax** - Use explicit `{...}` format instead
- **Predicate guessing** - No automatic predicate selection
- **Backtracking parses** - Always single-pass, forward-only
- **CURIE in Markdown links** - Keep links and semantics separate
- **Semantic list propagation** - No implicit semantics from list structures

### Why These Are Forbidden

These restrictions make MD-LD:
- **Predictable** - Same input always produces same output
- **Traceable** - Every fact comes from an explicit annotation
- **Fast** - Can process in a single pass
- **Clear** - No magic or hidden behavior

If you need these features, use them in your application logic, not in the MD-LD syntax itself.

---

## 17. Primary Metadata

MD-LD tracks three primary metadata fields during parsing to provide immediate document identity:

| Field | Source | Purpose |
|-------|--------|---------|
| **primarySubject** | First non-fragment `{=subject}` | Document identity |
| **primaryType** | First `.Class` declaration | Document category |
| **primaryLabel** | First `{label}` literal | Human-readable name |

### 17.1 Primary Subject

The **Primary Subject** is the main entity described by an MD-LD document. It provides a deterministic way to identify the central focus of a document.

#### Selection Criteria

The Primary Subject is determined by these rules:

1. **First non-fragment subject declaration** - The first `{=IRI}` declaration in the document becomes the primary subject
2. **Fragment declarations are excluded** - `{=#fragment}` declarations do not become primary subjects
3. **Fixed once detected** - Once set, the primary subject never changes, even on `{=}` reset
4. **No subject means no primary** - If no subject is declared, the primary subject is `null`

### 17.2 Primary Type

The **Primary Type** is the first `rdf:type` declaration associated with the Primary Subject. It provides a way to identify the type of the main entity described by a document.

#### Selection Criteria

The Primary Type is determined by these rules:

1. **First rdf:type declaration** - The first `.Class` declaration becomes the primary type
2. **Fixed once detected** - Once set, the primary type never changes
3. **No type means no primary** - If no type is declared, the primary type is `null`

### 17.3 Primary Label

The **Primary Label** is the first `rdfs:label` literal associated with the Primary Subject. It provides a human-readable name for the main entity described by a document.

#### Selection Criteria

The Primary Label is determined by these rules:

1. **First rdfs:label literal** - The first `{label}` literal becomes the primary label
2. **Fixed once detected** - Once set, the primary label never changes
3. **No label means no primary** - If no label is declared, the primary label is `null`

### 17.4 Examples

**Complete primary metadata:**
```md
[ex] <http://example.org/>

# Understanding MDLD {=ex:doc .ex:Article label}
[Alice] {ex:author}
```
Primary subject: `ex:doc`
Primary type: `ex:Article`
Primary label: `Understanding MDLD`

**Fragment does not become primary:**
```md
[ex] <http://example.org/>

# Document {=ex:doc}
{=#summary}
[Content] {label}
```
Primary subject: `ex:doc`
Primary type: `null`
Primary label: `null`

**Subject reset:**
```md
[ex] <http://example.org/>

# First {=ex:first .ex:Type}
[Value] {label}

# Reset {=}

# Second {=ex:second .ex:OtherType}
[Value] {label}
```
Primary subject: `ex:first`
Primary type: `ex:Type`
Primary label: `First`
Primary comment: `First item description`
(Reset does not clear primary metadata)

### 17.5 API Return Values

**parse() returns:**
```javascript
{
  quads: [...],              // RDF quads (RDF/JS compatible)
  remove: [...],             // Quads to remove (external retractions)
  statements: [...],         // Elevated rdf:Statement quads (golden graph)
  origin: {...},             // Lean origin tracking (quadIndex, blocks, documentStructure)
  context: {...},            // Prefix context including @vocab
  primarySubject: string | null,  // Canonical append identity (string IRI)
  primary: {                 // Semantic surface descriptor
    subject: string | null,
    type: string | null,
    label: string | null,
    comment: string | null
  },
  md: string                 // Clean markdown without annotations
}
```

**merge() returns:**
```javascript
{
  quads: [...],
  remove: [...],
  statements: [...],         // Elevated rdf:Statement quads from all documents
  origin: {...},             // Merge origin with document indices
  context: {...},            // Union of all document contexts
  primarySubjects: string[], // Canonical append identities (ordered by merge)
  primary: [...]             // Semantic surface descriptors from all documents
}
```

### 17.6 Use Cases

Primary metadata enables:
- **Document identity** - Primary subject + type + label + comment provide complete document fingerprint
- **Stream addressing** - Perfect for Nostr tags and distributed systems
- **Merge tracking** - Track which entities are being merged across documents
- **UI navigation** - Provide default focus and display information for document viewers
- **Query optimization** - Use primary metadata as default query context and filters
- **Content classification** - Automatic categorization based on primary type
- **Search indexing** - Use primary label for human-readable search results

### 17.7 Conformance Requirements

An MD-LD processor MUST:
1. Track the first non-fragment subject declaration as primary subject
2. Track the first rdf:type declaration as primary type
3. Track the first rdfs:label literal as primary label
4. Track the first rdfs:comment literal as primary comment
5. Return all four primary fields in parse results (or `null` if none)
6. Return `primarySubjects` array in merge results (ordered by merge)
7. Return `primary` array in merge results (semantic surface descriptors)
8. Keep all primary metadata fixed once detected (never cleared on `{=}` reset)

---

## 18. Elevated Statements

MD-LD automatically detects `rdf:Statement` patterns during parsing to create a "golden graph" of important statements while maintaining full provenance.

### 18.1 Detection Rules

A statement is elevated when a subject is typed as `rdf:Statement` and has all three required properties:

```javascript
{
  subject: someIRI,
  predicate: rdf:type,
  object: rdf:Statement
}
{
  subject: someIRI,
  predicate: rdf:subject,
  object: statementSubject
}
{
  subject: someIRI,
  predicate: rdf:predicate,
  object: statementPredicate
}
{
  subject: someIRI,
  predicate: rdf:object,
  object: statementObject
}
```

### 18.2 Elevated Quad Creation

When a complete `rdf:Statement` pattern is detected, MD-LD creates an elevated quad:

```javascript
{
  subject: statementSubject,
  predicate: statementPredicate,
  object: statementObject
}
```

This elevated quad represents the actual statement being reified, without the reification wrapper.

### 18.3 API Access

Elevated statements are returned in the `statements` array:

```javascript
const result = parse({ text: mdld });
// result.statements contains all elevated rdf:Statement quads
```

### 18.4 Benefits

- **Golden graph**: Access important statements without reification noise
- **Full provenance**: Original `rdf:Statement` quads remain in `result.quads`
- **Single-pass detection**: No post-processing required
- **Memory efficient**: Minimal overhead for detection

### 18.5 Use Cases

- **Dashboard displays**: Show important relationships directly
- **Query optimization**: Query elevated statements for key facts
- **Validation**: Verify critical statements are present
- **Knowledge extraction**: Extract meaningful patterns from large graphs

---

## 19. Conformance

An MD-LD processor is conformant if it follows these rules:

### Required Behaviors

1. **Follow predicate routing rules** - All facts must follow §8 patterns
2. **Explicit source only** - All facts must come from `{...}` blocks
3. **Single-pass parsing** - Must be implementable as streaming algorithm
4. **Deterministic output** - Same input always produces same output
5. **Traceable origins** - Every fact must be traceable to its source

### What This Means

- **No guessing** - Processors can't infer or assume anything
- **No blank nodes** - Every entity must have an IRI
- **No backtracking** - Must process forward-only
- **Round-trip preservation** - MD → RDF → MD should preserve all facts

If you implement these rules, you have a conformant MD-LD processor.

---
