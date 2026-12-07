[pack] <https://mdld.js.org/ns/pack/>
[xsd] <http://www.w3.org/2001/XMLSchema#>

# XSD Vocabulary Shapes

Validation pack for XML Schema datatypes — `sh:datatype` checks the datatype *IRI* of every literal. Lexical *form* is not verifiable declaratively; this pack enforces the declared types themselves.

======

# XSD Datatype Shape {=pack:DatatypeShape .sh:NodeShape label}

Every [datatype] {+rdfs:Datatype ?sh:targetClass} has a **label** {+#dtLabel ?sh:property sh:name}.

`Datatype label is required — {$focusNode} missing {$path}` {=#dtLabel .sh:PropertyShape sh:message} expects exactly [1] {sh:minCount sh:maxCount ^^xsd:integer} [label] {+rdfs:label ?sh:path}.

# Measurement Shape {=pack:MeasurementShape .sh:NodeShape label}

A [measurement] {+pack:Measurement ?sh:targetClass} — the demo domain for datatype discipline. Its **value** {+#mValue ?sh:property sh:name} must be `xsd:decimal`; its **flag** {+#mFlag ?sh:property sh:name} must be `xsd:boolean`; its **taken at** {+#mAt ?sh:property sh:name} must be `xsd:dateTime`.

`Measurement value must be decimal — {$focusNode} got {$value}` {=#mValue .sh:PropertyShape sh:message}
Our [value] {+pack:value ?sh:path} must carry datatype [decimal] {+xsd:decimal ?sh:datatype}.

`Measurement flag must be boolean — {$focusNode} got {$value}` {=#mFlag .sh:PropertyShape sh:message}
Our [flag] {+pack:flag ?sh:path} must carry datatype [boolean] {+xsd:boolean ?sh:datatype}.

`Measurement timestamp must be dateTime — {$focusNode} got {$value}` {=#mAt .sh:PropertyShape sh:message}
Our [taken at] {+pack:takenAt ?sh:path} must carry datatype [dateTime] {+xsd:dateTime ?sh:datatype}.

======

## Examples

Each `pack:Demo` node carries its own contract in the graph: the source lives in the annotated fence, expectations are quads — `pack:expectedViolations` for validation and `pack:extractedPOJO` for extraction. `selftest.mjs` verifies all three.

## Clean instrument readings {=pack:xsdExample .pack:Demo label}

[0] {pack:expectedViolations ^^xsd:integer}
`{"DatatypeShape": {}, "MeasurementShape": {"pack:m1": {"value": 12.5, "flag": true, "taken at": "2026-01-15T03:30:00.000Z"}, "pack:m2": {"value": 36.6, "flag": false, "taken at": "2026-01-15T03:31:00.000Z"}}}` {pack:extractedPOJO}

~~~~~~md {pack:demo}
[pack] <https://mdld.js.org/ns/pack/>

# Scale Reading {=pack:m1 .pack:Measurement label}
Weighed [12.5] {pack:value ^^xsd:decimal}, flagged [true] {pack:flag ^^xsd:boolean}, taken [2026-01-15T10:30:00+07:00] {pack:takenAt ^^xsd:dateTime}.

# Thermometer Reading {=pack:m2 .pack:Measurement label}
Weighed [36.6] {pack:value ^^xsd:decimal}, flagged [false] {pack:flag ^^xsd:boolean}, taken [2026-01-15T10:31:00+07:00] {pack:takenAt ^^xsd:dateTime}.
~~~~~~

## Spreadsheet-corrupted readings {=pack:xsdViolation .pack:Demo label}

[3] {pack:expectedViolations ^^xsd:integer}
`{"DatatypeShape":{},"MeasurementShape":{}}` {pack:extractedPOJO}

~~~~~~md {pack:demo}
[pack] <https://mdld.js.org/ns/pack/>

# Corrupted Reading {=pack:m3 .pack:Measurement label}
Imported [12,5] {pack:value ^^xsd:string}; [yes] {pack:flag ^^xsd:string}; [Jan 15] {pack:takenAt ^^xsd:string} — every field carries the wrong datatype.
~~~~~~
