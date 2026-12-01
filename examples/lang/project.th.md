[โปรเจกต์] <tag:alice@example.com,2026:โปรเจกต์/>
[proj] <tag:alice@example.com,2026:project/>

# การออกแบบเว็บไซต์ใหม่ {=โปรเจกต์:เว็บไซต์ .โปรเจกต์:โปรเจกต์ .prov:Plan label @th}

การออกแบบเว็บไซต์ใหม่ในไตรมาสที่ 2 ปี 2026 เป็นโครงการวงเงิน [$25,000] {โปรเจกต์:งบประมาณ ^^xsd:decimal} ดำเนินการตั้งแต่ [2026-06-01] {prov:startedAtTime ^^xsd:date} ถึง [2026-08-31] {prov:endedAtTime ^^xsd:date} ขณะนี้อยู่ในสถานะ[กำลังวางแผน] {โปรเจกต์:สถานะ @th} โดยได้รับการสนับสนุนจาก[ฝ่ายการตลาด] {+โปรเจกต์:ฝ่ายการตลาด ?โปรเจกต์:ผู้สนับสนุน .prov:Organization label @th} และ[ฝ่ายสนับสนุนลูกค้า] {+โปรเจกต์:ฝ่ายสนับสนุนลูกค้า ?โปรเจกต์:ผู้มีส่วนได้ส่วนเสีย .prov:Organization label @th} ซึ่งทั้งสองฝ่ายได้จัดทำบรีฟให้แล้ว

## ทีมงาน

มีผู้คนสามคนรวมตัวกันภายใต้[แผนเว็บไซต์ไตรมาส 2] {+โปรเจกต์:แผน-q2 .prov:Plan label @th} เพื่อรับผิดชอบโครงการนี้

### อลิซ จอห์นสัน {=โปรเจกต์:อลิซ .prov:Person label @th}

[alice@example.com] {โปรเจกต์:อีเมล} — [ผู้จัดการโครงการ] {โปรเจกต์:บทบาท @th} รับผิดชอบการส่งมอบโดยรวมและการสื่อสารกับผู้มีส่วนได้ส่วนเสีย

### บ็อบ สมิธ {=โปรเจกต์:บ็อบ .prov:Person label @th}

[bob@example.com] {โปรเจกต์:อีเมล} — [นักพัฒนา Lead] {โปรเจกต์:บทบาท @th} นำงานพัฒนาทั้ง frontend และ backend ทั้งหมด บ็อบกระทำในนามของ[อลิซ] {+โปรเจกต์:อลิซ ?prov:actedOnBehalfOf} ในฐานะผู้มีอำนาจทางเทคนิคของโครงการ

### แคโรล เดวิส {=โปรเจกต์:แคโรล .prov:Person label @th}

[carol@example.com] {โปรเจกต์:อีเมล} — [นักออกแบบ UX] {โปรเจกต์:บทบาท @th} รับผิดชอบตั้งแต่การวิจัยผู้ใช้จนถึงการออกแบบภาพลักษณ์ขั้นสุดท้าย

## การจัดทีม {=โปรเจกต์:การจัดทีม .prov:Activity label @th}

เมื่อ [2026-05-15T09:00:00Z] {prov:startedAtTime ^^xsd:dateTime} อลิซได้เรียกประชุมทีมและทำให้แผนเป็นทางการ เธอ[มีส่วนร่วมใน] {+โปรเจกต์:อลิซ ?prov:wasAssociatedWith}กิจกรรมโดยตรง และกิจกรรมดังกล่าวผลิต[เอนทิตีทีมที่จัดตั้งแล้ว] {+โปรเจกต์:โครงสร้างทีม .prov:Entity ?prov:generated label @th} — คือรายชื่อและการมอบหมายความรับผิดชอบที่ตกลงกัน ซึ่งเฟสถัด ๆ ไปต่างพึ่งพา

## เฟสออกแบบ {=โปรเจกต์:เฟสออกแบบ .prov:Activity ?prov:wasInformedBy label @th}

เฟสออกแบบเริ่มเมื่อ [2026-06-01] {prov:startedAtTime ^^xsd:date} และสิ้นสุดภายใน [2026-06-15] {prov:endedAtTime ^^xsd:date} นำโดย[แคโรล] {+โปรเจกต์:แคโรล ?prov:wasAssociatedWith} เฟสนี้ใช้[เอนทิตีทีมที่จัดตั้งแล้ว] {+โปรเจกต์:โครงสร้างทีม ?prov:used} ที่สร้างขึ้นระหว่างการจัดทีม และใช้[ระบบออกแบบที่มีอยู่] {+โปรเจกต์:ระบบออกแบบ .prov:Entity ?prov:used label @th} เป็นเส้นฐานข้อจำกัด เฟสนี้เดินจากการสัมภาษณ์ผู้ใช้ผ่าน wireframe ไปจนถึง mockup ที่ขัดเกลา และผลิต[เอกสารออกแบบ] {+โปรเจกต์:เอกสารออกแบบ .prov:Entity ?prov:generated label @th} ซึ่งการพัฒนาจะใช้เป็นฐาน

## เฟสพัฒนา {=โปรเจกต์:เฟสพัฒนา .prov:Activity ?prov:wasInformedBy label @th}

การพัฒนาดำเนินตั้งแต่ [2026-06-16] {prov:startedAtTime ^^xsd:date} ถึง [2026-07-30] {prov:endedAtTime ^^xsd:date} นำโดย[บ็อบ] {+โปรเจกต์:บ็อบ ?prov:wasAssociatedWith} ทีมใช้[เอกสารออกแบบ] {+โปรเจกต์:เอกสารออกแบบ ?prov:used} โดยตรง — ไม่มีการออกแบบใหม่ มีเพียงการ implement — ควบคู่กับ[เอกสาร API] {+โปรเจกต์:เอกสาร-api .prov:Entity ?prov:used label @th} สำหรับสัญญา backend เฟสนี้ผลิต[ต้นแบบที่ใช้งานได้] {+โปรเจกต์:ต้นแบบ .prov:Entity ?prov:generated label @th} ซึ่ง deploy ไปยัง staging

## รูปแบบการตรวจสอบ

เอกสารโครงการทุกฉบับควรสอดคล้องกันในตัวเอง รูปแบบเหล่านี้บังคับใช้ข้อกำหนดโครงสร้างขั้นต่ำสำหรับโครงการ ทีม และผลงานส่งมอบของมัน

### รูปแบบโปรเจกต์ {=โปรเจกต์:รูปแบบโปรเจกต์ .sh:NodeShape label @th}

ตรวจสอบทุก[โปรเจกต์:โปรเจกต์] {+โปรเจกต์:โปรเจกต์ ?sh:targetClass} ว่าต้องมี[budget] {+#budget ?sh:property sh:name}, [status] {+#status ?sh:property sh:name} และ[sponsor] {+#sponsor ?sh:property sh:name} อย่างน้อยหนึ่งราย

#### งบประมาณทศนิยมเป็นสิ่งจำเป็น {=#budget .sh:PropertyShape sh:message}
[โปรเจกต์:งบประมาณ] {+โปรเจกต์:งบประมาณ ?sh:path} ต้องปรากฏ [1] {sh:minCount sh:maxCount ^^xsd:integer} ครั้งพอดี เป็นชนิด [decimal] {+xsd:decimal ?sh:datatype} และผ่าน [decimal check] {+โปรเจกต์:DecimalCheck ?sh:js}

```js {+โปรเจกต์:DecimalCheck .sh:JSConstraint sh:script}
return /^[+-]?(\d+(\.\d*)?|\.\d+)$/.test(value.value);
```

#### สถานะเป็นสิ่งจำเป็น {=#status .sh:PropertyShape sh:message}
[โปรเจกต์:สถานะ] {+โปรเจกต์:สถานะ ?sh:path} ต้องปรากฏอย่างน้อย [1] {sh:minCount ^^xsd:integer} ครั้ง

#### ผู้สนับสนุนเป็นสิ่งจำเป็น {=#sponsor .sh:PropertyShape sh:message}
โครงการต้องได้รับการสนับสนุนจาก [โปรเจกต์:ผู้สนับสนุน] {+โปรเจกต์:ผู้สนับสนุน ?sh:path} อย่างน้อย [1] {sh:minCount ^^xsd:integer} ราย

### รูปแบบสมาชิกทีม {=โปรเจกต์:รูปแบบบุคคล .sh:NodeShape label @th}

ตรวจสอบทุก [prov:Person] {+prov:Person ?sh:targetClass} ในโครงการนี้ว่าต้องมี[email] {+#email ?sh:property sh:name} และ[role] {+#role ?sh:property sh:name}

#### อีเมลเป็นสิ่งจำเป็น {=#email .sh:PropertyShape sh:message}
[โปรเจกต์:อีเมล] {+โปรเจกต์:อีเมล ?sh:path} ต้องปรากฏ [1] {sh:minCount sh:maxCount ^^xsd:integer} ครั้งพอดีและตรงกับรูปแบบ [^.+@.+$] {sh:pattern}

#### บทบาทเป็นสิ่งจำเป็น {=#role .sh:PropertyShape sh:message}
[โปรเจกต์:บทบาท] {+โปรเจกต์:บทบาท ?sh:path} ต้องปรากฏอย่างน้อย [1] {sh:minCount ^^xsd:integer} ครั้ง

### รูปแบบผลงานส่งมอบ {=โปรเจกต์:รูปแบบผลงานส่งมอบ .sh:NodeShape label @th}

ตรวจสอบทุก [prov:Entity] {+prov:Entity ?sh:targetClass} ที่ผลิตโดยกิจกรรมของโครงการว่าต้องมี[label] {+#dlabel ?sh:property sh:name} และลิงก์ [wasGeneratedBy] {+#generated ?sh:property sh:name}

#### ป้ายกำกับเป็นสิ่งจำเป็น {=#dlabel .sh:PropertyShape sh:message}
ผลงานส่งมอบทุกชิ้นต้องมี [rdfs:label] {+rdfs:label ?sh:path} [1] {sh:minCount sh:maxCount ^^xsd:integer} รายการพอดี

#### ลิงก์การสร้างเป็นสิ่งจำเป็น {=#generated .sh:PropertyShape sh:message}
ผลงานส่งมอบทุกชิ้นต้องย้อนไปถึงกิจกรรม [prov:wasGeneratedBy] {+prov:wasGeneratedBy ?sh:path} อย่างน้อย [1] {sh:minCount ^^xsd:integer} กิจกรรม

## โครงการเป็นไปตามกำหนด {=โปรเจกต์:แถลงการณ์กำหนดการ .rdf:Statement .prov:Entity label @th}

**ต้นแบบที่ใช้งานได้** {+โปรเจกต์:ต้นแบบ ?rdf:subject} *ถูกส่งมอบเมื่อ* {+โปรเจกต์:วันที่ส่งมอบ ?rdf:predicate} **2026-07-30 ภายในกำหนดการเดิม** {+โปรเจกต์:กำหนดการเดิม ?rdf:object}
สร้างโดย: [เฟสพัฒนา] {+โปรเจกต์:เฟสพัฒนา ?prov:wasGeneratedBy}
สืบทอดจาก: [เอกสารออกแบบ] {+โปรเจกต์:เอกสารออกแบบ ?prov:wasDerivedFrom}
กำหนดเมื่อ: [2026-07-30T00:00:00Z] {prov:generatedAtTime ^^xsd:dateTime}

## ระบบออกแบบได้รับการนำมาใช้เป็นรากฐาน {=โปรเจกต์:แถลงการณ์ระบบออกแบบ .rdf:Statement .prov:Entity label @th}

**เอกสารออกแบบ** {+โปรเจกต์:เอกสารออกแบบ ?rdf:subject} *สืบทอดมาจาก* {+prov:wasDerivedFrom ?rdf:predicate} **ระบบออกแบบที่มีอยู่** {+โปรเจกต์:ระบบออกแบบ ?rdf:object}
สร้างโดย: [เฟสออกแบบ] {+โปรเจกต์:เฟสออกแบบ ?prov:wasGeneratedBy}
สืบทอดจาก: [การจัดทีม] {+โปรเจกต์:การจัดทีม ?prov:wasDerivedFrom}
กำหนดเมื่อ: [2026-06-15T00:00:00Z] {prov:generatedAtTime ^^xsd:dateTime}


## English Anchors

{=โปรเจกต์:อลิซ}
[alice] {+proj:alice ?rdfs:seeAlso}
{=โปรเจกต์:เอกสาร-api}
[api-docs] {+proj:api-docs ?rdfs:seeAlso}
{=โปรเจกต์:บ็อบ}
[bob] {+proj:bob ?rdfs:seeAlso}
{=โปรเจกต์:งบประมาณ}
[budget] {+proj:budget ?rdfs:seeAlso}
{=โปรเจกต์:แคโรล}
[carol] {+proj:carol ?rdfs:seeAlso}
{=โปรเจกต์:DecimalCheck}
[DecimalCheck] {+proj:DecimalCheck ?rdfs:seeAlso}
{=โปรเจกต์:รูปแบบผลงานส่งมอบ}
[DeliverableShape] {+proj:DeliverableShape ?rdfs:seeAlso}
{=โปรเจกต์:รูปแบบผลงานส่งมอบ#dlabel}
[DeliverableShape#dlabel] {+proj:DeliverableShape#dlabel ?rdfs:seeAlso}
{=โปรเจกต์:รูปแบบผลงานส่งมอบ#generated}
[DeliverableShape#generated] {+proj:DeliverableShape#generated ?rdfs:seeAlso}
{=โปรเจกต์:วันที่ส่งมอบ}
[deliveredBy] {+proj:deliveredBy ?rdfs:seeAlso}
{=โปรเจกต์:เอกสารออกแบบ}
[design-docs] {+proj:design-docs ?rdfs:seeAlso}
{=โปรเจกต์:เฟสออกแบบ}
[design-phase] {+proj:design-phase ?rdfs:seeAlso}
{=โปรเจกต์:ระบบออกแบบ}
[design-system] {+proj:design-system ?rdfs:seeAlso}
{=โปรเจกต์:เฟสพัฒนา}
[dev-phase] {+proj:dev-phase ?rdfs:seeAlso}
{=โปรเจกต์:อีเมล}
[email] {+proj:email ?rdfs:seeAlso}
{=โปรเจกต์:ฝ่ายการตลาด}
[marketing] {+proj:marketing ?rdfs:seeAlso}
{=โปรเจกต์:กำหนดการเดิม}
[original-timeline] {+proj:original-timeline ?rdfs:seeAlso}
{=โปรเจกต์:รูปแบบบุคคล}
[PersonShape] {+proj:PersonShape ?rdfs:seeAlso}
{=โปรเจกต์:รูปแบบบุคคล#email}
[PersonShape#email] {+proj:PersonShape#email ?rdfs:seeAlso}
{=โปรเจกต์:รูปแบบบุคคล#role}
[PersonShape#role] {+proj:PersonShape#role ?rdfs:seeAlso}
{=โปรเจกต์:โปรเจกต์}
[Project] {+proj:Project ?rdfs:seeAlso}
{=โปรเจกต์:รูปแบบโปรเจกต์}
[ProjectShape] {+proj:ProjectShape ?rdfs:seeAlso}
{=โปรเจกต์:รูปแบบโปรเจกต์#budget}
[ProjectShape#budget] {+proj:ProjectShape#budget ?rdfs:seeAlso}
{=โปรเจกต์:รูปแบบโปรเจกต์#sponsor}
[ProjectShape#sponsor] {+proj:ProjectShape#sponsor ?rdfs:seeAlso}
{=โปรเจกต์:รูปแบบโปรเจกต์#status}
[ProjectShape#status] {+proj:ProjectShape#status ?rdfs:seeAlso}
{=โปรเจกต์:ต้นแบบ}
[prototype] {+proj:prototype ?rdfs:seeAlso}
{=โปรเจกต์:แผน-q2}
[q2-plan] {+proj:q2-plan ?rdfs:seeAlso}
{=โปรเจกต์:บทบาท}
[role] {+proj:role ?rdfs:seeAlso}
{=โปรเจกต์:ผู้สนับสนุน}
[sponsor] {+proj:sponsor ?rdfs:seeAlso}
{=โปรเจกต์:ผู้มีส่วนได้ส่วนเสีย}
[stakeholder] {+proj:stakeholder ?rdfs:seeAlso}
{=โปรเจกต์:สถานะ}
[status] {+proj:status ?rdfs:seeAlso}
{=โปรเจกต์:แถลงการณ์ระบบออกแบบ}
[stmt-design-system] {+proj:stmt-design-system ?rdfs:seeAlso}
{=โปรเจกต์:แถลงการณ์กำหนดการ}
[stmt-schedule] {+proj:stmt-schedule ?rdfs:seeAlso}
{=โปรเจกต์:ฝ่ายสนับสนุนลูกค้า}
[support] {+proj:support ?rdfs:seeAlso}
{=โปรเจกต์:การจัดทีม}
[team-formation] {+proj:team-formation ?rdfs:seeAlso}
{=โปรเจกต์:โครงสร้างทีม}
[team-structure] {+proj:team-structure ?rdfs:seeAlso}
{=โปรเจกต์:เว็บไซต์}
[website] {+proj:website ?rdfs:seeAlso}
