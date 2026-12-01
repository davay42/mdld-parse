[项目] <tag:alice@example.com,2026:项目/>
[proj] <tag:alice@example.com,2026:project/>

# 网站改版项目 {=项目:网站 .项目:项目 .prov:Plan label @zh}

2026 年第二季度的网站改版是一项预算为 [$25,000] {项目:预算 ^^xsd:decimal} 的计划,周期从 [2026-06-01] {prov:startedAtTime ^^xsd:date} 到 [2026-08-31] {prov:endedAtTime ^^xsd:date},目前处于[规划中] {项目:状态 @zh}状态。该项目由[市场部] {+项目:市场部 ?项目:赞助方 .prov:Organization label @zh}和[客服部] {+项目:客服部 ?项目:利益相关方 .prov:Organization label @zh}共同发起,双方均提供了需求简报。 ([English: website] {+proj:website ?rdfs:seeAlso})

## 团队

三名成员在[二季度网站计划] {+项目:二季度计划 .prov:Plan label @zh}下组建,负责本项目的实施。

[「市场部」] {=项目:市场部} 的英文是 [「Marketing」] {+proj:marketing ?rdfs:seeAlso}
[「二季度计划」] {=项目:二季度计划} 的英文是 [「Q2 plan」] {+proj:q2-plan ?rdfs:seeAlso}
[「利益相关方」] {=项目:利益相关方} 的英文是 [「Stakeholder」] {+proj:stakeholder ?rdfs:seeAlso}
[「客服部」] {=项目:客服部} 的英文是 [「Customer support」] {+proj:support ?rdfs:seeAlso}。

### 爱丽丝·约翰逊 {=项目:爱丽丝 .prov:Person label @zh}

[alice@example.com] {项目:邮箱} — [项目经理] {项目:角色 @zh},负责整体交付与利益相关方沟通。 ([English: alice] {+proj:alice ?rdfs:seeAlso})

### 鲍勃·史密斯 {=项目:鲍勃 .prov:Person label @zh}

[bob@example.com] {项目:邮箱} — [首席开发] {项目:角色 @zh},负责全部前后端实现工作。鲍勃代表[爱丽丝] {+项目:爱丽丝 ?prov:actedOnBehalfOf}行事,是本项目的技术权威。 ([English: bob] {+proj:bob ?rdfs:seeAlso})

### 卡罗尔·戴维斯 {=项目:卡罗尔 .prov:Person label @zh}

[carol@example.com] {项目:邮箱} — [UX 设计师] {项目:角色 @zh},负责从用户研究到最终视觉设计的全过程。 ([English: carol] {+proj:carol ?rdfs:seeAlso})

## 团队组建 {=项目:团队组建 .prov:Activity label @zh}

在 [2026-05-15T09:00:00Z] {prov:startedAtTime ^^xsd:dateTime},爱丽丝召集了团队并正式确定了计划。她直接[参与了] {+项目:爱丽丝 ?prov:wasAssociatedWith}这项活动,并产生了[已组建的团队实体] {+项目:团队结构 .prov:Entity ?prov:generated label @zh}——即商定的人员名单与职责分配,后续各阶段均依赖于此。 ([English: team-formation] {+proj:team-formation ?rdfs:seeAlso})

[「团队结构」] {=项目:团队结构} 的英文是 [「Team structure」] {+proj:team-structure ?rdfs:seeAlso}。
{=项目:团队组建}

## 设计阶段 {=项目:设计阶段 .prov:Activity ?prov:wasInformedBy label @zh}

设计阶段从 [2026-06-01] {prov:startedAtTime ^^xsd:date}开始,至 [2026-06-15] {prov:endedAtTime ^^xsd:date}结束,由[卡罗尔] {+项目:卡罗尔 ?prov:wasAssociatedWith}负责。该阶段沿用了团队组建时确定的[已组建的团队实体] {+项目:团队结构 ?prov:used},并以[现有设计系统] {+项目:设计系统 .prov:Entity ?prov:used label @zh}作为约束基线。阶段从用户访谈到线框图再到精修 mockup,最终产出了[设计文档] {+项目:设计文档 .prov:Entity ?prov:generated label @zh},开发工作将以此为依据。 ([English: design-phase] {+proj:design-phase ?rdfs:seeAlso})

[「设计文档」] {=项目:设计文档} 的英文是 [「Design docs」] {+proj:design-docs ?rdfs:seeAlso}
[「设计系统」] {=项目:设计系统} 的英文是 [「Design system」] {+proj:design-system ?rdfs:seeAlso}。
{=项目:设计阶段}

## 开发阶段 {=项目:开发阶段 .prov:Activity ?prov:wasInformedBy label @zh}

开发阶段从 [2026-06-16] {prov:startedAtTime ^^xsd:date}持续到 [2026-07-30] {prov:endedAtTime ^^xsd:date},由[鲍勃] {+项目:鲍勃 ?prov:wasAssociatedWith}负责。团队直接使用[设计文档] {+项目:设计文档 ?prov:used}——不重新设计,只做实现——并参考[接口文档] {+项目:接口文档 .prov:Entity ?prov:used label @zh}中的后端契约。该阶段产出了部署到预发环境的[可用原型] {+项目:原型 .prov:Entity ?prov:generated label @zh}。 ([English: dev-phase] {+proj:dev-phase ?rdfs:seeAlso})

[「接口文档」] {=项目:接口文档} 的英文是 [「API docs」] {+proj:api-docs ?rdfs:seeAlso}
[「原型」] {=项目:原型} 的英文是 [「Prototype」] {+proj:prototype ?rdfs:seeAlso}。

## 校验形状

每份项目文档都应当自洽。这些形状强制执行项目、团队及其交付物的最低结构要求。

### 项目形状 {=项目:项目形状 .sh:NodeShape label @zh}

校验每个[项目:项目] {+项目:项目 ?sh:targetClass}都必须携带[budget] {+#budget ?sh:property sh:name}、[status] {+#status ?sh:property sh:name}以及至少一名[sponsor] {+#sponsor ?sh:property sh:name}。 ([English: ProjectShape] {+proj:ProjectShape ?rdfs:seeAlso})

[「项目」] {=项目:项目} 的英文是 [「Project」] {+proj:Project ?rdfs:seeAlso}。
{=项目:项目形状}

#### 预算十进制为必填项 {=#budget .sh:PropertyShape sh:message}
[项目:预算] {+项目:预算 ?sh:path} 必须恰好出现 [1] {sh:minCount sh:maxCount ^^xsd:integer} 次,为 [decimal] {+xsd:decimal ?sh:datatype} 类型并通过[decimal check] {+项目:DecimalCheck ?sh:js}。 ([English: ProjectShape#budget] {+proj:ProjectShape#budget ?rdfs:seeAlso})

```js {+项目:DecimalCheck .sh:JSConstraint sh:script}
return /^[+-]?(\d+(\.\d*)?|\.\d+)$/.test(value.value);
```

[「预算」] {=项目:预算} 的英文是 [「Budget」] {+proj:budget ?rdfs:seeAlso}
[「DecimalCheck」] {=项目:DecimalCheck} 的英文是 [「DecimalCheck」] {+proj:DecimalCheck ?rdfs:seeAlso}。
{=项目:项目形状}

#### 状态为必填项 {=#status .sh:PropertyShape sh:message}
[项目:状态] {+项目:状态 ?sh:path} 必须至少出现 [1] {sh:minCount ^^xsd:integer} 次。 ([English: ProjectShape#status] {+proj:ProjectShape#status ?rdfs:seeAlso})

[「状态」] {=项目:状态} 的英文是 [「Status」] {+proj:status ?rdfs:seeAlso}。
{=项目:项目形状}

#### 赞助方为必填项 {=#sponsor .sh:PropertyShape sh:message}
每个项目必须至少由 [1] {sh:minCount ^^xsd:integer} 个[项目:赞助方] {+项目:赞助方 ?sh:path} 支持。 ([English: ProjectShape#sponsor] {+proj:ProjectShape#sponsor ?rdfs:seeAlso})

[「赞助方」] {=项目:赞助方} 的英文是 [「Sponsor」] {+proj:sponsor ?rdfs:seeAlso}。

### 团队成员形状 {=项目:人员形状 .sh:NodeShape label @zh}

校验本项目中每个 [prov:Person] {+prov:Person ?sh:targetClass} 都必须具有[email] {+#email ?sh:property sh:name}和[role] {+#role ?sh:property sh:name}。 ([English: PersonShape] {+proj:PersonShape ?rdfs:seeAlso})

#### 邮箱为必填项 {=#email .sh:PropertyShape sh:message}
[项目:邮箱] {+项目:邮箱 ?sh:path} 必须恰好出现 [1] {sh:minCount sh:maxCount ^^xsd:integer} 次,且符合模式 [^.+@.+$] {sh:pattern}。 ([English: PersonShape#email] {+proj:PersonShape#email ?rdfs:seeAlso})

[「邮箱」] {=项目:邮箱} 的英文是 [「Email」] {+proj:email ?rdfs:seeAlso}。
{=项目:人员形状}

#### 角色为必填项 {=#role .sh:PropertyShape sh:message}
[项目:角色] {+项目:角色 ?sh:path} 必须至少出现 [1] {sh:minCount ^^xsd:integer} 次。 ([English: PersonShape#role] {+proj:PersonShape#role ?rdfs:seeAlso})

[「角色」] {=项目:角色} 的英文是 [「Role」] {+proj:role ?rdfs:seeAlso}。

### 交付物形状 {=项目:交付物形状 .sh:NodeShape label @zh}

校验每个由项目活动产出的 [prov:Entity] {+prov:Entity ?sh:targetClass} 都必须具有[label] {+#dlabel ?sh:property sh:name}和 [wasGeneratedBy] {+#generated ?sh:property sh:name} 链接。 ([English: DeliverableShape] {+proj:DeliverableShape ?rdfs:seeAlso})

#### 标签为必填项 {=#dlabel .sh:PropertyShape sh:message}
每个交付物必须至少具有 [1] {sh:minCount ^^xsd:integer} 个 [rdfs:label] {+rdfs:label ?sh:path}。 ([English: DeliverableShape#dlabel] {+proj:DeliverableShape#dlabel ?rdfs:seeAlso})

#### 生成链接为必填项 {=#generated .sh:PropertyShape sh:message}
每个交付物必须至少可追溯到 [1] {sh:minCount ^^xsd:integer} 个 [prov:wasGeneratedBy] {+prov:wasGeneratedBy ?sh:path} 活动。 ([English: DeliverableShape#generated] {+proj:DeliverableShape#generated ?rdfs:seeAlso})

## 项目按期推进 {=项目:时间表声明 .rdf:Statement .prov:Entity label @zh}

**可用原型** {+项目:原型 ?rdf:subject} *于* {+项目:交付日期 ?rdf:predicate} **2026-07-30 交付,在原定时间线内** {+项目:原定时间线 ?rdf:object}。
生成于:[开发阶段] {+项目:开发阶段 ?prov:wasGeneratedBy}
派生自:[设计文档] {+项目:设计文档 ?prov:wasDerivedFrom}
确定于: [2026-07-30T00:00:00Z] {prov:generatedAtTime ^^xsd:dateTime} ([English: stmt-schedule] {+proj:stmt-schedule ?rdfs:seeAlso})

[「交付日期」] {=项目:交付日期} 的英文是 [「Delivered by」] {+proj:deliveredBy ?rdfs:seeAlso}
[「原定时间线」] {=项目:原定时间线} 的英文是 [「Original timeline」] {+proj:original-timeline ?rdfs:seeAlso}。

## 设计系统被采纳为基础 {=项目:设计系统声明 .rdf:Statement .prov:Entity label @zh}

**设计文档** {+项目:设计文档 ?rdf:subject} *派生自* {+prov:wasDerivedFrom ?rdf:predicate} **现有设计系统** {+项目:设计系统 ?rdf:object}。
生成于:[设计阶段] {+项目:设计阶段 ?prov:wasGeneratedBy}
派生自:[团队组建] {+项目:团队组建 ?prov:wasDerivedFrom}
确定于: [2026-06-15T00:00:00Z] {prov:generatedAtTime ^^xsd:dateTime} ([English: stmt-design-system] {+proj:stmt-design-system ?rdfs:seeAlso})
