'use strict';
// ============================================================
//  TinyME · CATÁLOGO de ropa, accesorios y conjuntos (docs/TINYME.md §9)
// ------------------------------------------------------------
//  ¡Los id son PERMANENTES! Las piezas nuevas van al final de su ranura
//  con un id nuevo; nunca se reordenan ni se reutilizan (romperían códigos viejos).
//  Matrices: mirando a la derecha · '.' transparente · l luz, m base, d sombra, k sombra fuerte
//  (más los colores fijos de TINY_FIXED). "at" = esquina superior izquierda relativa al ancla.
// ============================================================
(() => {
  // ---------- paletas ----------
  const P = {
    red:    tpal('#ff7a6a', '#e8343c', '#a81c30', '#6a1028'),
    yellow: tpal('#fff08c', '#ffd34a', '#d8a020', '#9a6a14'),
    orange: tpal('#ffb070', '#ff7a2a', '#c8501c', '#8a3214'),
    black:  tpal('#5a5470', '#3a3450', '#24203a', '#141026'),
    white:  tpal('#ffffff', '#eef0f6', '#c9cce0', '#9aa0be'),
    whiteE: tpal('#ffffff', '#f2f3fa', '#bcc0d8', '#6e7494', { edge: 1 }),     // blanco con borde: se lee sobre el cuerpo blanco
    creamE: tpal('#fff8e4', '#f4e8c8', '#d8c49a', '#8a7450', { edge: 1 }),
    cream:  tpal('#fff8e4', '#f4e8c8', '#d8c49a', '#a89068'),
    tan:    tpal('#f0d890', '#d8b860', '#a8883a', '#6e5624'),
    khaki:  tpal('#e8d4a0', '#c8ac72', '#98804c', '#64522e'),
    brown:  tpal('#c88a5a', '#9a5e36', '#6e3e22', '#4a2816'),
    dbrown: tpal('#8a5a3a', '#6a3e26', '#4a2818', '#2e180e'),
    gray:   tpal('#b8bcd0', '#8a8ea8', '#5e627e', '#3e4058'),
    dgray:  tpal('#7a7e96', '#55586e', '#3a3c50', '#24263a'),
    navy:   tpal('#5a78c8', '#2e4a9a', '#1e3070', '#121c48'),
    blue:   tpal('#7ab8ff', '#3a7ad8', '#24509c', '#163266'),
    sky:    tpal('#c4e6ff', '#8ac8f4', '#5a96cc', '#3a6a9c'),
    denim:  tpal('#7a9ad8', '#4a6ab0', '#324a84', '#1e2e5a'),
    teal:   tpal('#8ae8d8', '#3ec0b0', '#24887e', '#165850'),
    mint:   tpal('#c8f4e0', '#8adcbc', '#56a888', '#367a60'),
    green:  tpal('#8ae07a', '#4ab04a', '#2e7a36', '#1a4e22'),
    olive:  tpal('#b8b870', '#8a8a48', '#5e602e', '#3c3e1c'),
    purple: tpal('#c8a0ff', '#8a5ae0', '#5e36a8', '#3a206e'),
    pink:   tpal('#ffc0d8', '#ff8ab0', '#d8507c', '#9a2e56'),
    straw:  tpal('#fff0a0', '#ecd070', '#c8a040', '#8a6a24'),
    silver: tpal('#ffffff', '#d4daea', '#9aa4c0', '#68728e'),
    gold:   tpal('#fff4a8', '#ffd34a', '#d89a20', '#8a5a10'),
  };
  // una paleta con extras (colores de detalle propios de esa variante)
  const X = (base, extra) => Object.assign({}, base, extra);

  // recorre una línea de píxeles (para estampados en mangas y perneras)
  function lineEach(a, b, fn) {
    let x0 = a[0], y0 = a[1]; const x1 = b[0], y1 = b[1];
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let err = dx + dy, i = 0;
    for (;;) { fn(x0, y0, i++); if (x0 === x1 && y0 === y1) break; const e2 = 2 * err; if (e2 >= dy) { err += dy; x0 += sx; } if (e2 <= dx) { err += dx; y0 += sy; } }
  }

  // ============================================================
  //  CABEZA
  // ============================================================
  tinyItem('head', Object.assign({ id: 1, name: 'Casco de bombero', vars: [X(P.red, { e: '#ffd34a', E: '#c8901e' }), X(P.yellow, { e: '#e8343c', E: '#a81c30' }), X(P.black, { e: '#ffd34a', E: '#c8901e' })] },
    TW.hat([
      '......lmmd.....',
      '....llmmmmmd...',
      '...lmmmmeEmmd..',
      '..lmmmmmEeEmdd.',
      '..lmmmmmmEmmmd.',
      '.lmmmmmmmmmmmdd',
      'kkddddddddddddk',
      'kdk............',
      '.k.............',
    ], [-7, -9])));
  tinyItem('head', Object.assign({ id: 2, name: 'Gorro de chef', vars: [X(P.whiteE, { e: '#6e7494' }), X(P.whiteE, { e: '#e8343c' }), X(P.creamE, { e: '#8a7450' })] },
    TW.hat([
      '...kkk.kkk...',
      '..klllkllmk..',
      '.kllllllllmk.',
      'klllmlllmlmmk',
      'kllmllllmlmdk',
      '.kmmlmmmmmdk.',
      '..kmmmmmmmk..',
      '..eeeeeeeee..',
      '..kkkkkkkkk..',
    ], [-6, -13])));
  tinyItem('head', Object.assign({ id: 3, name: 'Gorro quirúrgico', vars: [X(P.teal, { e: '#ffffff' }), X(P.sky, { e: '#ffffff' }), X(P.pink, { e: '#ffffff' })] },
    TW.hat([
      '...lmmmmd...',
      '.llmmemmmd..',
      'lmmmmmmmemd.',
      'lmemmmmmmmdd',
      'kddddddddddk',
      'mk..........',
      '.d..........',
    ], [-6, -7])));
  tinyItem('head', Object.assign({ id: 4, name: 'Sombrero de detective', vars: [X(P.brown, { e: '#2a1a12' }), X(P.gray, { e: '#24203a' }), X(P.black, { e: '#e8343c' })] },
    TW.hat([
      '.....lmm.md.....',
      '....lmmmmmmd....',
      '....lmmmmmmd....',
      '....eeeeeeee....',
      '.llmmmmmmmmmmmd.',
      'kddddddddddddddk',
    ], [-8, -10])));
  tinyItem('head', Object.assign({ id: 5, name: 'Sombrero de paja', vars: [X(P.straw, { e: '#e8343c' }), X(P.straw, { e: '#3a7ad8' }), X(P.tan, { e: '#3a3450' })] },
    TW.hat([
      '......lmmmd......',
      '.....lmdmdmd.....',
      '.....eeeeeee.....',
      '.llmmmdmmdmmdmmd.',
      'kldmdmdmdmdmdmddk',
      '.kkddddddddddddk.',
    ], [-8, -9])));
  tinyItem('head', Object.assign({ id: 6, name: 'Sombrero con velo', tapaCara: true, vars: [X(P.cream, { e: '#3a3450', f: '#9a9eb8' }), X(P.white, { e: '#3a3450', f: '#9a9eb8' })] },
    TW.hat([
      '.....lmmmmd.....',
      '....lmmmmmmd....',
      '..llmmmmmmmmdd..',
      'kddddddddddddddk',
      '.e..f...f...f.e.',
      '.e....f...f...e.',
      '.e..f...f...f.e.',
      '.e....f...f...e.',
      '.e..f...f...f.e.',
      '.e....f...f...e.',
      '.e..f...f...f.e.',
      '.eeeeeeeeeeeeee.',
    ], [-8, -9])));
  tinyItem('head', Object.assign({ id: 7, name: 'Casco de obra', vars: [P.yellow, P.orange, P.white, P.blue] },
    TW.hat([
      '.....lmmmd....',
      '...llmlmmmmd..',
      '..lmmmlmmmmmd.',
      '..lmmmlmmmmmdd',
      '.kddddddddddddk',
    ], [-7, -8])));
  tinyItem('head', Object.assign({ id: 8, name: 'Gorro de marinero', vars: [X(P.navy, { e: '#e8343c', E: '#ff7a6a', f: '#ffffff' }), X(P.white, { e: '#e8343c', E: '#ff7a6a', f: '#2e4a9a' })] },
    TW.hat([
      '......eE.....',
      '.....eeEe....',
      '..lmmmeemmd..',
      '.lmmmmmmmmmd.',
      '.lmmmmmmmmmdd',
      '..fffffffff..',
      '..kkkkkkkkk..',
    ], [-6, -11])));
  tinyItem('head', Object.assign({ id: 9, name: 'Gorra de cartero', vars: [X(P.blue, { e: '#ffd34a' }), X(P.navy, { e: '#ffd34a' }), X(P.red, { e: '#ffffff' })] },
    TW.hat([
      '...lmmmmmmd..',
      '..lmmmmmmmmd.',
      '..lmmmmmmmmd.',
      '..eeeeeeeeee.',
      '..kkkkkkkkkkk',
      '.........kkkk',
    ], [-6, -9])));

  // ============================================================
  //  CARA (al frente de la cabeza, a la derecha)
  // ============================================================
  tinyItem('face', Object.assign({ id: 1, name: 'Mascarilla', vars: [X(P.sky, {}), X(P.white, {}), X(P.mint, {})] },
    TW.hat([
      'dd..lmmmm.',
      '....lmmmmm',
      '....ldddmm',
      '....lmmmmd',
      '.....dddd.',
    ], [-4, -1])));
  tinyItem('face', Object.assign({ id: 2, name: 'Gafas protectoras', vars: [X(P.dgray, { c: '#c4f0ff', C: '#7ad0f4' }), X(P.orange, { c: '#c4f0ff', C: '#7ad0f4' }), X(P.green, { c: '#fff4a8', C: '#e8c84a' })] },
    TW.hat([
      '.....kkkkkk.',
      'mmmmmkccCck.',
      'ddddkkcCCCkk',
      '.....kkkkkk.',
    ], [-6, -3])));
  tinyItem('face', Object.assign({ id: 3, name: 'Bigote postizo', vars: [X(P.dbrown, {}), X(P.black, {}), X(P.gold, {}), X(P.white, {})] },
    TW.hat([
      '..lmm.lmm.',
      '.lmmmmmmmd',
      'kmd.ddd.dk',
    ], [-1, 1])));

  // ============================================================
  //  CUELLO
  // ============================================================
  tinyItem('neck', Object.assign({ id: 1, name: 'Pañuelo de chef', vars: [P.red, P.white, P.blue] },
    TW.neck([
      '.lmmmmd.',
      'lmmmmmmd',
      '...lmd..',
      '...md...',
    ], [-4, -1])));
  tinyItem('neck', Object.assign({ id: 2, name: 'Pañuelo', vars: [X(P.red, { e: '#ffffff' }), X(P.blue, { e: '#ffffff' }), X(P.green, { e: '#ffffff' })] },
    TW.neck([
      'lmmmmmmd',
      'lmemmemd',
      '.lmmmmd.',
      '..lmed..',
      '...md...',
    ], [-4, -1])));
  tinyItem('neck', Object.assign({ id: 3, name: 'Pañuelo marinero', vars: [P.red, P.navy, P.yellow] },
    TW.neck([
      '..lmmd..',
      '...md...',
      '..lmmd..',
      '..m..d..',
      '.lm..dd.',
    ], [-3, 0])));

  // ============================================================
  //  TORSO
  // ============================================================
  const mid = w => w >> 1;
  tinyItem('torso', Object.assign({ id: 1, name: 'Chaqueta de bombero', vars: [X(P.tan, { e: '#fff08c', E: '#c9d4ea' }), X(P.black, { e: '#fff08c', E: '#c9d4ea' }), X(P.red, { e: '#fff08c', E: '#c9d4ea' })] },
    TW.shirt({ sleeve: 0.82, cuff: 'e',
      pat: (i, r, w, n) => r === 0 && (i < 2 || i > w - 3) ? 'k' : (r === n - 2 ? (i === mid(w) ? 'k' : 'e') : r === n - 1 ? (i === mid(w) ? 'k' : 'E') : i === mid(w) && r > 0 ? 'k' : null) })));
  tinyItem('torso', Object.assign({ id: 2, name: 'Chaqueta de chef', vars: [P.whiteE, X(P.black, {}), X(P.whiteE, { k: '#c8283c' })] },
    TW.shirt({ sleeve: 0.82, cuff: 'd',
      pat: (i, r, w, n) => r === 0 ? (i > 1 && i < w - 2 ? 'd' : null) : (r % 2 === 1 && r < n && (i === mid(w) - 1 || i === mid(w) + 2)) ? 'k' : (i === mid(w) + 1 && r > 0 ? 'd' : null) })));
  tinyItem('torso', Object.assign({ id: 3, name: 'Bata', vars: [P.teal, P.sky, P.mint, P.pink] },
    TW.shirt({ sleeve: 0.5, long: 4,
      pat: (i, r, w, n) => r === 0 && i > 2 && i < w - 3 ? (i === mid(w) ? 'k' : 'd') : (r === 1 && i === mid(w) ? 'd' : (r === 3 && i === 2 ? 'k' : null)) })));
  tinyItem('torso', Object.assign({ id: 4, name: 'Bata de laboratorio', vars: [X(P.whiteE, { e: '#3a7ad8' }), X(P.creamE, { e: '#e8343c' })] },
    TW.shirt({ sleeve: 0.85, long: 5, cuff: 'd',
      pat: (i, r, w, n, C, ln) => {
        const m = mid(w);
        if (r < 4 && (i === m || i === m + 1) && r >= 1) return i === m ? 'e' : 'b';            // camisa y corbata asomando
        if (r < 4 && (i === m - 1 || i === m + 2)) return 'd';                                      // solapas
        if (r > 3 && i === m) return 'd';                                                           // abertura
        if (r === 3 && i === 1) return 'e';                                                         // bolígrafo en el bolsillo
        if (r === 4 && (i === 1 || i === 2)) return 'd';
        return null;
      } })));
  tinyItem('torso', Object.assign({ id: 5, name: 'Gabardina', vars: [P.khaki, P.gray, P.black, P.brown] },
    TW.shirt({ sleeve: 0.85, long: 5, cuff: 'k',
      pat: (i, r, w, n, C, ln) => {
        const m = mid(w);
        if (r === 0) return i < 3 ? 'k' : i > w - 4 ? 'd' : null;                                   // cuello levantado
        if (r === n - 1) return i === m + 1 ? 'y' : 'k';                                           // cinturón con hebilla
        if (r < n - 1 && (i === m - 1 || i === m + 2) && r % 2 === 1) return 'k';                  // botones dobles
        if (r > n && i === m) return 'd';
        return null;
      } })));
  tinyItem('torso', Object.assign({ id: 6, name: 'Overol con tirantes', vars: [X(P.denim, { e: '#ffd34a' }), X(P.brown, { e: '#ffd34a' }), X(P.red, { e: '#ffd34a' })] },
    TW.shirt({ sleeve: 0,
      pat: (i, r, w, n) => {
        const m = mid(w);
        if (r < 3) { if (i === 1 || i === w - 2) return r === 2 ? 'e' : 'd'; if (r === 2 && i >= m - 1 && i <= m + 1) return 'm'; return '_'; }
        if (r === 3 && i === m) return 'k';
        return null;
      } })));
  tinyItem('torso', Object.assign({ id: 7, name: 'Traje de apicultor', vars: [X(P.creamE, { e: '#a89068' }), X(P.whiteE, { e: '#9aa0be' })] },
    TW.shirt({ sleeve: 0.85, sleeveW: 3, cuff: 'e',
      pat: (i, r, w, n) => (i === mid(w) && r > 0 ? 'e' : r === 0 ? 'd' : (r === 4 && i === w - 3 ? 'e' : null)) })));
  tinyItem('torso', Object.assign({ id: 8, name: 'Chaleco reflectante', vars: [X(P.orange, { e: '#fff08c', E: '#d4daea' }), X(P.yellow, { m: '#e4f44a', l: '#f4ff9a', d: '#a8b42a', e: '#d4daea', E: '#ffffff' })] },
    TW.shirt({ sleeve: 0,
      pat: (i, r, w, n) => {
        const m = mid(w);
        if (r === 0) return i === 1 || i === w - 2 ? 'e' : '_';
        if (r === n - 2) return 'e';
        if ((i === 1 || i === w - 2) && r < n - 2) return 'e';
        if (i === m) return 'd';
        return null;
      } })));
  tinyItem('torso', Object.assign({ id: 9, name: 'Camisa marinera', vars: [X(P.whiteE, { e: '#2e4a9a', E: '#1e3070' }), X(P.whiteE, { e: '#e8343c', E: '#a81c30' })] },
    TW.shirt({ sleeve: 0.82, cuff: 'e',
      pat: (i, r, w, n) => {
        const m = mid(w);
        if (r === 0) return i === 0 ? 'E' : 'e';                                                   // cuello marinero
        if (r === 1) return (i <= 1 || i >= w - 2) ? 'e' : (i === m || i === m + 1 ? 'E' : null);
        if (r === 2 && (i === m || i === m + 1)) return 'e';
        if (r === n - 1) return 'e';
        return null;
      } })));
  tinyItem('torso', Object.assign({ id: 10, name: 'Chaqueta de cartero', vars: [X(P.blue, { e: '#ffd34a' }), X(P.navy, { e: '#ffd34a' }), X(P.red, { e: '#ffffff' })] },
    TW.shirt({ sleeve: 0.82, cuff: 'e',
      pat: (i, r, w, n) => {
        const m = mid(w);
        if (r === 0) return i > 1 && i < w - 2 ? 'e' : null;
        if (i === m && r > 0) return r % 2 ? 'e' : 'd';
        if (r === 3 && (i === 2 || i === 3)) return 'd';
        if (r === 2 && i === 2) return 'e';                                                        // insignia
        return null;
      } })));

  // ============================================================
  //  MANOS
  // ============================================================
  tinyItem('hands', Object.assign({ id: 1, name: 'Guantes gruesos', vars: [P.tan, P.black, P.yellow] }, TW.glove({ big: true, cuff: 2, cuffCol: 'k' })));
  tinyItem('hands', Object.assign({ id: 2, name: 'Guantes de látex', vars: [P.sky, P.purple, P.white] }, TW.glove({ cuff: 1, cuffCol: 'm' })));
  tinyItem('hands', Object.assign({ id: 3, name: 'Guantes de goma', vars: [P.yellow, P.pink, P.green] }, TW.glove({ cuff: 3, cuffCol: 'm' })));
  tinyItem('hands', Object.assign({ id: 4, name: 'Guantes de cuero', vars: [P.brown, P.black, P.dbrown] }, TW.glove({ cuff: 1, cuffCol: 'd' })));
  tinyItem('hands', Object.assign({ id: 5, name: 'Guantes de trabajo', vars: [X(P.cream, {}), X(P.orange, {}), X(P.gray, {})] },
    TW.glove({ big: true, cuff: 2, cuffCol: 'd', deco: (c, h, C) => px(c, h[0] - 1, h[1], C.k) })));

  // ============================================================
  //  PIERNAS
  // ============================================================
  tinyItem('legs', Object.assign({ id: 1, name: 'Pantalón de bombero', vars: [X(P.tan, { e: '#fff08c' }), X(P.black, { e: '#fff08c' }), X(P.red, { e: '#fff08c' })] },
    TW.pants({ len: 0.85, cuff: 'e', w: 3 })));
  tinyItem('legs', Object.assign({ id: 2, name: 'Pantalón a cuadros', vars: [X(P.whiteE, { e: '#24203a' }), X(P.whiteE, { e: '#a81c30' }), X(P.whiteE, { e: '#2e4a9a' })] },
    TW.pants({ len: 0.85, legCol: 'm',
      legDeco: (c, a, b, C) => lineEach(a, b, (x, y, i) => { px(c, x + (i & 1), y, C.e); }),
      pat: (i, r) => ((i + r) & 1 ? 'e' : null) })));
  tinyItem('legs', Object.assign({ id: 3, name: 'Pantalón quirúrgico', vars: [P.teal, P.sky, P.mint, P.pink] }, TW.pants({ len: 0.85 })));
  tinyItem('legs', Object.assign({ id: 4, name: 'Pantalón de vestir', vars: [P.dgray, P.black, P.navy, P.brown] },
    TW.pants({ len: 0.85, pat: (i, r) => (r === 0 ? 'k' : i === 3 ? 'd' : null) })));
  tinyItem('legs', Object.assign({ id: 5, name: 'Jean', vars: [X(P.denim, { e: '#a8c4f0' }), X(P.black, { e: '#7a7e96' }), X(P.sky, { e: '#e4f2ff' })] },
    TW.pants({ len: 0.85, cuff: 'e', pat: (i, r) => (r === 0 ? (i === 3 ? 'y' : 'k') : null) })));
  tinyItem('legs', Object.assign({ id: 6, name: 'Pantalón de apicultor', vars: [X(P.creamE, { e: '#a89068' }), X(P.whiteE, { e: '#9aa0be' })] },
    TW.pants({ len: 0.85, w: 3, cuff: 'e' })));
  tinyItem('legs', Object.assign({ id: 7, name: 'Pantalón campana', vars: [P.navy, P.whiteE, P.denim] },
    TW.pants({ len: 0.85, legDeco: (c, a, b, C) => { rect(c, b[0] - 2, b[1] - 1, 4, 2, C.m); px(c, b[0] - 2, b[1], C.d); } })));

  // ============================================================
  //  PIES (el pie mira a la derecha; at relativo al punto del pie, en el suelo)
  // ============================================================
  tinyItem('feet', Object.assign({ id: 1, name: 'Botas de goma', vars: [P.yellow, P.black, P.red, P.green] },
    TW.shoe(['.lmm..', '.mmmmm', 'kkkkkk'], [-2, -3], 4)));
  tinyItem('feet', Object.assign({ id: 2, name: 'Zuecos', vars: [P.white, P.sky, P.pink, P.green] },
    TW.shoe(['.lmmm.', 'lmmmmd', '.kkkk.'], [-2, -3])));
  tinyItem('feet', Object.assign({ id: 3, name: 'Zapatos de charol', vars: [X(P.black, { l: '#ffffff' }), X(P.brown, { l: '#fff4e0' }), X(P.white, {})] },
    TW.shoe(['.mlm..', 'mmmmlm', 'kkkkkk'], [-2, -3])));
  tinyItem('feet', Object.assign({ id: 4, name: 'Botas de campo', vars: [P.brown, P.dbrown, P.olive] },
    TW.shoe(['.mlm..', '.mmmmm', 'kkkkkk'], [-2, -3], 3)));
  tinyItem('feet', Object.assign({ id: 5, name: 'Botas de seguridad', vars: [X(P.dbrown, { e: '#ffd34a' }), X(P.black, { e: '#ffd34a' })] },
    TW.shoe(['.mm...', '.mmeee', 'kkkkkk'], [-2, -3], 3)));
  tinyItem('feet', Object.assign({ id: 6, name: 'Zapatos náuticos', vars: [P.brown, P.navy, P.khaki] },
    TW.shoe(['..wm..', '.mmmmm', 'wwwwww'], [-2, -3])));
  tinyItem('feet', Object.assign({ id: 7, name: 'Zapatillas', vars: [P.red, P.blue, P.green, P.black] },
    TW.shoe(['.mmw..', 'lmmmmm', 'wwwwww'], [-2, -3])));

  // ============================================================
  //  ESPALDA
  // ============================================================
  tinyItem('back', Object.assign({ id: 1, name: 'Tanque de aire', vars: [X(P.yellow, {}), X(P.silver, {}), X(P.red, {})] },
    TW.back([
      '..gG.',
      '.kGGk',
      'lmmmd',
      'lmmmd',
      'lmmmd',
      'lmmmd',
      'lmmmd',
      'lmmmd',
      '.ddd.',
    ], [-7, -2])));
  tinyItem('back', Object.assign({ id: 2, name: 'Salvavidas', vars: [X(P.white, { e: '#e8343c', E: '#a81c30' }), X(P.orange, { e: '#ffffff', E: '#c9cce0' })] },
    TW.back([
      '..eemm..',
      '.eeEmmm.',
      'eeE..mmd',
      'eE....md',
      'lm....eE',
      'mm....EE',
      '.mmdEEE.',
      '..mdEE..',
    ], [-10, 0])));
  tinyItem('back', Object.assign({ id: 3, name: 'Bolsa de cartas', vars: [X(P.brown, { e: '#ffffff' }), X(P.navy, { e: '#ffffff' })] },
    Object.assign(TW.back([
      '...ew..',
      '..eeew.',
      'lmmmmmd',
      'lmmmmmd',
      'kkkkkkk',
      'lmmmmmd',
      'lmmmmmd',
      '.ddddd.',
    ], [-9, 2]), {
      front(c, P, C) { pline(c, P.neck[0] - 2, P.neck[1] + 1, P.hip[0] + 3, P.hip[1] - 1, 1, C.d); },
    })));

  // ============================================================
  //  CONJUNTOS (recetas: [id de pieza, variante])
  // ============================================================
  const S = (name, items, extra) => tinySet(Object.assign({ name, items }, extra || {}));
  S('Bombero',    { head: [1, 0], torso: [1, 0], hands: [1, 0], legs: [1, 0], feet: [1, 0], back: [1, 0] });
  S('Chef',       { head: [2, 0], neck: [1, 0], torso: [2, 0], legs: [2, 0], feet: [2, 0] });
  S('Médico',     { head: [3, 0], face: [1, 0], torso: [3, 0], hands: [2, 0], legs: [3, 0], feet: [2, 0] });
  S('Científico', { face: [2, 0], torso: [4, 0], hands: [3, 0], legs: [4, 0], feet: [3, 0] });
  S('Detective',  { head: [4, 0], face: [3, 0], torso: [5, 0], hands: [4, 0], legs: [4, 0], feet: [3, 0] });
  S('Granjero',   { head: [5, 0], neck: [2, 0], torso: [6, 0], legs: [5, 0], feet: [4, 0] });
  S('Apicultor',  { head: [6, 0], torso: [7, 0], hands: [1, 0], legs: [6, 0], feet: [1, 0] });
  S('Obrero',     { head: [7, 0], face: [2, 1], torso: [8, 0], hands: [5, 0], legs: [5, 0], feet: [5, 0] });
  S('Marinero',   { head: [8, 1], neck: [3, 0], torso: [9, 0], legs: [7, 0], feet: [6, 0], back: [2, 0] });
  S('Cartero',    { head: [9, 0], torso: [10, 0], legs: [4, 2], feet: [7, 1], back: [3, 0] });
})();
