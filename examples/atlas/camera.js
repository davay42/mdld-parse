// camera.js — one smooth camera for the atlas page and the embed page. World units: pixels at zoom 1 (tile × ts).
// Wheel, trackpad pinch and the buttons set a *target* zoom that the picture eases toward; drag and touch pinch are direct.
// Modes: follow (stay with the focused explorer; a dead zone absorbs single steps) · free (zoom keeps the point under the pointer) · fit (whole island).
// Pointers: drag pans · tap picks an explorer or pins a tile · double-tap zooms to an explorer or toggles fit · long-press / right-click pokes (on.poke).
export function makeCamera({ el, parent, size, world, ts, focus, agentAt, on = {} }) {
  const cam = { z: 1.6, tz: 1.6, cx: 0, cy: 0, x0: 0, y0: 0, mode: 'follow', anchor: null, ready: false }, vis = new WeakMap(), clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v))
  const dims = () => { const w = world(); return [w.W * ts, w.H * ts] }, fitZ = () => { const [vw, vh] = size(), [wp, hp] = dims(); return Math.min(vw / wp, vh / hp) }
  const readable = () => Math.min(4, Math.max(1.6, 26 / (ts * el.getBoundingClientRect().width / size()[0])))        // a tile is at least ~26 screen px
  const limit = z => clamp(z, fitZ(), Math.max(4, readable() * 1.6))
  const local = e => { const r = el.getBoundingClientRect(), [vw, vh] = size(); return [(e.clientX - r.left) * vw / r.width, (e.clientY - r.top) * vh / r.height] }
  const worldAt = s => [cam.x0 + s[0] / cam.z, cam.y0 + s[1] / cam.z]
  const tileAt = w => { const { W, H } = world(), x = Math.floor(w[0] / ts), y = Math.floor(w[1] / ts); return x >= 0 && y >= 0 && x < W && y < H ? [x, y] : null }
  cam.follow = z => { cam.mode = 'follow'; cam.anchor = null; cam.tz = limit(z ?? (cam.tz < 1.2 ? readable() : cam.tz)); cam.paint() }
  cam.fit = () => { cam.mode = 'fit'; cam.anchor = null; cam.paint() }
  cam.zoomBy = (f, s) => { if (cam.mode === 'fit') { cam.mode = 'free'; cam.paint() } cam.tz = limit(cam.tz * f); if (cam.mode === 'free' && s) cam.anchor = { w: worldAt(s), s } }
  cam.at = o => { const v = vis.get(o); return v ? [v.x, v.y] : [o.x, o.y] }               // where a mover is drawn: it glides between tiles
  cam.glide = (list, dt, rate) => { for (const o of list) { const v = vis.get(o), k = 1 - Math.exp(-dt * rate)
    if (!v || Math.abs(v.x - o.x) > 3 || Math.abs(v.y - o.y) > 3) vis.set(o, { x: o.x, y: o.y }); else { v.x += (o.x - v.x) * k; v.y += (o.y - v.y) * k } } }

  cam.update = dt => {
    dt = Math.min(dt, 0.1); const [vw, vh] = size(), [wp, hp] = dims(), f = cam.mode === 'follow' ? focus?.() : null
    if (cam.mode === 'fit') cam.tz = fitZ(); cam.tz = limit(cam.tz)
    if (!cam.ready) { [cam.cx, cam.cy] = f || [wp / 2, hp / 2]; cam.z = cam.tz = limit(readable()); cam.ready = true }
    cam.z += (cam.tz - cam.z) * (1 - Math.exp(-dt * 9)); if (Math.abs(cam.tz - cam.z) < 1e-3) { cam.z = cam.tz; if (cam.mode !== 'free') cam.anchor = null }
    const ease = (x, y, dead) => { const dx = x - cam.cx, dy = y - cam.cy, d = Math.hypot(dx, dy); if (d > dead) { const m = (d - dead) / d * (1 - Math.exp(-dt * 3.2)); cam.cx += dx * m; cam.cy += dy * m } }
    if (cam.mode === 'fit') ease(wp / 2, hp / 2, 0); else if (f) ease(f[0], f[1], 36 / cam.z)
    else if (cam.anchor) { cam.cx = cam.anchor.w[0] - (cam.anchor.s[0] - vw / 2) / cam.z; cam.cy = cam.anchor.w[1] - (cam.anchor.s[1] - vh / 2) / cam.z }
    const sw = vw / cam.z, sh = vh / cam.z
    cam.x0 = sw >= wp ? (wp - sw) / 2 : clamp(cam.cx - sw / 2, 0, wp - sw); cam.y0 = sh >= hp ? (hp - sh) / 2 : clamp(cam.cy - sh / 2, 0, hp - sh)
    cam.cx = cam.x0 + sw / 2; cam.cy = cam.y0 + sh / 2                                      // never wind up against an edge
  }

  el.style.touchAction = 'none'; el.style.userSelect = 'none'; el.style.cursor = 'grab'
  const ptr = new Map(); let drag = null, pinch = null, lastTap = null
  const two = () => { const [a, b] = [...ptr.values()]; return [Math.hypot(a[0] - b[0], a[1] - b[1]) || 1, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]] }
  el.addEventListener('pointerdown', e => {
    if (e.button > 0) return; el.setPointerCapture(e.pointerId); ptr.set(e.pointerId, local(e)); clearTimeout(drag?.press)
    if (ptr.size === 2) { const [d, m] = two(); drag = null; pinch = { d, tz: cam.z, w: worldAt(m) }; cam.mode = 'free'; cam.paint() }
    else drag = { at: [e.clientX, e.clientY], moved: false, long: false, press: setTimeout(() => { if (drag && !drag.moved) { drag.long = true; on.poke?.(tileAt(worldAt(local(e))), e) } }, 550) }
  })
  el.addEventListener('pointermove', e => {
    const s = local(e), old = ptr.get(e.pointerId)
    if (!old) { if (e.pointerType === 'mouse') { const w = worldAt(s); on.hover?.(tileAt(w)); el.style.cursor = agentAt?.(w) >= 0 ? 'pointer' : 'grab' } return }
    ptr.set(e.pointerId, s)
    if (pinch && ptr.size === 2) { const [d, m] = two(); cam.tz = cam.z = limit(pinch.tz * d / pinch.d); cam.anchor = { w: pinch.w, s: m }; return }
    if (!drag) return
    if (!drag.moved && Math.hypot(e.clientX - drag.at[0], e.clientY - drag.at[1]) > 6) { drag.moved = true; clearTimeout(drag.press); cam.mode = 'free'; cam.anchor = null; cam.paint(); el.style.cursor = 'grabbing' }
    if (drag.moved) { cam.cx -= (s[0] - old[0]) / cam.z; cam.cy -= (s[1] - old[1]) / cam.z }
  })
  const lift = e => {
    if (!ptr.delete(e.pointerId)) return; if (ptr.size < 2) pinch = null; const d = drag; if (!d) return
    clearTimeout(d.press); drag = null; el.style.cursor = 'grab'; if (ptr.size || d.moved || d.long || e.type === 'pointercancel') return
    const w = worldAt(local(e)), i = agentAt?.(w) ?? -1, now = performance.now()
    if (lastTap && now - lastTap.t < 320 && Math.hypot(e.clientX - lastTap.x, e.clientY - lastTap.y) < 24) {              // double tap
      lastTap = null; if (i >= 0) { on.select?.(i); cam.follow(Math.max(cam.tz, 2.6)) } else if (cam.mode === 'fit') cam.follow(); else cam.fit(); return }
    lastTap = { t: now, x: e.clientX, y: e.clientY }; if (i >= 0) { on.select?.(i); cam.follow() } else on.tile?.(tileAt(w))
  }
  el.addEventListener('pointerup', lift); el.addEventListener('pointercancel', lift)
  el.addEventListener('pointerleave', e => e.pointerType === 'mouse' && on.hover?.(null))
  el.addEventListener('contextmenu', e => { e.preventDefault(); on.poke?.(tileAt(worldAt(local(e))), e) })
  el.addEventListener('wheel', e => { e.preventDefault()                                   // a trackpad pinch is ctrl+wheel with small deltas; a mouse notch is ~100
    const px = e.deltaY * (e.deltaMode === 1 ? 33 : e.deltaMode === 2 ? 400 : 1), pinching = e.ctrlKey, d = clamp(px, pinching ? -30 : -80, pinching ? 30 : 80)
    cam.zoomBy(Math.exp(-d * (pinching ? 0.01 : 0.0012)), local(e)) }, { passive: false })
  addEventListener('keydown', e => { if (/^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName) || e.metaKey || e.ctrlKey) return           // + − zoom · 0 fit · f follow · 1-9 pick
    if (e.key === '+' || e.key === '=') cam.zoomBy(1.25); else if (e.key === '-') cam.zoomBy(0.8); else if (e.key === '0') cam.fit(); else if (e.key === 'f') cam.follow()
    else if (/^[1-9]$/.test(e.key)) { on.select?.(+e.key - 1); cam.follow() } })

  const box = Object.assign(document.createElement('div'), { className: 'camctl' }), btn = {}, css = 'width:34px;height:34px;padding:0;font-size:16px;color:#dfe6f2;border:1px solid #2a3850;border-radius:8px;cursor:pointer;background:'
  box.style.cssText = 'position:absolute;right:10px;bottom:10px;display:flex;flex-direction:column;gap:4px;z-index:5'
  for (const [k, t, tip, fn] of [['in', '＋', 'zoom in', () => cam.mode === 'fit' ? cam.follow() : cam.zoomBy(1.4)], ['out', '－', 'zoom out', () => cam.zoomBy(1 / 1.4)], ['follow', '◎', 'follow the selected explorer', () => cam.follow()], ['fit', '⛶', 'the whole island', () => cam.fit()]]) box.append(btn[k] = Object.assign(document.createElement('button'), { textContent: t, title: tip, onclick: fn }))
  cam.paint = () => { for (const k in btn) btn[k].style.cssText = css + (cam.mode === k ? '#f2b134;color:#111' : '#111826cc') }
  cam.paint(); (parent || el.parentElement).append(box)
  return cam
}
