'use strict';
// ============================================================
//  TinyME · CATÁLOGO 3: MONSTRUOS Y DISFRACES DE FIESTA (docs/TINYME.md §9.1)
//  ¡Los id son PERMANENTES! Las "máscaras" se ven como disfraces puestos encima.
// ============================================================
(() => {
  const P = TP, X = TX, lineEach = tinyLineEach;
  const mid = w => w >> 1;
  const at = (fn) => ({ draw(c, Pp, C) { fn(c, Pp.hd[0], Pp.hd[1], C); } });

  // ============================================================
  //  CABEZA
  // ============================================================
  // Capucha de dinosaurio: la cabeza del TinyME asoma por la boca (arriba los dientes, abajo la mandíbula)
  tinyItem('head', Object.assign({ id: 22, name: 'Cabeza de dino', tapaCara: true, vars: [X(P.green, { e: '#fff08c', f: '#ffffff' }), X(P.purple, { e: '#ffc0d8', f: '#ffffff' }), X(P.orange, { e: '#fff08c', f: '#ffffff' }), X(P.sky, { e: '#ffffff', f: '#ffffff' })] },
    TW.hat([
      '.....d.d.........',
      '....lmmmmmmd.....',
      '...lmmmmmmmmmd...',
      '..lmmmmmmmkmmmmd.',
      '.lmmmmmmmmmmmmmmd',
      '.lmmmmmmmmmmmmmmd',
      'lmmmmmmmmmmmmmmdd',
      'lmmmmmmdddddddddk',
      'lmmmmd..f.f.f.f..',
      'lmmmd............',
      'lmmmd............',
      '.lmmd....f.f.f...',
      '.lmmmmeeeeeeeed..',
      '..ddddddddddddk..',
    ], [-7, -9])));
  tinyItem('head', Object.assign({ id: 23, name: 'Vendas de cabeza', vars: [X(P.cream, { e: '#a89068' }), X(P.white, { e: '#7a7e96' })] },
    TW.hat([
      '....lmmmd....',
      '..elmmmmmdd..',
      '.lmmmeemmmd..',
      'lmmmmmmmmeedd',
      '.e..lmmmmd...',
      'lmmd..lmmmmdd',
      'emmmmmmd.....',
      '.....lmmmmmd.',
      '..lmmmmd.....',
      '.d...........',
      'd............',
    ], [-7, -6])));
  tinyItem('head', Object.assign({ id: 24, name: 'Peluca engominada', vars: [X(P.black, { e: '#9aa0be' }), X(P.dbrown, { e: '#c88a5a' }), X(P.gold, {})] },
    TW.hat([
      '...lmmmmmd...',
      '..lmmemmmmd..',
      '.lmmmmmmmmmd.',
      'lmmmmmmmdmmdd',
      'lmmmmmd...d..',
      'lmmmd........',
      'lmmd.........',
      '.md..........',
    ], [-6, -6])));
  // vista 3/4: el mechón cercano tapa la oreja y el del otro lado asoma por DETRÁS de la cabeza, más oscuro
  const clownBack = [
    '..lmd..',
    '.lmmmd.',
    'lmmmmmd',
    'lmmmmmd',
    'lmmmmd.',
    '.lmmd..',
    '..dd...',
  ], clownFront = [
    '..lmd.',
    '.lmmmd',
    'lmmmmmd',
    'lmmmmmd',
    '.lmmmd',
    '..lmd.',
  ];
  tinyItem('head', { id: 25, name: 'Peluca de payaso', vars: [X(P.orange, { e: '#ff7a2a' }), X(P.green, {}), X(P.blue, {}), X(P.pink, {})],
    behind(c, Pp, C) { tinyStamp(c, clownBack, Pp.hd[0] + 2, Pp.hd[1] - 9, tinyShade(C)); },
    draw(c, Pp, C) { tinyStamp(c, clownFront, Pp.hd[0] - 8, Pp.hd[1] - 5, C); } });
  tinyItem('head', Object.assign({ id: 26, name: 'Antenas', vars: [X(P.black, { e: '#ffd34a' }), X(P.black, { e: '#ff8ab0' }), X(P.green, { e: '#5ee08a' })] },
    TW.hat([
      '..ee.....ee.',
      '..ee.....ee.',
      '...m.....m..',
      '....m...m...',
      '....m...m...',
      '...kmmmmmk..',
    ], [-6, -10])));
  // caja de cartón con una cara de robot dibujada con plumón (se nota que es una caja)
  tinyItem('head', Object.assign({ id: 27, name: 'Caja-casco', tapaCara: true, vars: [X(P.tan, { e: '#3a3450', f: '#e8343c' }), X(P.khaki, { e: '#3a3450', f: '#3a7ad8' })] },
    TW.hat([
      '.kkkkkkkkkkkkk.',
      'klllllllllllldk',
      'klmmmmmmmmmmmdk',
      'klmmmmmmkkmkkdk',
      'klmmmmmmkkmkkdk',
      'klmmmmmmmmmmmdk',
      'klmmmmmmmmmmmdk',
      'klmmmmmmeeeeedk',
      'klmmmmmmefefedk',
      'klmmmmmmmmmmmdk',
      'kldddddddddddkk',
      '.kkkkkkkkkkkkk.',
    ], [-7, -7])));
  // calabaza tallada: los ojos y la boca brillan (es una máscara de verdad)
  tinyItem('head', Object.assign({ id: 28, name: 'Calabaza', tapaCara: true, vars: [X(P.orange, { e: '#fff08c', f: '#ffd34a' }), X(P.white, { e: '#5ee08a', f: '#2a8a4a', k: '#7a7e96' }), X(P.purple, { e: '#5ee08a', f: '#2a8a4a' })] },
    TW.hat([
      '.......vV......',
      '......vV.......',
      '...lmmdmmmdmd..',
      '..lmmdmmmmdmmd.',
      '.lmmdmmmmmmdmmd',
      '.lmmdmmmeemdemd',
      'lmmdmmmmffmdffd',
      'lmmdmmmmmmmdmmd',
      'lmmdmmmefefefdd',
      'lmmdmmmmfefefdd',
      '.lmmdmmmmmmdmd.',
      '..ddddddddddd..',
    ], [-7, -8])));
  tinyItem('head', Object.assign({ id: 29, name: 'Gorro de dormir', vars: [X(P.blue, { e: '#ffffff' }), X(P.red, { e: '#ffffff' }), X(P.green, { e: '#fff08c' }), X(P.pink, { e: '#ffffff' })] },
    TW.hat([
      '.ee............',
      'eee.mmd........',
      '.e.lmmmd.......',
      '....lmmmd......',
      '.....lmmmmd....',
      '....lmmmmmmmd..',
      '...lmmmmmmmmmd.',
      '..eeeeeeeeeeee.',
      '..deeeeeeeeeed.',
    ], [-7, -12])));

  // ============================================================
  //  CARA
  // ============================================================
  tinyItem('face', Object.assign({ id: 8, name: 'Colmillos de plástico', vars: [X(P.red, {}), X(P.pink, {})] },
    TW.hat([
      'mmmmmd',
      'kwkkwk',
      '.w..w.',
    ], [0, 1])));
  tinyItem('face', Object.assign({ id: 9, name: 'Nariz roja', vars: [P.red, X(P.orange, {}), X(P.pink, {})] },
    TW.hat([
      '.lmd',
      'lmmmd',
      'mmmdd',
      '.ddd',
    ], [0, -1])));
  tinyItem('face', Object.assign({ id: 10, name: 'Antifaz de dormir', vars: [X(P.pink, { e: '#3a3450' }), X(P.sky, { e: '#3a3450' }), X(P.purple, { e: '#ffffff' })] },
    TW.hat([
      'dd..lmmmmmmd',
      '..ddmememmmd',
      '....mmmmmmd.',
    ], [-5, -3])));

  // ============================================================
  //  CUELLO
  // ============================================================
  // cuello alto de vampiro: sus puntas asoman a los lados de la cabeza
  tinyItem('neck', Object.assign({ id: 6, name: 'Cuello alto', vars: [X(P.black, { e: '#c8283c' }), X(P.purple, { e: '#c8283c' }), X(P.red, { e: '#24203a' })] },
    TW.neck([
      'k..........k',
      'mk.........m',
      'emk.......md',
      'eemk.....mmd',
      'eemmk...mmed',
      '.emmmmmmmed.',
      '..mmmmmmmd..',
    ], [-6, -6])));

  // ============================================================
  //  TORSO
  // ============================================================
  tinyItem('torso', Object.assign({ id: 23, name: 'Mameluco de dino', vars: [X(P.green, { e: '#fff08c' }), X(P.purple, { e: '#ffc0d8' }), X(P.orange, { e: '#fff08c' }), X(P.sky, { e: '#ffffff' })] },
    TW.shirt({ sleeve: 0.85, sleeveW: 3,
      pat: (i, r, w, n) => (i >= mid(w) && i < w - 1 && r > 0 && r < n ? ((r & 1) ? 'e' : 'l') : null) })));
  tinyItem('torso', Object.assign({ id: 24, name: 'Vendas de torso', vars: [X(P.cream, { e: '#a89068' }), X(P.white, { e: '#7a7e96' })] },
    TW.shirt({ sleeve: 0.7, sleeveCol: 'l',
      pat: (i, r, w, n) => ((i + r * 2) % 5 === 0 ? 'e' : (r === 3 && i === w - 2) ? '_' : null) })));
  tinyItem('torso', Object.assign({ id: 25, name: 'Traje de gala', vars: [X(P.black, {}), X(P.purple, {}), X(P.navy, {}), X(P.whiteE, {})] },
    TW.shirt({ sleeve: 0.85, cuff: 'w',
      pat: (i, r, w, n) => {
        const m = mid(w);
        if (r < 4 && Math.abs(i - m) < 3 - Math.floor(r / 2)) return i === m && r > 0 ? 'g' : 'w';   // camisa blanca en V
        if (r >= 4 && i === m && r < n) return 'k';
        return null;
      } })));
  tinyItem('torso', Object.assign({ id: 26, name: 'Traje de lunares', vars: [X(P.yellow, { e: '#e8343c', f: '#3a7ad8' }), X(P.whiteE, { e: '#e8343c', f: '#4ab04a' }), X(P.sky, { e: '#ff8ab0', f: '#ffd34a' })] },
    TW.shirt({ sleeve: 0.85, sleeveW: 3, cuff: 'e',
      pat: (i, r, w, n) => {
        const m = mid(w);
        if (i === m && (r === 1 || r === 3 || r === 5)) return 'w';                               // pompones
        if ((i * 3 + r * 5) % 7 === 0) return 'e';
        if ((i * 5 + r * 3) % 9 === 4) return 'f';
        return null;
      } })));
  tinyItem('torso', Object.assign({ id: 27, name: 'Traje rayado de abeja', vars: [X(P.yellow, {}), X(P.orange, {})] },
    TW.shirt({ sleeve: 0.4, sleeveCol: 'k',
      pat: (i, r, w, n) => ((r >> 1) & 1 ? 'x' : null) })));
  // caja de cartón: un cajón más ancho que el cuerpo, con diales pintados
  tinyItem('torso', Object.assign({ id: 28, name: 'Caja-torso', vars: [X(P.tan, { e: '#e8343c', f: '#3a7ad8' }), X(P.khaki, { e: '#5ee08a', f: '#ffd34a' })],
    draw(c, P2, C) {
      const cx = Math.round((P2.neck[0] + P2.hip[0]) / 2), top = P2.neck[1] + 1, bot = P2.hip[1] + 2;
      rect(c, cx - 5, top, 11, bot - top, C.k);
      rect(c, cx - 4, top + 1, 9, bot - top - 2, C.m);
      rect(c, cx - 4, top + 1, 9, 1, C.l); rect(c, cx - 4, top + 1, 1, bot - top - 2, C.l); rect(c, cx + 4, top + 2, 1, bot - top - 3, C.d);
      px(c, cx - 2, top + 3, C.e); px(c, cx, top + 3, C.f); px(c, cx + 2, top + 3, C.e);              // botones
      rect(c, cx - 2, top + 5, 5, 1, C.k); px(c, cx - 1 + ((P2.f && P2.f.animT >> 3) & 3), top + 5, '#5ee08a');   // lucecita que corre
    }, sleeve: 0.5, sleeveW: 3, sleeveCol: 'd' }));
  tinyItem('torso', Object.assign({ id: 29, name: 'Sudadera naranja', vars: [X(P.orange, { e: '#ffffff' }), X(P.purple, { e: '#ffffff' }), X(P.green, { e: '#ffffff' }), X(P.black, { e: '#ff7a2a' })] },
    TW.shirt({ sleeve: 0.85, cuff: 'd',
      pat: (i, r, w, n) => {
        const m = mid(w);
        if (r === 0) return i < 3 ? 'd' : i < m ? 'k' : null;                                    // capucha caída
        if (r === 1 && (i === m - 1 || i === m + 1)) return 'e';                                 // cordones
        if (r === 2 && (i === m - 1 || i === m + 1)) return 'e';
        if (r === n - 2 && i > 1 && i < w - 2) return 'd';                                        // bolsillo
        if (r === n - 1) return 'k';
        return null;
      } })));
  tinyItem('torso', Object.assign({ id: 30, name: 'Pijama a rayas', vars: [X(P.sky, { e: '#ffffff' }), X(P.pink, { e: '#ffffff' }), X(P.green, { e: '#ffffff' })] },
    TW.shirt({ sleeve: 0.85, cuff: 'e',
      pat: (i, r, w, n) => {
        const m = mid(w);
        if (r === 0) return 'e';
        if (i === m) return r % 2 ? 'w' : 'd';
        return (i & 1) ? 'e' : null;
      } })));

  // ============================================================
  //  MANOS
  // ============================================================
  tinyItem('hands', Object.assign({ id: 13, name: 'Guantes de lata', vars: [P.silver, P.gold] },
    TW.glove({ big: true, cuff: 2, cuffCol: 'd', deco: (c, h, C) => { rect(c, h[0] - 2, h[1], 4, 1, C.d); } })));

  // ============================================================
  //  PIERNAS
  // ============================================================
  tinyItem('legs', Object.assign({ id: 18, name: 'Pantalón de dino', vars: [P.green, P.purple, P.orange, P.sky] }, TW.pants({ len: 0.85, w: 3 })));
  tinyItem('legs', Object.assign({ id: 19, name: 'Vendas de piernas', vars: [X(P.cream, { e: '#a89068' }), X(P.white, { e: '#7a7e96' })] },
    TW.pants({ len: 0.9, legDeco: (c, a, b, C) => lineEach(a, b, (x, y, i) => { if (i % 3 === 1) px(c, x, y, C.e); }), pat: (i, r) => ((i + r) % 4 === 0 ? 'e' : null) })));
  tinyItem('legs', Object.assign({ id: 20, name: 'Pantalón de payaso', vars: [X(P.blue, { e: '#ffd34a' }), X(P.red, { e: '#5ee08a' }), X(P.green, { e: '#ff8ab0' })] },
    TW.pants({ len: 0.8, w: 4, cuff: 'e', legDeco: (c, a, b, C) => lineEach(a, b, (x, y, i) => { if (i % 3 === 1) px(c, x, y, C.e); }) })));
  tinyItem('legs', Object.assign({ id: 21, name: 'Mallas negras', vars: [P.black, X(P.dgray, {}), X(P.purple, {})] }, TW.pants({ len: 0.9 })));
  tinyItem('legs', Object.assign({ id: 22, name: 'Tubos', vars: [P.silver, P.steel] },
    TW.pants({ len: 0.85, w: 3, legDeco: (c, a, b, C) => lineEach(a, b, (x, y, i) => { if (i % 2) px(c, x - 1, y, C.d); }) })));
  tinyItem('legs', Object.assign({ id: 23, name: 'Pantalón negro', vars: [P.black, P.dgray, P.navy] }, TW.pants({ len: 0.85 })));
  tinyItem('legs', Object.assign({ id: 24, name: 'Pantalón de pijama', vars: [X(P.sky, { e: '#ffffff' }), X(P.pink, { e: '#ffffff' }), X(P.green, { e: '#ffffff' })] },
    TW.pants({ len: 0.85, legDeco: (c, a, b, C) => lineEach(a, b, (x, y, i) => { if (i & 1) px(c, x, y, C.e); }), pat: (i) => (i & 1 ? 'e' : null) })));

  // ============================================================
  //  PIES
  // ============================================================
  tinyItem('feet', Object.assign({ id: 18, name: 'Patas de dino', vars: [P.green, P.purple, P.orange, P.sky] },
    TW.shoe(['.mmm...', 'lmmmmm.', 'mmmmmmw', 'kkkwkw.'], [-2, -4])));
  tinyItem('feet', Object.assign({ id: 19, name: 'Zapatones', vars: [X(P.red, { e: '#ffd34a' }), X(P.yellow, { e: '#e8343c' }), X(P.green, { e: '#ffffff' })] },
    TW.shoe(['.ee.....', '.mmmmmm.', 'lmmmmmmm', 'kkkkkkkk'], [-2, -4])));
  tinyItem('feet', Object.assign({ id: 20, name: 'Latas', vars: [X(P.silver, { e: '#e8343c' }), X(P.silver, { e: '#3a7ad8' })] },
    TW.shoe(['ldmmd.', 'leeed.', 'lmmmd.', 'kkkkk.'], [-2, -4])));
  tinyItem('feet', Object.assign({ id: 21, name: 'Pantuflas de conejo', vars: [X(P.pink, { e: '#ffc0d8' }), X(P.whiteE, { e: '#ff8ab0' }), X(P.sky, { e: '#ffffff' })] },
    TW.shoe(['.m.m..', '.e.e..', '.mmmm.', 'lmmmmk', 'kkkkkk'], [-2, -5])));

  // ============================================================
  //  ESPALDA
  // ============================================================
  tinyItem('back', Object.assign({ id: 12, name: 'Cola de dino', vars: [X(P.green, { e: '#fff08c' }), X(P.purple, { e: '#ffc0d8' }), X(P.orange, { e: '#fff08c' }), X(P.sky, { e: '#ffffff' })] },
    TW.back([
      '..........e....',
      '.........ee....',
      '..........ee...',
      '.........eem...',
      '..........emm..',
      '.........lmmd..',
      '........lmmmd..',
      '.......lmmmdd..',
      '....llmmmmdd...',
      '.llmmmmmddd....',
      'ldddddddd......',
    ], [-14, 0])));
  tinyItem('back', Object.assign({ id: 13, name: 'Capa de vampiro', vars: [X(P.black, { e: '#c8283c' }), X(P.purple, { e: '#c8283c' }), X(P.red, { e: '#24203a' })] },
    TW.cape({ len: 7, zig: true, pat: (i, r, w, n) => (i >= w - 2 && r > 0 ? 'e' : null) })));
  tinyItem('back', Object.assign({ id: 14, name: 'Alas de abeja', vars: [X(P.sky, { c: '#ffffff' }), X(P.white, { c: '#ffffff' })] },
    TW.back([
      '..lcc..',
      '.lcmmd.',
      'lcmmmd.',
      'lmmmd..',
      '.ddd...',
    ], [-9, 0])));
  tinyItem('back', Object.assign({ id: 15, name: 'Antena de cartón', vars: [X(P.tan, { e: '#e8343c' }), X(P.khaki, { e: '#5ee08a' })] },
    TW.back([
      '.ee.',
      'eeee',
      '.ee.',
      '.m..',
      '.m..',
      '.m..',
      '.m..',
      '.d..',
      '.d..',
      'kkk.',
    ], [-6, -15])));

  // ============================================================
  //  CONJUNTOS
  // ============================================================
  const S = (name, items) => tinySet({ name, items });
  S('Dinosaurio',      { head: [22, 0], torso: [23, 0], legs: [18, 0], feet: [18, 0], back: [12, 0] });
  S('Momia',           { head: [23, 0], torso: [24, 0], hands: [8, 0], legs: [19, 0] });
  S('Vampiro',         { head: [24, 0], face: [8, 0], neck: [6, 0], torso: [25, 0], hands: [10, 0], legs: [15, 1], feet: [3, 0], back: [13, 0] });
  S('Payaso',          { head: [25, 0], face: [9, 0], neck: [4, 0], torso: [26, 0], hands: [10, 0], legs: [20, 0], feet: [19, 0] });
  S('Abeja',           { head: [26, 0], torso: [27, 0], legs: [21, 0], back: [14, 0] });
  S('Robot de cartón', { head: [27, 0], torso: [28, 0], hands: [13, 0], legs: [22, 0], feet: [20, 0], back: [15, 0] });
  S('Calabaza',        { head: [28, 0], torso: [29, 0], legs: [23, 0], feet: [7, 3] });
  S('Pijama',          { head: [29, 0], face: [10, 0], torso: [30, 0], legs: [24, 0], feet: [21, 0] });
})();
