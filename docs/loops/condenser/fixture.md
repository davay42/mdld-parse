[ex] <http://example.org/>
[sh] <http://www.w3.org/ns/shacl#>
[xsd] <http://www.w3.org/2001/XMLSchema#>
[rdf] <http://www.w3.org/1999/02/22-rdf-syntax-ns#>

# Workshop Inventory {=ex:catalog label}

A small catalog of items photographed for the winter sale. Every product
below is judged against the same contract — the shape is the agreement,
the photographs are the evidence.

---

## Product Shape {=ex:ProductShape .sh:NodeShape label}

Every [product] {+ex:Product ?sh:targetClass} carries a **name** {+#nameRule ?sh:property sh:name}, a **price** {+#priceRule ?sh:property sh:name}, and may carry a **condition** {+#condRule ?sh:property sh:name} — grading is optional, but if it appears it had better be honest.

## Product name {=#nameRule .sh:PropertyShape sh:message}
Our [name] {+ex:name ?sh:path} needs at least [1] {sh:minCount ^^xsd:integer} value of at least [3] {sh:minLength ^^xsd:integer} characters — "Lamp" is a product, "x" is a typo.

## Product price {=#priceRule .sh:PropertyShape sh:message}
Our [price] {+ex:price ?sh:path} must be a non-negative [integer] {+xsd:integer ?sh:datatype} — at least [0] {sh:minInclusive ^^xsd:integer}. A negative price is not a discount, it is a mistake.

## Product condition {=#condRule .sh:PropertyShape sh:message}
Our [condition] {+ex:condition ?sh:path}, when present, must be one of **Conditions** {=ex:condList ?sh:in .rdf:List}: [new] {rdf:first}, then [next] {=ex:condList2 ?rdf:rest} by [used] {rdf:first}, then [next] {=ex:condList3 ?rdf:rest} by [refurbished] {rdf:first}, ending at [nil] {+rdf:nil ?rdf:rest}. "Mint" is a rumor, not a condition.

---

## Brass Desk Lamp {=ex:p1 .ex:Product label}
A warm-reading brass lamp, new in box, photographed on the windowsill.
Name: [Brass Desk Lamp] {ex:name}
Price: [45] {ex:price ^^xsd:integer}
Condition: [new] {ex:condition}

## Vintage Radio {=ex:p2 .ex:Product label}
A mid-century radio with the original dial glass.
Price: [120] {ex:price ^^xsd:integer}
Condition: [used] {ex:condition}

## Hi-Fi Speaker {=ex:p3 .ex:Product label}
A compact speaker, suspiciously cheap for the photos.
Name: [Hi] {ex:name}
Price: [-5] {ex:price ^^xsd:integer}
Condition: [mint] {ex:condition}

## Oak Bookend Pair {=ex:p4 .ex:Product label}
Solid oak bookends, sold as a pair, no condition grading.
Name: [Oak Bookend Pair] {ex:name}
Price: [32] {ex:price ^^xsd:integer}

## Loading Dock Memo {=ex:n1 .ex:Note label}
A memo about the dock schedule, pinned beside the lamp photos.
Text: [Dock door sticks in humid weather] {ex:text}
