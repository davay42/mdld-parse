[مشروع] <tag:alice@example.com,2026:مشروع/>
[proj] <tag:alice@example.com,2026:project/>

# إعادة تصميم الموقع {=مشروع:موقع .مشروع:مشروع .prov:Plan label @ar}

إعادة تصميم موقع الويب في الربع الثاني 2026 هي مبادرة بميزانية [$25,000] {مشروع:الميزانية ^^xsd:decimal} تمتد من [2026-06-01] {prov:startedAtTime ^^xsd:date} إلى [2026-08-31] {prov:endedAtTime ^^xsd:date}، وهي حاليًا في حالة [قيد التخطيط] {مشروع:الحالة @ar}. تدعمها [إدارة التسويق] {+مشروع:التسويق ?مشروع:الراعي .prov:Organization label @ar} و[دعم العملاء] {+مشروع:دعم-العملاء ?مشروع:صاحب-مصلحة .prov:Organization label @ar}، وكلاهما قدّم المطلوب. ([English: website] {+proj:website ?rdfs:seeAlso})

## الفريق

ثلاثة أشخاص جُمعوا في إطار [خطة موقع الربع الثاني] {+مشروع:خطة-الربع-الثاني .prov:Plan label @ar} لتشكيل هذا المشروع.

[«التسويق»] {=مشروع:التسويق} يعني بالإنجليزية [«Marketing»] {+proj:marketing ?rdfs:seeAlso}
[«خطة الربع الثاني»] {=مشروع:خطة-الربع-الثاني} يعني بالإنجليزية [«Q2 plan»] {+proj:q2-plan ?rdfs:seeAlso}
[«صاحب مصلحة»] {=مشروع:صاحب-مصلحة} يعني بالإنجليزية [«Stakeholder»] {+proj:stakeholder ?rdfs:seeAlso}
[«دعم العملاء»] {=مشروع:دعم-العملاء} يعني بالإنجليزية [«Customer support»] {+proj:support ?rdfs:seeAlso}.

### أليس جونسون {=مشروع:أليس .prov:Person label @ar}

[alice@example.com] {مشروع:البريد-الإلكتروني} — [مديرة المشروع] {مشروع:الدور @ar}، مسؤولة عن التسليم الكلي والتواصل مع أصحاب المصلحة. ([English: alice] {+proj:alice ?rdfs:seeAlso})

### بوب سميث {=مشروع:بوب .prov:Person label @ar}

[bob@example.com] {مشروع:البريد-الإلكتروني} — [المطور الرئيسي] {مشروع:الدور @ar}، يقود جميع أعمال التنفيذ للواجهة الأمامية والخلفية. يتصرف بوب نيابة عن [أليس] {+مشروع:أليس ?prov:actedOnBehalfOf} بصفته السلطة التقنية للمشروع. ([English: bob] {+proj:bob ?rdfs:seeAlso})

### كارول ديفيس {=مشروع:كارول .prov:Person label @ar}

[carol@example.com] {مشروع:البريد-الإلكتروني} — [مصممة تجربة المستخدم] {مشروع:الدور @ar}، مسؤولة عن بحث المستخدمين وحتى التصميم البصري النهائي. ([English: carol] {+proj:carol ?rdfs:seeAlso})

## تشكيل الفريق {=مشروع:تشكيل-الفريق .prov:Activity label @ar}

في [2026-05-15T09:00:00Z] {prov:startedAtTime ^^xsd:dateTime} عقدت أليس الفريق ورسمت الخطة رسميًا. كانت [مرتبطة بـ] {+مشروع:أليس ?prov:wasAssociatedWith} النشاط مباشرة، وأنتجت [كيان الفريق المُشكَّل] {+مشروع:هيكل-الفريق .prov:Entity ?prov:generated label @ar} — أي التشكيلة المتفق عليها وتوزيع المسؤوليات التي تعتمد عليها المراحل اللاحقة. ([English: team-formation] {+proj:team-formation ?rdfs:seeAlso})

[«هيكل الفريق»] {=مشروع:هيكل-الفريق} يعني بالإنجليزية [«Team structure»] {+proj:team-structure ?rdfs:seeAlso}.
{=مشروع:تشكيل-الفريق}

## مرحلة التصميم {=مشروع:مرحلة-التصميم .prov:Activity ?prov:wasInformedBy label @ar}

انطلقت مرحلة التصميم في [2026-06-01] {prov:startedAtTime ^^xsd:date} واكتملت بحلول [2026-06-15] {prov:endedAtTime ^^xsd:date}، وقادها [كارول] {+مشروع:كارول ?prov:wasAssociatedWith}. استندت إلى [كيان الفريق المُشكَّل] {+مشروع:هيكل-الفريق ?prov:used} الذي أُنشئ أثناء تشكيل الفريق، واستعانت [بنظام التصميم القائم] {+مشروع:نظام-التصميم .prov:Entity ?prov:used label @ar} كخط أساس للقيود. انتقلت المرحلة من مقابلات المستخدمين إلى الإطارات الشبكية ثم إلى النماذج النهائية، وأنتجت [وثائق التصميم] {+مشروع:وثائق-التصميم .prov:Entity ?prov:generated label @ar} التي سيُبنى عليها التطوير. ([English: design-phase] {+proj:design-phase ?rdfs:seeAlso})

[«وثائق التصميم»] {=مشروع:وثائق-التصميم} يعني بالإنجليزية [«Design docs»] {+proj:design-docs ?rdfs:seeAlso}
[«نظام التصميم»] {=مشروع:نظام-التصميم} يعني بالإنجليزية [«Design system»] {+proj:design-system ?rdfs:seeAlso}.
{=مشروع:مرحلة-التصميم}

## مرحلة التطوير {=مشروع:مرحلة-التطوير .prov:Activity ?prov:wasInformedBy label @ar}

امتد التطوير من [2026-06-16] {prov:startedAtTime ^^xsd:date} إلى [2026-07-30] {prov:endedAtTime ^^xsd:date}، وقاده [بوب] {+مشروع:بوب ?prov:wasAssociatedWith}. استخدم الفريق [وثائق التصميم] {+مشروع:وثائق-التصميم ?prov:used} مباشرة — دون إعادة تصميم، مجرد تنفيذ — إلى جانب [وثائق الواجهة البرمجية] {+مشروع:وثائق-الواجهة .prov:Entity ?prov:used label @ar} لعقود الواجهة الخلفية. وأنتجت المرحلة [النموذج الأولي العامل] {+مشروع:نموذج-أولي .prov:Entity ?prov:generated label @ar} المنشور على بيئة الاختبار. ([English: dev-phase] {+proj:dev-phase ?rdfs:seeAlso})

[«وثائق الواجهة»] {=مشروع:وثائق-الواجهة} يعني بالإنجليزية [«API docs»] {+proj:api-docs ?rdfs:seeAlso}
[«نموذج أولي»] {=مشروع:نموذج-أولي} يعني بالإنجليزية [«Prototype»] {+proj:prototype ?rdfs:seeAlso}.

## أشكال التحقق

ينبغي أن يكون كل مستند مشروع متسقًا ذاتيًا. تفرض هذه الأشكال الحد الأدنى من المتطلبات الهيكلية للمشروع وفريقه ومخرجاته.

### شكل المشروع {=مشروع:شكل-المشروع .sh:NodeShape label @ar}

يتحقق من كل [مشروع:مشروع] {+مشروع:مشروع ?sh:targetClass} ليحمل [budget] {+#budget ?sh:property sh:name} و[status] {+#status ?sh:property sh:name} و[sponsor] {+#sponsor ?sh:property sh:name} واحدًا على الأقل. ([English: ProjectShape] {+proj:ProjectShape ?rdfs:seeAlso})

[«مشروع»] {=مشروع:مشروع} يعني بالإنجليزية [«Project»] {+proj:Project ?rdfs:seeAlso}.
{=مشروع:شكل-المشروع}

#### الميزانية العشرية مطلوبة {=#budget .sh:PropertyShape sh:message}
يجب أن يظهر [مشروع:الميزانية] {+مشروع:الميزانية ?sh:path} بالضبط [1] {sh:minCount sh:maxCount ^^xsd:integer} مرة، وأن يكون من نوع [decimal] {+xsd:decimal ?sh:datatype}، وأن يجتاز [decimal check] {+مشروع:DecimalCheck ?sh:js}. ([English: ProjectShape#budget] {+proj:ProjectShape#budget ?rdfs:seeAlso})

```js {+مشروع:DecimalCheck .sh:JSConstraint sh:script}
return /^[+-]?(\d+(\.\d*)?|\.\d+)$/.test(value.value);
```

[«الميزانية»] {=مشروع:الميزانية} يعني بالإنجليزية [«Budget»] {+proj:budget ?rdfs:seeAlso}
[«DecimalCheck»] {=مشروع:DecimalCheck} يعني بالإنجليزية [«DecimalCheck»] {+proj:DecimalCheck ?rdfs:seeAlso}.
{=مشروع:شكل-المشروع}

#### الحالة مطلوبة {=#status .sh:PropertyShape sh:message}
يجب أن يظهر [مشروع:الحالة] {+مشروع:الحالة ?sh:path} مرة واحدة على الأقل [1] {sh:minCount ^^xsd:integer}. ([English: ProjectShape#status] {+proj:ProjectShape#status ?rdfs:seeAlso})

[«الحالة»] {=مشروع:الحالة} يعني بالإنجليزية [«Status»] {+proj:status ?rdfs:seeAlso}.
{=مشروع:شكل-المشروع}

#### الراعي مطلوب {=#sponsor .sh:PropertyShape sh:message}
يجب أن يدعم المشروع [1] {sh:minCount ^^xsd:integer} على الأقل من [مشروع:الراعي] {+مشروع:الراعي ?sh:path}. ([English: ProjectShape#sponsor] {+proj:ProjectShape#sponsor ?rdfs:seeAlso})

[«الراعي»] {=مشروع:الراعي} يعني بالإنجليزية [«Sponsor»] {+proj:sponsor ?rdfs:seeAlso}.

### شكل عضو الفريق {=مشروع:شكل-الشخص .sh:NodeShape label @ar}

يتحقق من كل [prov:Person] {+prov:Person ?sh:targetClass} في هذا المشروع ليكون لديه [email] {+#email ?sh:property sh:name} و[role] {+#role ?sh:property sh:name}. ([English: PersonShape] {+proj:PersonShape ?rdfs:seeAlso})

#### البريد الإلكتروني مطلوب {=#email .sh:PropertyShape sh:message}
يجب أن يظهر [مشروع:البريد-الإلكتروني] {+مشروع:البريد-الإلكتروني ?sh:path} بالضبط [1] {sh:minCount sh:maxCount ^^xsd:integer} مرة وأن يطابق النمط [^.+@.+$] {sh:pattern}. ([English: PersonShape#email] {+proj:PersonShape#email ?rdfs:seeAlso})

[«البريد الإلكتروني»] {=مشروع:البريد-الإلكتروني} يعني بالإنجليزية [«Email»] {+proj:email ?rdfs:seeAlso}.
{=مشروع:شكل-الشخص}

#### الدور مطلوب {=#role .sh:PropertyShape sh:message}
يجب أن يظهر [مشروع:الدور] {+مشروع:الدور ?sh:path} مرة واحدة على الأقل [1] {sh:minCount ^^xsd:integer}. ([English: PersonShape#role] {+proj:PersonShape#role ?rdfs:seeAlso})

[«الدور»] {=مشروع:الدور} يعني بالإنجليزية [«Role»] {+proj:role ?rdfs:seeAlso}.

### شكل المخرجات {=مشروع:شكل-التسليم .sh:NodeShape label @ar}

يتحقق من كل [prov:Entity] {+prov:Entity ?sh:targetClass} تنتجه أنشطة المشروع ليكون لديه [label] {+#dlabel ?sh:property sh:name} ورابط [wasGeneratedBy] {+#generated ?sh:property sh:name}. ([English: DeliverableShape] {+proj:DeliverableShape ?rdfs:seeAlso})

#### التسمية مطلوبة {=#dlabel .sh:PropertyShape sh:message}
يجب أن يكون لكل مخرجات [1] {sh:minCount ^^xsd:integer} على الأقل من [rdfs:label] {+rdfs:label ?sh:path}. ([English: DeliverableShape#dlabel] {+proj:DeliverableShape#dlabel ?rdfs:seeAlso})

#### رابط التوليد مطلوب {=#generated .sh:PropertyShape sh:message}
يجب أن تعود كل مخرجات إلى [1] {sh:minCount ^^xsd:integer} على الأقل من أنشطة [prov:wasGeneratedBy] {+prov:wasGeneratedBy ?sh:path}. ([English: DeliverableShape#generated] {+proj:DeliverableShape#generated ?rdfs:seeAlso})

## المشروع يسير وفق الجدول {=مشروع:بيان-الجدول-الزمني .rdf:Statement .prov:Entity label @ar}

**النموذج الأولي العامل** {+مشروع:نموذج-أولي ?rdf:subject} *سُلّم في* {+مشروع:تاريخ-التسليم ?rdf:predicate} **2026-07-30، ضمن الجدول الزمني الأصلي** {+مشروع:الجدول-الزمني-الأصلي ?rdf:object}.
أُنتج بواسطة: [مرحلة التطوير] {+مشروع:مرحلة-التطوير ?prov:wasGeneratedBy}
مشتق من: [وثائق التصميم] {+مشروع:وثائق-التصميم ?prov:wasDerivedFrom}
ثُبّت في: [2026-07-30T00:00:00Z] {prov:generatedAtTime ^^xsd:dateTime} ([English: stmt-schedule] {+proj:stmt-schedule ?rdfs:seeAlso})

[«تاريخ التسليم»] {=مشروع:تاريخ-التسليم} يعني بالإنجليزية [«Delivered by»] {+proj:deliveredBy ?rdfs:seeAlso}
[«الجدول الزمني الأصلي»] {=مشروع:الجدول-الزمني-الأصلي} يعني بالإنجليزية [«Original timeline»] {+proj:original-timeline ?rdfs:seeAlso}.

## تبنّي نظام التصميم كأساس {=مشروع:بيان-نظام-التصميم .rdf:Statement .prov:Entity label @ar}

**وثائق التصميم** {+مشروع:وثائق-التصميم ?rdf:subject} *مشتقة من* {+prov:wasDerivedFrom ?rdf:predicate} **نظام التصميم القائم** {+مشروع:نظام-التصميم ?rdf:object}.
أُنتج بواسطة: [مرحلة التصميم] {+مشروع:مرحلة-التصميم ?prov:wasGeneratedBy}
مشتق من: [تشكيل الفريق] {+مشروع:تشكيل-الفريق ?prov:wasDerivedFrom}
ثُبّت في: [2026-06-15T00:00:00Z] {prov:generatedAtTime ^^xsd:dateTime} ([English: stmt-design-system] {+proj:stmt-design-system ?rdfs:seeAlso})
