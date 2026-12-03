'use strict';
// ============================================================
//  TinyME · PIEZAS SUELTAS (2/2): Torso, Manos, Piernas, Pies y Espalda (docs/TINYME.md §9.2)
//  ¡Los id son PERMANENTES!
// ============================================================
(() => {
  const P = TP, X = TX, lineEach = tinyLineEach;
  const mid = w => w >> 1;
  const animOf = Pp => (Pp.f && Pp.f.animT) || 0;

  // ============================================================
  //  TORSO
  // ============================================================
  const T = (id, name, vars, o) => tinyItem('torso', Object.assign({ id, name, vars }, TW.shirt(o)));

  T(40, 'Polo básico', [P.red, P.blue, P.green, P.yellow], { sleeve: 0.45, cuff: 'd' });
  T(41, 'Camiseta a rayas', [X(P.navy, { e: '#ffffff' }), X(P.red, { e: '#ffffff' }), X(P.green, { e: '#ffd34a' }), X(P.black, { e: '#e8343c' })],
    { sleeve: 0.45, cuff: 'e', pat: (i, r, w, n) => (r < n && r % 2 === 1 ? 'e' : null) });
  T(42, 'Camisa hawaiana', [X(P.sky, { e: '#ff8ab0', f: '#ffffff', c: '#4ab04a' }), X(P.red, { e: '#ffd34a', f: '#ffffff', c: '#2e7a36' }), X(P.yellow, { e: '#e8343c', f: '#ffffff', c: '#2e7a36' })],
    { sleeve: 0.45, cuff: 'd', pat: (i, r, w, n) => {
      if (r === 0) return i > 1 && i < w - 2 ? 'f' : null;                                         // cuello abierto
      if (r >= n) return null;
      const k = (i * 7 + r * 5) % 11;
      return k === 0 ? 'e' : k === 3 ? 'c' : k === 6 ? 'f' : null;                                    // flores y hojitas
    } });
  T(43, 'Suéter navideño', [X(P.red, { e: '#ffffff', f: '#4ab04a' }), X(P.green, { e: '#ffffff', f: '#e8343c' }), X(P.navy, { e: '#ffffff', f: '#e8343c' })],
    { sleeve: 0.85, sleeveW: 3, cuff: 'e', pat: (i, r, w, n) => {
      if (r === 0) return 'e';
      if (r === 2) return (i & 1) ? 'e' : 'f';                                                       // zigzag
      if (r === 3) return (i & 1) ? 'f' : 'e';
      if (r >= 5 && r < n && (i + r) % 4 === 0) return 'e';                                          // copitos de nieve
      if (r === n) return 'e';
      return null;
    } });
  T(44, 'Camiseta de tirantes', [X(P.red, {}), P.whiteE, P.black, X(P.sky, {})],
    { sleeve: 0, pat: (i, r, w) => (r === 0 ? (i === 1 || i === w - 2 ? null : '_') : null) });
  T(45, 'Chaleco de punto', [X(P.brown, { e: '#ffd34a', f: '#e8343c' }), X(P.navy, { e: '#ffffff', f: '#e8343c' }), X(P.green, { e: '#ffd34a', f: '#ffffff' })],
    { sleeve: 0, pat: (i, r, w, n) => {
      const m = mid(w);
      if (r < 3 && Math.abs(i - m) < 3 - r) return '_';                                             // cuello en V
      if (r >= n) return null;
      const d = (i + r) % 4, d2 = (i - r + 40) % 4;
      return d === 0 ? 'e' : d2 === 0 ? 'f' : null;                                                  // rombos
    } });
  T(46, 'Chaqueta vaquera', [X(P.denim, { e: '#ffd34a' }), X(P.sky, { e: '#c8901e' }), X(P.black, { e: '#d4daea' })],
    { sleeve: 0.85, cuff: 'd', pat: (i, r, w, n) => {
      const m = mid(w);
      if (r === 0) return 'l';
      if (i === m + 1 && r < n) return (r & 1) ? 'e' : 'd';                                          // botones
      if (r === 2 && (i === 2 || i === w - 3)) return 'd';                                            // bolsillos
      if (r === 3 && (i === 2 || i === w - 3)) return 'e';
      return null;
    } });
  T(47, 'Camiseta con estrella', [X(P.blue, { e: '#ffd34a' }), X(P.red, { e: '#ffffff' }), X(P.black, { e: '#ffd34a' }), X(P.whiteE, { e: '#e8343c' })],
    { sleeve: 0.45, cuff: 'd', pat: (i, r, w, n) => {
      const x = i - (mid(w) - 1);
      const star = ['.e.', 'eee', '.e.', 'e.e'];
      return r >= 2 && r <= 5 && x >= 0 && x < 3 && star[r - 2][x] === 'e' ? 'e' : null;
    } });
  T(48, 'Chaleco salvavidas', [X(P.orange, { e: '#d4daea' }), X(P.yellow, { e: '#3a3450' }), X(P.red, { e: '#ffffff' })],
    { sleeve: 0, pat: (i, r, w, n) => {
      const m = mid(w);
      if (r === 0) return i === m ? '_' : 'l';
      if (r === 3 || r === 6) return i === m ? 'k' : 'e';                                            // correas con hebilla
      if (i === m) return 'd';
      return null;
    } });
  T(49, 'Camisa de leñador', [X(P.red, { e: '#24203a' }), X(P.green, { e: '#24203a' }), X(P.blue, { e: '#24203a' }), X(P.yellow, { e: '#24203a' })],
    { sleeve: 0.85, cuff: 'd', pat: (i, r, w, n) => {
      if (r === n) return 'k';
      const a = i % 3 === 2, b = r % 3 === 2;
      return a && b ? 'e' : a || b ? 'd' : null;                                                    // cuadros
    } });
  T(50, 'Corsé de pirata', [X(P.brown, { e: '#ffffff', f: '#d8c49a' }), X(P.black, { e: '#ffffff', f: '#d8c49a' }), X(P.red, { e: '#fff8e4', f: '#d8c49a' })],
    { sleeve: 0.85, sleeveW: 3, sleeveCol: 'e', cuff: 'f', pat: (i, r, w, n) => {
      const m = mid(w);
      if (r < 2) return i === 0 ? 'f' : 'e';                                                         // camisa blanca de arriba
      if (i === m) return (r & 1) ? 'e' : 'k';                                                       // cordones
      return null;
    } });
  T(51, 'Top de bailarina', [X(P.pink, {}), X(P.sky, {}), X(P.purple, {}), X(P.whiteE, {})],
    { sleeve: 0, tight: true, pat: (i, r, w) => (r === 0 ? (i === 1 || i === w - 2 ? null : '_') : null) });

  // ============================================================
  //  MANOS
  // ============================================================
  const G = (id, name, vars, o) => tinyItem('hands', Object.assign({ id, name, vars }, TW.glove(o)));
  G(17, 'Guantes de cocina', [X(P.red, { e: '#ffffff' }), X(P.blue, { e: '#ffffff' }), X(P.green, { e: '#ffffff' })],
    { big: true, cuff: 2, cuffCol: 'e', deco: (c, h, C) => { px(c, h[0] - 1, h[1], C.e); px(c, h[0] + 1, h[1] - 1, C.e); } });
  G(18, 'Guantes de boxeo', [X(P.red, { e: '#ffffff' }), X(P.blue, { e: '#ffffff' }), X(P.black, { e: '#ffd34a' }), X(P.gold, { e: '#ffffff' })],
    { big: true, cuff: 2, cuffCol: 'e', deco: (c, h, C) => { rect(c, h[0] - 3, h[1] - 1, 1, 2, C.l); px(c, h[0] + 1, h[1] - 2, C.l); } });
  G(19, 'Garras de monstruo', [X(P.green, {}), X(P.purple, {}), X(P.brown, {})],
    { big: true, cuff: 2, cuffCol: 'd', deco: (c, h) => { px(c, h[0] + 2, h[1] - 2, '#ffffff'); px(c, h[0] + 2, h[1], '#ffffff'); px(c, h[0] + 2, h[1] + 2, '#ffffff'); } });
  G(20, 'Anillos dorados', [X(P.gold, { e: '#e8343c' }), X(P.silver, { e: '#3a7ad8' })],
    { bare: true, deco: (c, h, C) => { px(c, h[0] + 1, h[1], C.m); px(c, h[0], h[1] + 1, C.e); } });
  G(21, 'Muñequeras', [P.red, P.blue, P.whiteE, P.black], { bare: true, cuff: 2, cuffCol: 'm' });
  G(22, 'Guantes de esgrima', [X(P.whiteE, {}), X(P.cream, {})], { cuff: 3, cuffCol: 'k', deco: (c, h, C) => { px(c, h[0] + 1, h[1] + 1, C.k); px(c, h[0] + 1, h[1], C.d); } });

  // ============================================================
  //  PIERNAS
  // ============================================================
  const L = (id, name, vars, o) => tinyItem('legs', Object.assign({ id, name, vars }, TW.pants(o)));
  // ¡calzoncillos de corazones!
  L(33, 'Calzoncillos de corazones', [X(P.whiteE, { e: '#e8343c' }), X(P.pink, { e: '#e8343c' }), X(P.sky, { e: '#ff8ab0' })],
    { len: 0, waistH: 4, pat: (i, r, h) => (r === 0 ? 'e' : ((i === 1 || i === 4) && r === 1) || ((i === 2 || i === 5) && r === 2) ? 'e' : (i === 0 || i === 6 || r === h - 1) ? 'k' : null) });
  L(34, 'Jean rasgado', [X(P.denim, { e: '#e6e8f3' }), X(P.black, { e: '#e6e8f3' }), X(P.sky, { e: '#ffffff' })],
    { len: 0.9, legDeco: (c, a, b, C) => lineEach(a, b, (x, y, i) => { if (i === 2 || i === 5) rect(c, x - 1, y, 2, 1, C.e); }) });
  L(35, 'Short', [P.khaki, P.denim, P.red, P.black], { len: 0.45, w: 3, cuff: 'd' });
  tinyItem('legs', Object.assign({ id: 36, name: 'Falda', vars: [P.red, P.navy, P.pink, P.black] }, TW.skirt({ len: 4, flare: 1 })));
  tinyItem('legs', Object.assign({ id: 37, name: 'Falda escocesa', vars: [X(P.red, { e: '#24203a', f: '#ffd34a' }), X(P.green, { e: '#24203a', f: '#e8343c' }), X(P.navy, { e: '#4ab04a', f: '#ffffff' })] },
    TW.skirt({ len: 5, flare: 2, pat: (i, r, w, h) => (r === h - 1 ? null : i % 3 === 1 ? 'e' : r === 2 ? 'f' : null) })));
  tinyItem('legs', Object.assign({ id: 38, name: 'Tutú', vars: [X(P.pink, {}), X(P.whiteE, {}), X(P.sky, {}), X(P.purple, {})] },
    TW.skirt({ len: 3, flare: 3, pat: (i, r, w, h) => (r === h - 1 ? ((i & 1) ? '_' : 'd') : r === 1 ? ((i & 1) ? 'l' : 'm') : null) })));
  L(39, 'Pantalón de chándal', [X(P.navy, { e: '#ffffff' }), X(P.black, { e: '#ffffff' }), X(P.red, { e: '#ffffff' }), X(P.green, { e: '#ffffff' })],
    { len: 0.9, cuff: 'd', legDeco: (c, a, b, C) => lineEach(a, b, (x, y) => px(c, x - 1, y, C.e)) });
  L(40, 'Mallas de rayas', [X(P.black, { e: '#ffffff' }), X(P.red, { e: '#ffffff' }), X(P.purple, { e: '#5ee08a' })],
    { len: 0.9, legDeco: (c, a, b, C) => lineEach(a, b, (x, y, i) => { if (i & 1) rect(c, x - 1, y, 2, 1, C.e); }) });
  L(41, 'Pantalón de cuadros', [X(P.red, { e: '#24203a', f: '#ffd34a' }), X(P.green, { e: '#24203a', f: '#e8343c' }), X(P.khaki, { e: '#6a1028', f: '#2e4a9a' })],
    { len: 0.9, legDeco: (c, a, b, C) => lineEach(a, b, (x, y, i) => { if (i % 3 === 1) rect(c, x - 1, y, 2, 1, C.e); else if (i % 3 === 2) px(c, x, y, C.f); }),
      pat: (i, r) => (i % 3 === 1 ? 'e' : null) });
  L(42, 'Bermuda de playa', [X(P.teal, { e: '#ffd34a', f: '#ffffff' }), X(P.orange, { e: '#4ab04a', f: '#ffffff' }), X(P.pink, { e: '#3ec0b0', f: '#ffffff' })],
    { len: 0.55, w: 3, cuff: 'f', legDeco: (c, a, b, C) => px(c, a[0], a[1] + 1, C.e), pat: (i, r) => ((i * 3 + r) % 5 === 0 ? 'e' : null) });

  // ============================================================
  //  PIES
  // ============================================================
  const Ft = (id, name, vars, ...args) => tinyItem('feet', Object.assign({ id, name, vars }, TW.shoe(...args)));
  Ft(27, 'Chanclas', [X(P.blue, {}), X(P.pink, {}), X(P.green, {}), X(P.yellow, {})], ['..m...', 'wwmwww', 'lmmmmd'], [-2, -3]);
  Ft(28, 'Patines', [X(P.pink, { e: '#ffd34a' }), X(P.whiteE, { e: '#e8343c' }), X(P.black, { e: '#3ec0b0' })],
    ['.lmm..', '.lmmmm', 'lmmmmm', 'kkkkkk', '.e..e.'], [-2, -5], 3, 'm');
  Ft(29, 'Botas de lluvia', [P.yellow, P.red, P.green, X(P.pink, {})], ['.lmm..', '.lmmmm', 'kkkkkk'], [-2, -3], 5, 'm');
  Ft(30, 'Tacones', [P.red, P.black, X(P.pink, {}), X(P.gold, {})], ['.lm...', '.mmmmm', '.k..kk'], [-2, -3], 1, 'm');
  Ft(31, 'Calcetines', [X(P.red, { e: '#ffffff' }), X(P.blue, { e: '#ffd34a' }), X(P.green, { e: '#ffffff' }), X(P.purple, { e: '#5ee08a' })],
    ['.ee...', '.mmmm.', 'lmmmmm', 'dddddd'], [-2, -4], 3, 'e');
  Ft(32, 'Pantuflas de garra', [X(P.green, {}), X(P.purple, {}), X(P.brown, {})],
    ['.lmmm..', 'lmmmmm.', 'lmmmmmw', 'kkkkwkw'], [-2, -4]);
  Ft(33, 'Zapatos de duende', [X(P.green, { e: '#ffd34a' }), X(P.red, { e: '#ffd34a' }), X(P.brown, { e: '#ffd34a' })],
    ['......lm', '.lm...md', '.mmmmmm.', 'kkkkkk..'], [-2, -4], 0, 'm', (c, f, C) => px(c, f[0] + 5, f[1] - 5, C.e));

  // ============================================================
  //  ESPALDA
  // ============================================================
  const B = (id, name, vars, ...args) => tinyItem('back', Object.assign({ id, name, vars }, TW.back(...args)));
  B(20, 'Mochila escolar', [X(P.blue, { e: '#ffd34a' }), X(P.pink, { e: '#ffffff' }), X(P.green, { e: '#ffd34a' }), X(P.purple, { e: '#5ee08a' })], [
    '..kkk..',
    '.lmmmd.',
    'lmmmmmd',
    'lmmmmmd',
    'lddddddk',
    'lmeemmdk',
    'lmmmmmdk',
    '.kkkkk.',
  ], [-8, 0], ['k', 'm', 'm', 'm', 'd'], [-4, 1]);
  B(21, 'Alas de ángel', [X(P.whiteE, {}), X(P.gold, {})], [
    '.....lmk',
    '...lmmmk',
    '.lmmmmdk',
    'lmmmmdk.',
    'lmdmdk..',
    'ldmdk...',
    '.dkk....',
  ], [-10, -1]);
  B(22, 'Alas de murciélago', [X(P.black, {}), X(P.purple, {}), X(P.red, {})], [
    'k.....lk',
    'lk..lmmk',
    'lmklmmdk',
    'lmmmmmdk',
    'lmmmmdk.',
    'k.dk.k..',
  ], [-10, -1]);
  B(23, 'Caparazón de tortuga', [X(P.green, { e: '#ffd34a' }), X(P.olive, { e: '#c8f4a0' }), X(P.brown, { e: '#fff08c' })], [
    '..kkkk..',
    '.klmmdk.',
    'klememdk',
    'kmmeemmk',
    'klemmedk',
    'kmmeemdk',
    '.kdmmdk.',
    '..kkkk..',
  ], [-8, 0]);
  // globo atado: sube y baja con un hilo que baja hasta la espalda
  tinyItem('back', { id: 24, name: 'Globo', vars: [X(P.red, {}), X(P.blue, {}), X(P.yellow, {}), X(P.pink, {})],
    behind(c, Pp, C) {
      const x = Pp.neck[0] - 5, y = Pp.neck[1] - 14 + ((animOf(Pp) >> 4) & 1);
      tinyStamp(c, ['.lmmd.', 'lwmmmd', 'lmmmmd', 'lmmmmd', '.lmmd.', '..dd..', '..k...'], x - 2, y, C);
      lineEach([x, y + 7], [Pp.neck[0] - 2, Pp.neck[1] + 2], (px2, py2) => px(c, px2, py2, '#e6e8f3'));
    } });
  // bandera: el palo va en la espalda y la tela ondea
  tinyItem('back', { id: 25, name: 'Bandera', vars: [X(P.red, { e: '#ffffff' }), X(P.blue, { e: '#ffd34a' }), X(P.green, { e: '#ffffff' }), X(P.purple, { e: '#ffd34a' })],
    behind(c, Pp, C) {
      const x = Pp.neck[0] - 4, y = Pp.neck[1] - 16, w = (animOf(Pp) >> 3) & 1;
      rect(c, x, y, 1, 22, '#8a5a32'); px(c, x, y - 1, '#ffd34a');
      tinyStamp(c, w ? ['mmmmmm.', 'mmeemmm', 'mmeemmm', 'dmmmmd.', '.ddd...'] : ['mmmmmmm', 'mmeemmm', 'mmeemmd', 'mmmmmd.', 'dd.....'], x - 7, y, C);
    } });
  // cohete de cartón: con su llamita que parpadea
  tinyItem('back', { id: 26, name: 'Cohete de cartón', vars: [X(P.tan, { e: '#e8343c' }), X(P.khaki, { e: '#3a7ad8' })],
    behind(c, Pp, C) {
      const x = Pp.neck[0] - 9, y = Pp.neck[1] - 4;
      tinyStamp(c, ['..ee..', '.lmmd.', 'lmmmmd', 'lmeemd', 'lmeemd', 'lmmmmd', 'lmmmmd', 'eldde.', 'e.kk.e'], x, y, C);
      const fl = (animOf(Pp) >> 2) & 1;
      rect(c, x + 2, y + 9, 2, 2 + fl, '#ffd34a'); px(c, x + 2 + fl, y + 11 + fl, '#ff7a2a');
    } });
  B(27, 'Paraguas', [X(P.red, {}), X(P.blue, {}), X(P.yellow, {}), X(P.black, {})], [
    '.........k',
    '........lm',
    '.......lmd',
    '......lmd.',
    '.....lmd..',
    '....lmd...',
    '...kmd....',
    '..k.......',
    '.k........',
    'kk........',
  ], [-9, -6]);
  B(28, 'Espada de cartón', [X(P.tan, { e: '#e8343c', f: '#c4c8d8' }), X(P.khaki, { e: '#3a7ad8', f: '#c4c8d8' })], [
    '.........f',
    '........ff',
    '.......ff.',
    '......ff..',
    '.....ff...',
    '..e.ff....',
    '...ee.....',
    '..mme.....',
    '.mm..e....',
    'dm........',
  ], [-9, -7]);
  B(29, 'Carcaj de flechas de goma', [X(P.brown, { e: '#e8343c', f: '#ffd34a' }), X(P.dbrown, { e: '#3a7ad8', f: '#5ee08a' })], [
    '.e.f..',
    '.e.f.e',
    '.g.g.g',
    'lmmmmd',
    'lmmmmd',
    'lmmmmd',
    'lmmmmd',
    '.dddd.',
  ], [-8, -3], ['.m', 'm.', '.m'], [-2, 1]);
  // osito colgado: un peluche que se balancea en la espalda
  tinyItem('back', { id: 30, name: 'Osito colgado', vars: [X(P.brown, { e: '#ffe9c4' }), X(P.pink, { e: '#ffffff' }), X(P.white, { e: '#ff9ab8' })],
    behind(c, Pp, C) {
      const sw = (animOf(Pp) >> 4) & 1, x = Pp.neck[0] - 8 - sw, y = Pp.neck[1] + 1;
      tinyStamp(c, ['l..l.', 'lmmmd', 'mkmkd', 'meemd', '.lmd.', 'lmmmd', '.d.d.'], x, y, C);
    } });
})();
