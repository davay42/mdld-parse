// Node, record and message cards. Every IRI goes through the shared names.
import { getColorHash } from '../src/utils.js';
import { render } from '../src/render.js';
import { T } from './names.js';

// Comments are MD-LD too — render() gives rich text; a lone paragraph unwraps
// so the comment flows inline under the label
const MDLD_P = '<p class="mdld-paragraph">';
const renderRich = (text) => {
    const html = render(text);
    return html.startsWith(MDLD_P) && html.endsWith('</p>') ? html.slice(MDLD_P.length, -4) : html;
};

const XSD = 'http://www.w3.org/2001/XMLSchema#';
const LANG_STRING = 'http://www.w3.org/1999/02/22-rdf-syntax-ns#langString';

export const escapeHtml = (s) => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const isWeb = (s) => /^https?:\/\//i.test(s);
const external = (url) => isWeb(url)
    ? `<a class="external" href="${escapeHtml(url)}" target="_blank" rel="noopener noreferrer" title="Open ${escapeHtml(url)}">↗</a>` : '';

export function nodeLink(iri, text, cls = '') {
    return `<a href="#${encodeURIComponent(iri)}" class="node-link ${cls}" data-node="${escapeHtml(iri)}" title="${escapeHtml(iri)}">${escapeHtml(text)}</a>`;
}

/** Label as a link, with the CURIE in faint small script behind it. */
export function ref(iri, names, { curie = true, cls = '' } = {}) {
    const label = names.label(iri);
    const hint = curie && label && label !== names.curie(iri) ? `<small class="curie">${escapeHtml(names.curie(iri))}</small>` : '';
    return `<span class="ref">${nodeLink(iri, names.name(iri), cls)}${hint}</span>`;
}

// ── Datatype markers ──
const icon = (path) => `<svg viewBox="0 0 16 16" width="11" height="11" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">${path}</svg>`;
const CALENDAR = icon('<rect x="2" y="3" width="12" height="11" rx="1.5"/><path d="M2 7h12M5 1.5v3M11 1.5v3"/>');
const CLOCK = icon('<circle cx="8" cy="8" r="6"/><path d="M8 4.5V8l2.5 1.5"/>');
const MARKS = [
    [/^(integer|int|long|short|byte|decimal|double|float|(non|un)\w+(Integer|Long|Int|Short|Byte)|positiveInteger|negativeInteger)$/, '#'],
    [/^boolean$/, icon('<rect x="1.5" y="4.5" width="13" height="7" rx="3.5"/><circle cx="11" cy="8" r="1.5"/>')],
    [/^(date|dateTime|dateTimeStamp|gYear|gYearMonth|gMonthDay)$/, CALENDAR],
    [/^(time|duration|dayTimeDuration|yearMonthDuration)$/, CLOCK],
    [/^anyURI$/, '↗'],
];

function mark(literal, names) {
    if (literal.language) return `<span class="mark lang" title="language ${escapeHtml(literal.language)}">${escapeHtml(literal.language)}</span>`;
    const type = literal.datatype?.value;
    if (!type || type === XSD + 'string' || type === LANG_STRING) return '';
    const local = type.startsWith(XSD) ? type.slice(XSD.length) : null;
    const known = local && MARKS.find(([re]) => re.test(local));
    const body = known ? known[1] : escapeHtml(names.name(type));
    return `<a class="mark node-link" href="#${encodeURIComponent(type)}" data-node="${escapeHtml(type)}" title="${escapeHtml(names.curie(type))}" aria-label="${escapeHtml(names.curie(type))}">${body}</a>`;
}

function value(term, names) {
    if (term.termType !== 'Literal') return ref(term.value, names);
    const text = term.value;
    const body = isWeb(text)
        ? `<a class="literal" href="${escapeHtml(text)}" target="_blank" rel="noopener noreferrer">${escapeHtml(text)}</a>`
        : `<span class="literal">${escapeHtml(text)}</span>`;
    return mark(term, names) + body;
}

// ── Node card ──
const isMember = (p) => p === T.member || (p.startsWith(T.li) && /^\d+$/.test(p.slice(T.li.length)));
const termId = (t) => `${t.termType}|${t.value}|${t.language || ''}|${t.datatype?.value || ''}`;

/**
 * @returns {{ title: string, html: string, sources: object[] }} sources[i] is
 * the quad behind the element carrying data-q="i".
 */
export function nodeCard(iri, quads, names) {
    const sources = [];
    const src = (q) => `data-q="${sources.push(q) - 1}"`;
    // No filtering, no de-duplication: every quad that mentions the IRI is listed
    const out = [], into = [], asPredicate = [], asDatatype = [], asGraph = [];
    for (const q of quads) {
        if (q.subject.value === iri) out.push(q);
        if (q.object.termType !== 'Literal' && q.object.value === iri) into.push(q);
        if (q.predicate.value === iri) asPredicate.push(q);
        if (q.object.datatype?.value === iri) asDatatype.push(q);
        if (q.graph?.value === iri) asGraph.push(q);
    }

    const title = names.name(iri);
    const shown = names.titleLiteral(iri);
    const comments = out.filter(q => q.predicate.value === T.comment && q.object.termType === 'Literal');
    const types = out.filter(q => q.predicate.value === T.type);
    const naming = shown && out.find(q => q.object.termType === 'Literal' && termId(q.object) === termId(shown));

    const list = (items) => `<ul class="values">${items.join('')}</ul>`;
    const item = (q, body) => `<li class="value" ${src(q)}>${body}${q.graph?.value && q.graph.value !== iri
        ? `<small class="in-graph">in ${nodeLink(q.graph.value, names.name(q.graph.value))}</small>` : ''}</li>`;
    const section = (heading, count, body) => count
        ? `<section class="card-section"><h4>${escapeHtml(heading)} <span>${count}</span></h4>${body}</section>` : '';
    // rows grouped by predicate: name on the left, values on the right
    const grouped = (rows, pick) => {
        const by = new Map();
        for (const q of rows) by.has(q.predicate.value) ? by.get(q.predicate.value).push(q) : by.set(q.predicate.value, [q]);
        // literal-valued properties first, then mixed, then pure node references
        const litTier = (qs) => qs.every(q => q.object.termType === 'Literal') ? 0
            : qs.some(q => q.object.termType === 'Literal') ? 1 : 2;
        const entries = [...by].sort((a, b) => litTier(a[1]) - litTier(b[1]));
        return `<dl class="facts">${entries.map(([p, qs]) =>
            `<dt>${ref(p, names, { cls: 'predicate' })}</dt><dd>${list(qs.map(q => item(q, value(pick(q), names))))}</dd>`).join('')}</dl>`;
    };
    const flat = (heading, rows, pick) => section(heading, rows.length, list(rows.map(q => item(q, value(pick(q), names)))));
    const object = (q) => q.object, subject = (q) => q.subject;

    const take = (rows, test) => {
        const hit = rows.filter(q => test(q.predicate.value));
        return [hit, rows.filter(q => !hit.includes(q))];
    };
    const [superClasses, o1] = take(out, p => p === T.subClassOf);
    const [superProps, o2] = take(o1, p => p === T.subPropertyOf);
    const [members, o3] = take(o2, isMember);
    const [seeAlso, facts] = take(o3, p => p === T.seeAlso);
    const [instances, i1] = take(into, p => p === T.type);
    const [subClasses, i2] = take(i1, p => p === T.subClassOf);
    const [subProps, i3] = take(i2, p => p === T.subPropertyOf);
    const [memberOf, referrers] = take(i3, isMember);

    const triples = (heading, rows, withPredicate) => section(heading, rows.length, list(rows.map(q => item(q,
        `${ref(q.subject.value, names)}<span class="arrow">→</span>${withPredicate
            ? `${ref(q.predicate.value, names, { cls: 'predicate' })}<span class="arrow">→</span>` : ''}${value(q.object, names)}`))));

    const sections = [
        section('Properties', facts.length, grouped(facts, object)),
        flat('Subclass of', superClasses, object),
        flat('Subclasses', subClasses, subject),
        flat('Subproperty of', superProps, object),
        flat('Subproperties', subProps, subject),
        flat('Members', members, object),
        flat('Member of', memberOf, subject),
        flat('Instances', instances, subject),
        section('See also', seeAlso.length, list(seeAlso.map(q => item(q, value(q.object, names)
            + (q.object.termType !== 'Literal' ? external(q.object.value) : ''))))),
        section('Referenced by', referrers.length, grouped(referrers, subject)),
        triples('Used as property', asPredicate),
        triples('Used as datatype', asDatatype, true),
        triples('Graph contains', asGraph, true),
    ].join('');

    const chips = types.map(q => `<span class="entity-chip type" ${src(q)}>${ref(q.object.value, names, { curie: false })}</span>`).join('');
    const about = comments.map(q => `<div class="card-comment sheet-preview" ${src(q)}>${mark(q.object, names)}${renderRich(q.object.value)}</div>`).join('');

    const html = `
        <div class="node-debug-card">
            <header class="node-debug-card-header">
                ${chips ? `<div class="node-debug-meta-row">${chips}</div>` : ''}
                <div class="node-debug-iri" ${naming ? src(naming) : ''}>${escapeHtml(title)}${external(iri)}</div>
                ${about}
            </header>
            ${sections}
        </div>`;
    return { title, html, sources };
}

// ── Record cards ──
function recordValue(v, names, isNode) {
    if (v === null || v === undefined || v === '') return '<i>—</i>';
    if (v instanceof Date) {
        if (isNaN(v)) return '<i>invalid date</i>';
        const dayOnly = !(v % 86400000);
        const text = v.toLocaleString(undefined, dayOnly
            ? { dateStyle: 'medium', timeZone: 'UTC' } : { dateStyle: 'medium', timeStyle: 'short' });
        return `<time datetime="${v.toISOString()}">${escapeHtml(text)}</time>`;
    }
    if (Array.isArray(v)) return v.length ? `<ul>${v.map(x => `<li>${recordValue(x, names, isNode)}</li>`).join('')}</ul>` : '<i>empty</i>';
    if (typeof v === 'object') return recordRows(v, names, isNode);
    return isNode(v) ? ref(v, names) : escapeHtml(v);
}

function recordRows(record, names, isNode, keyNames = new Map()) {
    const rows = Object.entries(record);
    return rows.length ? `<table><tbody>${rows.map(([k, v]) =>
        `<tr><th scope="row">${escapeHtml(keyNames.get(k) ?? k)}</th><td>${recordValue(v, names, isNode)}</td></tr>`).join('')}</tbody></table>` : '<i>empty</i>';
}

/** @param records {Object} focus IRI → POJO, with full IRIs as values */
export function recordCards(records, names, isNode, keyNames) {
    return Object.entries(records || {}).map(([iri, record]) => {
        const color = escapeHtml(getColorHash(iri).lch);
        return `
            <div class="record-card" style="border-left:4px solid ${color}">
                <div class="record-title" style="border-bottom:2px solid ${color}">${ref(iri, names, { cls: 'record-title-link' })}</div>
                ${recordRows(record, names, isNode, keyNames)}
            </div>`;
    }).join('');
}
