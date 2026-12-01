[проект] <tag:alice@example.com,2026:проект/>
[proj] <tag:alice@example.com,2026:project/>

# Редизайн сайта {=проект:сайт .проект:Проект .prov:Plan label @ru}

Редизайн сайта во втором квартале 2026 года — инициатива стоимостью [$25,000] {проект:бюджет ^^xsd:decimal} с периодом с [2026-06-01] {prov:startedAtTime ^^xsd:date} по [2026-08-31] {prov:endedAtTime ^^xsd:date}, в настоящее время находящаяся в статусе [планирование] {проект:статус @ru}. Её поддерживают [отдел маркетинга] {+проект:маркетинг ?проект:спонсор .prov:Organization label @ru} и [служба поддержки клиентов] {+проект:поддержка ?проект:заинтересованная-сторона .prov:Organization label @ru}, обе предоставившие техническое задание.

## Команда

Три человека были собраны в рамках [плана сайта Q2] {+проект:план-q2 .prov:Plan label @ru} для работы над этим проектом.

### Алиса Джонсон {=проект:алиса .prov:Person label @ru}

[alice@example.com] {проект:электронная-почта} — [руководитель проекта] {проект:роль @ru}, отвечает за общую поставку и коммуникацию с заинтересованными сторонами.

### Боб Смит {=проект:боб .prov:Person label @ru}

[bob@example.com] {проект:электронная-почта} — [ведущий разработчик] {проект:роль @ru}, руководит всей фронтенд- и бэкенд-разработкой. Боб действует от имени [Алисы] {+проект:алиса ?prov:actedOnBehalfOf} как технический авторитет проекта.

### Кэрол Дэвис {=проект:карол .prov:Person label @ru}

[carol@example.com] {проект:электронная-почта} — [UX-дизайнер] {проект:роль @ru}, отвечает за исследование пользователей вплоть до финального визуального дизайна.

## Формирование команды {=проект:формирование-команды .prov:Activity label @ru}

[2026-05-15T09:00:00Z] {prov:startedAtTime ^^xsd:dateTime} Алиса созвала команду и оформила план. Она была [связана с] {+проект:алиса ?prov:wasAssociatedWith} деятельностью напрямую и произвела [сформированную сущность команды] {+проект:структура-команды .prov:Entity ?prov:generated label @ru} — согласованный состав и распределение обязанностей, на которые опираются последующие фазы.

## Фаза дизайна {=проект:фаза-дизайна .prov:Activity ?prov:wasInformedBy label @ru}

Фаза дизайна началась [2026-06-01] {prov:startedAtTime ^^xsd:date} и завершилась к [2026-06-15] {prov:endedAtTime ^^xsd:date}; её возглавила [Кэрол] {+проект:карол ?prov:wasAssociatedWith}. Она опиралась на [сформированную сущность команды] {+проект:структура-команды ?prov:used}, созданную при формировании команды, и использовала [существующую дизайн-систему] {+проект:дизайн-система .prov:Entity ?prov:used label @ru} как базовую линию ограничений. Фаза прошла от интервью с пользователями через вайрфреймы к готовым макетам и произвела [документацию дизайна] {+проект:документация-дизайна .prov:Entity ?prov:generated label @ru}, на основе которой велась разработка.

## Фаза разработки {=проект:фаза-разработки .prov:Activity ?prov:wasInformedBy label @ru}

Разработка шла с [2026-06-16] {prov:startedAtTime ^^xsd:date} по [2026-07-30] {prov:endedAtTime ^^xsd:date} под руководством [Боба] {+проект:боб ?prov:wasAssociatedWith}. Команда использовала [документацию дизайна] {+проект:документация-дизайна ?prov:used} напрямую — без повторного дизайна, только реализация — а также [документацию API] {+проект:документация-api .prov:Entity ?prov:used label @ru} для бэкенд-контрактов. Фаза произвела [рабочий прототип] {+проект:прототип .prov:Entity ?prov:generated label @ru}, развёрнутый на стейджинге.

## Формы валидации

Каждый проектный документ должен быть внутренне согласованным. Эти формы обеспечивают минимальные структурные требования к проекту, его команде и результатам.

### Форма проекта {=проект:форма-проекта .sh:NodeShape label @ru}

Проверяет каждый [проект:Проект] {+проект:Проект ?sh:targetClass} на наличие [budget] {+#budget ?sh:property sh:name}, [status] {+#status ?sh:property sh:name} и хотя бы одного [sponsor] {+#sponsor ?sh:property sh:name}.

#### Десятичный бюджет обязателен {=#budget .sh:PropertyShape sh:message}
[проект:бюджет] {+проект:бюджет ?sh:path} должен встречаться ровно [1] {sh:minCount sh:maxCount ^^xsd:integer} раз, иметь тип [decimal] {+xsd:decimal ?sh:datatype} и пройти [decimal check] {+проект:DecimalCheck ?sh:js}.

```js {+проект:DecimalCheck .sh:JSConstraint sh:script}
return /^[+-]?(\d+(\.\d*)?|\.\d+)$/.test(value.value);
```

#### Статус обязателен {=#status .sh:PropertyShape sh:message}
[проект:статус] {+проект:статус ?sh:path} должен встречаться не менее [1] {sh:minCount ^^xsd:integer} раза.

#### Спонсор обязателен {=#sponsor .sh:PropertyShape sh:message}
Проект должен поддерживаться как минимум [1] {sh:minCount ^^xsd:integer} [проект:спонсор] {+проект:спонсор ?sh:path}.

### Форма члена команды {=проект:форма-персоны .sh:NodeShape label @ru}

Проверяет каждую [prov:Person] {+prov:Person ?sh:targetClass} в этом проекте на наличие [email] {+#email ?sh:property sh:name} и [role] {+#role ?sh:property sh:name}.

#### Электронная почта обязательна {=#email .sh:PropertyShape sh:message}
[проект:электронная-почта] {+проект:электронная-почта ?sh:path} должна встречаться ровно [1] {sh:minCount sh:maxCount ^^xsd:integer} раз и соответствовать шаблону [^.+@.+$] {sh:pattern}.

#### Роль обязательна {=#role .sh:PropertyShape sh:message}
[проект:роль] {+проект:роль ?sh:path} должна встречаться не менее [1] {sh:minCount ^^xsd:integer} раза.

### Форма результата {=проект:форма-результата .sh:NodeShape label @ru}

Проверяет каждую [prov:Entity] {+prov:Entity ?sh:targetClass}, произведённую деятельностью проекта, на наличие [label] {+#dlabel ?sh:property sh:name} и ссылки [wasGeneratedBy] {+#generated ?sh:property sh:name}.

#### Метка обязательна {=#dlabel .sh:PropertyShape sh:message}
Каждый результат должен иметь ровно [1] {sh:minCount sh:maxCount ^^xsd:integer} [rdfs:label] {+rdfs:label ?sh:path}.

#### Ссылка генерации обязательна {=#generated .sh:PropertyShape sh:message}
Каждый результат должен прослеживаться как минимум до [1] {sh:minCount ^^xsd:integer} деятельности [prov:wasGeneratedBy] {+prov:wasGeneratedBy ?sh:path}.

## Проект идёт по графику {=проект:утверждение-график .rdf:Statement .prov:Entity label @ru}

**Рабочий прототип** {+проект:прототип ?rdf:subject} *был поставлен* {+проект:дата-поставки ?rdf:predicate} **2026-07-30, в рамках первоначального графика** {+проект:исходный-график ?rdf:object}.
Сгенерировано: [фаза разработки] {+проект:фаза-разработки ?prov:wasGeneratedBy}
Выведено из: [документация дизайна] {+проект:документация-дизайна ?prov:wasDerivedFrom}
Установлено: [2026-07-30T00:00:00Z] {prov:generatedAtTime ^^xsd:dateTime}

## Дизайн-система принята как основа {=проект:утверждение-дизайн-система .rdf:Statement .prov:Entity label @ru}

**Документация дизайна** {+проект:документация-дизайна ?rdf:subject} *выведена из* {+prov:wasDerivedFrom ?rdf:predicate} **существующей дизайн-системы** {+проект:дизайн-система ?rdf:object}.
Сгенерировано: [фаза дизайна] {+проект:фаза-дизайна ?prov:wasGeneratedBy}
Выведено из: [формирование команды] {+проект:формирование-команды ?prov:wasDerivedFrom}
Установлено: [2026-06-15T00:00:00Z] {prov:generatedAtTime ^^xsd:dateTime}


## English Anchors

{=проект:алиса}
[alice] {+proj:alice ?rdfs:seeAlso}
{=проект:документация-api}
[api-docs] {+proj:api-docs ?rdfs:seeAlso}
{=проект:боб}
[bob] {+proj:bob ?rdfs:seeAlso}
{=проект:бюджет}
[budget] {+proj:budget ?rdfs:seeAlso}
{=проект:карол}
[carol] {+proj:carol ?rdfs:seeAlso}
{=проект:DecimalCheck}
[DecimalCheck] {+proj:DecimalCheck ?rdfs:seeAlso}
{=проект:форма-результата}
[DeliverableShape] {+proj:DeliverableShape ?rdfs:seeAlso}
{=проект:форма-результата#dlabel}
[DeliverableShape#dlabel] {+proj:DeliverableShape#dlabel ?rdfs:seeAlso}
{=проект:форма-результата#generated}
[DeliverableShape#generated] {+proj:DeliverableShape#generated ?rdfs:seeAlso}
{=проект:дата-поставки}
[deliveredBy] {+proj:deliveredBy ?rdfs:seeAlso}
{=проект:документация-дизайна}
[design-docs] {+proj:design-docs ?rdfs:seeAlso}
{=проект:фаза-дизайна}
[design-phase] {+proj:design-phase ?rdfs:seeAlso}
{=проект:дизайн-система}
[design-system] {+proj:design-system ?rdfs:seeAlso}
{=проект:фаза-разработки}
[dev-phase] {+proj:dev-phase ?rdfs:seeAlso}
{=проект:электронная-почта}
[email] {+proj:email ?rdfs:seeAlso}
{=проект:маркетинг}
[marketing] {+proj:marketing ?rdfs:seeAlso}
{=проект:исходный-график}
[original-timeline] {+proj:original-timeline ?rdfs:seeAlso}
{=проект:форма-персоны}
[PersonShape] {+proj:PersonShape ?rdfs:seeAlso}
{=проект:форма-персоны#email}
[PersonShape#email] {+proj:PersonShape#email ?rdfs:seeAlso}
{=проект:форма-персоны#role}
[PersonShape#role] {+proj:PersonShape#role ?rdfs:seeAlso}
{=проект:Проект}
[Project] {+proj:Project ?rdfs:seeAlso}
{=проект:форма-проекта}
[ProjectShape] {+proj:ProjectShape ?rdfs:seeAlso}
{=проект:форма-проекта#budget}
[ProjectShape#budget] {+proj:ProjectShape#budget ?rdfs:seeAlso}
{=проект:форма-проекта#sponsor}
[ProjectShape#sponsor] {+proj:ProjectShape#sponsor ?rdfs:seeAlso}
{=проект:форма-проекта#status}
[ProjectShape#status] {+proj:ProjectShape#status ?rdfs:seeAlso}
{=проект:прототип}
[prototype] {+proj:prototype ?rdfs:seeAlso}
{=проект:план-q2}
[q2-plan] {+proj:q2-plan ?rdfs:seeAlso}
{=проект:роль}
[role] {+proj:role ?rdfs:seeAlso}
{=проект:спонсор}
[sponsor] {+proj:sponsor ?rdfs:seeAlso}
{=проект:заинтересованная-сторона}
[stakeholder] {+proj:stakeholder ?rdfs:seeAlso}
{=проект:статус}
[status] {+proj:status ?rdfs:seeAlso}
{=проект:утверждение-дизайн-система}
[stmt-design-system] {+proj:stmt-design-system ?rdfs:seeAlso}
{=проект:утверждение-график}
[stmt-schedule] {+proj:stmt-schedule ?rdfs:seeAlso}
{=проект:поддержка}
[support] {+proj:support ?rdfs:seeAlso}
{=проект:формирование-команды}
[team-formation] {+proj:team-formation ?rdfs:seeAlso}
{=проект:структура-команды}
[team-structure] {+proj:team-structure ?rdfs:seeAlso}
{=проект:сайт}
[website] {+proj:website ?rdfs:seeAlso}
