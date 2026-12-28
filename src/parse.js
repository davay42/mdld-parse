import {
    DataFactory,
    expandIRI,
    quadIndexKey,
    createLiteral,
    hash,
    IRI_NFC
} from './utils.js';
import {
    DEFAULT_CONTEXT,
    RDFS_LABEL,
    RDFS_COMMENT,
    RDF_TYPE,
    RDF_STATEMENT,
    RDF_SUBJECT,
    RDF_PREDICATE,
    RDF_OBJECT
} from './constants.js';
import {
    detectStandaloneSubject,
    detectPrefix,
    detectHeading,
    detectList,
    detectBlockquote,
    detectFence,
    scanInlineCarriers
} from './tokenizers.js';
import {
    matchFenceClose,
    calcRangeInfo,
    calcAttrsRange,
    createToken,
    createListToken,
    attrRanges,
    parseSemCached,
    extractCleanText,
    createLeanOriginEntry,
    resolveSubject,
    resolveObject,
    processTokenWithBlockTracking
} from './shared.js';

export function parse(firstArg, secondArg = {}) {
    // Dual-mode API: backward compatible with (text, options) and new ({ text, context, ... })
    const isNamedParams = typeof firstArg === 'object' && firstArg !== null && 'text' in firstArg;

    const text = isNamedParams ? firstArg.text : firstArg;
    const options = isNamedParams
        ? { context: firstArg.context, dataFactory: firstArg.dataFactory, graph: firstArg.graph, normalize: firstArg.normalize }
        : secondArg;

    const ctx = { ...DEFAULT_CONTEXT, ...(options.context || {}) };
    ctx[IRI_NFC] = options.normalize !== false;

    const state = {
        ctx,
        df: options.dataFactory || DataFactory,
        graph: options.graph ? DataFactory.namedNode(ctx[IRI_NFC] ? options.graph.normalize('NFC') : options.graph) : DataFactory.defaultGraph(),
        quads: [],
        quadBuffer: new Map(),
        removeSet: new Set(),
        origin: {
            quadIndex: new Map(),
            blocks: new Map(),
            spans: new Map(),
            documentStructure: []
        },
        currentSubject: null,
        primarySubject: null,
        primaryType: null,
        primaryLabel: null,
        primaryComment: null,
        tokens: null,
        currentTokenIndex: -1,
        statements: [],
        statementCandidates: new Map(),
        currentBlock: null,
        blockStack: [],
        lastBlockEnd: 0,
        lastBlockId: null,
        lastSpanId: null
    };

    const scanResult = scanTokens(text);
    state.tokens = scanResult.tokens;

    // Single-pass processing: resolve prefixes AND process tokens together
    for (let i = 0; i < state.tokens.length; i++) {
        const token = state.tokens[i];
        state.currentTokenIndex = i;

        // Handle prefix tokens immediately during main pass
        if (token.type === 'prefix') {
            let resolvedIri = token.iri;
            if (token.iri.includes(':')) {
                const colonIndex = token.iri.indexOf(':');
                const potentialPrefix = token.iri.substring(0, colonIndex);
                const reference = token.iri.substring(colonIndex + 1);
                if (state.ctx[potentialPrefix] && potentialPrefix !== '@vocab') {
                    resolvedIri = state.ctx[potentialPrefix] + reference;
                }
            }
            state.ctx[token.prefix] = resolvedIri;
            continue; // Skip token processor for prefixes
        }

        // Process all other tokens
        TOKEN_PROCESSORS[token.type]?.(token, state);
    }

    // Materialize quads array from quadBuffer Map
    state.quads = Array.from(state.quadBuffer.values());

    // Filter removeSet using O(1) state.quadBuffer lookup
    const filteredRemove = [];
    for (const quad of state.removeSet) {
        const key = quadIndexKey(quad.subject, quad.predicate, quad.object);
        if (!state.quadBuffer.has(key)) {
            filteredRemove.push(quad);
        }
    }

    // Create structured primary object for semantic surface
    const primary = {
        subject: state.primarySubject,
        type: state.primaryType,
        label: state.primaryLabel,
        comment: state.primaryComment
    };

    return {
        quads: state.quads,
        remove: filteredRemove,
        statements: state.statements,
        origin: state.origin,
        context: state.ctx,
        primarySubject: state.primarySubject,  // Canonical append identity
        primary,                             // Semantic surface descriptor
        md: scanResult.md
    };
}

function getCarriers(token) {
    if (token.type === 'code') return [];
    const baseOffset = token.valueRange ? token.valueRange[0] : token.range[0];
    return token._carriers || (token._carriers = extractInlineCarriers(token.text, baseOffset));
}


function isAlphaNum(c) {
    if (!c) return false
    return (c >= 'a' && c <= 'z') || (c >= 'A' && c <= 'Z') || (c >= '0' && c <= '9') || c === '_'
}

function findCloseTag(line, tag) {
    const low = line.toLowerCase()
    const key = tag.toLowerCase()
    let i = 0
    while (true) {
        const pos = low.indexOf('</', i)
        if (pos === -1) return false
        // Skip whitespace after </
        let j = pos + 2
        while (j < low.length && (low[j] === ' ' || low[j] === '\t')) j++
        // Read tag name
        let end = j
        while (end < low.length && low[end] !== '>' && low[end] !== ' ' && low[end] !== '\t') end++
        if (low.slice(j, end) === key) {
            // Skip whitespace before >
            let k = end
            while (k < low.length && (low[k] === ' ' || low[k] === '\t')) k++
            if (low[k] === '>') return true
        }
        i = pos + 1
    }
}

function countStr(haystack, needle) {
    let count = 0, i = 0
    while (true) {
        const pos = haystack.toLowerCase().indexOf(needle, i)
        if (pos === -1) return count
        count++
        i = pos + 1
    }
}

export function scanTokens(text) {
    const tokens = [];
    const mdLines = [];
    const lines = text.split('\n');
    let pos = 0;
    let codeBlock = null;
    let sfcBlock = null;
    let quoteBlock = null;

    function detectSfcStart(trimmed) {
        if (trimmed.startsWith('<!--')) return true
        const low = trimmed.toLowerCase()
        if (!low.startsWith('<')) return false
        const after = low.slice(1)
        if (after.startsWith('script') && !isAlphaNum(after[6])) return true
        if (after.startsWith('style') && !isAlphaNum(after[5])) return true
        if (after.startsWith('template') && !isAlphaNum(after[8])) return true
        return false
    }

    function checkSfcClose(line) {
        if (!sfcBlock) return
        if (sfcBlock.tag === 'comment') {
            if (line.includes('-->')) sfcBlock = null
        } else if (sfcBlock.tag === 'script' || sfcBlock.tag === 'style') {
            if (findCloseTag(line, sfcBlock.tag)) sfcBlock = null
        } else if (sfcBlock.tag === 'template') {
            sfcBlock.depth += countStr(line, '<template') - countStr(line, '</template>')
            if (sfcBlock.depth <= 0) sfcBlock = null
        }
    }

    function handleSfcStart(line) {
        const trimmed = line.trim()
        if (trimmed.startsWith('<!--')) {
            sfcBlock = { tag: 'comment', depth: 1 }
        } else {
            const low = trimmed.toLowerCase()
            const after = low.slice(1)
            let tag = null
            if (after.startsWith('script') && !isAlphaNum(after[6])) tag = 'script'
            else if (after.startsWith('style') && !isAlphaNum(after[5])) tag = 'style'
            else if (after.startsWith('template') && !isAlphaNum(after[8])) tag = 'template'
            if (!tag) return false
            sfcBlock = { tag, depth: tag === 'template' ? 0 : 1 }
        }
        mdLines.push(line)
        checkSfcClose(line)
        return true
    }

    function handleSfcContent(line) {
        mdLines.push(line);
        checkSfcClose(line);
        return true;
    }

    const PROCESSORS = [
        { type: 'quoteContent', test: () => quoteBlock !== null, process: handleQuoteContent },
        { type: 'fence', test: line => detectFence(line.trim()), process: handleFence },
        { type: 'codeContent', test: () => codeBlock, process: line => codeBlock.content.push(line) },
        { type: 'sfcContent', test: () => sfcBlock, process: handleSfcContent },
        { type: 'sfcStart', test: line => detectSfcStart(line.trim()), process: handleSfcStart },
        { type: 'prefix', test: line => detectPrefix(line), process: handlePrefix },
        { type: 'standalone', test: line => detectStandaloneSubject(line), process: handleStandaloneSubject },
        { type: 'heading', test: line => detectHeading(line), process: handleHeading },
        { type: 'list', test: line => detectList(line), process: handleList },
        { type: 'blockquote', test: line => detectBlockquote(line), process: handleBlockquote },
        // Blank lines are block separators — preserve them in .md or
        // consecutive paragraphs/lists would merge into one block.
        { type: 'blank', test: line => !line.trim(), process: () => { mdLines.push(''); return true } },
        { type: 'para', test: line => line.trim(), process: handlePara }
    ];

    function handleFence(line, lineStart, pos) {
        const trimmedLine = line.trim();
        if (!codeBlock) {
            const fenceResult = detectFence(trimmedLine);
            if (!fenceResult) return false;

            const attrsText = fenceResult.attrs;
            const attrsStartInLine = attrsText ? line.indexOf(attrsText) : -1;
            const contentStart = lineStart + line.length + 1;

            codeBlock = {
                fence: fenceResult.fenceChar.repeat(fenceResult.fenceLength),
                start: lineStart,
                content: [],
                lang: fenceResult.lang,
                attrs: attrsText,
                attrsRange: attrsText && attrsStartInLine >= 0 ? [lineStart + attrsStartInLine, lineStart + attrsStartInLine + attrsText.length] : null,
                valueRangeStart: contentStart
            };

            const cleanFence = line.replace(/\s*\{[^}]+\}\s*$/, '');
            mdLines.push(cleanFence);
        } else {
            const fenceChar = codeBlock.fence[0];
            const expectedFence = fenceChar.repeat(codeBlock.fence.length);
            const fenceRun = matchFenceClose(trimmedLine, fenceChar);

            if (fenceRun === expectedFence) {
                const valueStart = codeBlock.valueRangeStart;
                const valueEnd = Math.max(valueStart, lineStart - 1);
                tokens.push({
                    type: 'code',
                    range: [codeBlock.start, pos - 1], // Full line coverage
                    text: codeBlock.content.join('\n'),
                    lang: codeBlock.lang,
                    attrs: codeBlock.attrs,
                    attrsRange: codeBlock.attrsRange,
                    valueRange: [valueStart, valueEnd]
                });

                for (const contentLine of codeBlock.content) {
                    mdLines.push(contentLine);
                }

                codeBlock = null;
                const closingFence = line.replace(/\r?\n.*$/, '');
                mdLines.push(closingFence);
            } else {
                // Fence-looking line that doesn't close this block is literal content
                // (e.g. a nested fence inside a ~~~~~~ carrier)
                codeBlock.content.push(line);
            }
        }
        return true;
    }

    function handlePrefix(line, lineStart, pos) {
        const result = detectPrefix(line);
        tokens.push({ type: 'prefix', prefix: result.prefix, iri: result.iri });
        return true;
    }

    function handleHeading(line, lineStart, pos) {
        const result = detectHeading(line);
        const attrs = result.attrs;
        const afterHashes = result.depth;
        const rangeInfo = calcRangeInfo(line, attrs, lineStart, afterHashes, result.content.length);
        const ann = attrRanges(result.annotations, lineStart);
        tokens.push(createToken('heading', [lineStart, pos - 1], result.content, attrs,
            ann.attrsRange || rangeInfo.attrsRange, rangeInfo.valueRange,
            { depth: result.depth }));

        const cleanHeading = `${'#'.repeat(result.depth)} ${result.mdContent ?? result.content}`;
        mdLines.push(cleanHeading);
        return true;
    }

    function handleList(line, lineStart, pos) {
        const result = detectList(line);
        const indentStr = ' '.repeat(result.indent);
        tokens.push(createListToken('list', line, lineStart, pos, result));

        const cleanList = `${indentStr}${result.marker} ${result.mdContent ?? result.content}`;
        mdLines.push(cleanList);
        return true;
    }

    // Accumulate consecutive '>' lines. Each line carrying a trailing {..}
    // annotation closes a semantic segment: unannotated lines accumulate and
    // bind to the NEXT annotation (or emit as a plain segment at quote end).
    // This keeps per-line annotation semantics while letting a trailing
    // annotation cover the whole quoted text (CommonMark block semantics).
    function quoteValueStart(line) {
        return line.startsWith('> ') ? 2 : line.indexOf('>') + 1;
    }

    function emitQuoteSegment(qb) {
        if (!qb.parts.length) return;
        const last = qb.parts[qb.parts.length - 1];
        const text = qb.parts.map(p => p.content).join('\n');
        const lastAnn = last.annotations;
        const ann = attrRanges(lastAnn, last.lineStart);
        tokens.push(createToken('blockquote', [qb.segStart, qb.end], text,
            last.attrs,
            ann.attrsRange || calcAttrsRange(last.line, last.attrs, last.lineStart),
            [qb.segValueStart, qb.valueEnd],
            {}));
        qb.parts = [];
        qb.segStart = null;
    }

    function handleBlockquote(line, lineStart, pos) {
        const result = detectBlockquote(line);
        const valueStartInLine = quoteValueStart(line);

        quoteBlock = {
            segStart: lineStart,
            segValueStart: lineStart + valueStartInLine,
            end: pos - 1,
            valueEnd: lineStart + valueStartInLine + result.content.length,
            parts: [{ content: result.content, attrs: result.attrs, annotations: result.annotations, line, lineStart, valueStartInLine }]
        };
        mdLines.push(`> ${result.mdContent ?? result.content}`);
        if (result.attrs) emitQuoteSegment(quoteBlock);
        return true;
    }

    function flushQuoteBlock() {
        if (!quoteBlock) return;
        emitQuoteSegment(quoteBlock);
        quoteBlock = null;
    }

    function handleQuoteContent(line, lineStart, pos) {
        const bq = detectBlockquote(line);
        if (bq) {
            const valueStartInLine = quoteValueStart(line);
            const qb = quoteBlock;
            if (!qb.parts.length) {
                qb.segStart = lineStart;
                qb.segValueStart = lineStart + valueStartInLine;
            }
            qb.parts.push({ content: bq.content, attrs: bq.attrs, annotations: bq.annotations, line, lineStart, valueStartInLine });
            qb.end = pos - 1;
            qb.valueEnd = lineStart + valueStartInLine + bq.content.length;
            mdLines.push(`> ${bq.mdContent ?? bq.content}`);
            if (bq.attrs) emitQuoteSegment(qb);
            return true;
        }
        flushQuoteBlock();
        return false; // let other processors handle this line
    }

    function handlePara(line, lineStart, pos) {
        const leadingWhitespace = line.search(/\S/);
        const valueStart = leadingWhitespace === -1 ? lineStart : lineStart + leadingWhitespace;
        const trimmed = line.trim();
        const valueEnd = valueStart + trimmed.length;

        tokens.push(createToken(
            'para',
            [lineStart, pos - 1],
            trimmed,
            null,
            null,
            [valueStart, valueEnd]
        ));

        let cleanPara = line;

        // 1. Mask inline code spans (`...`) first to prevent processing inside code
        const codeSpans = [];
        cleanPara = cleanPara.replace(/`[^`]+`/g, match => {
            codeSpans.push(match);
            return `__INLINE_CODE_${codeSpans.length - 1}__`;
        });

        // 2. Mask Vue double-curly interpolations
        const mustaches = [];
        cleanPara = cleanPara.replace(/\{\{(?:[^{}]|\{[^{}]*\})*\}\}/g, match => {
            mustaches.push(match);
            return `__VUE_INTERPOLATION_${mustaches.length - 1}__`;
        });

        // 3. Strip consumed {...} annotations, right-to-left. Emphasis/code/
        // span carriers drop their whole span (markers + annotation → inner
        // text); link/image carriers lose only the {...} block. Any {...} not
        // claimed by a carrier stays — unparsed residue remains visible in .md.
        const carriers = scanInlineCarriers(cleanPara, 0);
        const edits = [];
        for (const carrier of carriers) {
            if (!carrier.attrs || !carrier.attrsRange) continue;
            if (carrier.type === 'emphasis' || carrier.type === 'code' || carrier.type === 'span') {
                edits.push({ start: carrier.range[0], end: carrier.range[1], text: carrier.text || '' });
            } else {
                let start = carrier.attrsRange[0];
                while (start > 0 && (cleanPara[start - 1] === ' ' || cleanPara[start - 1] === '\t')) start--;
                edits.push({ start, end: carrier.attrsRange[1], text: '' });
            }
        }
        edits.sort((a, b) => b.start - a.start);
        for (const e of edits) {
            cleanPara = cleanPara.slice(0, e.start) + e.text + cleanPara.slice(e.end);
        }

        // 5. Restore Vue interpolations & inline code
        cleanPara = cleanPara.replace(/__VUE_INTERPOLATION_(\d+)__/g, (_, idx) => mustaches[Number(idx)]);
        cleanPara = cleanPara.replace(/__INLINE_CODE_(\d+)__/g, (_, idx) => codeSpans[Number(idx)]);

        // 6. Preserve Markdown hard line breaks while trimming trailing whitespace
        const trailingSpaces = cleanPara.match(/ {2,}$/);
        if (trailingSpaces) {
            cleanPara = cleanPara.replace(/[ \t]+$/, trailingSpaces[0]);
        } else {
            cleanPara = cleanPara.replace(/[ \t]+$/, '');
        }

        mdLines.push(cleanPara);
        return true;
    }

    function handleStandaloneSubject(line, lineStart, pos) {
        tokens.push({ type: 'standalone', text: line.trim(), range: [lineStart, pos - 1] });
        return true;
    }

    for (let i = 0; i < lines.length; i++) {
        const line = lines[i];
        const lineStart = pos;
        pos += line.length + 1;

        for (const processor of PROCESSORS) {
            if (processor.test(line) && processor.process(line, lineStart, pos)) {
                break;
            }
        }
    }

    flushQuoteBlock();

    const mdContent = mdLines.join('\n');

    return { tokens, md: mdContent };
}

function extractInlineCarriers(text, baseOffset = 0) {
    return scanInlineCarriers(text, baseOffset);
}

function createBlockEntry(token, state) {
    const blockId = token._blockId || hash(`${token.type}:${token.range?.[0]}:${token.range?.[1]}`);
    token._blockId = blockId;

    const carriers = getCarriers(token);
    const cleanText = extractCleanText(token);

    const blockStart = token.range[0];
    const blockEnd = token.range[1];

    let prevSpanId = null;
    if (state.lastBlockId !== null) {
        const spanStart = state.lastBlockEnd;
        const spanEnd = blockStart;
        if (spanEnd > spanStart) {
            const spanId = hash(`span:${spanStart}:${spanEnd}`);
            const span = {
                id: spanId,
                range: [spanStart, spanEnd],
                prevBlockId: state.lastBlockId,
                nextBlockId: blockId,
                prevSpanId: state.lastSpanId || null,
                nextSpanId: null,
                byteLength: spanEnd - spanStart
            };
            state.origin.spans.set(spanId, span);

            if (state.lastSpanId) {
                const prevSpan = state.origin.spans.get(state.lastSpanId);
                if (prevSpan) prevSpan.nextSpanId = spanId;
            }

            const prevBlock = state.origin.blocks.get(state.lastBlockId);
            if (prevBlock) prevBlock.nextSpanId = spanId;

            state.lastSpanId = spanId;
            prevSpanId = spanId;
        }
    }
    state.lastBlockEnd = blockEnd;
    state.lastBlockId = blockId;

    const blockEntry = {
        id: blockId,
        type: token.type,
        range: token.range,
        text: cleanText,
        subject: null,
        types: [],
        predicates: [],
        carriers: [],
        listLevel: token.indent || 0,
        parentBlockId: state.blockStack.length > 0 ? state.blockStack[state.blockStack.length - 1] : null,
        quadKeys: [],
        prevSpanId,
        nextSpanId: null
    };

    for (const carrier of carriers) {
        const carrierInfo = {
            type: carrier.type,
            range: carrier.range,
            text: carrier.text,
            subject: null,
            predicates: [],
            sem: null
        };

        if (carrier.attrs) {
            const carrierSem = parseSemCached(carrier.attrs);
            carrierInfo.sem = carrierSem;
            carrierInfo.predicates = carrierSem.predicates || [];
            carrierInfo.subject = carrierSem.subject;
            carrierInfo.types = carrierSem.types || [];
        }

        blockEntry.carriers.push(carrierInfo);
    }

    state.origin.blocks.set(blockId, blockEntry);
    state.origin.documentStructure.push(blockEntry);

    return blockEntry;
}

function enrichBlockFromAnnotation(blockEntry, sem, carrier, state) {
    if (sem.subject && sem.subject !== 'RESET') {
        const resolvedSubject = resolveSubject(sem, state);
        if (resolvedSubject) {
            blockEntry.subject = resolvedSubject.value;
        }
    }

    if (sem.types && sem.types.length > 0) {
        sem.types.forEach(t => {
            const typeIRI = typeof t === 'string' ? t : t.iri;
            const expanded = expandIRI(typeIRI, state.ctx);
            if (!blockEntry.types.includes(expanded)) {
                blockEntry.types.push(expanded);
            }
        });
    }

    if (sem.predicates && sem.predicates.length > 0) {
        sem.predicates.forEach(pred => {
            const expandedPred = {
                iri: expandIRI(pred.iri, state.ctx),
                form: pred.form || '',
                object: null
            };
            blockEntry.predicates.push(expandedPred);
        });
    }

    if (carrier) {
        const carrierInfo = {
            type: carrier.type,
            range: carrier.range,
            text: carrier.text,
            subject: null,
            predicates: []
        };

        if (carrier.attrs) {
            const carrierSem = parseSemCached(carrier.attrs);
            carrierInfo.sem = carrierSem;
            carrierInfo.predicates = carrierSem.predicates || [];
            carrierInfo.subject = carrierSem.subject;
            carrierInfo.types = carrierSem.types || [];
        }

        blockEntry.carriers.push(carrierInfo);
    }
}

function processAnnotationWithBlockTracking(carrier, sem, state, options = {}) {
    const { preserveGlobalSubject = false, implicitSubject = null } = options;

    if (sem.subject === 'RESET') {
        state.currentSubject = null;
        return;
    }

    const previousSubject = state.currentSubject;
    const newSubject = resolveSubject(sem, state);
    const localObject = resolveObject(sem, state);

    if (newSubject && !state.primarySubject && !sem.subject.startsWith('=#')) {
        state.primarySubject = newSubject.value;
    }

    const effectiveSubject = implicitSubject || (newSubject && !preserveGlobalSubject ? newSubject : previousSubject);
    if (newSubject && !preserveGlobalSubject && !implicitSubject) {
        state.currentSubject = newSubject;
    }
    const S = preserveGlobalSubject ? (newSubject || previousSubject) : (implicitSubject || state.currentSubject);
    if (!S) return;

    const block = createBlock(
        S.value, sem.types, sem.predicates,
        carrier.range, carrier.attrsRange || null, carrier.valueRange || null,
        carrier.type || null, state.ctx, carrier.text
    );

    const L = createLiteral(carrier.text, sem.datatype, sem.language, state.ctx, state.df);
    const carrierO = carrier.url ? state.df.namedNode(expandIRI(carrier.url, state.ctx)) : null;
    const newSubjectOrCarrierO = newSubject || carrierO;

    if (state.currentBlock) {
        enrichBlockFromAnnotation(state.currentBlock, sem, carrier, state);
    }

    processTypeAnnotations(sem, newSubject, localObject, carrierO, S, block, state, carrier);
    processPredicateAnnotations(sem, newSubject, previousSubject, localObject, newSubjectOrCarrierO, S, L, block, state, carrier);
}

function createBlock(subject, types, predicates, range, attrsRange, valueRange, carrierType, ctx, text) {
    const expanded = {
        subject,
        types: types.map(t => expandIRI(typeof t === 'string' ? t : t.iri, ctx)),
        predicates: predicates.map(p => ({ iri: expandIRI(p.iri, ctx), form: p.form }))
    };

    const signature = [subject, carrierType || 'unknown', expanded.types.join(','), expanded.predicates.map(p => `${p.form}${p.iri}`).join(',')].join('|');
    const blockId = hash(signature);

    return {
        id: blockId,
        range: { start: range[0], end: range[1] },
        attrsRange: attrsRange ? { start: attrsRange[0], end: attrsRange[1] } : null,
        valueRange: valueRange ? { start: valueRange[0], end: valueRange[1] } : null,
        carrierType: carrierType || null,
        subject,
        types: expanded.types,
        predicates: expanded.predicates,
        context: ctx,
        text: text || ''
    };
}

/**
 * Hardened O(1) quad emitter.
 * Uses state.quadBuffer (Map) as single source of truth during parsing.
 */
function emitQuad(state, block, subject, predicate, object, meta = null) {
    if (!subject || !predicate || !object) return;

    const quadKey = quadIndexKey(subject, predicate, object);
    const isRetract = Boolean(meta?.remove);

    if (isRetract) {
        if (state.quadBuffer.has(quadKey)) {
            state.quadBuffer.delete(quadKey);
            state.origin.quadIndex.delete(quadKey);
        } else {
            const retractQuad = state.df.quad(subject, predicate, object, state.graph);
            state.removeSet.add(retractQuad);
        }
        return;
    }

    const quad = state.df.quad(subject, predicate, object, state.graph);
    state.quadBuffer.set(quadKey, quad);

    const predVal = predicate.value;
    if (!state.primaryType && predVal === RDF_TYPE) {
        state.primaryType = object.value;
    } else if (!state.primaryLabel && predVal === RDFS_LABEL && object.termType === 'Literal') {
        state.primaryLabel = object.value;
    } else if (!state.primaryComment && predVal === RDFS_COMMENT && object.termType === 'Literal') {
        state.primaryComment = object.value;
    }

    if (state.statements && state.statementCandidates) {
        detectStatementPatternSinglePass(quad, state.df, meta, state.statements, state.statementCandidates);
    }

    const originEntry = createLeanOriginEntry(block, subject, predicate, meta);
    state.origin.quadIndex.set(quadKey, originEntry);

    if (block && state.currentBlock && block.id === state.currentBlock.id) {
        if (!state.currentBlock.quadKeys) {
            state.currentBlock.quadKeys = [];
        }
        state.currentBlock.quadKeys.push(quadKey);
    }
}

function detectStatementPatternSinglePass(quad, dataFactory, meta, statements = null, statementCandidates = null) {
    if (!statements || !statementCandidates) return;

    const predicate = quad.predicate.value;

    if (predicate !== RDF_TYPE &&
        predicate !== RDF_SUBJECT &&
        predicate !== RDF_PREDICATE &&
        predicate !== RDF_OBJECT) {
        return;
    }

    if (predicate === RDF_TYPE && quad.object.value === RDF_STATEMENT) {
        statementCandidates.set(quad.subject.value, { spo: {} });
        return;
    }

    const candidate = statementCandidates.get(quad.subject.value);
    if (!candidate) return;

    if (predicate === RDF_SUBJECT) {
        candidate.spo.subject = quad.object;
    } else if (predicate === RDF_PREDICATE) {
        candidate.spo.predicate = quad.object;
    } else if (predicate === RDF_OBJECT) {
        candidate.spo.object = quad.object;
        candidate.objectQuad = quad;
    }

    if (candidate.spo.subject && candidate.spo.predicate && candidate.spo.object) {
        const spoQuad = dataFactory.quad(
            candidate.spo.subject,
            candidate.spo.predicate,
            candidate.spo.object
        );
        statements.push(spoQuad);
        statementCandidates.delete(quad.subject.value);
    }
}

const createTypeQuad = (typeIRI, subject, state, block, entryIndex = null) => {
    const expandedType = expandIRI(typeIRI, state.ctx);
    const typeInfo = typeof entryIndex === 'object' ? entryIndex : { entryIndex, remove: false };
    emitQuad(
        state,
        block,
        subject,
        state.df.namedNode(expandIRI('rdf:type', state.ctx)),
        state.df.namedNode(expandedType),
        { kind: 'type', token: `.${typeIRI}`, expandedType, entryIndex: typeInfo.entryIndex, remove: typeInfo.remove }
    );
};

function processTypeAnnotations(sem, newSubject, localObject, carrierO, S, block, state, carrier) {
    sem.types.forEach(t => {
        const typeIRI = typeof t === 'string' ? t : t.iri;
        const typeInfo = typeof t === 'string' ? { entryIndex: null, remove: false } : t;
        let typeSubject = newSubject || localObject || carrierO || S;
        createTypeQuad(typeIRI, typeSubject, state, block, typeInfo);
    });
}

const determinePredicateRole = (pred, carrier, newSubject, previousSubject, localObject, newSubjectOrCarrierO, S, L) => {
    if (pred.form === '' && carrier?.type === 'link' && carrier?.url && carrier.text === carrier.url) {
        return null;
    }
    switch (pred.form) {
        case '':
            return newSubject ? { subject: localObject || S, object: L }
                : (carrier?.type === 'link' && carrier?.url && carrier.text !== carrier.url)
                    ? { subject: newSubjectOrCarrierO, object: L }
                    : { subject: localObject || S, object: L };
        case '?':
            return { subject: newSubject ? previousSubject : S, object: localObject || newSubjectOrCarrierO };
        case '!':
            return { subject: localObject || newSubjectOrCarrierO, object: newSubject ? previousSubject : S };
        default:
            return null;
    }
};

function processPredicateAnnotations(sem, newSubject, previousSubject, localObject, newSubjectOrCarrierO, S, L, block, state, carrier) {
    sem.predicates.forEach(pred => {
        const role = determinePredicateRole(pred, carrier, newSubject, previousSubject, localObject, newSubjectOrCarrierO, S, L);
        if (role) {
            const P = state.df.namedNode(expandIRI(pred.iri, state.ctx));
            emitQuad(
                state,
                block,
                role.subject,
                P,
                role.object,
                {
                    kind: 'pred',
                    token: `${pred.form}${pred.iri}`,
                    form: pred.form,
                    expandedPredicate: P.value,
                    entryIndex: pred.entryIndex,
                    remove: pred.remove || false
                }
            );
        }
    });
}

function processAnnotation(carrier, sem, state, options = {}) {
    processAnnotationWithBlockTracking(carrier, sem, state, options);
}

function processTokenAnnotations(token, state, tokenType) {
    const asCarrier = (attrsRange) => ({
        type: tokenType, text: token.text, range: token.range,
        attrsRange, valueRange: token.valueRange || null
    });
    if (token.attrs) {
        const sem = parseSemCached(token.attrs);
        processAnnotation(asCarrier(token.attrsRange), sem, state);
    }

    getCarriers(token).forEach(carrier => {
        if (carrier.attrs) {
            const sem = parseSemCached(carrier.attrs);
            processAnnotation(carrier, sem, state);
        }
    });
}

function processStandaloneSubject(token, state) {
    const result = detectStandaloneSubject(token.text);
    if (!result) return;

    const sem = parseSemCached(`{=${result.content}}`);
    const attrsStart = token.range[0] + token.text.indexOf('{=');
    const fullAttrLength = 3 + (result.content ? result.content.length : 0);

    processAnnotation({
        type: 'standalone',
        text: '',
        range: token.range,
        attrsRange: [attrsStart, attrsStart + fullAttrLength],
        valueRange: null
    }, sem, state);
}

const TOKEN_PROCESSORS = {
    heading: (token, state) => processTokenWithBlockTracking(token, state, processTokenAnnotations, createBlockEntry),
    code: (token, state) => processTokenWithBlockTracking(token, state, processTokenAnnotations, createBlockEntry),
    blockquote: (token, state) => processTokenWithBlockTracking(token, state, processTokenAnnotations, createBlockEntry),
    para: (token, state) => processTokenWithBlockTracking(token, state, processTokenAnnotations, createBlockEntry, [processStandaloneSubject]),
    list: (token, state) => processTokenWithBlockTracking(token, state, processTokenAnnotations, createBlockEntry),
    standalone: (token, state) => processStandaloneSubject(token, state),
};