import { URL_REGEX, DEFAULT_CONTEXT, RDF_LANG_STRING, XSD_STRING, XSD_BOOLEAN, XSD_INTEGER, XSD_DOUBLE } from './constants.js';

// Base Term class for RDF/JS compatibility
export class Term {
    constructor(id) {
        this.id = id;
    }

    equals(other) {
        return !!other && this.termType === other.termType && this.value === other.value;
    }
}

// NamedNode implementation
export class NamedNode extends Term {
    constructor(iri) {
        super(iri);
        this.termType = 'NamedNode';
        this.value = iri;
    }
}

// Literal implementation with language/direction support
export class Literal extends Term {
    constructor(id) {
        super(id);
        this.termType = 'Literal';
        this.value = '';
        this.language = '';
        this.datatype = null;

        // Parse the literal ID - handle escaped quotes properly
        const dtMatch = id.match(/^"([^"\\]*(?:\\.[^"\\]*)*)"(\^\^([^"]+))?(@([a-zA-Z0-9]+(?:-[a-zA-Z0-9]+)*)(--(.+))?)?$/);
        if (dtMatch) {
            // Unescape the value
            this.value = dtMatch[1].replace(/\\"/g, '"').replace(/\\\\/g, '\\');
            if (dtMatch[5]) {
                this.language = dtMatch[5];
                this.datatype = DataFactory.namedNode(RDF_LANG_STRING);
            } else if (dtMatch[3]) {
                this.datatype = DataFactory.namedNode(dtMatch[3]);
            } else {
                this.datatype = DataFactory.namedNode(XSD_STRING);
            }
        } else {
            // Fallback for simple literals without complex parsing
            this.value = id.replace(/^"|"$/g, '');
            this.datatype = DataFactory.namedNode(XSD_STRING);
        }
    }

    equals(other) {
        return !!other &&
            this.termType === other.termType &&
            this.value === other.value &&
            this.language === other.language &&
            this.datatype?.value === other.datatype?.value;
    }
}

// BlankNode implementation
export class BlankNode extends Term {
    constructor(name) {
        super(name || `b${Math.random().toString(36).slice(2, 11)}`);
        this.termType = 'BlankNode';
        this.value = this.id;
    }
}

// Variable implementation
export class Variable extends Term {
    constructor(name) {
        super(name);
        this.termType = 'Variable';
        this.value = name;
    }
}

// DefaultGraph implementation
export class DefaultGraph extends Term {
    constructor() {
        super('');
        this.termType = 'DefaultGraph';
        this.value = '';
    }

    equals(other) {
        return !!other && this.termType === other.termType;
    }
}

// Default graph singleton
const DEFAULTGRAPH = new DefaultGraph();

// Quad implementation
export class Quad extends Term {
    constructor(subject, predicate, object, graph = DEFAULTGRAPH) {
        super(`${subject.id}|${predicate.id}|${object.id}|${graph.id}`);
        this.termType = 'Quad';
        this.subject = subject;
        this.predicate = predicate;
        this.object = object;
        this.graph = graph;
    }

    equals(other) {
        return !!other &&
            this.termType === other.termType &&
            this.subject.equals(other.subject) &&
            this.predicate.equals(other.predicate) &&
            this.object.equals(other.object) &&
            this.graph.equals(other.graph);
    }

    toJSON() {
        return {
            termType: this.termType,
            subject: this.subject.toJSON ? this.subject.toJSON() : { termType: this.subject.termType, value: this.subject.value },
            predicate: this.predicate.toJSON ? this.predicate.toJSON() : { termType: this.predicate.termType, value: this.predicate.value },
            object: this.object.toJSON ? this.object.toJSON() : { termType: this.object.termType, value: this.object.value },
            graph: this.graph.toJSON ? this.graph.toJSON() : { termType: this.graph.termType, value: this.graph.value }
        };
    }
}

// Term interning — one canonical instance per distinct term. Repeated
// occurrences of the same IRI/literal/bnode share a single object, so
// identity (===) is a valid equality check and the evaluator's indexes
// can key on objects directly. Bounded by vocabulary size, not graph size.
const termCaches = { NamedNode: new Map(), Literal: new Map(), BlankNode: new Map(), Variable: new Map() }
const intern = (cache, key, make) => {
    let t = cache.get(key)
    if (t === undefined) { t = make(); cache.set(key, t) }
    return t
}
const internLiteral = (id) => intern(termCaches.Literal, id, () => new Literal(id))

// DataFactory singleton matching N3.js interface
export const DataFactory = {
    namedNode: (iri) => intern(termCaches.NamedNode, iri, () => new NamedNode(iri)),
    blankNode: (name) => name === undefined ? new BlankNode() : intern(termCaches.BlankNode, name, () => new BlankNode(name)),
    literal: (value, languageOrDataType) => {
        // Convert non-string values to string for proper serialization
        const stringValue = String(value);
        // Escape quotes in the value for proper serialization
        const escapedValue = stringValue.replace(/\\/g, '\\\\').replace(/"/g, '\\"');

        // Create a language-tagged string
        if (typeof languageOrDataType === 'string') {
            return internLiteral(`"${escapedValue}"@${languageOrDataType.toLowerCase()}`);
        }

        // Create a language-tagged string with base direction
        if (languageOrDataType !== undefined && !('termType' in languageOrDataType)) {
            const direction = languageOrDataType.direction ? `--${languageOrDataType.direction.toLowerCase()}` : '';
            return internLiteral(`"${escapedValue}"@${languageOrDataType.language.toLowerCase()}${direction}`);
        }

        // Automatically determine datatype for booleans and numbers
        let datatype = languageOrDataType ? languageOrDataType.value : '';
        if (datatype === '') {
            // Convert a boolean
            if (typeof value === 'boolean') {
                datatype = XSD_BOOLEAN;
            }
            // Convert an integer or double
            else if (typeof value === 'number') {
                if (Number.isFinite(value)) {
                    datatype = Number.isInteger(value) ? XSD_INTEGER : XSD_DOUBLE;
                } else {
                    datatype = XSD_DOUBLE;
                    if (!Number.isNaN(value)) {
                        value = value > 0 ? 'INF' : '-INF';
                    }
                }
            }
        }

        // Create a datatyped literal
        return (datatype === '' || datatype === XSD_STRING)
            ? internLiteral(`"${escapedValue}"`)
            : internLiteral(`"${escapedValue}"^^${datatype}`);
    },
    variable: (name) => intern(termCaches.Variable, name, () => new Variable(name)),
    defaultGraph: () => DEFAULTGRAPH,
    quad: (subject, predicate, object, graph) => new Quad(subject, predicate, object, graph),
    triple: (subject, predicate, object, graph) => new Quad(subject, predicate, object, graph), // Alias for quad
    fromTerm: (term) => {
        if (term instanceof Term) return term;

        // Term instantiated with another library
        switch (term.termType) {
            case 'NamedNode':
                return new NamedNode(term.value);
            case 'BlankNode':
                return new BlankNode(term.value);
            case 'Variable':
                return new Variable(term.value);
            case 'DefaultGraph':
                return DEFAULTGRAPH;
            case 'Literal':
                // Escape quotes in value to ensure proper parsing
                const escapedValue = String(term.value).replace(/\\/g, '\\\\').replace(/"/g, '\\"');
                if (term.language) {
                    return new Literal(`"${escapedValue}"@${term.language}`);
                } else if (term.datatype) {
                    return new Literal(`"${escapedValue}"^^${term.datatype.value || term.datatype}`);
                } else {
                    return new Literal(`"${escapedValue}"`);
                }
            case 'Quad':
                return DataFactory.fromQuad(term);
            default:
                throw new Error(`Unexpected termType: ${term.termType}`);
        }
    },
    fromQuad: (inQuad) => {
        if (inQuad instanceof Quad) return inQuad;
        if (inQuad.termType !== 'Quad') {
            // Handle plain object quads by treating them as quads
            if (inQuad.subject && inQuad.predicate && inQuad.object) {
                return new Quad(
                    DataFactory.fromTerm(inQuad.subject),
                    DataFactory.fromTerm(inQuad.predicate),
                    DataFactory.fromTerm(inQuad.object),
                    DataFactory.fromTerm(inQuad.graph || DataFactory.defaultGraph())
                );
            }
            throw new Error(`Unexpected termType: ${inQuad.termType}`);
        }
        return new Quad(
            DataFactory.fromTerm(inQuad.subject),
            DataFactory.fromTerm(inQuad.predicate),
            DataFactory.fromTerm(inQuad.object),
            DataFactory.fromTerm(inQuad.graph)
        );
    }
};

/**
 * Locate the origin entry for a quad using the lean origin system
 *
 * @param {Object} quad - The quad to locate (subject, predicate, object)
 * @param {Object} origin - Origin object containing quadIndex
 * @returns {Object|null} Origin entry or null if not found
 */
export function locate(quad, origin) {
    if (!quad || !origin || !origin.quadIndex) {
        return null;
    }

    // Generate the quad key to lookup in quadIndex
    const quadKey = quadToKeyForOrigin(quad);
    if (!quadKey) {
        return null;
    }

    // Return the origin entry directly - no need to create new object
    return origin.quadIndex.get(quadKey) || null;
}

export function hash(str) {
    let h = 5381;
    for (let i = 0; i < str.length; i++) h = ((h << 5) + h) + str.charCodeAt(i);
    return Math.abs(h).toString(16).slice(0, 12);
}

export function getColorHash(iri = '') {
    iri = iri || '';
    let h = 0x811c9dc5;
    for (let i = 0; i < iri.length; i++) h = Math.imul(h ^ iri.charCodeAt(i), 0x01000193);
    h >>>= 0;
    const hue = ((65 + (h % 270)) % 360).toFixed(1);
    const l = 56 + ((h >>> 8) % 9);
    const c = 48 + ((h >>> 16) % 17);
    // `dim` lowers lightness, for rings and outlines of the same hue
    const at = (dl = 0) => `lch(${(l - dl).toFixed(1)}% ${c.toFixed(1)} ${hue})`;
    return { h, lch: at(), at };
}

const iriCache = new Map();
const ctxSigCache = new WeakMap();

function ctxSignature(ctx) {
    let sig = ctxSigCache.get(ctx);
    if (sig === undefined) {
        sig = `${ctx['@vocab'] || ''}|${Object.keys(ctx).filter(k => k !== '@vocab').sort().map(k => `${k}:${ctx[k]}`).join(',')}`;
        ctxSigCache.set(ctx, sig);
    }
    return sig;
}

/** ctx flag: IRI identifiers are NFC-normalized at term construction unless set to false. */
export const IRI_NFC = Symbol('mdld:iri-nfc')

export function expandIRI(term, ctx) {
    if (term == null) return null;

    const nfc = ctx?.[IRI_NFC] !== false;
    const cacheKey = `${term}|${ctxSignature(ctx)}|${nfc}`;
    if (iriCache.has(cacheKey)) {
        return iriCache.get(cacheKey);
    }

    const raw = typeof term === 'string' ? term : (typeof term === 'object' && typeof term.value === 'string') ? term.value : String(term);
    const t = raw.trim();
    let result;

    if (t.match(URL_REGEX)) {
        result = t;
    } else if (t.includes(':')) {
        const [prefix, ref] = t.split(':', 2);
        if (prefix && !ctx[prefix] && prefix !== '@vocab') {
            console.warn(`Undefined prefix "${prefix}" in IRI "${t}" - treating as literal`);
        }
        result = ctx[prefix] ? ctx[prefix] + ref : t;
    } else {
        result = (ctx['@vocab'] || '') + t;
    }

    if (nfc) result = result.normalize('NFC');
    iriCache.set(cacheKey, result);
    return result;
}

export function shortenIRI(iri, ctx) {
    if (!iri || !URL_REGEX.test(iri)) return iri;
    if (ctx['@vocab'] && iri.startsWith(ctx['@vocab'])) return iri.substring(ctx['@vocab'].length);

    // Find the best matching prefix - more precise matching
    for (const [prefix, namespace] of Object.entries(ctx)) {
        if (prefix !== '@vocab' && iri.startsWith(namespace)) {
            // Check if this is the best match (longest namespace)
            const isBestMatch = Object.entries(ctx)
                .filter(([p, ns]) => p !== '@vocab' && iri.startsWith(ns))
                .every(([p, ns]) => namespace.length >= ns.length || (p === prefix && ns.length === namespace.length));

            if (isBestMatch) {
                return prefix + ':' + iri.substring(namespace.length);
            }
        }
    }
    return iri;
}

// Token pattern definitions for semantic block parsing
const TOKEN_PATTERNS = {
    '=#': { kind: 'fragment', extract: t => t.substring(2).replace('}', '') },
    '+#': { kind: 'softFragment', extract: t => t.substring(2).replace('}', '') },
    '+': { kind: 'object', extract: t => t.substring(1) },
    '^^': { kind: 'datatype', extract: t => t.substring(2) },
    '@': { kind: 'language', extract: t => t.substring(1) },
    '.': { kind: 'type', extract: t => t.substring(1) },
    '!': { kind: 'property', form: '!', extract: t => t.substring(1) },
    '?': { kind: 'property', form: '?', extract: t => t.substring(1) }
};

export function parseSemanticBlock(raw) {
    try {
        const src = String(raw || '').trim();
        const cleaned = src.replace(/^\{|\}$/g, '').trim();
        if (!cleaned) return { subject: null, object: null, types: [], predicates: [], datatype: null, language: null, entries: [] };

        const result = { subject: null, object: null, types: [], predicates: [], datatype: null, language: null, entries: [] };
        const re = /\S+/g;
        let m;

        while ((m = re.exec(cleaned)) !== null) {
            let token = m[0];
            const relStart = 1 + m.index;
            const relEnd = relStart + token.length;
            const entryIndex = result.entries.length;

            // Handle remove polarity - strip leading - and set remove flag
            let remove = false;
            if (token.startsWith('-') && token.length > 1) {
                remove = true;
                token = token.slice(1);
            }

            // Handle special tokens
            if (token === '=') {
                if (remove) {
                    console.warn('-= is not valid, subject declarations have no polarity');
                }
                result.subject = 'RESET';
                result.entries.push({ kind: 'subjectReset', relRange: { start: relStart, end: relEnd }, raw: token });
                continue;
            }

            if (token.startsWith('=') && !token.startsWith('=#')) {
                if (remove) {
                    console.warn('-= is not valid, subject declarations have no polarity');
                }
                const iri = token.substring(1);
                result.subject = iri;
                result.entries.push({ kind: 'subject', iri, relRange: { start: relStart, end: relEnd }, raw: token });
                continue;
            }

            // Handle pattern-based tokens
            let processed = false;
            for (const [pattern, config] of Object.entries(TOKEN_PATTERNS)) {
                if (token.startsWith(pattern)) {
                    const entry = { kind: config.kind, relRange: { start: relStart, end: relEnd }, raw: m[0] };
                    const extracted = config.extract(token);

                    if (config.kind === 'fragment') {
                        result.subject = `=#${extracted}`;
                        entry.fragment = extracted;
                    } else if (config.kind === 'softFragment') {
                        result.object = `#${extracted}`;
                        entry.fragment = extracted;
                    } else if (config.kind === 'object') {
                        if (remove) {
                            console.warn('-+ is not valid, object declarations have no polarity');
                            remove = false;
                        }
                        result.object = extracted;
                        entry.iri = extracted;
                    } else if (config.kind === 'datatype') {
                        if (remove) {
                            console.warn('-^^ is not valid, datatype modifiers have no polarity');
                            remove = false;
                        }
                        if (!result.language) result.datatype = extracted;
                        entry.datatype = extracted;
                    } else if (config.kind === 'language') {
                        if (remove) {
                            console.warn('-@ is not valid, language modifiers have no polarity');
                            remove = false;
                        }
                        result.language = extracted;
                        result.datatype = null;
                        entry.language = extracted;
                    } else if (config.kind === 'type') {
                        result.types.push({ iri: extracted, entryIndex, remove });
                        entry.iri = extracted;
                        entry.remove = remove;
                    } else if (config.kind === 'property') {
                        result.predicates.push({ iri: extracted, form: config.form, entryIndex, remove });
                        entry.iri = extracted;
                        entry.form = config.form;
                        entry.remove = remove;
                    }

                    result.entries.push(entry);
                    processed = true;
                    break;
                }
            }

            // Default case (no pattern match)
            if (!processed) {
                result.predicates.push({ iri: token, form: '', entryIndex, remove });
                result.entries.push({ kind: 'property', iri: token, form: '', relRange: { start: relStart, end: relEnd }, raw: m[0], remove });
            }
        }

        return result;
    } catch (error) {
        console.error(`Error parsing semantic block ${raw}:`, error);
        return { subject: null, object: null, types: [], predicates: [], datatype: null, language: null, entries: [] };
    }
}

export function quadIndexKey(subject, predicate, object) {
    const objKey = object.termType === 'Literal'
        ? JSON.stringify({ t: 'Literal', v: object.value, lang: object.language || '', dt: object.datatype?.value || '' })
        : JSON.stringify({ t: object.termType, v: object.value });
    return JSON.stringify([subject.value, predicate.value, objKey]);
}

export function quadToKeyForOrigin(q) {
    return q ? quadIndexKey(q.subject, q.predicate, q.object) : null;
}

export function createLiteral(value, datatype, language, context, dataFactory) {
    if (datatype) return dataFactory.literal(value, dataFactory.namedNode(expandIRI(datatype, context)));
    if (language) return dataFactory.literal(value, language);
    return dataFactory.literal(value);
}
