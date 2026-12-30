// Sheets: panels that slide over the editor. Bottom by default; a base sheet can
// also dock to the right, and any sheet can detach into a floating window on
// desktop. CSS owns the motion (.sheet in styles.css); JS toggles classes and drags.
const sheets = new Set();
export const desktop = matchMedia('(min-width: 768px) and (pointer: fine)');

const el = (tag, cls, text) => {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text) node.textContent = text;
    return node;
};
const clamp = (v, min, max) => Math.min(Math.max(v, min), Math.max(min, max));

/**
 * edge  'bottom' | 'left'
 * base  part of the layout: other sheets open above it instead of closing it
 * peek  closed in bottom mode, its head stays on screen to be pulled up
 * onChange() after it opens, closes, resizes or moves
 */
export function createSheet({ id, title, edge = 'bottom', base = false, peek = false, dockable = false, onOpen, onClose, onChange }) {
    const root = el('section', 'sheet');
    root.id = `sheet-${id}`;
    root.tabIndex = -1;
    root.setAttribute('role', 'dialog');
    root.setAttribute('aria-label', title);
    if (edge === 'left') root.classList.add('left');
    if (base) root.classList.add('base');
    if (peek) root.classList.add('peek');

    const head = el('header', 'sheet-head');
    const heading = el('h3', 'sheet-title', title);
    const actions = el('div', 'sheet-actions');
    const button = (cls, text, label, run) => {
        const b = el('button', cls, text);
        b.type = 'button';
        if (label) b.title = b.ariaLabel = label;
        b.addEventListener('click', () => run(b));
        return b;
    };
    const side = dockable && button('sheet-btn sheet-float', '◧', 'Dock to the right',
        () => sheet.setMode(sheet.mode === 'side' ? 'bottom' : 'side'));
    const float = edge === 'bottom' && button('sheet-btn sheet-float', '⧉', 'Detach into a window',
        () => sheet.setMode(sheet.mode === 'float' ? 'bottom' : 'float'));
    const close = button('sheet-btn sheet-close', '✕', 'Close (Esc)', () => sheet.close());
    head.append(heading, actions, ...[side, float, close].filter(Boolean));
    const body = el('div', 'sheet-body');
    root.append(head, body);
    document.body.append(root);

    let opener = null, mode = 'bottom', rect = null;
    const changed = () => onChange?.(sheet);
    const sheet = {
        root, head, body, heading, base,
        get isOpen() { return root.classList.contains('open'); },
        get floating() { return mode === 'float'; },
        get mode() { return mode; },
        get tall() { return root.classList.contains('tall'); },
        set tall(on) { root.classList.toggle('tall', on); changed(); },
        /** Window geometry while floating: { left, top, width, height } */
        get rect() { return rect; },
        set rect(box) { rect = box; },
        /** `quiet`: restoring a layout, so leave the focus where it is. */
        open({ quiet = false } = {}) {
            const wasOpen = sheet.isOpen;
            if (!wasOpen) opener = document.activeElement;
            if (!base && mode === 'bottom') closeDocked(sheet);
            root.classList.add('open');
            raise();
            if (!wasOpen) {
                if (!quiet) root.focus({ preventScroll: true });
                onOpen?.();
                changed();
            }
        },
        close() {
            if (!sheet.isOpen) return;
            const hadFocus = root.contains(document.activeElement);
            root.classList.remove('open', 'tall');
            if (hadFocus) {
                document.activeElement.blur();
                opener?.focus?.({ preventScroll: true });
            }
            onClose?.();
            changed();
        },
        /** A text button in the header. */
        action(label, run) {
            const b = button('sheet-btn', label, '', run);
            actions.append(b);
            return b;
        },
        setMode(next) {
            if (next === mode) return;
            const box = root.getBoundingClientRect();
            root.classList.add('instant');
            mode = next;
            root.classList.toggle('floating', mode === 'float');
            root.classList.toggle('side', mode === 'side');
            root.classList.remove('tall');
            root.removeAttribute('style');
            if (mode === 'float') {
                const n = [...sheets].filter(s => s !== sheet && s.floating && s.isOpen).length;
                const width = rect?.width ?? Math.min(480, box.width);
                const height = rect?.height ?? Math.min(560, innerHeight - 32);
                Object.assign(root.style, { width: `${width}px`, height: `${height}px` });
                place(rect?.left ?? innerWidth - width - 24 - n * 32, rect?.top ?? innerHeight - height - 24 - n * 32);
            } else if (mode === 'bottom' && !base && sheet.isOpen) {
                closeDocked(sheet);
            }
            if (sheet.isOpen) raise();
            if (float) {
                float.textContent = mode === 'float' ? '⤓' : '⧉';
                float.title = float.ariaLabel = mode === 'float' ? 'Dock to bottom' : 'Detach into a window';
            }
            side?.classList?.toggle('active', mode === 'side');
            root.offsetWidth; // apply the new geometry before transitions return
            root.classList.remove('instant');
            changed();
        },
    };

    // Keep stacking in 901..909, under the crawl dialog and toasts; base sheets lowest
    function raise() {
        [...sheets].filter(x => x !== sheet)
            .sort((a, b) => a.root.style.zIndex - b.root.style.zIndex)
            .concat(sheet)
            .forEach((x, i) => { x.root.style.zIndex = 901 + i; });
    }
    function place(x, y) {
        root.style.left = `${clamp(x, 0, innerWidth - 120)}px`;
        root.style.top = `${clamp(y, 0, innerHeight - 48)}px`;
    }
    function remember() {
        if (mode !== 'float' || !sheet.isOpen) return;
        const { left, top, width, height } = root.getBoundingClientRect();
        rect = { left, top, width, height };
        changed();
    }
    root.addEventListener('pointerdown', () => sheet.isOpen && raise());
    root.addEventListener('pointerup', () => {               // the resize corner
        if (mode === 'float' && rect && (root.offsetWidth !== Math.round(rect.width) || root.offsetHeight !== Math.round(rect.height))) remember();
    });

    // Header drag. Floating: moves the window. Bottom: pull up for more, down
    // for less. Left: swipe away. Taps on the head's own buttons stay taps.
    let drag = null, dragged = false;
    head.addEventListener('pointerdown', (e) => {
        dragged = false;
        if (e.button !== 0 || e.target.closest('.sheet-btn') || mode === 'side') return;
        const box = root.getBoundingClientRect();
        const peeking = peek && !sheet.isOpen && mode === 'bottom';
        drag = { id: e.pointerId, x: e.clientX, y: e.clientY, left: box.left, top: box.top, dx: 0, dy: 0, from: peeking ? box.top - (innerHeight - box.height) : 0 };
        // a quick mouse leaves the head before the drag is recognised
        addEventListener('pointermove', move);
        addEventListener('pointerup', drop);
        addEventListener('pointercancel', drop);
    });
    function move(e) {
        if (!drag || e.pointerId !== drag.id) return;
        drag.dx = e.clientX - drag.x;
        drag.dy = e.clientY - drag.y;
        if (!dragged) {
            if (Math.hypot(drag.dx, drag.dy) < 6) return;
            dragged = true;
            head.setPointerCapture(e.pointerId);
            root.classList.add('dragging');
        }
        if (mode === 'float') place(drag.left + drag.dx, drag.top + drag.dy);
        else if (edge === 'left') root.style.translate = `${Math.min(0, drag.dx)}px 0`;
        else root.style.translate = `0 ${Math.max(0, drag.from + drag.dy)}px`;
    }
    function drop(e) {
        if (!drag || e.pointerId !== drag.id) return;
        removeEventListener('pointermove', move);
        removeEventListener('pointerup', drop);
        removeEventListener('pointercancel', drop);
        const { dx, dy } = drag;
        drag = null;
        if (!dragged) return;
        root.classList.remove('dragging');
        if (mode === 'float') return remember();
        root.style.translate = '';
        if (e.type === 'pointercancel') return;
        if (edge === 'left') { if (dx < -60) sheet.close(); return; }
        if (!sheet.isOpen) {
            if (dy < -30) { sheet.open(); if (dy < -innerHeight * .55) sheet.tall = true; }
        } else if (dy < -40) sheet.tall = true;
        else if (dy > 90) sheet.tall && dy < innerHeight * .4 ? sheet.tall = false : sheet.close();
    }
    head.addEventListener('click', (e) => {                  // a drag is not a tap
        if (!dragged) return;
        dragged = false;
        e.preventDefault();
        e.stopImmediatePropagation();
    }, true);

    sheets.add(sheet);
    return sheet;
}

function closeDocked(except) {
    for (const s of sheets) if (s !== except && s.isOpen && !s.base && !s.floating) s.close();
}

const topmost = () => [...sheets].filter(s => s.isOpen)
    .sort((a, b) => b.root.style.zIndex - a.root.style.zIndex)[0];

addEventListener('keydown', (e) => {
    if (e.key !== 'Escape' || e.defaultPrevented) return;
    if (document.querySelector('.crawl-dialog-overlay.visible, [popover]:popover-open')) return;
    topmost()?.close();
});

// Narrow or touch layout: no floating windows; keep only the front one.
desktop.addEventListener('change', () => {
    if (desktop.matches) return;
    const front = topmost();
    for (const s of sheets) {
        if (s !== front && !s.base) s.close();
        if (s.mode !== 'bottom' && !s.root.classList.contains('left')) s.setMode('bottom');
    }
});
