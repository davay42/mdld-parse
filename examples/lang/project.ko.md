[프로젝트] <tag:alice@example.com,2026:프로젝트/>
[proj] <tag:alice@example.com,2026:project/>

# 웹사이트 리디자인 {=프로젝트:웹사이트 .프로젝트:프로젝트 .prov:Plan label @ko}

2026년 2분기 웹사이트 리디자인은 [$25,000] {프로젝트:예산 ^^xsd:decimal} 규모의 이니셔티브로, [2026-06-01] {prov:startedAtTime ^^xsd:date}부터 [2026-08-31] {prov:endedAtTime ^^xsd:date}까지 진행되며 현재 [기획] {프로젝트:상태 @ko} 단계에 있습니다. 이 프로젝트는 브리프를 제공한 [마케팅팀] {+프로젝트:마케팅팀 ?프로젝트:후원사 .prov:Organization label @ko}과 [고객지원팀] {+프로젝트:고객지원팀 ?프로젝트:이해관계자 .prov:Organization label @ko}의 지원을 받습니다. ([English: website] {+proj:website ?rdfs:seeAlso})

## 팀

세 명의 인원이 [2분기 웹사이트 계획] {+프로젝트:2분기-계획 .prov:Plan label @ko} 아래 모여 이 프로젝트를 수행합니다.

[“마케팅팀”] {=프로젝트:마케팅팀} 영어 명칭은 [“Marketing”] {+proj:marketing ?rdfs:seeAlso}
[“2분기 계획”] {=프로젝트:2분기-계획} 영어 명칭은 [“Q2 plan”] {+proj:q2-plan ?rdfs:seeAlso}
[“이해관계자”] {=프로젝트:이해관계자} 영어 명칭은 [“Stakeholder”] {+proj:stakeholder ?rdfs:seeAlso}
[“고객지원팀”] {=프로젝트:고객지원팀} 영어 명칭은 [“Customer support”] {+proj:support ?rdfs:seeAlso}.

### 앨리스 존슨 {=프로젝트:앨리스 .prov:Person label @ko}

[alice@example.com] {프로젝트:이메일} — [프로젝트 관리자] {프로젝트:역할 @ko}, 전체 납품과 이해관계자 커뮤니케이션을 담당합니다. ([English: alice] {+proj:alice ?rdfs:seeAlso})

### 밥 스미스 {=프로젝트:밥 .prov:Person label @ko}

[bob@example.com] {프로젝트:이메일} — [리드 개발자] {프로젝트:역할 @ko}, 모든 프론트엔드·백엔드 구현 작업을 총괄합니다. 밥은 프로젝트의 기술 권한자로서 [앨리스] {+프로젝트:앨리스 ?prov:actedOnBehalfOf}를 대신하여 행동합니다. ([English: bob] {+proj:bob ?rdfs:seeAlso})

### 캐럴 데이비스 {=프로젝트:캐럴 .prov:Person label @ko}

[carol@example.com] {프로젝트:이메일} — [UX 디자이너] {프로젝트:역할 @ko}, 사용자 리서치부터 최종 비주얼 디자인까지 담당합니다. ([English: carol] {+proj:carol ?rdfs:seeAlso})

## 팀 구성 {=프로젝트:팀-구성 .prov:Activity label @ko}

[2026-05-15T09:00:00Z] {prov:startedAtTime ^^xsd:dateTime}에 앨리스가 팀을 소집하고 계획을 공식화했습니다. 그녀는 해당 활동에 직접 [참여했으며] {+프로젝트:앨리스 ?prov:wasAssociatedWith}, 이후 단계들이 의존하는 합의된 인원 구성과 책임 분담인 [구성된 팀 엔티티] {+프로젝트:팀-구조 .prov:Entity ?prov:generated label @ko}를 산출했습니다. ([English: team-formation] {+proj:team-formation ?rdfs:seeAlso})

[“팀 구조”] {=프로젝트:팀-구조} 영어 명칭은 [“Team structure”] {+proj:team-structure ?rdfs:seeAlso}.
{=프로젝트:팀-구성}

## 디자인 단계 {=프로젝트:디자인-단계 .prov:Activity ?prov:wasInformedBy label @ko}

디자인 단계는 [2026-06-01] {prov:startedAtTime ^^xsd:date}에 시작하여 [2026-06-15] {prov:endedAtTime ^^xsd:date}까지 진행되었으며 [캐럴] {+프로젝트:캐럴 ?prov:wasAssociatedWith}이 이끌었습니다. 이 단계는 팀 구성 시 생성된 [구성된 팀 엔티티] {+프로젝트:팀-구조 ?prov:used}를 활용하고, 제약 기준선으로 [기존 디자인 시스템] {+프로젝트:디자인-시스템 .prov:Entity ?prov:used label @ko}을 사용했습니다. 사용자 인터뷰에서 와이어프레임, 완성된 목업까지 이어진 이 단계는 개발이 기반으로 삼을 [디자인 문서] {+프로젝트:디자인-문서 .prov:Entity ?prov:generated label @ko}를 산출했습니다. ([English: design-phase] {+proj:design-phase ?rdfs:seeAlso})

[“디자인 문서”] {=프로젝트:디자인-문서} 영어 명칭은 [“Design docs”] {+proj:design-docs ?rdfs:seeAlso}
[“디자인 시스템”] {=프로젝트:디자인-시스템} 영어 명칭은 [“Design system”] {+proj:design-system ?rdfs:seeAlso}.
{=프로젝트:디자인-단계}

## 개발 단계 {=프로젝트:개발-단계 .prov:Activity ?prov:wasInformedBy label @ko}

개발은 [2026-06-16] {prov:startedAtTime ^^xsd:date}부터 [2026-07-30] {prov:endedAtTime ^^xsd:date}까지 [밥] {+프로젝트:밥 ?prov:wasAssociatedWith}이 이끌며 진행되었습니다. 팀은 재설계 없이 구현만 수행하며 [디자인 문서] {+프로젝트:디자인-문서 ?prov:used}를 직접 사용했고, 백엔드 계약을 위해 [API 문서] {+프로젝트:api-문서 .prov:Entity ?prov:used label @ko}도 함께 참조했습니다. 이 단계는 스테이징에 배포된 [동작하는 프로토타입] {+프로젝트:프로토타입 .prov:Entity ?prov:generated label @ko}을 산출했습니다. ([English: dev-phase] {+proj:dev-phase ?rdfs:seeAlso})

[“Api 문서”] {=프로젝트:api-문서} 영어 명칭은 [“API docs”] {+proj:api-docs ?rdfs:seeAlso}
[“프로토타입”] {=프로젝트:프로토타입} 영어 명칭은 [“Prototype”] {+proj:prototype ?rdfs:seeAlso}.

## 검증 셰이프

모든 프로젝트 문서는 자체적으로 일관되어야 합니다. 이러한 셰이프는 프로젝트, 팀, 산출물에 대한 최소 구조적 요구사항을 강제합니다.

### 프로젝트 셰이프 {=프로젝트:프로젝트-셰이프 .sh:NodeShape label @ko}

모든 [프로젝트:프로젝트] {+프로젝트:프로젝트 ?sh:targetClass}가 [budget] {+#budget ?sh:property sh:name}, [status] {+#status ?sh:property sh:name}, 그리고 최소 한 명의 [sponsor] {+#sponsor ?sh:property sh:name}를 갖도록 검증합니다. ([English: ProjectShape] {+proj:ProjectShape ?rdfs:seeAlso})

[“프로젝트”] {=프로젝트:프로젝트} 영어 명칭은 [“Project”] {+proj:Project ?rdfs:seeAlso}.
{=프로젝트:프로젝트-셰이프}

#### 예산 십진수는 필수입니다 {=#budget .sh:PropertyShape sh:message}
[프로젝트:예산] {+프로젝트:예산 ?sh:path}은 정확히 [1] {sh:minCount sh:maxCount ^^xsd:integer}번 나타나야 하며 [decimal] {+xsd:decimal ?sh:datatype} 타입이어야 하고 [decimal check] {+프로젝트:DecimalCheck ?sh:js}을(를) 통과해야 합니다. ([English: ProjectShape#budget] {+proj:ProjectShape#budget ?rdfs:seeAlso})

```js {+프로젝트:DecimalCheck .sh:JSConstraint sh:script}
return /^[+-]?(\d+(\.\d*)?|\.\d+)$/.test(value.value);
```

[“예산”] {=프로젝트:예산} 영어 명칭은 [“Budget”] {+proj:budget ?rdfs:seeAlso}
[“DecimalCheck”] {=프로젝트:DecimalCheck} 영어 명칭은 [“DecimalCheck”] {+proj:DecimalCheck ?rdfs:seeAlso}.
{=프로젝트:프로젝트-셰이프}

#### 상태는 필수입니다 {=#status .sh:PropertyShape sh:message}
[프로젝트:상태] {+프로젝트:상태 ?sh:path}은 최소 [1] {sh:minCount ^^xsd:integer}번 나타나야 합니다. ([English: ProjectShape#status] {+proj:ProjectShape#status ?rdfs:seeAlso})

[“상태”] {=프로젝트:상태} 영어 명칭은 [“Status”] {+proj:status ?rdfs:seeAlso}.
{=프로젝트:프로젝트-셰이프}

#### 후원사는 필수입니다 {=#sponsor .sh:PropertyShape sh:message}
프로젝트는 최소 [1] {sh:minCount ^^xsd:integer}명의 [프로젝트:후원사] {+프로젝트:후원사 ?sh:path}의 지원을 받아야 합니다. ([English: ProjectShape#sponsor] {+proj:ProjectShape#sponsor ?rdfs:seeAlso})

[“후원사”] {=프로젝트:후원사} 영어 명칭은 [“Sponsor”] {+proj:sponsor ?rdfs:seeAlso}.

### 팀원 셰이프 {=프로젝트:사람-셰이프 .sh:NodeShape label @ko}

이 프로젝트의 모든 [prov:Person] {+prov:Person ?sh:targetClass}이 [email] {+#email ?sh:property sh:name}과 [role] {+#role ?sh:property sh:name}을 갖도록 검증합니다. ([English: PersonShape] {+proj:PersonShape ?rdfs:seeAlso})

#### 이메일은 필수입니다 {=#email .sh:PropertyShape sh:message}
[프로젝트:이메일] {+프로젝트:이메일 ?sh:path}은 정확히 [1] {sh:minCount sh:maxCount ^^xsd:integer}번 나타나야 하며 패턴 [^.+@.+$] {sh:pattern}과 일치해야 합니다. ([English: PersonShape#email] {+proj:PersonShape#email ?rdfs:seeAlso})

[“이메일”] {=프로젝트:이메일} 영어 명칭은 [“Email”] {+proj:email ?rdfs:seeAlso}.
{=프로젝트:사람-셰이프}

#### 역할은 필수입니다 {=#role .sh:PropertyShape sh:message}
[프로젝트:역할] {+프로젝트:역할 ?sh:path}은 최소 [1] {sh:minCount ^^xsd:integer}번 나타나야 합니다. ([English: PersonShape#role] {+proj:PersonShape#role ?rdfs:seeAlso})

[“역할”] {=프로젝트:역할} 영어 명칭은 [“Role”] {+proj:role ?rdfs:seeAlso}.

### 산출물 셰이프 {=프로젝트:산출물-셰이프 .sh:NodeShape label @ko}

프로젝트 활동이 산출한 모든 [prov:Entity] {+prov:Entity ?sh:targetClass}가 [label] {+#dlabel ?sh:property sh:name}과 [wasGeneratedBy] {+#generated ?sh:property sh:name} 링크를 갖도록 검증합니다. ([English: DeliverableShape] {+proj:DeliverableShape ?rdfs:seeAlso})

#### 라벨은 필수입니다 {=#dlabel .sh:PropertyShape sh:message}
모든 산출물은 최소 [1] {sh:minCount ^^xsd:integer}개의 [rdfs:label] {+rdfs:label ?sh:path}을 가져야 합니다. ([English: DeliverableShape#dlabel] {+proj:DeliverableShape#dlabel ?rdfs:seeAlso})

#### 생성 링크는 필수입니다 {=#generated .sh:PropertyShape sh:message}
모든 산출물은 최소 [1] {sh:minCount ^^xsd:integer}개의 [prov:wasGeneratedBy] {+prov:wasGeneratedBy ?sh:path} 활동으로 거슬러 추적되어야 합니다. ([English: DeliverableShape#generated] {+proj:DeliverableShape#generated ?rdfs:seeAlso})

## 프로젝트는 일정대로 진행 중입니다 {=프로젝트:일정-진술 .rdf:Statement .prov:Entity label @ko}

**동작하는 프로토타입** {+프로젝트:프로토타입 ?rdf:subject} *은* {+프로젝트:납품일 ?rdf:predicate} **2026-07-30에 원래 일정 내에 납품되었습니다** {+프로젝트:원래-일정 ?rdf:object}.
생성 주체: [개발 단계] {+프로젝트:개발-단계 ?prov:wasGeneratedBy}
파생 출처: [디자인 문서] {+프로젝트:디자인-문서 ?prov:wasDerivedFrom}
확정 시각: [2026-07-30T00:00:00Z] {prov:generatedAtTime ^^xsd:dateTime} ([English: stmt-schedule] {+proj:stmt-schedule ?rdfs:seeAlso})

[“납품일”] {=프로젝트:납품일} 영어 명칭은 [“Delivered by”] {+proj:deliveredBy ?rdfs:seeAlso}
[“원래 일정”] {=프로젝트:원래-일정} 영어 명칭은 [“Original timeline”] {+proj:original-timeline ?rdfs:seeAlso}.

## 디자인 시스템이 기반으로 채택되었습니다 {=프로젝트:디자인시스템-진술 .rdf:Statement .prov:Entity label @ko}

**디자인 문서** {+프로젝트:디자인-문서 ?rdf:subject} *는* {+prov:wasDerivedFrom ?rdf:predicate} **기존 디자인 시스템** {+프로젝트:디자인-시스템 ?rdf:object}에서 파생되었습니다.
생성 주체: [디자인 단계] {+프로젝트:디자인-단계 ?prov:wasGeneratedBy}
파생 출처: [팀 구성] {+프로젝트:팀-구성 ?prov:wasDerivedFrom}
확정 시각: [2026-06-15T00:00:00Z] {prov:generatedAtTime ^^xsd:dateTime} ([English: stmt-design-system] {+proj:stmt-design-system ?rdfs:seeAlso})
