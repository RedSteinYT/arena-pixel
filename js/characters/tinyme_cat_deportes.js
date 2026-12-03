'use strict';
// ============================================================
//  TinyME · CATÁLOGO 4: DEPORTES Y ESTILO (docs/TINYME.md §9.1)
//  ¡Los id son PERMANENTES!
// ============================================================
(() => {
  const P = TP, X = TX, lineEach = tinyLineEach;
  const mid = w => w >> 1;

  // ============================================================
  //  CABEZA
  // ============================================================
  tinyItem('head', Object.assign({ id: 30, name: 'Gorra de béisbol', vars: [X(P.navy, { e: '#ffffff' }), X(P.red, { e: '#ffffff' }), X(P.black, { e: '#ffd34a' }), X(P.green, { e: '#ffffff' })] },
    TW.hat([
      '....lmmmmd...',
      '..lmmmmmmmmd.',
      '.lmmmmmmeemd.',
      '.lmmmmmmmmmd.',
      '.kkkkkkkkkmmm',
      '.........kkkk',
    ], [-6, -9])));
  tinyItem('head', Object.assign({ id: 31, name: 'Gorro con pompón', vars: [X(P.red, { e: '#ffffff', f: '#ffffff' }), X(P.blue, { e: '#ffffff', f: '#ffd34a' }), X(P.green, { e: '#ffffff', f: '#e8343c' }), X(P.purple, { e: '#ffd34a', f: '#ffffff' })] },
    TW.hat([
      '.....ff.....',
      '....ffff....',
      '.....ff.....',
      '...lmmmmd...',
      '..lmmmmmmd..',
      '.lememememd.',
      '.lmmmmmmmmd.',
      'leeeeeeeeeed',
      'ldddddddddkd',
    ], [-6, -12])));
  // careta de buceo: cristal sobre los ojos, correa alrededor de la cabeza y el tubo hacia arriba
  tinyItem('head', Object.assign({ id: 32, name: 'Careta de buceo', vars: [X(P.yellow, { c: '#c4f0ff', C: '#7ad0f4' }), X(P.black, { c: '#c4f0ff', C: '#7ad0f4' }), X(P.pink, { c: '#c4f0ff', C: '#7ad0f4' })] },
    TW.hat([
      '.lm.........',
      '.lm.........',
      '.lm.........',
      '.lm.........',
      '.lm....kkkkk',
      'dlmddddkccCk',
      '.lm...kcCCCk',
      '.lm....kkkkk',
      '..md........',
    ], [-6, -8])));
  tinyItem('head', Object.assign({ id: 33, name: 'Gorra al revés', vars: [X(P.black, { e: '#ffd34a' }), X(P.red, { e: '#ffffff' }), X(P.blue, { e: '#ffffff' }), X(P.purple, { e: '#5ee08a' })] },
    TW.hat([
      '.....lmmmmd...',
      '...lmmmmmmmmd.',
      '...lmmmmmmmmd.',
      '...lmmmmmmmmd.',
      'mmmkkkkkkkkkk.',
      'kkkk..........',
    ], [-8, -9])));
  // peluca larga: flequillo encima y la melena cae por DETRÁS de la cabeza hasta los hombros
  const maneBack = [
    '..lmmmmmmd..',
    '.lmmmmmmmmd.',
    'lmmmmmmmmmmd',
    'lmmmmmmmmmmd',
    'lmmmmmmmmmd.',
    'lmmmmmmmmmd.',
    'lmmmmmmmd...',
    'lmmmmmmd....',
    'lmmdmmmd....',
    'lmdlmmd.....',
    'lmdlmd......',
    '.d..d.......',
  ], maneTop = [
    '...lmmmmmd..',
    '.lmmmmmmmmmd',
    'lmmmmmmmmdd.',
    'lmmmmd.dd...',
    'lmmd........',
  ];
  tinyItem('head', { id: 34, name: 'Peluca larga', vars: [X(P.black, {}), X(P.dbrown, {}), X(P.straw, {}), X(P.red, {})],
    behind(c, Pp, C) { tinyStamp(c, maneBack, Pp.hd[0] - 7, Pp.hd[1] - 6, tinyShade(C)); },
    draw(c, Pp, C) { tinyStamp(c, maneTop, Pp.hd[0] - 6, Pp.hd[1] - 7, C); } });
  tinyItem('head', Object.assign({ id: 35, name: 'Sombrero de copa', vars: [X(P.black, { e: '#e8343c' }), X(P.black, { e: '#8a5ae0' }), X(P.whiteE, { e: '#3a3450' }), X(P.dgray, { e: '#ffd34a' })] },
    TW.hat([
      '...lmmmmmd...',
      '...lmmmmmd...',
      '...lmmmmmd...',
      '...lmmmmmd...',
      '...lmmmmmd...',
      '...eeeeeee...',
      '...lmmmmmd...',
      '.kkkkkkkkkkk.',
    ], [-6, -13])));

  // ============================================================
  //  CARA
  // ============================================================
  tinyItem('face', Object.assign({ id: 11, name: 'Gafas de sol', vars: [X(P.black, { c: '#5a5470' }), X(P.black, { c: '#e8343c' }), X(P.gold, { c: '#3a3450' }), X(P.pink, { c: '#3a3450' })] },
    TW.hat([
      'kk...kkkkkkk',
      '..kkkcckcccm',
      '.....kkk.kk.',
    ], [-6, -3])));
  tinyItem('face', Object.assign({ id: 12, name: 'Gafas de esquí', vars: [X(P.blue, { c: '#ffb070', C: '#ff7a2a' }), X(P.black, { c: '#c8a0ff', C: '#8a5ae0' }), X(P.red, { c: '#fff08c', C: '#ffd34a' })] },
    TW.hat([
      'ddddd.kkkkkk',
      'mmmmmkcccCCk',
      'dddddkcCCCCk',
      '......kkkkk.',
    ], [-6, -3])));
  tinyItem('face', Object.assign({ id: 13, name: 'Gafas de estrella', vars: [X(P.gold, { c: '#ff8ab0' }), X(P.pink, { c: '#8a5ae0' }), X(P.sky, { c: '#ffd34a' })] },
    TW.hat([
      '....d....d..',
      'kk.dmd..dmd.',
      '..dmcmddmcmd',
      '...mmm..mmm.',
      '...d.d..d.d.',
    ], [-5, -4])));
  tinyItem('face', Object.assign({ id: 14, name: 'Monóculo', vars: [P.gold, P.silver] },
    TW.hat([
      '...lmd.',
      '..m.cm.',
      '..m..m.',
      '...md..',
      '...m...',
      '..m....',
      '.m.....',
    ], [-1, -4], { vars: [X(P.gold, { c: '#e4f6ff' }), X(P.silver, { c: '#e4f6ff' })] })));

  // ============================================================
  //  CUELLO
  // ============================================================
  tinyItem('neck', Object.assign({ id: 7, name: 'Collar de flores', vars: [X(P.pink, { e: '#ffd34a', f: '#ffffff' }), X(P.orange, { e: '#ffffff', f: '#e8343c' }), X(P.purple, { e: '#ffd34a', f: '#ffffff' })] },
    TW.neck([
      'feffmeffef',
      '.meffmeffm.',
      '...emffe..',
    ], [-5, 0])));
  // bufanda larga: da la vuelta al cuello y la punta cuelga por detrás con flecos
  tinyItem('neck', Object.assign({ id: 8, name: 'Bufanda larga', vars: [X(P.red, { e: '#ffffff' }), X(P.blue, { e: '#ffd34a' }), X(P.green, { e: '#ffffff' }), X(P.yellow, { e: '#e8343c' })] },
    TW.neck([
      '..lmmmmmmmd',
      '.lmeemmeemd',
      '.lmmd.dddd.',
      'lmmd.......',
      'leed.......',
      'lmmd.......',
      'leed.......',
      'lmmd.......',
      'e.e........',
    ], [-6, -1])));
  tinyItem('neck', Object.assign({ id: 9, name: 'Cadena dorada', vars: [P.gold, P.silver] },
    TW.neck([
      'm.......m',
      '.m.....m.',
      '..m...m..',
      '...lmd...',
      '...mmd...',
      '....d....',
    ], [-4, 0])));
  tinyItem('neck', Object.assign({ id: 10, name: 'Pajarita', vars: [P.black, P.red, X(P.purple, {}), X(P.gold, {})] },
    TW.neck([
      'lm.lmd',
      'lmmmmd',
      'ld.ldd',
    ], [-2, 0])));

  // ============================================================
  //  TORSO
  // ============================================================
  tinyItem('torso', Object.assign({ id: 31, name: 'Camiseta de fútbol', vars: [X(P.red, { e: '#ffffff' }), X(P.whiteE, { e: '#e8343c' }), X(P.blue, { e: '#ffffff' }), X(P.yellow, { e: '#24509c' })] },
    TW.shirt({ sleeve: 0.45, cuff: 'e',
      pat: (i, r, w, n) => {
        if (r === 0) return 'e';
        const m = mid(w);
        if ((r === 2 && i >= m && i <= m + 2) || (r === 3 && i === m + 2) || (r >= 4 && r <= 5 && i === m + 1)) return 'e';  // un 7 en el pecho
        return null;
      } })));
  tinyItem('torso', Object.assign({ id: 32, name: 'Camiseta de béisbol', vars: [X(P.whiteE, { e: '#2e4a9a' }), X(P.whiteE, { e: '#e8343c' }), X(P.cream, { e: '#3a3450', edge: 1 })] },
    TW.shirt({ sleeve: 0.5, cuff: 'e',
      pat: (i, r, w, n) => {
        if (r === 0) return 'e';
        if (i === mid(w) + 1) return (r & 1) ? 'e' : 'k';                                         // botones
        if (i > 0 && i < w - 1 && r < n && i % 3 === 1) return 'e';                               // raya diplomática
        return null;
      } })));
  tinyItem('torso', Object.assign({ id: 33, name: 'Chaqueta acolchada', vars: [X(P.red, { e: '#ffffff' }), X(P.blue, { e: '#ffffff' }), X(P.yellow, { e: '#3a3450' }), X(P.purple, { e: '#ffffff' })] },
    TW.shirt({ sleeve: 0.85, sleeveW: 3, cuff: 'e',
      pat: (i, r, w, n) => {
        if (r === 0) return i < 2 ? 'k' : 'e';                                                    // cuello de peluche
        if (i === mid(w) + 1 && r < n) return 'k';                                                // cierre
        if (r % 2 === 0 && i > 0 && i < w - 1 && r < n) return 'd';                               // costuras del acolchado
        return null;
      } })));
  tinyItem('torso', Object.assign({ id: 34, name: 'Traje de neopreno', vars: [X(P.black, { e: '#3ec0b0' }), X(P.black, { e: '#ff7a2a' }), X(P.navy, { e: '#ffd34a' })] },
    TW.shirt({ sleeve: 0.85, cuff: 'e', tight: true,
      pat: (i, r, w, n) => ((i === 1 || (r === 0 && i > 1)) ? 'e' : null) })));
  tinyItem('torso', Object.assign({ id: 35, name: 'Sudadera ancha', vars: [X(P.red, { e: '#ffd34a' }), X(P.black, { e: '#e8343c' }), X(P.green, { e: '#ffffff' }), X(P.sky, { e: '#ffffff' })] },
    TW.shirt({ sleeve: 0.9, sleeveW: 3, cuff: 'd', long: 2,
      pat: (i, r, w, n, C, longN) => {
        const m = mid(w);
        if (r === 0) return i < 3 ? 'd' : null;
        if (r >= 2 && r <= 3 && i >= m - 1 && i <= m + 1) return 'e';                              // estampado
        if (r === n + longN) return 'k';
        if (r >= n + longN - 1) return 'd';
        return null;
      } })));
  tinyItem('torso', Object.assign({ id: 36, name: 'Chaqueta de cuero', vars: [X(P.black, { e: '#d4daea' }), X(P.brown, { e: '#ffd34a' }), X(P.red, { e: '#d4daea' })] },
    TW.shirt({ sleeve: 0.85, cuff: 'k',
      pat: (i, r, w, n) => {
        const m = mid(w);
        if (r === 0 || (r === 1 && i < 3)) return 'l';                                            // solapas
        if (i === m + Math.max(0, 2 - r) && r < n) return 'e';                                    // cremallera cruzada
        if (r === 3 && i === 2) return 'e';                                                       // tachuela
        return null;
      } })));
  // frac: camisa blanca con pechera y faldones que cuelgan por detrás
  tinyItem('torso', Object.assign({ id: 37, name: 'Frac', vars: [X(P.black, {}), X(P.navy, {}), X(P.purple, {})] },
    TW.shirt({ sleeve: 0.85, cuff: 'w', long: 3,
      pat: (i, r, w, n) => {
        const m = mid(w);
        if (r > n) return i < 3 ? (i === 0 ? 'l' : r === n + 3 ? 'k' : 'm') : '_';                 // faldones atrás
        if (r < n && Math.abs(i - m - 1) < 2 && r < 5) return r === 2 ? 'k' : 'w';                  // pechera
        return null;
      } })));

  // ============================================================
  //  MANOS
  // ============================================================
  // guante de béisbol: solo en la mano de adelante (la otra va desnuda)
  tinyItem('hands', { id: 14, name: 'Guante de béisbol', vars: [X(P.brown, {}), X(P.dbrown, {}), X(P.black, {})],
    draw(c, h, s0, C, back) {
      const B = TINY_BODY;
      if (back) { tinyHand(c, h[0], h[1], B.d, B.m); return; }
      rect(c, h[0] - 2, h[1] - 3, 5, 5, C.m); rect(c, h[0] - 2, h[1] - 3, 4, 1, C.l);
      px(c, h[0] - 2, h[1] - 3, C.k); px(c, h[0] + 2, h[1] - 3, C.k);
      rect(c, h[0] - 1, h[1] - 1, 3, 1, C.d); px(c, h[0] + 2, h[1] + 1, C.k); px(c, h[0], h[1] + 1, C.d);
    } });
  tinyItem('hands', Object.assign({ id: 15, name: 'Mitones', vars: [X(P.red, { e: '#ffffff' }), X(P.blue, { e: '#ffffff' }), X(P.green, { e: '#ffffff' }), X(P.purple, { e: '#ffd34a' })] },
    TW.glove({ big: true, cuff: 2, cuffCol: 'e' })));
  tinyItem('hands', Object.assign({ id: 16, name: 'Guantes sin dedos', vars: [P.black, P.brown, P.red] },
    TW.glove({ cuff: 1, deco: (c, h) => { px(c, h[0] + 1, h[1] - 1, '#ffffff'); px(c, h[0], h[1] - 1, '#e6e8f3'); } })));

  // ============================================================
  //  PIERNAS
  // ============================================================
  tinyItem('legs', Object.assign({ id: 25, name: 'Bañador floreado', vars: [X(P.blue, { e: '#ffffff', f: '#ffd34a' }), X(P.orange, { e: '#ffffff', f: '#4ab04a' }), X(P.teal, { e: '#ff8ab0', f: '#ffffff' })] },
    TW.pants({ len: 0.45, w: 3, cuff: 'd', waistH: 3,
      legDeco: (c, a, b, C) => px(c, a[0], a[1] + 1, C.e),
      pat: (i, r) => ((i + r * 3) % 4 === 0 ? 'e' : (i + r) % 5 === 2 ? 'f' : null) })));
  tinyItem('legs', Object.assign({ id: 26, name: 'Short deportivo', vars: [X(P.whiteE, { e: '#e8343c' }), X(P.black, { e: '#ffffff' }), X(P.blue, { e: '#ffffff' }), X(P.red, { e: '#ffffff' })] },
    TW.pants({ len: 0.4, w: 3, legDeco: (c, a, b, C) => lineEach(a, b, (x, y) => px(c, x + 1, y, C.e)), pat: (i) => (i === 5 ? 'e' : null) })));
  tinyItem('legs', Object.assign({ id: 27, name: 'Pantalón de béisbol', vars: [X(P.whiteE, { e: '#2e4a9a' }), X(P.whiteE, { e: '#e8343c' }), X(P.cream, { e: '#3a3450', edge: 1 })] },
    TW.pants({ len: 0.7, cuff: 'e', legDeco: (c, a, b, C) => lineEach(a, b, (x, y, i) => { if (i > 0) px(c, x + 1, y, C.e); }), pat: (i, r) => (r === 0 ? 'e' : null) })));
  tinyItem('legs', Object.assign({ id: 28, name: 'Pantalón de nieve', vars: [X(P.navy, { e: '#ffffff' }), X(P.black, { e: '#e8343c' }), X(P.purple, { e: '#ffffff' }), X(P.red, { e: '#ffffff' })] },
    TW.pants({ len: 0.85, w: 3, legDeco: (c, a, b, C) => lineEach(a, b, (x, y, i) => { if (i === 3) px(c, x, y, C.e); }), pat: (i, r) => (r === 0 && i % 2 ? 'k' : null) })));
  tinyItem('legs', Object.assign({ id: 29, name: 'Neopreno', vars: [X(P.black, { e: '#3ec0b0' }), X(P.black, { e: '#ff7a2a' }), X(P.navy, { e: '#ffd34a' })] },
    TW.pants({ len: 0.9, legDeco: (c, a, b, C) => lineEach(a, b, (x, y) => px(c, x, y, C.e)) })));
  tinyItem('legs', Object.assign({ id: 30, name: 'Pantalón ancho', vars: [P.denim, P.khaki, P.black, P.olive] },
    TW.pants({ len: 0.95, w: 4, cuff: 'd', pat: (i, r) => (r === 0 ? 'k' : null),
      deco: (c, Pp, C, x0, y0) => { px(c, x0 + 1, y0 + 1, C.l); px(c, x0 + 5, y0 + 1, C.k); } })));
  tinyItem('legs', Object.assign({ id: 31, name: 'Pantalón con parches', vars: [X(P.black, { e: '#e8343c', f: '#ffd34a' }), X(P.denim, { e: '#ff8ab0', f: '#5ee08a' }), X(P.dgray, { e: '#e8343c', f: '#ffffff' })] },
    TW.pants({ len: 0.9, legDeco: (c, a, b, C) => lineEach(a, b, (x, y, i) => { if (i === 2) rect(c, x - 1, y, 2, 2, C.e); if (i === 5) px(c, x, y, C.f); }) })));

  // ============================================================
  //  PIES
  // ============================================================
  tinyItem('feet', Object.assign({ id: 22, name: 'Chimpunes', vars: [X(P.black, { e: '#ffffff' }), X(P.red, { e: '#ffffff' }), X(P.whiteE, { e: '#e8343c' }), X(P.yellow, { e: '#3a3450' })] },
    TW.shoe(['.mme..', 'lmmmem', 'kkkkkk', 'k.k.k.'], [-2, -3])));
  tinyItem('feet', Object.assign({ id: 23, name: 'Botas de esquí', vars: [X(P.red, { e: '#d4daea' }), X(P.blue, { e: '#d4daea' }), X(P.whiteE, { e: '#3a3450' })] },
    TW.shoe(['.lmme..', '.lmmmm.', 'lmemmmm', 'kkkkkkk'], [-2, -4], 3, 'm')));
  tinyItem('feet', Object.assign({ id: 24, name: 'Aletas', vars: [X(P.yellow, {}), X(P.blue, {}), X(P.pink, {}), X(P.black, {})] },
    TW.shoe(['.mm.......', 'lmmmmmmmm.', 'dddddmdmdm'], [-2, -3])));
  tinyItem('feet', Object.assign({ id: 25, name: 'Zapatillas altas', vars: [X(P.red, { e: '#ffffff' }), X(P.black, { e: '#ffffff' }), X(P.whiteE, { e: '#e8343c' }), X(P.purple, { e: '#5ee08a' })] },
    TW.shoe(['.mem..', '.memm.', 'lmmmem', 'wwwwww'], [-2, -4], 2, 'm')));

  // ============================================================
  //  ESPALDA
  // ============================================================
  tinyItem('back', Object.assign({ id: 16, name: 'Tabla de surf', vars: [X(P.yellow, { e: '#e8343c' }), X(P.sky, { e: '#ff7a2a' }), X(P.whiteE, { e: '#3ec0b0', edge: 0 }), X(P.pink, { e: '#ffffff' })] },
    TW.back([
      '..kk..',
      '.klmk.',
      'klmmdk',
      'klemdk',
      'klmedk',
      'klmmdk',
      'klemdk',
      'klmedk',
      'klmmdk',
      'klmmdk',
      'klemdk',
      'klmedk',
      'klmmdk',
      '.klmk.',
      '.kkdk.',
      '..kk..',
    ], [-7, -10])));
  tinyItem('back', Object.assign({ id: 17, name: 'Esquís', vars: [X(P.red, { e: '#ffffff' }), X(P.blue, { e: '#ffd34a' }), X(P.black, { e: '#5ee08a' })] },
    TW.back([
      'mm.mm',
      'km.km',
      'lm.lm',
      'lm.lm',
      'ee.ee',
      'lm.lm',
      'lm.lm',
      'lm.lm',
      'lm.lm',
      'lm.lm',
      'lm.lm',
      'kk.kk',
    ], [-7, -6])));
  tinyItem('back', Object.assign({ id: 18, name: 'Tanque de buceo', vars: [X(P.yellow, {}), X(P.silver, {}), X(P.orange, {})] },
    TW.back([
      '.kgk.',
      '.gGg.',
      'lmmmd',
      'lmmmd',
      'lmmmd',
      'lmmmd',
      'lmmmd',
      'lmmmd',
      '.ddd.',
    ], [-7, -2], ['k', 'k', 'k', '.k', '.k'], [-2, 1])));

  // ============================================================
  //  CONJUNTOS
  // ============================================================
  const S = (name, items) => tinySet({ name, items });
  S('Surfista',         { face: [11, 0], neck: [7, 0], legs: [25, 0], feet: [15, 0], back: [16, 0] });
  S('Futbolista',       { torso: [31, 0], legs: [26, 0], feet: [22, 0] });
  S('Beisbolista',      { head: [30, 0], torso: [32, 0], hands: [14, 0], legs: [27, 0], feet: [22, 0] });
  S('Esquiador',        { head: [31, 0], face: [12, 0], neck: [8, 0], torso: [33, 0], hands: [15, 0], legs: [28, 0], feet: [23, 0], back: [17, 0] });
  S('Buzo',             { head: [32, 0], torso: [34, 0], legs: [29, 0], feet: [24, 0], back: [18, 0] });
  S('Rapero',           { head: [33, 0], face: [11, 2], neck: [9, 0], torso: [35, 0], legs: [30, 0], feet: [25, 0] });
  S('Estrella de rock', { head: [34, 0], face: [13, 0], torso: [36, 0], hands: [16, 0], legs: [31, 0], feet: [9, 0] });
  S('Elegante',         { head: [35, 0], face: [14, 0], neck: [10, 0], torso: [37, 0], hands: [10, 0], legs: [23, 0], feet: [3, 0] });
})();
