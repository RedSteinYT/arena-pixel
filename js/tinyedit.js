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
      if (d) {
        const L = Logros.lockedIn(d);
        if (L.length) { lockMsg(L); inp.value = TinyMine.code(); inp.classList.remove('bad'); inp.blur(); return; }   // piezas de logros que aún no tienes
        o = d; save(false); renderAll(); Sfx.join(); toastTiny('¡TinyME cargado!');
      }
    });
    inp.addEventListener('focus', () => inp.select());
    inp.addEventListener('keydown', e => e.stopPropagation());       // escribir no mueve al luchador ni cambia de pantalla
    $('bTinyBack').onclick = () => { Sfx.blip(); go('title'); };
  }
  // «LO SIENTO. PERO ESTE CÓDIGO POSEE ACCESORIOS QUE AÚN NO HAS DESBLOQUEADO.»
  let lockT = 0;
  function lockMsg(L) {
    const el = $('tinyLockMsg');
    // una línea por logro, con sus piezas (así se lee de un vistazo aunque sean muchas)
    const by = {}; for (const x of L) { const k = x.def.reward ? Logros.nameOf(x.def.reward) : 'Código secreto'; (by[k] = by[k] || []).push(x.def.name); }
    const sm = el.querySelector('small'); sm.innerHTML = '';
    for (const k in by) { const d = document.createElement('div'); d.innerHTML = '<i class="icoLock"></i><em></em> '; d.querySelector('em').textContent = k; d.append(by[k].join(' · ')); sm.appendChild(d); }
    el.classList.remove('on'); void el.offsetWidth; el.classList.add('on');
    Sfx.brk && Sfx.brk();
    clearTimeout(lockT); lockT = setTimeout(() => el.classList.remove('on'), 4200);
  }
  function toastTiny(msg, lock) { const t = $('tinyToast'); t.textContent = msg; if (lock) t.insertAdjacentHTML('afterbegin', '<i class="icoLock"></i>'); t.classList.remove('on'); void t.offsetWidth; t.classList.add('on'); }

  function save(writeCode = true) {
    const code = TinyMine.set(o);
    Logros.refresh();                                                  // «Mi propio estilo»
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
  // ¿bloqueada? → el aviso (de un logro o de un código secreto)
  function lockOf(src) {
    if (src && src.reward && !Logros.has(src.reward)) return 'Se desbloquea con el logro «' + Logros.nameOf(src.reward) + '»';
    if (src && src.code && !Codigos.has(src.code)) return 'Se desbloquea con un código secreto';
    return null;
  }
  function tile(attrs, cv, name, sel, src) {
    if (src && src.code && !Codigos.has(src.code)) name = '???';      // lo de los códigos no se descubre mirando el editor
    const lock = lockOf(src), cls = (sel ? ' sel' : '') + (src && (src.reward || src.code) ? ' premio' : '') + (src && src.code ? ' codigo' : '') + (lock ? ' locked' : '');
    const tip = lock ? name + ' · ' + lock.charAt(0).toLowerCase() + lock.slice(1) : name;
    return `<button class="ttile${cls}" ${attrs} title="${tip}"${lock ? ` data-lock="${lock}"` : ''}><span class="tcv" data-cv="${cv}"></span><small>${lock ? '<i class="icoLock"></i>' : ''}${name}</small></button>`;
  }
  const cvReg = {};
  function renderGrid() {
    const g = $('tinyGrid'); let html = '', n = 0;
    g.dataset.tab = tab;                                              // (el candado se pone sobre la parte del cuerpo de esa pestaña)
    const reg = (cv) => { const k = 'c' + (n++); cvReg[k] = cv; return k; };
    if (tab === 'sets') {
      TINY_SETS.forEach((set, i) => { html += tile(`data-set="${i}"`, reg(thumb('set:' + i, tinyApplySet(TINY_EMPTY(), set))), set.name, setEquals(set), set); });
    } else {
      const si = TINY_SLOTS.indexOf(tab), cur = o[si];
      const ids = TINY_ITEM_ORDER[tab];
      if (!ids.length) html = '<p class="tinySoon">Muy pronto habrá piezas aquí.</p>';
      else {
        html += `<button class="ttile none${!cur[0] ? ' sel' : ''}" data-id="0" title="Nada"><span class="tnone">✕</span><small>Nada</small></button>`;
        const head = tab === 'head' || tab === 'face';
        for (const id of ids) {
          const def = TINY_ITEMS[tab][id], v = cur[0] === id ? cur[1] : 0;
          html += tile(`data-id="${id}"`, reg(thumb(tab + ':' + id + ':' + v, outfitWith(tab, id, v), head)), def.name, cur[0] === id, def);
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
    if (b.dataset.lock) { toastTiny(b.dataset.lock, true); Sfx.brk && Sfx.brk(); return; }
    if (b.dataset.set !== undefined) {
      o = tinyApplySet(o, TINY_SETS[+b.dataset.set]);
      TINY_SLOTS.forEach((s, i) => { if (o[i][0] && Logros.itemLocked(s, o[i][0])) o[i] = [0, 0]; });   // (lo que aún no tienes de un conjunto, no se pone)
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

  // ---------- escena del editor: TIENDA DE DISFRACES (probador, estantes de sombreros y espejo) ----------
  // (propia del editor: así no se confunde con el fondo de ningún estilo)
  const HATS = [
    { r: ['.kkkk.', '.kKkk.', '.kKkk.', '.rrrr.', 'kkkkkk'], p: { k: '#24203a', K: '#4a4466', r: '#e8343c' } },           // chistera
    { r: ['y..y..y', 'yy.y.yy', 'YyyyyyY', 'yrybyry', 'YYYYYYY'], p: { y: '#ffd34a', Y: '#c8901e', r: '#e8343c', b: '#3a7ad8' } },   // corona
    { r: ['...bbb...', '..bBBBb..', '..bnnnb..', 'bbbbbbbbb', '.b.....b.'], p: { b: '#8a5a30', B: '#b07a44', n: '#3d2818' } },      // vaquero
    { r: ['.cccc..', 'cCcccc.', 'cccccccc', '....ddd.'], p: { c: '#3d7ef2', C: '#8ab8ff', d: '#263f9c' } },                         // gorra
    { r: ['..p..', '.pwp.', '.ppp.', 'pwppp', 'ppppp'], p: { p: '#c07aff', w: '#ffd34a' } },                                       // gorro de mago
    { r: ['.ggggg.', 'gGgGgGg', 'g.....g', 'ggggggg'], p: { g: '#e8443f', G: '#ffffff' } },                                         // sombrerera
  ];
  const SHOP = {
    id: 'tinyme_tienda',
    base(c, W, H, gy) {
      const fy = gy - 4;
      // papel tapiz a rayas con florecitas
      sceneGrad(c, 0, 0, W, fy, ['#2a1840', '#3a2052', '#4a2860', '#56306a']);
      for (let x = 0; x < W; x += 8) { rect(c, x, 0, 3, fy, '#5e3674'); rect(c, x + 3, 0, 1, fy, '#25153a'); }
      for (let x = 5, i = 0; x < W; x += 8, i++) for (let y = 7 + (i % 2) * 6; y < fy; y += 12) { px(c, x + 1, y, '#e88ab8'); px(c, x, y + 1, '#b85a90'); px(c, x + 2, y + 1, '#b85a90'); px(c, x + 1, y + 2, '#b85a90'); }
      // moldura de arriba y zócalo de madera
      rect(c, 0, 0, W, 3, '#1a0e26'); rect(c, 0, 3, W, 1, '#d8a84a');
      const wy = fy - Math.max(8, Math.round(fy * 0.18));
      rect(c, 0, wy, W, fy - wy, '#3a2232'); rect(c, 0, wy, W, 1, '#d8a84a'); rect(c, 0, wy + 1, W, 1, '#6a4050');
      for (let x = 2; x < W - 6; x += 12) { rect(c, x, wy + 3, 9, fy - wy - 5, '#2a1624'); rect(c, x + 1, wy + 4, 7, fy - wy - 7, '#4a2c3c'); }
      // probador (izquierda): cabina oscura con gancho y cortina turquesa recogida
      const cw = Math.max(13, Math.round(W * 0.21));
      rect(c, 0, 4, cw, wy - 4, '#170c22'); rect(c, cw, 4, 1, fy - 4, '#0e0716');
      pline(c, 3, 9, 3, 12, 1, '#8a8fb8'); rect(c, 1, 12, 5, 1, '#8a8fb8');                        // gancho con una prenda colgada
      rect(c, 0, 13, 7, 12, OUTLINE); rect(c, 1, 13, 5, 11, '#ffd34a'); rect(c, 4, 13, 2, 11, '#c8901e'); rect(c, 1, 16, 5, 1, '#e8343c');
      rect(c, 0, 5, cw + 2, 2, '#c9c1e8'); rect(c, 0, 5, cw + 2, 1, '#ffffff');                        // barra
      for (let x = 0; x < cw - 2; x++) {
        const fold = x % 4, col = fold < 2 ? '#2fb0a8' : fold < 3 ? '#1f8a86' : '#14605e';
        const tie = Math.round(fy * 0.5), open = Math.round(cw * 0.55);
        for (let y = 7; y < fy; y++) {
          const edge = y < tie ? cw - 2 - Math.round((y - 7) / (tie - 7) * (cw - 2 - open)) : open + Math.round((y - tie) * 0.35);
          if (x < Math.min(cw - 2, edge)) px(c, x, y, y === 7 && fold === 0 ? '#7af0e0' : col);
        }
        if (fold === 0) px(c, x, 6, '#d8a84a');                                                      // argollas
      }
      const ty = Math.round(fy * 0.5);
      rect(c, 0, ty, Math.round(cw * 0.55) + 1, 2, '#ffd34a'); px(c, Math.round(cw * 0.55) + 1, ty + 2, '#c8901e'); px(c, Math.round(cw * 0.55) + 1, ty + 3, '#ffd34a');
      // espejo de cuerpo entero (derecha), con marco dorado
      const mw = Math.max(11, Math.round(W * 0.17)), mx = W - mw - 2, my = 9;
      rect(c, mx - 1, my - 1, mw + 2, fy - my + 1, OUTLINE);
      rect(c, mx, my, mw, fy - my, '#d8a84a'); rect(c, mx, my, mw, 1, '#fff08c'); rect(c, mx + mw - 1, my, 1, fy - my, '#a8782a');
      sceneGrad(c, mx + 2, my + 2, mw - 4, fy - my - 4, ['#c4f0ff', '#8ac8f4', '#5a8ac8', '#3a5a9c']);
      px(c, mx + Math.round(mw / 2), my - 2, '#ffd34a'); px(c, mx + Math.round(mw / 2) - 1, my - 3, '#ffd34a'); px(c, mx + Math.round(mw / 2) + 1, my - 3, '#ffd34a');
      // estantes con sombreros (al fondo, entre el probador y el espejo)
      const sx0 = cw + 4, sx1 = mx - 4;
      [Math.round(fy * 0.27), Math.round(fy * 0.52)].forEach((sy, row) => {
        if (sx1 - sx0 < 10) return;
        rect(c, sx0, sy, sx1 - sx0, 2, '#b07a44'); rect(c, sx0, sy, sx1 - sx0, 1, '#d8a066'); rect(c, sx0, sy + 2, sx1 - sx0, 1, '#2a1624');
        for (const bx of [sx0 + 2, sx1 - 4]) { rect(c, bx, sy + 2, 2, 3, '#5a3418'); }
        for (let x = sx0 + 2, i = row * 3; ; i++) {
          const h = HATS[i % HATS.length], w = h.r[0].length;
          if (x + w > sx1 - 1) break;
          tinyMatrix(c, h.r, x, sy - h.r.length, h.p);
          x += w + 3;
        }
      });
      // suelo de baldosas en damero
      rect(c, 0, fy, W, 1, '#0e0716');
      for (let y = fy + 1, r = 0; y < H; y += 3, r++) for (let x = -(r % 2) * 4; x < W; x += 8) {
        rect(c, x, y, 4, 3, '#6a4a8a'); rect(c, x + 4, y, 4, 3, '#3e2758'); rect(c, x, y, 4, 1, '#8a6aa8');
      }
    },
    anim(c, W, H, gy, T) {
      const fy = gy - 4, mw = Math.max(11, Math.round(W * 0.17)), mx = W - mw - 2, my = 9;
      // destello que cruza el espejo de vez en cuando
      const t = T % 200;
      if (t < 40) {
        const d = Math.round(t / 40 * (fy - my + mw));
        for (let i = 0; i < 3; i++) for (let y = my + 2; y < fy - 2; y++) {
          const x = mx + 2 + (d - (y - my) + i * 2);
          if (x >= mx + 2 && x < mx + mw - 2) px(c, x, y, i === 1 ? '#ffffff' : '#e8fbff');
        }
      }
      // brillitos sobre los estantes
      const cw = Math.max(13, Math.round(W * 0.21)), sx0 = cw + 4, sx1 = mx - 4;
      for (let i = 0; i < 4; i++) {
        const ph = (T + i * 47) % 120; if (ph > 18 || sx1 - sx0 < 10) continue;
        const x = sx0 + 3 + (i * 17) % Math.max(1, sx1 - sx0 - 6), y = Math.round(fy * (i % 2 ? 0.52 : 0.27)) - 6 - (i % 3);
        const s = ph < 6 || ph > 12 ? 1 : 2;
        px(c, x, y, '#ffffff'); if (s > 1) { px(c, x - 1, y, '#fff08c'); px(c, x + 1, y, '#fff08c'); px(c, x, y - 1, '#fff08c'); px(c, x, y + 1, '#fff08c'); }
      }
    },
    platform(c, cx, gy, T, W) {
      // tarima redonda de terciopelo para probarse el disfraz
      const w = Math.min(50, W - 8), x0 = Math.round(cx - w / 2);
      const ins = [3, 1, 0, 0, 0, 1, 2];
      ins.forEach((d, i) => rect(c, x0 + d - 1, gy - 1 + i, w - 2 * d + 2, 1, OUTLINE));
      [[2, '#ffd34a'], [0, '#c02848'], [0, '#a01c3c'], [0, '#d8a84a'], [1, '#a8782a']].forEach(([d, col], i) => rect(c, x0 + d + (i === 0 ? 1 : 0), gy + i, w - 2 * d - (i === 0 ? 2 : 0), 1, col));
      for (let x = x0 + 4; x < x0 + w - 4; x += 6) px(c, x, gy + 3, (T >> 4) % 2 ? '#fff08c' : '#ffd34a');   // bombillitas
    },
  };

  // ---------- vista previa animada ----------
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
    drawSelectScene(c, SHOP, frame, W, H, gy, () => {
      const pt = tinyPetOf(o);                                     // la mascota sigue al TinyME (detrás)
      if (pt && pose === 'win' && pt.def.burlaLoop) {                 // con ¡TA-DÁ!, la que despega en círculo (Cohetín) lo hace aquí también
        const k = frame % 90, a = k * 0.16 - Math.PI / 2;
        tinyDrawPet(c, pt.def, pt.C, Math.round(W / 2 + Math.cos(a) * 20), Math.round(gy - 30 + Math.sin(a) * 12), Math.sin(a) > 0 ? -1 : 1, frame, false,
          { cf: { x: Math.round(W / 2), y: gy - 42, t: k, seed: 0 } });
      } else if (pt) tinyDrawPet(c, pt.def, pt.C, Math.round(W / 2 - 17), pt.def.fly ? gy - 30 + Math.round(Math.sin(frame * 0.08) * 3) : gy, 1, frame, pose === 'run');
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
  // miniaturas para la pantalla de logros (y su aviso)
  function thumbOf(slot, id, v, big) {
    if (slot === 'pet') { const cv = thumb('pet:' + id + ':' + v, outfitWith('pet', id, v)); return copyCv(cv); }
    return copyCv(thumb(slot + ':' + id + ':' + v, outfitWith(slot, id, v), slot === 'head' || slot === 'face'));
  }
  function thumbOfSet(set) { return copyCv(thumb('set:' + TINY_SETS.indexOf(set), tinyApplySet(TINY_EMPTY(), set))); }
  return { open, tick, cycleTab, cycleVar, usePad, thumbOf, thumbOfSet };
})();
