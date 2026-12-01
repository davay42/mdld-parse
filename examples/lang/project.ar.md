[مشروع] <tag:alice@example.com,2026:مشروع/>
[proj] <tag:alice@example.com,2026:project/>

# إعادة تصميم الموقع {=مشروع:موقع .مشروع:مشروع .prov:Plan label @ar}

إعادة تصميم موقع الويب في الربع الثاني 2026 هي مبادرة بميزانية [$25,000] {مشروع:الميزانية ^^xsd:decimal} تمتد من [2026-06-01] {prov:startedAtTime ^^xsd:date} إلى [2026-08-31] {prov:endedAtTime ^^xsd:date}، وهي حاليًا في حالة [قيد التخطيط] {مشروع:الحالة @ar}. تدعمها [إدارة التسويق] {+مشروع:التسويق ?مشروع:الراعي .prov:Organization label @ar} و[دعم العملاء] {+مشروع:دعم-العملاء ?مشروع:صاحب-مصلحة .prov:Organization label @ar}، وكلاهما قدّم المطلوب.

## الفريق

ثلاثة أشخاص جُمعوا في إطار [خطة موقع الربع الثاني] {+مشروع:خطة-الربع-الثاني .prov:Plan label @ar} لتشكيل هذا المشروع.

### أليس جونسون {=مشروع:أليس .prov:Person label @ar}

[alice@example.com] {مشروع:البريد-الإلكتروني} — [مديرة المشروع] {مشروع:الدور @ar}، مسؤولة عن التسليم الكلي والتواصل مع أصحاب المصلحة.

### بوب سميث {=مشروع:بوب .prov:Person label @ar}

[bob@example.com] {مشروع:البريد-الإلكتروني} — [المطور الرئيسي] {مشروع:الدور @ar}، يقود جميع أعمال التنفيذ للواجهة الأمامية والخلفية. يتصرف بوب نيابة عن [أليس] {+مشروع:أليس ?prov:actedOnBehalfOf} بصفته السلطة التقنية للمشروع.

### كارول ديفيس {=مشروع:كارول .prov:Person label @ar}

[carol@example.com] {مشروع:البريد-الإلكتروني} — [مصممة تجربة المستخدم] {مشروع:الدور @ar}، مسؤولة عن بحث المستخدمين وحتى التصميم البصري النهائي.

## تشكيل الفريق {=مشروع:تشكيل-الفريق .prov:Activity label @ar}

في [2026-05-15T09:00:00Z] {prov:startedAtTime ^^xsd:dateTime} عقدت أليس الفريق ورسمت الخطة رسميًا. كانت [مرتبطة بـ] {+مشروع:أليس ?prov:wasAssociatedWith} النشاط مباشرة، وأنتجت [كيان الفريق المُشكَّل] {+مشروع:هيكل-الفريق .prov:Entity ?prov:generated label @ar} — أي التشكيلة المتفق عليها وتوزيع المسؤوليات التي تعتمد عليها المراحل اللاحقة.

## مرحلة التصميم {=مشروع:مرحلة-التصميم .prov:Activity ?prov:wasInformedBy label @ar}

انطلقت مرحلة التصميم في [2026-06-01] {prov:startedAtTime ^^xsd:date} واكتملت بحلول [2026-06-15] {prov:endedAtTime ^^xsd:date}، وقادها [كارول] {+مشروع:كارول ?prov:wasAssociatedWith}. استندت إلى [كيان الفريق المُشكَّل] {+مشروع:هيكل-الفريق ?prov:used} الذي أُنشئ أثناء تشكيل الفريق، واستعانت [بنظام التصميم القائم] {+مشروع:نظام-التصميم .prov:Entity ?prov:used label @ar} كخط أساس للقيود. انتقلت المرحلة من مقابلات المستخدمين إلى الإطارات الشبكية ثم إلى النماذج النهائية، وأنتجت [وثائق التصميم] {+مشروع:وثائق-التصميم .prov:Entity ?prov:generated label @ar} التي سيُبنى عليها التطوير.

## مرحلة التطوير {=مشروع:مرحلة-التطوير .prov:Activity ?prov:wasInformedBy label @ar}

امتد التطوير من [2026-06-16] {prov:startedAtTime ^^xsd:date} إلى [2026-07-30] {prov:endedAtTime ^^xsd:date}، وقاده [بوب] {+مشروع:بوب ?prov:wasAssociatedWith}. استخدم الفريق [وثائق التصميم] {+مشروع:وثائق-التصميم ?prov:used} مباشرة — دون إعادة تصميم، مجرد تنفيذ — إلى جانب [وثائق الواجهة البرمجية] {+مشروع:وثائق-الواجهة .prov:Entity ?prov:used label @ar} لعقود الواجهة الخلفية. وأنتجت المرحلة [النموذج الأولي العامل] {+مشروع:نموذج-أولي .prov:Entity ?prov:generated label @ar} المنشور على بيئة الاختبار.

## أشكال التحقق

ينبغي أن يكون كل مستند مشروع متسقًا ذاتيًا. تفرض هذه الأشكال الحد الأدنى من المتطلبات الهيكلية للمشروع وفريقه ومخرجاته.

### شكل المشروع {=مشروع:شكل-المشروع .sh:NodeShape label @ar}

يتحقق من كل [مشروع:مشروع] {+مشروع:مشروع ?sh:targetClass} ليحمل [budget] {+#budget ?sh:property sh:name} و[status] {+#status ?sh:property sh:name} و[sponsor] {+#sponsor ?sh:property sh:name} واحدًا على الأقل.

#### الميزانية العشرية مطلوبة {=#budget .sh:PropertyShape sh:message}
يجب أن يظهر [مشروع:الميزانية] {+مشروع:الميزانية ?sh:path} بالضبط [1] {sh:minCount sh:maxCount ^^xsd:integer} مرة، وأن يكون من نوع [decimal] {+xsd:decimal ?sh:datatype}، وأن يجتاز [decimal check] {+مشروع:DecimalCheck ?sh:js}.

```js {+مشروع:DecimalCheck .sh:JSConstraint sh:script}
return /^[+-]?(\d+(\.\d*)?|\.\d+)$/.test(value.value);
```

#### الحالة مطلوبة {=#status .sh:PropertyShape sh:message}
يجب أن يظهر [مشروع:الحالة] {+مشروع:الحالة ?sh:path} مرة واحدة على الأقل [1] {sh:minCount ^^xsd:integer}.

#### الراعي مطلوب {=#sponsor .sh:PropertyShape sh:message}
يجب أن يدعم المشروع [1] {sh:minCount ^^xsd:integer} على الأقل من [مشروع:الراعي] {+مشروع:الراعي ?sh:path}.

### شكل عضو الفريق {=مشروع:شكل-الشخص .sh:NodeShape label @ar}

يتحقق من كل [prov:Person] {+prov:Person ?sh:targetClass} في هذا المشروع ليكون لديه [email] {+#email ?sh:property sh:name} و[role] {+#role ?sh:property sh:name}.

#### البريد الإلكتروني مطلوب {=#email .sh:PropertyShape sh:message}
يجب أن يظهر [مشروع:البريد-الإلكتروني] {+مشروع:البريد-الإلكتروني ?sh:path} بالضبط [1] {sh:minCount sh:maxCount ^^xsd:integer} مرة وأن يطابق النمط [^.+@.+$] {sh:pattern}.

#### الدور مطلوب {=#role .sh:PropertyShape sh:message}
يجب أن يظهر [مشروع:الدور] {+مشروع:الدور ?sh:path} مرة واحدة على الأقل [1] {sh:minCount ^^xsd:integer}.

### شكل المخرجات {=مشروع:شكل-التسليم .sh:NodeShape label @ar}

يتحقق من كل [prov:Entity] {+prov:Entity ?sh:targetClass} تنتجه أنشطة المشروع ليكون لديه [label] {+#dlabel ?sh:property sh:name} ورابط [wasGeneratedBy] {+#generated ?sh:property sh:name}.

#### التسمية مطلوبة {=#dlabel .sh:PropertyShape sh:message}
يجب أن يكون لكل مخرجات [1] {sh:minCount sh:maxCount ^^xsd:integer} بالضبط من [rdfs:label] {+rdfs:label ?sh:path}.

#### رابط التوليد مطلوب {=#generated .sh:PropertyShape sh:message}
يجب أن تعود كل مخرجات إلى [1] {sh:minCount ^^xsd:integer} على الأقل من أنشطة [prov:wasGeneratedBy] {+prov:wasGeneratedBy ?sh:path}.

## المشروع يسير وفق الجدول {=مشروع:بيان-الجدول-الزمني .rdf:Statement .prov:Entity label @ar}

**النموذج الأولي العامل** {+مشروع:نموذج-أولي ?rdf:subject} *سُلّم في* {+مشروع:تاريخ-التسليم ?rdf:predicate} **2026-07-30، ضمن الجدول الزمني الأصلي** {+مشروع:الجدول-الزمني-الأصلي ?rdf:object}.
أُنتج بواسطة: [مرحلة التطوير] {+مشروع:مرحلة-التطوير ?prov:wasGeneratedBy}
مشتق من: [وثائق التصميم] {+مشروع:وثائق-التصميم ?prov:wasDerivedFrom}
ثُبّت في: [2026-07-30T00:00:00Z] {prov:generatedAtTime ^^xsd:dateTime}

## تبنّي نظام التصميم كأساس {=مشروع:بيان-نظام-التصميم .rdf:Statement .prov:Entity label @ar}

**وثائق التصميم** {+مشروع:وثائق-التصميم ?rdf:subject} *مشتقة من* {+prov:wasDerivedFrom ?rdf:predicate} **نظام التصميم القائم** {+مشروع:نظام-التصميم ?rdf:object}.
أُنتج بواسطة: [مرحلة التصميم] {+مشروع:مرحلة-التصميم ?prov:wasGeneratedBy}
مشتق من: [تشكيل الفريق] {+مشروع:تشكيل-الفريق ?prov:wasDerivedFrom}
ثُبّت في: [2026-06-15T00:00:00Z] {prov:generatedAtTime ^^xsd:dateTime}


## English Anchors

{=مشروع:أليس}
[alice] {+proj:alice ?rdfs:seeAlso}
{=مشروع:وثائق-الواجهة}
[api-docs] {+proj:api-docs ?rdfs:seeAlso}
{=مشروع:بوب}
[bob] {+proj:bob ?rdfs:seeAlso}
{=مشروع:الميزانية}
[budget] {+proj:budget ?rdfs:seeAlso}
{=مشروع:كارول}
[carol] {+proj:carol ?rdfs:seeAlso}
{=مشروع:DecimalCheck}
[DecimalCheck] {+proj:DecimalCheck ?rdfs:seeAlso}
{=مشروع:شكل-التسليم}
[DeliverableShape] {+proj:DeliverableShape ?rdfs:seeAlso}
{=مشروع:شكل-التسليم#dlabel}
[DeliverableShape#dlabel] {+proj:DeliverableShape#dlabel ?rdfs:seeAlso}
{=مشروع:شكل-التسليم#generated}
[DeliverableShape#generated] {+proj:DeliverableShape#generated ?rdfs:seeAlso}
{=مشروع:تاريخ-التسليم}
[deliveredBy] {+proj:deliveredBy ?rdfs:seeAlso}
{=مشروع:وثائق-التصميم}
[design-docs] {+proj:design-docs ?rdfs:seeAlso}
{=مشروع:مرحلة-التصميم}
[design-phase] {+proj:design-phase ?rdfs:seeAlso}
{=مشروع:نظام-التصميم}
[design-system] {+proj:design-system ?rdfs:seeAlso}
{=مشروع:مرحلة-التطوير}
[dev-phase] {+proj:dev-phase ?rdfs:seeAlso}
{=مشروع:البريد-الإلكتروني}
[email] {+proj:email ?rdfs:seeAlso}
{=مشروع:التسويق}
[marketing] {+proj:marketing ?rdfs:seeAlso}
{=مشروع:الجدول-الزمني-الأصلي}
[original-timeline] {+proj:original-timeline ?rdfs:seeAlso}
{=مشروع:شكل-الشخص}
[PersonShape] {+proj:PersonShape ?rdfs:seeAlso}
{=مشروع:شكل-الشخص#email}
[PersonShape#email] {+proj:PersonShape#email ?rdfs:seeAlso}
{=مشروع:شكل-الشخص#role}
[PersonShape#role] {+proj:PersonShape#role ?rdfs:seeAlso}
{=مشروع:مشروع}
[Project] {+proj:Project ?rdfs:seeAlso}
{=مشروع:شكل-المشروع}
[ProjectShape] {+proj:ProjectShape ?rdfs:seeAlso}
{=مشروع:شكل-المشروع#budget}
[ProjectShape#budget] {+proj:ProjectShape#budget ?rdfs:seeAlso}
{=مشروع:شكل-المشروع#sponsor}
[ProjectShape#sponsor] {+proj:ProjectShape#sponsor ?rdfs:seeAlso}
{=مشروع:شكل-المشروع#status}
[ProjectShape#status] {+proj:ProjectShape#status ?rdfs:seeAlso}
{=مشروع:نموذج-أولي}
[prototype] {+proj:prototype ?rdfs:seeAlso}
{=مشروع:خطة-الربع-الثاني}
[q2-plan] {+proj:q2-plan ?rdfs:seeAlso}
{=مشروع:الدور}
[role] {+proj:role ?rdfs:seeAlso}
{=مشروع:الراعي}
[sponsor] {+proj:sponsor ?rdfs:seeAlso}
{=مشروع:صاحب-مصلحة}
[stakeholder] {+proj:stakeholder ?rdfs:seeAlso}
{=مشروع:الحالة}
[status] {+proj:status ?rdfs:seeAlso}
{=مشروع:بيان-نظام-التصميم}
[stmt-design-system] {+proj:stmt-design-system ?rdfs:seeAlso}
{=مشروع:بيان-الجدول-الزمني}
[stmt-schedule] {+proj:stmt-schedule ?rdfs:seeAlso}
{=مشروع:دعم-العملاء}
[support] {+proj:support ?rdfs:seeAlso}
{=مشروع:تشكيل-الفريق}
[team-formation] {+proj:team-formation ?rdfs:seeAlso}
{=مشروع:هيكل-الفريق}
[team-structure] {+proj:team-structure ?rdfs:seeAlso}
{=مشروع:موقع}
[website] {+proj:website ?rdfs:seeAlso}
