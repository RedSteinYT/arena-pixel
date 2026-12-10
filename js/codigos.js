'use strict';
// ============================================================
//  CÓDIGOS SECRETOS · la parte de la pantalla
//  · El botón del regalo, junto al volumen (solo en la portada).
//  · Se escribe con el teclado en pantalla del nombre (NickKb), que también acepta el teclado
//    de la compu. Los códigos y sus piezas: js/characters/tinyme_codigos.js
//  · Si es bueno: la ventana de «¡CÓDIGO CANJEADO!» con todo lo que trae, y confeti.
// ============================================================
const CodigosUI = (() => {
  const $ = id => document.getElementById(id);
  let open = false, raf = 0;

  // ---------- el botón ----------
  const item = document.createElement('div'); item.className = 'volItem codeItem';
  item.innerHTML = '<div class="volPop"><small>CANJEAR CÓDIGO</small></div><button id="bCode" class="sndBtn" aria-label="Canjear un código secreto" data-l="bLogros"><i class="icoGift"></i></button>';
  $('volDock').prepend(item);
  document.body.dataset.scr = document.body.dataset.scr || 'title';

  const KB = {
    title: 'CÓDIGO SECRETO', max: 16, caps: true, init: () => '', back: 'bCode',
    ok(t) {
      const r = Codigos.redeem(t);
      if (r.err === 'vacio') return { text: 'Escribe un código', bad: true };
      if (r.err) { try { Sfx.brk(); } catch (e) {} return { text: 'Ese código no existe', bad: true }; }
      if (r.again) return { text: '¡Ya canjeaste este código! Sus piezas ya son tuyas', bad: false };
      KB.after = () => win(r.c);
      return true;
    },
  };
  $('bCode').onclick = e => { e.stopPropagation(); if (screen !== 'title') return; Sfx.unlock && Sfx.unlock(); NickKb.open(KB); };

  // ---------- ¡código canjeado! ----------
  const SLOT = TINY_SLOT_NAMES;
  function win(c) {
    $('cwName').textContent = c.name.toUpperCase();
    const L = $('cwList'); L.innerHTML = '';
    const add = (cv, name, kind, set, k) => {
      const d = document.createElement('div'); d.className = 'cwItem' + (set ? ' set' : ''); d.style.animationDelay = (0.25 + k * 0.12) + 's';
      if (cv) d.appendChild(cv);
      const b = document.createElement('b'); b.textContent = name; const s = document.createElement('small'); s.textContent = kind;
      d.append(b, s); L.appendChild(d);
    };
    let k = 0;
    for (const set of Codigos.setsOf(c.id)) add(TinyEdit.thumbOfSet(set), set.name, 'Conjunto', true, k++);
    for (const p of Codigos.piecesOf(c.id)) add(TinyEdit.thumbOf(p.slot, p.id, 0, false), p.def.name, SLOT[p.slot], false, k++);
    $('codeWin').classList.add('on'); open = true;
    try { Sfx.logro(3); } catch (e) {}
    Nav.set($('cwTiny'));
    confetti();
  }
  function close(toTiny) {
    if (!open) return;
    open = false; $('codeWin').classList.remove('on'); cancelAnimationFrame(raf);
    Sfx.blip();
    if (toTiny) TinyEdit.open(); else Nav.set($('bCode'));
  }
  $('cwOk').onclick = () => close(false);
  $('cwTiny').onclick = () => close(true);

  // confeti de pixel art que cae detrás de las piezas
  function confetti() {
    const cv = $('cwFx'), c = cv.getContext('2d'), W = cv.width, H = cv.height;
    const COL = ['#e8343c', '#ffd34a', '#5ee08a', '#3a7ad8', '#ff7ac8', '#ffffff', '#a878f0', '#46e6d4'];
    const P = [];
    for (let i = 0; i < 70; i++) P.push({ x: W / 2 + (Math.random() - 0.5) * 40, y: H * 0.55, vx: (Math.random() - 0.5) * 5, vy: -2.5 - Math.random() * 3.5, c: COL[i % COL.length], t: Math.random() * 10 | 0 });
    let f = 0;
    const step = () => {
      c.clearRect(0, 0, W, H); f++;
      for (const p of P) {
        p.vy += 0.08; p.vx *= 0.985; p.x += p.vx; p.y += Math.min(p.vy, 1.4); p.t++;
        if (p.y > H + 4) { p.y = -4; p.x = Math.random() * W; p.vy = 0.5; p.vx = (Math.random() - 0.5) * 0.8; }
        c.fillStyle = p.c;
        if ((p.t >> 3) & 1) c.fillRect(Math.round(p.x), Math.round(p.y), 2, 1); else c.fillRect(Math.round(p.x), Math.round(p.y), 1, 2);
      }
      if (open) raf = requestAnimationFrame(step);
    };
    cancelAnimationFrame(raf); raf = requestAnimationFrame(step);
  }

  return { isOpen: () => open, close: () => close(false), win };
})();
