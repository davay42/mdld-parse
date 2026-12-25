# The Chess Scorebook

A finished chess game, recorded as a chain of plies. Every half-move is a node; `hasNext` links them in order and its `sh:class` constraint forces strict alternation — a white ply's successor must be a black ply and vice versa. The last ply carries `ex:result` instead of a successor.

SHACL checks the *scorebook* — algebraic notation, move numbers, alternation, termination — not board legality. Whether `Nf3` was actually legal on move 3 is a chess engine's job, not a shape's.

[ex] <tag:example,2026:chess/>

# The Scorebook Shape {=ex:GameShape .sh:NodeShape label}
`Scorebook incomplete — {$focusNode}` {sh:message}
Every [game] {+ex:ChessGame ?sh:targetClass} names its [players] {+#wPlayer ?sh:property} and points to the [first ply] {+#firstPly ?sh:property}.

`White player required` {=#wPlayer .sh:PropertyShape sh:message} expects exactly [1] {sh:minCount sh:maxCount ^^xsd:integer} [name] {+ex:whitePlayer ?sh:path}.

`Black player required` {=#bPlayer .sh:PropertyShape sh:message} expects exactly [1] {sh:minCount sh:maxCount ^^xsd:integer} [name] {+ex:blackPlayer ?sh:path}.

`First ply must be White to move` {=#firstPly .sh:PropertyShape sh:message} expects exactly [1] {sh:minCount sh:maxCount ^^xsd:integer} [ply] {+ex:firstPly ?sh:path} typed as a [white ply] {+ex:WhitePly ?sh:class}.

# The White Ply Shape {=ex:WhitePlyShape .sh:NodeShape label}
`Illegal or unfinished white move — {$focusNode}` {sh:message}
Every [white ply] {+ex:WhitePly ?sh:targetClass} records [notation] {+#sanW ?sh:property}, a [move number] {+#numW ?sh:property}, a [successor] {+#nextW ?sh:property}, a [result] {+#resultW ?sh:property}, and is checked by an [unfinished gate] {+ex:badUnfinishedW ?sh:not} and a [both gate] {+ex:badBothW ?sh:not}.

`SAN required` {=#sanW .sh:PropertyShape sh:message} expects exactly [1] {sh:minCount sh:maxCount ^^xsd:integer} [move] {+ex:san ?sh:path} matching `^([KQRBN][a-h]?[1-8]?x?[a-h][1-8]|[a-h]x?[a-h][1-8]|[a-h][1-8]|O-O(-O)?|0-0(-0)?)(=[KQRBN])?[+#]?$` {sh:pattern}.

`Move number required` {=#numW .sh:PropertyShape sh:message} expects exactly [1] {sh:minCount sh:maxCount ^^xsd:integer} [n] {+ex:fullMove ?sh:path} as [integer] {+xsd:integer ?sh:datatype} at least [1] {sh:minInclusive ^^xsd:integer}.

`Successor must be Black to move` {=#nextW .sh:PropertyShape sh:message} allows at most [1] {sh:maxCount ^^xsd:integer} [ply] {+ex:hasNext ?sh:path} typed as a [black ply] {+ex:BlackPly ?sh:class}.

`Result must be a valid score` {=#resultW .sh:PropertyShape sh:message} allows at most [1] {sh:maxCount ^^xsd:integer} [score] {+ex:result ?sh:path} matching `^(1-0|0-1|1/2-1/2|\*)$` {sh:pattern}.

# The Black Ply Shape {=ex:BlackPlyShape .sh:NodeShape label}
`Illegal or unfinished black move — {$focusNode}` {sh:message}
Every [black ply] {+ex:BlackPly ?sh:targetClass} records [notation] {+#sanB ?sh:property}, a [move number] {+#numB ?sh:property}, a [successor] {+#nextB ?sh:property}, a [result] {+#resultB ?sh:property}, and is checked by an [unfinished gate] {+ex:badUnfinishedB ?sh:not} and a [both gate] {+ex:badBothB ?sh:not}.

`SAN required` {=#sanB .sh:PropertyShape sh:message} expects exactly [1] {sh:minCount sh:maxCount ^^xsd:integer} [move] {+ex:san ?sh:path} matching `^([KQRBN][a-h]?[1-8]?x?[a-h][1-8]|[a-h]x?[a-h][1-8]|[a-h][1-8]|O-O(-O)?|0-0(-0)?)(=[KQRBN])?[+#]?$` {sh:pattern}.

`Move number required` {=#numB .sh:PropertyShape sh:message} expects exactly [1] {sh:minCount sh:maxCount ^^xsd:integer} [n] {+ex:fullMove ?sh:path} as [integer] {+xsd:integer ?sh:datatype} at least [1] {sh:minInclusive ^^xsd:integer}.

`Successor must be White to move` {=#nextB .sh:PropertyShape sh:message} allows at most [1] {sh:maxCount ^^xsd:integer} [ply] {+ex:hasNext ?sh:path} typed as a [white ply] {+ex:WhitePly ?sh:class}.

`Result must be a valid score` {=#resultB .sh:PropertyShape sh:message} allows at most [1] {sh:maxCount ^^xsd:integer} [score] {+ex:result ?sh:path} matching `^(1-0|0-1|1/2-1/2|\*)$` {sh:pattern}.

# The Unfinished Gate {=ex:badUnfinishedW .sh:NodeShape}
Conforms only while a white ply has neither successor nor result — **no successor** {+#buW_next ?sh:property}, **no result** {+#buW_res ?sh:property}.

`No successor` {=#buW_next .sh:PropertyShape} allows at most [0] {sh:maxCount ^^xsd:integer} [plies] {+ex:hasNext ?sh:path}.

`No result` {=#buW_res .sh:PropertyShape} allows at most [0] {sh:maxCount ^^xsd:integer} [scores] {+ex:result ?sh:path}.

# The Both Gate {=ex:badBothW .sh:NodeShape}
Conforms only while a white ply has both successor and result — **successor present** {+#bbW_next ?sh:property}, **result present** {+#bbW_res ?sh:property}.

`Successor present` {=#bbW_next .sh:PropertyShape} requires at least [1] {sh:minCount ^^xsd:integer} [ply] {+ex:hasNext ?sh:path}.

`Result present` {=#bbW_res .sh:PropertyShape} requires at least [1] {sh:minCount ^^xsd:integer} [score] {+ex:result ?sh:path}.

# The Black Unfinished Gate {=ex:badUnfinishedB .sh:NodeShape}
Conforms only while a black ply has neither successor nor result — **no successor** {+#buB_next ?sh:property}, **no result** {+#buB_res ?sh:property}.

`No successor` {=#buB_next .sh:PropertyShape} allows at most [0] {sh:maxCount ^^xsd:integer} [plies] {+ex:hasNext ?sh:path}.

`No result` {=#buB_res .sh:PropertyShape} allows at most [0] {sh:maxCount ^^xsd:integer} [scores] {+ex:result ?sh:path}.

# The Black Both Gate {=ex:badBothB .sh:NodeShape}
Conforms only while a black ply has both successor and result — **successor present** {+#bbB_next ?sh:property}, **result present** {+#bbB_res ?sh:property}.

`Successor present` {=#bbB_next .sh:PropertyShape} requires at least [1] {sh:minCount ^^xsd:integer} [ply] {+ex:hasNext ?sh:path}.

`Result present` {=#bbB_res .sh:PropertyShape} requires at least [1] {sh:minCount ^^xsd:integer} [score] {+ex:result ?sh:path}.

# The Game {=ex:game .ex:ChessGame label}
[Fool's Mate — Blackburne, 1898] {ex:opening}
[White player] {ex:whitePlayer}
[Black player] {ex:blackPlayer}
[First move] {+ex:game#p1 ?ex:firstPly}

# 1. f3 {=ex:game#p1 .ex:WhitePly label}
[f3] {ex:san}
[1] {ex:fullMove ^^xsd:integer}

# e5 {=ex:game#p2 .ex:BlackPly ?ex:hasNext label}
[e5] {ex:san}
[1] {ex:fullMove ^^xsd:integer}

# 2. g4 {=ex:game#p3 .ex:WhitePly ?ex:hasNext label}
[g4] {ex:san}
[2] {ex:fullMove ^^xsd:integer}

# Qh4# {=ex:game#p4 .ex:BlackPly ?ex:hasNext label}
[Qh4#] {ex:san}
[2] {ex:fullMove ^^xsd:integer}
[0-1] {ex:result}
