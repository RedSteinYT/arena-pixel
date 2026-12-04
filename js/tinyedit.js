'use strict';
// ============================================================
//  Editor de TU TINYME (uno por navegador, como tu nombre) — docs/TINYME.md §5, §7, §10
//  · Pestañas: Conjuntos + las 9 ranuras. Cada pieza tiene 2-4 colores fijos.
//  · Elegir un conjunto vacía la ropa y pone sus piezas (la mascota se queda).
//  · El código de abajo es tu TinyME: se puede copiar y pegar.
// ============================================================
const TinyEdit = (() => {
  const TABS = ['sets', ...TINY_SLOTS];
  const TAB_NAMES = Object.assign({ sets: 'Conjuntos' }, TINY_SLOT_NAMES);
  const POSES = [
    { id: 'idle', name: 'QUIETO' }, { id: 'run', name: 'CORRER' }, { id: 'air', name: 'SALTO' }, { id: 'win', name: '¡TA-DÁ!' },
  ];
  let o = null, tab = 'sets', pose = 'idle', built = false;
  const thumbs = {};                                    // miniaturas ya dibujadas

  // ---------- un TinyME de mentira para dibujar ----------
  const ch = () => CHARACTERS.tinyme_pillo;
  function fake(outfit, extra) {
    const c = ch();
    return Object.assign({ ch: c, S: Object.assign({}, BASE_STATS, c.stats), pal: PLAYER_PALS[0], st: 'ground', animT: 0, vx: 0, vy: 0,
      inp: { my: 0 }, dir: 1, x: OX, y: OY, flash: 0, invuln: 0, scarf: null, jumps: 1, outfit, grounded: true }, extra || {});
  }
  const tmp = mkCanvas(SPR, SPR), tc = tmp.getContext('2d');
  // miniatura: la pieza (o el conjunto) puesta sobre un TinyME desnudo
  function thumb(key, outfit, zoomHead) {
    if (thumbs[key]) return thumbs[key];
    if (key.startsWith('pet:')) {                                   // pestaña Mascota: la mascota sola, grandecita
      const cv = mkCanvas(30, 30), c = cv.getContext('2d'), pt = tinyPetOf(outfit);
      if (pt) tinyDrawPet(c, pt.def, pt.C, 15, pt.def.fly ? 25 : 27, 1, 0, 0);
      return (thumbs[key] = cv);
    }
    tc.clearRect(0, 0, SPR, SPR);
    const pt = tinyPetOf(outfit);
    if (pt) tinyDrawPet(tc, pt.def, pt.C, OX - (zoomHead ? 0 : 12), pt.def.fly ? OY - 26 : OY, 1, 0, 0);   // la mascota, al lado
    renderFighter(tc, fake(outfit), 0);
    const cv = mkCanvas(zoomHead ? 30 : 40, zoomHead ? 30 : 46), c = cv.getContext('2d');
    if (zoomHead) c.drawImage(tmp, OX - 15, OY - 41, 30, 30, 0, 0, 30, 30);
    else c.drawImage(tmp, OX - 20, OY - 44, 40, 46, 0, 0, 40, 46);
    return (thumbs[key] = cv);
  }
  const outfitWith = (slot, id, v) => { const n = TINY_EMPTY(); n[TINY_SLOTS.indexOf(slot)] = [id, v]; return n; };

  // ---------- construir la pantalla ----------
  function build() {
    if (built) return; built = true;
    $('tinyTabs').innerHTML = TABS.map(t => `<button data-tab="${t}">${TAB_NAMES[t].toUpperCase()}</button>`).join('');
    $('tinyTabs').onclick = e => { const b = e.target.closest('button'); if (b) { setTab(b.dataset.tab); Sfx.blip(); } };
    $('tinyPoses').innerHTML = POSES.map(p => `<button data-pose="${p.id}">${p.name}</button>`).join('');
    $('tinyPoses').onclick = e => { const b = e.target.closest('button'); if (b) { pose = b.dataset.pose; Sfx.blip(); renderPoses(); } };
    $('tinyGrid').onclick = e => { const b = e.target.closest('button'); if (b) pick(b); };
    $('tinyVars').onclick = e => { const b = e.target.closest('button[data-v]'); if (b) setVar(+b.dataset.v); };
    $('bTinyRand').onclick = () => { o = tinyRandomOutfit(); save(); renderAll(); Sfx.join(); };
    $('bTinyClear').onclick = () => { o = TINY_EMPTY(); save(); renderAll(); Sfx.blip(); };
    $('bTinyCopy').onclick = () => {
      const code = TinyMine.code();
      const ok = () => toastTiny('¡Código copiado!');
      try { navigator.clipboard.writeText(code).then(ok, () => { $('tinyCode').select(); document.execCommand('copy'); ok(); }); }
      catch (e) { $('tinyCode').select(); try { document.execCommand('copy'); ok(); } catch (e2) {} }
      Sfx.blip();
    };
    const inp = $('tinyCode');
    inp.addEventListener('input', () => {
      const d = TinyCode.decode(inp.value);
      inp.classList.toggle('bad', !d && inp.value.trim().length > 0);
      if (d) { o = d; save(false); renderAll(); Sfx.join(); toastTiny('¡TinyME cargado!'); }
    });
    inp.addEventListener('focus', () => inp.select());
    inp.addEventListener('keydown', e => e.stopPropagation());       // escribir no mueve al luchador ni cambia de pantalla
    $('bTinyBack').onclick = () => { Sfx.blip(); go('title'); };
  }
  function toastTiny(msg) { const t = $('tinyToast'); t.textContent = msg; t.classList.remove('on'); void t.offsetWidth; t.classList.add('on'); }

  function save(writeCode = true) {
    const code = TinyMine.set(o);
    if (writeCode) { $('tinyCode').value = code; $('tinyCode').classList.remove('bad'); }
    if (typeof Net !== 'undefined' && Net.sendTiny) Net.sendTiny(code);
  }

  // ---------- pestañas y rejilla ----------
  function setTab(t) {
    // al cambiar de pestaña con el cursor en la rejilla, va a la pieza puesta de la pestaña nueva
    tab = t; newTab = true; renderTabs(); renderGrid(); renderVars(); newTab = false;
  }
  function renderTabs() {
    document.querySelectorAll('#tinyTabs button').forEach(b => {
      const t = b.dataset.tab, i = TINY_SLOTS.indexOf(t);
      b.classList.toggle('sel', t === tab);
      b.classList.toggle('worn', i >= 0 && !!(o[i] && o[i][0]));
    });
  }
  function setEquals(set) {
    for (let i = 0; i < 8; i++) {
      const s = TINY_SLOTS[i], want = set.items[s] || [0, 0];
      if (o[i][0] !== want[0] || (want[0] && o[i][1] !== want[1])) return false;
    }
    return true;
  }
  function tile(attrs, cv, name, sel) {
    return `<button class="ttile${sel ? ' sel' : ''}" ${attrs} title="${name}"><span class="tcv" data-cv="${cv}"></span><small>${name}</small></button>`;
  }
  const cvReg = {};
  function renderGrid() {
    const g = $('tinyGrid'); let html = '', n = 0;
    const reg = (cv) => { const k = 'c' + (n++); cvReg[k] = cv; return k; };
    if (tab === 'sets') {
      TINY_SETS.forEach((set, i) => { html += tile(`data-set="${i}"`, reg(thumb('set:' + i, tinyApplySet(TINY_EMPTY(), set))), set.name, setEquals(set)); });
    } else {
      const si = TINY_SLOTS.indexOf(tab), cur = o[si];
      const ids = TINY_ITEM_ORDER[tab];
      if (!ids.length) html = '<p class="tinySoon">Muy pronto habrá piezas aquí.</p>';
      else {
        html += `<button class="ttile none${!cur[0] ? ' sel' : ''}" data-id="0" title="Nada"><span class="tnone">✕</span><small>Nada</small></button>`;
        const head = tab === 'head' || tab === 'face';
        for (const id of ids) {
          const def = TINY_ITEMS[tab][id], v = cur[0] === id ? cur[1] : 0;
          html += tile(`data-id="${id}"`, reg(thumb(tab + ':' + id + ':' + v, outfitWith(tab, id, v), head)), def.name, cur[0] === id);
        }
      }
    }
    const had = focusIn(g);
    g.innerHTML = html;
    refocus(g, had, 'id', 'set');
    g.querySelectorAll('.tcv').forEach(sp => { const cv = cvReg[sp.dataset.cv]; if (cv) sp.appendChild(cv.cloneNode ? copyCv(cv) : cv); });
  }
  function copyCv(cv) { const c2 = mkCanvas(cv.width, cv.height); c2.getContext('2d').drawImage(cv, 0, 0); return c2; }
  function pick(b) {
    if (b.dataset.set !== undefined) {
      o = tinyApplySet(o, TINY_SETS[+b.dataset.set]);
      Sfx.join();
    } else {
      const si = TINY_SLOTS.indexOf(tab), id = +b.dataset.id;
      o = o.map(x => x.slice());                                   // disfraz nuevo (el dibujo guarda caché por disfraz)
      o[si] = id ? [id, o[si][0] === id ? o[si][1] : 0] : [0, 0];
      id ? Sfx.join() : Sfx.blip();
    }
    save(); renderAll();
  }
  // colores de la pieza puesta en esta ranura
  function renderVars() {
    const el = $('tinyVars'), si = TINY_SLOTS.indexOf(tab), had = focusIn(el);
    try { drawVars(el, si); } finally { refocus(el, had, 'v'); }
  }
  function drawVars(el, si) {
    if (si < 0 || !o[si][0] || !TINY_ITEMS[tab][o[si][0]]) { el.innerHTML = tab === 'sets' ? '<span class="tvHint">Elige un conjunto y luego cambia la pieza que quieras</span>' : ''; return; }
    const def = TINY_ITEMS[tab][o[si][0]];
    let hint = '';
    if (tab === 'face' && o[0][0] && TINY_ITEMS.head[o[0][0]] && TINY_ITEMS.head[o[0][0]].tapaCara) hint = '<span class="tvHint">(tu Cabeza tapa la cara)</span>';
    el.innerHTML = `<b>${def.name.toUpperCase()}</b>` + (def.vars.length > 1 ? '<span class="tvLbl">COLOR</span>' + def.vars.map((C, v) =>
      `<button data-v="${v}" class="sw${v === o[si][1] ? ' sel' : ''}" style="--a:${C.l};--b:${C.m};--c:${C.d}" title="Color ${v + 1}"></button>`).join('')
      + `<span class="tvHint tvKey">${padHint ? 'X / Y' : 'R'}: otro color</span>` : '') + hint;
  }
  // con mando, el cursor no se pierde cuando la rejilla o los colores se vuelven a dibujar:
  // vuelve al mismo botón (o al elegido de la pestaña nueva) en vez de saltar a «VOLVER»
  function focusIn(box) { return typeof Nav !== 'undefined' && Nav.padMode && Nav.el && box.contains(Nav.el) ? Nav.el : null; }
  function refocus(box, had, ...keys) {
    if (!had) return;
    let b = null;
    if (!newTab) for (const k of keys) if (had.dataset[k] !== undefined) b = box.querySelector(`button[data-${k}="${had.dataset[k]}"]`) || b;
    b = b || box.querySelector('button.sel') || box.querySelector('button');
    if (b) Nav.set(b); else Nav.clear();
  }
  // cambiar el color de la pieza de esta pestaña sin ir hasta la fila de colores (mando X / Y, teclado R)
  function cycleVar(d) {
    const si = TINY_SLOTS.indexOf(tab); if (si < 0 || !o[si][0]) return;
    const def = TINY_ITEMS[tab][o[si][0]]; if (!def || def.vars.length < 2) return;
    setVar((o[si][1] + d + def.vars.length) % def.vars.length);
  }
  let padHint = false, newTab = false;
  function setVar(v) {
    const si = TINY_SLOTS.indexOf(tab); if (si < 0 || !o[si][0]) return;
    o = o.map(x => x.slice()); o[si] = [o[si][0], v]; Sfx.blip(); save(); renderAll();
  }
  function renderPoses() { document.querySelectorAll('#tinyPoses button').forEach(b => b.classList.toggle('sel', b.dataset.pose === pose)); }
  function renderAll() { renderTabs(); renderGrid(); renderVars(); renderPoses(); }

  // ---------- vista previa animada (con el escenario del estilo) ----------
  function tick(frame) {
    const cv = $('tinyPrev'); if (!cv || !o) return;
    // el lienzo se ajusta a su caja con una escala entera (píxeles nítidos y TinyME grande)
    const box = cv.parentNode.getBoundingClientRect(), dpr = window.devicePixelRatio || 1;
    if (box.width > 10 && (frame % 15 === 0 || !cv.dataset.k)) {
      const k = Math.max(2, Math.floor(Math.min(box.width * dpr / 60, box.height * dpr / 52)));
      const Wd = Math.ceil(box.width * dpr / k), Hd = Math.ceil(box.height * dpr / k), key = Wd + 'x' + Hd;
      if (cv.dataset.k !== key) { cv.dataset.k = key; cv.width = Wd; cv.height = Hd; }
    }
    const c = cv.getContext('2d'); c.imageSmoothingEnabled = false;
    const W = cv.width, H = cv.height, gy = H - 12;
    const ex = pose === 'run' ? { vx: 3, animT: frame } : pose === 'air' ? { st: 'air', grounded: false, vy: Math.sin(frame * 0.05) * 4, animT: frame }
      : pose === 'win' ? { st: 'win', animT: frame } : { st: 'ground', animT: frame };
    drawSelectScene(c, 'tinyme_pillo', frame, W, H, gy, () => {
      const pt = tinyPetOf(o);                                     // la mascota sigue al TinyME (detrás)
      if (pt) tinyDrawPet(c, pt.def, pt.C, Math.round(W / 2 - 17), pt.def.fly ? gy - 30 + Math.round(Math.sin(frame * 0.08) * 3) : gy, 1, frame, pose === 'run');
      tc.clearRect(0, 0, SPR, SPR);
      renderFighter(tc, fake(o, ex), frame);
      const lift = pose === 'air' ? 10 + Math.round(Math.sin(frame * 0.05) * 6) : 0;
      c.drawImage(tmp, Math.round(W / 2 - OX), gy - OY - lift);
    });
  }

  function open() {
    o = TinyMine.outfit();
    build(); go('tinyScr');
    $('tinyCode').value = TinyMine.code(); $('tinyCode').classList.remove('bad');
    renderAll();
  }
  // mando / teclado: LB-RB o Q-E cambian de pestaña
  function cycleTab(d) { const i = TABS.indexOf(tab); setTab(TABS[(i + d + TABS.length) % TABS.length]); Sfx.blip(); }
  function usePad(on) { if (on !== padHint) { padHint = on; if (built) renderVars(); } }
  return { open, tick, cycleTab, cycleVar, usePad };
})();
