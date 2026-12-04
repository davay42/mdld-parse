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

// HTML escaping function
export function escapeHtml(s) {
    return String(s)
        .replaceAll('&', '&amp;')
        .replaceAll('<', '&lt;')
        .replaceAll('>', '&gt;')
        .replaceAll('"', '&quot;')
        .replaceAll("'", '&#39;');
}

// Token color scheme
export const TOKEN_COLORS = {
    text: '#6b7280',          // Grayscale - main text
    marker: '#f97316',        // Orange - .?!^^@
    retraction: '#dc2626',    // Red - whole predicate with -
    value: '#eab308',         // Yellow - values in []
    annotation: '#4b5563'     // Darker gray - annotation braces
};

const MARKDOWN_FORMATS = [
    { delimiter: '**', tag: 'strong' },
    { delimiter: '__', tag: 'strong' },
    { delimiter: '*', tag: 'em' },
    { delimiter: '_', tag: 'em' },
    { delimiter: '`', tag: 'code' }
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

function renderMarkerSpan(code, i, char) {
    if (!isLineStartOrAfterSpace(code, i) || code[i + 1] !== ' ') return null;
    const hasAnnotation = hasFollowingAnnotation(code, i + 2);
    const markerColor = hasAnnotation ? `color: ${TOKEN_COLORS.marker}; opacity: 0.85` : '';
    return `<span style="${markerColor}">${escapeHtml(char)}</span>`;
}

// Process markdown formatting at specific position for non-bracket text
function processMarkdownFormattingAtPosition(code, startPos) {
    for (const { delimiter, tag } of MARKDOWN_FORMATS) {
        if (!code.startsWith(delimiter, startPos)) continue;

        const contentStart = startPos + delimiter.length;
        const endPos = code.indexOf(delimiter, contentStart);
        if (endPos === -1) continue;

        const content = code.slice(contentStart, endPos);
        const hasAnnotation = hasFollowingAnnotation(code, endPos + delimiter.length);
        const color = hasAnnotation ? ` style="color: ${TOKEN_COLORS.marker}"` : '';
        const inner = tag === 'code'
            ? `<code style="background-color:#7773">${escapeHtml(content)}</code>`
            : `<${tag}>${escapeHtml(content)}</${tag}>`;

        return {
            html: `<span${color}>${delimiter}</span>${inner}<span${color}>${delimiter}</span>`,
            nextIndex: endPos + delimiter.length
        };
    }

    return null;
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
    // Use hue from hash, but keep saturation and lightness low for subtle tints
    const hue = hash % 360;
    const saturation = 15 + (hash % 10); // 15-25% saturation (very subtle)
    const lightness = 45 + (hash % 10);  // 45-55% lightness (medium gray range)

    const color = `hsl(${hue}, ${saturation}%, ${lightness}%)`;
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

// Render a CURIE or plain term with IRI-based transitive coloring
function renderTerm(part, isRetracted, prefixes) {
    const baseColor = isRetracted ? TOKEN_COLORS.retraction : TOKEN_COLORS.text;

    // Try to split as CURIE: prefix:local
    const colonIndex = part.indexOf(':');
    if (colonIndex > 0) {
        const prefix = part.slice(0, colonIndex);
        const local = part.slice(colonIndex + 1);
        if (prefixes.has(prefix)) {
            const prefixIRI = prefixes.get(prefix);
            const prefixColor = getIRIColor(prefixIRI);
            const fullIRI = prefixIRI + local;
            const localColor = getIRIColor(fullIRI);
            return `<span data-iri="${fullIRI}"><span style="color: ${prefixColor}">${escapeHtml(prefix)}</span>` +
                `<span style="color: ${TOKEN_COLORS.marker}">:</span>` +
                `<span  style="color: ${localColor}">${escapeHtml(local)}</span></span> `;
        }
    }

    // Plain term or unknown CURIE - try as full IRI
    if (part.startsWith('http:') || part.startsWith('https:') || part.startsWith('tag:') || part.startsWith('urn:')) {
        const iriColor = getIRIColor(part);
        return `<span style="color: ${iriColor}">${escapeHtml(part)}</span> `;
    }

    // Fallback to base color
    return `<span style="color: ${baseColor}">${escapeHtml(part)}</span> `;
}

// Parse an annotation token { ... }
function parseAnnotation(content, prefixes) {
    const parts = content.trim().split(/\s+/);
    let result = '';
    let nextTermIsRetracted = false;

    for (let i = 0; i < parts.length; i++) {
        const part = parts[i];
        if (!part) continue;

        // Check for subject markers (= or +)
        if (part.startsWith('=') || part.startsWith('+')) {
            const marker = part[0]; // = or +
            const rest = part.slice(1); // the rest of the subject
            result += `<span style="color: ${TOKEN_COLORS.marker}">${escapeHtml(marker)}</span>${renderTerm(rest, false, prefixes)}`;
            continue;
        }

        // Check for retraction marker (-)
        if (part === '-') {
            nextTermIsRetracted = true;
            result += `<span style="color: ${TOKEN_COLORS.retraction}">${escapeHtml(part)}</span> `;
            continue;
        }

        // Handle case where - and predicate are combined (e.g., -predicate)
        if (part.startsWith('-') && part.length > 1) {
            result += `<span style="color: ${TOKEN_COLORS.retraction}">${escapeHtml(part)}</span> `;
            continue;
        }

        // Apply retraction color to the immediate next term only
        const isRetracted = nextTermIsRetracted;
        nextTermIsRetracted = false; // Reset after one term

        // Check for semantic markers (^^, ?, !, @, .)
        const markerInfo = ANNOTATION_MARKERS.find(m => part.startsWith(m.marker));
        if (markerInfo) {
            const color = isRetracted ? TOKEN_COLORS.retraction : TOKEN_COLORS.marker;
            result += `<span style="color: ${color}">${escapeHtml(markerInfo.marker)}</span>${renderTerm(part.slice(markerInfo.length), isRetracted, prefixes)}`;
            continue;
        }

        // Regular CURIE or IRI
        result += renderTerm(part, isRetracted, prefixes);
    }

    return result.trim();
}

export default highlight;

// Main MDLD syntax highlighting function
export function highlight(code) {
    const prefixes = extractPrefixes(code);
    let result = '';
    let i = 0;

    while (i < code.length) {
        const char = code[i];

        // Handle annotation blocks { ... }
        if (char === '{') {
            const endIdx = code.indexOf('}', i);
            if (endIdx === -1) {
                // No closing brace, treat as regular text
                result += escapeHtml(char);
                i++;
                continue;
            }

            const content = code.slice(i + 1, endIdx);
            const parsed = parseAnnotation(content, prefixes);

            result += `<span class="mdld-annotation"><span style="color: ${TOKEN_COLORS.annotation}; opacity: 0.75">{</span>`;
            result += parsed;
            result += `<span style="color: ${TOKEN_COLORS.annotation}; opacity: 0.75">}</span></span>`;

            i = endIdx + 1;
            continue;
        }

        // Handle prefix declarations [prefix] <...> (before value carriers)
        if (char === '[') {
            const endBracket = code.indexOf(']', i);
            if (endBracket === -1) {
                result += escapeHtml(char);
                i++;
                continue;
            }

            const prefixName = code.slice(i + 1, endBracket);
            // Look ahead for the IRI part
            let j = endBracket + 1;
            while (j < code.length && /\s/.test(code[j])) j++;

            if (j < code.length && code[j] === '<') {
                const iriEnd = code.indexOf('>', j);
                if (iriEnd !== -1) {
                    const iriContent = code.slice(j + 1, iriEnd);
                    const prefixColor = prefixes.has(prefixName) ? getIRIColor(prefixes.get(prefixName)) : TOKEN_COLORS.text;

                    result += `<span style="color: ${TOKEN_COLORS.annotation}; opacity: 0.75">[</span>` +
                        `<span style="color: ${prefixColor}">${escapeHtml(prefixName)}</span>` +
                        `<span style="color: ${TOKEN_COLORS.annotation}; opacity: 0.75">]</span> ` +
                        `<span style="color: ${TOKEN_COLORS.text}; opacity: 0.6">&lt;${escapeHtml(iriContent)}&gt;</span>`;

                    i = iriEnd + 1;
                    continue;
                }
            }

            // Fallback: treat as value carrier
            const content = code.slice(i + 1, endBracket);
            const hasAnnotation = hasFollowingAnnotation(code, endBracket + 1);
            // Only make brackets orange if this is a legal value carrier (has following annotation)
            const bracketColor = hasAnnotation ? TOKEN_COLORS.marker : TOKEN_COLORS.value;
            // Content always stays default text color with full opacity, no markdown formatting coloring
            const escapedContent = escapeHtml(content);
            result += `<span style="color: ${bracketColor}; opacity: 0.85">[</span>` +
                `<span style="background-color: ${bracketColor}15">${escapedContent}</span>` +
                `<span style="color: ${bracketColor}; opacity: 0.85">]</span>`;

            i = endBracket + 1;
            continue;
        }

        // Handle markdown formatting outside brackets
        if (char === '*' || char === '_' || char === '`') {
            const processed = processMarkdownFormattingAtPosition(code, i);
            if (processed) {
                result += processed.html;
                i = processed.nextIndex;
                continue;
            }
        }

        // Handle markdown headers
        if (char === '#') {
            let hashCount = 0;
            let j = i;
            while (j < code.length && code[j] === '#') {
                hashCount++;
                j++;
            }

            if (hashCount <= 6 && (j >= code.length || code[j] === ' ' || code[j] === '\t')) {
                // Find end of line
                const lineEnd = code.indexOf('\n', j);
                const endIdx = lineEnd === -1 ? code.length : lineEnd;
                const headerText = code.slice(j, endIdx).trim();

                // Process heading text for annotations
                let processedHeaderText = '';
                let lastIndex = 0;

                // Find and process annotations in heading text
                let annotationStart = headerText.indexOf('{');
                while (annotationStart !== -1) {
                    const annotationEnd = headerText.indexOf('}', annotationStart);
                    if (annotationEnd === -1) break;

                    // Add text before annotation (escaped)
                    const beforeText = headerText.slice(lastIndex, annotationStart);
                    processedHeaderText += escapeHtml(beforeText);

                    // Process annotation content
                    const annotationContent = headerText.slice(annotationStart + 1, annotationEnd);
                    const parsedAnnotation = parseAnnotation(annotationContent, prefixes);

                    // Add annotation HTML
                    processedHeaderText += `<span class="mdld-annotation"><span style="color: ${TOKEN_COLORS.annotation}; opacity: 0.75">{</span>` +
                        parsedAnnotation +
                        `<span style="color: ${TOKEN_COLORS.annotation}; opacity: 0.75">}</span></span>`;

                    lastIndex = annotationEnd + 1;
                    annotationStart = headerText.indexOf('{', lastIndex);
                }

                // Add remaining text after last annotation (escaped)
                processedHeaderText += escapeHtml(headerText.slice(lastIndex));

                // Check if heading is legal (has annotation)
                const hasAnnotation = headerText.includes('{') && headerText.includes('}');
                const headingTag = `h${hashCount}`;
                const headingStyle = `margin: 0; font-weight: 600;`;
                const hashes = '#'.repeat(hashCount);

                // Only color # markers orange if heading is legal (has annotation)
                const hashColor = hasAnnotation ? `color: ${TOKEN_COLORS.marker}; opacity: 0.8` : '';
                result += `<${headingTag} style="${headingStyle}"><span style="${hashColor}">${hashes}</span> ${processedHeaderText}</${headingTag}>`;

                i = endIdx;
                continue;
            }
        }

        // Handle list markers (-, *) and blockquotes (>)
        if (char === '-' || char === '*' || char === '>') {
            const markerHtml = renderMarkerSpan(code, i, char);
            if (markerHtml) {
                result += markerHtml;
                i++;
                continue;
            }
        }

        // Regular text
        result += escapeHtml(char);
        i++;
    }

    return result;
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

// Token-based highlighting for the editor: returns character offsets instead of HTML.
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
                const background = `${bracketColor}15`;
                tokens.push({ start: i, end: i + 1, color: bracketColor });
                if (endBracket > i + 1) tokens.push({ start: i + 1, end: endBracket, background });
                tokens.push({ start: endBracket, end: endBracket + 1, color: bracketColor });
                i = endBracket + 1;
                continue;
            }
        }

        if (char === '*' || char === '_' || char === '`') {
            const format = MARKDOWN_FORMATS.find(f => code.startsWith(f.delimiter, i));
            if (format) {
                const contentStart = i + format.delimiter.length;
                const endPos = code.indexOf(format.delimiter, contentStart);
                if (endPos !== -1) {
                    const hasAnnotation = hasFollowingAnnotation(code, endPos + format.delimiter.length);
                    if (hasAnnotation) {
                        tokens.push({ start: i, end: i + format.delimiter.length, color: TOKEN_COLORS.marker });
                        tokens.push({ start: endPos, end: endPos + format.delimiter.length, color: TOKEN_COLORS.marker });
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
                if (headingText.includes('{') && headingText.includes('}')) {
                    tokens.push({ start: i, end: j, color: TOKEN_COLORS.marker });
                    tokenizeAnnotationBlocks(code, j, endIdx, prefixes, tokens);
                }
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
const EDITOR_CSS = `mdld-editor{display:block;position:relative;height:320px;min-height:120px;box-sizing:border-box;padding:12px;font:12px/1.5 ui-monospace,SFMono-Regular,Menlo,Monaco,Consolas,monospace;tab-size:2;color:var(--mdld-text,#1f2937);caret-color:var(--mdld-caret,#1f2937);white-space:pre-wrap;overflow-wrap:anywhere;overflow-y:auto;outline:none;cursor:text;user-select:text;-webkit-user-select:text}
mdld-editor[data-empty]::before{content:attr(placeholder);color:var(--mdld-placeholder,#666);pointer-events:none;user-select:none}
mdld-editor[readonly]{cursor:default}`;
let editorStyleElement = null;
let editorInstanceId = 0;
const installedHighlightRules = new Set();

function installEditorStyle() {
    if (editorStyleElement || typeof document === 'undefined') return;
    editorStyleElement = document.createElement('style');
    editorStyleElement.setAttribute('data-mdld-editor', '');
    editorStyleElement.textContent = EDITOR_CSS;
    document.head.appendChild(editorStyleElement);
}

function ensureHighlightRule(name, color, background) {
    if (!editorStyleElement?.sheet || installedHighlightRules.has(name)) return;
    const declarations = [];
    if (color) declarations.push(`color:${color}`);
    if (background) declarations.push(`background-color:${background}`);
    if (!declarations.length) return;
    try {
        editorStyleElement.sheet.insertRule(`::highlight(${name}){${declarations.join(';')}}`, editorStyleElement.sheet.cssRules.length);
        installedHighlightRules.add(name);
    } catch {
        // CSS Custom Highlight is optional; the editor still works without colors.
    }
}

class MdldEditorImpl extends EditorBase {
    static observedAttributes = ['value', 'placeholder', 'readonly', 'height'];
    constructor() {
        super();
        installEditorStyle();
        this._instanceId = ++editorInstanceId;
        this._highlights = new Map();
        this._highlightNames = new Map();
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
        if (typeof CSS !== 'undefined' && CSS.highlights) {
            for (const name of this._highlightNames.values()) CSS.highlights.delete(name);
        }
        for (const highlight of this._highlights.values()) highlight.clear();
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
    _textSpans() {
        const spans = [];
        let offset = 0;
        const visit = (node) => {
            if (node.nodeType === Node.TEXT_NODE) {
                const length = (node.nodeValue || '').length;
                if (length) {
                    spans.push({ node, start: offset, end: offset + length });
                    offset += length;
                }
                return;
            }
            for (const child of node.childNodes) visit(child);
        };
        visit(this);
        return spans;
    }
    _locate(spans, pos) {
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
    _makeRange(from, to) {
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
    _applyHighlights() {
        if (typeof CSS === 'undefined' || typeof Highlight === 'undefined' || !CSS.highlights) return;
        const tokens = highlightTokens(this.textContent || '');
        const spans = this._textSpans();
        const active = new Set();
        for (const highlight of this._highlights.values()) highlight.clear();

        if (spans.length) {
            for (const token of tokens) {
                if (token.end <= token.start) continue;
                const from = this._locate(spans, token.start);
                const to = this._locate(spans, token.end);
                if (!from || !to) continue;
                const key = JSON.stringify([token.color || '', token.background || '']);
                active.add(key);
                let highlight = this._highlights.get(key);
                if (!highlight) {
                    highlight = new Highlight();
                    this._highlights.set(key, highlight);
                    const name = `mdld-hl-${this._instanceId}-${this._highlightNames.size}`;
                    this._highlightNames.set(key, name);
                    ensureHighlightRule(name, token.color, token.background);
                }
                highlight.add(this._makeRange(from, to));
            }
        }

        for (const [key, highlight] of this._highlights) {
            const name = this._highlightNames.get(key);
            if (active.has(key)) CSS.highlights.set(name, highlight);
            else CSS.highlights.delete(name);
        }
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
