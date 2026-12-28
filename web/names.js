// One naming rule for every view: the document's own label, else a plain word
// for core RDF/RDFS terms, else the CURIE. Zero deps.
import { shortenIRI } from '../src/utils.js';
import { DEFAULT_CONTEXT } from '../src/constants.js';

const RDF = DEFAULT_CONTEXT.rdf;
const RDFS = DEFAULT_CONTEXT.rdfs;

export const T = {
    type: RDF + 'type', label: RDFS + 'label', comment: RDFS + 'comment', seeAlso: RDFS + 'seeAlso',
    member: RDFS + 'member', subClassOf: RDFS + 'subClassOf', subPropertyOf: RDFS + 'subPropertyOf',
    li: RDF + '_',
};

// Same order as the graph component's label predicates
const LABEL_PREDICATES = [
    T.label, 'http://www.w3.org/2004/02/skos/core#prefLabel',
    'http://schema.org/name', 'https://schema.org/name', 'http://xmlns.com/foaf/0.1/name',
    'http://purl.org/dc/terms/title', 'http://purl.org/dc/elements/1.1/title',
];

const CORE = new Map(Object.entries({
    [RDFS]: {
        label: 'label', comment: 'comment', seeAlso: 'see also', isDefinedBy: 'defined by', member: 'member',
        subClassOf: 'subclass of', subPropertyOf: 'subproperty of', domain: 'domain', range: 'range',
        Class: 'Class', Resource: 'Resource', Literal: 'Literal', Datatype: 'Datatype', Container: 'Container',
    },
    [RDF]: {
        type: 'type', value: 'value', Property: 'Property', Statement: 'Statement', subject: 'subject',
        predicate: 'predicate', object: 'object', List: 'List', first: 'first', rest: 'rest',
        Bag: 'Bag', Seq: 'Sequence', Alt: 'Alternatives',
    },
}).flatMap(([ns, terms]) => Object.entries(terms).map(([local, word]) => [ns + local, word])));

const rank = (l) => (l.language === 'en' ? 1 : l.language ? 2 : 0);

export function createNames(quads = [], context = {}) {
    const best = new Map(); // iri → { score, literal }
    for (const q of quads) {
        const p = LABEL_PREDICATES.indexOf(q.predicate.value);
        if (p < 0 || q.object.termType !== 'Literal') continue;
        // predicate first, then untagged < English < other, then shortest
        const score = [p, rank(q.object), q.object.value.length];
        const held = best.get(q.subject.value);
        const better = !held || score.findIndex((v, i) => v !== held.score[i]);
        if (!held || (better >= 0 && score[better] < held.score[better])) {
            best.set(q.subject.value, { score, literal: q.object });
        }
    }

    const map = new Map(CORE);
    for (const [iri, { literal }] of best) map.set(iri, literal.value);

    const curie = (iri) => {
        try { return shortenIRI(iri, context) || iri; } catch { return iri; }
    };
    return {
        /** Map iri → display word, for the graph component. */
        map,
        curie,
        label: (iri) => map.get(iri) ?? null,
        /** True when the word comes from this document, not the built-in table. */
        own: (iri) => best.has(iri),
        titleLiteral: (iri) => best.get(iri)?.literal ?? null,
        name: (iri) => map.get(iri) ?? curie(iri),
    };
}
