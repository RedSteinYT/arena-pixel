'use strict';
// ============================================================
//  CÓDIGOS SECRETOS (contenido extra, aparte de los logros: ninguno afecta al otro)
// ------------------------------------------------------------
//  · Se canjean con el botón del regalo, junto al volumen de la portada (js/codigos.js).
//  · Cada código desbloquea piezas del TinyME con def.code = id del código. Hasta canjearlo,
//    la pieza sale con candado en el editor y no se puede cargar con un código de disfraz;
//    en línea, en cambio, TODOS la ven (como las de los logros).
//  · En el código fuente solo está la huella (hash) de cada código, no el código en sí:
//    así no se descubren leyendo el juego. Se escribe sin importar mayúsculas, espacios ni guiones.
//  · ¡Los id de las piezas son PERMANENTES!
// ============================================================
const Codigos = (() => {
  const KEY = 'arenaPixel.codigos';
  let D = { got: {} };
  try { const s = JSON.parse(localStorage.getItem(KEY)); if (s && s.got) D = s; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(D)); } catch (e) {} };
  // a mayúsculas, sin tildes (la Ñ se queda) y sin espacios, guiones ni nada que no sea letra o número
  const norm = s => String(s || '').toUpperCase().normalize('NFD').replace(/N\u0303/g, 'Ñ').replace(/[\u0300-\u036f]/g, '').replace(/[^A-Z0-9Ñ]/g, '');
  // cyrb53: huella de 53 bits del código ya normalizado
  function hash(str, seed = 0x41504958) {
    let h1 = 0xdeadbeef ^ seed, h2 = 0x41c6ce57 ^ seed;
    for (let i = 0, ch; i < str.length; i++) { ch = str.charCodeAt(i); h1 = Math.imul(h1 ^ ch, 2654435761); h2 = Math.imul(h2 ^ ch, 1597334677); }
    h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507); h1 ^= Math.imul(h2 ^ (h2 >>> 13), 3266489909);
    h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507); h2 ^= Math.imul(h1 ^ (h1 >>> 13), 3266489909);
    return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(36);
  }
  // los códigos: { id (para las piezas), h (huella, o varias si tiene otras formas de escribirse), name (lo que se muestra al canjearlo) }
  // (máximo 16 letras: lo que cabe en el teclado en pantalla)
  const LIST = [
    { id: 'v1', h: '247dw2bvi62', name: 'V1 Update' },                    // la primera actualización oficial (escondido en el README)
    // homenajes a los youtubers de la infancia de RedStein (js/characters/tinyme_homenajes.js)
    { id: 'german', h: ['nju3a7cdml', '1rgly2ru6s9', 'eetsfak3jn'], name: 'Germán Garmendia' },
    { id: 'mike', h: '64nqeugbpy', name: 'Mikecrack' },
    { id: 'beast', h: 'yd0xj471o2', name: 'MrBeast' },
    { id: 'topm', h: '18qp2xu9ft8', name: 'Top Manías' },
    { id: 'bio', h: '1q0gv5dz0ct', name: 'Biología desde Cero' },
    { id: 'dross', h: ['1wfq04woyvj', 'n3hassf0s0'], name: 'Dross' },
    { id: 'bananero', h: ['9gofuwtmk7', 'cm92plb8c'], name: 'El Bananero' },
    { id: 'fernan', h: 'qhd6mrg9sl', name: 'Fernanfloo' },
    { id: 'aquino', h: 'aashtbagqi', name: 'Aquino' },
    { id: 'bobi', h: '1fmnb1rwm3g', name: 'BobiCraft' },
  ];
  const BY = Object.fromEntries(LIST.map(c => [c.id, c]));
  // → { err: 'vacio' | 'malo' }  ó  { c, again }
  function redeem(txt) {
    const n = norm(txt); if (!n) return { err: 'vacio' };
    const hn = hash(n), c = LIST.find(x => [].concat(x.h).includes(hn)); if (!c) return { err: 'malo' };
    const again = !!D.got[c.id];
    if (!again) { D.got[c.id] = Date.now(); save(); }
    return { c, again };
  }
  const has = id => !!D.got[id];
  function piecesOf(id) {
    const out = [];
    for (const s of TINY_SLOTS) for (const iid of TINY_ITEM_ORDER[s]) { const d = TINY_ITEMS[s][iid]; if (d.code === id) out.push({ slot: s, id: iid, def: d }); }
    return out;
  }
  const setsOf = id => TINY_SETS.filter(s => s.code === id);
  return { has, redeem, piecesOf, setsOf, norm, get: id => BY[id], list: LIST,
    _test: { data: () => D, hash, reset() { D.got = {}; save(); } } };
})();

// ============================================================
//  Las piezas de los códigos
// ============================================================
(() => {
  const P = TP, X = TX;
  const animOf = Pp => (Pp && Pp.f && Pp.f.animT) || 0;
  const curT = () => (TINY_CUR.f && TINY_CUR.f.animT) || 0;
  const runOf = Pp => (Pp && Pp.f ? Math.min(4, Math.round(Math.abs(Pp.f.vx || 0))) : 0);
  const stamp = (c, rows, x, y, C) => tinyStamp(c, rows, x, y, C);
  const piece = (slot, id, name, code, vars, def) => tinyItem(slot, Object.assign({ id, name, vars, code }, def));
  // destello de premio (igual que los de los logros)
  function glint(c, x, y, T, seed) {
    const ph = (T + seed * 53) % 140; if (ph >= 9) return;
    px(c, x, y, '#ffffff');
    if (ph >= 2 && ph <= 6) { px(c, x - 1, y, '#fff6c8'); px(c, x + 1, y, '#fff6c8'); px(c, x, y - 1, '#fff6c8'); px(c, x, y + 1, '#fff6c8'); }
  }

  // ============================================================
  //  V1 UPDATE · «Fiesta de estreno» + lo del pionero
  // ============================================================
  // 🎉 Gorrito de fiesta — cono a rayas con su pompón que rebota
  piece('head', 507, 'Gorrito de fiesta', 'v1', [X(P.pink, {}), X(P.sky, {}), X(P.mint, {}), X(P.purple, {})], {
    draw(c, Pp, C) {
      const x = Pp.hd[0], y = Pp.hd[1], T = animOf(Pp), b = ((T >> 3) & 3) === 1 ? 1 : 0;
      stamp(c, [
        '...lm....',
        '...lmd...',
        '...yyY...',
        '..lmwmd..',
        '..lmmmd..',
        '.yyyyyYY.',
        '.lmwmmwd.',
        'lmmmmmmmd',
        'yyyyyyyyY',
      ], x - 4, y - 14, C);
      // pompón (rebota)
      stamp(c, ['.wW.', 'wwwW', 'wwWS', '.WS.'], x - 2, y - 17 - b, C);              // pompón esponjoso
      glint(c, x - 2, y - 9, T, 31);
    } });

  // 🎖 Insignia de pionero — estrella de oro con su cinta (para los que estuvieron desde la V1)
  piece('neck', 504, 'Insignia de pionero', 'v1', [X(P.purple, {}), X(P.red, {}), X(P.navy, {})], {
    draw(c, Pp, C) {
      const x = Pp.neck[0], y = Pp.neck[1], T = animOf(Pp);
      stamp(c, [
        'lm...dk',
        '.lm.dk.',
        '..lmd..',
        '...y...',
        '..yyy..',
        'yyywyyY',
        '.yyyyY.',
        '.yY.YY.',
      ], x - 3, y, C);
      if (((T >> 4) & 3) === 0) px(c, x, y + 5, '#fff6c8');                        // la estrella late
      glint(c, x, y + 4, T, 32);
    } });

  // 🎺 Corneta de fiesta — en la mano de adelante; cada poco se desenrolla ¡PRRRT!
  piece('hands', 503, 'Corneta de fiesta', 'v1', [X(P.pink, { e: '#ffffff' }), X(P.sky, { e: '#ffffff' }), X(P.yellow, { e: '#e8343c' })], {
    draw(c, h, s0, C, back) {
      const B = TINY_BODY;
      tinyHand(c, h[0], h[1], back ? B.d : B.l, back ? B.m : B.l);
      if (back) return;
      const T = curT(), ph = T % 80, out = ph >= 50 ? Math.min(7, (ph - 50) >> 1) : 0;
      const x = h[0] + 2, y = h[1] - 1;
      rect(c, x, y, 2, 2, '#ffd34a'); px(c, x, y, '#fff08c'); px(c, x + 1, y + 1, '#c8901e');   // la boquilla dorada
      if (!out) {                                                                     // enrollada
        stamp(c, ['.lmm.', 'lmeem', 'mmlmd', '.mdd.'], x + 2, y - 2, C);
      } else {                                                                        // ¡desenrollada!
        for (let i = 0; i < out; i++) { const cl = i % 2 ? C.e : C.m; px(c, x + 2 + i, y, cl); px(c, x + 2 + i, y + 1, i % 2 ? C.d : C.d); }
        px(c, x + 2 + out, y - 1, C.l); px(c, x + 2 + out, y, C.m); px(c, x + 3 + out, y, C.l);   // la puntita que se riza
        if (out >= 6) { px(c, x + 10, y - 3, '#ffffff'); px(c, x + 11, y - 1, '#ffd34a'); px(c, x + 10, y + 2, '#ffffff'); }  // ¡prrrt!
      }
      glint(c, x + 1, y, T, 33);
    } });

  // 🎈 Globos de fiesta — tres globos atados a la espalda que se mecen
  const BAL = [
    [['#ff9a8a', '#e8343c', '#a81c30'], ['#fff08c', '#ffd34a', '#c8901e'], ['#8ac8ff', '#3a7ad8', '#1e3c8c']],
    [['#ffd0e8', '#ff8ab0', '#c8507a'], ['#c8ffd8', '#5ee08a', '#2a8a4a'], ['#e0c8ff', '#a878f0', '#6a3ac8']],
    [['#ffffff', '#d4daea', '#9aa4c0'], ['#fff6b0', '#ffd34a', '#d0901c'], ['#ffffff', '#d4daea', '#9aa4c0']],
  ];
  piece('back', 506, 'Globos de fiesta', 'v1', [tpal('#ffffff', '#e6e8f3', '#9296b8', '#5d6080', { bal: 0 }), tpal('#ffffff', '#e6e8f3', '#9296b8', '#5d6080', { bal: 1 }), tpal('#ffffff', '#e6e8f3', '#9296b8', '#5d6080', { bal: 2 })], {
    behind(c, Pp, C) {
      const T = animOf(Pp), run = runOf(Pp), hx = Pp.hd[0], hy = Pp.hd[1];
      const ax = Pp.neck[0] - 3, ay = Pp.neck[1] + 2;                                // el nudo, en la espalda
      const S = BAL[C.bal || 0];
      const spots = [[-11, -13, 0], [-6, -18, 1], [-15, -8, 2]];
      const pos = spots.map(([dx, dy, i]) => [hx + dx - run + Math.round(Math.sin(T * 0.06 + i * 2.1) * 1.4), hy + dy + Math.round(Math.sin(T * 0.045 + i * 1.3))]);
      pos.forEach(([bx, by]) => pline(c, ax, ay, bx, by + 6, 1, C.m));             // los hilos
      pos.forEach(([bx, by], i) => {
        const [l, m, d] = S[i];
        stamp(c, ['.lmm.', 'lwmmd', 'lmmmd', 'lmmmd', '.mmd.', '..d..'], bx - 2, by, { l, m, d });
      });
      glint(c, pos[1][0] - 1, pos[1][1] + 1, T, 34);
    },
    front(c, Pp, C) { px(c, Pp.neck[0] - 2, Pp.neck[1] + 2, C.d); } });

  // 🌌 Capa de pionero — morada, con estrellas doradas bordadas y broche de estrella
  const capa = TW.cape({ len: 7, collar: 'y', clasp: 'w', trim: 'y', trimH: 0, pat: (i, r, w, n) => {
    if (r >= n) return 'y';
    if (i === 0 || i === w - 1 || r === 0) return null;
    if (((r * 7 + i * 3) % 11) === 0 && r < n - 1) return 'y';
    if (((r * 5 + i * 9) % 23) === 0) return 'w';
    return null;
  } });
  piece('back', 507, 'Capa de pionero', 'v1', [X(tpal('#b48aff', '#6a3ac8', '#43208a', '#24104e'), {}), X(tpal('#7a9af0', '#2e4aa8', '#1e3070', '#121c48'), {}), X(tpal('#5e5878', '#2e2848', '#1c1832', '#0e0a1e'), {})], {
    behind(c, Pp, C) { capa.behind(c, Pp, C); glint(c, Pp.neck[0] - 4, Pp.neck[1] + 5, animOf(Pp), 35); },
    front(c, Pp, C) { capa.front(c, Pp, C); px(c, Pp.neck[0] + 2, Pp.neck[1], '#ffd34a'); px(c, Pp.neck[0] + 2, Pp.neck[1] + 2, '#ffd34a'); },
  });

  // 🚀 Cohetín — un cohetito con carita que echa chispas; con tu burla ¡despega en círculo y suelta confeti!
  const CONF = ['#e8343c', '#ffd34a', '#5ee08a', '#3a7ad8', '#ff8ab0', '#ffffff', '#a878f0'];
  tinyItem('pet', { id: 505, name: 'Cohetín', code: 'v1', fly: true, spd: 2, burlaLoop: true,
    vars: [X(tpal('#ffffff', '#e6e8f3', '#9aa4c0', '#5e6880'), { e: '#3a7ad8', f: '#e8343c', F: '#9c1a30' }),
           X(tpal('#fff6b0', '#ffd34a', '#d0901c', '#7a4a0c'), { e: '#3a7ad8', f: '#e8343c', F: '#9c1a30' }),
           X(tpal('#c8f0ff', '#7ab8ff', '#3a7ad8', '#1e3c8c'), { e: '#ffd34a', f: '#ff8ab0', F: '#c8507a' })],
    frames: [[
      '..ff.........',
      '..fFlllllff..',
      '...lmmmeemff.',
      '...lmmewkmfff',
      '...lmmeeemfff',
      '...dmmmeemff.',
      '..fFdddddff..',
      '..ff.........',
    ], [
      '.ff..........',
      '..fFlllllff..',
      '...lmmmeemff.',
      '...lmmewkmfff',
      '...lmmeeemfff',
      '...dmmmeemff.',
      '..fFdddddff..',
      '.ff..........',
    ]],
    fxBack(c, x, y, dir, t) {                                                       // el fuego del motor
      const fx = x - dir * 7, k = (t >> 1) & 3;
      px(c, fx, y, '#ffffff'); px(c, fx, y + 1, '#ffffff');
      px(c, fx - dir, y, '#ffd34a'); px(c, fx - dir, y + 1, '#ffd34a');
      px(c, fx - dir * 2, y + (k & 1), '#ff7a2a'); if (k > 1) px(c, fx - dir * 3, y + 1 - (k & 1), '#e8343c');
    },
    fx(c, x, y, dir, t, C, st) {
      const ph = (t + 17) % 60; if (ph < 6) { px(c, x + 4 * dir, y - 6, '#ffffff'); if (ph > 1 && ph < 5) { px(c, x + 3 * dir, y - 6, '#fff6b0'); px(c, x + 5 * dir, y - 6, '#fff6b0'); px(c, x + 4 * dir, y - 7, '#fff6b0'); px(c, x + 4 * dir, y - 5, '#fff6b0'); } }
      // confeti de la burla
      const cf = st && st.cf; if (!cf || cf.t > 70) return;
      for (let i = 0; i < 22; i++) {
        const an = i * 2.399 + cf.seed, sp = 1.1 + (i % 5) * 0.32, k = cf.t, d = sp * 15 * (1 - Math.pow(0.92, k));   // se abre y frena
        const dx = Math.cos(an) * d, dy = Math.sin(an) * d * 0.8 - 6 * (1 - Math.pow(0.9, k)) + k * k * 0.006;           // y luego cae despacio
        const X0 = Math.round(cf.x + dx), Y0 = Math.round(cf.y + dy), col = CONF[i % CONF.length];
        if (k > 55 && (i + k) % 3 === 0) continue;                               // se van apagando
        if ((i + (k >> 2)) & 1) rect(c, X0, Y0, 2, 1, col); else rect(c, X0, Y0, 1, 2, col);
      }
    },
  });

  // ============================================================
  //  CONJUNTOS DE LOS CÓDIGOS
  // ============================================================
  tinySet({ name: 'Fiesta de estreno', code: 'v1', items: { head: [507, 0], hands: [503, 0], back: [506, 0], pet: [505, 0] } });
})();
