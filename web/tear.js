// Tear a tab off the sheet into a window of its own (mouse and trackpad only).
// The view itself moves, so it stays live; closing the window puts it back. Zero deps.
import { createSheet, desktop } from './sheet.js';

/**
 * @param api { strip, redraw() — re-pick the active tab, saved: { tabId: rect }, save(layout) }
 */
export function tearableTabs({ strip, redraw, saved = {}, save }) {
    const out = new Map();      // tab id → { sheet, open }
    const windows = new Map();  // tab id → its window, kept for reuse

    const persist = () => {
        // a narrow window must not forget the desktop arrangement
        if (desktop.matches) save(Object.fromEntries([...out].map(([id, sheet]) => [id, sheet.rect])));
    };

    function windowFor(tab) {
        if (windows.has(tab.id)) return windows.get(tab.id);
        const view = document.getElementById(tab.getAttribute('aria-controls'));
        const home = document.createComment(tab.id);      // where the view returns to
        const name = tab.firstChild.textContent.trim();
        // a graph moved to a new size frames itself again, once it has settled there
        const refit = () => setTimeout(() => view.querySelector('quad-graph')?.fit?.(), 400);
        const sheet = createSheet({
            id: `torn-${tab.id}`, title: name,
            onOpen() {
                view.replaceWith(home);
                view.hidden = false;
                sheet.body.append(view);
                out.set(tab.id, sheet);
                tab.classList.add('torn');
                redraw();
                refit();
                persist();
            },
            onClose() {
                home.replaceWith(view);
                out.delete(tab.id);
                tab.classList.remove('torn');
                redraw();
                refit();
                persist();
            },
            onChange: () => persist(),
        });
        sheet.root.classList.add('torn');
        const close = sheet.head.querySelector('.sheet-close');
        close.title = close.ariaLabel = 'Return to the tabs (Esc)';
        windows.set(tab.id, sheet);
        return sheet;
    }

    // wholly on screen, so its close button can always be reached
    const fit = ({ left, top, width, height }) => {
        const w = Math.min(width, innerWidth), h = Math.min(height, innerHeight);
        return { width: w, height: h, left: Math.max(0, Math.min(left, innerWidth - w)), top: Math.max(0, Math.min(top, innerHeight - h)) };
    };

    function detach(tab, rect) {
        const sheet = windowFor(tab);
        sheet.rect = fit(rect);
        sheet.setMode('float');
        sheet.open({ quiet: true });
        return sheet;
    }

    // Drag a tab away: the window appears under the pointer and follows it
    let drag = null, dragged = false;
    strip.addEventListener('pointerdown', (e) => {
        const tab = e.target.closest('.tab');
        dragged = false;
        if (!tab || e.button !== 0 || !desktop.matches || out.has(tab.id)) return;
        e.stopPropagation();                    // the sheet itself moves by its top edge
        drag = { tab, x: e.clientX, y: e.clientY, sheet: null };
        addEventListener('pointermove', move);
        addEventListener('pointerup', drop);
        addEventListener('pointercancel', drop);
    });
    const place = (root, e) => {
        const { left, top } = fit({ left: e.clientX - 60, top: e.clientY - 16, width: root.offsetWidth, height: root.offsetHeight });
        Object.assign(root.style, { left: `${left}px`, top: `${top}px` });
    };
    function move(e) {
        if (!drag.sheet) {
            if (Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 10) return;
            dragged = true;
            const width = Math.min(480, innerWidth - 32), height = Math.min(520, innerHeight - 64);
            drag.sheet = detach(drag.tab, { left: e.clientX - 60, top: e.clientY - 16, width, height });
            drag.sheet.root.classList.add('dragging');
            getSelection().removeAllRanges();
        }
        e.preventDefault();
        place(drag.sheet.root, e);
    }
    function drop(e) {
        removeEventListener('pointermove', move);
        removeEventListener('pointerup', drop);
        removeEventListener('pointercancel', drop);
        const { sheet } = drag;
        drag = null;
        if (!sheet) return;
        sheet.root.classList.remove('dragging');
        const box = strip.getBoundingClientRect();
        // let go over the tabs again: never mind
        if (e.clientX >= box.left && e.clientX <= box.right && e.clientY >= box.top && e.clientY <= box.bottom) return sheet.close();
        const { left, top, width, height } = sheet.root.getBoundingClientRect();
        sheet.rect = { left, top, width, height };
        persist();
    }
    // the release of a drag is not a tap; a tap on a torn tab brings its window forward
    addEventListener('click', (e) => {
        const tab = e.target.closest?.('.tab');
        if (dragged) { dragged = false; e.stopPropagation(); e.preventDefault(); return; }
        if (!tab || !out.has(tab.id)) return;
        e.stopPropagation();
        const { root } = out.get(tab.id);
        root.dispatchEvent(new PointerEvent('pointerdown'));      // raise
        root.focus({ preventScroll: true });
        root.animate?.([{ scale: 1 }, { scale: 1.02 }, { scale: 1 }], 220);
    }, true);

    for (const tab of strip.querySelectorAll('.tab')) {
        if (desktop.matches) tab.title ||= 'Drag out into its own window';
    }
    if (desktop.matches) {
        for (const [id, rect] of Object.entries(saved)) {
            const tab = document.getElementById(id);
            if (tab && rect) detach(tab, rect);
        }
    }
    desktop.addEventListener('change', () => {
        if (!desktop.matches) for (const sheet of [...out.values()]) sheet.close();
    });

    return { has: (id) => out.has(id) };
}
