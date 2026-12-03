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
  // audífonos rojos del canal (vista 3/4): la diadema abraza la cabeza por arriba, la almohadilla
  // cercana tapa la oreja y la del otro lado asoma por detrás, junto a la cara
  const phones = [
    '.....oooo....',
    '...oommmmoo..',
    '..ommooooomo.',
    '..omo.....omo',
    '.ooooo.....oo',
    'omlllmo......',
    'omlmmmo......',
    'ommmmdo......',
    'ommmddo......',
    '.ooooo.......',
  ], phoneFar = [
    '.oo.',
    'ommo',
    'ommo',
    'omdo',
    '.oo.',
  ];
  tinyItem('head', { id: 37, name: 'Audífonos rojos', vars: [X(P.red, {}), X(P.black, { l: '#7a7e96', m: '#3a3450', d: '#24203a' }), X(P.blue, {}), X(P.whiteE, {})],
    behind(c, Pp, C) { tinyStamp(c, phoneFar, Pp.hd[0] + 4, Pp.hd[1] - 3, tinyShade(C)); },
    draw(c, Pp, C) { tinyStamp(c, phones, Pp.hd[0] - 6, Pp.hd[1] - 7, C); } });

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
  // polera del canal: chaqueta a cuadros abierta (franjas oscuras), solapas marcadas
  // y el polo blanco con la R negra en el pecho
  tinyItem('torso', Object.assign({ id: 39, name: 'Polera del canal', vars: [
    X(P.red, { e: '#ffffff', E: '#c9cce0', f: '#1a1030', c: '#9aa0be' }), X(P.blue, { e: '#ffffff', E: '#c9cce0', f: '#1a1030', c: '#9aa0be' }),
    X(P.green, { e: '#ffffff', E: '#c9cce0', f: '#1a1030', c: '#9aa0be' }), X(P.purple, { e: '#ffffff', E: '#c9cce0', f: '#1a1030', c: '#9aa0be' })] },
    TW.shirt({ sleeve: 0.85, cuff: 'c',
      pat: (i, r, w, n) => {
        const m = mid(w), R = ['ff.', 'f.f', 'ff.', 'f.f', 'f.f'], t0 = m - 2, t1 = m + 1;
        if (r === n) return 'f';                                                                      // borde de abajo
        if (r === 0) return i <= t0 - 1 ? 'f' : i >= t0 && i <= t1 ? 'e' : 'm';                       // capucha caída · cuello
        if (i >= t0 && i <= t1) {                                                                     // polo blanco
          const ch = R[r - 1] && R[r - 1][i - t0];
          return ch === 'f' ? 'f' : (i === t1 && r > 1 ? 'E' : 'e');
        }
        if (i === t0 - 1 || i === t1 + 1) return 'k';                                                 // solapas de la chaqueta
        if (i === 0) return r % 3 === 1 ? 'd' : 'l';
        if (i >= w - 1) return 'd';
        return r % 3 === 1 ? 'k' : (i % 3 === 0 ? 'd' : 'm');                                          // cuadros: franjas cruzadas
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
      'lmmmmmd',
      'lddeddd',
      'lmmmmmd',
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
