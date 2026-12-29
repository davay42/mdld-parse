// One shape, one table: rows are focus nodes, columns are the shape's
// properties, cells are the graph's own quads. CSS folds it into cards when narrow.
import { getColorHash } from '../src/utils.js';
import { escapeHtml, ref, mark, value } from './cards.js';
import { T } from './names.js';

const SH = 'http://www.w3.org/ns/shacl#';
const RDF = 'http://www.w3.org/1999/02/22-rdf-syntax-ns#';
const RDFS = 'http://www.w3.org/2000/01/rdf-schema#';
const RANK = { violation: 3, warning: 2, info: 1 };
const sorting = new Map(); // shape → { column, dir }, kept across edits

const EMOJI = { violation: '🔴', warning: '🟡', info: '🔵' }; // for the clipboard
const FLAG = '<svg viewBox="0 0 16 16" width="13" height="13" aria-hidden="true"><path d="M3 15V1.5" stroke="currentColor" stroke-width="1.6" fill="none"/><path d="M3.8 2h9.7l-2.7 3.5L13.5 9H3.8z" fill="currentColor"/></svg>';

const localName = (iri) => iri.split(/[#/:]/).pop();
const severity = (v) => v.severity?.value.split('#').pop().toLowerCase() || 'violation';

function index(quads) {
    const bySubject = new Map(), byObject = new Map();
    const push = (map, k, q) => map.has(k) ? map.get(k).push(q) : map.set(k, [q]);
    for (const q of quads) {
        push(bySubject, q.subject.value, q);
        if (q.object.termType !== 'Literal') push(byObject, q.object.value, q);
    }
    const out = (s, p) => (bySubject.get(s) || []).filter(q => q.predicate.value === p);
    const into = (o, p) => (byObject.get(o) || []).filter(q => q.predicate.value === p);
    return { out, into, one: (s, p) => out(s, p)[0]?.object, subjects: bySubject };
}

/** Columns in sh:order, then as written. */
function columnsOf(shape, g, names) {
    const columns = new Map();
    for (const link of g.out(shape, SH + 'property')) {
        const prop = link.object;
        const path = g.one(prop.value, SH + 'path');
        if (!path || g.one(prop.value, SH + 'deactivated')?.value === 'true') continue;
        const inverse = g.one(path.value, SH + 'inversePath')?.value;
        const simple = path.termType === 'NamedNode';
        const predicate = inverse || (simple ? path.value : null);
        const name = g.one(prop.value, SH + 'name')?.value;
        const id = predicate ? `${inverse ? '^' : ''}${predicate}` : path.value;
        const column = columns.get(id) || {
            id, path: path.value, predicate, inverse: !!inverse,
            key: name || (simple ? localName(path.value) : null),
            title: name || (predicate ? `${inverse ? '← ' : ''}${names.label(predicate) || localName(predicate)}` : 'path'),
            hint: predicate ? `${inverse ? '^' : ''}${names.curie(predicate)}` : '',
            order: Infinity, nested: false,
            // hold-to-jump target: the property shape's own quad — its type
            // quad lands on the `## Name {=#rule .sh:PropertyShape}` header
            defQuad: g.out(prop.value, RDF + 'type')[0] || g.out(prop.value, SH + 'path')[0] || link,
        };
        const order = g.one(prop.value, SH + 'order');
        if (order) column.order = Math.min(column.order, Number(order.value));
        column.nested ||= !!(g.one(prop.value, SH + 'node') || g.one(prop.value, SH + 'qualifiedValueShape'));
        const description = g.one(prop.value, SH + 'description')?.value;
        if (description) column.hint = `${description}\n${column.hint}`;
        columns.set(id, column);
    }
    return [...columns.values()].sort((a, b) => a.order - b.order);
}

/** Everything the shape targets, including nodes where no value passed. */
function focusNodes(shape, g, quads, records) {
    const found = new Set(Object.keys(records));
    for (const q of g.out(shape, SH + 'targetClass')) g.into(q.object.value, RDF + 'type').forEach(t => found.add(t.subject.value));
    for (const q of g.out(shape, SH + 'targetNode')) found.add(q.object.value);
    for (const q of g.out(shape, SH + 'target')) found.add(q.object.value);
    // SHACL §2.1.3 implicit class target: NodeShape + rdfs:Class ⇒ its instances
    const types = g.out(shape, RDF + 'type').map(q => q.object.value);
    if (types.includes(SH + 'NodeShape') && types.includes(RDFS + 'Class'))
        g.into(shape, RDF + 'type').forEach(t => found.add(t.subject.value));
    for (const q of quads) {
        if (g.out(shape, SH + 'targetSubjectsOf').some(t => t.object.value === q.predicate.value)) found.add(q.subject.value);
        if (g.out(shape, SH + 'targetObjectsOf').some(t => t.object.value === q.predicate.value)) found.add(q.object.value);
    }
    // document order
    const position = new Map([...g.subjects.keys()].map((s, i) => [s, i]));
    return [...found].sort((a, b) => (position.get(a) ?? Infinity) - (position.get(b) ?? Infinity));
}

/** Projected values that have no single quad behind them (nested shapes, lists). */
function projected(v, names) {
    if (v === undefined || v === null) return '';
    if (v instanceof Date) return escapeHtml(isNaN(v) ? 'invalid date' : v.toISOString().slice(0, 10));
    if (Array.isArray(v)) return v.map(x => `<div>${projected(x, names)}</div>`).join('');
    if (typeof v === 'object') return Object.entries(v).map(([k, x]) => `<div><small>${escapeHtml(k)}</small> ${projected(x, names)}</div>`).join('');
    return /^[a-z][\w+.-]*:\S+$/i.test(v) ? ref(v, names) : escapeHtml(v);
}

export function recordRows(shape, quads, records) {
    const g = index(quads);
    return focusNodes(shape, g, quads, records);
}

/** One illTyped entry → a violation-shaped object the flag machinery reads.
 *  Custom 'ill-typed' severity + TypeMismatch component — never mixes with
 *  real SHACL flags. */
export function illViolation(e, names) {
    return {
        focusNode: { value: e.subject, termType: e.subject?.startsWith('_:') ? 'BlankNode' : 'NamedNode' },
        path: e.predicate ? { value: e.predicate, termType: 'NamedNode' } : null,
        value: { value: e.value, termType: 'Literal' },
        severity: { value: 'ill-typed' },
        component: { value: 'TypeMismatch' },
        message: `type mismatch for ${names?.curie ? names.curie(e.datatype) : e.datatype}: ${e.reason}`,
    };
}

/** All illTyped entries as flag-list violations (Flags tab). */
export function illAsViolations(illTyped, names) {
    return (illTyped || []).map(e => illViolation(e, names));
}

/**
 * @returns {{ html: string, sources: object[] }} sources[i] is the quad behind
 * the element carrying data-q="i".
 */
export function recordTable(shape, quads, records, violations, names, illTyped = []) {
    const g = index(quads);
    const columns = columnsOf(shape, g, names);
    // sh:and / sh:or / sh:xone add keys the direct properties don't list
    if (['and', 'or', 'xone'].some(c => g.one(shape, SH + c))) {
        const known = new Set(columns.map(c => c.key));
        for (const key of new Set(Object.values(records).flatMap(Object.keys))) {
            if (!known.has(key)) columns.push({ id: key, key, title: key, hint: '', nested: true });
        }
    }

    const problems = new Map();
    for (const v of violations) {
        const focus = v.focusNode?.value;
        problems.has(focus) ? problems.get(focus).push(v) : problems.set(focus, [v]);
    }
    const flag = (list) => {
        if (!list.length) return { cls: '', found: [] };
        const found = [...list].sort((a, b) => (RANK[severity(b)] || 0) - (RANK[severity(a)] || 0));
        const worst = severity(found[0]);
        return { cls: `flag flag-${worst}`, worst, found };
    };

    // ill-typed literals flag their cell like any violation, matched by quad coords
    const illMap = new Map((illTyped || []).map(e => [`${e.subject}|${e.predicate}|${e.value}`, e]));
    const illFlags = (hits) => hits
        .map(h => illMap.get(`${h.q.subject.value}|${h.q.predicate.value}|${h.q.object.value}`))
        .filter(Boolean).map(e => illViolation(e, names));

    const rows = focusNodes(shape, g, quads, records).map(iri => {
        const found = problems.get(iri) || [];
        const used = new Set();
        const cells = columns.map(column => {
            const own = found.filter(v => v.path && (v.path.value === column.predicate || v.path.value === column.path));
            own.forEach(v => used.add(v));
            const hits = !column.predicate ? [] : (column.inverse ? g.into(iri, column.predicate) : g.out(iri, column.predicate))
                .map(q => ({ q, term: column.inverse ? q.subject : q.object }));
            const opaque = !column.predicate || column.nested
                || hits.some(h => h.term.termType !== 'Literal' && g.one(h.term.value, RDF + 'first'));
            return { hits, opaque, pojo: records[iri]?.[column.key], ...flag([...own, ...illFlags(hits)]) };
        });
        const source = g.out(iri, T.label)[0] || g.out(iri, T.type)[0];
        return { iri, source, cells, ...flag(found.filter(v => !used.has(v))) };
    });

    // When every value wears the same glyph (integer and decimal are both #),
    // it moves to the header, whose tooltip still names each datatype
    columns.forEach((column, i) => {
        const terms = rows.flatMap(r => r.cells[i].opaque ? [] : r.cells[i].hits.map(h => h.term));
        const literal = terms.length > 0 && terms.every(t => t.termType === 'Literal');
        const types = literal ? [...new Set(terms.map(t => t.datatype?.value))] : [];
        const glyphs = new Set(literal ? terms.map(t => mark(t, names).replace(/<[^>]*?(a|span)\b[^>]*>/g, '')) : []);
        const glyph = glyphs.size === 1 && !terms.some(t => t.language) ? [...glyphs][0] : '';
        column.mark = glyph ? `<span class="mark" title="${escapeHtml(types.map(t => names.curie(t)).join(', '))}">${glyph}</span>` : '';
        column.numeric = literal && terms.every(t => t.value.trim() !== '' && !isNaN(t.value));
    });

    const sort = sorting.get(shape);
    const at = columns.findIndex(c => c.id === sort?.column);
    const text = (row) => {
        if (sort.column === '') return names.name(row.iri);
        const cell = row.cells[at];
        return cell.opaque ? String(cell.pojo ?? '') : cell.hits.map(h => h.term.termType === 'Literal' ? h.term.value : names.name(h.term.value)).join(' ');
    };
    if (sort && (sort.column === '' || at >= 0)) {
        rows.sort((a, b) => {
            const x = text(a), y = text(b);
            if (!x || !y) return !x - !y; // empty cells stay at the bottom
            return sort.dir * x.localeCompare(y, undefined, { numeric: true });
        });
    }

    const sources = [], notes = [];
    const src = (q) => q ? `data-q="${sources.push(q) - 1}"` : '';
    // A flag button opens its note: where, what, and the line to fix
    const flagButton = (cell, where, q) => {
        if (!cell.found.length) return '';
        const messages = [...new Map(cell.found.map(v => [`${severity(v)}|${v.message}`, v])).values()];
        const id = notes.push({
            where,
            source: q ? sources.push(q) - 1 : null,
            messages: messages.map(v => ({
                severity: severity(v),
                text: v.message || localName(v.component?.value || 'constraint'),
                component: localName(v.component?.value || '').replace('ConstraintComponent', ''),
            })),
        }) - 1;
        return `<button type="button" class="flag-btn" data-note="${id}" aria-label="${escapeHtml(`${cell.worst}: ${where}`)}">${FLAG}${messages.length > 1 ? messages.length : ''}</button>`;
    };
    const header = (column, title, hint, extra = '', cls = '', defQ) => {
        const state = sort?.column === column ? (sort.dir > 0 ? 'ascending' : 'descending') : 'none';
        return `<th scope="col" class="${cls}" aria-sort="${state}" ${src(defQ)}><button type="button" data-sort="${escapeHtml(column)}" title="${escapeHtml(hint)}">${escapeHtml(title)}</button></th>`;
    };
    const cellHtml = (cell, column, row) => {
        const label = `data-label="${escapeHtml(column.title)}"`;
        let body = cell.opaque
            ? projected(cell.pojo, names)
            : cell.hits.map(({ q, term }) => `<div class="cell-value" ${src(q)} title="Click to edit">${value(term, names, { marked: !column.mark })}</div>`).join('');
        // an empty cell leads to the record, where the value would be written
        if (!body) body = `<span class="empty-value" ${src(row.source)}>${cell.cls ? 'missing' : '—'}</span>`;
        const flagged = flagButton(cell, `${names.name(row.iri)} › ${column.title}`, cell.hits[0]?.q || row.source);
        return `<td ${label} class="${column.numeric ? 'num ' : ''}${cell.cls}">${flagged}<div>${body}</div></td>`;
    };

    // Class-shapes (NodeShape + rdfs:Class) target themselves — SHACL §2.1.3
    const isClassShape = g.out(shape, RDF + 'type').some(q => q.object.value === RDFS + 'Class');
    const targeted = g.one(shape, SH + 'targetClass')?.value || (isClassShape ? shape : null);
    const heading = targeted ? names.name(targeted) : 'Record';
    // the record column's hold target is the node shape's own header quad
    const shapeDef = g.out(shape, RDF + 'type')[0] || (g.subjects.get(shape) || [])[0];

    // Inline styles only, so any rich editor or spreadsheet keeps the table
    const box = 'border:1px solid #c9ced6;padding:4px 8px;text-align:left;vertical-align:top';
    const TINT = { violation: '#fde8e8', warning: '#fef3d6', info: '#e3effd' };
    const link = (iri) => /^https?:/i.test(iri) ? `<a href="${escapeHtml(iri)}">${escapeHtml(names.name(iri))}</a>` : escapeHtml(names.name(iri));
    const plain = (v) => v === undefined || v === null ? ''
        : v instanceof Date ? (isNaN(v) ? 'invalid date' : v.toISOString().slice(0, 10))
            : Array.isArray(v) ? v.map(plain).join('<br>')
                : typeof v === 'object' ? Object.entries(v).map(([k, x]) => `${escapeHtml(k)}: ${plain(x)}`).join('<br>')
                    : /^[a-z][\w+.-]*:\S+$/i.test(v) ? link(v) : escapeHtml(v);
    const copied = (tag, body, cell) => `<${tag} style="${box}${cell?.worst ? `;background:${TINT[cell.worst] || '#eee'}` : ''}">${cell?.worst ? `${EMOJI[cell.worst] || '⚪'} ` : ''}${body}</${tag}>`;
    const clipboard = !rows.length ? '' : `<table style="border-collapse:collapse"><thead><tr>${[heading, ...columns.map(c => c.title)]
        .map(t => `<th style="${box};background:#f2f4f7">${escapeHtml(t)}</th>`).join('')}</tr></thead><tbody>${rows.map(row =>
            `<tr>${copied('td', `<b>${link(row.iri)}</b>`, row)}${row.cells.map(cell => {
                const body = cell.opaque ? plain(cell.pojo) : cell.hits.map(({ term }) =>
                    term.termType === 'Literal' ? escapeHtml(term.value) : link(term.value)).join('<br>');
                return copied('td', body || (cell.worst ? 'missing' : ''), cell);
            }).join('')}</tr>`).join('')}</tbody></table>`;

    const html = !rows.length ? '' : `
        <table class="records">
            <thead><tr>
                ${header('', heading, 'Sort by name', '', '', shapeDef)}
                ${columns.map(c => header(c.id, c.title, c.hint, c.mark, c.numeric ? 'num' : '', c.defQuad)).join('')}
            </tr></thead>
            <tbody>
                ${rows.map(row => `<tr>
                    <th scope="row" class="${row.cls}" style="--node:${escapeHtml(getColorHash(row.iri).lch)}">${flagButton(row, names.name(row.iri), row.source)}<div ${src(row.source)}>${ref(row.iri, names)}</div></th>
                    ${columns.map((c, i) => cellHtml(row.cells[i], c, row)).join('')}
                </tr>`).join('')}
            </tbody>
        </table>`;
    return { html, sources, notes, clipboard };
}

/** Header click: ascending → descending → document order. */
export function toggleSort(shape, column) {
    const now = sorting.get(shape);
    if (now?.column !== column) sorting.set(shape, { column, dir: 1 });
    else if (now.dir > 0) now.dir = -1;
    else sorting.delete(shape);
}
