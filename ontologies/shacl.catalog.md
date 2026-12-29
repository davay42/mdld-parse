[mdld] <https://mdld.js.org/>
[cat] <mdld:shacl/>
[class] <cat:class/>

# MDLD SHACL Catalog {=mdld:shacl .Container label}

> A comprehensive guide to SHACL validation in MDLD (Markdown Linked Data) - self-validating documentation for semantic authors. {?comment}

This catalog [includes] {+cat:includes .rdf:Property label} all constraints and targeting mechanisms available in SHACL.

## Contents

[Getting Started](#teach-getting-started)
[Choosing Constraints](#teach-choosing-constraints)
[Practical Workflow](#teach-practical-workflow)
[Advanced Techniques](#teach-advanced)
[Targeting](#targeting-index)
[Constraints](#constraints-index)

<a id="teach-getting-started"></a>

# Getting Started with MDLD SHACL {=cat:start .cat:Reference ?cat:includes label}

> Learn the fundamentals of SHACL validation in MDLD (Markdown Linked Data) {comment}

## What is SHACL?

SHACL (Shapes Constraint Language) is a W3C standard for validating RDF graphs. In MDLD, SHACL constraints are written directly in Markdown, making validation rules human-readable and machine-processable.

## Core Concepts

**Shapes** define validation rules for your data. Think of a shape as a template that your data must conform to.

**Targets** determine which nodes in your data get validated. You can target by class, specific node, or relationship.

**Constraints** define the actual validation rules (e.g., required properties, value ranges, string patterns).

## Your First Shape

Let's create a simple shape for validating user accounts:

### Initial demo {=cat:demo/start .cat:Demo ?cat:hasDemo}
Expects `1` {cat:expectedViolations ^^xsd:integer} violation(s): `Add an email address` {cat:expectedViolationMessage} violation.
~~~~~~md {cat:demo}
[ex] <tag:my@example.org,2026:users/>

## Garden Plot Signup {=ex:Users .sh:NodeShape label}
We run the signup sheet for a community garden. Every [User] {+ex:User ?sh:targetClass} who takes a plot must give a [name] {+ex:UsernameRule ?sh:property sh:name} and an [email] {+ex:EmailRule ?sh:property sh:name} — we write to them about watering schedules.

**Add a username** {=ex:UsernameRule .sh:PropertyShape sh:message}
Our [username] {+ex:username ?sh:path} must have exactly [1] {sh:minCount sh:maxCount ^^xsd:integer} value.

**Add an email address** {=ex:EmailRule .sh:PropertyShape sh:message}
Our [email] {+ex:email ?sh:path} must have at least [1] {sh:minCount ^^xsd:integer} value.

One signup gave a [name] — [Alice] {=ex:Alice .ex:User ex:username} — but never an email address, so the watering notices have nowhere to go.
~~~~~~

~~~~~~json {cat:extractedPOJO}
{
    "ex:Users": {
        "ex:Alice": {
            "name": "Alice"
        }
    }
}
~~~~~~

## Key MDLD Syntax Patterns

| Pattern | Meaning | Example |
|---------|---------|---------|
| `{=}` | Subject declaration (persists) | `{=ex:shape .sh:NodeShape}` |
| `{+}` | Object introduction (temporary) | `{+ex:target ?sh:targetClass}` |
| `?` | Object predicate (Subject → Object) | `?sh:targetClass`, `?sh:path` |
| `.` | Class type declaration | `.sh:NodeShape` |
| `^^` | Literal datatype | `^^xsd:integer` |

## Basic Workflow

1. **Define your shape** - Create a NodeShape with a descriptive name
2. **Set your target** - Choose how to select data (targetClass, targetNode, etc.)
3. **Add property rules** - Define PropertyShapes for each property to validate
4. **Add constraints** - Apply constraint rules (minCount, datatype, pattern, etc.)
5. **Test with data** - Create test data with valid and invalid examples

## How demos verify themselves

Every `cat:Demo` below is a self-checking contract, not just an example.
Three declarations pin down the expected outcome:

- `Expects \`N\` {cat:expectedViolations ^^xsd:integer}` — *how many*
  violations the demo must produce (arity).
- `` `message` {cat:expectedViolationMessage} `` — *which* violations, as
  literals that must each match an actual violation's rendered `sh:message`
  (identity — if a shape's message template drifts, the demo fails).
- `~~~~~~json {cat:extractedPOJO}` — *what survives*: the canonical
  `extract` output for the demo's shapes (projection — regenerate with
  `node tests/gen-shacl-extracted.mjs`).

`node tests/shacl-selftest.mjs` re-parses each demo's fenced world, runs the real
validator, and checks all three. The message is the contract; the POJO is
the proof the remaining data is meaningful.

<a id="targeting-index"></a>

## Targeting Mechanism {+class:Targeting .Class label}

These are targeting predicates that determine which nodes get validated (not constraints themselves): 

- [Target Class](#targeting-targetclass) {+sh:targetClass ?cat:includes .class:TargetingPredicate}
- [Target Node](#targeting-targetnode) {+sh:targetNode ?cat:includes .class:TargetingPredicate}
- [Target Subjects](#targeting-targetsubjectsof) {+sh:targetSubjectsOf ?cat:includes .class:TargetingPredicate}
- [Target Objects](#targeting-targetobjectsof) {+sh:targetObjectsOf ?cat:includes .class:TargetingPredicate}
- [Implicit Class Target](#targeting-implicit-class) — a `sh:NodeShape` that is also an `rdfs:Class` targets its own instances

<a id="targeting-targetclass"></a>

# Target Class {=sh:targetClass .class:TargetingMechanism label}

> Targets all nodes that are instances of a specific RDF class (rdf:type) for shape validation. Essential for class-based validation scenarios across entire domains. {comment}

---

The targetClass constraint targets all nodes that are instances of a specific RDF class. This example validates all Product instances for business requirements.

### Target Class Demo {=cat:demo/targetClass .cat:Demo ?cat:hasDemo}
Expects `2` {cat:expectedViolations ^^xsd:integer} violation(s): `Add a name` {cat:expectedViolationMessage}, `Set the price above zero` {cat:expectedViolationMessage} violations (InvalidProduct fails twice: missing name AND negative price; Service not validated since it's not a Product)
~~~~~~md {cat:demo}
[ex] <tag:example.com,2026:targeting/>

## Product Validation Shape {=ex:ProductValidationShape .sh:NodeShape  label}

Targets all [Product] {+ex:Product ?sh:targetClass} instances to validate core product requirements: [name] {+#productName ?sh:property sh:name} and [price] {+#productPrice ?sh:property sh:name}.

**Add a name — products have exactly one** {=#productName .sh:PropertyShape sh:message} requires the [name] {+ex:name ?sh:path} property to have exactly [1] {sh:minCount sh:maxCount ^^xsd:integer} value.

**Set the price above zero** {=#productPrice .sh:PropertyShape sh:message} requires the [price] {+ex:price ?sh:path} property to be at least [0.01] {sh:minInclusive ^^xsd:decimal}.

---

## Test Data {=ex:data .Container}

### Laptop {=ex:Laptop .ex:Product}
Name: [MacBook Pro] {ex:name}
Price: [1299.99] {ex:price ^^xsd:decimal}

### Invalid Product {=ex:InvalidProduct .ex:Product}
Price: [-50.00] {ex:price ^^xsd:decimal}

### Service {=ex:Service .ex:Service}
Name: [Consulting] {ex:name}
Price: [200.00] {ex:price ^^xsd:decimal}
~~~~~~

~~~~~~json {cat:extractedPOJO}
{
    "ex:ProductValidationShape": {
        "ex:Laptop": {
            "name": "MacBook Pro",
            "price": 1299.99
        }
    }
}
~~~~~~

## 📝 MDLD Syntax Patterns

Target class targets all nodes that are instances of a specific RDF class for shape validation.

~~~~~~md
[ex] <tag:catalog,2026:ex/>

# Shape Name {=ex:ShapeName .sh:NodeShape label}

Every [instance] {+ex:Class ?sh:targetClass} is validated by this shape.
~~~~~~

**Key components:**
- **Shape declaration** - The shape being defined (`{=ex:ShapeName .sh:NodeShape label}`)
- **Target class** - The class to target (`{+ex:Class ?sh:targetClass}`)
- **Validation rules** - Property constraints within the shape
- **Class-based selection** - Validates all instances of the specified class

**Important notes:**
- Target class validates all instances of the specified class
- Ideal for domain-wide validation rules
- Works with rdf:type relationships
- Combine with targeting mechanisms for complex scenarios
- Use for consistent validation across class instances

---

## 🔧 Implementation Guidelines

**When to use target class:**
- **Domain-wide validation** - When validating entire classes of entities
- **Business rules** - Enforce class-specific business requirements
- **Data quality** - Ensure consistency across class instances
- **Schema enforcement** - Apply validation to class hierarchies
- **Compliance** - Validate regulatory requirements

**Best practices:**
- Use descriptive shape names that reflect the target class
- Combine with other targeting mechanisms for complex scenarios
- Test with valid and invalid instances
- Document the validation scope clearly
- Consider performance for large class instances

**Common pitfalls:**
- ❌ Forgetting that target class validates all instances
- ❌ Not testing with instances outside the target class
- ❌ Confusing target class with target node
- ❌ Not considering performance for large datasets
- ❌ Overusing target class when target node would be more appropriate

<a id="targeting-implicit-class"></a>

# Implicit Class Target {=rdfs:Class .class:TargetingMechanism label}

> A shape that is also an `rdfs:Class` is a targetClass of itself (SHACL §2.1.3.3) — every instance of the class is validated with no `sh:targetClass` declaration at all. {comment}

---

This is the tightest form of shape authoring: **the class and its shape are the same node**. There is no separate shape document to drift out of sync and no target declaration to forget — typing an instance `.ex:PowerTool` both places it in the ontology and subjects it to the class's own rules. Paired with `sh:closed`, the result is a sealed contract: every quad an instance carries is either declared by the shape or a violation.

The demo below defines a small lending-library ontology in which each class *is* its shape. `ex:PowerTool` and `ex:HandTool` are ordinary RDF classes — and simultaneously the NodeShapes that validate their instances. `ex:sander` is a PowerTool carrying an undeclared `ex:weight`, so the sealed class flags it; `ex:saw` merely misses its required `voltage`. `ex:workbench` is never validated because it belongs to no shaped class. In the records projection, only conforming members appear — `sander` lives in the flag layer, not the table.

### Implicit Class Target Demo {=cat:demo/implicitClassTarget .cat:Demo ?cat:hasDemo}
Expects `2` {cat:expectedViolations ^^xsd:integer} violation(s): `every power tool declares one` {cat:expectedViolationMessage}, `power tools are sealed` {cat:expectedViolationMessage} (sander fails sh:closed — undeclared weight; saw fails sh:minCount — missing voltage; workbench is not an instance of any shaped class)
~~~~~~md {cat:demo}
[ex] <tag:example.com,2026:toolkit/>

### Power Tool {=ex:PowerTool .Class .sh:NodeShape label}

Every member of this class is a power tool that declares a [name] {+ex:PowerTool#name ?sh:property sh:name} and a [voltage] {+ex:PowerTool#voltage ?sh:property sh:name} — and nothing else, because [true] {sh:closed ^^xsd:boolean} seals the class. Labels stay exempt through [ignored properties] {+ex:PowerTool#ignored ?sh:ignoredProperties}. [Remove undeclared properties from {$focusNode} — power tools are sealed] {sh:message}

#### Name {=ex:PowerTool#name .sh:PropertyShape}
[name] {sh:name}
[string] {+xsd:string ?sh:datatype}
[name] {+ex:name ?sh:path}
[1] {sh:minCount sh:maxCount ^^xsd:integer}
[Add the missing {$path} — every power tool declares one] {sh:message}

#### Voltage {=ex:PowerTool#voltage .sh:PropertyShape}
[voltage] {sh:name}
[integer] {+xsd:integer ?sh:datatype}
[voltage] {+ex:voltage ?sh:path}
[1] {sh:minCount sh:maxCount ^^xsd:integer}
[Add the missing {$path} — every power tool declares one] {sh:message}

#### Ignored properties {=ex:PowerTool#ignored}
[label] {+label ?rdf:first}
[nil] {+rdf:nil ?rdf:rest}

### Hand Tool {=ex:HandTool .Class .sh:NodeShape label}

Every member of this class is a hand tool that declares a [name] {+ex:HandTool#name ?sh:property sh:name}.

#### Name {=ex:HandTool#name .sh:PropertyShape}
[name] {sh:name}
[string] {+xsd:string ?sh:datatype}
[name] {+ex:name ?sh:path}
[1] {sh:minCount sh:maxCount ^^xsd:integer}
[Add the missing {$path} — every hand tool declares one] {sh:message}

## Test Data {=ex:data .Container}

### DeWalt DCD771 {=ex:drill .ex:PowerTool label}
[Drill] {ex:name}
[20] {ex:voltage ^^xsd:integer}

### Claw hammer {=ex:hammer .ex:HandTool label}
[Hammer] {ex:name}

### Black+Decker sheet sander {=ex:sander .ex:PowerTool label}
[Sander] {ex:name}
[20] {ex:voltage ^^xsd:integer}
[2.9] {ex:weight ^^xsd:decimal}

### Skil worm drive {=ex:saw .ex:PowerTool label}
[Saw] {ex:name}

### Workbench {=ex:workbench label}
[Workbench] {ex:name}
~~~~~~

~~~~~~json {cat:extractedPOJO}
{
    "ex:PowerTool": {
        "ex:drill": {
            "name": "Drill",
            "voltage": 20
        },
        "ex:saw": {
            "name": "Saw"
        }
    },
    "ex:HandTool": {
        "ex:hammer": {
            "name": "Hammer"
        }
    }
}
~~~~~~

<a id="targeting-targetnode"></a>

# Target Node {=sh:targetNode .class:TargetingMechanism label}

> Targets specific individual nodes identified by their IRI for precise, node-by-node validation. Perfect for critical infrastructure, testing scenarios, and executive-level validation. {comment}

---

The targetNode constraint targets specific individual nodes for validation. This example demonstrates critical infrastructure and executive validation scenarios.

### Target Node Demo {=cat:demo/targetNode .cat:Demo ?cat:hasDemo}
**Expected Result:** [3] {cat:expectedViolations ^^xsd:integer} violation(s): `Set main database status to online` {cat:expectedViolationMessage}, `Raise database uptime to at least 99.9%` {cat:expectedViolationMessage}, `Set CEO clearance to top-secret` {cat:expectedViolationMessage} violations (MainDatabase fails twice: status offline AND uptime < 99.9%; CEO fails: clearance is secret not top-secret; BackupDatabase and CFO not validated as they're not targeted)
~~~~~~md {cat:demo}
[ex] <tag:example.com,2026:targeting/>

## Critical Infrastructure Demo

The **Database Validation Shape** {=ex:DatabaseValidationShape .sh:NodeShape label} targets the [Main Database] {+ex:MainDatabase ?sh:targetNode} for critical infrastructure validation: [status] {+#databaseStatus ?sh:property sh:name} and [uptime] {+#databaseUptime ?sh:property sh:name}.

**Set main database status to online** {=#databaseStatus .sh:PropertyShape sh:message} requires the [status] {+ex:status ?sh:path} property to be exactly [online] {sh:hasValue}.

**Raise database uptime to at least 99.9%** {=#databaseUptime .sh:PropertyShape sh:message} that requires the [uptime] {+ex:uptime ?sh:path} property to be at least [99.9] {sh:minInclusive ^^xsd:decimal}.

## Executive Validation Demo

**CEO Validation Shape** {=ex:CEOValidationShape .sh:NodeShape label} targets the [CEO] {+ex:CEO ?sh:targetNode} for [executive] {+#executiveClearance ?sh:property sh:name} level clearance.

**Set CEO clearance to top-secret** {=#executiveClearance .sh:PropertyShape sh:message} requires the [securityClearance] {+ex:securityClearance ?sh:path} property to be exactly [top-secret] {sh:hasValue}.

---

## Test Data {=ex:data .Container}

### Main Database {=ex:MainDatabase}
Status: [offline] {ex:status}
Uptime: [95.5] {ex:uptime ^^xsd:decimal}

### Backup Database {=ex:BackupDatabase}
Status: [online] {ex:status}
Uptime: [99.8] {ex:uptime ^^xsd:decimal}

### CEO {=ex:CEO}
Security Clearance: [secret] {ex:securityClearance}

### CFO {=ex:CFO}
Security Clearance: [secret] {ex:securityClearance}
~~~~~~

~~~~~~json {cat:extractedPOJO}
{
    "ex:DatabaseValidationShape": {},
    "ex:CEOValidationShape": {}
}
~~~~~~

---

## 📝 MDLD Syntax Patterns

Target node targets specific individual nodes identified by their IRI for precise validation.

~~~~~~md
[ex] <tag:catalog,2026:ex/>

# Shape Name {=ex:ShapeName .sh:NodeShape label}

[The node] {+ex:Node ?sh:targetNode} is the single focus of this shape.
~~~~~~

**Key components:**
- **Shape declaration** - The shape being defined (`{=ex:ShapeName .sh:NodeShape label}`)
- **Target node** - The specific node to target (`{+ex:Node ?sh:targetNode}`)
- **Validation rules** - Property constraints within the shape
- **Node-specific selection** - Validates only the specified node

**Important notes:**
- Target node validates only the specified individual node
- Ideal for critical infrastructure and executive validation
- Provides precise control over validation scope
- Use for testing specific scenarios
- Combine with other targeting mechanisms for complex scenarios

---

## 🔧 Implementation Guidelines

**Best practices:**
- Use descriptive node identifiers for clarity
- Combine with target class for comprehensive validation
- Test with valid and invalid node states
- Document why specific nodes are targeted
- Consider using target class for broader validation

**Common pitfalls:**
- ❌ Forgetting that target node validates only one specific node
- ❌ Overusing target node when target class would be more appropriate
- ❌ Not testing with nodes outside the target
- ❌ Confusing target node with target class
- ❌ Not documenting why specific nodes are targeted

<a id="targeting-targetsubjectsof"></a>

# Target Subjects Of {=sh:targetSubjectsOf .class:TargetingMechanism label}

> Targets all subjects (nodes) that have a specific property pointing to any value. Useful for reverse relationship targeting, source validation, and validating entities that initiate relationships. {comment}

The targetSubjectsOf constraint targets all subjects (nodes) that have a specific property pointing to any value. This example demonstrates management and approval scenarios where we validate entities that initiate relationships.

### Target Subjects Of Demo {=cat:demo/targetSubjectsOf .cat:Demo ?cat:hasDemo }
**Expected Result:** `3` {cat:expectedViolations ^^xsd:integer} violation(s): `Set manager level to 3 or higher` {cat:expectedViolationMessage}, `Reduce manager team size to at most 10` {cat:expectedViolationMessage}, `Set approver authority to 2 or higher` {cat:expectedViolationMessage} violations (EngineeringManager fails twice: level < 3 AND teamSize > 10; FinanceApprover fails: authority < 2; JuniorDeveloper and RegularEmployee not validated as they don't initiate the relationships)
~~~~~~md {cat:demo}
[ex] <tag:my@example.org,2026:targeting/>

## Management Validation Demo

The **Manager Validation Shape** {=ex:ManagerValidationShape .sh:NodeShape label} targets all [managers] {+ex:manages ?sh:targetSubjectsOf} of the manages relationship to validate management requirements: [level] {+#managementLevel ?sh:property sh:name} and [teamSize] {+#teamSize ?sh:property sh:name}.

**Set manager level to 3 or higher** {=#managementLevel .sh:PropertyShape sh:message} requires the [level] {+ex:level ?sh:path} property to be at least [3] {sh:minInclusive ^^xsd:integer}.

**Reduce manager team size to at most 10** {=#teamSize .sh:PropertyShape sh:message} that requires the [teamSize] {+ex:teamSize ?sh:path} property to be at most [10] {sh:maxInclusive ^^xsd:integer}.

## Approval Validation Demo

**Approver Validation Shape** {=ex:ApproverValidationShape .sh:NodeShape label} targets all [approvers] {+ex:approves ?sh:targetSubjectsOf} of the approves relationship to validate approval [authority] {+#approvalAuthority ?sh:property sh:name}.

**Set approver authority to 2 or higher** {=#approvalAuthority .sh:PropertyShape sh:message} requires the [authority] {+ex:authority ?sh:path} property to be at least [2] {sh:minInclusive ^^xsd:integer}.

---

## Test Data {=ex:data .Container}

### Engineering Manager {=ex:EngineeringManager}
Level: [2] {ex:level ^^xsd:integer}
Team Size: [15] {ex:teamSize ^^xsd:integer}
Manages: [EngineeringTeam] {ex:manages}

### Senior Manager {=ex:SeniorManager}
Level: [4] {ex:level ^^xsd:integer}
Team Size: [8] {ex:teamSize ^^xsd:integer}
Manages: [QATeam] {ex:manages}

### Junior Developer {=ex:JuniorDeveloper}
Level: [1] {ex:level ^^xsd:integer}
Team Size: [0] {ex:teamSize ^^xsd:integer}

### Finance Approver {=ex:FinanceApprover}
Authority: [1] {ex:authority ^^xsd:integer}
Approves: [ExpenseReport] {ex:approves}

### Executive Approver {=ex:ExecutiveApprover}
Authority: [3] {ex:authority ^^xsd:integer}
Approves: [BudgetRequest] {ex:approves}

### Regular Employee {=ex:RegularEmployee}
Authority: [0] {ex:authority ^^xsd:integer}
~~~~~~

~~~~~~json {cat:extractedPOJO}
{
    "ex:ManagerValidationShape": {
        "ex:SeniorManager": {
            "level": 4,
            "teamSize": 8
        }
    },
    "ex:ApproverValidationShape": {
        "ex:ExecutiveApprover": {
            "authority": 3
        }
    }
}
~~~~~~

---

## 📝 MDLD Syntax Patterns

Target subjects of targets all subjects that have a specific property pointing to any value.

~~~~~~md
[ex] <tag:catalog,2026:ex/>

# Shape Name {=ex:ShapeName .sh:NodeShape label}

Every subject of our [property] {+ex:property ?sh:targetSubjectsOf} is validated.
~~~~~~

**Key components:**
- **Shape declaration** - The shape being defined (`{=ex:ShapeName .sh:NodeShape label}`)
- **Target property** - The property to target subjects of (`{+ex:property ?sh:targetSubjectsOf}`)
- **Validation rules** - Property constraints within the shape
- **Subject-based selection** - Validates entities that initiate relationships

**Important notes:**
- Target subjects of validates entities that initiate relationships
- Ideal for management, approval, and source validation
- Works in reverse direction of the property
- Use for validating relationship sources
- Combine with other targeting mechanisms for complex scenarios

---

## 🔧 Implementation Guidelines

**Best practices:**
- Use descriptive property names for clarity
- Combine with target objects of for bidirectional validation
- Test with entities that do and don't have the property
- Document the relationship direction clearly
- Consider performance for large relationship graphs

**Common pitfalls:**
- ❌ Confusing target subjects of with target objects of
- ❌ Forgetting that it targets relationship sources, not destinations
- ❌ Not testing with entities that don't have the property
- ❌ Not considering the direction of the relationship
- ❌ Overusing when target class would be more appropriate

<a id="targeting-targetobjectsof"></a>

# Target Objects Of {=sh:targetObjectsOf .class:TargetingMechanism label}

> Targets all objects (values) that are pointed to by a specific property. Ideal for validating referenced entities, relationship targets, and entities that are the destination of relationships. {comment}

---

The targetObjectsOf constraint targets all objects (nodes) that are referenced by a specific property. This example demonstrates team membership and product reference scenarios where we validate entities that are referenced by others.

### Target Objects Of Demo {=cat:demo/targetObjectsOf .cat:Demo ?cat:hasDemo label}
**Expected Result:** `4` {cat:expectedViolations ^^xsd:integer} violation(s): `Reduce team workload to at most 40 hours` {cat:expectedViolationMessage}, `Set team member status to active` {cat:expectedViolationMessage}, `Mark referenced products as available` {cat:expectedViolationMessage}, `Reduce referenced product price to $1000 or less` {cat:expectedViolationMessage} violations (EngineeringTeam fails twice: workload > 40 AND status inactive; ExpensiveProduct fails twice: price > 1000 AND unavailable; QATeam and AffordableProduct pass; developers and orders not validated as they're subjects, not objects)
~~~~~~md {cat:demo}
[ex] <tag:example.com,2026:targeting/>

## Team Membership Demo

The **Team Member Validation Shape** {=ex:TeamMemberValidationShape .sh:NodeShape label} targets all [team members] {+ex:memberOf ?sh:targetObjectsOf} to validate team membership requirements: [workload] {+#workloadRule ?sh:property sh:name} and [status] {+#activeStatus ?sh:property sh:name}.

**Reduce team workload to at most 40 hours** {=#workloadRule .sh:PropertyShape sh:message} requires the [workload] {+ex:workload ?sh:path} property to be at most [40] {sh:maxInclusive ^^xsd:integer}.

**Set team member status to active** {=#activeStatus .sh:PropertyShape sh:message} that requires the [status] {+ex:status ?sh:path} property to be exactly [active] {sh:hasValue}.

## Product Reference Demo

**Referenced Product Validation Shape** {=ex:ReferencedProductValidationShape .sh:NodeShape label} targets all [referenced products] {+ex:references ?sh:targetObjectsOf} to validate product reference requirements: [availability] {+#productAvailability ?sh:property sh:name} and [price] {+#productPrice ?sh:property sh:name}.

**Mark referenced products as available** {=#productAvailability .sh:PropertyShape sh:message} requires the [available] {+ex:available ?sh:path} property to be exactly [true] {sh:hasValue}.

**Reduce referenced product price to $1000 or less** {=#productPrice .sh:PropertyShape sh:message} that requires the [price] {+ex:price ?sh:path} property to be at most [1000.00] {sh:maxInclusive ^^xsd:decimal}.

---

## Test Data {=ex:data .Container}

### EngineeringTeam {=ex:EngineeringTeam}
Workload: [45] {ex:workload ^^xsd:integer}
Status: [inactive] {ex:status}

### QATeam {=ex:QATeam}
Workload: [35] {ex:workload ^^xsd:integer}
Status: [active] {ex:status}

### Senior Developer {=ex:SeniorDeveloper}
Member Of: [Engineering team] {+ex:EngineeringTeam ?ex:memberOf}

### Junior Developer {=ex:JuniorDeveloper}
Member Of: [QATeam] {+ex:QATeam ?ex:memberOf}

### Expensive Product {=ex:ExpensiveProduct}
Price: [1500.00] {ex:price ^^xsd:decimal}
Available: [false] {ex:available}

### Affordable Product {=ex:AffordableProduct}
Price: [299.99] {ex:price ^^xsd:decimal}
Available: [true] {ex:available}

### Order123 {=ex:Order123}
References: [Expensive product] {+ex:ExpensiveProduct ?ex:references}

### Order456 {=ex:Order456}
References: [Affordable product] {+ex:AffordableProduct ?ex:references}
~~~~~~

~~~~~~json {cat:extractedPOJO}
{
    "ex:TeamMemberValidationShape": {
        "ex:QATeam": {
            "workload": 35,
            "status": "active"
        }
    },
    "ex:ReferencedProductValidationShape": {
        "ex:AffordableProduct": {
            "availability": "true",
            "price": 299.99
        }
    }
}
~~~~~~

## 📝 MDLD Syntax Patterns

Target objects of targets all objects that are pointed to by a specific property.

~~~~~~md
[ex] <tag:catalog,2026:ex/>

# Shape Name {=ex:ShapeName .sh:NodeShape label}

Every object of our [property] {+ex:property ?sh:targetObjectsOf} is validated.
~~~~~~

**Key components:**
- **Shape declaration** - The shape being defined (`{=ex:ShapeName .sh:NodeShape label}`)
- **Target property** - The property to target objects of (`{+ex:property ?sh:targetObjectsOf}`)
- **Validation rules** - Property constraints within the shape
- **Object-based selection** - Validates entities that are referenced by others

**Important notes:**
- Target objects of validates entities that are referenced by others
- Ideal for team membership, product references, and destination validation
- Works in forward direction of the property
- Use for validating relationship destinations
- Combine with other targeting mechanisms for complex scenarios

---

## 🔧 Implementation Guidelines

**When to use target objects of:**
- **Team membership** - When validating team members
- **Product references** - When validating referenced products
- **Destination validation** - When validating relationship targets
- **Referenced entities** - When validating entities referenced by others
- **Business rules** - When enforcing rules on relationship destinations

**Best practices:**
- Use descriptive property names for clarity
- Combine with target subjects of for bidirectional validation
- Test with entities that do and don't have the property
- Document the relationship direction clearly
- Consider performance for large relationship graphs

**Common pitfalls:**
- ❌ Confusing target objects of with target subjects of
- ❌ Forgetting that it targets relationship destinations, not sources
- ❌ Not testing with entities that don't have the property
- ❌ Not considering the direction of the relationship
- ❌ Overusing when target class would be more appropriate

<a id="syntax-reference"></a>

## 📝 MDLD Syntax Reference

**Authors should refer to MDLD Spec and few-shot examples for complete syntax documentation. Key patterns:**

| Symbol | Meaning | Example |
|--------|---------|---------|
| `{=}` | Subject declaration (persists) | `{=ex:shape .sh:NodeShape}` |
| `{+}` | Object introduction (temporary for ?/! predicates) | `{+ex:target ?sh:targetClass}` |
| `?` | Object predicate (Subject → Object) | `?sh:targetClass`, `?sh:targetNode` |
| `!` | Reverse predicate (Object → Subject) | `!member` |
| `.` | Class type declaration | `.sh:NodeShape` |
| `^^` | Literal datatype | `^^xsd:integer` |
| `{}` | Subject reset (clears current subject) | `{=}` |

**Test data pattern:**
~~~~~~md
[ex] <tag:catalog,2026:ex/>

# Shape Name {=ex:ShapeName .sh:NodeShape label}

Every [instance] {+ex:Class ?sh:targetClass} has a **property** {+#prop ?sh:property sh:name}.

# Property {=#prop .sh:PropertyShape sh:name}

Our [value] {+ex:propertyName ?sh:path} — a literal property on the instance.
~~~~~~

**For detailed syntax, see:**
- MDLD Spec: `https://mdld.js.org/spec/Spec.md`
- Few-shot examples: `https://mdld.js.org/examples/few-shot.md`

<a id="constraints-index"></a>

### 📋 Constraint {=class:Constraint ?member .Class label}

> A SHACL constraint is a rule that defines a validation condition for a specific shape and target node. {comment}

We can broadly divide them into these type groups: 
- Metadata Predicate {+class:MetadataPredicate !subClassOf label}
- Targeting Predicate {+class:TargetingPredicate !subClassOf label}
- Value Type Constraint {+class:ValueTypeConstraint !subClassOf label}
- Cardinality Constraint {+class:CardinalityConstraint !subClassOf label}
- String-based Constraint {+class:StringConstraint !subClassOf label}
- Property Pair Constraint {+class:PropertyPairConstraint !subClassOf label}
- Logical Constraint {+class:LogicalConstraint !subClassOf label}
- Shape-based Constraint {+class:ShapeConstraint !subClassOf label}
- Property Path {+class:PropertyPath !subClassOf label}
- JavaScript Constraint {+class:JSConstraint !subClassOf label}
- SPARQL Constraint {+class:SPARQLConstraint !subClassOf label}

### 🧱 Structural Term {=class:StructuralTerm ?member .Class label}

> SHACL shape-structure vocabulary: the predicates that compose shapes themselves (path, property, target). {comment}

### 🏷️ Annotation Term {=class:AnnotationTerm ?member .Class label}

> SHACL shape-annotation vocabulary: naming, ordering and grouping metadata for shapes and constraints. {comment}

---

[Syntax Reference](#syntax-reference)

# Catalog {=mdld:shapes}

This catalog includes these constraints: 

## Value Type Constraints

- [Class](#constraints-class) {+sh:class ?cat:includes .class:ValueTypeConstraint}
- [Data Type](#constraints-datatype) {+sh:datatype ?cat:includes .class:ValueTypeConstraint}
- [Node Kind](#constraints-nodekind) {+sh:nodeKind ?cat:includes .class:ValueTypeConstraint}

## Cardinality Constraints

- [Min Count](#constraints-count) {+sh:minCount ?cat:includes .class:CardinalityConstraint}
- [Max Count](#constraints-count) {+sh:maxCount ?cat:includes .class:CardinalityConstraint}

## Value Range Constraints

- [Min Inclusive](#constraints-range) {+sh:minInclusive ?cat:includes .class:ValueRangeConstraint}
- [Max Inclusive](#constraints-range) {+sh:maxInclusive ?cat:includes .class:ValueRangeConstraint}
- [Min Exclusive](#constraints-range) {+sh:minExclusive ?cat:includes .class:ValueRangeConstraint}
- [Max Exclusive](#constraints-range) {+sh:maxExclusive ?cat:includes .class:ValueRangeConstraint}

## Property Pair Constraints

- [Equals](#constraints-comparison) {+sh:equals ?cat:includes .class:PropertyPairConstraint}
- [Disjoint](#constraints-disjoint) {+sh:disjoint ?cat:includes .class:PropertyPairConstraint}
- [Less Than](#constraints-comparison) {+sh:lessThan ?cat:includes .class:PropertyPairConstraint}
- [Less Than or Equals](#constraints-comparison) {+sh:lessThanOrEquals ?cat:includes .class:PropertyPairConstraint}

## Logical Constraints

- [NOT](#constraints-not) {+sh:not ?cat:includes .class:LogicalConstraint}
- [AND](#constraints-and) {+sh:and ?cat:includes .class:LogicalConstraint}
- [OR](#constraints-or) {+sh:or ?cat:includes .class:LogicalConstraint}
- [XONE](#constraints-xone) {+sh:xone ?cat:includes .class:LogicalConstraint}

## String Constraints

- [Minimum Length](#constraints-length) {+sh:minLength ?cat:includes .class:StringConstraint}
- [Maximum Length](#constraints-length) {+sh:maxLength ?cat:includes .class:StringConstraint}
- [Pattern](#constraints-pattern) {+sh:pattern ?cat:includes .class:StringConstraint}
- [Pattern Flags](#constraints-pattern) {+sh:flags ?cat:includes .class:StringConstraint}
- [Language In](#constraints-language) {+sh:languageIn ?cat:includes .class:StringConstraint}
- [Unique Languages](#constraints-uniquelang) {+sh:uniqueLang ?cat:includes .class:StringConstraint}

## Other Constraints

- [Has Value](#constraints-hasvalue) {+sh:hasValue ?cat:includes}
- [Entity type](#constraints-node) {+sh:node ?cat:includes .class:ShapeConstraint}
- [Value enumeration](#constraints-in) {+sh:in ?cat:includes}
- [Qualified Min Count](#constraints-qualifiedcount) {+sh:qualifiedMinCount ?cat:includes}
- [Qualified Max Count](#constraints-qualifiedcount) {+sh:qualifiedMaxCount ?cat:includes}
- [Closed world](#constraints-closed) {+sh:closed ?cat:includes .class:MetadataPredicate}
- [Deactivation flag](#constraints-deactivated) {+sh:deactivated ?cat:includes .class:MetadataPredicate}
- [Severity levels](#constraints-severity) {+sh:severity ?cat:includes .class:MetadataPredicate}
- [Violation message](#constraints-message) {+sh:message ?cat:includes .class:MetadataPredicate}

Some parts are still completely uncovered and don't work even on ttl or pure quads - something might be wrong in the validator or in examples we use in tests, need deeper investigation:

- Ignored Properties {+sh:ignoredProperties ?cat:includes .class:MetadataPredicate}

## JavaScript Constraints

- [JavaScript Function](#constraints-js) {+sh:js ?cat:includes .class:JSConstraint .cat:notCovered}
- JS Function Name {+sh:jsFunctionName ?cat:includes .class:JSConstraint .cat:notCovered}
- JS Library {+sh:jsLibrary ?cat:includes .class:JSConstraint .cat:notCovered}
- JS Library URL {+sh:jsLibraryURL ?cat:includes .class:JSConstraint .cat:notCovered}

## SPARQL Constraints

- SPARQL ASK Query {+sh:ask ?cat:includes .class:SPARQLConstraint .cat:notCovered}
- SPARQL SELECT Query {+sh:select ?cat:includes .class:SPARQLConstraint .cat:notCovered}
- SPARQL CONSTRUCT Query {+sh:construct ?cat:includes .class:SPARQLConstraint .cat:notCovered}
- SPARQL UPDATE Query {+sh:update ?cat:includes .class:SPARQLConstraint .cat:notCovered}

## Property Path Constraints

MD-LD expresses path structures with IRIs instead of blank nodes — `sh:path` points to a node carrying `sh:inversePath` / `sh:alternativePath` / `sh:zeroOrMorePath` / `sh:oneOrMorePath` / `sh:zeroOrOnePath`, or an `rdf:List` for sequence paths.

- Qualified Value Shape {+sh:qualifiedValueShape ?cat:includes .class:ShapeConstraint}
- Qualified Value Shapes Disjoint {+sh:qualifiedValueShapesDisjoint ?cat:includes .class:ShapeConstraint .cat:notCovered}
- Inverse Path {+sh:inversePath ?cat:includes .class:PropertyPath}
- Alternative Path {+sh:alternativePath ?cat:includes .class:PropertyPath}
- Zero or More Path {+sh:zeroOrMorePath ?cat:includes .class:PropertyPath}
- One or More Path {+sh:oneOrMorePath ?cat:includes .class:PropertyPath}
- Zero or One Path {+sh:zeroOrOnePath ?cat:includes .class:PropertyPath}

### Property Path Demo {=cat:demo/paths .cat:Demo ?cat:hasDemo}
Expects `1` {cat:expectedViolations ^^xsd:integer} violation(s): `Add a primary or work email address` {cat:expectedViolationMessage} violation (Eve fails because she has neither ex:email nor ex:workEmail; the alternativePath structure is an IRI, not a blank node)
~~~~~~md {cat:demo}
[ex] <tag:my@example.org,2026:paths/>

## Patient Intake {=ex:ContactShape .sh:NodeShape label}

We register patients at a small clinic. Every [contact] {+ex:Contact ?sh:targetClass} must be reachable at [email] {+ex:EmailRule ?sh:property sh:name} — we accept it at either address on file.

**Add a primary or work email address** {=ex:EmailRule .sh:PropertyShape sh:message}
Some [reachable email] {+ex:emailPath ?sh:path} must exist — at least [1] {sh:minCount ^^xsd:integer}.

**Email path alternatives** {=ex:emailPath}
The path tries the [primary email] first, then the [work email]: [alternative list] {+ex:emailAltList ?sh:alternativePath .rdf:List}

**Path list head** {=ex:emailAltList}
[primary email] {+ex:email ?rdf:first}
[rest] {=ex:emailAltRest ?rdf:rest}
[work email] {+ex:workEmail ?rdf:first}
[nil] {+rdf:nil ?rdf:rest}

## Test Data {=ex:data .Container}

### Alice {=ex:Alice .ex:Contact}
Gives us [alice@example.com] {ex:email} — reachable at home.

### Bob {=ex:Bob .ex:Contact}
Only gives us [bob@example.com] {ex:workEmail} — reachable at work, still counts.

### Eve {=ex:Eve .ex:Contact}
Only leaves a phone number [555-0100] {ex:phone} — no email on file at all, fails.
~~~~~~

~~~~~~json {cat:extractedPOJO}
{
    "ex:ContactShape": {
        "ex:Alice": {
            "email": "alice@example.com"
        },
        "ex:Bob": {
            "email": "bob@example.com"
        }
    }
}
~~~~~~

### Inverse Path Demo {=cat:demo/inversePath .cat:Demo ?cat:hasDemo}
Expects `1` {cat:expectedViolations ^^xsd:integer} violation(s): `Adjust membership to exactly 2048` {cat:expectedViolationMessage} violation. The shape targets the `ex:Set` class node itself; `ex:inverseTypePath` walks `sh:inversePath rdf:type` backward to the two set instances, so the count is 2 rather than 2048.
~~~~~~md {cat:demo}
[ex] <tag:example.com,2026:chroma/>

# Chromatic Atlas

A tiny pitch-class atlas. Two sets are catalogued below; the contract checks both the shape of each set and the completeness of the whole class.

## Scales {=ex:Sets .sh:NodeShape label}

Every [pitch-class set] {+ex:Set ?sh:targetClass} is catalogued with four checked fields: [chroma bits] {+ex:chromaRule ?sh:property}, [decimal reading] {+ex:decimalRule ?sh:property}, [display label] {+ex:labelRule ?sh:property}, and [catalog title] {+ex:titleRule ?sh:property}.

## Chroma bits {=ex:chromaRule .sh:PropertyShape}

The field named [chroma] {sh:name} follows [the value vector] {+ex:value ?sh:path} and must have exactly [1] {sh:minCount ^^xsd:integer} value, never more than [1] {sh:maxCount ^^xsd:integer}.

## Decimal reading {=ex:decimalRule .sh:PropertyShape}

The field named [decimal] {sh:name} follows [the decimal number] {+ex:decimal ?sh:path}, is typed as [integer] {+xsd:integer ?sh:datatype}, and must have exactly [1] {sh:minCount ^^xsd:integer} value, never more than [1] {sh:maxCount ^^xsd:integer}.

## Display label {=ex:labelRule .sh:PropertyShape}

The field named [label] {sh:name} follows [the display label] {+label ?sh:path} and must have exactly [1] {sh:minCount ^^xsd:integer} value, never more than [1] {sh:maxCount ^^xsd:integer}.

## Catalog title {=ex:titleRule .sh:PropertyShape}

The field named [title] {sh:name} follows [the catalog title] {+ex:title ?sh:path}, is typed as [text] {+xsd:string ?sh:datatype}, and must have exactly [1] {sh:minCount ^^xsd:integer} value, never more than [1] {sh:maxCount ^^xsd:integer}.

## Set Class Cardinality {=ex:SetClassCardinalityShape .sh:NodeShape label}

We audit the [Set] {+ex:Set ?sh:targetNode} class itself rather than each member: [inverse type count] {+ex:inverseTypeProp ?sh:property}.

## Inverse type path {=ex:inverseTypePath}

This path walks backward along [the type predicate] {+rdf:type ?sh:inversePath}.

## Inverse type count {=ex:inverseTypeProp .sh:PropertyShape label}

The reported field is [type] {sh:name} and follows [the inverse type path] {+ex:inverseTypePath ?sh:path}. The class must contain exactly [2048] {sh:minCount ^^xsd:integer} and no more than [2048] {sh:maxCount ^^xsd:integer} members; otherwise report [Adjust membership to exactly 2048 — add or remove instances] {sh:message}.

## Unison {=ex:100000000000 .ex:Set label}

The unison set has chroma vector [100000000000] {ex:value}, decimal reading [2048] {ex:decimal ^^xsd:integer}, and catalog title [Unison pitch-class set] {ex:title}.

## Minor Second Ditone {=ex:110000000000 .ex:Set label}

The minor-second ditone set has chroma vector [110000000000] {ex:value}, decimal reading [3072] {ex:decimal ^^xsd:integer}, and catalog title [Minor second ditone pitch-class set] {ex:title}.
~~~~~~

~~~~~~json {cat:extractedPOJO}
{
    "ex:Sets": {
        "ex:100000000000": {
            "chroma": "100000000000",
            "decimal": 2048,
            "label": "Unison",
            "title": "Unison pitch-class set"
        },
        "ex:110000000000": {
            "chroma": "110000000000",
            "decimal": 3072,
            "label": "Minor Second Ditone",
            "title": "Minor second ditone pitch-class set"
        }
    },
    "ex:SetClassCardinalityShape": {}
}
~~~~~~

### Transitive Path Demo {=cat:demo/transitivePath .cat:Demo ?cat:hasDemo}
Expects `2` {cat:expectedViolations ^^xsd:integer} violation(s): `Make exactly 4 entities in Atlas conform` {cat:expectedViolationMessage}, `rolls up to exactly one category` {cat:expectedViolationMessage} violations (the census walks the whole subtree via zeroOrMorePath but only counts values conforming to the entity shape — 3 reachable entities, not the 4 the registry expects; the orphaned fourth entity also fails its category rollup)
~~~~~~md {cat:demo}
[ex] <tag:example.com,2026:taxonomy/>

# Taxonomy Atlas

We curate a nested catalog. An [atlas] {=ex:Atlas .ex:Taxonomy label} contains [Category Alpha] {+ex:catA ?ex:contains} and [Category Beta] {+ex:catB ?ex:contains}; each category contains [groups] and each group files [entities].

## Category Alpha {=ex:catA .ex:Category label}
Holds [Group One] {+ex:grp1 ?ex:contains}.

## Category Beta {=ex:catB .ex:Category label}
Holds [Group Two] {+ex:grp2 ?ex:contains}.

## Group One {=ex:grp1 .ex:Group label}
Files [Entity One] {+ex:ent1 ?ex:contains} and [Entity Two] {+ex:ent2 ?ex:contains}.

## Group Two {=ex:grp2 .ex:Group label}
Files [Entity Three] {+ex:ent3 ?ex:contains}.

## Entity One {=ex:ent1 .ex:Entity label}
A catalogued entity under Group One.

## Entity Two {=ex:ent2 .ex:Entity label}
A second catalogued entity under Group One.

## Entity Three {=ex:ent3 .ex:Entity label}
A catalogued entity under Group Two.

## Lost Entity {=ex:entOrphan .ex:Entity label}
Registered in the entity index but never filed under the atlas — no group contains it.

## Atlas Census {=ex:AtlasShape .sh:NodeShape label}
We audit the [atlas] {+ex:Atlas ?sh:targetNode} itself rather than each member: [contents rule] {+ex:contentsRule ?sh:property} measures the whole subtree and [entity census] {+ex:entityCensus ?sh:property} counts only entities.

## Contents rule {=ex:contentsRule .sh:PropertyShape}
The field named [contents] {sh:name} follows [the subtree path] {+ex:allContents ?sh:path} and must number exactly [8] {sh:minCount ^^xsd:integer} nodes, never more than [8] {sh:maxCount ^^xsd:integer} — the walk includes the atlas itself.

## Entity census {=ex:entityCensus .sh:PropertyShape}
Otherwise report [Make exactly 4 entities in Atlas conform] {sh:message}: the field named [entities] {sh:name} follows the same [subtree path] {+ex:allContents ?sh:path} and must number exactly [4] {sh:qualifiedMinCount sh:qualifiedMaxCount ^^xsd:integer} entities conforming to the **Entity Shape** {=ex:EntityShape .sh:NodeShape ?sh:qualifiedValueShape}.

## Subtree path {=ex:allContents}
[Zero or more] {+ex:contains ?sh:zeroOrMorePath} hops along the containment edge reach the atlas itself and every descendant.

## Entity record {=ex:EntityShape .sh:NodeShape label}
Nodes typed as [entities] {+ex:Entity ?sh:targetClass} must be [entities] {+ex:Entity ?sh:class} and file exactly one [category] {+ex:categoryRule ?sh:property}.

## Category rollup {=ex:categoryRule .sh:PropertyShape}
The field named [category] {sh:name} follows [the rollup path] {+ex:categoryPath ?sh:path}: exactly [1] {sh:minCount ^^xsd:integer} value, never more than [1] {sh:maxCount ^^xsd:integer}. Otherwise report [Adjust containment so each entity rolls up to exactly one category] {sh:message}.

## Rollup path {=ex:categoryPath .rdf:List label}
A two-step path upward: [parent hop] {+ex:parentStep ?rdf:first}, [rest] {=ex:categoryRest ?rdf:rest} by [parent hop] {+ex:parentStep ?rdf:first} and [end] {+rdf:nil ?rdf:rest}.

## Parent hop {=ex:parentStep}
Each step walks [backward along containment] {+ex:contains ?sh:inversePath} — from a node to whatever contains it.
~~~~~~

~~~~~~json {cat:extractedPOJO}
{
    "ex:AtlasShape": {
        "ex:Atlas": {
            "contents": [
                "tag:example.com,2026:taxonomy/Atlas",
                "tag:example.com,2026:taxonomy/catA",
                "tag:example.com,2026:taxonomy/catB",
                "tag:example.com,2026:taxonomy/grp1",
                "tag:example.com,2026:taxonomy/grp2",
                "tag:example.com,2026:taxonomy/ent1",
                "tag:example.com,2026:taxonomy/ent2",
                "tag:example.com,2026:taxonomy/ent3"
            ]
        }
    },
    "ex:EntityShape": {
        "ex:ent1": {
            "category": "tag:example.com,2026:taxonomy/catA"
        },
        "ex:ent2": {
            "category": "tag:example.com,2026:taxonomy/catA"
        },
        "ex:ent3": {
            "category": "tag:example.com,2026:taxonomy/catB"
        }
    }
}
~~~~~~

## Shape Structure

- [Path] {+sh:path ?cat:includes .class:StructuralTerm}
- [Property] {+sh:property ?cat:includes .class:StructuralTerm}
- [Target] {+sh:target ?cat:includes .class:TargetingPredicate}

## Shape Annotation

- [Name] {+sh:name ?cat:includes .class:AnnotationTerm}
- [Order] {+sh:order ?cat:includes .class:AnnotationTerm}
- [Group] {+sh:group ?cat:includes .class:AnnotationTerm}
- [Default Value] {+sh:defaultValue ?cat:includes .class:AnnotationTerm}
- [Description] {+sh:description ?cat:includes .class:AnnotationTerm}

## Validation Result Vocabulary

Result-side terms produced inside validation reports — not shape-authoring constraints, not covered by this catalog:

- Focus Node {+sh:focusNode ?cat:includes .cat:notCovered}
- Value {+sh:value ?cat:includes .cat:notCovered}
- Result Path {+sh:resultPath ?cat:includes .cat:notCovered}
- Result Severity {+sh:resultSeverity ?cat:includes .cat:notCovered}
- Result Message {+sh:resultMessage ?cat:includes .cat:notCovered}
- Result Annotation {+sh:resultAnnotation ?cat:includes .cat:notCovered}
- Source Shape {+sh:sourceShape ?cat:includes .cat:notCovered}
- Source Constraint {+sh:sourceConstraint ?cat:includes .cat:notCovered}
- Source Constraint Component {+sh:sourceConstraintComponent ?cat:includes .cat:notCovered}
- Conforms {+sh:conforms ?cat:includes .cat:notCovered}
- Detail {+sh:detail ?cat:includes .cat:notCovered}
- Result {+sh:result ?cat:includes .cat:notCovered}
- Shapes Graph Well Formed {+sh:shapesGraphWellFormed ?cat:includes .cat:notCovered}

## SHACL Extension Vocabulary

SHACL-AF and SHACL-SPARQL extension terms — not covered by this catalog:

- SPARQL {+sh:sparql ?cat:includes .cat:notCovered .class:SPARQLConstraint}
- Expression {+sh:expression ?cat:includes .cat:notCovered}
- Return Type {+sh:returnType ?cat:includes .cat:notCovered}
- Condition {+sh:condition ?cat:includes .cat:notCovered}
- Filter Shape {+sh:filterShape ?cat:includes .cat:notCovered}
- Label Template {+sh:labelTemplate ?cat:includes .cat:notCovered}
- Annotation Variable Name {+sh:annotationVarName ?cat:includes .cat:notCovered}
- Declare {+sh:declare ?cat:includes .cat:notCovered}
- Namespace {+sh:namespace ?cat:includes .cat:notCovered}
- Prefix {+sh:prefix ?cat:includes .cat:notCovered}
- Prefixes {+sh:prefixes ?cat:includes .cat:notCovered}
- Entailment {+sh:entailment ?cat:includes .cat:notCovered}
- Rule {+sh:rule ?cat:includes .cat:notCovered}
- Validator {+sh:validator ?cat:includes .cat:notCovered}
- Node Validator {+sh:nodeValidator ?cat:includes .cat:notCovered}
- Property Validator {+sh:propertyValidator ?cat:includes .cat:notCovered}
- Parameter {+sh:parameter ?cat:includes .cat:notCovered}
- Predicate {+sh:predicate ?cat:includes .cat:notCovered}
- Object {+sh:object ?cat:includes .cat:notCovered}
- Subject {+sh:subject ?cat:includes .cat:notCovered}
- Nodes {+sh:nodes ?cat:includes .cat:notCovered}
- Optional {+sh:optional ?cat:includes .cat:notCovered}
- Intersection {+sh:intersection ?cat:includes .cat:notCovered}
- Union {+sh:union ?cat:includes .cat:notCovered}
- Annotation Property {+sh:annotationProperty ?cat:includes .cat:notCovered}
- Annotation Value {+sh:annotationValue ?cat:includes .cat:notCovered}
- Shapes Graph {+sh:shapesGraph ?cat:includes .cat:notCovered}
- Suggested Shapes Graph {+sh:suggestedShapesGraph ?cat:includes .cat:notCovered}

---

## Some constraints are environment dependent, are not tested to be working and are [Not covered] {=cat:notCovered .Class label} by this calalog.

<a id="constraints-class"></a>

# Class {=sh:class .class:Constraint label}

> Expects each value to be an instance of a specific class (RDF type) {comment}

---

The class constraint ensures property values are instances of a specific RDF class. This example validates that employee managers must be Person instances.

### Class Demo {=cat:demo/class .cat:Demo ?cat:hasDemo}
Expects `1` {cat:expectedViolations ^^xsd:integer} violation(s): `Point manager at a Person instance` {cat:expectedViolationMessage} violation (InvalidEmployee fails because manager is not a Person)
~~~~~~md {cat:demo}
[ex] <tag:my@example.org,2026:class/>

## Team Directory {=ex:EmployeeTestShape .sh:NodeShape  label}

We are the staff directory of a twelve-person bookkeeping firm. Every [employee] {+member ?sh:targetObjectsOf} on file reports to a **manager** {+#managerClass ?sh:property sh:name} — and that manager must be a real person, because somebody once typed "Robot" as a placeholder and it stuck.

**Point manager at a Person instance — got {$value}.** {=#managerClass .sh:PropertyShape sh:message}
The [manager] {+ex:manager ?sh:path} property must point at a record typed as a [Person] {+ex:Person ?sh:class}.

## Test Data {=ex:data .Container}

### Valid Employee {=ex:ValidEmployee ?member}
Our records show [john] {+ex:john ?ex:manager .ex:Person} as the manager — a real person, passes.

### Invalid Employee {=ex:InvalidEmployee ?member}
Our records show [robot] {+ex:robot ?ex:manager .ex:Robot} as the manager — the placeholder that started all this, fails.
~~~~~~

~~~~~~json {cat:extractedPOJO}
{
    "ex:EmployeeTestShape": {
        "ex:ValidEmployee": {
            "manager": "tag:my@example.org,2026:class/john"
        }
    }
}
~~~~~~

---

## 📝 MDLD Syntax Patterns

~~~~~~md
[ex] <tag:catalog,2026:ex/>


# Shape Name {=ex:ShapeName .sh:NodeShape label}

Every [instance] {+ex:Class ?sh:targetClass} has a **property** {+#prop ?sh:property sh:name}.

# Property {=#prop .sh:PropertyShape sh:name}

Our [value] {+ex:propertyName ?sh:path} must be an instance of [Class] {+ex:Class ?sh:class}.

~~~~~~

**Use for:** Type safety, referential integrity, data quality

**Important:**
- Works with IRI values only (use nodeKind for literals)
- Class must be defined in ontology
- Combine with minCount for required properties

---

## 🔧 Implementation Guidelines

**When to use:** Ensure property values have correct RDF types

**Best practices:**
- Define classes in ontology first
- Use descriptive class names
- Combine with minCount for required properties

**Common pitfalls:**
- ❌ Using on literal values (use nodeKind instead)
- ❌ Forgetting to define the class
- ❌ Not combining with minCount for required properties

<a id="constraints-datatype"></a>

# Data Type {=sh:datatype .class:Constraint label}

> Expects a literal value to have certain datatype {comment}

---

The datatype constraint ensures literal values have the correct datatype. This example validates that product prices must be decimal values.

### Data Type Demo {=cat:demo/datatype .cat:Demo ?cat:hasDemo}
Expects `1` {cat:expectedViolations ^^xsd:integer} violation(s): `Set price to a decimal` {cat:expectedViolationMessage} violation (InvalidProduct fails because price is string, not decimal)

~~~~~~md {cat:demo}
[ex] <tag:my@example.org,2026:datatype/>

## Product Catalog {=ex:ProductTestShape .sh:NodeShape sh:name}

We are the catalog for a small hardware store. Every product we stock — [Valid Product] {+ex:ValidProduct ?sh:targetNode} and the [Invalid Product] {+ex:InvalidProduct ?sh:targetNode} — must carry a **price** {+#priceDecimal ?sh:property sh:name} that is a real number, not a string that merely looks like one.

## Set price to a decimal — got {$value} at {$path}. {=#priceDecimal .sh:PropertyShape sh:message}
Our [price] {+ex:price ?sh:path} must be typed as [decimal] {+xsd:decimal ?sh:datatype}.

## Test Data {=ex:data .Container}

### Valid Product {=ex:ValidProduct ?member}
Priced at [29.99] {ex:price ^^xsd:decimal} — a real decimal, passes.

### Invalid Product {=ex:InvalidProduct ?member}
Priced at [29.99] {ex:price ^^xsd:string} — same digits, wrong type, fails.
~~~~~~

~~~~~~json {cat:extractedPOJO}
{
    "ex:ProductTestShape": {
        "ex:ValidProduct": {
            "price": 29.99
        }
    }
}
~~~~~~

---

## 📝 MDLD Syntax Patterns

~~~~~~md
[ex] <tag:catalog,2026:ex/>


# Shape Name {=ex:ShapeName .sh:NodeShape label}

Every [instance] {+ex:Class ?sh:targetClass} has a **property** {+#prop ?sh:property sh:name}.

# Property {=#prop .sh:PropertyShape sh:name}

Our [value] {+ex:propertyName ?sh:path} must be a [value] {+xsd:string ?sh:datatype} — datatype shown here as xsd:string, swap for any XSD type.

~~~~~~

**Use for:** Type safety, data quality, calculations

**Important:**
- Works with literal values only (use nodeKind for IRIs)
- Common datatypes: xsd:string, xsd:integer, xsd:decimal, xsd:boolean, xsd:date
- Combine with minCount for required properties

---

## 🔧 Implementation Guidelines

**When to use:** Ensure literal values have correct datatypes

**Best practices:**
- Use appropriate datatypes (decimal for money, integer for counts)
- Combine with minCount for required properties

**Common pitfalls:**
- ❌ Using on IRI values (use nodeKind instead)
- ❌ Forgetting to specify the datatype prefix
- ❌ Not combining with minCount for required properties

<a id="constraints-nodekind"></a>

# Node Kind {=sh:nodeKind .class:Constraint label}

> Expects a node to be of a specific kind (blank node, IRI, or literal) {comment}

---

The nodeKind constraint expects a node to be of a specific kind (blank node, IRI, or literal). This example validates that content must be literal and references must be IRIs.

### Node Kind Demo {=cat:demo/nodekind .cat:Demo ?cat:hasDemo}
Expects `2` {cat:expectedViolations ^^xsd:integer} violation(s): `Set content to a literal value` {cat:expectedViolationMessage}, `Point reference at an IRI` {cat:expectedViolationMessage} violations (InvalidDocument fails twice: content is IRI not literal, reference is text not IRI)
~~~~~~md {cat:demo}
[ex] <tag:my@example.org,2026:nodekind/>

## Filing Cabinet {=ex:DocumentTestShape .sh:NodeShape  label}

We keep two documents on file — [Valid Document] {+ex:ValidDocument ?sh:targetNode} and [Invalid Document] {+ex:InvalidDocument ?sh:targetNode} — each carrying literal **content** {+#contentLiteral ?sh:property sh:name} and an IRI **reference** {+#referenceIRI ?sh:property sh:name}.

## Set content to a literal value. {=#contentLiteral .sh:PropertyShape sh:message}
Our [content] {+ex:content ?sh:path} must be typed as a [Literal] {+sh:Literal ?sh:nodeKind} — text, not a link.

## Point reference at an IRI. {=#referenceIRI .sh:PropertyShape sh:message}
Our [reference] {+ex:reference ?sh:path} must be an [IRI] {+sh:IRI ?sh:nodeKind} — a link, not a string.

## Test Data {=ex:data .Container}

### Valid Document {=ex:ValidDocument ?member}
Our copy holds [text] {ex:content} as content and links out to <https://example.org> {?ex:reference}.

### Invalid Document {=ex:InvalidDocument ?member}
This filing is backwards: content is <https://example.org> {?ex:content} — a link where text belongs — and reference is [text] {ex:reference} — text where a link belongs.
~~~~~~

~~~~~~json {cat:extractedPOJO}
{
    "ex:DocumentTestShape": {
        "ex:ValidDocument": {
            "content": "text",
            "reference": "https://example.org"
        }
    }
}
~~~~~~

---

## 📝 MDLD Syntax Patterns

~~~~~~md
[ex] <tag:catalog,2026:ex/>


# Shape Name {=ex:ShapeName .sh:NodeShape label}

Every [instance] {+ex:Class ?sh:targetClass} has a **property** {+#prop ?sh:property sh:name}.

# Property {=#prop .sh:PropertyShape sh:name}

Our [value] {+ex:propertyName ?sh:path} must be a [IRI] {+sh:IRI ?sh:nodeKind}.

~~~~~~

**Use for:** Type safety, IRI vs literal validation

**Important:**
- MDLD doesn't produce blank nodes (focus on IRI/Literal)
- IRI values use `<URL> {?property}` syntax
- Literal values use `[text] {property}` syntax
- Use datatype constraint for literal types, class for IRI types

---

## 🔧 Implementation Guidelines

**When to use:** Ensure references are IRIs, content is literal

**Best practices:**
- Use correct syntax for IRI vs literal
- Combine with datatype for literal types, class for IRI types

**Common pitfalls:**
- ❌ Wrong syntax for IRI vs literal
- ❌ Confusing with datatype (nodeKind for IRI/Literal, datatype for literal types)

<a id="constraints-count"></a>

# Min Count {=sh:minCount .class:Constraint label}

> Specifies the minimum number of values a property must have {comment}

# Max Count {=sh:maxCount .class:Constraint label}

> Specifies the maximum number of values a property can have {comment}

---

Count constraints specify the minimum and maximum number of values a property must have. This example validates that email must be exactly one value.

### Count Demo {=cat:demo/count .cat:Demo ?cat:hasDemo}
Expects `1` {cat:expectedViolations ^^xsd:integer} violation(s): `Adjust to exactly one email` {cat:expectedViolationMessage} violation (InvalidPerson fails because it has two emails instead of one)
~~~~~~md {cat:demo}
[ex] <tag:my@example.org,2026:count/>

## Member Directory {=ex:PersonTestShape .sh:NodeShape  sh:name}

We publish a member directory where every [member] {+member ?sh:targetObjectsOf} lists exactly one **email** {+#emailExact ?sh:property sh:name} — one address per person, no duplicates, no gaps.

## Adjust to exactly one email — add if missing, remove extras. {=#emailExact .sh:PropertyShape sh:message}
Each [email] {+ex:email ?sh:path} must appear exactly [1] {sh:minCount sh:maxCount ^^xsd:integer} time.

## Test Data {=ex:data .Container}

### Valid Person {=ex:ValidPerson ?member}
Reachable at [work@example.com] {ex:email}.

### Invalid Person {=ex:InvalidPerson ?member}
We hold two addresses for this member — [work@example.com] {ex:email} and [personal@example.com] {ex:email} — which breaks the one-email rule.
~~~~~~

~~~~~~json {cat:extractedPOJO}
{
    "ex:PersonTestShape": {
        "ex:ValidPerson": {
            "email": "work@example.com"
        }
    }
}
~~~~~~

---

## 📝 MDLD Syntax Patterns

~~~~~~md
[ex] <tag:catalog,2026:ex/>


# Shape Name {=ex:ShapeName .sh:NodeShape label}

Every [instance] {+ex:Class ?sh:targetClass} has a **property** {+#prop ?sh:property sh:name}.

# Property {=#prop .sh:PropertyShape sh:name}

Our [value] {+ex:propertyName ?sh:path} must have at least [1] {sh:minCount ^^xsd:integer} and at most [3] {sh:maxCount ^^xsd:integer} values.

~~~~~~

**Use for:** Required properties, single-valued properties, multi-valued limits

**Important:**
- Use minCount alone for "at least X values"
- Use maxCount alone for "at most X values"
- Use both with same value for "exactly X values"
- Empty properties fail minCount validation

---

## 🔧 Implementation Guidelines

**When to use:** Ensure property has correct number of values

**Best practices:**
- Use minCount: 1 for required properties
- Use both minCount and maxCount: 1 for single-valued properties

**Common pitfalls:**
- ❌ Forgetting to specify the datatype ^^xsd:integer
- ❌ Using negative values for counts
- ❌ Confusing minCount with maxCount

<a id="constraints-range"></a>

# Range Constraints

## Minimum Inclusive {=sh:minInclusive .class:Constraint label}
> Specifies the minimum inclusive value for range constraints {comment}

## Maximum Inclusive {=sh:maxInclusive .class:Constraint label}
> Specifies the maximum inclusive value for range constraints {comment}

## Minimum Exclusive {=sh:minExclusive .class:Constraint label}
> Specifies the minimum exclusive value for range constraints {comment}

## Maximum Exclusive {=sh:maxExclusive .class:Constraint label}
> Specifies the maximum exclusive value for range constraints {comment}

---

Range constraints specify minimum and maximum values for numeric or date properties. This example validates that product prices must be between 10 and 100 inclusive.

### Range Demo {=cat:demo/range .cat:Demo ?cat:hasDemo}
Expects `1` {cat:expectedViolations ^^xsd:integer} violation(s): `Set price between 10 and 100 inclusive` {cat:expectedViolationMessage} violation (InvalidProduct fails because price is 5, below the minimum of 10)
~~~~~~md {cat:demo}
[ex] <tag:my@example.org,2026:range/>

## Print Shop Price List {=ex:ProductTestShape .sh:NodeShape label}

We are the price list for a small print shop. Every [product] {+member ?sh:targetObjectsOf} we sell must carry a **price** {+#priceRange ?sh:property sh:name} that makes business sense — nobody buys a banner for five cents or five thousand dollars.

## Set price between 10 and 100 inclusive. {=#priceRange .sh:PropertyShape sh:message}
Our [price] {+ex:price ?sh:path} must be at least [10] {sh:minInclusive ^^xsd:decimal} and at most [100] {sh:maxInclusive ^^xsd:decimal}.

## Test Data {=ex:data .Container}

### Valid Product {=ex:ValidProduct ?member}
A banner at [50] {ex:price ^^xsd:decimal} — comfortably in range.

### Invalid Product {=ex:InvalidProduct ?member}
A yard sign at [5] {ex:price ^^xsd:decimal} — below our ten-dollar floor, fails.
~~~~~~

~~~~~~json {cat:extractedPOJO}
{
    "ex:ProductTestShape": {
        "ex:ValidProduct": {
            "price": 50
        }
    }
}
~~~~~~

---

## 📝 MDLD Syntax Patterns

~~~~~~md
[ex] <tag:catalog,2026:ex/>


# Shape Name {=ex:ShapeName .sh:NodeShape label}

Every [instance] {+ex:Class ?sh:targetClass} has a **property** {+#prop ?sh:property sh:name}.

# Property {=#prop .sh:PropertyShape sh:name}

Our [value] {+ex:propertyName ?sh:path} must be at least [0] {sh:minInclusive ^^xsd:integer} and at most [120] {sh:maxInclusive ^^xsd:integer}.

~~~~~~

**Use for:** Price validation, age restrictions, date validation, numeric ranges

**Important:**
- Works with ordered datatypes (numbers, dates, times)
- Inclusive bounds include boundary values
- Exclusive bounds exclude boundary values
- Use minInclusive for "at least X", maxInclusive for "at most X"

---

## 🔧 Implementation Guidelines

**When to use:** Values must be within numeric or date bounds

**Best practices:**
- Use inclusive bounds for "at least/at most"
- Use exclusive bounds for "greater than/less than"
- Test with boundary values

**Common pitfalls:**
- ❌ Using wrong inclusive/exclusive bound
- ❌ Forgetting to specify the datatype
- ❌ Confusing inclusive with exclusive bounds

<a id="constraints-comparison"></a>

# Comparison Constraints {=sh:lessThan .class:ComparisonConstraint label}

> Validates property values against reference nodes using comparison operators {comment}

Also provides [Less than or equals] {+sh:lessThanOrEquals .class:ComparisonConstraint label} and [Equals] {+sh:equals .class:ComparisonConstraint label} constraints.

---

Comparison constraints validate property values against reference nodes using comparison operators. This example validates that order dates must be before shipping dates.

### Comparison Demo {=cat:demo/comparison .cat:Demo ?cat:hasDemo}
Expects `1` {cat:expectedViolations ^^xsd:integer} violation(s): `Set order date before shipping date` {cat:expectedViolationMessage} violation (InvalidOrder fails because order date is after shipping date)
~~~~~~md {cat:demo}
[ex] <tag:my@example.org,2026:comparison/>

## Bakery Order Book {=ex:OrderTestShape .sh:NodeShape  label}

We keep the order book for a neighborhood bakery. Every [order] {+member ?sh:targetObjectsOf} must record its order date before shipping date, kept as [orderDate] {+#orderDateRule ?sh:property sh:name} — you cannot ship a cake before you bake the order.

## Set order date before shipping date. {=#orderDateRule .sh:PropertyShape sh:message}
Our [order date] {+ex:orderDate ?sh:path} must come before the [shipping date] {+ex:shippingDate ?sh:lessThan}.

## Test Data {=ex:data .Container}

### Valid Order {=ex:ValidOrder ?member}
Ordered [2024-06-15] {ex:orderDate ^^xsd:date}, ships [2024-06-20] {ex:shippingDate ^^xsd:date} — five days to decorate, passes.

### Invalid Order {=ex:InvalidOrder ?member}
Ordered [2024-06-25] {ex:orderDate ^^xsd:date} but supposedly ships [2024-06-20] {ex:shippingDate ^^xsd:date} — shipped before it was ordered, fails.
~~~~~~

~~~~~~json {cat:extractedPOJO}
{
    "ex:OrderTestShape": {
        "ex:ValidOrder": {
            "orderDate": "2024-06-15T00:00:00.000Z"
        }
    }
}
~~~~~~

---

## 📝 MDLD Syntax Patterns

~~~~~~md
[ex] <tag:catalog,2026:ex/>


# Shape Name {=ex:ShapeName .sh:NodeShape label}

Every [instance] {+ex:Class ?sh:targetClass} has a **property** {+#prop ?sh:property sh:name}.

# Property {=#prop .sh:PropertyShape sh:name}

Our [value] {+ex:propertyName ?sh:path} must be [below] {+ex:reference ?sh:lessThan} the reference value.

~~~~~~

**Use for:** Date validation, version control, business rules, ordering constraints

**Important:**
- Works with comparable values (dates, numbers, strings)
- Compares values within the same node
- Use lessThan for strict ordering, lessThanOrEquals for inclusive, equals for exact matching
- Both properties must be present

---

## 🔧 Implementation Guidelines

**When to use:** Enforce ordering constraints between properties

**Best practices:**
- Ensure compatible datatypes
- Test with boundary values

**Common pitfalls:**
- ❌ Comparing incompatible datatypes
- ❌ Forgetting both properties must be present
- ❌ Using wrong comparison operator

<a id="constraints-disjoint"></a>

# Disjoint {=sh:disjoint .class:DisjointConstraint label}

> Ensures that values of a property are disjoint with values of another property {comment}

---

The disjoint constraint ensures that values of a property are disjoint with values of another property. This example validates that preferred labels must be different from alternative labels.

### Disjoint Demo {=cat:demo/disjoint .cat:Demo ?cat:hasDemo}
Expects `1` {cat:expectedViolations ^^xsd:integer} violation(s): `Change preferred labels to differ from alternative labels` {cat:expectedViolationMessage} violation (Germany fails because preferred and alternative labels are the same)
~~~~~~md {cat:demo}
[ex] <tag:my@example.org,2026:disjoint/>

## Archive Tag Shape {=ex:DisjointExampleShape .sh:NodeShape label}

We catalog exhibits for a small natural-history museum. Every [item] {+member ?sh:targetObjectsOf} gets a preferred label, kept as [prefLabel] {+#disjointRule ?sh:property sh:name}, and any **alternative labels** {+ex:altLabel ?sh:disjoint} it is also known by — but an alternative can't just repeat the preferred one.

## Change preferred labels to differ from alternative labels. {=#disjointRule .sh:PropertyShape sh:message}
Our [preferred labels] {+ex:prefLabel ?sh:path} must never overlap with the [alternative labels] {+ex:altLabel ?sh:disjoint}.

## Test Data {=ex:data .Container}

### Valid Case {=ex:USA ?member}
Labeled [USA] {ex:prefLabel} officially, [United States] {ex:altLabel} informally — different words, passes.

### Invalid Case {=ex:Germany ?member}
Labeled [Germany] {ex:prefLabel} and also [Germany] {ex:altLabel} — the same word twice, fails.
~~~~~~

~~~~~~json {cat:extractedPOJO}
{
    "ex:DisjointExampleShape": {
        "ex:USA": {
            "prefLabel": "USA"
        }
    }
}
~~~~~~

---

## 📝 MDLD Syntax Patterns

~~~~~~md
[ex] <tag:catalog,2026:ex/>


# Shape Name {=ex:ShapeName .sh:NodeShape label}

Every [instance] {+ex:Class ?sh:targetClass} has a **property** {+#prop ?sh:property sh:name}.

# Property {=#prop .sh:PropertyShape sh:name}

Our [value] {+ex:propertyName ?sh:path} must be [disjoint] {+ex:otherProperty ?sh:disjoint} from the other property's values.

~~~~~~

**Use for:** Label validation, category separation, mutually exclusive attributes

**Important:**
- Prevents any value from appearing in both properties
- Works with both literal values and IRIs
- Both properties must be present

---

## 🔧 Implementation Guidelines

**When to use:** Properties must not share values

**Best practices:**
- Use for mutually exclusive properties
- Test with overlapping and non-overlapping values

**Common pitfalls:**
- ❌ Using disjoint when properties should be related
- ❌ Forgetting both properties must be present

<a id="constraints-not"></a>

# NOT Constraint {=sh:not .class:LogicalConstraint label}

> Requires value nodes to NOT conform to a given shape {comment}

---

The NOT constraint requires value nodes to NOT conform to a given shape. This example validates that users cannot have a deleted status.

### NOT Demo {=cat:demo/not .cat:Demo ?cat:hasDemo}
Expects `1` {cat:expectedViolations ^^xsd:integer} violation (InvalidDeletedUser fails because status is deleted, which conforms to the forbidden shape)
~~~~~~md {cat:demo}
[ex] <tag:my@example.org,2026:not/>

## Gym Roster Shape {=ex:UserStatusShape .sh:NodeShape  label}

We run the member roster for a climbing gym. Every [member] {+member ?sh:targetObjectsOf} on file must never match the forbidden **shape** {+ex:ForbiddenStatusShape ?sh:not} — a deleted account is gone, full stop. Their [status] {+#statusField ?sh:property sh:name} is still recorded on the roster.

**Status field** {=#statusField .sh:PropertyShape} carries the [status] {+ex:status ?sh:path}.

**Forbidden Status Shape** {=ex:ForbiddenStatusShape .sh:NodeShape} marks anyone whose [status] {+ex:status ?sh:path} reads exactly [deleted] {sh:hasValue}.

## Test Data {=ex:data .Container}

### Valid User {=ex:ValidActiveUser ?member}
Still climbing — status [active] {ex:status}, passes.

### Invalid User {=ex:InvalidDeletedUser ?member}
Cancelled last month — status [deleted] {ex:status}, matches the forbidden shape, fails.
~~~~~~

~~~~~~json {cat:extractedPOJO}
{
    "ex:UserStatusShape": {
        "ex:ValidActiveUser": {
            "status": "active"
        }
    }
}
~~~~~~

---

## 📝 MDLD Syntax Patterns

~~~~~~md
[ex] <tag:catalog,2026:ex/>


[Shape] {=ex:Shape .sh:NodeShape} must not conform to [Forbidden Shape] {+ex:ForbiddenShape ?sh:not}.
~~~~~~

**Use for:** Forbidden values, exclusion patterns, business rule negation

**Important:**
- Forbidden shape defines pattern to reject
- Nodes not matching forbidden shape pass automatically
- Can be used with PropertyShape and NodeShape

---

## 🔧 Implementation Guidelines

**When to use:** Certain values must be explicitly prohibited

**Best practices:**
- Keep forbidden shapes simple
- Use descriptive names for forbidden shapes

**Common pitfalls:**
- ❌ Creating circular dependencies
- ❌ Making forbidden shapes too complex

<a id="constraints-and"></a>

# AND Constraint {=sh:and .class:LogicalConstraint label}

> Requires all constraints in the list to be satisfied {comment}

---

The AND constraint requires all specified constraints to be satisfied. This example validates that products must have both a price and a category.

### AND Demo {=cat:demo/and .cat:Demo ?cat:hasDemo}
Expects `1` {cat:expectedViolations ^^xsd:integer} violation(s): `Add price and category` {cat:expectedViolationMessage} violation (MissingPriceProduct fails because it lacks price)
~~~~~~md {cat:demo}
[ex] <tag:my@example.org,2026:and/>

## Vendor Sign-up Shape {=ex:ProductValidationShape .sh:NodeShape label}

We run vendor sign-up for a weekend farmers market. Every [vendor] {+member ?sh:targetObjectsOf} must satisfy **Add price and category to the product** {sh:message} — an application without both isn't an application.

**Constraints List** {=ex:and-l1 ?sh:and .rdf:List}: [Price Required] {+ex:priceRequired ?rdf:first}, then [followed] {=ex:and-l2 ?rdf:rest} by [Category Required] {+ex:categoryRequired ?rdf:first} and [nil] {+rdf:nil ?rdf:rest}. {=}

**Price Required** {=ex:priceRequired .sh:PropertyShape} ensures the stall [price] {+ex:price ?sh:path} — filed on the card as [price] {=ex:priceRequired sh:name} — has at least [1] {sh:minCount ^^xsd:integer} value.

**Category Required** {=ex:categoryRequired .sh:PropertyShape} ensures the stall [category] {+ex:category ?sh:path} — filed on the card as [category] {=ex:categoryRequired sh:name} — has at least [1] {sh:minCount ^^xsd:integer} value.

## Test Data {=ex:data .Container}

### Valid Product {=ex:ValidProduct ?member}
Selling jars at [7] {ex:price ^^xsd:integer} dollars from the [preserves] {ex:category} stall — both boxes ticked, passes.

### Missing Price Product {=ex:MissingPriceProduct ?member}
Selling from the [baked goods] {ex:category} stall but never listed a [price] {ex:note} — half an application, fails.
~~~~~~

~~~~~~json {cat:extractedPOJO}
{
    "ex:ProductValidationShape": {
        "ex:ValidProduct": {
            "price": 7,
            "category": "preserves"
        }
    }
}
~~~~~~

---

## 📝 MDLD Syntax Patterns

~~~~~~md
[ex] <tag:catalog,2026:ex/>


[Constraints List] {=ex:and-list ?sh:and .rdf:List}: [First] {=ex:first ?rdf:first}, then [rest] {=ex:and-l2 ?rdf:rest} followed by [Second] {+ex:second ?rdf:first} and [nil] {+rdf:nil ?rdf:rest}. {=}
~~~~~~

**Use for:** Multi-property validation, cross-field validation, business rule combinations

**Important:**
- Uses RDF list syntax (rdf:first, rdf:rest, rdf:nil)
- All constraints in list must be satisfied
- Use unique list identifiers (and-l1, and-l2)
- Always reset subject with {=} after list definition

---

## 🔧 Implementation Guidelines

**When to use:** Multiple conditions must all pass

**Best practices:**
- Keep list short (2-3 constraints)
- Test each constraint individually first

**Common pitfalls:**
- ❌ Forgetting subject reset {=} after list
- ❌ Reusing list identifiers causing collisions

<a id="constraints-or"></a>

# OR Constraint {=sh:or .class:LogicalConstraint label}

> Requires at least one constraint in the list to be satisfied {comment}

---

The OR constraint requires at least one of the specified constraints to be satisfied. This example validates that a contact must be either an email (contains @) or a phone number (contains -).

### OR Demo {=cat:demo/or .cat:Demo ?cat:hasDemo}
Expects `1` {cat:expectedViolations ^^xsd:integer} violation(s): `Add an email or phone contact` {cat:expectedViolationMessage} violation (InvalidContact fails because it matches neither email nor phone pattern)
~~~~~~md {cat:demo}
[ex] <tag:my@example.org,2026:or/>

## Dog-Walking Contact Card {=ex:ContactValidationShape .sh:NodeShape label}

We are the contact card for a dog-walking service. Every [client] {+member ?sh:targetObjectsOf} must leave us **Add an email or phone contact** {sh:message} — an email address or a phone number, whichever they prefer, but at least one way to reach them.

**Options List** {=ex:or-l1 ?sh:or .rdf:List}: [Email Contact] {+ex:emailContact ?rdf:first}, then [followed] {=ex:or-l2 ?rdf:rest} by [Phone Contact] {+ex:phoneContact ?rdf:first} and [nil] {+rdf:nil ?rdf:rest}. {=}

**Email Contact** {=ex:emailContact .sh:PropertyShape} accepts any [contact] {+ex:contact ?sh:path} — filed on the card as [contact] {=ex:emailContact sh:name} — containing [@] {sh:pattern}.

**Phone Contact** {=ex:phoneContact .sh:PropertyShape} accepts any [contact] {+ex:contact ?sh:path} — also filed as [contact] {=ex:phoneContact sh:name} — containing [-] {sh:pattern}.

## Test Data {=ex:data .Container}

### Valid Email Contact {=ex:ValidEmail ?member}
Reach her at [user@example.com] {ex:contact}.

### Valid Phone Contact {=ex:ValidPhone ?member}
Or text [555-123-4567] {ex:contact} — either channel works.

### Invalid Contact {=ex:InvalidContact ?member}
All we have is [invalid] {ex:contact} — no @, no digits, unreachable, fails.
~~~~~~

~~~~~~json {cat:extractedPOJO}
{
    "ex:ContactValidationShape": {
        "ex:ValidEmail": {
            "contact": "user@example.com"
        },
        "ex:ValidPhone": {
            "contact": "555-123-4567"
        }
    }
}
~~~~~~

---

## 📝 MDLD Syntax Patterns

~~~~~~md
[ex] <tag:catalog,2026:ex/>


[Options List] {=ex:or-l1 ?sh:or .rdf:List}: [First] {+ex:first ?rdf:first}, then [rest] {=ex:or-l2 ?rdf:rest} by [Second] {+ex:second ?rdf:first} and [nil] {+rdf:nil ?rdf:rest}. {=}
~~~~~~

**Use for:** Alternative value formats, optional properties, multiple valid patterns

**Important:**
- Uses RDF list syntax (rdf:first, rdf:rest, rdf:nil)
- At least one constraint in list must be satisfied
- Use unique list identifiers (or-l1, or-l2)
- Always reset subject with {=} after list definition

---

## 🔧 Implementation Guidelines

**When to use:** Multiple valid alternatives exist

**Best practices:**
- Keep list short (2-3 alternatives)
- Test each alternative individually first
- Ensure alternatives are mutually exclusive when appropriate

**Common pitfalls:**
- ❌ Forgetting subject reset {=} after list
- ❌ Reusing list identifiers causing collisions
- ❌ Overlapping alternatives causing ambiguity

<a id="constraints-xone"></a>

# XONE Constraint {=sh:xone .class:LogicalConstraint label}

> Requires exactly one constraint in the list to be satisfied (exclusive OR) {comment}

---

The XONE constraint requires exactly one of the specified constraints to be satisfied. This example validates that a role must be exactly one type (admin or user), not both and not neither.

### XONE Demo {=cat:demo/xone .cat:Demo ?cat:hasDemo}
Expects `1` {cat:expectedViolations ^^xsd:integer} violation(s): `Assign exactly one role type` {cat:expectedViolationMessage} violation (NoRole fails because it matches neither admin nor user)
~~~~~~md {cat:demo}
[ex] <tag:my@example.org,2026:xone/>

## Tool Library Passes {=ex:RoleValidationShape .sh:NodeShape label}

We issue membership passes for a community tool-lending library. Every [member] {+member ?sh:targetObjectsOf} must satisfy **Assign exactly one role type** {sh:message} — admin or regular user, one badge, not two, not none.

**Options List** {=ex:xone-l1 ?sh:xone .rdf:List}: [Admin Role] {+ex:adminRole ?rdf:first}, then [followed] {=ex:xone-l2 ?rdf:rest} by [User Role] {+ex:userRole ?rdf:first} and [nil] {+rdf:nil ?rdf:rest}. {=}

**Admin Role** {=ex:adminRole .sh:PropertyShape} recognizes a [role] {+ex:role ?sh:path} — printed on the pass as [role] {=ex:adminRole sh:name} — of exactly [admin] {sh:hasValue}.

**User Role** {=ex:userRole .sh:PropertyShape} recognizes a [role] {+ex:role ?sh:path} — also printed as [role] {=ex:userRole sh:name} — of exactly [user] {sh:hasValue}.

## Test Data {=ex:data .Container}

### Valid Admin {=ex:ValidAdmin ?member}
Runs the front desk — role [admin] {ex:role}, passes.

### Valid User {=ex:ValidUser ?member}
Borrows drills on weekends — role [user] {ex:role}, passes.

### Invalid - No Role {=ex:NoRole ?member}
Showing up as [guest] {ex:role} — neither badge type, fails.
~~~~~~

~~~~~~json {cat:extractedPOJO}
{
    "ex:RoleValidationShape": {
        "ex:ValidAdmin": {
            "role": "admin"
        },
        "ex:ValidUser": {
            "role": "user"
        }
    }
}
~~~~~~

---

## 📝 MDLD Syntax Patterns

~~~~~~md
[ex] <tag:catalog,2026:ex/>


[Options List] {=ex:xone-l1 ?sh:xone .rdf:List}: [First] {+ex:first ?rdf:first}, then [rest] {=ex:xone-l2 ?rdf:rest} by [Second] {+ex:second ?rdf:first} and [nil] {+rdf:nil ?rdf:rest}. {=}
~~~~~~

**Use for:** Mutually exclusive options, single-choice validation, exclusive categories

**Important:**
- Uses RDF list syntax (rdf:first, rdf:rest, rdf:nil)
- Exactly one constraint in list must be satisfied
- Use unique list identifiers (xone-l1, xone-l2)
- Always reset subject with {=} after list definition

---

## 🔧 Implementation Guidelines

**When to use:** Mutually exclusive alternatives where exactly one must match

**Best practices:**
- Ensure alternatives are truly mutually exclusive
- Test each alternative individually first
- Consider edge cases (no match, multiple matches)

**Common pitfalls:**
- ❌ Forgetting subject reset {=} after list
- ❌ Reusing list identifiers causing collisions
- ❌ Overlapping alternatives causing ambiguous results

<a id="constraints-length"></a>

# Min Length {=sh:minLength .class:Constraint label}
> Specifies the minimum length of string values {comment}

# Max Length {=sh:maxLength .class:Constraint label}
> Specifies the maximum length of string values {comment}

---

Length constraints specify the minimum and maximum length of string values. This example validates that usernames must be between 3 and 20 characters.

### Length Demo {=cat:demo/length .cat:Demo ?cat:hasDemo}
Expects `1` {cat:expectedViolations ^^xsd:integer} violation(s): `Set username length between 3 and 20 characters` {cat:expectedViolationMessage} violation (InvalidUser fails because username is only 2 characters, below the minimum of 3)
~~~~~~md {cat:demo}
[ex] <tag:my@example.org,2026:length/>

## Makerspace Badges {=ex:UserAccountTestShape .sh:NodeShape  label}

We run a neighborhood makerspace, and every [member] {+member ?sh:targetObjectsOf} gets a door badge. The **username** {+#usernameLength ?sh:property sh:name} printed on it must be 3–20 characters — long enough to be distinct, short enough to fit the badge.

## Set username length between 3 and 20 characters. {=#usernameLength .sh:PropertyShape sh:message}
Our [username] {+ex:username ?sh:path} must be at least [3] {sh:minLength ^^xsd:integer} and at most [20] {sh:maxLength ^^xsd:integer} characters.

## Test Data {=ex:data .Container}

### Valid User {=ex:ValidUser ?member}
Badge reads [john_doe] {ex:username} — fits nicely.

### Invalid User {=ex:InvalidUser ?member}
Badge reads [jd] {ex:username} — two letters is not a name, fails.
~~~~~~

~~~~~~json {cat:extractedPOJO}
{
    "ex:UserAccountTestShape": {
        "ex:ValidUser": {
            "username": "john_doe"
        }
    }
}
~~~~~~

---

## 📝 MDLD Syntax Patterns

~~~~~~md
[ex] <tag:catalog,2026:ex/>


# Shape Name {=ex:ShapeName .sh:NodeShape label}

Every [instance] {+ex:Class ?sh:targetClass} has a **property** {+#prop ?sh:property sh:name}.

# Property {=#prop .sh:PropertyShape sh:name}

Our [value] {+ex:propertyName ?sh:path} must have at least [1] {sh:minLength ^^xsd:integer} and at most [100] {sh:maxLength ^^xsd:integer} characters.

~~~~~~

**Use for:** Username validation, password policies, content limits, form validation

**Important:**
- Works with literal string values only
- Length measured in characters, not bytes
- Empty strings have length 0

---

## 🔧 Implementation Guidelines

**When to use:** String length must be controlled

**Best practices:**
- Use reasonable length limits
- Test with boundary values

**Common pitfalls:**
- ❌ Forgetting datatype ^^xsd:integer
- ❌ Using negative values for lengths

<a id="constraints-pattern"></a>

# Pattern {=sh:pattern .class:PatternConstraint label}
> Validates string values against regular expression patterns {comment}

Also may have [Flags] {+sh:flags .class:PatternConstraint label} added.

---

The pattern constraint validates string values against regular expression patterns. This example validates that emails must end with example.com.

### Pattern Demo {=cat:demo/pattern .cat:Demo ?cat:hasDemo}
Expects `1` {cat:expectedViolations ^^xsd:integer} violation: `Change email to end with example.com` {cat:expectedViolationMessage}

~~~~~~md {cat:demo}
[ex] <tag:my@example.org,2026:pattern/>

## Company Signup Sheet {=ex:PatternExampleShape .sh:NodeShape label}

We process sign-ups for a company whose email domain is strictly corporate. Every [employee] {+member ?sh:targetObjectsOf} must give a corporate **email** {+ex:EmailPatternConstraint ?sh:property sh:name} — anything outside our domain doesn't belong in the directory.

**Change email to end with example.com — got {$value}** {=ex:EmailPatternConstraint .sh:PropertyShape sh:message}
Our [email] {+ex:email ?sh:path} must match [example\.com$] {sh:pattern}, case-insensitively via [i] {sh:flags}.

## Test Data {=ex:data .Container}

### Valid Email {=ex:ValidEmail ?member}
[User@example.com] {ex:email} — on-domain, passes.

### Invalid Email {=ex:InvalidEmail ?member}
[user@example.org] {ex:email} — close, but .org isn't us, fails.
~~~~~~

~~~~~~json {cat:extractedPOJO}
{
    "ex:PatternExampleShape": {
        "ex:ValidEmail": {
            "email": "User@example.com"
        }
    }
}
~~~~~~

---

## 📝 MDLD Syntax Patterns

~~~~~~md
[ex] <tag:catalog,2026:ex/>


# Shape Name {=ex:ShapeName .sh:NodeShape label}

Every [instance] {+ex:Class ?sh:targetClass} has a **property** {+#prop ?sh:property sh:name}.

# Property {=#prop .sh:PropertyShape sh:name}

Our [value] {+ex:propertyName ?sh:path} must match [^[a-z][0-9]$] {sh:pattern} with [i] {sh:flags}.

~~~~~~

**Use for:** Email validation, phone number formatting, identifier patterns, URL validation

**Important:**
- Works with literal string values only
- Supports standard regex syntax
- Common flags: i (case-insensitive), m (multiline), s (dotall)
- Empty values automatically pass

---

## 🔧 Implementation Guidelines

**When to use:** Values must match specific format

**Best practices:**
- Use well-tested regex patterns
- Keep patterns simple
- Test with valid and invalid examples

**Common pitfalls:**
- ❌ Using overly complex regex
- ❌ Forgetting pattern only works with strings

<a id="constraints-language"></a>

# Language In {=sh:languageIn .class:StringConstraint label}

> Constrains string literals to have language tags from a specified list {comment}

---

The languageIn constraint constrains string literals to have language tags from a specified list. This example validates that document titles must be in English or French.

### Language Demo {=cat:demo/language .cat:Demo ?cat:hasDemo}
Expects `1` {cat:expectedViolations ^^xsd:integer} violation(s): `Set title language to en or fr` {cat:expectedViolationMessage} violation (GermanDocument fails because title language is de, not in the allowed list)
~~~~~~md {cat:demo}
[ex] <tag:my@example.org,2026:language/>

## Welcome Pack Shape {=ex:MultilingualDocumentShape .sh:NodeShape  label}

We print the welcome pack for a bed-and-breakfast on the Quebec border. Every [document] {+member ?sh:targetObjectsOf} we hand to guests carries a **title** {+#titleLanguage ?sh:property sh:name} in english or french — our two working languages, nothing else.

## Set title language to en or fr. {=#titleLanguage .sh:PropertyShape sh:message}
The [title] {+ex:title ?sh:path} language tag must appear in the **Allowed Languages List** {=ex:lang-l1 ?sh:languageIn .rdf:List}: **en** {rdf:first},  [or] {=ex:lang-l2 ?rdf:rest} **fr** {rdf:first} - [only these 2 languages are allowed] {+rdf:nil ?rdf:rest}. {=}

## Test Data {=ex:data .Container}

### English Document {=ex:EnglishDocument ?member}
Greeted with [Hello World] {ex:title @en} at the door.

### Invalid Document {=ex:GermanDocument ?member}
Greeted with [Hallo Welt] {ex:title @de} — lovely German, but not one of our two languages, fails.
~~~~~~

~~~~~~json {cat:extractedPOJO}
{
    "ex:MultilingualDocumentShape": {
        "ex:EnglishDocument": {
            "title": "Hello World"
        }
    }
}
~~~~~~

---

## 📝 MDLD Syntax Patterns

~~~~~~md
[ex] <tag:catalog,2026:ex/>


[Property] {+ex:propertyName ?sh:path} language tags must be in allowed list.

**Allowed Languages List** {=ex:lang-l1 ?sh:languageIn .rdf:List}: [en] {rdf:first}, then [rest] {=ex:lang-l2 ?rdf:rest} by [fr] {rdf:first} and [nil] {+rdf:nil ?rdf:rest}. {=}
~~~~~~

**Use for:** Multilingual content, regional compliance, content localization

**Important:**
- Uses RDF list syntax (rdf:first, rdf:rest, rdf:nil)
- Only validates language tags if they exist
- Use @lang syntax for language-tagged literals
- Use valid BCP 47 language codes (en, fr, de, etc.)

---

## 🔧 Implementation Guidelines

**When to use:** Content must be in specific languages

**Best practices:**
- Use valid BCP 47 language codes
- Keep language list short

**Common pitfalls:**
- ❌ Forgetting subject reset {=} after list
- ❌ Reusing list identifiers causing collisions

<a id="constraints-uniquelang"></a>

# Unique Languages {=sh:uniqueLang .class:UniqueLanguageConstraint label}

> Ensures that language tags of string literals are unique within a property {comment}

---

The uniqueLang constraint ensures that language tags of string literals are unique within a property. This example validates that document titles cannot have duplicate language tags.

### UniqueLang Demo {=cat:demo/uniqueLang .cat:Demo ?cat:hasDemo}
Expects `1` {cat:expectedViolations ^^xsd:integer} violation(s): `Remove duplicate language tags` {cat:expectedViolationMessage} violation (InvalidDocument fails because it has duplicate @en language tags)
~~~~~~md {cat:demo}
[ex] <tag:my@example.org,2026:uniqueLang/>

## Translation Memory {=ex:UniqueLangExamples .sh:NodeShape label}

We maintain the translation memory for a small publisher. Every [document] {+member ?sh:targetObjectsOf} carries a **language** {+ex:TitleProperty ?sh:property sh:name} tag on its title — and each tag may appear only once per document, or our counts double-count.

## Remove duplicate language tags. {=ex:TitleProperty .sh:PropertyShape sh:message}
Our [title] {+ex:title ?sh:path} values must respect [true] {sh:uniqueLang ^^xsd:boolean} uniqueness.

## Test Data {=ex:data .Container}

### Valid Document {=ex:ValidNode ?member}
One English title [Hello World] {ex:title @en}, one French [Bonjour Monde] {ex:title @fr} — distinct tags, passes.

### Invalid Document {=ex:InvalidNode ?member}
Two English titles — [Hello World] {ex:title @en} and [Hola Mundo] {ex:title @en} — a duplicate @en tag, fails.
~~~~~~

~~~~~~json {cat:extractedPOJO}
{
    "ex:UniqueLangExamples": {
        "ex:ValidNode": {
            "language": [
                "Hello World",
                "Bonjour Monde"
            ]
        }
    }
}
~~~~~~

---

## 📝 MDLD Syntax Patterns

~~~~~~md
[ex] <tag:catalog,2026:ex/>


# Shape Name {=ex:ShapeName .sh:NodeShape label}

Every [instance] {+ex:Class ?sh:targetClass} has a **property** {+#prop ?sh:property sh:name}.

# Property {=#prop .sh:PropertyShape sh:name}

Our [value] {+ex:propertyName ?sh:path} values have [unique language tags] {sh:uniqueLang ^^xsd:boolean}.

~~~~~~

**Use for:** Multilingual content, translation management, content localization

**Important:**
- Only applies to language-tagged string literals
- Prevents duplicate language tags within same property
- Use @lang syntax for language-tagged literals

---

## 🔧 Implementation Guidelines

**When to use:** Prevent duplicate language entries

**Best practices:**
- Use with language-tagged string literals
- Combine with languageIn for complete validation

**Common pitfalls:**
- ❌ Using uniqueLang on non-language-tagged literals
- ❌ Forgetting to use @lang syntax

<a id="constraints-hasvalue"></a>

# Has Value {=sh:hasValue .class:Constraint label}

> Requires a property to have exactly this specific value {comment}

---

The hasValue constraint requires a property to have exactly a specific value. This example validates that server status must be exactly "active".

### Has Value Demo {=cat:demo/hasvalue .cat:Demo ?cat:hasDemo}
Expects `1` {cat:expectedViolations ^^xsd:integer} violation(s): `Set status to active` {cat:expectedViolationMessage} violation (BackupServer fails because status is standby, not active)
~~~~~~md {cat:demo}
[ex] <tag:my@example.org,2026:hasvalue/>

## Server Room Board {=ex:SystemsStatus .sh:NodeShape label}

We keep the status board in the server room of a small hosting outfit. Every [machine] {+member ?sh:targetObjectsOf} must report an **status** {+#statusRequired ?sh:property sh:name} of exactly one thing: [active] {sh:hasValue ^^xsd:string}. Standby is not active.

## Set status to active. {=#statusRequired .sh:PropertyShape sh:message}
Our [status] {+ex:status ?sh:path} must read exactly [active] {sh:hasValue ^^xsd:string}.

## Test Data {=ex:data .Container}

### Valid Server {=ex:MainServer ?member}
Serving traffic — status [active] {ex:status}, passes.

### Invalid Server {=ex:BackupServer ?member}
Warming spares — status [standby] {ex:status}, not active, fails.
~~~~~~

~~~~~~json {cat:extractedPOJO}
{
    "ex:SystemsStatus": {
        "ex:MainServer": {
            "status": "active"
        }
    }
}
~~~~~~

---

## 📝 MDLD Syntax Patterns

~~~~~~md
[ex] <tag:catalog,2026:ex/>


# Shape Name {=ex:ShapeName .sh:NodeShape label}

Every [instance] {+ex:Class ?sh:targetClass} has a **property** {+#prop ?sh:property sh:name}.

# Property {=#prop .sh:PropertyShape sh:name}

Our [value] {+ex:propertyName ?sh:path} must be exactly [active] {sh:hasValue "active"}.

~~~~~~

**Use for:** Fixed status fields, required constants, environment flags, system identifiers

**Important:**
- Requires exact match, no partial matches
- Works with both literal values and IRIs
- Property must have the value (use minCount for required properties)
- Often used with NOT constraint to forbid specific values

---

## 🔧 Implementation Guidelines

**When to use:** Property must have a specific constant value

**Best practices:**
- Use for fixed, unchanging values
- Combine with NOT to forbid specific values

**Common pitfalls:**
- ❌ Using hasValue for variable values
- ❌ Forgetting hasValue requires exact match
- ❌ Not combining with minCount for required properties

<a id="constraints-node"></a>

# Node {=sh:node .class:NodeConstraint label}
> Requires property values to conform to a specific node shape {comment}

The node constraint requires property values to conform to a specific node shape. This example validates that employee addresses must conform to an AddressShape with minimum street length.

### Node Demo {=cat:demo/node .cat:Demo ?cat:hasDemo}
Expects `1` {cat:expectedViolations ^^xsd:integer} violation (InvalidEmployee fails because address doesn't conform to AddressShape - street is too short)
~~~~~~md {cat:demo}
[ex] <tag:my@example.org,2026:node/>

## Property Management Ledger {=ex:Employees .sh:NodeShape  label}

We manage rental units for a small landlord. Every [lease] {+member ?sh:targetObjectsOf} must carry a **address** {+#addressRule ?sh:property sh:name} that is itself a proper address record — not a stub, not a placeholder.

**Add a valid address to the employee** {=#addressRule .sh:PropertyShape sh:message}
Our [address] {+ex:address ?sh:path} must conform to the [Address Shape] {+ex:AddressShape ?sh:node}.

**Address Shape** {=ex:AddressShape .sh:NodeShape} requires the [street] {+ex:street ?sh:path} to have at least [5] {sh:minLength ^^xsd:integer} characters — "St" is not a street.

## Test Data {=ex:data .Container}

### Valid Employee {=ex:ValidEmployee ?member}
Leased at [Valid Address] {=ex:ValidAddress .ex:Address ?ex:address}, street [Main Street] {ex:street} — a real address, passes.

### Invalid Employee {=ex:InvalidEmployee ?member}
Leased at [Short Address] {=ex:ShortAddress .ex:Address ?ex:address}, street [St] {ex:street} — two letters is not an address, fails.
~~~~~~

~~~~~~json {cat:extractedPOJO}
{
    "ex:Employees": {
        "ex:ValidEmployee": {
            "address": {
                "street": "Main Street"
            }
        }
    }
}
~~~~~~

---

## 📝 MDLD Syntax Patterns

~~~~~~md
[ex] <tag:catalog,2026:ex/>


# Shape Name {=ex:ShapeName .sh:NodeShape label}

Every [instance] {+ex:Class ?sh:targetClass} has a **property** {+#prop ?sh:property sh:name}.

# Property {=#prop .sh:PropertyShape sh:name}

Our [value] {+ex:propertyName ?sh:path} must conform to [the nested shape] {+ex:NestedShape ?sh:node}.

~~~~~~

**Use for:** Nested object validation, complex data models, structural integrity

**Important:**
- Only applies to node values (IRIs/blank nodes), not literal values
- Referenced shape must be defined in ontology
- Enables validation of complex nested objects

---

## 🔧 Implementation Guidelines

**When to use:** Property values are complex objects

**Best practices:**
- Define referenced shapes clearly
- Use descriptive shape names

**Common pitfalls:**
- ❌ Forgetting node only applies to nodes, not literals
- ❌ Not defining the referenced shape
- ❌ Confusing node with class constraint (node for structure, class for type)

<a id="constraints-in"></a>

# Value Enumeration {=sh:in .class:PresenceConstraint label}

> Constrains property values to be within a specified list of allowed values {comment}

The in constraint constrains property values to be within a specified list of allowed values. This example validates that status must be either "Active" or "Inactive".

### In Demo {=cat:demo/in .cat:Demo ?cat:hasDemo}
Expects `1` {cat:expectedViolations ^^xsd:integer} violation(s): `Set status to Active or Inactive` {cat:expectedViolationMessage} violation (InvalidStatusEmployee fails because status is Pending, not in the allowed list)
~~~~~~md {cat:demo}
[ex] <tag:my@example.org,2026:in/>

## Membership Roster {=ex:EmployeesStatus .sh:NodeShape  label}

We keep the membership roster for a small gym. Every [member] {+member ?sh:targetObjectsOf} must report a **status** {+#allowedStatus ?sh:property sh:name} drawn from exactly two values — nothing in between.

## Set status to Active or Inactive. {=#allowedStatus .sh:PropertyShape sh:message}
Our [status] {+ex:status ?sh:path} must be one of the values in the **Allowed Values List** {=ex:in-l1 ?sh:in .rdf:List}: **Active** {+ex:Active ?rdf:first} [or] {=ex:in-l2 ?rdf:rest} **Inactive** {+ex:Inactive ?rdf:first} - [only] {+rdf:nil ?rdf:rest} these 2 values are allowed.

## Test Data {=ex:data .Container}

### Valid Employee {=ex:ValidEmployee ?member}
Currently [Active] {+ex:Active ?ex:status} — training three times a week.

### Invalid Employee {=ex:InvalidStatusEmployee ?member}
Marked [Pending] {+ex:Pending ?ex:status} — we have no pending membership, fails.
~~~~~~

~~~~~~json {cat:extractedPOJO}
{
    "ex:EmployeesStatus": {
        "ex:ValidEmployee": {
            "status": "tag:my@example.org,2026:in/Active"
        }
    }
}
~~~~~~

---

## 📝 MDLD Syntax Patterns

~~~~~~md
[ex] <tag:catalog,2026:ex/>


[Property] {+ex:propertyName ?sh:path} must be in allowed list.

**Allowed List** {=ex:in-l1 ?sh:in .rdf:List}: [First] {+ex:first ?rdf:first}, then [rest] {=ex:in-l2 ?rdf:rest} by [Second] {+ex:second ?rdf:first} and [nil] {+rdf:nil ?rdf:rest}. {=}
~~~~~~

**Use for:** Controlled vocabularies, status codes, enumeration validation, category validation

**Important:**
- Uses RDF list syntax (rdf:first, rdf:rest, rdf:nil)
- Only validates values if property exists
- Use minCount to check for required properties
- Always reset subject with {=} after list definition

---

## 🔧 Implementation Guidelines

**When to use:** Values must be from a predefined set

**Best practices:**
- Keep list short for maintainability
- Combine with minCount for required properties

**Common pitfalls:**
- ❌ Forgetting subject reset {=} after list
- ❌ Reusing list identifiers causing collisions
- ❌ Not combining with minCount for required properties

<a id="constraints-qualifiedcount"></a>

# Minimum Qualified Count {=sh:qualifiedMinCount .class:QualifiedConstraint label}

> Applies count constraints only to values that meet additional shape criteria {comment}

And it's opposite boundary - [Maximum Qualified Count] {=sh:qualifiedMaxCount .class:QualifiedConstraint label}

Qualified count constraints apply count constraints only to values that meet additional shape criteria. This example validates that employees must have exactly one work email (matching the WorkEmailShape pattern).

### Qualified Demo {=cat:demo/qualified .cat:Demo ?cat:hasDemo}
Expects `1` {cat:expectedViolations ^^xsd:integer} violation(s): `Add exactly one work email` {cat:expectedViolationMessage} violation (NoWorkEmployee fails because it has 0 work emails - the email doesn't match the WorkEmailShape pattern)
~~~~~~md {cat:demo}
[ex] <tag:my@example.org,2026:qualified/>

## Staff Directory {=ex:Employees .sh:NodeShape  label}

We keep the staff directory for a small company. Every [employee] {+member ?sh:targetObjectsOf} must list exactly one work email, kept as [email] {+#workEmailRule ?sh:property sh:name} — and "work" means it ends in our company domain.

**Add exactly one work email to the employee** {=#workEmailRule .sh:PropertyShape sh:message}
Our [email] {+ex:email ?sh:path} must number exactly [1] {sh:qualifiedMinCount sh:qualifiedMaxCount ^^xsd:integer} work address matching the **Work Email Shape** {=ex:WorkEmailShape .sh:NodeShape ?sh:qualifiedValueShape}.

**Work Email Shape** {=ex:WorkEmailShape .sh:NodeShape} requires a [literal] {+sh:Literal ?sh:nodeKind} ending in [company[.]org$] {sh:pattern}.

## Test Data {=ex:data .Container}

### Valid Employee {=ex:ValidEmployee ?member}
Reachable at [john@company.org] {ex:email} — on-domain, passes.

### Invalid Employee {=ex:NoWorkEmployee ?member}
Only reachable at [bob@gmail.com] {ex:email} — personal mail isn't a work email, fails.
~~~~~~

~~~~~~json {cat:extractedPOJO}
{
    "ex:Employees": {
        "ex:ValidEmployee": {
            "email": "john@company.org"
        }
    }
}
~~~~~~

---

## 📝 MDLD Syntax Patterns

~~~~~~md
[ex] <tag:catalog,2026:ex/>


# Shape Name {=ex:ShapeName .sh:NodeShape label}

Every [instance] {+ex:Class ?sh:targetClass} has a **property** {+#prop ?sh:property sh:name}.

# Property {=#prop .sh:PropertyShape sh:name}

Our [value] {+ex:propertyName ?sh:path} must have at least [2] {sh:qualifiedMinCount ^^xsd:integer} and at most [2] {sh:qualifiedMaxCount ^^xsd:integer} values conforming to [the qualified shape] {+ex:QualifiedShape ?sh:qualifiedValueShape}.

~~~~~~

**Use for:** Work email validation, primary contact validation, conditional counting

**Important:**
- Only counts values that conform to the qualified shape
- Other values are ignored for the count
- Use for conditional validation scenarios

---

## 🔧 Implementation Guidelines

**When to use:** Only certain values should be counted

**Best practices:**
- Define the qualified shape clearly
- Test with mixed value scenarios

**Common pitfalls:**
- ❌ Forgetting to define the qualified shape
- ❌ Confusing qualified count with regular count

<a id="constraints-closed"></a>

# Closed World Constraint {=sh:closed .class:ClosedWorldConstraint label}

> Enables closed world validation where only explicitly declared properties are allowed. Essential for strict data modeling, schema enforcement, and preventing property proliferation in RDF graphs. {comment}

The closed constraint enables closed world validation where only explicitly declared properties are allowed. This example validates that person data can only have declared properties (name, age).

### Closed Demo {=cat:demo/closed .cat:Demo ?cat:hasDemo}
Expects `1` {cat:expectedViolations ^^xsd:integer} violation (InvalidPerson fails because it has undeclared email property)
~~~~~~md {cat:demo}
[ex] <tag:my@example.org,2026:closed/>

## Member Card Registry {=ex:ClosedExampleShape .sh:NodeShape label}

We print membership cards for a small gym. Our registry is deliberately **closed** — it covers [ValidPerson] {+ex:ValidPerson ?sh:targetNode} and [InvalidPerson] {+ex:InvalidPerson ?sh:targetNode}, and every card carries **no additional properties** {sh:closed} beyond what we print: a [Name] {+ex:NameProperty ?sh:property sh:name} and an [Age] {+ex:AgeProperty ?sh:property sh:name}. Anything else on a card is an error.

**Add a name to the person** {=ex:NameProperty .sh:PropertyShape sh:message}
Every card's [name] {+ex:name ?sh:path} must be a [string] {+xsd:string ?sh:datatype} appearing at least [1] {sh:minCount ^^xsd:integer} time.

**Set exactly one age on the person** {=ex:AgeProperty .sh:PropertyShape sh:message}
Every card's [age] {+ex:age ?sh:path} must be an [integer] {+xsd:integer ?sh:datatype} appearing exactly [1] {sh:minCount sh:maxCount ^^xsd:integer} time.

## Test Data {=ex:data .Container}

### Valid Person {=ex:ValidPerson}
A clean card — [John Doe] {ex:name ^^xsd:string}, [30] {ex:age ^^xsd:integer}, nothing extra.

### Invalid Person {=ex:InvalidPerson}
A card with an [email] {ex:email} field we never print — [Jane Smith] {ex:name ^^xsd:string}, [25] {ex:age ^^xsd:integer} — undeclared property, fails.
~~~~~~

~~~~~~json {cat:extractedPOJO}
{
    "ex:ClosedExampleShape": {
        "ex:ValidPerson": {
            "Name": "John Doe",
            "Age": 30
        }
    }
}
~~~~~~

---

## 📝 MDLD Syntax Patterns

The closed constraint enables closed world validation where only explicitly declared properties are allowed.

~~~~~~md
[ex] <tag:catalog,2026:ex/>


**[Shape] with closed world validation** {=ex:ClosedShape .sh:NodeShape  label}

[Shape Name] {=ex:ShapeName .sh:NodeShape} has **no additional properties** {sh:closed}.
~~~~~~

**Key components:**
- **Shape declaration** - The shape to apply closed world validation (`{=ex:ShapeName .sh:NodeShape}`)
- **Closed constraint** - Enables closed world validation (`{sh:closed}`)
- **Property declarations** - Only declared properties are allowed
- **Property shapes** - Define allowed properties with constraints

**Important notes:**
- Only explicitly declared properties are allowed
- Undeclared properties cause validation violations
- Apply at NodeShape level, not PropertyShape level
- Useful for strict data modeling and schema enforcement
- Prevents property proliferation in RDF graphs

---

## 🎯 Use Cases

- **Strict data modeling** - Enforce exact schema compliance
- **Schema enforcement** - Prevent property proliferation
- **Data validation** - Ensure only declared properties exist
- **API contracts** - Enforce exact API contract compliance
- **Data quality** - Prevent unexpected properties

---

## 🔧 Implementation Guidelines

**When to use closed:**
- **Strict schemas** - When exact schema compliance is required
- **API contracts** - Enforce exact API contract compliance
- **Data quality** - Prevent unexpected properties
- **Schema enforcement** - Strict property validation
- **Closed world assumptions** - When business logic requires closed world

**Best practices:**
- Declare all required properties explicitly
- Combine with property constraints for complete validation
- Use descriptive property names for clarity
- Test with both valid and invalid data
- Document why closed world validation is needed

**Common pitfalls:**
- ❌ Forgetting to declare all required properties
- ❌ Using closed when open world is more appropriate
- ❌ Not combining with property constraints
- ❌ Overusing closed world validation
- ❌ Not documenting the closed world assumption

<a id="constraints-deactivated"></a>

# Deactivated {=sh:deactivated .class:DeactivatedConstraint label}

> Temporarily disables specific constraints during validation {comment}

The deactivated constraint temporarily disables specific constraints during validation. This example shows a deactivated category rule while the status rule remains active.

### Deactivated Demo {=cat:demo/deactivated .cat:Demo ?cat:hasDemo}
Expects `1` {cat:expectedViolations ^^xsd:integer} violation(s): `Set user status to active` {cat:expectedViolationMessage} violation (InvalidAccount fails because status is inactive; category rule is deactivated so it doesn't cause a violation)
~~~~~~md {cat:demo}
[ex] <tag:my@example.org,2026:deactivated/>

## Building Access Rules {=ex:DeactivatedExampleShape .sh:NodeShape label}

We manage badge access for a small office building. Every **member** {+member ?sh:targetObjectsOf} must be an active *user* {+ex:ActiveProperty ?sh:property sh:name} — and, when the category rule is switched back on, an active *category* {+ex:DeactivatedProperty ?sh:property sh:name} too.

**Set user status to active** {=ex:ActiveProperty .sh:PropertyShape sh:message}
Our [status] {+ex:status ?sh:path} must read [active] {sh:hasValue}.

**Set category status to active** {=ex:DeactivatedProperty .sh:PropertyShape sh:message}
Our [category] {+ex:category ?sh:path} must read [active] {sh:hasValue}. This rule is deactivated — [true] {sh:deactivated ^^xsd:boolean} — while we re-tag the floors.

## Test Data {=ex:data .Container}

### Valid Account {=ex:ValidNode ?member}
Badge [active] {ex:status}, floor tag [active] {ex:status} — passes.

### Invalid Account {=ex:InvalidNode ?member}
Badge [inactive] {ex:status}, floor tag [inactive] {ex:status} — fails on status alone; the suspended category rule stays quiet.
~~~~~~

~~~~~~json {cat:extractedPOJO}
{
    "ex:DeactivatedExampleShape": {
        "ex:ValidNode": {
            "user": "active"
        }
    }
}
~~~~~~

---

## 📝 MDLD Syntax Patterns

~~~~~~md
[ex] <tag:catalog,2026:ex/>


[Constraint] {=ex:PropertyConstraint .sh:PropertyShape} is [deactivated] {sh:deactivated}.
~~~~~~

**Use for:** Phased validation, conditional rules, schema evolution, testing

**Important:**
- Deactivated constraints are skipped during validation
- Useful for temporary constraint disabling
- Can be reactivated by removing the flag

---

## 🔧 Implementation Guidelines

**When to use:** Temporarily disable constraints

**Best practices:**
- Document why constraint is deactivated
- Plan for reactivation

**Common pitfalls:**
- ❌ Forgetting to reactivate deactivated constraints
- ❌ Using deactivated instead of removing obsolete constraints

<a id="constraints-severity"></a>

# Severity Levels {=sh:severity .class:SeverityConstraint label}

> Defines the severity level of validation violations (Info, Warning, Violation). Essential for prioritizing validation results and managing different types of constraint failures. {comment}

Paired with the text [message] {+sh:message ?seeAlso}

The severity constraint defines the severity level of validation violations (Info, Warning, Violation). This example demonstrates user account validation with different severity levels for different constraints.

### Severity Demo {=cat:demo/severity .cat:Demo ?cat:hasDemo}
Expects `3` {cat:expectedViolations ^^xsd:integer} violation(s): `Add a valid email address` {cat:expectedViolationMessage}, `Set age between 18 and 120` {cat:expectedViolationMessage}, `Set name to a string of 2+ letters` {cat:expectedViolationMessage} violations (InvalidUser fails three times: Critical for invalid email, Warning for age > 120, Info for missing name)
~~~~~~md {cat:demo}
[ex] <tag:my@example.org,2026:range/>

## Clinic Intake Triage {=ex:Users .sh:NodeShape label}

We triage intake forms at a small vet clinic, and every problem gets graded by urgency. All [users] {+ex:User ?sh:targetClass} — pets and owners alike — face three checks at different severity levels: critical **email** {+ex:CriticalRule ?sh:property sh:name}, warning **age** {+ex:WarningRule ?sh:property sh:name}, info **name** {+ex:InfoNameRule ?sh:property sh:name}.

**Add a valid email address** {=ex:CriticalRule .sh:PropertyShape sh:message}
Contact [email] {+ex:email ?sh:path} must be a [string] {+xsd:string ?sh:datatype}, at least [1] {sh:minCount ^^xsd:integer} of them, matching corporate [example[.]com$] {sh:pattern} — graded [Violation severity] {+sh:Violation ?sh:severity}.

**Set age between 18 and 120** {=ex:WarningRule .sh:PropertyShape sh:message}
[Age] {+ex:age ?sh:path} must be [integer] {+xsd:integer ?sh:datatype}, more than [18] {sh:minInclusive ^^xsd:integer}, less than [120] {sh:maxInclusive ^^xsd:integer} — graded [Warning severity] {+sh:Warning ?sh:severity}.

**Set name to a string of 2+ letters** {=ex:InfoNameRule .sh:PropertyShape sh:message}
[name] {+ex:name ?sh:path} must be [string] {+xsd:string ?sh:datatype}, at least [1] {sh:minCount}, longer than [3] {sh:minInclusive} — graded [Info severity] {+sh:Info ?sh:severity}.

## Test Data {=ex:data .Container}

### Valid User {=ex:ValidUser .ex:User}
[User@example.com] {ex:email}, [25] {ex:age ^^xsd:integer}, [John Doe] {ex:name} — clean intake.

### Invalid User {=ex:InvalidUser .ex:User}
[invalid-email] {ex:email}, [150] {ex:age ^^xsd:integer}, [] {ex:name} — three problems, three severities.
~~~~~~

~~~~~~json {cat:extractedPOJO}
{
    "ex:Users": {
        "ex:ValidUser": {
            "email": "User@example.com",
            "age": 25,
            "name": "John Doe"
        }
    }
}
~~~~~~

---

## 📝 MDLD Syntax Patterns

The severity constraint defines the severity level of validation violations.

~~~~~~md
[ex] <tag:catalog,2026:ex/>


**[Fix the flagged value]** {=ex:PropertyConstraint .sh:PropertyShape sh:message}

[Property Name] {+ex:propertyName ?sh:path} [constraint description] with [Severity] {+sh:SeverityLevel ?sh:severity}.
~~~~~~

**Key components:**
- **Validation message** - Human-readable error message (`{sh:message}`)
- **Severity level** - Severity of the violation (`{+sh:Violation ?sh:severity}`, `{+sh:Warning ?sh:severity}`, `{+sh:Info ?sh:severity}`)
- **Constraint description** - The constraint being validated
- **Priority management** - Helps prioritize validation results
- **Categorization** - Manages different types of constraint failures

**Important notes:**
- Use `sh:Violation` for critical failures that must be fixed
- Use `sh:Warning` for issues that should be addressed but aren't critical
- Use `sh:Info` for informational violations or recommendations
- Severity helps prioritize validation results
- Combine with message for clear user feedback

---

## 🔧 Implementation Guidelines

**When to use severity:**
- **Critical constraints** - Use `sh:Violation` for must-fix issues
- **Warnings** - Use `sh:Warning` for should-fix issues
- **Informational** - Use `sh:Info` for recommendations
- **Prioritization** - Help users prioritize fixes
- **Compliance** - Distinguish critical vs non-critical compliance issues

**Best practices:**
- Use severity consistently across constraints
- Document why certain constraints have specific severity
- Combine with message for clear feedback
- Consider user workflow when assigning severity
- Test with violations at different severity levels

**Common pitfalls:**
- ❌ Using wrong severity level for the constraint
- ❌ Not using severity consistently
- ❌ Overusing high severity for minor issues
- ❌ Not combining severity with message
- ❌ Forgetting to assign severity to constraints

<a id="constraints-message"></a>

# Violation Message {=sh:message .class:MessageConstraint label}

> Provides human-readable error messages for constraint violations {comment}

The message constraint provides human-readable error messages for constraint violations. This example shows a custom violation message for contract value validation.

### Message Demo {=cat:demo/message .cat:Demo ?cat:hasDemo}
Expects `1` {cat:expectedViolations ^^xsd:integer} violation(s): `Set contract value above zero` {cat:expectedViolationMessage} violation (InvalidContract fails with message "Set contract value above zero")
~~~~~~md {cat:demo}
[ex] <tag:my@example.org,2026:message/>

## Contract Ledger {=ex:BusinessRuleValidationShape .sh:NodeShape  label}

We keep the contract ledger for a freelance designer. Every [client] {+member ?sh:targetObjectsOf} must carry a positive **contract** {+ex:ContractValueRule ?sh:property sh:name} value — nobody signs a contract to lose money.

**Set contract value above zero** {=ex:ContractValueRule .sh:PropertyShape sh:message}
Our [contract value] {+ex:contractValue ?sh:path} must be greater than [0] {sh:minInclusive ^^xsd:decimal}.

## Test Data {=ex:data .Container}

### Valid Contract {=ex:ValidContract ?member}
Signed for [50000.00] {ex:contractValue ^^xsd:decimal} — profitable work, passes.

### Invalid Contract {=ex:InvalidContract ?member}
Signed for [-1000.00] {ex:contractValue ^^xsd:decimal} — a contract that pays us to work, fails.
~~~~~~

~~~~~~json {cat:extractedPOJO}
{
    "ex:BusinessRuleValidationShape": {
        "ex:ValidContract": {
            "contract": 50000
        }
    }
}
~~~~~~

---

## 📝 MDLD Syntax Patterns

~~~~~~md
[ex] <tag:catalog,2026:ex/>


**[Fix the flagged value]** {=ex:PropertyConstraint .sh:PropertyShape sh:message}
[Property] {+ex:propertyName ?sh:path} [constraint description].
~~~~~~

**Use for:** User-friendly feedback, debugging, actionable reporting, business context

**Important:**
- Messages should be specific and actionable
- Use business terminology, not just technical
- Keep messages concise but informative

---

## 🔧 Implementation Guidelines

**When to use:** Always provide messages for user-friendly feedback

**Best practices:**
- Use semantic, business-focused language
- Keep messages concise but informative

**Common pitfalls:**
- ❌ Using technical jargon instead of business language
- ❌ Writing vague or unclear messages

<a id="teach-choosing-constraints"></a>

# Choosing the Right Constraint {=cat:teach/choosing .cat:Teach label}

> A decision guide for selecting appropriate SHACL constraints for your validation needs {comment}

## Quick Decision Tree

**What do you need to validate?**

### Property Existence
- **Property must be present** → Use `sh:minCount` with value `1`
- **Property must have exactly one value** → Use both `sh:minCount` and `sh:maxCount` with value `1`
- **Property can have multiple values** → Use `sh:maxCount` to set upper limit

### Property Values
- **Value must be a specific constant** → Use `sh:hasValue`
- **Value must be from a predefined list** → Use `sh:in` (enumeration)
- **Value must be a specific type (IRI)** → Use `sh:class`
- **Value must be a specific type (literal)** → Use `sh:datatype`
- **Value must be IRI or literal** → Use `sh:nodeKind`

### Numeric Values
- **Value must be within a range** → Use `sh:minInclusive`/`sh:maxInclusive` or `sh:minExclusive`/`sh:maxExclusive`
- **Value must be positive** → Use `sh:minInclusive` with `0` or `0.01`
- **Value must be less than another property** → Use `sh:lessThan`

### String Values
- **String must have minimum/maximum length** → Use `sh:minLength`/`sh:maxLength`
- **String must match a pattern** → Use `sh:pattern`
- **String must have specific language tag** → Use `sh:languageIn`

### Complex Objects
- **Property value must conform to a shape** → Use `sh:node` (nested validation)
- **Property values must be unique in some way** → Use `sh:qualifiedMinCount`/`sh:qualifiedMaxCount`

### Relationships Between Properties
- **Properties must have disjoint values** → Use `sh:disjoint`
- **Properties must be equal** → Use `sh:equals`
- **One property must be before another** → Use `sh:lessThan`

### Logical Combinations
- **All conditions must pass** → Use `sh:and`
- **Condition must not pass** → Use `sh:not`

### Metadata
- **Add custom error message** → Use `sh:message`
- **Set violation severity** → Use `sh:severity`
- **Temporarily disable constraint** → Use `sh:deactivated`

## Common Validation Scenarios

### Required Field
```md
[Property] {+ex:propertyName ?sh:path} must have exactly [1] {sh:minCount sh:maxCount ^^xsd:integer} value.
```

### Email Validation
```md
[Property] {+ex:propertyName ?sh:path} must match [pattern] {sh:pattern}.
```

### Positive Number
```md
[Property] {+ex:propertyName ?sh:path} must be at least [0] {sh:minInclusive ^^xsd:decimal}.
```

### Enumerated Values
```md
[Property] {+ex:propertyName ?sh:path} must be in allowed list.
**Allowed List** {=ex:list ?sh:in .rdf:List}: [value1] {rdf:first}, then [rest] {=ex:rest ?rdf:rest} by [value2] {rdf:first} and [nil] {+rdf:nil ?rdf:rest}. {=}
```

### Date Range
```md
[Property] {+ex:propertyName ?sh:path} must be at least [min-date] {sh:minInclusive ^^xsd:date} and at most [max-date] {sh:maxInclusive ^^xsd:date}.
```

## Constraint Groups Reference

- **Value Type**: class, datatype, nodeKind
- **Cardinality**: minCount, maxCount
- **Value Range**: minInclusive, maxInclusive, minExclusive, maxExclusive
- **String**: minLength, maxLength, pattern, languageIn
- **Property Pair**: equals, disjoint, lessThan
- **Logical**: and, not
- **Shape-based**: node
- **Other**: hasValue, in, qualifiedMinCount, qualifiedMaxCount

See [Constraints](#constraints-index) for detailed documentation on each constraint.

<a id="teach-practical-workflow"></a>

# Practical Workflow: Designing a Complete Shape {=cat:teach/workflow .cat:Teach label}

> Step-by-step example of designing a multi-constraint shape for a real-world use case {comment}

## Use Case: E-Commerce Product Validation

We need to validate product data with these requirements:
- Product must have a name (required)
- Product must have a price (required, must be positive)
- Product must have a category (must be from allowed list)
- Product description is optional but if present must be at least 10 characters
- Product SKU must follow pattern "PROD-XXXXX" (5 digits)

## Step 1: Define the Shape and Target

~~~~~~md
[ex] <tag:my@example.org,2026:product/>

# Product Validation Shape {=ex:ProductShape .sh:NodeShape  label}
Validates all [Product] {+ex:Product ?sh:targetClass} instances to have mandatory [name] {+ex:NameRule ?sh:property sh:name}, [price] {+ex:PriceRule ?sh:property sh:name} and [category] {+ex:CategoryRule ?sh:property sh:name} assigned.
~~~~~~

## Step 2: Add Required Properties

~~~~~~md
[ex] <tag:my@example.org,2026:product/>

## Product Validation Shape required properties {=ex:ProductShape}

**Add the product name** {=ex:NameRule .sh:PropertyShape sh:message} requires that [name] {+ex:name ?sh:path} must have exactly [1] {sh:minCount sh:maxCount ^^xsd:integer} value.

**Add the product price** {=ex:PriceRule .sh:PropertyShape sh:message} requires that [price] {+ex:price ?sh:path} must have exactly [1] {sh:minCount sh:maxCount ^^xsd:integer} value.

**Add the product category** {=ex:CategoryRule .sh:PropertyShape sh:message} requires that [category] {+ex:category ?sh:path} must have exactly [1] {sh:minCount sh:maxCount ^^xsd:integer} value.
~~~~~~

## Step 3: Add Value Constraints

~~~~~~md
[ex] <tag:my@example.org,2026:product/>

**Product** {=ex:ProductShape} also must have a positive [price] {+ex:PriceRule ?sh:property sh:name}.

**Set the price above zero** {=ex:PriceRule .sh:PropertyShape sh:message}: [price] {+ex:price ?sh:path} must be at least [0.01] {sh:minInclusive ^^xsd:decimal}.
~~~~~~

## Step 4: Add Enumeration Constraint

~~~~~~md
[ex] <tag:my@example.org,2026:product/>

**Product** {=ex:ProductShape} must have an allowed [category] {+ex:CategoryRule ?sh:property sh:name}.

**Set category to an allowed value** {=ex:CategoryRule .sh:PropertyShape sh:message}: [category] {+ex:category ?sh:path} must be in **Allowed Categories List** {=ex:cat-l1 ?sh:in .rdf:List}: [Electronics] {rdf:first}, then [followed by] {=ex:cat-l2 ?rdf:rest} by [Clothing] {rdf:first} - [only these] {+rdf:nil ?rdf:rest}. {=}
~~~~~~

## Step 5: Add Optional Property with Conditional Constraint

~~~~~~md
[ex] <tag:my@example.org,2026:product/>

**Product** {=ex:ProductShape} must have an optional [descripton] {+ex:DescriptionRule ?sh:property sh:name}.

**Lengthen description to at least 10 characters** {=ex:DescriptionRule .sh:PropertyShape sh:message}: [description] {+ex:description ?sh:path} must have at least [10] {sh:minLength ^^xsd:integer} characters.
~~~~~~

## Step 6: Add Pattern Constraint

~~~~~~md
[ex] <tag:my@example.org,2026:product/>

**Product** {=ex:ProductShape} must have an [SKU] {+ex:SKURule ?sh:property sh:name}.

**Set SKU to the PROD-##### pattern** {=ex:SKURule .sh:PropertyShape sh:message}: [sku] {+ex:sku ?sh:path} must match [PROD-[0-9][0-9][0-9][0-9][0-9]] {sh:pattern}.
~~~~~~

## Complete Shape

### Product Demo {=cat:demo/product .cat:Demo ?cat:hasDemo}
Expects `4` {cat:expectedViolations ^^xsd:integer} violations (InvalidProduct1-4 each fail once: missing name, negative price, invalid category, too-short description)
~~~~~~md {cat:demo}
[ex] <tag:my@example.org,2026:product/>

**Product Catalog** {=ex:Products .sh:NodeShape  label}
We are the catalog for an online shop. Every [Product] {+ex:Product ?sh:targetClass} we list must carry a mandatory [name] {+ex:NameRule ?sh:property sh:name}, [price] {+ex:PriceRule ?sh:property sh:name} and [category] {+ex:CategoryRule ?sh:property sh:name} — plus a positive price, an allowed category, an optional [descripton] {+ex:DescriptionRule ?sh:property sh:name}, and a correct [SKU] {+ex:SKURule ?sh:property sh:name}.

**Add the product name** {=ex:NameRule .sh:PropertyShape}
Every listing's [name] {+ex:name ?sh:path} must have exactly [1] {sh:minCount sh:maxCount ^^xsd:integer} value.

**Product price is required and positive** {=ex:PriceRule .sh:PropertyShape}
Every listing's [price] {+ex:price ?sh:path} must have exactly [1] {sh:minCount sh:maxCount ^^xsd:integer} value and be at least [0.01] {sh:minInclusive ^^xsd:decimal}.

**Product category is required and from allowed list** {=ex:CategoryRule .sh:PropertyShape}
Every listing's [category] {+ex:category ?sh:path} must have exactly [1] {sh:minCount sh:maxCount ^^xsd:integer} value and come from our **Allowed Categories List** {=ex:cat-l1 ?sh:in .rdf:List}: [Electronics] {rdf:first}, then [rest] {=ex:cat-l2 ?rdf:rest} by [Clothing] {rdf:first} and [nil] {+rdf:nil ?rdf:rest}. {=}

**Product description is optional but must be 10+ characters** {=ex:DescriptionRule .sh:PropertyShape}
If a listing has a [description] {+ex:description ?sh:path}, it must run at least [10] {sh:minLength ^^xsd:integer} characters.

**Set SKU to the PROD-##### pattern** {=ex:SKURule .sh:PropertyShape}
Every [sku] {+ex:sku ?sh:path} must look like [PROD-[0-9][0-9][0-9][0-9][0-9]] {sh:pattern}.

======

## Test Data {=ex:data .Container}

#### Valid Product {=ex:Laptop .ex:Product ?member}
[MacBook Pro] {ex:name} at [1299.99] {ex:price ^^xsd:decimal}, [Electronics] {ex:category}, described as [High-performance laptop] {ex:description}, SKU [PROD-12345] {ex:sku} — a complete listing, passes.

#### Invalid Product - Missing Name {=ex:InvalidProduct1 .ex:Product ?member}
Priced at [99.99] {ex:price ^^xsd:decimal} in [Clothing] {ex:category} but never named — fails.

#### Invalid Product - Negative Price {=ex:InvalidProduct2 .ex:Product ?member}
[T-Shirt] {ex:name} at [-10.00] {ex:price ^^xsd:decimal} in [Clothing] {ex:category} — we don't pay customers to take products, fails.

#### Invalid Product - Invalid Category {=ex:InvalidProduct3 .ex:Product ?member}
[Shoes] {ex:name} at [50.00] {ex:price ^^xsd:decimal} filed under [Books] {ex:category} — not on our list, fails.

#### Invalid Product - Short Description {=ex:InvalidProduct4 .ex:Product ?member}
[Hat] {ex:name} at [25.00] {ex:price ^^xsd:decimal} in [Clothing] {ex:category} described only as [Small] {ex:description} — too brief, fails.
~~~~~~

~~~~~~json {cat:extractedPOJO}
{
    "ex:Products": {
        "ex:Laptop": {
            "name": "MacBook Pro",
            "price": 1299.99,
            "category": "Electronics",
            "descripton": "High-performance laptop",
            "SKU": "PROD-12345"
        },
        "ex:InvalidProduct1": {
            "price": 99.99,
            "category": "Clothing"
        },
        "ex:InvalidProduct2": {
            "name": "T-Shirt",
            "category": "Clothing"
        },
        "ex:InvalidProduct3": {
            "name": "Shoes",
            "price": 50
        },
        "ex:InvalidProduct4": {
            "name": "Hat",
            "price": 25,
            "category": "Clothing"
        }
    }
}
~~~~~~

## Key Takeaways

1. **Start with targeting** - Define which data to validate first
2. **Add required properties** - Use minCount/maxCount for required fields
3. **Add value constraints** - Apply datatype, range, and pattern constraints
4. **Combine constraints** - Multiple constraints can apply to the same property
5. **Use RDF lists** - For enumeration (sh:in) and logical combinations (sh:and)
6. **Test thoroughly** - Create valid and invalid test cases for each rule
7. **Add error messages** - Use sh:message for user-friendly validation feedback

## Next Steps

- Explore [Targeting Mechanisms](#targeting-index) for more targeting options
- Learn about specific [Constraints](#constraints-index) for detailed constraint patterns

<a id="teach-advanced"></a>

# Advanced Shape Composition Techniques {=cat:teach/advanced .cat:Teach label}

> Learn advanced SHACL techniques for complex validation scenarios in MDLD {comment}

## Overview

Advanced SHACL techniques enable you to model complex business rules and validation requirements that go beyond simple property constraints. This guide covers shape composition, logical constraints, qualified counting, and proper test data structure.

## Key Advanced Techniques

### 1. Shape Composition with sh:node

Shape composition allows you to reuse validation logic across multiple shapes by referencing one shape within another.

~~~~~~md
[ex] <tag:catalog,2026:ex/>


**Property must conform to shape** {=ex:PropertyRule .sh:PropertyShape ?sh:property}
[propertyName] {+ex:propertyName ?sh:path} must conform to [Target Shape] {+ex:TargetShape ?sh:node}.
~~~~~~

**Use cases:**
- Reusing common validation patterns
- Nested object validation
- Complex type checking

**Important notes:**
- The referenced shape is validated independently
- All constraints in the referenced shape apply
- Can chain multiple shapes together

### 2. NOT Constraint (sh:not)

The NOT constraint prevents data from conforming to a specific shape pattern.

~~~~~~md
[ex] <tag:catalog,2026:ex/>


**Property must not conform to forbidden shape** {=ex:PropertyRule .sh:PropertyShape ?sh:property}
[propertyName] {+ex:propertyName ?sh:path} must not conform to [Forbidden Shape] {+ex:ForbiddenShape ?sh:not}.
~~~~~~

**Use cases:**
- Forbidden status values
- Preventing certain data patterns
- Business rule enforcement

**Example:**
~~~md
**Change employee status away from terminated** {=ex:StatusRule .sh:PropertyShape ?sh:property}
Employee status must not conform to [Terminated Status Shape] {+ex:TerminatedStatusShape ?sh:not}.
~~~

### 3. Qualified Count Constraints

Qualified count constraints allow you to count only values that conform to a specific shape, enabling conditional counting.

~~~~~~md
[ex] <tag:catalog,2026:ex/>


**Property must have N values conforming to shape** {=ex:PropertyRule .sh:PropertyShape ?sh:property}
[propertyName] {+ex:propertyName ?sh:path} must have at least [N] {sh:qualifiedMinCount ^^xsd:integer} values that conform to [Qualified Shape] {=ex:QualifiedShape .sh:NodeShape ?sh:qualifiedValueShape}.
~~~~~~

**Use cases:**
- Counting only active items
- Conditional validation based on subset
- Business rules with exceptions

**Example:**
~~~md
**Complete at least 2 projects** {=ex:ProjectsRule .sh:PropertyShape ?sh:property}
[projects] {+ex:projects ?sh:path} must have at least [2] {sh:qualifiedMinCount ^^xsd:integer} values that conform to [Completed Project Shape] {=ex:CompletedProjectShape .sh:NodeShape ?sh:qualifiedValueShape}.
~~~

### 4. Multiple Constraints on Same Property

You can apply multiple constraints to the same property by combining them in a single rule.

~~~~~~md
[ex] <tag:catalog,2026:ex/>


**Property with multiple constraints** {=ex:PropertyRule .sh:PropertyShape ?sh:property}
[propertyName] {+ex:propertyName ?sh:path} must have exactly [1] {sh:minCount sh:maxCount ^^xsd:integer} value and be at least [0.01] {sh:minInclusive ^^xsd:decimal}.
~~~~~~

**Use cases:**
- Combining cardinality with value constraints
- Multi-factor validation rules
- Complex business requirements

### 5. Proper Test Data Structure

When testing advanced shapes with nested objects, use subject chaining to create proper test data.

~~~~~~md
[ex] <tag:catalog,2026:ex/>


#### Parent Entity {=ex:Parent1 .ex:Parent ?member}
Property: [value1] {+ex:Child1 ?ex:property} and [value2] {+ex:Child2 ?ex:property}

##### Child 1 {=ex:Child1 .ex:Child}
Status: [active] {ex:status}

##### Child 2 {=ex:Child2 .ex:Child}
Status: [active] {ex:status}
~~~~~~

**Key pattern:**
~~~
- Use `[literal] {+ex:Identifier ?property}` to link to nested objects
- Use `#####` headings to define nested objects with `{=ex:Identifier .ex:Class}`
- Use `and` to chain multiple values
~~~

## Complete Example

The following example demonstrates multiple advanced techniques in a single validation scenario:

### Advanced Demo {=cat:demo/advanced .cat:Demo ?cat:hasDemo}
Expects `3` {cat:expectedViolations ^^xsd:integer} violation(s): `Complete at least 2 projects` {cat:expectedViolationMessage}, `Set salary above zero` {cat:expectedViolationMessage} violations (Employee2 fails: invalid department; Employee4 fails: only 1 completed project, needs 2; Employee5 fails: negative salary; Employee1 and Employee3 pass — the sh:not on the literal status value cannot conform to TerminatedStatusShape)
~~~~~~md {cat:demo}
[ex] <tag:my@example.org,2026:advanced/>

## HR Records Shape {=ex:Employees .sh:NodeShape label}

We keep the personnel file for a small company. Every [Employee] {+ex:Employee ?sh:targetClass} on file must satisfy our full rulebook at once: a valid [department] {+ex:DepartmentRule ?sh:property sh:name}, a permissible [status] {+ex:StatusRule ?sh:property sh:name}, enough finished [projects] {+ex:ProjectsRule ?sh:property sh:name}, and a positive [salary] {+ex:SalaryRule ?sh:property sh:name}.

### Property Rules

**Employee must have valid department** {=ex:DepartmentRule .sh:PropertyShape} requires [department] {+ex:department ?sh:path} must have exactly [1] {sh:minCount sh:maxCount ^^xsd:integer} value and must be in **Allowed Departments List** {=ex:dept-l1 ?sh:in .rdf:List}: [Engineering] {rdf:first}, then [rest] {=ex:dept-l2 ?rdf:rest} by [Sales] {rdf:first} and [nil] {+rdf:nil ?rdf:rest}. {=}

**Change employee status away from terminated** {=ex:StatusRule .sh:PropertyShape sh:message}: Employee [status] {+ex:status ?sh:path} must not conform to [Terminated Status Shape] {+ex:TerminatedStatusShape ?sh:not}.

**Complete at least 2 projects** {=ex:ProjectsRule .sh:PropertyShape sh:message}: [projects] {+ex:projects ?sh:path} must have at least [2] {sh:qualifiedMinCount ^^xsd:integer} values that conform to [Completed Project Shape] {=ex:CompletedProjectShape .sh:NodeShape ?sh:qualifiedValueShape}.

**Set salary above zero** {=ex:SalaryRule .sh:PropertyShape sh:message}: [salary] {+ex:salary ?sh:path} must be at least [0.01] {sh:minInclusive ^^xsd:decimal}.

---

## The Forbidden Roster {=ex:TerminatedStatusShape .sh:NodeShape  label}
Our forbidden-status list names anyone whose [status] {+ex:TerminatedStatusRule ?sh:property sh:name} reads "terminated" — such people must never conform.

**Set status to terminated** {=ex:TerminatedStatusRule .sh:PropertyShape sh:message}: [status] {+ex:status ?sh:path} must be exactly [terminated] {sh:hasValue}.

---

## Completed Project Standard {=ex:CompletedProjectShape .sh:NodeShape  label}
A project only counts toward the two-project rule if it is genuinely finished: completed [status] {+ex:ProjectStatusRule ?sh:property sh:name} and a positive [budget] {+ex:ProjectBudgetRule ?sh:property sh:name}.

**Set project status to completed** {=ex:ProjectStatusRule .sh:PropertyShape sh:message}: [status] {+ex:status ?sh:path} must be exactly [completed] {sh:hasValue}.

**Set project budget above zero** {=ex:ProjectBudgetRule .sh:PropertyShape sh:message}: [budget] {+ex:budget ?sh:path} must be at least [0.01] {sh:minInclusive ^^xsd:decimal}.

---

## Test Data {=ex:data .Container}

### Valid Employee {=ex:Employee1 .ex:Employee ?member}
Department: [Engineering] {ex:department}
Status: [active] {ex:status}
Salary: [75000.00] {ex:salary ^^xsd:decimal}
Projects: [project1] {+ex:Project1 ?ex:projects} and [project2] {+ex:Project2 ?ex:projects}

##### Project 1 {=ex:Project1 .ex:Project}
Status: [completed] {ex:status}
Budget: [50000.00] {ex:budget ^^xsd:decimal}

##### Project 2 {=ex:Project2 .ex:Project}
Status: [completed] {ex:status}
Budget: [30000.00] {ex:budget ^^xsd:decimal}

### Invalid Employee - Invalid Department {=ex:Employee2 .ex:Employee ?member}
Department: [invalid-dept] {ex:department}
Status: [active] {ex:status}
Salary: [65000.00] {ex:salary ^^xsd:decimal}
Projects: [project3] {+ex:Project3 ?ex:projects} and [project3b] {+ex:Project3b ?ex:projects}

##### Project 3 {=ex:Project3 .ex:Project}
Status: [completed] {ex:status}
Budget: [40000.00] {ex:budget ^^xsd:decimal}

##### Project 3b {=ex:Project3b .ex:Project}
Status: [completed] {ex:status}
Budget: [20000.00] {ex:budget ^^xsd:decimal}

### Invalid Employee - Terminated Status {=ex:Employee3 .ex:Employee ?member}
Department: [Engineering] {ex:department}
Status: [terminated] {ex:status}
Salary: [60000.00] {ex:salary ^^xsd:decimal}
Projects: [project4] {+ex:Project4 ?ex:projects} and [project4b] {+ex:Project4b ?ex:projects}

##### Project 4 {=ex:Project4 .ex:Project}
Status: [completed] {ex:status}
Budget: [35000.00] {ex:budget ^^xsd:decimal}

##### Project 4b {=ex:Project4b .ex:Project}
Status: [completed] {ex:status}
Budget: [15000.00] {ex:budget ^^xsd:decimal}

### Invalid Employee - Insufficient Completed Projects {=ex:Employee4 .ex:Employee ?member}
Department: [Engineering] {ex:department}
Status: [active] {ex:status}
Salary: [70000.00] {ex:salary ^^xsd:decimal}
Projects: [project5] {+ex:Project5 ?ex:projects}

##### Project 5 {=ex:Project5 .ex:Project}
Status: [completed] {ex:status}
Budget: [45000.00] {ex:budget ^^xsd:decimal}

### Invalid Employee - Negative Salary {=ex:Employee5 .ex:Employee ?member}
Department: [Engineering] {ex:department}
Status: [active] {ex:status}
Salary: [-1000.00] {ex:salary ^^xsd:decimal}
Projects: [project6] {+ex:Project6 ?ex:projects} and [project6b] {+ex:Project6b ?ex:projects}

##### Project 6 {=ex:Project6 .ex:Project}
Status: [completed] {ex:status}
Budget: [20000.00] {ex:budget ^^xsd:decimal}

##### Project 6b {=ex:Project6b .ex:Project}
Status: [completed] {ex:status}
Budget: [15000.00] {ex:budget ^^xsd:decimal}
~~~~~~

~~~~~~json {cat:extractedPOJO}
{
    "ex:Employees": {
        "ex:Employee1": {
            "department": "Engineering",
            "status": "active",
            "projects": [
                {
                    "status": "completed",
                    "budget": 50000
                },
                {
                    "status": "completed",
                    "budget": 30000
                }
            ],
            "salary": 75000
        },
        "ex:Employee2": {
            "status": "active",
            "projects": [
                {
                    "status": "completed",
                    "budget": 40000
                },
                {
                    "status": "completed",
                    "budget": 20000
                }
            ],
            "salary": 65000
        },
        "ex:Employee3": {
            "department": "Engineering",
            "status": "terminated",
            "projects": [
                {
                    "status": "completed",
                    "budget": 35000
                },
                {
                    "status": "completed",
                    "budget": 15000
                }
            ],
            "salary": 60000
        },
        "ex:Employee4": {
            "department": "Engineering",
            "status": "active",
            "salary": 70000
        },
        "ex:Employee5": {
            "department": "Engineering",
            "status": "active",
            "projects": [
                {
                    "status": "completed",
                    "budget": 20000
                },
                {
                    "status": "completed",
                    "budget": 15000
                }
            ]
        }
    }
}
~~~~~~

## Best Practices

**Shape Composition:**
- Create reusable shapes for common validation patterns
- Keep shapes focused and single-purpose
- Document shape dependencies clearly

**NOT Constraint:**
- Use for forbidden patterns rather than negative conditions
- Combine with other constraints for comprehensive rules
- Test with both valid and invalid cases

**Qualified Count:**
- Define clear criteria for qualified values
- Test boundary conditions (0, 1, N values)
- Consider performance implications for large datasets

**Test Data:**
- Always include valid test cases
- Test each constraint independently
- Use descriptive test case names
- Structure nested data with proper subject chaining

## Common Pitfalls

- **Shape cycles** - Avoid circular shape references
- **Over-composition** - Don't nest shapes too deeply
- **Ambiguous constraints** - Ensure constraints are clear and specific
- **Incomplete test coverage** - Test all constraint combinations
- **Incorrect subject chaining** - Use proper syntax for nested objects

### Subclass Demo {=cat:demo/subclass .cat:Demo ?cat:hasDemo}
Expects `1` {cat:expectedViolations ^^xsd:integer} violation(s): `Add a label to the animal` {cat:expectedViolationMessage} violation (Whiskers fails: no label — targetClass prov:Person-style subclass closure means Dog and Cat instances are both Animals; meta-modeling: shapes can target rdfs:Class itself)
~~~~~~md {cat:demo}
[ex] <tag:my@example.org,2026:subclass/>
[rdfs] <http://www.w3.org/2000/01/rdf-schema#>

## Animal Records Shape {=ex:Animals .sh:NodeShape label}

Every [animal] {+ex:Animal ?sh:targetClass} on file — including subclasses — must have a **label** {+#animalLabel ?sh:property sh:name} so the registry UI can render a card.

## Add a label to the animal {=#animalLabel .sh:PropertyShape sh:message}
Our [label] {+rdfs:label ?sh:path} must have at least [1] {sh:minCount ^^xsd:integer} value.

## Dog {=ex:Dog .Class label}
A [dog] {+ex:Animal ?rdfs:subClassOf} is an animal.

## Cat {=ex:Cat .Class label}
A [cat] {+ex:Animal ?rdfs:subClassOf} is an animal.

## Test Data

### Rex {=ex:rex .ex:Dog label}
Good boy.

### Whiskers {=ex:whiskers .ex:Cat}
No label — the card would render blank.
~~~~~~

~~~~~~json {cat:extractedPOJO}
{
    "ex:Animals": {
        "ex:rex": {
            "label": "Rex"
        }
    }
}
~~~~~~

### SubProperty Entailment Demo {=cat:demo/subPropertyOf .cat:Demo ?cat:hasDemo}
Expects `2` {cat:expectedViolations ^^xsd:integer} violation(s): `Add at least one participant to the activity` {cat:expectedViolationMessage}, `Add at least one result to the activity` {cat:expectedViolationMessage} violations (Friday's deploy passes through custom predicates declared rdfs:subPropertyOf the PROV terms; Sunday's deploy has neither participant nor result)
~~~~~~md {cat:demo}
[ex] <tag:example.com,2026:provlog/>
[prov] <http://www.w3.org/ns/prov#>
[rdfs] <http://www.w3.org/2000/01/rdf-schema#>

# Deployment Log

We audit a PROV event log: every activity needs a participant and a result.

## Activity audit {=ex:ActivityAudit .sh:NodeShape label}
Every [activity] {+prov:Activity ?sh:targetClass} must name at least one [participant] {+ex:participantRule ?sh:property} and produce at least one [result] {+ex:resultRule ?sh:property}.

## Participant rule {=ex:participantRule .sh:PropertyShape}
Follows [wasAssociatedWith] {+prov:wasAssociatedWith ?sh:path} — at least [1] {sh:minCount ^^xsd:integer} value. Report [Add at least one participant to the activity] {sh:message}.

## Result rule {=ex:resultRule .sh:PropertyShape}
Follows [generated] {+prov:generated ?sh:path} — at least [1] {sh:minCount ^^xsd:integer} value. Report [Add at least one result to the activity] {sh:message}.

## On-call engineer {=ex:onCallEngineer label}
Our log's narrower participant role: declared [a sub-property of wasAssociatedWith] {+prov:wasAssociatedWith ?rdfs:subPropertyOf}, so every on-call link also counts as a PROV association.

## Produced report {=ex:producedReport label}
Our log's narrower result role: declared [a sub-property of generated] {+prov:generated ?rdfs:subPropertyOf}, so every produced-report link also counts as a PROV generation.

## Test Data {=ex:data .Container}

### Friday deploy {=ex:deployFri .prov:Activity label}
[alice] {+ex:alice ?ex:onCallEngineer} was on call and the run [produced reportFri] {+ex:reportFri ?ex:producedReport}.

### Saturday deploy {=ex:deploySat .prov:Activity label}
[bob] {+ex:bob ?prov:wasAssociatedWith} was associated and the run [generated reportSat] {+ex:reportSat ?prov:generated}.

### Sunday deploy {=ex:deploySun .prov:Activity label}
Scheduled but never staffed or recorded — no participant, no result.
~~~~~~

~~~~~~json {cat:extractedPOJO}
{
    "ex:ActivityAudit": {
        "ex:deployFri": {
            "wasAssociatedWith": "tag:example.com,2026:provlog/alice",
            "generated": "tag:example.com,2026:provlog/reportFri"
        },
        "ex:deploySat": {
            "wasAssociatedWith": "tag:example.com,2026:provlog/bob",
            "generated": "tag:example.com,2026:provlog/reportSat"
        }
    }
}
~~~~~~

### Expert System in Miniature Demo {=cat:demo/expertSystem .cat:Demo ?cat:hasDemo}

Everything in this catalog so far treats violations as things to *fix*. This demo treats them as things to *read*: a complete expert system compressed into one document. The curation shape is the expertise — five property rules encoding what a specialty-coffee curator knows. The intake candidate arrives half-filled: every `[]` is a blank on the form, and every flag is the expert's objection phrased as the correction. Then comes the second layer: an **expert docket shape** whose only property is `sh:node` — an opinion is valid only if the roaster it endorses conforms to the curation shape. The docket table is the expert output, and it contains exactly the verdicts the system can stand behind: stumptown and equalexchange appear whole; the folgers and candidate filings are flagged out of the record entirely.

Expects `10` {cat:expectedViolations ^^xsd:integer} violation(s): `Name the roaster` {cat:expectedViolationMessage}, `Source through direct or fair trade` {cat:expectedViolationMessage}, `Keep annual volume at or below 10000` {cat:expectedViolationMessage}, `Print roast dates on packaging` {cat:expectedViolationMessage}, `Disclose at least one origin country` {cat:expectedViolationMessage}, `File an endorsement only on a named roaster who passed` {cat:expectedViolationMessage} (candidate fails four ways — empty name, empty sourcing model, oversized volume, undisclosed origins; folgers fails three — commodity sourcing, industrial volume, no roast dates; bluebottle fails one — roast-date printing; two docket filings fail sh:node because their subjects never passed)
~~~~~~md {cat:demo}
[ex] <tag:example.org,2026:coffee/>
[rdfs] <http://www.w3.org/2000/01/rdf-schema#>
[xsd] <http://www.w3.org/2001/XMLSchema#>
[rdf] <http://www.w3.org/1999/02/22-rdf-syntax-ns#>

# Coffee Curation Desk

A miniature expert system: the curation shape is the expertise, the
flags are the objections, and the extracted record is the conclusion.
The candidate arrives half-filled — every `[]` is a blank on the form,
and every flag answers with the fix. Opinions are filed on a separate
docket shape that only accepts verdicts about roasters who passed.

## Curation Shape {=ex:EndorsementShape .sh:NodeShape label}

Every [roaster] {+ex:Roaster ?sh:targetClass} is endorsed only if it meets the desk's bar: [name] {+#name ?sh:property sh:name}, [sourcing model] {+#sourcing ?sh:property sh:name}, [annual volume] {+#volume ?sh:property sh:name}, [roast date printing] {+#roastDate ?sh:property sh:name}, and [origin countries] {+#origin ?sh:property sh:name}.

**Name the roaster — curation requires a non-empty label** {=#name .sh:PropertyShape sh:message}
[name] {sh:name}
[text] {+xsd:string ?sh:datatype}
[name] {+ex:name ?sh:path}
[1] {sh:minLength ^^xsd:integer}

**Keep annual volume at or below 10000 tons — scale implies commodity chains** {=#volume .sh:PropertyShape sh:message}
[annual volume] {sh:name}
[tons] {+xsd:integer ?sh:datatype}
[annual volume] {+ex:annualVolume ?sh:path}
[10000] {sh:maxInclusive ^^xsd:integer}

**Print roast dates on packaging — freshness transparency is required** {=#roastDate .sh:PropertyShape sh:message}
[roast date printing] {sh:name}
[flag] {+xsd:boolean ?sh:datatype}
[prints roast date] {+ex:printsRoastDate ?sh:path}
[true] {sh:hasValue ^^xsd:boolean}

**Disclose at least one origin country — opacity is disqualifying** {=#origin .sh:PropertyShape sh:message}
[origin countries] {sh:name}
[country] {+ex:originCountry ?sh:path}
[1] {sh:minCount ^^xsd:integer}

**Source through direct or fair trade — commodity sourcing is disqualifying** {=#sourcing .sh:PropertyShape sh:message}
[sourcing model] {sh:name}
[model] {+ex:sourcingModel ?sh:path}
must be in **Endorsed Models** {=ex:models ?sh:in .rdf:List}: [direct trade] {+ex:DirectTrade ?rdf:first}, then [followed by] {=ex:modelsRest ?rdf:rest} by [fair trade] {+ex:FairTrade ?rdf:first} - [only these] {+rdf:nil ?rdf:rest}. {=}

## Expert Docket {=ex:DocketShape .sh:NodeShape label}

Every [opinion] {+ex:Docket ?sh:targetClass} files a verdict on exactly one [roaster] {+#reviewed ?sh:property sh:name}: the roaster under review must itself satisfy the curation shape. The desk only signs off on roasters who passed — an opinion about a failing roaster is not an endorsement, it is noise.

**File an endorsement only on a named roaster who passed the curation bar** {=#reviewed .sh:PropertyShape sh:message}
[roaster under review] {sh:name}
[roaster] {+ex:reviewedRoaster ?sh:path}
[1] {sh:minCount ^^xsd:integer}
[roaster] {+ex:reviewedRoaster ?sh:path} must conform to the [curation shape] {+ex:EndorsementShape ?sh:node}.

## The Market {=ex:market .Container}

### Candidate under review {=ex:candidate .ex:Roaster label}
A prospective roaster on the intake form — name and sourcing model
still blank, volume already disqualifying, roast-date practice good,
origins undisclosed.

name [] {ex:name}
sourcing model [] {ex:sourcingModel}
annual volume [15000] {ex:annualVolume ^^xsd:integer}
prints roast date [true] {ex:printsRoastDate ^^xsd:boolean}

### Stumptown {=ex:stumptown .ex:Roaster label}
Direct-trade roaster disclosing origins and printing roast dates.

name [Stumptown Coffee Roasters] {ex:name}
sourcing model [direct trade] {+ex:DirectTrade ?ex:sourcingModel .rdfs:Class}
annual volume [800] {ex:annualVolume ^^xsd:integer}
prints roast date [true] {ex:printsRoastDate ^^xsd:boolean}
origin [Ethiopia] {ex:originCountry}, [Colombia] {ex:originCountry}

### Equal Exchange {=ex:equalexchange .ex:Roaster label}
Worker-owned co-op with fair-trade certification across three origins.

name [Equal Exchange] {ex:name}
sourcing model [fair trade certified] {+ex:FairTrade ?ex:sourcingModel .rdfs:Class}
annual volume [900] {ex:annualVolume ^^xsd:integer}
prints roast date [true] {ex:printsRoastDate ^^xsd:boolean}
origin [Peru] {ex:originCountry}, [Nicaragua] {ex:originCountry}, [Mexico] {ex:originCountry}

### Folgers {=ex:folgers .ex:Roaster label}
Commodity giant — disqualifying sourcing, industrial volume, no roast dates.

name [Folgers] {ex:name}
sourcing model [commodity] {+ex:Commodity ?ex:sourcingModel .rdfs:Class}
annual volume [500000] {ex:annualVolume ^^xsd:integer}
prints roast date [false] {ex:printsRoastDate ^^xsd:boolean}
origin [Multiple countries] {ex:originCountry}

### Blue Bottle {=ex:bluebottle .ex:Roaster label}
Quality roaster that fails on one count: no roast-date printing.

name [Blue Bottle Coffee] {ex:name}
sourcing model [direct trade] {+ex:DirectTrade ?ex:sourcingModel .rdfs:Class}
annual volume [600] {ex:annualVolume ^^xsd:integer}
prints roast date [false] {ex:printsRoastDate ^^xsd:boolean}
origin [Kenya] {ex:originCountry}, [Guatemala] {ex:originCountry}

## Opinions Filed {=ex:opinions .Container}

### Endorse Stumptown {=ex:vStumptown .ex:Docket label}
The desk signs off — stumptown passed every rule.

roaster under review [stumptown] {+ex:stumptown ?ex:reviewedRoaster}

### Endorse Equal Exchange {=ex:vEqualExchange .ex:Docket label}
Fair-trade certification and full transparency earn the signature.

roaster under review [equal exchange] {+ex:equalexchange ?ex:reviewedRoaster}

### Endorse Folgers {=ex:vFolgers .ex:Docket label}
A filing the desk cannot accept — folgers never passed the bar.

roaster under review [folgers] {+ex:folgers ?ex:reviewedRoaster}

### Endorse Candidate {=ex:vCandidate .ex:Docket label}
An opinion filed before the intake was complete — rejected on arrival.

roaster under review [candidate] {+ex:candidate ?ex:reviewedRoaster}
~~~~~~

~~~~~~json {cat:extractedPOJO}
{
    "ex:EndorsementShape": {
        "ex:candidate": {
            "roast date printing": true
        },
        "ex:stumptown": {
            "name": "Stumptown Coffee Roasters",
            "sourcing model": "tag:example.org,2026:coffee/DirectTrade",
            "annual volume": 800,
            "roast date printing": true,
            "origin countries": [
                "Ethiopia",
                "Colombia"
            ]
        },
        "ex:equalexchange": {
            "name": "Equal Exchange",
            "sourcing model": "tag:example.org,2026:coffee/FairTrade",
            "annual volume": 900,
            "roast date printing": true,
            "origin countries": [
                "Peru",
                "Nicaragua",
                "Mexico"
            ]
        },
        "ex:folgers": {
            "name": "Folgers",
            "origin countries": "Multiple countries"
        },
        "ex:bluebottle": {
            "name": "Blue Bottle Coffee",
            "sourcing model": "tag:example.org,2026:coffee/DirectTrade",
            "annual volume": 600,
            "origin countries": [
                "Kenya",
                "Guatemala"
            ]
        }
    },
    "ex:DocketShape": {
        "ex:vStumptown": {
            "roaster": {
                "name": "Stumptown Coffee Roasters",
                "sourcing model": "tag:example.org,2026:coffee/DirectTrade",
                "annual volume": 800,
                "roast date printing": true,
                "origin countries": [
                    "Ethiopia",
                    "Colombia"
                ]
            }
        },
        "ex:vEqualExchange": {
            "roaster": {
                "name": "Equal Exchange",
                "sourcing model": "tag:example.org,2026:coffee/FairTrade",
                "annual volume": 900,
                "roast date printing": true,
                "origin countries": [
                    "Peru",
                    "Nicaragua",
                    "Mexico"
                ]
            }
        }
    }
}
~~~~~~

Note what the flags do *not* say: they never declare a roaster "bad." Each names the missing or offending fact and the bar it must meet — the expertise lives in the shape, the repair lives in the message, and the verdict lives in the record. The docket shape shows the composition: `sh:node` lets one shape consume another's verdict, so the response layer only admits opinions about conforming inputs. An agent operating this document reads the same contract a human does: the violations are the work order, the POJO is the answer key — and the docket table is the signed output.

<a id="self-validation"></a>

# Self-Validation {=cat:self .cat:ShapeGraph label}

> The catalog defines SHACL shapes that validate the catalog itself — every demo must carry its source and its expected outcome. {comment}

These shapes are data like any other: they are quads in this document, evaluated by the same validator they describe.

**Add the demo source block** {=cat:SourceRule .sh:PropertyShape sh:message}
[demo] {+cat:demo ?sh:path} must have at least [1] {sh:minCount ^^xsd:integer} value.

**Add expectedViolations to this demo** {=cat:ExpectationRule .sh:PropertyShape sh:message}
[expectedViolations] {+cat:expectedViolations ?sh:path} must have at least [1] {sh:minCount ^^xsd:integer} value of type [integer] {+xsd:integer ?sh:datatype}.

**Every demo carries source and expectation** {=cat:DemoShape .sh:NodeShape}
[demos] {+cat:Demo ?sh:targetClass} must have [source] {+cat:SourceRule ?sh:property sh:name} and satisfy one of [expectation alternatives] {+cat:orHead ?sh:or .rdf:List}.

**Expectation alternatives** {=cat:orHead}
[Has expected count] {+cat:HasExpectedShape ?rdf:first}
[rest] {=cat:orRest ?rdf:rest}
[Is not covered] {+cat:IsNotCoveredShape ?rdf:first}
[nil] {+rdf:nil ?rdf:rest}

**Has expected count** {=cat:HasExpectedShape .sh:NodeShape}
[covered demos] {+cat:ExpectationRule ?sh:property sh:name}

**Is not covered** {=cat:IsNotCoveredShape .sh:NodeShape}
Demos marked [not covered] {+cat:notCovered ?sh:class} are exempt from the expectation requirement.
