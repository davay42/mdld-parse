[cc] <https://chromatone.center/>
[ch] <cc:chroma/>

# Scales {=ch:Sets .sh:NodeShape label}

We collect [scales] {+ch:Set ?sh:targetClass} with a [decimal] {+#num ?sh:property sh:name}, [title] {+#label ?sh:property sh:name}, [chroma] {+#chroma ?sh:property sh:name}, 

**Number** {=#num .sh:PropertyShape label} comes from [num] {+ch:decimal ?sh:path} - only [1] {sh:minCount sh:maxCount ^^xsd:integer} [integer] {+xsd:integer ?sh:datatype} value. **Label** {=#label .sh:PropertyShape label} comes from [label] {+label ?sh:path} - only [1] {sh:minCount sh:maxCount ^^xsd:integer} value. **Chroma** {=#chroma .sh:PropertyShape label} is the single [1] {sh:minCount sh:maxCount ^^xsd:integer} [chroma] {+ch:value ?sh:path}.

## Set Class Cardinality {=ch:SetClassCardinalityShape .sh:NodeShape label}
Targets [Set] {+ch:Set ?sh:targetNode} for [inverse type count] {=#inverseTypeProp .sh:PropertyShape ?sh:property label}
Has [type] {sh:name} path [inverse of rdf:type] {+rdf:type ?sh:inversePath} with exactly [2048] {sh:minCount sh:maxCount ^^xsd:integer} `Error` {sh:message}

We have [2048] pitch class collections in our list.

`100000000000` {=ch:100000000000 .ch:Set ch:value}=`2048` {ch:decimal ^^xsd:integer} -  **Unison** {label}. Also known as *Monotonic* {ch:label#western_modern} *0ian* {ch:label#dozenal} 

`110000000000` {=ch:110000000000 .ch:Set ch:value}=`3072` {ch:decimal ^^xsd:integer} -  **Minor Second Ditone** {label}. Also known as *Semitone* {ch:label#western} *Hemitone Prime* {ch:label#western_modern} *Duotonic Chromatic* {ch:label#western_modern} *1ian* {ch:label#dozenal} 
