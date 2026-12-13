/**
 * MD-LD Syntax Highlighter
 * 
 * A performant, token-based syntax highlighter for MD-LD (Markdown Linked Data).
 * Uses simple string operations rather than complex grammars for reliability
 * and maintainability.
 * 
 * Features:
 * - Token-based parsing with string operations
 * - Markdown formatting support with semantic distinction
 * - Lookahead detection for legal value carriers
 * - Orange semantic markers vs default markdown spans
 * - Annotation, value carrier, and heading highlighting
 */

import { DEFAULT_CONTEXT } from './constants.js';
import { detectPrefix } from './tokenizers.js';

// Token color scheme — CSS var driven so pages can retune per theme.
// Fallbacks are the light palette; .dark / [data-mdld-theme="dark"] override
// the vars (see EDITOR_CSS). `text` stays currentColor so prose matches --mdld-text.
export const TOKEN_COLORS = {
    text: 'currentColor',                                   // Prose/terms — inherits element color
    marker: 'var(--mdld-hl-marker, #f97316)',               // Orange - .?!^^@
    retraction: 'var(--mdld-hl-retraction, #dc2626)',       // Red - whole predicate with -
    value: 'var(--mdld-hl-value, #eab308)',                 // Yellow - values in []
    annotation: 'var(--mdld-hl-annotation, #4b5563)'        // Darker gray - annotation braces
};

// Translucent tint of a token color (replaces `${hex}15` alpha suffixes,
// which don't work with var()/currentColor).
const tint = (color, pct) => `color-mix(in srgb, ${color} ${pct}%, transparent)`;

const MARKDOWN_DELIMITERS = [
    { delimiter: '**', style: 'bold' },
    { delimiter: '__', style: 'bold' },
    { delimiter: '*', style: 'italic' },
    { delimiter: '_', style: 'italic' },
    { delimiter: '`', style: 'code' }
];

const ANNOTATION_MARKERS = [
    { marker: '^^', length: 2 },
    { marker: '?', length: 1 },
    { marker: '!', length: 1 },
    { marker: '@', length: 1 },
    { marker: '.', length: 1 }
];

// Check if markdown formatting has following annotation
function hasFollowingAnnotation(code, endPos) {
    let i = endPos;
    // Skip all non-newline characters to find annotation on same line
    while (i < code.length && code[i] !== '\n' && code[i] !== '\r') {
        if (code[i] === '{') {
            return true;
        }
        i++;
    }
    return false;
}

function isLineStartOrAfterSpace(code, i) {
    const prevChar = i > 0 ? code[i - 1] : '\n';
    return prevChar === '\n' || prevChar === '\r' || prevChar === ' ' || prevChar === '\t';
}

// IRI to color mapping with deterministic hashing and subtle tints
export const colorCache = new Map();

export function hashIRI(iri) {
    let hash = 0;
    for (let i = 0; i < iri.length; i++) {
        const char = iri.charCodeAt(i);
        hash = ((hash << 5) - hash) + char;
        hash = hash & hash; // Convert to 32-bit integer
    }
    return Math.abs(hash);
}

export function getIRIColor(iri) {
    if (colorCache.has(iri)) {
        return colorCache.get(iri);
    }

    const hash = hashIRI(iri);
    // Bucket into a small palette so each unique color maps to one ::highlight()
    // rule — unbounded hues would grow the stylesheet without limit.
    const hue = (hash % 24) * 15;
    const saturation = 15 + (hash % 3) * 5;  // 15-25% saturation (very subtle)
    const lightness = 45 + (hash % 3) * 5;   // 45-55% lightness (medium gray range)

    // --mdld-hl-lift raises lightness on dark themes so tints stay readable.
    const color = `hsl(${hue}, ${saturation}%, calc(${lightness}% + var(--mdld-hl-lift, 0%)))`;
    colorCache.set(iri, color);
    return color;
}

// Extract declared prefixes with IRI resolution for CURIE coloring
function extractPrefixes(code) {
    const prefixes = new Map(); // prefix -> IRI

    for (const line of code.split('\n')) {
        const decl = detectPrefix(line);
        if (!decl) continue;

        let iri = decl.iri;
        // Resolve folded prefixes (check if IRI contains CURIE)
        if (iri.includes(':')) {
            const colonIndex = iri.indexOf(':');
            if (colonIndex > 0) {
                const refPrefix = iri.slice(0, colonIndex);
                const refSuffix = iri.slice(colonIndex + 1);
                if (prefixes.has(refPrefix)) {
                    iri = prefixes.get(refPrefix) + refSuffix;
                }
            }
        }
        prefixes.set(decl.prefix, iri);
    }

    // Merge built-in prefixes (skip the special @vocab key)
    for (const [key, iri] of Object.entries(DEFAULT_CONTEXT)) {
        if (key !== '@vocab') prefixes.set(key, iri);
    }
    return prefixes;
}

function nextIndexes(code, char) {
    const indexes = new Int32Array(code.length);
    let next = -1;
    for (let i = code.length - 1; i >= 0; i--) {
        if (code[i] === char) next = i;
        indexes[i] = next;
    }
    return indexes;
}

function tokenizeTerm(part, start, isRetracted, prefixes, tokens) {
    if (!part) return;

    const colonIndex = part.indexOf(':');
    if (colonIndex > 0) {
        const prefix = part.slice(0, colonIndex);
        const local = part.slice(colonIndex + 1);
        if (prefixes.has(prefix)) {
            const prefixIRI = prefixes.get(prefix);
            const fullIRI = prefixIRI + local;
            tokens.push({ start, end: start + prefix.length, color: getIRIColor(prefixIRI) });
            tokens.push({ start: start + prefix.length, end: start + prefix.length + 1, color: TOKEN_COLORS.marker });
            if (local) tokens.push({ start: start + prefix.length + 1, end: start + part.length, color: getIRIColor(fullIRI) });
            return;
        }
    }

    if (part.startsWith('http:') || part.startsWith('https:') || part.startsWith('tag:') || part.startsWith('urn:')) {
        tokens.push({ start, end: start + part.length, color: getIRIColor(part) });
        return;
    }

    tokens.push({
        start,
        end: start + part.length,
        color: isRetracted ? TOKEN_COLORS.retraction : TOKEN_COLORS.text
    });
}

function tokenizeAnnotationRange(code, start, end, prefixes, tokens) {
    const content = code.slice(start, end);
    const tokenPattern = /\S+/g;
    let nextTermIsRetracted = false;
    let match;

    while ((match = tokenPattern.exec(content)) !== null) {
        const part = match[0];
        const offset = start + match.index;

        if (part.startsWith('=') || part.startsWith('+')) {
            tokens.push({ start: offset, end: offset + 1, color: TOKEN_COLORS.marker });
            tokenizeTerm(part.slice(1), offset + 1, false, prefixes, tokens);
            continue;
        }

        if (part === '-') {
            nextTermIsRetracted = true;
            tokens.push({ start: offset, end: offset + 1, color: TOKEN_COLORS.retraction });
            continue;
        }

        if (part.startsWith('-') && part.length > 1) {
            tokens.push({ start: offset, end: offset + part.length, color: TOKEN_COLORS.retraction });
            continue;
        }

        const isRetracted = nextTermIsRetracted;
        nextTermIsRetracted = false;

        const markerInfo = ANNOTATION_MARKERS.find(m => part.startsWith(m.marker));
        if (markerInfo) {
            tokens.push({
                start: offset,
                end: offset + markerInfo.length,
                color: isRetracted ? TOKEN_COLORS.retraction : TOKEN_COLORS.marker
            });
            tokenizeTerm(part.slice(markerInfo.length), offset + markerInfo.length, isRetracted, prefixes, tokens);
            continue;
        }

        tokenizeTerm(part, offset, isRetracted, prefixes, tokens);
    }
}

function tokenizeAnnotationBlocks(code, start, end, prefixes, tokens) {
    let i = start;
    while (i < end) {
        if (code[i] === '{') {
            const close = code.indexOf('}', i + 1);
            if (close !== -1 && close < end) {
                tokens.push({ start: i, end: i + 1, color: TOKEN_COLORS.annotation });
                tokenizeAnnotationRange(code, i + 1, close, prefixes, tokens);
                tokens.push({ start: close, end: close + 1, color: TOKEN_COLORS.annotation });
                i = close + 1;
                continue;
            }
        }
        i++;
    }
}

// Token-based highlighting: returns {start, end, color?, background?, bold?, italic?}
// character offsets instead of HTML. bold/italic are painted via ::highlight()
// text-shadow/underline since font-weight isn't an allowed highlight property.
export function highlightTokens(code) {
    const tokens = [];
    if (!code) return tokens;

    const prefixes = extractPrefixes(code);
    const nextBracket = nextIndexes(code, ']');
    const nextBrace = nextIndexes(code, '}');
    const nextAngle = nextIndexes(code, '>');
    let i = 0;

    while (i < code.length) {
        const char = code[i];

        if (char === '{') {
            const endIdx = i + 1 < code.length ? nextBrace[i + 1] : -1;
            if (endIdx !== -1) {
                tokens.push({ start: i, end: i + 1, color: TOKEN_COLORS.annotation });
                tokenizeAnnotationRange(code, i + 1, endIdx, prefixes, tokens);
                tokens.push({ start: endIdx, end: endIdx + 1, color: TOKEN_COLORS.annotation });
                i = endIdx + 1;
                continue;
            }
        }

        if (char === '[') {
            const endBracket = i + 1 < code.length ? nextBracket[i + 1] : -1;
            if (endBracket !== -1) {
                const prefixName = code.slice(i + 1, endBracket);
                let j = endBracket + 1;
                while (j < code.length && /\s/.test(code[j])) j++;

                if (j < code.length && code[j] === '<') {
                    const iriEnd = j + 1 < code.length ? nextAngle[j + 1] : -1;
                    if (iriEnd !== -1) {
                        const iriContent = code.slice(j + 1, iriEnd);
                        const prefixColor = prefixes.has(prefixName) ? getIRIColor(prefixes.get(prefixName)) : TOKEN_COLORS.text;
                        tokens.push({ start: i, end: i + 1, color: TOKEN_COLORS.annotation });
                        if (prefixName) tokens.push({ start: i + 1, end: endBracket, color: prefixColor });
                        tokens.push({ start: endBracket, end: endBracket + 1, color: TOKEN_COLORS.annotation });
                        if (iriContent) tokens.push({ start: j + 1, end: iriEnd, color: TOKEN_COLORS.text });
                        i = iriEnd + 1;
                        continue;
                    }
                }

                const hasAnnotation = hasFollowingAnnotation(code, endBracket + 1);
                const bracketColor = hasAnnotation ? TOKEN_COLORS.marker : TOKEN_COLORS.value;
                const background = tint(bracketColor, 8);
                tokens.push({ start: i, end: i + 1, color: bracketColor });
                if (endBracket > i + 1) tokens.push({ start: i + 1, end: endBracket, background });
                tokens.push({ start: endBracket, end: endBracket + 1, color: bracketColor });
                i = endBracket + 1;
                continue;
            }
        }

        if (char === '*' || char === '_' || char === '`') {
            const format = MARKDOWN_DELIMITERS.find(f => code.startsWith(f.delimiter, i));
            if (format) {
                const contentStart = i + format.delimiter.length;
                const endPos = code.indexOf(format.delimiter, contentStart);
                if (endPos !== -1) {
                    const hasAnnotation = hasFollowingAnnotation(code, endPos + format.delimiter.length);
                    const emphasis = format.style === 'bold' ? { bold: true }
                        : format.style === 'italic' ? { italic: true }
                            : { background: tint('currentColor', 18) };
                    if (hasAnnotation) {
                        tokens.push({ start: i, end: i + format.delimiter.length, color: TOKEN_COLORS.marker, ...emphasis });
                        tokens.push({ start: endPos, end: endPos + format.delimiter.length, color: TOKEN_COLORS.marker, ...emphasis });
                    }
                    if (endPos > contentStart) {
                        tokens.push({ start: contentStart, end: endPos, ...emphasis });
                    }
                    i = endPos + format.delimiter.length;
                    continue;
                }
            }
        }

        if (char === '#') {
            let hashCount = 0;
            let j = i;
            while (j < code.length && code[j] === '#') {
                hashCount++;
                j++;
            }

            if (hashCount <= 6 && (j >= code.length || code[j] === ' ' || code[j] === '\t')) {
                const lineEnd = code.indexOf('\n', j);
                const endIdx = lineEnd === -1 ? code.length : lineEnd;
                const headingText = code.slice(j, endIdx);
                const hasAnnotation = headingText.includes('{') && headingText.includes('}');
                tokens.push({ start: i, end: endIdx, bold: true, background: tint(TOKEN_COLORS.marker, 8) });
                if (hasAnnotation) {
                    tokens.push({ start: i, end: j, color: TOKEN_COLORS.marker, bold: true });
                }
                tokenizeAnnotationBlocks(code, j, endIdx, prefixes, tokens);
                i = endIdx;
                continue;
            }
        }

        if ((char === '-' || char === '*' || char === '>') && isLineStartOrAfterSpace(code, i) && code[i + 1] === ' ') {
            if (hasFollowingAnnotation(code, i + 2)) {
                tokens.push({ start: i, end: i + 1, color: TOKEN_COLORS.marker });
            }
            i++;
            continue;
        }

        i++;
    }

    return tokens;
}

/* ───────────────────────── <mdld-editor> — editor component ─────────────────────────
 * A single plaintext-only contenteditable element. Highlighting uses CSS Custom
 * Highlight ranges, so the DOM stays plain text and the caret never moves.
 * Attributes: value, placeholder, readonly, height. Props: value (get/set).
 * Events: input (native). Methods: focus(). Tab inserts two spaces.
 * DOM-guarded like <quad-graph>: registers in browser, exports undefined elsewhere.
 * Theme via --mdld-text/--mdld-caret/--mdld-placeholder CSS vars. */
const EditorBase = typeof HTMLElement !== 'undefined' ? HTMLElement : class { };
const EDITOR_CSS = `mdld-editor{display:block;position:relative;height:320px;min-height:120px;box-sizing:border-box;padding:12px;font:12px/1.5 ui-monospace,SFMono-Regular,Menlo,Monaco,Consolas,monospace;tab-size:2;color:var(--mdld-text,inherit);caret-color:var(--mdld-caret,currentColor);white-space:pre-wrap;overflow-wrap:anywhere;overflow-y:auto;outline:none;cursor:text;user-select:text;-webkit-user-select:text}
mdld-editor[data-empty]::before{content:attr(placeholder);color:var(--mdld-placeholder,#666);pointer-events:none;user-select:none}
mdld-editor:focus[data-empty]::before{content:none}
mdld-editor[readonly]{cursor:default}
/* Highlight theme vars — light values are the TOKEN_COLORS fallbacks; these
   selectors retune them. Inherited into ::highlight() ranges, so they work for
   mdld-editor and highlightElement() targets alike. Set data-mdld-theme on the
   editor or any ancestor for per-surface themes (e.g. a permanently dark page). */
.dark,[data-mdld-theme="dark"]{--mdld-hl-marker:#fb923c;--mdld-hl-retraction:#f87171;--mdld-hl-value:#facc15;--mdld-hl-annotation:#9ca3af;--mdld-hl-lift:18%}
[data-mdld-theme="light"]{--mdld-hl-marker:#f97316;--mdld-hl-retraction:#dc2626;--mdld-hl-value:#eab308;--mdld-hl-annotation:#4b5563;--mdld-hl-lift:0%}`;
let editorStyleElement = null;
const installedHighlightRules = new Set();

function installEditorStyle() {
    if (editorStyleElement || typeof document === 'undefined') return;
    editorStyleElement = document.createElement('style');
    editorStyleElement.setAttribute('data-mdld-editor', '');
    editorStyleElement.textContent = EDITOR_CSS;
    document.head.appendChild(editorStyleElement);
}

function ensureHighlightRule(name, token) {
    if (!editorStyleElement?.sheet || installedHighlightRules.has(name)) return;
    const declarations = [];
    if (token.color) declarations.push(`color:${token.color}`);
    if (token.background) declarations.push(`background-color:${token.background}`);
    // ::highlight() can't set font-weight, so fake bold with offset shadows.
    if (token.bold) declarations.push('text-shadow:0.4px 0 0 currentColor,-0.4px 0 0 currentColor');
    if (token.italic) declarations.push('text-decoration:underline;text-underline-offset:2px');
    if (!declarations.length) return;
    try {
        editorStyleElement.sheet.insertRule(`::highlight(${name}){${declarations.join(';')}}`, editorStyleElement.sheet.cssRules.length);
        installedHighlightRules.add(name);
    } catch {
        // CSS Custom Highlight is optional; the editor still works without colors.
    }
}

function collectTextSpans(root) {
    const spans = [];
    let offset = 0;
    const visit = (node) => {
        if (node.nodeType === 3) { // Node.TEXT_NODE
            const length = (node.nodeValue || '').length;
            if (length) {
                spans.push({ node, start: offset, end: offset + length });
                offset += length;
            }
            return;
        }
        for (const child of node.childNodes) visit(child);
    };
    visit(root);
    return spans;
}

function locateSpan(spans, pos) {
    if (!spans.length) return null;
    if (pos <= 0) return { node: spans[0].node, offset: 0 };
    const last = spans[spans.length - 1];
    if (pos >= last.end) return { node: last.node, offset: last.node.nodeValue.length };
    let lo = 0;
    let hi = spans.length - 1;
    while (lo < hi) {
        const mid = (lo + hi) >> 1;
        if (spans[mid].end > pos) hi = mid;
        else lo = mid + 1;
    }
    const span = spans[lo];
    return { node: span.node, offset: pos - span.start };
}

function makeRange(from, to) {
    if (typeof StaticRange !== 'undefined') {
        return new StaticRange({
            startContainer: from.node,
            startOffset: from.offset,
            endContainer: to.node,
            endOffset: to.offset
        });
    }
    const range = document.createRange();
    range.setStart(from.node, from.offset);
    range.setEnd(to.node, to.offset);
    return range;
}

// Shared highlight registry: one set of ::highlight() names per token
// signature for the whole document, with ranges contributed by every painted
// root (editors + highlightElement targets). ::highlight rules are global by
// spec — they can't be scoped — but this keeps the stylesheet to a single
// rule set instead of one per editor.
const highlightRoots = new Map();   // root element -> code
const signatureTokens = new Map();  // key -> representative token (for rule install)
const signatureNames = new Map();   // key -> highlight registry name
const signatureHighlights = new Map(); // key -> Highlight
let highlightNameSeq = 0;
let rebuildScheduled = false;

function tokenKey(token) {
    return `${token.color ?? ''}|${token.background ?? ''}|${!!token.bold}|${!!token.italic}`;
}

function rebuildHighlights() {
    rebuildScheduled = false;
    if (typeof CSS === 'undefined' || typeof Highlight === 'undefined' || !CSS.highlights) return;
    if (typeof navigator !== 'undefined' && /AppleWebKit/.test(navigator.userAgent)) {
        const versionMatch = navigator.userAgent.match(/Version\/(\d+)\.(\d+)/);
        if (versionMatch) {
            const major = Number(versionMatch[1]);
            const minor = Number(versionMatch[2]);
            if (major > 27 || (major === 27 && minor >= 3)) {
                return false;
            }
        }
        CSS.highlights.clear();
        return
    };

    installEditorStyle();

    for (const highlight of signatureHighlights.values()) highlight.clear();
    const rangesByKey = new Map();

    for (const [root, code] of highlightRoots) {
        if (!root.isConnected) { highlightRoots.delete(root); continue; }
        const spans = collectTextSpans(root);
        if (!spans.length) continue;
        for (const token of highlightTokens(code || '')) {
            if (token.end <= token.start) continue;
            const from = locateSpan(spans, token.start);
            const to = locateSpan(spans, token.end);
            if (!from || !to) continue;
            const key = tokenKey(token);
            if (!signatureTokens.has(key)) signatureTokens.set(key, token);
            let bucket = rangesByKey.get(key);
            if (!bucket) rangesByKey.set(key, bucket = []);
            bucket.push(makeRange(from, to));
        }
    }

    for (const [key, name] of signatureNames) {
        if (!rangesByKey.has(key)) CSS.highlights.delete(name);
    }
    for (const [key, ranges] of rangesByKey) {
        let name = signatureNames.get(key);
        if (!name) {
            name = `mdld-hl-g${highlightNameSeq++}`;
            signatureNames.set(key, name);
            ensureHighlightRule(name, signatureTokens.get(key));
        }
        let highlight = signatureHighlights.get(key);
        if (!highlight) {
            highlight = new Highlight();
            signatureHighlights.set(key, highlight);
        }
        for (const range of ranges) highlight.add(range);
        CSS.highlights.set(name, highlight);
    }
}

function scheduleRebuild() {
    if (rebuildScheduled) return;
    rebuildScheduled = true;
    // Coalesce bursts (e.g. editor debounce + highlightElement calls).
    queueMicrotask(rebuildHighlights);
}

// Register/refresh a root's plain-text content for highlighting.
function paintRoot(root, code) {
    if (!root || typeof document === 'undefined') return;
    installEditorStyle();
    highlightRoots.set(root, code ?? '');
    scheduleRebuild();
}

function unpaintRoot(root) {
    if (highlightRoots.delete(root)) scheduleRebuild();
}

// Syntax-highlight a static element in place: replaces its content with plain
// text and decorates it via CSS Custom Highlight (no span markup).
export function highlightElement(element, code = '') {
    if (!element || typeof document === 'undefined') return;
    element.textContent = code ?? '';
    paintRoot(element, element.textContent);
}

export function clearHighlights(element) {
    unpaintRoot(element);
}

class MdldEditorImpl extends EditorBase {
    static observedAttributes = ['value', 'placeholder', 'readonly', 'height'];
    constructor() {
        super();
        installEditorStyle();
        this._highlightTimer = 0;
        this.setAttribute('contenteditable', 'plaintext-only');
        this.setAttribute('spellcheck', 'false');
        if (this.contentEditable !== 'plaintext-only') this.setAttribute('contenteditable', 'true');
        this._editableAttr = this.getAttribute('contenteditable');
        this.addEventListener('input', () => {
            this._syncEmpty(this.value);
            this._scheduleHighlights();
        });
        this.addEventListener('keydown', (event) => {
            if (event.key !== 'Tab') return;
            event.preventDefault();
            document.execCommand('insertText', false, '  ');
        });
        this.addEventListener('paste', (event) => this._handlePaste(event));
        this._applyReadonly();
        this._syncEmpty(this.value);
    }
    connectedCallback() {
        this._applyHighlights();
        this._syncEmpty(this.value);
    }
    disconnectedCallback() {
        clearTimeout(this._highlightTimer);
        this._highlightTimer = 0;
        unpaintRoot(this);
    }
    attributeChangedCallback(name, _, v) {
        if (name === 'value') this.value = v ?? '';
        else if (name === 'readonly') this._applyReadonly();
        else if (name === 'height') this.style.height = /^\d+$/.test(v) ? v + 'px' : v || '';
    }
    _applyReadonly() {
        if (this.hasAttribute('readonly')) this.setAttribute('contenteditable', 'false');
        else this.setAttribute('contenteditable', this._editableAttr || 'plaintext-only');
    }
    _handlePaste(event) {
        event.preventDefault();
        const clipboard = event.clipboardData || window.clipboardData;
        const text = (clipboard?.getData('text/plain') || '').replace(/\r\n?/g, '\n');
        if (text) document.execCommand('insertText', false, text);
    }
    _syncEmpty(code = this.value) { this.toggleAttribute('data-empty', code === ''); }
    _scheduleHighlights() {
        clearTimeout(this._highlightTimer);
        this._highlightTimer = setTimeout(() => {
            this._highlightTimer = 0;
            this._applyHighlights();
        }, 30);
    }
    _applyHighlights() {
        paintRoot(this, this.textContent || '');
    }
    get value() { return this.textContent ?? ''; }
    set value(v) {
        const code = v ?? '';
        this.textContent = code;
        this._applyHighlights();
        this._syncEmpty(code);
    }
    focus() { super.focus(); }
}

const IS_EDITOR_BROWSER = typeof customElements !== 'undefined' && typeof document !== 'undefined';
if (IS_EDITOR_BROWSER && !customElements.get('mdld-editor')) customElements.define('mdld-editor', MdldEditorImpl);
export const MdldEditor = IS_EDITOR_BROWSER ? MdldEditorImpl : undefined;
