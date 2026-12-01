[проект] <tag:alice@example.com,2026:проект/>
[proj] <tag:alice@example.com,2026:project/>

# Редизайн сайта {=проект:сайт .проект:Проект .prov:Plan label @ru}

Редизайн сайта во втором квартале 2026 года — инициатива стоимостью [$25,000] {проект:бюджет ^^xsd:decimal} с периодом с [2026-06-01] {prov:startedAtTime ^^xsd:date} по [2026-08-31] {prov:endedAtTime ^^xsd:date}, в настоящее время находящаяся в статусе [планирование] {проект:статус @ru}. Её поддерживают [отдел маркетинга] {+проект:маркетинг ?проект:спонсор .prov:Organization label @ru} и [служба поддержки клиентов] {+проект:поддержка ?проект:заинтересованная-сторона .prov:Organization label @ru}, обе предоставившие техническое задание. ([English: website] {+proj:website ?rdfs:seeAlso})

## Команда

Три человека были собраны в рамках [плана сайта Q2] {+проект:план-q2 .prov:Plan label @ru} для работы над этим проектом.

[«Маркетинг»] {=проект:маркетинг} означает по-английски [«Marketing»] {+proj:marketing ?rdfs:seeAlso}
[«План q2»] {=проект:план-q2} означает по-английски [«Q2 plan»] {+proj:q2-plan ?rdfs:seeAlso}
[«Заинтересованная сторона»] {=проект:заинтересованная-сторона} означает по-английски [«Stakeholder»] {+proj:stakeholder ?rdfs:seeAlso}
[«Поддержка»] {=проект:поддержка} означает по-английски [«Customer support»] {+proj:support ?rdfs:seeAlso}.

### Алиса Джонсон {=проект:алиса .prov:Person label @ru}

[alice@example.com] {проект:электронная-почта} — [руководитель проекта] {проект:роль @ru}, отвечает за общую поставку и коммуникацию с заинтересованными сторонами. ([English: alice] {+proj:alice ?rdfs:seeAlso})

### Боб Смит {=проект:боб .prov:Person label @ru}

[bob@example.com] {проект:электронная-почта} — [ведущий разработчик] {проект:роль @ru}, руководит всей фронтенд- и бэкенд-разработкой. Боб действует от имени [Алисы] {+проект:алиса ?prov:actedOnBehalfOf} как технический авторитет проекта. ([English: bob] {+proj:bob ?rdfs:seeAlso})

### Кэрол Дэвис {=проект:карол .prov:Person label @ru}

[carol@example.com] {проект:электронная-почта} — [UX-дизайнер] {проект:роль @ru}, отвечает за исследование пользователей вплоть до финального визуального дизайна. ([English: carol] {+proj:carol ?rdfs:seeAlso})

## Формирование команды {=проект:формирование-команды .prov:Activity label @ru}

[2026-05-15T09:00:00Z] {prov:startedAtTime ^^xsd:dateTime} Алиса созвала команду и оформила план. Она была [связана с] {+проект:алиса ?prov:wasAssociatedWith} деятельностью напрямую и произвела [сформированную сущность команды] {+проект:структура-команды .prov:Entity ?prov:generated label @ru} — согласованный состав и распределение обязанностей, на которые опираются последующие фазы. ([English: team-formation] {+proj:team-formation ?rdfs:seeAlso})

[«Структура команды»] {=проект:структура-команды} означает по-английски [«Team structure»] {+proj:team-structure ?rdfs:seeAlso}.
{=проект:формирование-команды}

## Фаза дизайна {=проект:фаза-дизайна .prov:Activity ?prov:wasInformedBy label @ru}

Фаза дизайна началась [2026-06-01] {prov:startedAtTime ^^xsd:date} и завершилась к [2026-06-15] {prov:endedAtTime ^^xsd:date}; её возглавила [Кэрол] {+проект:карол ?prov:wasAssociatedWith}. Она опиралась на [сформированную сущность команды] {+проект:структура-команды ?prov:used}, созданную при формировании команды, и использовала [существующую дизайн-систему] {+проект:дизайн-система .prov:Entity ?prov:used label @ru} как базовую линию ограничений. Фаза прошла от интервью с пользователями через вайрфреймы к готовым макетам и произвела [документацию дизайна] {+проект:документация-дизайна .prov:Entity ?prov:generated label @ru}, на основе которой велась разработка. ([English: design-phase] {+proj:design-phase ?rdfs:seeAlso})

[«Документация дизайна»] {=проект:документация-дизайна} означает по-английски [«Design docs»] {+proj:design-docs ?rdfs:seeAlso}
[«Дизайн система»] {=проект:дизайн-система} означает по-английски [«Design system»] {+proj:design-system ?rdfs:seeAlso}.
{=проект:фаза-дизайна}

## Фаза разработки {=проект:фаза-разработки .prov:Activity ?prov:wasInformedBy label @ru}

Разработка шла с [2026-06-16] {prov:startedAtTime ^^xsd:date} по [2026-07-30] {prov:endedAtTime ^^xsd:date} под руководством [Боба] {+проект:боб ?prov:wasAssociatedWith}. Команда использовала [документацию дизайна] {+проект:документация-дизайна ?prov:used} напрямую — без повторного дизайна, только реализация — а также [документацию API] {+проект:документация-api .prov:Entity ?prov:used label @ru} для бэкенд-контрактов. Фаза произвела [рабочий прототип] {+проект:прототип .prov:Entity ?prov:generated label @ru}, развёрнутый на стейджинге. ([English: dev-phase] {+proj:dev-phase ?rdfs:seeAlso})

[«Документация api»] {=проект:документация-api} означает по-английски [«API docs»] {+proj:api-docs ?rdfs:seeAlso}
[«Прототип»] {=проект:прототип} означает по-английски [«Prototype»] {+proj:prototype ?rdfs:seeAlso}.

## Формы валидации

Каждый проектный документ должен быть внутренне согласованным. Эти формы обеспечивают минимальные структурные требования к проекту, его команде и результатам.

### Форма проекта {=проект:форма-проекта .sh:NodeShape label @ru}

Проверяет каждый [проект:Проект] {+проект:Проект ?sh:targetClass} на наличие [budget] {+#budget ?sh:property sh:name}, [status] {+#status ?sh:property sh:name} и хотя бы одного [sponsor] {+#sponsor ?sh:property sh:name}. ([English: ProjectShape] {+proj:ProjectShape ?rdfs:seeAlso})

[«Проект»] {=проект:Проект} означает по-английски [«Project»] {+proj:Project ?rdfs:seeAlso}.
{=проект:форма-проекта}

#### Десятичный бюджет обязателен {=#budget .sh:PropertyShape sh:message}
[проект:бюджет] {+проект:бюджет ?sh:path} должен встречаться ровно [1] {sh:minCount sh:maxCount ^^xsd:integer} раз, иметь тип [decimal] {+xsd:decimal ?sh:datatype} и пройти [decimal check] {+проект:DecimalCheck ?sh:js}. ([English: ProjectShape#budget] {+proj:ProjectShape#budget ?rdfs:seeAlso})

```js {+проект:DecimalCheck .sh:JSConstraint sh:script}
return /^[+-]?(\d+(\.\d*)?|\.\d+)$/.test(value.value);
```

[«Бюджет»] {=проект:бюджет} означает по-английски [«Budget»] {+proj:budget ?rdfs:seeAlso}
[«DecimalCheck»] {=проект:DecimalCheck} означает по-английски [«DecimalCheck»] {+proj:DecimalCheck ?rdfs:seeAlso}.
{=проект:форма-проекта}

#### Статус обязателен {=#status .sh:PropertyShape sh:message}
[проект:статус] {+проект:статус ?sh:path} должен встречаться не менее [1] {sh:minCount ^^xsd:integer} раза. ([English: ProjectShape#status] {+proj:ProjectShape#status ?rdfs:seeAlso})

[«Статус»] {=проект:статус} означает по-английски [«Status»] {+proj:status ?rdfs:seeAlso}.
{=проект:форма-проекта}

#### Спонсор обязателен {=#sponsor .sh:PropertyShape sh:message}
Проект должен поддерживаться как минимум [1] {sh:minCount ^^xsd:integer} [проект:спонсор] {+проект:спонсор ?sh:path}. ([English: ProjectShape#sponsor] {+proj:ProjectShape#sponsor ?rdfs:seeAlso})

[«Спонсор»] {=проект:спонсор} означает по-английски [«Sponsor»] {+proj:sponsor ?rdfs:seeAlso}.

### Форма члена команды {=проект:форма-персоны .sh:NodeShape label @ru}

Проверяет каждую [prov:Person] {+prov:Person ?sh:targetClass} в этом проекте на наличие [email] {+#email ?sh:property sh:name} и [role] {+#role ?sh:property sh:name}. ([English: PersonShape] {+proj:PersonShape ?rdfs:seeAlso})

#### Электронная почта обязательна {=#email .sh:PropertyShape sh:message}
[проект:электронная-почта] {+проект:электронная-почта ?sh:path} должна встречаться ровно [1] {sh:minCount sh:maxCount ^^xsd:integer} раз и соответствовать шаблону [^.+@.+$] {sh:pattern}. ([English: PersonShape#email] {+proj:PersonShape#email ?rdfs:seeAlso})

[«Электронная почта»] {=проект:электронная-почта} означает по-английски [«Email»] {+proj:email ?rdfs:seeAlso}.
{=проект:форма-персоны}

#### Роль обязательна {=#role .sh:PropertyShape sh:message}
[проект:роль] {+проект:роль ?sh:path} должна встречаться не менее [1] {sh:minCount ^^xsd:integer} раза. ([English: PersonShape#role] {+proj:PersonShape#role ?rdfs:seeAlso})

[«Роль»] {=проект:роль} означает по-английски [«Role»] {+proj:role ?rdfs:seeAlso}.

### Форма результата {=проект:форма-результата .sh:NodeShape label @ru}

Проверяет каждую [prov:Entity] {+prov:Entity ?sh:targetClass}, произведённую деятельностью проекта, на наличие [label] {+#dlabel ?sh:property sh:name} и ссылки [wasGeneratedBy] {+#generated ?sh:property sh:name}. ([English: DeliverableShape] {+proj:DeliverableShape ?rdfs:seeAlso})

#### Метка обязательна {=#dlabel .sh:PropertyShape sh:message}
Каждый результат должен иметь не менее [1] {sh:minCount ^^xsd:integer} [rdfs:label] {+rdfs:label ?sh:path}. ([English: DeliverableShape#dlabel] {+proj:DeliverableShape#dlabel ?rdfs:seeAlso})

#### Ссылка генерации обязательна {=#generated .sh:PropertyShape sh:message}
Каждый результат должен прослеживаться как минимум до [1] {sh:minCount ^^xsd:integer} деятельности [prov:wasGeneratedBy] {+prov:wasGeneratedBy ?sh:path}. ([English: DeliverableShape#generated] {+proj:DeliverableShape#generated ?rdfs:seeAlso})

## Проект идёт по графику {=проект:утверждение-график .rdf:Statement .prov:Entity label @ru}

**Рабочий прототип** {+проект:прототип ?rdf:subject} *был поставлен* {+проект:дата-поставки ?rdf:predicate} **2026-07-30, в рамках первоначального графика** {+проект:исходный-график ?rdf:object}.
Сгенерировано: [фаза разработки] {+проект:фаза-разработки ?prov:wasGeneratedBy}
Выведено из: [документация дизайна] {+проект:документация-дизайна ?prov:wasDerivedFrom}
Установлено: [2026-07-30T00:00:00Z] {prov:generatedAtTime ^^xsd:dateTime} ([English: stmt-schedule] {+proj:stmt-schedule ?rdfs:seeAlso})

[«Дата поставки»] {=проект:дата-поставки} означает по-английски [«Delivered by»] {+proj:deliveredBy ?rdfs:seeAlso}
[«Исходный график»] {=проект:исходный-график} означает по-английски [«Original timeline»] {+proj:original-timeline ?rdfs:seeAlso}.

## Дизайн-система принята как основа {=проект:утверждение-дизайн-система .rdf:Statement .prov:Entity label @ru}

**Документация дизайна** {+проект:документация-дизайна ?rdf:subject} *выведена из* {+prov:wasDerivedFrom ?rdf:predicate} **существующей дизайн-системы** {+проект:дизайн-система ?rdf:object}.
Сгенерировано: [фаза дизайна] {+проект:фаза-дизайна ?prov:wasGeneratedBy}
Выведено из: [формирование команды] {+проект:формирование-команды ?prov:wasDerivedFrom}
Установлено: [2026-06-15T00:00:00Z] {prov:generatedAtTime ^^xsd:dateTime} ([English: stmt-design-system] {+proj:stmt-design-system ?rdfs:seeAlso})
