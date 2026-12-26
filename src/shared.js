import { DEFAULT_CONTEXT, RDFS_LABEL, RDF_TYPE, RDF_STATEMENT, RDF_SUBJECT, RDF_PREDICATE, RDF_OBJECT, XSD_STRING, XSD_BOOLEAN, XSD_INTEGER, XSD_DOUBLE } from './constants.js';
import { parseSemanticBlock, expandIRI, shortenIRI, IRI_NFC } from './utils.js';

export function matchFenceClose(line, fenceChar) {
    if (line[0] !== fenceChar) return null;
    let end = 1;
    while (line[end] === fenceChar) end++;
    return end >= 3 ? line.slice(0, end) : null;
}

// Range calculation utilities - shared between parser and renderer
export function calcRangeInfo(line, attrs, lineStart, prefixLength, valueLength) {
    const wsLength = prefixLength < line.length && line[prefixLength] === ' ' ? 1 :
        line.slice(prefixLength).match(/^\s+/)?.[0]?.length || 0;
    const valueStartInLine = prefixLength + wsLength;
    return {
        valueRange: [lineStart + valueStartInLine, lineStart + valueStartInLine + valueLength],
        attrsRange: calcAttrsRange(line, attrs, lineStart)
    };
}

export function calcAttrsRange(line, attrs, lineStart) {
    if (!attrs) return null;
    const innerStart = line.lastIndexOf(attrs);
    if (innerStart < 0) return null;
    // attrsRange always spans the full {...} annotation, matching carrier attrsRange
    const open = line.lastIndexOf('{', innerStart);
    const close = line.indexOf('}', innerStart + attrs.length);
    if (open < 0 || close < 0) return [lineStart + innerStart, lineStart + innerStart + attrs.length];
    return [lineStart + open, lineStart + close + 1];
}

// Token creation utilities - shared structure
export function createToken(type, range, text, attrs = null, attrsRange = null, valueRange = null, extra = {}) {
    const token = { type, range, text, attrs, attrsRange, valueRange, ...extra };
    Object.defineProperty(token, '_carriers', {
        enumerable: false, writable: true, value: null
    });
    return token;
}

// List token creation - shared logic
// annotations: [{attrs, start, end}] line-relative '{...}' spans in document order
export function attrRanges(annotations, lineStart) {
    if (!annotations?.length) return { attrsRange: null, extraAttrs: null };
    return {
        attrsRange: [lineStart + annotations[0].start, lineStart + annotations[0].end],
        extraAttrs: annotations.length > 1
            ? annotations.slice(1).map(a => ({ attrs: a.attrs, attrsRange: [lineStart + a.start, lineStart + a.end] }))
            : null
    };
}

export function createListToken(type, line, lineStart, pos, result) {
    const attrs = result.attrs || null;
    const content = result.content.trim();
    const prefix = result.indent + result.marker.length;
    const rangeInfo = calcRangeInfo(line, attrs, lineStart, prefix, content.length);
    const ann = attrRanges(result.annotations, lineStart);
    return createToken(type, [lineStart, pos - 1], content, attrs,
        ann.attrsRange || rangeInfo.attrsRange, rangeInfo.valueRange,
        { indent: result.indent, extraAttrs: ann.extraAttrs });
}

// Semantic block parsing - shared between parser and renderer
export const semCache = {};
export const EMPTY_SEM = Object.freeze({ predicates: [], types: [], subject: null });

export function parseSemCached(attrs) {
    if (!attrs) return EMPTY_SEM;
    let sem = semCache[attrs];
    if (!sem) {
        sem = Object.freeze(parseSemanticBlock(attrs));
        semCache[attrs] = sem;
    }
    return sem;
}

// Clean text extraction utilities
export function extractCleanText(token) {
    if (!token.text) return '';

    let text = token.text;

    // Remove block-level semantic annotations
    if (token.attrsRange) {
        const beforeAttrs = text.substring(0, token.attrsRange[0] - (token.range?.[0] || 0));
        const afterAttrs = text.substring(token.attrsRange[1] - (token.range?.[0] || 0));
        text = beforeAttrs + afterAttrs;
    }

    // Remove inline carrier annotations
    const carriers = token._carriers || [];
    const inlineRanges = carriers
        .filter(carrier => carrier.attrsRange)
        .map(carrier => carrier.attrsRange.map(pos => pos - (token.range?.[0] || 0)))
        .filter(([start, end]) => start >= 0 && end <= text.length)
        .sort((a, b) => b[0] - a[0]);

    for (const [relativeStart, relativeEnd] of inlineRanges) {
        const before = text.substring(0, relativeStart);
        const after = text.substring(relativeEnd);
        text = before + after;
    }

    // Clean based on token type
    switch (token.type) {
        case 'heading':
            return text.replace(/^#+\s*/, '').trim();
        case 'list':
            return text.replace(/^[-*+]\s*/, '').trim();
        case 'blockquote':
            return text.replace(/^>\s*/, '').trim();
        default:
            return text.trim();
    }
}

// Quad emission utilities

export function createLeanOriginEntry(block, subject, predicate, meta = null) {
    return {
        blockId: block.id,
        range: block.range,
        attrsRange: block.attrsRange || null,
        valueRange: block.valueRange || null,
        carrierType: block.carrierType,
        subject: subject.value,
        predicate: predicate.value,
        context: block.context, // Direct reference instead of spread
        polarity: meta?.remove ? '-' : '+',
        value: block.text || ''
    };
}

// Fragment resolution utilities
export function resolveFragment(fragment, currentSubject, dataFactory, ctx) {
    if (!currentSubject) return null;
    const subjectValue = currentSubject.value;
    const hashIndex = subjectValue.indexOf('#');
    const baseIRI = hashIndex > -1 ? subjectValue.slice(0, hashIndex) : subjectValue;
    const iri = baseIRI + '#' + fragment;
    return dataFactory.namedNode(ctx?.[IRI_NFC] === false ? iri : iri.normalize('NFC'));
}

export function resolveSubject(sem, state) {
    if (!sem.subject) return null;
    if (sem.subject === 'RESET') {
        state.currentSubject = null;
        return null;
    }
    if (sem.subject.startsWith('=#')) return resolveFragment(sem.subject.substring(2), state.currentSubject, state.df, state.ctx);
    return state.df.namedNode(expandIRI(sem.subject, state.ctx));
}

export function resolveObject(sem, state) {
    if (!sem.object) return null;
    if (sem.object.startsWith('#')) return resolveFragment(sem.object.substring(1), state.currentSubject, state.df, state.ctx);
    return state.df.namedNode(expandIRI(sem.object, state.ctx));
}

// HTML escaping - shared utility
export function escapeHtml(text) {
    if (!text) return '';
    return text
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#x27;');
}

// RDF term type checking utilities - shared across modules
export function isLiteral(term) {
    return term?.termType === 'Literal';
}

export function isNamedNode(term) {
    return term?.termType === 'NamedNode';
}

export function isRdfType(term) {
    return term?.value === RDF_TYPE;
}

// IRI prefix extraction utility
export function getPrefixFromIRI(iri, context) {
    if (!iri) return null;
    const shortened = shortenIRI(iri, context);
    if (shortened.includes(':')) {
        return shortened.split(':')[0];
    }
    return null;
}

// Prefix collection utility - used by generate.js
export function collectUsedPrefixes(subjectGroups, context) {
    const usedPrefixes = new Set();

    for (const subjectQuads of subjectGroups.values()) {
        for (const quad of subjectQuads) {
            // Check subject prefix
            const subjectPrefix = getPrefixFromIRI(quad.subject.value, context);
            if (subjectPrefix) usedPrefixes.add(subjectPrefix);

            // Check predicate prefix
            const predicatePrefix = getPrefixFromIRI(quad.predicate.value, context);
            if (predicatePrefix) usedPrefixes.add(predicatePrefix);

            // Check object prefix if it's a named node
            if (isNamedNode(quad.object)) {
                const objectPrefix = getPrefixFromIRI(quad.object.value, context);
                if (objectPrefix) usedPrefixes.add(objectPrefix);
            }

            // Check datatype prefix if present
            if (quad.object.datatype && quad.object.datatype.value) {
                const datatypePrefix = getPrefixFromIRI(quad.object.datatype.value, context);
                if (datatypePrefix) usedPrefixes.add(datatypePrefix);
            }
        }
    }

    return usedPrefixes;
}

// Token processing utility - eliminates duplication in TOKEN_PROCESSORS
export function processTokenWithBlockTracking(token, state, processAnnotations, createBlockEntry, additionalProcessors = []) {
    const blockEntry = createBlockEntry(token, state);
    state.currentBlock = blockEntry;
    state.blockStack.push(blockEntry.id);

    // Run any additional processors first
    additionalProcessors.forEach(processor => processor(token, state));

    // Process annotations
    processAnnotations(token, state, token.type);

    state.blockStack.pop();
    state.currentBlock = state.blockStack.length > 0 ?
        state.origin.blocks.get(state.blockStack[state.blockStack.length - 1]) : null;
}

// Optimized sorting utilities - inline for better minification
export function sortQuadsByPredicate(quads) {
    return quads.sort((a, b) => (a.predicate.value < b.predicate.value ? -1 : a.predicate.value > b.predicate.value ? 1 : 0));
}

// Optimized text generation - template literals for smaller bundle
export const generatePrefixDeclaration = (prefix, namespace) => `[${prefix}] <${namespace}>\n`;

function literalFenceRun(line, char) {
    const trimmed = line.trim();
    let n = 0;
    while (trimmed[n] === char) n++;
    return n;
}

function chooseLiteralFence(value) {
    let best = null;
    for (const char of ['~', '`']) {
        let max = 0;
        for (const line of value.split('\n')) {
            const run = literalFenceRun(line, char);
            if (run > max) max = run;
        }
        const fence = char.repeat(Math.max(3, max + 1));
        if (!best || fence.length < best.length) best = fence;
    }
    return best;
}

function fencedLiteralText(value, annotation) {
    const fence = chooseLiteralFence(value);
    return `${fence} {${annotation}}\n${value}\n${fence}\n\n`;
}

function literalBracketsBalanced(value) {
    let depth = 0;
    for (const ch of value) {
        if (ch === '[') depth++;
        else if (ch === ']' && --depth < 0) return false;
    }
    return depth === 0;
}

function literalCodeSafe(value, ticks) {
    if (value.includes('`'.repeat(ticks))) return false;
    return ticks === 1 || (!value.startsWith('`') && !value.endsWith('`'));
}

function singleLineLiteralCarrier(value, annotation) {
    if (literalBracketsBalanced(value)) return `[${value}] {${annotation}}\n`;
    if (literalCodeSafe(value, 1)) return `\`${value}\` {${annotation}}\n`;
    if (literalCodeSafe(value, 2)) return `\`\`${value}\`\` {${annotation}}\n`;
    return fencedLiteralText(value, annotation);
}

export function generateLiteralText(quad, context) {
    const predShort = shortenIRI(quad.predicate.value, context);
    let annotation = predShort;

    if (quad.object.language) {
        annotation += ` @${quad.object.language}`;
    } else if (quad.object.datatype.value !== XSD_STRING) {
        annotation += ` ^^${shortenIRI(quad.object.datatype.value, context)}`;
    }

    // Get clean value (handle both RDF/JS Literal objects and plain strings)
    const rawValue = quad.object.value ?? quad.object;
    const value = typeof rawValue === 'string' ? rawValue : String(rawValue);

    // Get datatype for styling decisions
    const datatype = quad.object.datatype?.value || '';

    if (value === '') return `[] {${annotation}}\n`;

    // Multiline and carrier-hostile values: fenced block with a fence longer than any content run
    if (value.includes('\n')) return fencedLiteralText(value, annotation);

    const numeric = datatype.includes('integer') || datatype.includes('decimal') || datatype.includes('double') || datatype.includes('float');
    if (numeric && literalCodeSafe(value, 1)) return `\`${value}\` {${annotation}}\n`;

    if ((datatype.includes('date') || datatype.includes('time')) && !value.includes('*')) return `*${value}* {${annotation}}\n`;
    if (datatype.includes('boolean') && !value.includes('*')) return `**${value}** {${annotation}}\n`;

    return singleLineLiteralCarrier(value, annotation);
}

export function generateLabelAnnotation(labelEntry, context) {
    const language = labelEntry?.language || labelEntry?.term?.language || '';
    if (language) return `label @${language}`;

    const datatype = labelEntry?.datatype ||
        labelEntry?.term?.datatype?.value ||
        labelEntry?.term?.datatype ||
        '';
    if (datatype && datatype !== XSD_STRING) {
        return `label ^^${shortenIRI(datatype, context)}`;
    }
    return 'label';
}

export const generateObjectText = (quad, context, labelLookup = null, filteredGroups = null, renderedQuads = null, compactInline = true, compactStats = null) => {
    const objShort = shortenIRI(quad.object.value, context);
    const predShort = shortenIRI(quad.predicate.value, context);
    const labelEntry = labelLookup?.get(quad.object.value) || null;

    // Use rdfs:label if available, otherwise use shortened IRI
    const displayText = labelEntry ? labelEntry.value : objShort;

    // Build inline type/label annotation if available
    // Only render inline types/labels ONCE per subject to ensure quad stability
    let inlineAnnotation = '';
    if (compactInline && filteredGroups && labelLookup && renderedQuads) {
        const filtered = filteredGroups.get(quad.object.value);
        if (filtered) {
            const { types } = filtered;
            const hasLabel = !!labelEntry;
            const labelRendered = hasLabel && labelEntry.quad && renderedQuads.has(labelEntry.quad);
            const alreadyRendered = types.some(t => renderedQuads.has(t)) || labelRendered;

            if (!alreadyRendered) {
                // Build inline types and label
                const typeAnnotations = types.length > 0
                    ? types.map(t => '.' + shortenIRI(t.object.value, context)).sort().join(' ')
                    : '';
                const labelAnnotation = hasLabel ? generateLabelAnnotation(labelEntry, context) : '';

                if (typeAnnotations || labelAnnotation) {
                    inlineAnnotation = ' ' + [typeAnnotations, labelAnnotation].filter(Boolean).join(' ');
                    if (compactStats) {
                        compactStats.inlineAnnotations++;
                    }

                    // Mark only the type and label quads as rendered inline
                    types.forEach(q => renderedQuads.add(q));
                    if (labelEntry?.quad) renderedQuads.add(labelEntry.quad);
                }
            }
        }
    }

    // Object links: italic
    return `[${displayText}] {+${objShort} ?${predShort}${inlineAnnotation}}\n`;
};

// Optimized quad filtering - destructuring for smaller minified output
export function filterQuadsByType(subjectQuads) {
    const types = [], literals = [], objects = [];
    for (const q of subjectQuads) {
        if (isRdfType(q.predicate)) {
            types.push(q);
        } else if (isLiteral(q.object)) {
            literals.push(q);
        } else if (isNamedNode(q.object)) {
            objects.push(q);
        }
    }
    return { types, literals, objects };
}

// Retraction text generation - for generate() remove parameter
export function generateRetractionText(quad, context) {
    const predShort = shortenIRI(quad.predicate.value, context);
    let annotation;

    // Type declaration
    if (quad.predicate.value === RDF_TYPE) {
        const typeShort = shortenIRI(quad.object.value, context);
        annotation = `-.${typeShort}`;
        return `> {${annotation}}\n`;
    }
    // Object property (named node object)
    else if (isNamedNode(quad.object)) {
        const objShort = shortenIRI(quad.object.value, context);
        annotation = `-?${predShort}`;
        return `[${objShort}] {+${objShort} ${annotation}}\n`;
    }
    // Literal property
    else {
        annotation = `-${predShort}`;
        if (quad.object.language) {
            annotation += ` @${quad.object.language}`;
        } else if (quad.object.datatype.value !== XSD_STRING) {
            annotation += ` ^^${shortenIRI(quad.object.datatype.value, context)}`;
        }

        // Format value
        const rawValue = quad.object.value ?? quad.object;
        const value = typeof rawValue === 'string' ? rawValue : String(rawValue);
        const datatype = quad.object.datatype?.value || '';

        // Multiline values
        if (value.includes('\n')) {
            return `~~~ {${annotation}}\n${value}\n~~~\n`;
        }

        // Numbers: code spans
        if (datatype.includes('integer') || datatype.includes('decimal') || datatype.includes('double') || datatype.includes('float')) {
            return `\`${value}\` {${annotation}}\n`;
        }

        // Booleans: bold
        if (datatype.includes('boolean')) {
            return `**${value}** {${annotation}}\n`;
        }

        // Everything else: square brackets
        return `[${value}] {${annotation}}\n`;
    }
}

