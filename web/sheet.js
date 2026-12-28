// Bottom sheet that can detach into a floating window on desktop. Zero deps.
// CSS owns the motion (.sheet in styles.css); JS only toggles classes and drags.
const sheets = new Set();
const desktop = matchMedia('(min-width: 768px) and (pointer: fine)');

const el = (tag, cls, text) => {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text) node.textContent = text;
    return node;
};
const clamp = (v, min, max) => Math.min(Math.max(v, min), Math.max(min, max));

export function createSheet({ id, title, onOpen, onClose }) {
    const root = el('section', 'sheet');
    root.id = `sheet-${id}`;
    root.tabIndex = -1;
    root.setAttribute('role', 'dialog');

    const head = el('header', 'sheet-head');
    const heading = el('h3', 'sheet-title', title);
    heading.id = `${root.id}-title`;
    root.setAttribute('aria-labelledby', heading.id);
    const actions = el('div', 'sheet-actions');
    const float = el('button', 'sheet-btn sheet-float', '⧉');
    const close = el('button', 'sheet-btn', '✕');
    float.type = close.type = 'button';
    close.title = close.ariaLabel = 'Close (Esc)';
    head.append(heading, actions, float, close);
    const body = el('div', 'sheet-body');
    root.append(head, body);
    document.body.append(root);

    let opener = null;
    const sheet = {
        root, body, heading,
        get isOpen() { return root.classList.contains('open'); },
        get floating() { return root.classList.contains('floating'); },
        open() {
            const wasOpen = sheet.isOpen;
            if (!wasOpen) opener = document.activeElement;
            if (!sheet.floating) closeDocked(sheet);
            root.classList.add('open');
            raise();
            if (!wasOpen) {
                root.focus({ preventScroll: true });
                onOpen?.();
            }
        },
        close() {
            if (!sheet.isOpen) return;
            const hadFocus = root.contains(document.activeElement);
            root.classList.remove('open', 'tall');
            if (hadFocus) opener?.focus?.({ preventScroll: true });
            onClose?.();
        },
        /** A text button in the header. */
        action(label, run) {
            const button = el('button', 'sheet-btn', label);
            button.type = 'button';
            button.addEventListener('click', () => run(button));
            actions.append(button);
            return button;
        },
        setFloating(on) {
            const box = root.getBoundingClientRect();
            root.classList.add('instant');
            root.classList.toggle('floating', on);
            root.classList.remove('tall');
            root.removeAttribute('style');
            if (on) {
                const n = [...sheets].filter(s => s !== sheet && s.floating && s.isOpen).length;
                const width = Math.min(480, box.width);
                const height = Math.min(520, innerHeight - 32);
                Object.assign(root.style, { width: `${width}px`, height: `${height}px` });
                place(innerWidth - width - 24 - n * 32, innerHeight - height - 24 - n * 32);
            } else {
                closeDocked(sheet);
            }
            raise();
            float.textContent = on ? '⤓' : '⧉';
            float.title = float.ariaLabel = on ? 'Dock to bottom' : 'Detach into a window';
            root.offsetWidth; // apply the new geometry before transitions return
            root.classList.remove('instant');
        },
    };

    // Keep stacking in 901..904, under the crawl dialog and toasts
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

    float.title = float.ariaLabel = 'Detach into a window';
    float.addEventListener('click', () => sheet.setFloating(!sheet.floating));
    close.addEventListener('click', () => sheet.close());
    root.addEventListener('pointerdown', raise);

    // Header drag: moves a floating window; on a docked sheet, up expands
    // and down collapses, then dismisses.
    let drag = null;
    head.addEventListener('pointerdown', (e) => {
        if (e.button !== 0 || e.target.closest('button')) return;
        const box = root.getBoundingClientRect();
        drag = { x: e.clientX, y: e.clientY, left: box.left, top: box.top, dy: 0 };
        head.setPointerCapture(e.pointerId);
        root.classList.add('dragging');
    });
    head.addEventListener('pointermove', (e) => {
        if (!drag) return;
        drag.dy = e.clientY - drag.y;
        if (sheet.floating) place(drag.left + e.clientX - drag.x, drag.top + drag.dy);
        else root.style.translate = `0 ${Math.max(0, drag.dy)}px`;
    });
    const drop = (e) => {
        if (!drag) return;
        const { dy } = drag;
        drag = null;
        root.classList.remove('dragging');
        if (sheet.floating) return;
        root.style.translate = '';
        if (e.type === 'pointercancel') return;
        if (dy < -40) root.classList.add('tall');
        else if (dy > 90) root.classList.contains('tall') && dy < 250 ? root.classList.remove('tall') : sheet.close();
    };
    head.addEventListener('pointerup', drop);
    head.addEventListener('pointercancel', drop);

    sheets.add(sheet);
    return sheet;
}

function closeDocked(except) {
    for (const s of sheets) if (s !== except && s.isOpen && !s.floating) s.close();
}

const topmost = () => [...sheets].filter(s => s.isOpen)
    .sort((a, b) => b.root.style.zIndex - a.root.style.zIndex)[0];

addEventListener('keydown', (e) => {
    if (e.key !== 'Escape' || e.defaultPrevented) return;
    if (document.querySelector('.crawl-dialog-overlay.visible, [popover]:popover-open')) return;
    topmost()?.close();
});

// Narrow or touch layout: no floating windows; keep only the front sheet.
desktop.addEventListener('change', () => {
    if (desktop.matches) return;
    const front = topmost();
    for (const s of sheets) {
        if (s !== front) s.close();
        if (s.floating) s.setFloating(false);
    }
});
