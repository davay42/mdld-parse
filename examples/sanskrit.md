# saMskftam — one Sanskrit word, graphed

This document models a single Sanskrit word — **संस्कृतम्** (*saṃskṛtam*, "Sanskrit") — as a knowledge graph, using **SLP1** (Sanskrit Library Phonetic) transliteration. SLP1 maps every Sanskrit phoneme to exactly one ASCII character: `a A i I u U e E o O f F x X` are the vowels, `k K g G N c C j J Y w W q Q R t T d D n p P b B m y r l v S z s h L` the consonants, `M` anusvāra, `H` visarga, `Z`/`V` the jihvāmūlīya/upadhmānīya fricatives. A consonant followed by another consonant is understood as dead (virāma is not written); a consonant followed by a vowel carries that vowel.

The point of SLP1 here is that **every letter is a stable, IRI-able identity**. `sa:k` is क, `sa:s` is स, `sa:M` is ं — declared once below as `sa:Letter` nodes carrying their SLP1 glyph in `sa:slp1`, then referenced by any word. A word is not a string to be pattern-matched; it is an **`rdf:List` of cons cells**, each `rdf:first` pointing at a letter IRI and `rdf:rest` at the next cell, closed by `rdf:nil`. That makes every varṇa addressable, typable, and validatable — the Pāṇini insight (grammar over segments, not over the string surface) expressed in SHACL — and extraction emits the whole word as an array of letter records.

Two shapes do the work, deliberately **without recursion**: `sa:CellShape` checks each cons cell locally (first is a `sa:Letter`, rest is a cell *or* nil), and `sa:WordShape` uses a sequence path `[sa:letters, rdf:rest*]` with a qualified value shape to require **exactly one `sa:Nil` reachable** — so cyclic or unterminated lists fail loudly, and words of any length validate in constant stack depth.

Excluded from the alphabet below: `'` (avagraha), `~` (nasalization), `/ \ ^` (Vedic accents), and the length marks `1`/`3`, which bind to vowels rather than standing alone.

[sa] <tag:sanskrit,2026:sa/>

# The Letter Shape {=sa:LetterShape .sh:NodeShape label}
`Letter table entry invalid — {$focusNode}` {sh:message}
Every [letter] {+sa:Letter ?sh:targetClass} has a [glyph] {+#slpGlyph ?sh:property}.

`Glyph property` {=#slpGlyph .sh:PropertyShape sh:message} expects exactly [1] {sh:minCount sh:maxCount ^^xsd:integer} [char] {+sa:slp1 ?sh:path} as [text] {+xsd:string ?sh:datatype} matching `^.$` {sh:pattern} — one SLP1 character, no more.

# The Cell Shape {=sa:CellShape .sh:NodeShape label}
`List cell invalid — {$focusNode}` {sh:message}
Every [cell] {+sa:Cell ?sh:targetClass} has a [letter slot] {+#cellFirst ?sh:property} and a [rest slot] {+#cellRest ?sh:property}.

`Letter slot` {=#cellFirst .sh:PropertyShape sh:message} expects exactly [1] {sh:minCount sh:maxCount ^^xsd:integer} [letter] {+rdf:first ?sh:path} typed as a [letter] {+sa:Letter ?sh:class}.

`Rest slot` {=#cellRest .sh:PropertyShape sh:message} expects exactly [1] {sh:minCount sh:maxCount ^^xsd:integer} [rest] {+rdf:rest ?sh:path}.

# The Rest Gate {=sa:RestOK .sh:NodeShape label}
A list rest is either another cell or nil — the options list decides.

`Options list` {=sa:rok-l1 ?sh:or .rdf:List}: [cell member] {+sa:IsCell ?rdf:first}, then [followed] {=sa:rok-l2 ?rdf:rest} by [nil member] {+sa:IsNil ?rdf:first} and [nil] {+rdf:nil ?rdf:rest}. {=}

# The Cell Member {=sa:IsCell .sh:NodeShape label}
Conforms only to a [cell] {+sa:Cell ?sh:class}.

# The Nil Member {=sa:IsNil .sh:NodeShape label}
Conforms only to [nil] {+sa:Nil ?sh:class}.

# The Word Shape {=sa:WordShape .sh:NodeShape label}
`Word malformed — {$focusNode}` {sh:message}
Fix the word's letter list: it must be a well-formed `rdf:List` of `sa:Cell` cons cells, each `rdf:first` a declared `sa:Letter`, closed by exactly one `rdf:nil`.
Every [word] {+sa:Word ?sh:targetClass} has a [letter list] {+#wordLetters ?sh:property} and a [terminator check] {+#wordTerm ?sh:property} over the same list.

`Letter list` {=#wordLetters .sh:PropertyShape sh:message} expects exactly [1] {sh:minCount sh:maxCount ^^xsd:integer} [letters] {+sa:letters ?sh:path}.

`Terminator slot` {=#wordTerm .sh:PropertyShape sh:message} found {$value} terminator(s) — expected exactly 1: follow `rdf:rest` from `sa:letters`; a cycle or a missing `rdf:rest rdf:nil` means the list never ends. Expects exactly [1] {sh:qualifiedMinCount sh:qualifiedMaxCount ^^xsd:integer} [terminator] {+sa:seqLetters ?sh:path} matching [nil] {+sa:IsNil ?sh:qualifiedValueShape}.

`Terminator sequence` {=sa:seqLetters .rdf:List}: [letters step] {+sa:letters ?rdf:first}, then [followed] {=sa:seqRest ?rdf:rest} by [rest-star step] {+sa:restStar ?rdf:first} and [nil] {+rdf:nil ?rdf:rest}. {=}

[Rest-star step] {=sa:restStar}
walks [rest] {+rdf:rest ?sh:zeroOrMorePath} any number of times — every cell plus the nil at the end.

# The Alphabet — vowels {=sa:alphabetVowels .sa:AlphabetSection label}

[a] {=sa:a .sa:Letter .sa:Vowel sa:slp1 label}
[A] {=sa:A .sa:Letter .sa:Vowel sa:slp1 label}
[i] {=sa:i .sa:Letter .sa:Vowel sa:slp1 label}
[I] {=sa:I .sa:Letter .sa:Vowel sa:slp1 label}
[u] {=sa:u .sa:Letter .sa:Vowel sa:slp1 label}
[U] {=sa:U .sa:Letter .sa:Vowel sa:slp1 label}
[e] {=sa:e .sa:Letter .sa:Vowel sa:slp1 label}
[E] {=sa:E .sa:Letter .sa:Vowel sa:slp1 label}
[o] {=sa:o .sa:Letter .sa:Vowel sa:slp1 label}
[O] {=sa:O .sa:Letter .sa:Vowel sa:slp1 label}
[f] {=sa:f .sa:Letter .sa:Vowel sa:slp1 label}
[F] {=sa:F .sa:Letter .sa:Vowel sa:slp1 label}
[x] {=sa:x .sa:Letter .sa:Vowel sa:slp1 label}
[X] {=sa:X .sa:Letter .sa:Vowel sa:slp1 label}

# Velars {=sa:alphabetVelar .sa:AlphabetSection label}

[k] {=sa:k .sa:Letter .sa:Consonant sa:slp1 label}
[K] {=sa:K .sa:Letter .sa:Consonant sa:slp1 label}
[g] {=sa:g .sa:Letter .sa:Consonant sa:slp1 label}
[G] {=sa:G .sa:Letter .sa:Consonant sa:slp1 label}
[N] {=sa:N .sa:Letter .sa:Consonant sa:slp1 label}

# Palatals {=sa:alphabetPalatal .sa:AlphabetSection label}

[c] {=sa:c .sa:Letter .sa:Consonant sa:slp1 label}
[C] {=sa:C .sa:Letter .sa:Consonant sa:slp1 label}
[j] {=sa:j .sa:Letter .sa:Consonant sa:slp1 label}
[J] {=sa:J .sa:Letter .sa:Consonant sa:slp1 label}
[Y] {=sa:Y .sa:Letter .sa:Consonant sa:slp1 label}

# Retroflexes {=sa:alphabetRetroflex .sa:AlphabetSection label}

[w] {=sa:w .sa:Letter .sa:Consonant sa:slp1 label}
[W] {=sa:W .sa:Letter .sa:Consonant sa:slp1 label}
[q] {=sa:q .sa:Letter .sa:Consonant sa:slp1 label}
[Q] {=sa:Q .sa:Letter .sa:Consonant sa:slp1 label}
[R] {=sa:R .sa:Letter .sa:Consonant sa:slp1 label}

# Dentals {=sa:alphabetDental .sa:AlphabetSection label}

[t] {=sa:t .sa:Letter .sa:Consonant sa:slp1 label}
[T] {=sa:T .sa:Letter .sa:Consonant sa:slp1 label}
[d] {=sa:d .sa:Letter .sa:Consonant sa:slp1 label}
[D] {=sa:D .sa:Letter .sa:Consonant sa:slp1 label}
[n] {=sa:n .sa:Letter .sa:Consonant sa:slp1 label}

# Labials {=sa:alphabetLabial .sa:AlphabetSection label}

[p] {=sa:p .sa:Letter .sa:Consonant sa:slp1 label}
[P] {=sa:P .sa:Letter .sa:Consonant sa:slp1 label}
[b] {=sa:b .sa:Letter .sa:Consonant sa:slp1 label}
[B] {=sa:B .sa:Letter .sa:Consonant sa:slp1 label}
[m] {=sa:m .sa:Letter .sa:Consonant sa:slp1 label}

# Semivowels {=sa:alphabetSemivowel .sa:AlphabetSection label}

[y] {=sa:y .sa:Letter .sa:Consonant sa:slp1 label}
[r] {=sa:r .sa:Letter .sa:Consonant sa:slp1 label}
[l] {=sa:l .sa:Letter .sa:Consonant sa:slp1 label}
[v] {=sa:v .sa:Letter .sa:Consonant sa:slp1 label}

# Sibilants and aspirate {=sa:alphabetSibilant .sa:AlphabetSection label}

[S] {=sa:S .sa:Letter .sa:Consonant sa:slp1 label}
[z] {=sa:z .sa:Letter .sa:Consonant sa:slp1 label}
[s] {=sa:s .sa:Letter .sa:Consonant sa:slp1 label}
[h] {=sa:h .sa:Letter .sa:Consonant sa:slp1 label}
[L] {=sa:L .sa:Letter .sa:Consonant sa:slp1 label}

# Signs {=sa:alphabetSigns .sa:AlphabetSection label}

[M] {=sa:M .sa:Letter .sa:Sign sa:slp1 label}
[H] {=sa:H .sa:Letter .sa:Sign sa:slp1 label}
[Z] {=sa:Z .sa:Letter .sa:Consonant sa:slp1 label}
[V] {=sa:V .sa:Letter .sa:Consonant sa:slp1 label}

# The Word — संस्कृतम् {=sa:w1 .sa:Word label}
[letter list] {+sa:c0 ?sa:letters}

# List terminator {=rdf:nil .sa:Nil label}

# Cell 0 — स {=sa:c0 .sa:Cell .rdf:List}
[s] {+sa:s ?rdf:first}
[rest] {=sa:c1 ?rdf:rest}

# Cell 1 — a {=sa:c1 .sa:Cell}
[a] {+sa:a ?rdf:first}
[rest] {=sa:c2 ?rdf:rest}

# Cell 2 — ं {=sa:c2 .sa:Cell}
[M] {+sa:M ?rdf:first}
[rest] {=sa:c3 ?rdf:rest}

# Cell 3 — स् {=sa:c3 .sa:Cell}
[s] {+sa:s ?rdf:first}
[rest] {=sa:c4 ?rdf:rest}

# Cell 4 — क {=sa:c4 .sa:Cell}
[k] {+sa:k ?rdf:first}
[rest] {=sa:c5 ?rdf:rest}

# Cell 5 — ृ {=sa:c5 .sa:Cell}
[f] {+sa:f ?rdf:first}
[rest] {=sa:c6 ?rdf:rest}

# Cell 6 — त {=sa:c6 .sa:Cell}
[t] {+sa:t ?rdf:first}
[rest] {=sa:c7 ?rdf:rest}

# Cell 7 — a {=sa:c7 .sa:Cell}
[a] {+sa:a ?rdf:first}
[rest] {=sa:c8 ?rdf:rest}

# Cell 8 — म् {=sa:c8 .sa:Cell}
[m] {+sa:m ?rdf:first}
[nil] {+rdf:nil ?rdf:rest}
