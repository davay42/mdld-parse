[ex] <http://example.org/>

## Product Shape {=ex:ProductShape .sh:NodeShape label}
[ex:ProductShape#condRule] {+ex:ProductShape#condRule ?sh:property}
[ex:ProductShape#nameRule] {+ex:ProductShape#nameRule ?sh:property}
[ex:ProductShape#priceRule] {+ex:ProductShape#priceRule ?sh:property}
[ex:Product] {+ex:Product ?sh:targetClass}

## ProductShape#condRule {=ex:ProductShape#condRule .sh:PropertyShape}
[Product condition] {sh:message}
[condition] {sh:name}
[ex:condList] {+ex:condList ?sh:in}
[ex:condition] {+ex:condition ?sh:path}

## ProductShape#nameRule {=ex:ProductShape#nameRule .sh:PropertyShape}
[Product name] {sh:message}
`1` {sh:minCount ^^xsd:integer}
`3` {sh:minLength ^^xsd:integer}
[name] {sh:name}
[ex:name] {+ex:name ?sh:path}

## ProductShape#priceRule {=ex:ProductShape#priceRule .sh:PropertyShape}
[Product price] {sh:message}
`0` {sh:minInclusive ^^xsd:integer}
[price] {sh:name}
[xsd:integer] {+xsd:integer ?sh:datatype}
[ex:price] {+ex:price ?sh:path}

## Workshop Inventory {=ex:catalog label}

## condList {=ex:condList .rdf:List}
[new] {rdf:first}
[ex:condList2] {+ex:condList2 ?rdf:rest}

## condList2 {=ex:condList2}
[used] {rdf:first}
[ex:condList3] {+ex:condList3 ?rdf:rest}

## condList3 {=ex:condList3}
[refurbished] {rdf:first}
[rdf:nil] {+rdf:nil ?rdf:rest}

## Loading Dock Memo {=ex:n1 .ex:Note label}
[Dock door sticks in humid weather] {ex:text}

## Brass Desk Lamp {=ex:p1 .ex:Product label}
[new] {ex:condition}
[Brass Desk Lamp] {ex:name}
`45` {ex:price ^^xsd:integer}

## Vintage Radio {=ex:p2 .ex:Product label}
[used] {ex:condition}
`120` {ex:price ^^xsd:integer}

## Hi-Fi Speaker {=ex:p3 .ex:Product label}
[mint] {ex:condition}
[Hi] {ex:name}
`-5` {ex:price ^^xsd:integer}

## Oak Bookend Pair {=ex:p4 .ex:Product label}
[Oak Bookend Pair] {ex:name}
`32` {ex:price ^^xsd:integer}

