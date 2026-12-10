'use strict';
// ============================================================
//  TinyME · RECOMPENSAS DE LOS LOGROS (js/logros.js)
// ------------------------------------------------------------
//  · Cada pieza lleva reward: el id del logro que la da. Hasta tenerlo sale con candado en
//    el editor y no se puede cargar con un código; en línea, en cambio, TODOS la ven
//    (el código del disfraz viaja con la pelea).
//  · Para que se note que son de premio: materiales propios (rubí, piedra de la torre, oro,
//    fuego, neón), casi todas se mueven, y todas tienen un DESTELLO: cada poco una
//    estrellita blanca cruza la pieza. Nada de esto usa Math.random (todas las pantallas
//    ven lo mismo: el tiempo sale de animT).
//  · ¡Los id son PERMANENTES! (los premios empiezan en el 500 de cada ranura)
// ============================================================
(() => {
  const P = TP, X = TX, lineEach = tinyLineEach;
  const animOf = Pp => (Pp && Pp.f && Pp.f.animT) || 0;
  const curT = () => (TINY_CUR.f && TINY_CUR.f.animT) || 0;
  const runOf = Pp => (Pp && Pp.f ? Math.min(4, Math.round(Math.abs(Pp.f.vx || 0))) : 0);
  const RUBY = tpal('#ffc0d0', '#ff3a5e', '#c0183a', '#6a0a22');
  const STONE = tpal('#d4cee0', '#9c94b2', '#686082', '#3c3556', { e: '#8ad860', E: '#3e8a34', f: '#ffd060', F: '#ff6a1a' });
  const GOLDP = tpal('#fff6b0', '#ffd34a', '#d0901c', '#7a4a0c');
  const prize = (slot, id, name, reward, vars, def) => tinyItem(slot, Object.assign({ id, name, vars, reward }, def));

  // DESTELLO de premio: cada ~2.3 s una estrellita en (x, y). seed: para que no brillen todas a la vez
  function glint(c, x, y, T, seed) {
    const ph = (T + seed * 53) % 140; if (ph >= 9) return;
    px(c, x, y, '#ffffff');
    if (ph >= 2 && ph <= 6) { px(c, x - 1, y, '#fff6c8'); px(c, x + 1, y, '#fff6c8'); px(c, x, y - 1, '#fff6c8'); px(c, x, y + 1, '#fff6c8'); }
  }
  const shade = (hex, k) => { const [r, g, b] = hexRgb(hex); return 'rgb(' + Math.min(255, Math.round(r * k)) + ',' + Math.min(255, Math.round(g * k)) + ',' + Math.min(255, Math.round(b * k)) + ')'; };
  // matriz con letras de colores fijos extra (a mano)
  const stamp = (c, rows, x, y, C) => tinyStamp(c, rows, x, y, C);

  // ============================================================
  //  CABEZA
  // ============================================================
  // 🎓 Birrete de graduado — la borla dorada se balancea (y vuela hacia atrás al correr)
  prize('head', 500, 'Birrete de graduado', 'graduado', [tpal('#5e5878', '#2e2848', '#1c1832', '#0e0a1e'), tpal('#d06a88', '#8a1c3c', '#5e0e26', '#3a0616'), tpal('#7a9af0', '#2e4aa8', '#1e3070', '#121c48')], {
    draw(c, Pp, C) {
      const x = Pp.hd[0], y = Pp.hd[1], T = animOf(Pp);
      stamp(c, [
        '..llllllmmmmmd.',
        'kdddddddddddddk',
        '...lmmmmmmmd...',
        '...lmmmmmmmd...',
        '...kdddddddk...',
      ], x - 7, y - 9, C);
      const sw = runOf(Pp) > 1 ? -1 : ((T >> 4) & 1);
      px(c, x - 1, y - 9, '#c8901e'); px(c, x, y - 9, '#ffd34a');
      for (let i = 1; i <= 6; i++) px(c, x + i, y - 9, i % 2 ? '#ffd34a' : '#fff08c');
      const tx = x + 7 + sw;
      px(c, x + 7, y - 8, '#ffd34a'); px(c, tx, y - 7, '#ffd34a'); px(c, tx, y - 6, '#c8901e');
      rect(c, tx - 1, y - 5, 3, 1, '#ffd34a'); px(c, tx - 1, y - 5, '#fff08c'); rect(c, tx - 1, y - 4, 3, 1, '#c8901e'); px(c, tx, y - 3, '#c8901e');
      glint(c, tx, y - 5, T, 1);
    } });

  // 🎌 Cinta de duelista — dos colas largas que ondean al viento
  prize('head', 501, 'Cinta de duelista', 'duelista', [X(P.red, {}), X(P.blue, {}), X(P.black, {})], {
    draw(c, Pp, C) {
      const x = Pp.hd[0], y = Pp.hd[1], T = animOf(Pp), run = runOf(Pp);
      // las colas (detrás, desde el nudo)
      for (const [len, dy, ph] of [[8, 0, 0], [6, 1, 2]]) {
        for (let i = 1; i <= len; i++) {
          const k = i / len, wv = Math.round(Math.sin(T * 0.18 - i * 0.9 + ph) * (0.6 + k));
          const tx = x - 6 - Math.round(i * (0.75 + run * 0.07)), ty = y - 2 + dy + Math.round(i * (0.55 - run * 0.1)) + wv;
          px(c, tx, ty, i === len ? C.k : i % 3 === 0 ? C.l : dy ? C.d : C.m);
        }
      }
      rect(c, x - 7, y - 3, 2, 2, C.d); px(c, x - 7, y - 3, C.m);                 // nudo
      rect(c, x - 4, y - 3, 9, 1, C.l); rect(c, x - 5, y - 2, 11, 1, C.m); px(c, x + 5, y - 2, C.d);
      rect(c, x + 2, y - 3, 3, 2, '#ffd34a'); px(c, x + 4, y - 2, '#c8901e'); px(c, x + 3, y - 3, '#fff6b0');   // placa dorada
      glint(c, x + 3, y - 3, T, 2);
    } });

  // 🌿 Laureles de campeón — corona de hojas de oro con su baya de rubí
  prize('head', 502, 'Laureles de campeón', 'campeon', [GOLDP, X(tpal('#c8f0a0', '#6ac04a', '#3a8a34', '#1e5020'), {})], {
    draw(c, Pp, C) {
      const x = Pp.hd[0], y = Pp.hd[1], T = animOf(Pp);
      const arc = [[-6, -1], [-6, -2], [-5, -3], [-4, -4], [-3, -5], [-2, -6], [-1, -6], [0, -6], [1, -6], [2, -6], [3, -5], [4, -4], [5, -3]];
      arc.forEach(([dx, dy], i) => {
        px(c, x + dx, y + dy, C.d);                                              // rama
        const nx = Math.sign(dx) || 0, ny = dy <= -5 ? -1 : 0;
        if (i % 2 === 0) { px(c, x + dx + (nx || -1) * (dx > 0 ? 0 : 1) - (dx > 0 ? 1 : 0), y + dy - 1 + (ny ? 0 : 0), C.m); px(c, x + dx + (dx > 0 ? -1 : -1), y + dy - 1 + ny, C.l); }
        else { px(c, x + dx + (dx >= 0 ? 0 : 1), y + dy + 1, C.m); }
      });
      px(c, x + 5, y - 2, '#e8343c'); px(c, x + 6, y - 2, '#9c1a30'); px(c, x + 5, y - 3, '#ff8a9a');    // bayas de rubí
      px(c, x - 6, y, C.m); px(c, x - 7, y - 1, C.l);
      glint(c, x - 1, y - 7, T, 3);
    } });

  // 📡 Antena de señal — diadema con antena: la bolita parpadea y salen las ondas de señal
  prize('head', 503, 'Antena de señal', 'sociable', [X(P.black, { e: '#46e6d4', f: '#5ee08a' }), X(P.whiteE, { e: '#ff5ab0', f: '#ffd34a' }), X(P.red, { e: '#ffd34a', f: '#ffffff' })], {
    draw(c, Pp, C) {
      const x = Pp.hd[0], y = Pp.hd[1], T = animOf(Pp);
      lineEach([x - 5, y - 2], [x - 3, y - 5], (a, b) => px(c, a, b, C.m));        // diadema
      rect(c, x - 3, y - 6, 6, 1, C.m); px(c, x - 3, y - 6, C.l); px(c, x + 3, y - 5, C.d);
      rect(c, x - 3, y - 2, 3, 4, C.m); px(c, x - 3, y - 2, C.l); px(c, x - 1, y + 1, C.d); px(c, x - 2, y - 1, C.e);   // auricular
      rect(c, x + 1, y - 10, 1, 4, C.d); px(c, x + 1, y - 10, C.m);                // antena
      const on = (T >> 3) & 1;
      rect(c, x, y - 12, 3, 2, on ? C.e : C.f); px(c, x, y - 12, '#ffffff');
      const n = (T >> 3) % 4;                                                     // ondas: 0, 1, 2 y 3
      const arcs = [[[3, -13], [4, -12], [4, -11]], [[4, -15], [6, -14], [7, -12], [7, -11]], [[5, -17], [8, -16], [9, -14], [10, -12]]];
      for (let i = 0; i < n; i++) for (const [dx, dy] of arcs[i]) px(c, x + dx, y + dy, i === n - 1 ? '#ffffff' : C.e);
      glint(c, x + 1, y - 12, T, 4);
    } });

  // 🔥 Corona de llamas — llamas vivas sobre una corona de oro con rubíes
  const FLAMES = [
    ['..l......', '..m...l..', '.lm..lm.l', '.mdl.md.m', 'mddmmddmd', 'dkddkddkd'],
    ['......l..', '.l....m..', '.ml..lmd.', 'lmd.lmdm.', 'mddmmddmm', 'dkddkddkd'],
    ['....l....', '...lm..l.', 'l..md.lm.', 'm.lmd.md.', 'mmddmmddm', 'dkddkddkd'],
  ];
  prize('head', 504, 'Corona de llamas', 'racha', [tpal('#fff6b0', '#ffb020', '#ff5a1a', '#c0281a'), tpal('#e8ffff', '#6ae0ff', '#2a8aff', '#1a3ab0'), tpal('#ffe8ff', '#e070ff', '#a030e0', '#5a1aa0')], {
    draw(c, Pp, C) {
      const x = Pp.hd[0], y = Pp.hd[1], T = animOf(Pp);
      stamp(c, FLAMES[(T >> 2) % 3], x - 4, y - 11, C);
      stamp(c, ['yyywyyyyy', 'YyrYyYryY'], x - 4, y - 5, C);
      px(c, x - 4, y - 5, '#c8901e');
      glint(c, x + 2, y - 5, T, 5);
    } });

  // 🗿 Yelmo de gárgola (conjunto Guardián de la Torre) — piedra con musgo, cuernos y ojos encendidos
  prize('head', 505, 'Yelmo de gárgola', 'senor', [STONE], {
    tapaCara: true,
    draw(c, Pp, C) {
      const x = Pp.hd[0], y = Pp.hd[1], T = animOf(Pp), fl = (T >> 3) & 1;
      stamp(c, [
        'kk...........',
        'lmk..........',
        '.lmk.eeE.....',
        '..lmeeEEEk...',
        '..lmmmmmmmk..',
        '.lmmmdmmmmmk.',
        '.lmmmmmmmmmdk',
        '.lmmmdmd' + (fl ? 'fFfF' : 'FfFf') + 'k',
        '.lmmmmmdkkkkk',
        '.lmmmmmmmwmwk',
        '.lmdmmmmmmddk',
        '..ldmmmmdddk.',
        '...kddddddk..',
      ], x - 6, y - 8, C);
      glint(c, x - 6, y - 8, T, 6);
    } });

  // 👑 Corona de rubí (conjunto Dios de Rubí) — flota sobre la cabeza y sube y baja
  prize('head', 506, 'Corona de rubí', 'dios', [RUBY], {
    draw(c, Pp, C) {
      const x = Pp.hd[0], y = Pp.hd[1], T = animOf(Pp), b = (T >> 4) & 1;
      const y0 = y - 14 - b;
      stamp(c, [
        '.....l.....',
        '....lmd....',
        '.l..lmd..l.',
        'lmd.ymy.lmd',
        'yyyyywyyyyy',
        'YmyyYmYyymY',
        '.YYYYYYYYY.',
      ], x - 5, y0, C);
      const a = T * 0.08;                                                          // chispas de rubí que giran
      for (let i = 0; i < 2; i++) { const an = a + i * Math.PI; px(c, x + Math.round(Math.cos(an) * 7), y0 + 4 + Math.round(Math.sin(an) * 2), i ? C.l : '#ffffff'); }
      glint(c, x, y0 + 1, T, 7);
    } });

  // ============================================================
  //  CARA
  // ============================================================
  // 🎭 Máscara del caos — antifaz de cuatro colores (los de los 4 jugadores) que giran
  const CHAOS = ['#ff4a4a', '#3d7ef2', '#5ee08a', '#ffd34a'];
  prize('face', 500, 'Máscara del caos', 'caos', [tpal('#5a5470', '#3a3450', '#24203a', '#141026')], {
    draw(c, Pp, C) {
      const x = Pp.hd[0], y = Pp.hd[1], T = animOf(Pp), r = (T >> 4) % 4;
      const col = i => CHAOS[(i + r) % 4];
      const M = ['......A..B..', 'kkAAAAABBBBk', 'kAAAAkkBkkCk', '.kDDDDDCCCCk', '..kkkk.kkkk.'];   // antifaz: cuernitos, cuatro colores y los ojos
      for (let j = 0; j < M.length; j++) for (let i = 0; i < M[j].length; i++) {
        const ch = M[j][i]; if (ch === '.') continue;
        const k = 'ABCD'.indexOf(ch);
        px(c, x - 6 + i, y - 4 + j, ch === 'k' ? C.k : (j === 1 && k >= 0 ? shade(col(k), 1.15) : col(k)));
      }
      px(c, x + 2, y - 2, '#ffffff'); px(c, x + 4, y - 2, '#ffffff');
      glint(c, x + 4, y - 3, T, 8);
    } });

  // 🕶 Gafas anti-rayo — visera con un reflejo de luz que la cruza
  prize('face', 501, 'Gafas anti-rayo', 'parada', [tpal('#fff6b0', '#ffb040', '#ff5a1a', '#24203a'), tpal('#e0ffff', '#6ae0ff', '#2a7ad8', '#24203a'), tpal('#ffd0da', '#ff4a6a', '#a81c30', '#24203a')], {
    draw(c, Pp, C) {
      const x = Pp.hd[0], y = Pp.hd[1], T = animOf(Pp);
      stamp(c, ['kk...kkkkkkk', '..kkkllmmmdk', '.....kdddddk', '......kkkkk.'], x - 5, y - 3, C);
      const s = (T % 90);                                                          // el reflejo
      if (s < 10) { const sx = x + 1 + (s >> 1); px(c, sx, y - 2, '#ffffff'); px(c, sx - 1, y - 1, '#ffffff'); }
      glint(c, x + 5, y - 3, T, 9);
    } });

  // ============================================================
  //  CUELLO
  // ============================================================
  // 🎖 Medalla de veterano
  prize('neck', 500, 'Medalla de veterano', 'veterano', [X(P.red, {}), X(P.blue, {}), X(P.green, {})], {
    draw(c, Pp, C) {
      const x = Pp.neck[0], y = Pp.neck[1], T = animOf(Pp);
      stamp(c, ['lw...wd', '.lw.wd.', '..lmd..', '..yyy..', '.yywyY.', '.yyYyY.', '..YYY..'], x - 3, y, C);
      glint(c, x, y + 4, T, 10);
    } });

  // 🧣 Pañoleta de equipo — mitad de un equipo, mitad del otro
  prize('neck', 501, 'Pañoleta de equipo', 'una', [X(P.red, { e: '#7ab8ff', f: '#3a7ad8' }), X(P.green, { e: '#fff08c', f: '#ffd34a' }), X(P.purple, { e: '#ffb070', f: '#ff7a2a' })], {
    draw(c, Pp, C) {
      const x = Pp.neck[0], y = Pp.neck[1], T = animOf(Pp);
      stamp(c, ['.lmmwfee.', 'lmmmwfffd', '.lmmwff..', '..lmwf...', '...mw....', '....w....'], x - 4, y - 1, C);
      px(c, x - 5, y - 1, C.d); px(c, x - 6, y, C.m);                              // puntas del nudo atrás
      glint(c, x, y + 1, T, 11);
    } });

  // ⏱ Reloj de bolsillo — cadena de oro y la aguja que avanza
  prize('neck', 502, 'Reloj de bolsillo', 'reloj', [GOLDP, tpal('#ffffff', '#d4daea', '#9aa4c0', '#5e6880')], {
    draw(c, Pp, C) {
      const x = Pp.neck[0], y = Pp.neck[1], T = animOf(Pp);
      lineEach([x - 3, y + 1], [x, y + 4], (a, b, i) => px(c, a, b, i % 2 ? C.d : C.l));
      const wx = x + 1, wy = y + 6;
      stamp(c, ['..l..', '.lmd.', 'lwwwd', 'mwwwd', 'mwwwk', '.dkk.'], wx - 2, wy - 3, C);
      const DIRS = [[0, -1], [1, -1], [1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1]];
      const [dx, dy] = DIRS[(T >> 3) % 8];
      px(c, wx, wy, '#24203a'); px(c, wx + dx, wy + dy, '#e8343c');
      glint(c, wx - 1, wy - 2, T, 12);
    } });

  // 🌈 Bufanda de todos los colores — una franja por luchador, y los colores corren por la cola
  const RAINBOW = ['#e8343c', '#ff7a2a', '#ffd34a', '#5ee08a', '#3ec0b0', '#3a7ad8', '#8a5ae0', '#ff8ab0', '#ffffff', '#c88a5a', '#9aa4c0'];
  prize('neck', 503, 'Bufanda de todos los colores', 'todoterreno', [tpal('#ffffff', '#d4daea', '#9aa4c0', '#5e6880')], {
    draw(c, Pp, C) {
      const x = Pp.neck[0], y = Pp.neck[1], T = animOf(Pp), run = runOf(Pp);
      const col = i => RAINBOW[((i + (T >> 3)) % RAINBOW.length + RAINBOW.length) % RAINBOW.length];
      for (let i = 0; i < 10; i++) {                                               // la cola, hacia atrás
        const k = i / 9, wv = Math.round(Math.sin(T * 0.2 - i * 0.8) * k * 1.2);
        const tx = x - 3 - Math.round(i * (0.6 + run * 0.12)), ty = y + 1 + Math.round(i * (0.7 - run * 0.14)) + wv;
        px(c, tx, ty, col(i)); px(c, tx, ty + 1, shade(col(i), 0.62));
      }
      for (let i = 0; i < 7; i++) { px(c, x - 3 + i, y, col(i + 3)); px(c, x - 3 + i, y + 1, shade(col(i + 3), 0.7)); }   // vuelta al cuello
      px(c, x + 2, y + 2, col(1)); px(c, x + 2, y + 3, col(2)); px(c, x + 3, y + 3, shade(col(2), 0.6));               // puntita delante
      glint(c, x + 1, y, T, 13);
    } });

  // ============================================================
  //  TORSO
  // ============================================================
  const mid = w => w >> 1;
  // 🧥 Chaqueta de leyenda — negra con franjas de neón y un rayo en el pecho que late
  prize('torso', 500, 'Chaqueta de leyenda', 'leyenda', [X(P.black, { e: '#46e6d4', f: '#c8fff8' }), X(P.black, { e: '#ff5ab0', f: '#ffd0f0' }), X(P.whiteE, { e: '#ffb020', f: '#fff6b0' })],
    TW.shirt({ sleeve: 0.85, cuff: 'e', pat: (i, r, w, n) => {
      if (r === 0) return i === 0 || i === w - 1 ? 'e' : 'l';
      if (r === n) return 'e';
      if (i === 1 && r < n) return 'e';
      return null;
    }, deco(c, Pp, C, rows) {
      const T = animOf(Pp), row = rows[2]; if (!row) return;
      const cx = row[0] + mid(row[2]) + 1, y0 = row[1];
      const bolt = [[1, 0], [0, 1], [1, 1], [0, 2], [-1, 3], [0, 3]];
      const lit = (T >> 3) & 1;
      for (const [dx, dy] of bolt) px(c, cx + dx, y0 + dy, lit ? C.f : C.e);
      glint(c, cx, y0 + 1, T, 14);
    } }));

  // 🛡 Peto de gladiador — bronce con abdominales marcados, faldellín de tiras y banda roja
  prize('torso', 501, 'Peto de gladiador', 'gladiador', [tpal('#ffe0a8', '#d89a50', '#a0662a', '#5e3612', { e: '#8a5a32', E: '#5a3a20', f: '#e8343c' })],
    TW.shirt({ sleeve: 0, long: 3, pat: (i, r, w, n, C, longN) => {
      if (r > n) return i % 2 ? 'E' : 'e';                                         // tiras de cuero
      if (r === n) return 'k';
      const m = mid(w);
      if (r >= 3 && i === m) return 'd';
      if ((r === 3 || r === 5) && i > 1 && i < w - 2) return 'd';
      return null;
    }, deco(c, Pp, C, rows) {
      const T = animOf(Pp);
      for (let r = 0; r < rows.length - 3; r++) { const [x0, y, w] = rows[r]; px(c, x0 + Math.min(w - 1, Math.round(r * 0.9)), y, C.f); }   // banda
      const [x0, y] = rows[0]; rect(c, x0 - 1, y, 2, 2, C.l);                         // hombrera
      glint(c, x0 + 3, rows[2] ? rows[2][1] : y, T, 15);
    } }));

  // 🗿 Armadura de piedra (Guardián de la Torre) — placas con musgo, grietas y una runa encendida
  prize('torso', 502, 'Armadura de piedra', 'senor', [STONE],
    TW.shirt({ sleeve: 0.5, sleeveW: 3, cuff: 'd', pat: (i, r, w, n) => {
      if (r === 0) return i % 3 === 1 ? 'E' : 'e';
      if (r === 1 && i % 4 === 0) return 'E';
      if (r === n) return 'k';
      if (r === 4 && i > 0 && i < w - 1) return 'd';
      if (i === 2 && r > 4 && r < n) return 'd';
      return null;
    }, deco(c, Pp, C, rows) {
      const T = animOf(Pp), row = rows[2]; if (!row) return;
      const cx = row[0] + mid(row[2]) + 1, y0 = row[1], hot = (T >> 4) & 1;
      px(c, cx, y0, hot ? C.f : C.F); px(c, cx - 1, y0 + 1, C.F); px(c, cx + 1, y0 + 1, C.F); px(c, cx, y0 + 1, hot ? '#ffffff' : C.f); px(c, cx, y0 + 2, C.F);
      glint(c, cx, y0 + 1, T, 16);
    } }));

  // 💎 Armadura de rubí (Dios de Rubí) — facetas de rubí con ribetes de oro
  prize('torso', 503, 'Armadura de rubí', 'dios', [RUBY],
    TW.shirt({ sleeve: 0.5, sleeveW: 3, cuff: 'l', pat: (i, r, w, n) => {
      if (r === 0 || r === n) return 'y';
      const m = mid(w);
      if (i === m && r < n) return r === 3 ? 'w' : 'y';
      if ((i + r) % 4 === 0) return 'l';
      if ((i - r + 40) % 5 === 0) return 'd';
      return null;
    }, deco(c, Pp, C, rows) {
      const T = animOf(Pp), r = rows[3] || rows[0];
      const k = (T >> 2) % 14;                                                      // un brillo baja por las facetas
      const rr = rows[Math.min(rows.length - 2, k)]; if (rr && k < rows.length - 1) px(c, rr[0] + 1 + (k % 3), rr[1], '#ffffff');
      glint(c, r[0] + mid(r[2]), r[1], T, 17);
    } }));

  // ============================================================
  //  MANOS
  // ============================================================
  // 💎 Guantes de rubí — la gema del dorso late
  prize('hands', 500, 'Guantes de rubí', 'ults', [X(RUBY, { e: '#ffd34a' })], TW.glove({ cuff: 2, cuffCol: 'e', deco: (c, h, C) => {
    const T = curT(), on = (T >> 3) & 1;
    px(c, h[0], h[1], on ? '#ffffff' : C.l);
    glint(c, h[0] - 1, h[1] - 1, T, 18);
  } }));
  // 🗿 Garras de piedra (Guardián de la Torre)
  prize('hands', 501, 'Garras de piedra', 'senor', [STONE], TW.glove({ big: true, cuff: 3, cuffCol: 'd', deco: (c, h, C, s0) => {
    const dx = h[0] - s0[0], dy = h[1] - s0[1], L = Math.max(1, Math.hypot(dx, dy)), ux = dx / L, uy = dy / L;
    for (const o of [-1, 0, 1]) px(c, Math.round(h[0] + ux * 3 - uy * o * 1.5), Math.round(h[1] + uy * 3 + ux * o * 1.5), '#fff4e0');
    px(c, h[0] - 1, h[1] - 2, C.e);
  } }));
  // 💎 Guanteletes de rubí (Dios de Rubí)
  prize('hands', 502, 'Guanteletes de rubí', 'dios', [X(RUBY, { e: '#ffd34a' })], TW.glove({ big: true, cuff: 3, cuffCol: 'e', deco: (c, h, C) => {
    const T = curT(); px(c, h[0] - 1, h[1] - 1, '#ffffff'); px(c, h[0], h[1], C.l);
    glint(c, h[0] + 1, h[1] - 2, T, 19);
  } }));

  // ============================================================
  //  PIERNAS
  // ============================================================
  prize('legs', 500, 'Grebas de piedra', 'senor', [STONE], TW.pants({ len: 0.85, w: 3, cuff: 'k', pat: (i, r) => (r === 0 ? (i % 2 ? 'E' : 'e') : null),
    legDeco: (c, a, b, C) => { const k = [Math.round((a[0] + b[0]) / 2), Math.round((a[1] + b[1]) / 2)]; rect(c, k[0] - 1, k[1] - 1, 2, 2, C.l); px(c, k[0], k[1], C.d); } }));
  prize('legs', 501, 'Grebas de rubí', 'dios', [RUBY], TW.pants({ len: 0.85, w: 3, cuff: 'y', pat: (i, r) => (r === 0 ? (i === 3 ? 'w' : 'y') : null),
    legDeco: (c, a, b, C) => { const k = [Math.round((a[0] + b[0]) / 2), Math.round((a[1] + b[1]) / 2)]; rect(c, k[0] - 1, k[1] - 1, 2, 2, '#ffd34a'); px(c, k[0] - 1, k[1] - 1, '#fff6b0'); } }));

  // ============================================================
  //  PIES
  // ============================================================
  // ⚡ Botas de tormenta — con su rayo y una chispa que salta de vez en cuando
  prize('feet', 500, 'Botas de tormenta', 'clima', [X(tpal('#8a94b4', '#4a5272', '#2e3450', '#181c30'), { e: '#ffe24a' }), X(tpal('#9ac4ff', '#3a7ad8', '#24509c', '#163266'), { e: '#ffe24a' })],
    TW.shoe(['.lmm..', 'lmemm.', 'lmmemm', 'kkkkkk'], [-2, -4], 3, 'm', (c, f, C) => {
      const T = curT(); if ((T + f[0] * 7) % 70 < 4) { px(c, f[0] + 4, f[1] - 4, '#ffffff'); px(c, f[0] + 5, f[1] - 5, '#ffe24a'); }
    }));
  // ☁ Botas de nube — nubecitas en los pies que van dejando jirones
  prize('feet', 501, 'Botas de nube', 'intocable', [tpal('#ffffff', '#eef2fa', '#b8c4dc', '#7a86a8'), tpal('#ffe8f4', '#ffc0dc', '#e088b0', '#9a4a74')],
    TW.shoe(['..lm...', '.lmmmd.', 'lmmmmmd', '.dddddd'], [-3, -4], 0, 'm', (c, f, C) => {
      const T = curT(), k = (T >> 2) % 6;
      if (k < 4) px(c, f[0] - 4 - k, f[1] - 2 + (k >> 1), k < 2 ? C.m : C.d);
    }));
  prize('feet', 502, 'Botas de piedra', 'senor', [STONE], TW.shoe(['eE...', 'lmmm.', 'lmmmm', 'kkkkk'], [-2, -4], 3, 'm'));
  // 💎 Botas de rubí — con alitas de oro en el tobillo que aletean
  prize('feet', 503, 'Botas de rubí', 'dios', [RUBY], TW.shoe(['.lm...', 'lmmmm.', 'lmmmmd', 'yyyyyy'], [-2, -4], 3, 'm', (c, f, C) => {
    const T = curT(), up = (T >> 3) & 1;
    px(c, f[0] - 2, f[1] - 4, '#ffd34a'); px(c, f[0] - 3, f[1] - 5 - up, '#ffd34a'); px(c, f[0] - 3, f[1] - 4, '#c8901e'); px(c, f[0] - 4, f[1] - 5 - up, '#fff6b0');
  }));

  // ============================================================
  //  ESPALDA
  // ============================================================
  // 🎒 Mochila de viajero — saco de dormir enrollado y un parche por cada arena
  prize('back', 500, 'Mochila de viajero', 'turista', [X(P.brown, { e: '#f4e8c8', f: '#c84a3a' }), X(P.olive, { e: '#f4e8c8', f: '#c84a3a' }), X(P.navy, { e: '#f4e8c8', f: '#e8a040' })], {
    behind(c, Pp, C) {
      const x = Pp.neck[0], y = Pp.neck[1], T = animOf(Pp);
      stamp(c, [
        '.kkkkkkk.',
        'kefefefek',
        '.kkkkkkk.',
        '.lmmmmmd.',
        'lmmmmmmmd',
        'lmbmrmmmd',
        'lmsmymmmd',
        'lmmmmmmmd',
        'lddddddddk',
        '.kkkkkkk.',
      ], x - 10, y - 4, C);
      glint(c, x - 8, y + 2, T, 20);
    },
    front(c, Pp, C) { stamp(c, ['k', 'm', 'm', 'm', 'd'], Pp.neck[0] - 4, Pp.neck[1] + 1, C); } });

  // 🏏 Arsenal — carcaj de cuero con la espada láser, el bate y el bláster asomando
  prize('back', 501, 'Arsenal a la espalda', 'manos', [X(P.brown, {}), X(P.dbrown, {})], {
    behind(c, Pp, C) {
      const x = Pp.neck[0], y = Pp.neck[1], T = animOf(Pp);
      const hum = (T >> 2) & 1;
      rect(c, x - 9, y - 11, 1, 6, hum ? '#ffffff' : '#c8fbff'); rect(c, x - 10, y - 10, 1, 5, '#46e6d4'); px(c, x - 9, y - 12, '#46e6d4');   // espada láser
      rect(c, x - 10, y - 5, 2, 2, '#9aa4c0');
      rect(c, x - 7, y - 9, 2, 4, '#d8b860'); px(c, x - 7, y - 9, '#f0d890'); px(c, x - 6, y - 6, '#a8883a');                               // bate
      rect(c, x - 5, y - 6, 3, 2, '#55586e'); px(c, x - 5, y - 6, '#9aa4c0'); px(c, x - 3, y - 7, '#e8343c');                               // bláster
      stamp(c, ['lmmmmmd', 'lmmkmmd', 'lmmmmmd', 'lmkmmmd', 'lmmmmmd', '.lmmmd.', '..ddd..'], x - 11, y - 4, C);
      glint(c, x - 9, y - 11, T, 21);
    },
    front(c, Pp, C) { lineEach([Pp.neck[0] - 3, Pp.neck[1]], [Pp.neck[0] + 2, Pp.neck[1] + 5], (a, b) => px(c, a, b, C.d)); } });

  // 🏮 Farol de la Torre — bastón de hierro con el farol de los balcones; su llama tiembla
  prize('back', 502, 'Farol de la Torre', 'puertas', [tpal('#8a8ea8', '#4a4c62', '#2e3044', '#181a28')], {
    behind(c, Pp, C) {
      const x = Pp.neck[0], y = Pp.neck[1], T = animOf(Pp), sw = (T >> 4) & 1;
      rect(c, x - 4, y - 14, 1, 21, C.d); px(c, x - 4, y - 14, C.m);                  // bastón
      rect(c, x - 8, y - 15, 4, 1, C.d); px(c, x - 8, y - 14, C.d);                    // gancho
      const lx = x - 10 + sw, ly = y - 13;
      px(c, lx + 2, ly, C.m);
      stamp(c, ['.kmk.', 'kmmmk', 'kyoyk', 'koWok', 'kyoyk', 'kmmmk', '.kdk.'], lx, ly + 1, Object.assign({ y: '#ffd34a', o: '#ff8a1e', W: (T >> 2) & 1 ? '#ffffff' : '#fff6b0' }, C));
      glint(c, lx + 2, ly + 4, T, 22);
    } });

  // 🦸 Capa de campeón — carmesí con ribete de oro, estrella dorada y cuello de armiño
  prize('back', 503, 'Capa de campeón', 'indiscutible', [X(tpal('#ff7a8a', '#d0183a', '#900a26', '#500414'), { e: '#ffffff' }), X(tpal('#9ab8ff', '#2e4ab0', '#1e2e78', '#101a48'), { e: '#ffffff' })], Object.assign(
    TW.cape({ len: 7, collar: 'e', clasp: 'y', pat: (i, r, w, n) => {
      if (r >= n - 1) return r === n ? 'Y' : 'y';
      if (i === 0) return 'y';
      if (r >= 5 && r <= 7 && w > 4) { const cx = w >> 1, dx = i - cx, dy = r - 6; if ((dx === 0 && Math.abs(dy) <= 1) || (dy === 0 && Math.abs(dx) <= 1)) return dx === 0 && dy === 0 ? 'w' : 'y'; }
      return null;
    } }), {}));

  // 🦇 Alas de gárgola — piedra con musgo; baten despacio
  const GWING = [
    ['k...........', 'lk..........', 'lmk.........', 'lmdk....k...', 'lmmdk..kdk..', 'lmEmdkkmmdk.', 'lmeEmdmmmmdk', 'lmmmmdmmdmmk', '.ldmk.kdk.kk', '..k....k....'],
    ['............', '............', 'kk..........', 'lmkk.....kk.', 'lmmdkk.kkdmk', 'lmEmmdkmmmdk', 'lmeEmmdmmdk.', 'lmmmdmmdmk..', '.ldk.kdk.k..', '..k..k......'],
  ];
  prize('back', 504, 'Alas de gárgola', 'perfecta', [STONE], {
    behind(c, Pp, C) {
      const x = Pp.neck[0], y = Pp.neck[1], T = animOf(Pp);
      stamp(c, GWING[(T >> 4) & 1], x - 14, y - 8, C);
      glint(c, x - 13, y - 5, T, 23);
    } });

  // 💎 Alas de cristal de rubí (Dios de Rubí) — esquirlas de rubí que destellan
  const RWING = [
    ['l...........', 'lm.......l..', 'lmd....lmd..', '.lmdl.lmmd.l', '.lmmdlmmdlmd', '..lmmmmdlmd.', '..dlmmd.dd..', '...d.d......'],
    ['............', 'l...........', 'lm.....lml..', 'lmdl.lmmdlml', '.lmmdlmmmmd.', '..lmmmmmdd..', '..dlmmd.d...', '...d.d......'],
  ];
  prize('back', 505, 'Alas de cristal de rubí', 'dios', [RUBY], {
    behind(c, Pp, C) {
      const x = Pp.neck[0], y = Pp.neck[1], T = animOf(Pp), f = (T >> 4) & 1;
      stamp(c, RWING[f], x - 14, y - 6, C);
      const k = (T >> 2) % 12; px(c, x - 13 + k, y - 4 + (k % 3), '#ffffff');
      glint(c, x - 7, y - 4, T, 24);
    } });

  // ============================================================
  //  MASCOTAS (vuelan todas; brillos con fx)
  // ============================================================
  const pet = (id, name, reward, vars, fly, frames, extra) => tinyItem('pet', Object.assign({ id, name, vars, fly, frames, reward }, extra || {}));
  const sparkle = (c, x, y, t, seed, col) => { const ph = (t + seed * 37) % 60; if (ph < 6) { px(c, x, y, '#ffffff'); if (ph > 1 && ph < 5) { px(c, x - 1, y, col); px(c, x + 1, y, col); px(c, x, y - 1, col); px(c, x, y + 1, col); } } };

  // ✨ Chispa — una bolita de luz cálida con manitos de bloque que giran a su alrededor
  pet(500, 'Chispa', 'claude', [tpal('#fff0c0', '#ffa040', '#e8601a', '#8a2a08')], true, [
    ['....l....', '.l..m....', '..lmwml..', '.lmwwwmld', 'lmwkwkwml', '.lmwwwml.', '..lmwml..', '....m..l.', '....l....'],
    ['.......l.', '....l....', '..lmwml..', '.lmwwwml.', 'lmwkwkwml', 'dlmwwwml.', '..lmwml..', '....m....', '.l..l....'],
    ['....l....', '....m..l.', '..lmwml..', 'dlmwwwml.', 'lmwkwkwml', '.lmwwwml.', '..lmwml..', '.l..m....', '....l....'],
    ['.l.......', '....l....', '..lmwml..', '.lmwwwmld', 'lmwkwkwml', '.lmwwwml.', '..lmwml..', '....m....', '....l..l.'],
  ], { spd: 3, fxBack(c, x, y, dir, t) {
    const a = t * 0.12;                                                            // manitos de bloque en órbita
    for (let i = 0; i < 2; i++) { const an = a + i * Math.PI, hx = Math.round(x + Math.cos(an) * 7), hy = Math.round(y + Math.sin(an) * 4); rect(c, hx - 1, hy - 1, 2, 2, '#e8601a'); px(c, hx - 1, hy - 1, '#ffd08a'); }
  }, fx(c, x, y, dir, t) { sparkle(c, x + 6 * dir, y - 5, t, 1, '#ffd08a'); } });

  // 🏆 Copita — un trofeo con ojitos que flota
  pet(501, 'Copita', 'penta', [GOLDP], true, [
    ['l.lmmmmd.d', 'lmlwkmkdmd', '.lmmmmmdd.', '..lmmmmd..', '...lmd....', '....m.....', '..lmmmd...', '..kkkkk...'],
    ['l.lmmmmd.d', 'lmlwkmkdmd', '.lmmmmmdd.', '..lmmmmd..', '...lmd....', '....m.....', '..lmmmd...', '..kkkkk...'],
  ], { spd: 4, fx(c, x, y, dir, t) { sparkle(c, x - 4 * dir, y - 4, t, 2, '#fff6b0'); sparkle(c, x + 5 * dir, y, t, 5, '#fff6b0'); } });

  // 🛰 Satélite — paneles solares y una lucecita que parpadea
  pet(502, 'Satélite', 'imparable', [X(P.silver, { e: '#3a7ad8', f: '#8ac8f4', g2: '#ffd34a' })], true, [
    ['.....k......', '....kmk.....', 'efef.l.efefe', 'fefelmdfefef', 'efef.d.efefe', '....kmk.....', '.....r......'],
    ['.....k......', '....kmk.....', 'fefe.l.fefef', 'efeflmdefefe', 'fefe.d.fefef', '....kmk.....', '.....R......'],
  ], { spd: 4, fx(c, x, y, dir, t) { if ((t >> 3) & 1) px(c, x, y - 6, '#5ee08a'); } });

  // 🐦‍🔥 Fénix — pájaro de fuego con su cola de llamas y brasas que se quedan atrás
  pet(503, 'Fénix', 'viviente', [tpal('#fff0a0', '#ffa020', '#e8481a', '#8a1a0a')], true, [
    ['....l.......', '...lmm..l...', '..lmmm.lm...', 'd.lmmmlmmd..', 'mdlmmmmmwkm.', '.mdmmmmmmdmm', 'lm.dmmmmd...', '.l..dd.d....'],
    ['............', '...........', '...........l', 'd.......lmmd', 'mdlmmmmmwkm.', '.mdmmmmmmdmm', 'lm.dmmmlmmd.', '.l..dllmd...'],
  ], { spd: 3, fxBack(c, x, y, dir, t) {
    for (let i = 0; i < 3; i++) { const k = (t + i * 9) % 27, ex = x - dir * (6 + (k >> 1)), ey = y + 2 + (k >> 3) - (i & 1); px(c, ex, ey, k < 9 ? '#ffd34a' : k < 18 ? '#ff7a2a' : '#a8341a'); }
  } });

  // 🐉 Dragoncito de rubí (Dios de Rubí)
  pet(504, 'Dragoncito de rubí', 'dios', [RUBY], true, [
    ['.....y....y.', '......lmmy..', '..l..lmwkm..', '.lml.lmmmmmy', 'lmmmllmmd...', '.dmmmmmyyd..', '..dmmmmyyd..', '...d.d.d.d..'],
    ['.....y....y.', '......lmmy..', '.....lmwkm..', '....llmmmmmy', '.lmmmlmmd...', 'lmmmmmmyyd..', '.dddmmmyyd..', '...d.d.d.d..'],
  ], { spd: 3, fx(c, x, y, dir, t) { sparkle(c, x - 5 * dir, y - 4, t, 3, '#ffc0d0'); sparkle(c, x + 4 * dir, y + 3, t, 7, '#ffd34a'); } });

  // ============================================================
  //  CONJUNTOS DE PREMIO
  // ============================================================
  tinySet({ name: 'Guardián de la Torre', reward: 'senor', items: { head: [505, 0], torso: [502, 0], hands: [501, 0], legs: [500, 0], feet: [502, 0], back: [504, 0] } });
  tinySet({ name: 'Dios de Rubí', reward: 'dios', items: { head: [506, 0], torso: [503, 0], hands: [502, 0], legs: [501, 0], feet: [503, 0], back: [505, 0], pet: [504, 0] } });
})();
