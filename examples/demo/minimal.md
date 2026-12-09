[my] <tag:alice@example.com,2026:minimal/>

# Simple Note {=my:note .my:Note label}

> This demonstrates basic MD-LD annotation patterns. {comment}

## Basic Properties

Bracket carrier: [Hello World] {my:title} 
Inline emphasis: *draft* {my:status}
Strong emphasis: **medium** {my:priority}

## Typed Values

Date in backticks: `2026-05-06` {my:created ^^xsd:date}
Integer number in backticks: `42` {my:count ^^xsd:integer}
Decimal number in underscores: __4.5__ {my:rating ^^xsd:decimal}
Boolean value: **true** {my:active ^^xsd:boolean}

## Language Tags

**Hello** {my:description @en} means **Bonjour** {my:description @fr} in French. Emoji `✨` {my:emoji @und-Zsye} means [stars] {my:emoji @en}.

## Classes

A [Note] {=my:Note .Class label} is a class of [entities] {+prov:Entity ?subClassOf}. A [Project] {=my:Project .Class label} is a class that has 2 instances: [Example Project] {=my:example-project .my:Project label} and [Example Project 2] {=my:example-project-2 .my:Project label}.

## Properties

We can define a *Related To Project* {=my:relatedToProject .rdf:Property label} property that connects [notes] {+my:Note ?domain} to [projects] {+my:Project ?range}. We can also go in the opposite direction with *Related To Note* {=my:relatedToNote .rdf:Property label} relation that connects [projects] {+my:Project ?domain} to [notes] {+my:Note ?range}.

## Links

Direct link connects [this note] {=my:note} to [Example Project] {+my:example-project ?my:relatedToProject} and reverse link connects from [Example Project 2] {+my:example-project-2 !my:relatedToNote}.

