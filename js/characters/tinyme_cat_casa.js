'use strict';
// ============================================================
//  TinyME · CATÁLOGO 5: CON SABOR A CASA (docs/TINYME.md §9.1)
//  ¡Los id son PERMANENTES!
// ============================================================
(() => {
  const P = TP, X = TX, lineEach = tinyLineEach;
  const mid = w => w >> 1;

  // ============================================================
  //  CABEZA
  // ============================================================
  // chullo: gorro tejido con orejeras, rombos de colores, pompón y trencitas que cuelgan
  tinyItem('head', Object.assign({ id: 36, name: 'Chullo', vars: [
    X(P.red, { e: '#ffd34a', f: '#3ec0b0', c: '#ffffff' }), X(P.purple, { e: '#ff8ab0', f: '#ffd34a', c: '#ffffff' }),
    X(P.blue, { e: '#e8343c', f: '#ffd34a', c: '#ffffff' }), X(P.green, { e: '#ff7a2a', f: '#ffffff', c: '#e8343c' })] },
    TW.hat([
      '.....ef.....',
      '.....fe.....',
      '....lmmd....',
      '..lmmmmmmd..',
      '.lcfcfcfcfd.',
      '.memmemmemd.',
      'lmfmmfmmfmmd',
      'lcccccccccd.',
      '..lmmd......',
      '..lmed......',
      '..lmmd......',
      '...md.......',
      '...e........',
      '...f........',
    ], [-6, -12], {
      // orejera del otro lado: asoma por detrás de la cabeza, más oscura
      behind(c, Pp, C) { tinyStamp(c, ['lmmd', 'lmed', 'lmmd', '.md.', '.e..'], Pp.hd[0] + 3, Pp.hd[1] - 4, tinyShade(C)); },
    })));
  // audífonos rojos del canal: la diadema por arriba, la almohadilla cercana tapa la oreja
  // y la del otro lado asoma por detrás de la cabeza
  const cupNear = [
    '.kkk.',
    'kmmmk',
    'kmlmk',
    'kmmdk',
    'kmddk',
    '.kkk.',
  ], band = [
    '...kkkkk...',
    '..kmmmmmk..',
    '.km.....mk.',
    '.k.......k.',
  ];
  tinyItem('head', { id: 37, name: 'Audífonos rojos', vars: [X(P.red, {}), X(P.black, {}), X(P.blue, {}), X(P.whiteE, {})],
    behind(c, Pp, C) { tinyStamp(c, cupNear, Pp.hd[0] + 3, Pp.hd[1] - 5, tinyShade(C)); },
    draw(c, Pp, C) {
      tinyStamp(c, band, Pp.hd[0] - 6, Pp.hd[1] - 7, C);
      tinyStamp(c, cupNear, Pp.hd[0] - 5, Pp.hd[1] - 3, C);
    } });

  // ============================================================
  //  TORSO
  // ============================================================
  // poncho: tela ancha sin mangas con franjas tejidas y flecos abajo
  tinyItem('torso', Object.assign({ id: 38, name: 'Poncho', vars: [
    X(P.red, { e: '#ffd34a', f: '#24203a', c: '#3ec0b0' }), X(P.brown, { e: '#fff8e4', f: '#e8343c', c: '#ffd34a' }),
    X(P.purple, { e: '#ff8ab0', f: '#ffd34a', c: '#3ec0b0' }), X(P.teal, { e: '#ffffff', f: '#e8343c', c: '#ffd34a' })] },
    TW.shirt({ sleeve: 0, long: 3,
      pat: (i, r, w, n, C, longN) => {
        const last = n + longN;
        if (r === 0) return i < 2 ? 'd' : 'f';                                                     // cuello
        if (r === last) return (i & 1) ? '_' : 'e';                                                 // flecos
        if (r === 3 || r === n + 1) return 'f';
        if (r === 4 || r === n + 2) return ((i + r) % 3 === 0) ? 'c' : 'e';                         // franja con rombitos
        if (i === 0) return 'l';
        if (i >= w - 1) return 'd';
        return null;
      } })));
  // polera del canal: chaqueta a cuadros rojos y negros abierta, polo blanco con la R negra
  tinyItem('torso', Object.assign({ id: 39, name: 'Polera del canal', vars: [
    X(P.red, { e: '#ffffff', f: '#24203a', c: '#9aa0be' }), X(P.blue, { e: '#ffffff', f: '#24203a', c: '#9aa0be' }),
    X(P.green, { e: '#ffffff', f: '#24203a', c: '#9aa0be' }), X(P.purple, { e: '#ffffff', f: '#24203a', c: '#9aa0be' })] },
    TW.shirt({ sleeve: 0.85, cuff: 'c',
      pat: (i, r, w, n) => {
        const m = mid(w), R = ['ff.', 'f.f', 'ff.', 'f.f', 'f.f'];
        if (r === 0) return i < 3 ? 'k' : 'm';                                                       // capucha caída
        if (i >= m - 3 && i <= m + 1 && r < n) {                                                     // polo blanco abierto (a la izquierda: el brazo no tapa la R)
          const row = R[r - 1], ch = row && row[i - (m - 2)];
          return ch === 'f' ? 'f' : 'e';
        }
        if (r === n) return 'k';
        return (((i >> 1) + (r >> 1)) & 1) ? 'k' : (i === 0 ? 'l' : 'm');                             // cuadros "búfalo" (oscuros: la R negra resalta)
      } })));

  // ============================================================
  //  PIERNAS
  // ============================================================
  tinyItem('legs', Object.assign({ id: 32, name: 'Pantalón de bayeta', vars: [X(P.dbrown, { e: '#e8343c' }), X(P.black, { e: '#ffd34a' }), X(P.navy, { e: '#e8343c' })] },
    TW.pants({ len: 0.75, w: 3, cuff: 'd', pat: (i, r) => (r === 0 ? 'e' : null) })));

  // ============================================================
  //  PIES
  // ============================================================
  // ojotas: sandalias de llanta con tiras cruzadas (se ven los dedos blancos)
  tinyItem('feet', Object.assign({ id: 26, name: 'Ojotas', vars: [P.black, P.dbrown] },
    TW.shoe(['.mw.m.', 'wmwmww', 'kkkkkk'], [-2, -3])));

  // ============================================================
  //  ESPALDA
  // ============================================================
  tinyItem('back', Object.assign({ id: 19, name: 'Mochila roja', vars: [X(P.red, { e: '#24203a' }), X(P.black, { e: '#e8343c' }), X(P.blue, { e: '#ffffff' })] },
    TW.back([
      '..kkk..',
      '.lmmmd.',
      'lmmmmmd',
      'lmeeemd',
      'lmmemmd',
      'lmmemmd',
      'lmmmmmd',
      'ldddddk',
      '.kkkkk.',
    ], [-8, 0], ['k', 'm', 'm', 'm', 'd'], [-4, 1])));

  // ============================================================
  //  CONJUNTOS
  // ============================================================
  const S = (name, items) => tinySet({ name, items });
  S('Andino',          { head: [36, 0], torso: [38, 0], legs: [32, 0], feet: [26, 0] });
  S('Fan de RedStein', { head: [37, 0], torso: [39, 0], legs: [5, 1], feet: [7, 0], back: [19, 0] });
})();
