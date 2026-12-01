[proj] <tag:alice@example.com,2026:project/>

## DecimalCheck {=proj:DecimalCheck .sh:JSConstraint}
[return /^[+-]?(\d+(\.\d*)?|\.\d+)$/.test(value.value);] {sh:script}

## Deliverable Shape {=proj:DeliverableShape .sh:NodeShape label}
[proj:DeliverableShape#dlabel] {+proj:DeliverableShape#dlabel ?sh:property}
[proj:DeliverableShape#generated] {+proj:DeliverableShape#generated ?sh:property}
[prov:Entity] {+prov:Entity ?sh:targetClass}

## DeliverableShape#dlabel {=proj:DeliverableShape#dlabel .sh:PropertyShape}
[Label is required] {sh:message}
`1` {sh:minCount ^^xsd:integer}
[label] {sh:name}
[label] {+label ?sh:path}

## DeliverableShape#generated {=proj:DeliverableShape#generated .sh:PropertyShape}
[Generation link is required] {sh:message}
`1` {sh:minCount ^^xsd:integer}
[wasGeneratedBy] {sh:name}
[prov:wasGeneratedBy] {+prov:wasGeneratedBy ?sh:path}

## Team Member Shape {=proj:PersonShape .sh:NodeShape label}
[proj:PersonShape#email] {+proj:PersonShape#email ?sh:property}
[proj:PersonShape#role] {+proj:PersonShape#role ?sh:property}
[prov:Person] {+prov:Person ?sh:targetClass}

## PersonShape#email {=proj:PersonShape#email .sh:PropertyShape}
`1` {sh:maxCount ^^xsd:integer}
[Email is required] {sh:message}
`1` {sh:minCount ^^xsd:integer}
[email] {sh:name}
[^.+@.+$] {sh:pattern}
[proj:email] {+proj:email ?sh:path}

## PersonShape#role {=proj:PersonShape#role .sh:PropertyShape}
[Role is required] {sh:message}
`1` {sh:minCount ^^xsd:integer}
[role] {sh:name}
[proj:role] {+proj:role ?sh:path}

## Project Shape {=proj:ProjectShape .sh:NodeShape label}
[proj:ProjectShape#budget] {+proj:ProjectShape#budget ?sh:property}
[proj:ProjectShape#sponsor] {+proj:ProjectShape#sponsor ?sh:property}
[proj:ProjectShape#status] {+proj:ProjectShape#status ?sh:property}
[proj:Project] {+proj:Project ?sh:targetClass}

## ProjectShape#budget {=proj:ProjectShape#budget .sh:PropertyShape}
`1` {sh:maxCount ^^xsd:integer}
[Budget decimal is required] {sh:message}
`1` {sh:minCount ^^xsd:integer}
[budget] {sh:name}
[xsd:decimal] {+xsd:decimal ?sh:datatype}
[proj:DecimalCheck] {+proj:DecimalCheck ?sh:js}
[proj:budget] {+proj:budget ?sh:path}

## ProjectShape#sponsor {=proj:ProjectShape#sponsor .sh:PropertyShape}
[Sponsor is required] {sh:message}
`1` {sh:minCount ^^xsd:integer}
[sponsor] {sh:name}
[proj:sponsor] {+proj:sponsor ?sh:path}

## ProjectShape#status {=proj:ProjectShape#status .sh:PropertyShape}
[Status is required] {sh:message}
`1` {sh:minCount ^^xsd:integer}
[status] {sh:name}
[proj:status] {+proj:status ?sh:path}

## Alice Johnson {=proj:alice .prov:Person label}
[Alice Johnson] {label @de}
[Алиса Джонсон] {label @ru}
[أليس جونسون] {label @ar}
[एलिस जॉनसन] {label @hi}
[อลิซ จอห์นสัน] {label @th}
[爱丽丝·约翰逊] {label @zh}
[앨리스 존슨] {label @ko}
[alice@example.com] {proj:email}
[Project Manager] {proj:role}
[Projektleiterin] {proj:role @de}
[руководитель проекта] {proj:role @ru}
[مديرة المشروع] {proj:role @ar}
[परियोजना प्रबंधक] {proj:role @hi}
[ผู้จัดการโครงการ] {proj:role @th}
[项目经理] {proj:role @zh}
[프로젝트 관리자] {proj:role @ko}

## API documentation {=proj:api-docs .prov:Entity label}
[API 문서] {label @ko}
[API-Dokumentation] {label @de}
[документацию API] {label @ru}
[وثائق الواجهة البرمجية] {label @ar}
[एपीआई दस्तावेज़] {label @hi}
[เอกสาร API] {label @th}
[接口文档] {label @zh}

## Bob Smith {=proj:bob .prov:Person label}
[Bob Smith] {label @de}
[Боб Смит] {label @ru}
[بوب سميث] {label @ar}
[बॉब स्मिथ] {label @hi}
[บ็อบ สมิธ] {label @th}
[鲍勃·史密斯] {label @zh}
[밥 스미스] {label @ko}
[bob@example.com] {proj:email}
[Lead Developer] {proj:role}
[Lead-Entwickler] {proj:role @de}
[ведущий разработчик] {proj:role @ru}
[المطور الرئيسي] {proj:role @ar}
[मुख्य डेवलपर] {proj:role @hi}
[นักพัฒนา Lead] {proj:role @th}
[首席开发] {proj:role @zh}
[리드 개발자] {proj:role @ko}
[Alice Johnson] {+proj:alice ?prov:actedOnBehalfOf}

## Carol Davis {=proj:carol .prov:Person label}
[Carol Davis] {label @de}
[Кэрол Дэвис] {label @ru}
[كارول ديفيس] {label @ar}
[कैरल डेविस] {label @hi}
[แคโรล เดวิส] {label @th}
[卡罗尔·戴维斯] {label @zh}
[캐럴 데이비스] {label @ko}
[carol@example.com] {proj:email}
[UX Designer] {proj:role}
[UX 设计师] {proj:role @zh}
[UX 디자이너] {proj:role @ko}
[UX-Designerin] {proj:role @de}
[UX-дизайнер] {proj:role @ru}
[مصممة تجربة المستخدم] {proj:role @ar}
[यूएक्स डिज़ाइनर] {proj:role @hi}
[นักออกแบบ UX] {proj:role @th}

## design documentation {=proj:design-docs .prov:Entity label}
[Design-Dokumentation] {label @de}
[документацию дизайна] {label @ru}
[وثائق التصميم] {label @ar}
[डिज़ाइन दस्तावेज़] {label @hi}
[เอกสารออกแบบ] {label @th}
[设计文档] {label @zh}
[디자인 문서] {label @ko}

## Design Phase {=proj:design-phase .prov:Activity label}
[Designphase] {label @de}
[Фаза дизайна] {label @ru}
[مرحلة التصميم] {label @ar}
[डिज़ाइन चरण] {label @hi}
[เฟสออกแบบ] {label @th}
[设计阶段] {label @zh}
[디자인 단계] {label @ko}
*2026-06-15* {prov:endedAtTime ^^xsd:date}
*2026-06-01* {prov:startedAtTime ^^xsd:date}
[design documentation] {+proj:design-docs ?prov:generated}
[existing design system] {+proj:design-system ?prov:used}
[assembled team entity] {+proj:team-structure ?prov:used}
[Carol Davis] {+proj:carol ?prov:wasAssociatedWith}
[Development Phase] {+proj:dev-phase ?prov:wasInformedBy}

## existing design system {=proj:design-system .prov:Entity label}
[vorhandene Designsystem] {label @de}
[существующую дизайн-систему] {label @ru}
[بنظام التصميم القائم] {label @ar}
[मौजूदा डिज़ाइन सिस्टम] {label @hi}
[ระบบออกแบบที่มีอยู่] {label @th}
[现有设计系统] {label @zh}
[기존 디자인 시스템] {label @ko}

## Development Phase {=proj:dev-phase .prov:Activity label}
[Entwicklungsphase] {label @de}
[Фаза разработки] {label @ru}
[مرحلة التطوير] {label @ar}
[विकास चरण] {label @hi}
[เฟสพัฒนา] {label @th}
[开发阶段] {label @zh}
[개발 단계] {label @ko}
*2026-07-30* {prov:endedAtTime ^^xsd:date}
*2026-06-16* {prov:startedAtTime ^^xsd:date}
[working prototype] {+proj:prototype ?prov:generated}
[API documentation] {+proj:api-docs ?prov:used}
[design documentation] {+proj:design-docs ?prov:used}
[Bob Smith] {+proj:bob ?prov:wasAssociatedWith}

## Marketing Department {=proj:marketing .prov:Organization label}
[Marketing Department] {label @de}
[отдел маркетинга] {label @ru}
[إدارة التسويق] {label @ar}
[विपणन विभाग] {label @hi}
[ฝ่ายการตลาด] {label @th}
[市场部] {label @zh}
[마케팅팀] {label @ko}

## working prototype {=proj:prototype .prov:Entity label}
[funktionsfähigen Prototyp] {label @de}
[рабочий прототип] {label @ru}
[النموذج الأولي العامل] {label @ar}
[कार्यशील प्रोटोटाइप] {label @hi}
[ต้นแบบที่ใช้งานได้] {label @th}
[可用原型] {label @zh}
[동작하는 프로토타입] {label @ko}

## Q2 Website Plan {=proj:q2-plan .prov:Plan label}
[2분기 웹사이트 계획] {label @ko}
[Q2 Website Plan] {label @de}
[Q2 वेबसाइट योजना] {label @hi}
[плана сайта Q2] {label @ru}
[خطة موقع الربع الثاني] {label @ar}
[แผนเว็บไซต์ไตรมาส 2] {label @th}
[二季度网站计划] {label @zh}

## Design System Adopted as Foundation {=proj:stmt-design-system .prov:Entity .rdf:Statement label}
[Designsystem als Grundlage übernommen] {label @de}
[Дизайн-система принята как основа] {label @ru}
[تبنّي نظام التصميم كأساس] {label @ar}
[डिज़ाइन सिस्टम आधार के रूप में अपनाया गया] {label @hi}
[ระบบออกแบบได้รับการนำมาใช้เป็นรากฐาน] {label @th}
[设计系统被采纳为基础] {label @zh}
[디자인 시스템이 기반으로 채택되었습니다] {label @ko}
*2026-06-15T00:00:00Z* {prov:generatedAtTime ^^xsd:dateTime}
[existing design system] {+proj:design-system ?rdf:object}
[prov:wasDerivedFrom] {+prov:wasDerivedFrom ?rdf:predicate}
[design documentation] {+proj:design-docs ?rdf:subject}
[Team Formation] {+proj:team-formation ?prov:wasDerivedFrom}
[Design Phase] {+proj:design-phase ?prov:wasGeneratedBy}

## Project Is On Schedule {=proj:stmt-schedule .prov:Entity .rdf:Statement label}
[Das Projekt liegt im Zeitplan] {label @de}
[Проект идёт по графику] {label @ru}
[المشروع يسير وفق الجدول] {label @ar}
[परियोजना अनुसूची पर है] {label @hi}
[โครงการเป็นไปตามกำหนด] {label @th}
[项目按期推进] {label @zh}
[프로젝트는 일정대로 진행 중입니다] {label @ko}
*2026-07-30T00:00:00Z* {prov:generatedAtTime ^^xsd:dateTime}
[proj:original-timeline] {+proj:original-timeline ?rdf:object}
[proj:deliveredBy] {+proj:deliveredBy ?rdf:predicate}
[working prototype] {+proj:prototype ?rdf:subject}
[design documentation] {+proj:design-docs ?prov:wasDerivedFrom}
[Development Phase] {+proj:dev-phase ?prov:wasGeneratedBy}

## Customer Support {=proj:support .prov:Organization label}
[Customer Support] {label @de}
[служба поддержки клиентов] {label @ru}
[دعم العملاء] {label @ar}
[ग्राहक सहायता] {label @hi}
[ฝ่ายสนับสนุนลูกค้า] {label @th}
[客服部] {label @zh}
[고객지원팀] {label @ko}

## Team Formation {=proj:team-formation .prov:Activity label}
[Team-Bildung] {label @de}
[Формирование команды] {label @ru}
[تشكيل الفريق] {label @ar}
[टीम गठन] {label @hi}
[การจัดทีม] {label @th}
[团队组建] {label @zh}
[팀 구성] {label @ko}
*2026-05-15T09:00:00Z* {prov:startedAtTime ^^xsd:dateTime}
[assembled team entity] {+proj:team-structure ?prov:generated}
[Alice Johnson] {+proj:alice ?prov:wasAssociatedWith}
[Design Phase] {+proj:design-phase ?prov:wasInformedBy}

## assembled team entity {=proj:team-structure .prov:Entity label}
[zusammengestellte Team-Entität] {label @de}
[сформированную сущность команды] {label @ru}
[كيان الفريق المُشكَّل] {label @ar}
[संगठित टीम इकाई] {label @hi}
[เอนทิตีทีมที่จัดตั้งแล้ว] {label @th}
[已组建的团队实体] {label @zh}
[구성된 팀 엔티티] {label @ko}

## Website Redesign {=proj:website .proj:Project .prov:Plan label}
[Website-Relaunch] {label @de}
[Редизайн сайта] {label @ru}
[إعادة تصميم الموقع] {label @ar}
[वेबसाइट पुनःडिज़ाइन] {label @hi}
[การออกแบบเว็บไซต์ใหม่] {label @th}
[网站改版项目] {label @zh}
[웹사이트 리디자인] {label @ko}
*2026-08-31* {prov:endedAtTime ^^xsd:date}
*2026-06-01* {prov:startedAtTime ^^xsd:date}
`$25,000` {proj:budget ^^xsd:decimal}
[Planung] {proj:status @de}
[planning] {proj:status}
[планирование] {proj:status @ru}
[قيد التخطيط] {proj:status @ar}
[योजना] {proj:status @hi}
[กำลังวางแผน] {proj:status @th}
[规划中] {proj:status @zh}
[기획] {proj:status @ko}
[Marketing Department] {+proj:marketing ?proj:sponsor}
[Customer Support] {+proj:support ?proj:stakeholder}

