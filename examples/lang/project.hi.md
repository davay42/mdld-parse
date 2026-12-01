[परियोजना] <tag:alice@example.com,2026:परियोजना/>
[proj] <tag:alice@example.com,2026:project/>

# वेबसाइट पुनःडिज़ाइन {=परियोजना:वेबसाइट .परियोजना:परियोजना .prov:Plan label @hi}

2026 की दूसरी तिमाही की वेबसाइट पुनःडिज़ाइन [$25,000] {परियोजना:बजट ^^xsd:decimal} की एक पहल है जो [2026-06-01] {prov:startedAtTime ^^xsd:date} से [2026-08-31] {prov:endedAtTime ^^xsd:date} तक चलेगी, और वर्तमान में [योजना] {परियोजना:स्थिति @hi} अवस्था में है। इसे [विपणन विभाग] {+परियोजना:विपणन ?परियोजना:प्रायोजक .prov:Organization label @hi} और [ग्राहक सहायता] {+परियोजना:सहायता ?परियोजना:हितधारक .prov:Organization label @hi} का समर्थन प्राप्त है, जिन्होंने दोनों ने ब्रीफ़ प्रदान किया। ([English: website] {+proj:website ?rdfs:seeAlso})

## टीम

इस परियोजना के लिए तीन लोग [Q2 वेबसाइट योजना] {+परियोजना:q2-योजना .prov:Plan label @hi} के तहत एकत्रित हुए।

[“विपणन”] {=परियोजना:विपणन} अंग्रेज़ी में [“Marketing”] {+proj:marketing ?rdfs:seeAlso}
[“Q2 योजना”] {=परियोजना:q2-योजना} अंग्रेज़ी में [“Q2 plan”] {+proj:q2-plan ?rdfs:seeAlso}
[“हितधारक”] {=परियोजना:हितधारक} अंग्रेज़ी में [“Stakeholder”] {+proj:stakeholder ?rdfs:seeAlso}
[“सहायता”] {=परियोजना:सहायता} अंग्रेज़ी में [“Customer support”] {+proj:support ?rdfs:seeAlso}

### एलिस जॉनसन {=परियोजना:एलिस .prov:Person label @hi}

[alice@example.com] {परियोजना:ईमेल} — [परियोजना प्रबंधक] {परियोजना:भूमिका @hi}, समग्र डिलीवरी और हितधारक संचार के लिए उत्तरदायी। ([English: alice] {+proj:alice ?rdfs:seeAlso})

### बॉब स्मिथ {=परियोजना:बॉब .prov:Person label @hi}

[bob@example.com] {परियोजना:ईमेल} — [मुख्य डेवलपर] {परियोजना:भूमिका @hi}, जो सभी फ्रंटएंड और बैकएंड कार्यान्वयन का नेतृत्व करता है। बॉब परियोजना के तकनीकी प्राधिकारी के रूप में [एलिस] {+परियोजना:एलिस ?prov:actedOnBehalfOf} की ओर से कार्य करता है। ([English: bob] {+proj:bob ?rdfs:seeAlso})

### कैरल डेविस {=परियोजना:कैरल .prov:Person label @hi}

[carol@example.com] {परियोजना:ईमेल} — [यूएक्स डिज़ाइनर] {परियोजना:भूमिका @hi}, उपयोगकर्ता अनुसंधान से लेकर अंतिम दृश्य डिज़ाइन तक के लिए उत्तरदायी। ([English: carol] {+proj:carol ?rdfs:seeAlso})

## टीम गठन {=परियोजना:टीम-गठन .prov:Activity label @hi}

[2026-05-15T09:00:00Z] {prov:startedAtTime ^^xsd:dateTime} को एलिस ने टीम को एकत्रित किया और योजना को औपचारिक रूप दिया। वह गतिविधि से सीधे [संबद्ध] {+परियोजना:एलिस ?prov:wasAssociatedWith} थी, और इसने [संगठित टीम इकाई] {+परियोजना:टीम-संरचना .prov:Entity ?prov:generated label @hi} — सहमत रोस्टर और जिम्मेदारी आवंटन — का उत्पादन किया जिस पर बाद के चरण निर्भर करते हैं। ([English: team-formation] {+proj:team-formation ?rdfs:seeAlso})

[“टीम संरचना”] {=परियोजना:टीम-संरचना} अंग्रेज़ी में [“Team structure”] {+proj:team-structure ?rdfs:seeAlso}
{=परियोजना:टीम-गठन}

## डिज़ाइन चरण {=परियोजना:डिज़ाइन-चरण .prov:Activity ?prov:wasInformedBy label @hi}

[2026-06-01] {prov:startedAtTime ^^xsd:date} को शुरू होकर [2026-06-15] {prov:endedAtTime ^^xsd:date} तक चलने वाले डिज़ाइन चरण का नेतृत्व [कैरल] {+परियोजना:कैरल ?prov:wasAssociatedWith} ने किया। इसने टीम गठन के दौरान स्थापित [संगठित टीम इकाई] {+परियोजना:टीम-संरचना ?prov:used} पर आधारित रहा और बाधा आधाररेखा के रूप में [मौजूदा डिज़ाइन सिस्टम] {+परियोजना:डिज़ाइन-सिस्टम .prov:Entity ?prov:used label @hi} का उपयोग किया। चरण उपयोगकर्ता साक्षात्कारों से होकर वायरफ्रेम और पॉलिश किए गए मॉकअप तक गया, और [डिज़ाइन दस्तावेज़] {+परियोजना:डिज़ाइन-दस्तावेज़ .prov:Entity ?prov:generated label @hi} का उत्पादन किया जिससे विकास को निर्माण करना था। ([English: design-phase] {+proj:design-phase ?rdfs:seeAlso})

[“डिज़ाइन दस्तावेज़”] {=परियोजना:डिज़ाइन-दस्तावेज़} अंग्रेज़ी में [“Design docs”] {+proj:design-docs ?rdfs:seeAlso}
[“डिज़ाइन सिस्टम”] {=परियोजना:डिज़ाइन-सिस्टम} अंग्रेज़ी में [“Design system”] {+proj:design-system ?rdfs:seeAlso}
{=परियोजना:डिज़ाइन-चरण}

## विकास चरण {=परियोजना:विकास-चरण .prov:Activity ?prov:wasInformedBy label @hi}

विकास [2026-06-16] {prov:startedAtTime ^^xsd:date} से [2026-07-30] {prov:endedAtTime ^^xsd:date} तक चला, जिसका नेतृत्व [बॉब] {+परियोजना:बॉब ?prov:wasAssociatedWith} ने किया। टीम ने [डिज़ाइन दस्तावेज़] {+परियोजना:डिज़ाइन-दस्तावेज़ ?prov:used} का सीधे उपयोग किया — कोई पुनःडिज़ाइन नहीं, केवल कार्यान्वयन — साथ ही बैकएंड अनुबंधों के लिए [एपीआई दस्तावेज़] {+परियोजना:एपीआई-दस्तावेज़ .prov:Entity ?prov:used label @hi} का उपयोग किया। इस चरण ने स्टेजिंग पर तैनात [कार्यशील प्रोटोटाइप] {+परियोजना:प्रोटोटाइप .prov:Entity ?prov:generated label @hi} का उत्पादन किया। ([English: dev-phase] {+proj:dev-phase ?rdfs:seeAlso})

[“एपीआई दस्तावेज़”] {=परियोजना:एपीआई-दस्तावेज़} अंग्रेज़ी में [“API docs”] {+proj:api-docs ?rdfs:seeAlso}
[“प्रोटोटाइप”] {=परियोजना:प्रोटोटाइप} अंग्रेज़ी में [“Prototype”] {+proj:prototype ?rdfs:seeAlso}

## सत्यापन आकृतियाँ

प्रत्येक परियोजना दस्तावेज़ को स्वयं-संगत होना चाहिए। ये आकृतियाँ किसी परियोजना, उसकी टीम और उसके परिणामों के लिए न्यूनतम संरचनात्मक अपेक्षाओं को लागू करती हैं।

### परियोजना आकृति {=परियोजना:परियोजना-आकृति .sh:NodeShape label @hi}

प्रत्येक [परियोजना:परियोजना] {+परियोजना:परियोजना ?sh:targetClass} को एक [budget] {+#budget ?sh:property sh:name}, एक [status] {+#status ?sh:property sh:name} और कम से कम एक [sponsor] {+#sponsor ?sh:property sh:name} रखना चाहिए। ([English: ProjectShape] {+proj:ProjectShape ?rdfs:seeAlso})

[“परियोजना”] {=परियोजना:परियोजना} अंग्रेज़ी में [“Project”] {+proj:Project ?rdfs:seeAlso}
{=परियोजना:परियोजना-आकृति}

#### बजट दशमलव आवश्यक है {=#budget .sh:PropertyShape sh:message}
[परियोजना:बजट] {+परियोजना:बजट ?sh:path} ठीक [1] {sh:minCount sh:maxCount ^^xsd:integer} बार दिखना चाहिए, [decimal] {+xsd:decimal ?sh:datatype} होना चाहिए और [decimal check] {+परियोजना:DecimalCheck ?sh:js} से गुजरना चाहिए। ([English: ProjectShape#budget] {+proj:ProjectShape#budget ?rdfs:seeAlso})

```js {+परियोजना:DecimalCheck .sh:JSConstraint sh:script}
return /^[+-]?(\d+(\.\d*)?|\.\d+)$/.test(value.value);
```

[“बजट”] {=परियोजना:बजट} अंग्रेज़ी में [“Budget”] {+proj:budget ?rdfs:seeAlso}
[“DecimalCheck”] {=परियोजना:DecimalCheck} अंग्रेज़ी में [“DecimalCheck”] {+proj:DecimalCheck ?rdfs:seeAlso}
{=परियोजना:परियोजना-आकृति}

#### स्थिति आवश्यक है {=#status .sh:PropertyShape sh:message}
[परियोजना:स्थिति] {+परियोजना:स्थिति ?sh:path} कम से कम [1] {sh:minCount ^^xsd:integer} बार दिखना चाहिए। ([English: ProjectShape#status] {+proj:ProjectShape#status ?rdfs:seeAlso})

[“स्थिति”] {=परियोजना:स्थिति} अंग्रेज़ी में [“Status”] {+proj:status ?rdfs:seeAlso}
{=परियोजना:परियोजना-आकृति}

#### प्रायोजक आवश्यक है {=#sponsor .sh:PropertyShape sh:message}
किसी परियोजना का समर्थन कम से कम [1] {sh:minCount ^^xsd:integer} [परियोजना:प्रायोजक] {+परियोजना:प्रायोजक ?sh:path} द्वारा होना चाहिए। ([English: ProjectShape#sponsor] {+proj:ProjectShape#sponsor ?rdfs:seeAlso})

[“प्रायोजक”] {=परियोजना:प्रायोजक} अंग्रेज़ी में [“Sponsor”] {+proj:sponsor ?rdfs:seeAlso}

### टीम सदस्य आकृति {=परियोजना:व्यक्ति-आकृति .sh:NodeShape label @hi}

इस परियोजना में प्रत्येक [prov:Person] {+prov:Person ?sh:targetClass} के पास एक [email] {+#email ?sh:property sh:name} और एक [role] {+#role ?sh:property sh:name} होना चाहिए। ([English: PersonShape] {+proj:PersonShape ?rdfs:seeAlso})

#### ईमेल आवश्यक है {=#email .sh:PropertyShape sh:message}
[परियोजना:ईमेल] {+परियोजना:ईमेल ?sh:path} ठीक [1] {sh:minCount sh:maxCount ^^xsd:integer} बार दिखना चाहिए और पैटर्न [^.+@.+$] {sh:pattern} से मेल खाना चाहिए। ([English: PersonShape#email] {+proj:PersonShape#email ?rdfs:seeAlso})

[“ईमेल”] {=परियोजना:ईमेल} अंग्रेज़ी में [“Email”] {+proj:email ?rdfs:seeAlso}
{=परियोजना:व्यक्ति-आकृति}

#### भूमिका आवश्यक है {=#role .sh:PropertyShape sh:message}
[परियोजना:भूमिका] {+परियोजना:भूमिका ?sh:path} कम से कम [1] {sh:minCount ^^xsd:integer} बार दिखना चाहिए। ([English: PersonShape#role] {+proj:PersonShape#role ?rdfs:seeAlso})

[“भूमिका”] {=परियोजना:भूमिका} अंग्रेज़ी में [“Role”] {+proj:role ?rdfs:seeAlso}

### परिणाम आकृति {=परियोजना:परिणाम-आकृति .sh:NodeShape label @hi}

किसी परियोजना गतिविधि द्वारा उत्पादित प्रत्येक [prov:Entity] {+prov:Entity ?sh:targetClass} के पास एक [label] {+#dlabel ?sh:property sh:name} और एक [wasGeneratedBy] {+#generated ?sh:property sh:name} लिंक होना चाहिए। ([English: DeliverableShape] {+proj:DeliverableShape ?rdfs:seeAlso})

#### लेबल आवश्यक है {=#dlabel .sh:PropertyShape sh:message}
प्रत्येक परिणाम के पास कम से कम [1] {sh:minCount ^^xsd:integer} [rdfs:label] {+rdfs:label ?sh:path} होना चाहिए। ([English: DeliverableShape#dlabel] {+proj:DeliverableShape#dlabel ?rdfs:seeAlso})

#### जनरेशन लिंक आवश्यक है {=#generated .sh:PropertyShape sh:message}
प्रत्येक परिणाम को कम से कम [1] {sh:minCount ^^xsd:integer} [prov:wasGeneratedBy] {+prov:wasGeneratedBy ?sh:path} गतिविधि से जुड़ना चाहिए। ([English: DeliverableShape#generated] {+proj:DeliverableShape#generated ?rdfs:seeAlso})

## परियोजना अनुसूची पर है {=परियोजना:वक्तव्य-अनुसूची .rdf:Statement .prov:Entity label @hi}

**कार्यशील प्रोटोटाइप** {+परियोजना:प्रोटोटाइप ?rdf:subject} *द्वारा वितरित किया गया* {+परियोजना:वितरण-द्वारा ?rdf:predicate} **2026-07-30 को, मूल समयसीमा के भीतर** {+परियोजना:मूल-समयसीमा ?rdf:object}।
जनरेट किया गया: [विकास चरण] {+परियोजना:विकास-चरण ?prov:wasGeneratedBy}
से व्युत्पन्न: [डिज़ाइन दस्तावेज़] {+परियोजना:डिज़ाइन-दस्तावेज़ ?prov:wasDerivedFrom}
स्थापित: [2026-07-30T00:00:00Z] {prov:generatedAtTime ^^xsd:dateTime} ([English: stmt-schedule] {+proj:stmt-schedule ?rdfs:seeAlso})

[“वितरण द्वारा”] {=परियोजना:वितरण-द्वारा} अंग्रेज़ी में [“Delivered by”] {+proj:deliveredBy ?rdfs:seeAlso}
[“मूल समयसीमा”] {=परियोजना:मूल-समयसीमा} अंग्रेज़ी में [“Original timeline”] {+proj:original-timeline ?rdfs:seeAlso}

## डिज़ाइन सिस्टम आधार के रूप में अपनाया गया {=परियोजना:वक्तव्य-डिज़ाइन-सिस्टम .rdf:Statement .prov:Entity label @hi}

**डिज़ाइन दस्तावेज़** {+परियोजना:डिज़ाइन-दस्तावेज़ ?rdf:subject} *से व्युत्पन्न किया गया* {+prov:wasDerivedFrom ?rdf:predicate} **मौजूदा डिज़ाइन सिस्टम** {+परियोजना:डिज़ाइन-सिस्टम ?rdf:object}।
जनरेट किया गया: [डिज़ाइन चरण] {+परियोजना:डिज़ाइन-चरण ?prov:wasGeneratedBy}
से व्युत्पन्न: [टीम गठन] {+परियोजना:टीम-गठन ?prov:wasDerivedFrom}
स्थापित: [2026-06-15T00:00:00Z] {prov:generatedAtTime ^^xsd:dateTime} ([English: stmt-design-system] {+proj:stmt-design-system ?rdfs:seeAlso})
