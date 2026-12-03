'use strict';
// ============================================================
//  TinyME · PIEZAS SUELTAS (1/2): Cabeza, Cara y Cuello (docs/TINYME.md §9.2)
//  ¡Los id son PERMANENTES!
// ============================================================
(() => {
  const P = TP, X = TX;
  const animOf = Pp => (Pp.f && Pp.f.animT) || 0;

  // ============================================================
  //  CABEZA
  // ============================================================
  const H = (id, name, vars, rows, at, extra) => tinyItem('head', Object.assign({ id, name, vars }, TW.hat(rows, at, extra)));

  H(38, 'Boina', [P.black, P.red, P.navy, P.olive], [
    '......kd.....',
    '...lmmmmmmd..',
    '.lmmmmmmmmmmd',
    'lmmmmmmmmmmdd',
    '.kdddddddddk.',
  ], [-7, -8]);
  H(39, 'Bombín', [X(P.black, { e: '#9c1a30' }), X(P.dbrown, { e: '#24203a' }), X(P.gray, { e: '#24203a' })], [
    '....lmmmd....',
    '...lmmmmmd...',
    '..lmmmmmmmd..',
    '..eeeeeeeee..',
    '.kdddddddddk.',
  ], [-6, -10]);
  H(40, 'Sombrero de charro', [X(P.black, { e: '#ffd34a' }), X(P.cream, { e: '#8a5a32' }), X(P.dgray, { e: '#d4daea' })], [
    '......lmmd.......',
    '.....lmmmmd......',
    '.....lmmmmd......',
    '....eeeeeeee.....',
    'k.lmmmmmmmmmmd..k',
    'kmemememememememk',
    '.kkdddddddddddkk.',
  ], [-8, -12]);
  H(41, 'Gorro de fiesta', [X(P.pink, { e: '#ffd34a', f: '#3ec0b0' }), X(P.blue, { e: '#ffffff', f: '#ff8ab0' }), X(P.green, { e: '#ffd34a', f: '#e8343c' }), X(P.purple, { e: '#5ee08a', f: '#ffd34a' })], [
    '..f.f.',
    '...ff.',
    '..lmd.',
    '..eed.',
    '.lmmmd',
    '.eeeed',
    'lmmmmd',
    'kkkkkk',
  ], [-2, -12]);
  // gorro con hélice: la hélice gira (dos cuadros según el tiempo de animación)
  tinyItem('head', { id: 42, name: 'Gorro con hélice', vars: [X(P.red, { e: '#ffd34a', f: '#3a7ad8' }), X(P.blue, { e: '#ffd34a', f: '#e8343c' }), X(P.green, { e: '#ffffff', f: '#ffd34a' })],
    draw(c, Pp, C) {
      const x = Pp.hd[0], y = Pp.hd[1];
      tinyStamp(c, [
        '...lmeemd...',
        '..lmmeemmd..',
        '.lfmmeemmfd.',
        '.lffmeemffd.',
        'kkkkkkkkkkkk',
      ], x - 6, y - 8, C);
      rect(c, x - 1, y - 10, 1, 2, '#3a3450');
      if ((animOf(Pp) >> 2) & 1) { rect(c, x - 4, y - 11, 3, 1, C.e); rect(c, x, y - 11, 3, 1, C.f); }
      else { rect(c, x - 2, y - 11, 3, 1, C.f); px(c, x - 1, y - 12, C.e); }
      px(c, x - 1, y - 11, '#3a3450');
    } });
  H(43, 'Maceta con flor', [X(P.orange, { e: '#ff8ab0', f: '#ffd34a' }), X(P.orange, { e: '#e8343c', f: '#ffffff' }), X(P.dbrown, { e: '#c8a0ff', f: '#ffd34a' })], [
    '....e.e....',
    '...eefee...',
    '....e.e....',
    '.....V.....',
    '...v.V.....',
    '....vV.....',
    '.kkkkkkkkk.',
    '.lmmmmmmmd.',
    '..lmmmmmd..',
    '..ldddddd..',
  ], [-5, -14]);
  H(44, 'Cono de tráfico', [X(P.orange, { e: '#ffffff' }), X(P.yellow, { e: '#24203a' })], [
    '.....ld.....',
    '....lmmd....',
    '....eeee....',
    '...lmmmmd...',
    '...eeeeee...',
    '..lmmmmmmd..',
    'kkkkkkkkkkkk',
  ], [-6, -12]);
  H(45, 'Olla', [P.silver, X(P.red, {}), X(P.dgray, {})], [
    '.....kk.....',
    '....lmmd....',
    '.lmmmmmmmmd.',
    'kmmmmmmmmmmk',
    'kldmmmmmmddk',
    '.kkkkkkkkkk.',
  ], [-6, -9]);
  H(46, 'Balde', [X(P.blue, { e: '#9aa4c0' }), X(P.red, { e: '#9aa4c0' }), X(P.yellow, { e: '#9aa4c0' })], [
    '..kkkkkkkk..',
    '..lmmmmmmd..',
    '.lmmmmmmmmd.',
    '.lmmmmmmmmd.',
    'elmmmmmmmmde',
    'e.lmmmmmmd.e',
    '.e.kkkkkk.e.',
    '..eeeeeeee..',
  ], [-6, -6], { tapaCara: true });
  H(47, 'Orejas de gato', [X(P.black, { e: '#ff9ab8' }), X(P.pink, { e: '#ffffff' }), X(P.orange, { e: '#ffc0d8' })], [
    '.lk.....lk.',
    'lemk...lemk',
    'lmmd...lmmd',
    '.kkkkkkkkk.',
  ], [-5, -8]);
  H(48, 'Orejas de conejo', [X(P.whiteE, { e: '#ff9ab8' }), X(P.pink, { e: '#ffffff' }), X(P.dgray, { e: '#ff9ab8' })], [
    '.lm...lm.',
    '.lem..lem',
    '.lem..lem',
    '.lem..lem',
    '.lmm..lmm',
    '..lm...lm',
    'kkkkkkkkk',
  ], [-4, -11]);
  H(49, 'Cuernos de diablo', [P.red, P.black, X(P.purple, {})], [
    'l.........l',
    'lm.......lm',
    '.md.....md.',
    '.kkkkkkkkk.',
  ], [-5, -8]);
  // aureola: flota sobre la cabeza y sube y baja despacito
  tinyItem('head', { id: 50, name: 'Aureola', vars: [X(P.gold, {}), X(P.white, {})],
    draw(c, Pp, C) {
      const b = (animOf(Pp) >> 4) & 1;
      tinyStamp(c, ['..lmmmmd..', '.l......d.', '..dddddd..'], Pp.hd[0] - 5, Pp.hd[1] - 10 - b, C);
    } });
  // peluca afro: una nube de pelo; la parte de atrás va detrás de la cabeza
  tinyItem('head', { id: 51, name: 'Peluca afro', vars: [X(P.black, {}), X(P.dbrown, {}), X(P.orange, {}), X(P.pink, {})],
    behind(c, Pp, C) {
      tinyStamp(c, [
        '...lmmmmmmd...',
        '.lmmmmmmmmmmd.',
        'lmmmmmmmmmmmmd',
        'lmmmmmmmmmmmmd',
        'lmmmmmmmmmmmmd',
        'lmmmmmmmmmmmd.',
        '.lmmmmmmmmmd..',
        '..dmmmmmmdd...',
      ], Pp.hd[0] - 7, Pp.hd[1] - 9, tinyShade(C));
    },
    draw(c, Pp, C) {
      tinyStamp(c, [
        '..lmmmmmmd..',
        '.lmmmmmmmmmd',
        'lmmmmmmmmmdd',
        'lmmmd.dd.d..',
        'lmmd........',
        '.md.........',
      ], Pp.hd[0] - 7, Pp.hd[1] - 8, C);
    } });
  H(52, 'Cresta punk', [X(P.pink, {}), X(P.green, {}), X(P.blue, {}), X(P.red, {})], [
    '...l.l.l...',
    '..lmlmlml..',
    '.lmmmmmmmd.',
    '.lmmmmmmmd.',
    '..ddddddd..',
  ], [-6, -10]);
  H(53, 'Moño', [X(P.black, { e: '#e8343c' }), X(P.dbrown, { e: '#ffd34a' }), X(P.straw, { e: '#3a7ad8' })], [
    '...lmd.....',
    '..lmmmd....',
    '..lmmmd....',
    '...ede.....',
    '.lmmmmmmd..',
    'lmmmmmmmmd.',
    'lmmd...ddd.',
  ], [-6, -10]);
  H(54, 'Pañuelo pirata', [X(P.red, { e: '#ffffff' }), X(P.black, { e: '#ffffff' }), X(P.blue, { e: '#ffffff' })], [
    '...lmmmmmd..',
    '..lmmemmmed.',
    '.lmmmmmemmd.',
    'lmmemmmmmmmd',
    'emdkkkkkkkk.',
    'mmd.........',
    '.md.........',
    '..d.........',
  ], [-7, -7]);
  H(55, 'Vincha deportiva', [X(P.red, { e: '#ffffff' }), X(P.blue, { e: '#ffffff' }), X(P.whiteE, { e: '#e8343c' }), X(P.black, { e: '#ffd34a' })], [
    'm...........',
    'lm.lmmmmmd..',
    'dlmeeeeeeeed',
    'm.lmmmmmmmmd',
  ], [-6, -5]);
  H(56, 'Corona de papel', [X(P.yellow, { e: '#e8343c' }), X(P.pink, { e: '#3a7ad8' }), X(P.sky, { e: '#ffd34a' })], [
    'l..l..l..l.',
    'lm.lm.lm.lm',
    'lmmmmmmmmmd',
    'lmememememd',
    'kkkkkkkkkkk',
  ], [-5, -10]);
  H(57, 'Gorro de Papá Noel', [X(P.red, { e: '#ffffff' }), X(P.green, { e: '#ffffff' }), X(P.blue, { e: '#ffffff' })], [
    'ee...........',
    'eel..........',
    '..lmd........',
    '..lmmmd......',
    '...lmmmmd....',
    '..lmmmmmmmd..',
    '.eeeeeeeeeee.',
    '.deeeeeeeeed.',
  ], [-6, -12]);
  // antenas de alien: muelles en zigzag con bolitas que brillan
  tinyItem('head', { id: 58, name: 'Antenas de alien', vars: [X(P.green, { e: '#c8f4a0' }), X(P.purple, { e: '#ffc0ff' }), X(P.sky, { e: '#ffffff' })],
    draw(c, Pp, C) {
      const x = Pp.hd[0], y = Pp.hd[1], g = (animOf(Pp) >> 3) & 1;
      tinyStamp(c, [
        'lm.....lm.',
        'md.....md.',
        '.k.....k..',
        'k.......k.',
        '.k.....k..',
        'kkkkkkkkkk',
      ], x - 5, y - 11, C);
      if (g) { px(c, x - 5, y - 11, C.e); px(c, x + 2, y - 11, C.e); }
    } });

  // ============================================================
  //  CARA (las máscaras se ven como máscaras: borde, agujeros y su elástico)
  // ============================================================
  const F = (id, name, vars, rows, at, extra) => tinyItem('face', Object.assign({ id, name, vars }, TW.hat(rows, at, extra)));

  F(15, 'Máscara de hockey', [X(P.whiteE, { e: '#e8343c' }), X(P.cream, { e: '#3a3450', k: '#8a7450' })], [
    'k...lmmmmd.',
    '.k.lmememmd',
    '..klkmkkmkd',
    '...lmmmmmmd',
    '...lkmkmkmd',
    '...lmmmmmd.',
    '....lkmkd..',
    '.....ddd...',
  ], [-4, -5]);
  // máscara de lucha libre: cubre toda la cabeza con ribetes y los ojos rodeados
  F(16, 'Máscara de lucha libre', [X(P.red, { e: '#ffd34a', f: '#ffffff' }), X(P.blue, { e: '#ffffff', f: '#ffffff' }), X(P.black, { e: '#e8343c', f: '#ffffff' }), X(P.green, { e: '#ffd34a', f: '#ffffff' })], [
    '...lmmmd...',
    '..lmmeemd..',
    '.lmmeeemmd.',
    'lmmmmeefeef',
    'lmmmmefwefw',
    'mmmmmmeemee',
    'mmmmmmmmmdd',
    '.dmmmmekkd.',
    '..dddddkk..',
    '...kekek...',
  ], [-5, -5]);
  F(17, 'Máscara de zorro', [X(P.orange, { e: '#ffffff' }), X(P.white, { e: '#e8343c' })], [
    'k...lm..lm.',
    '.k.lmmmlmmd',
    '..klmmmmmmd',
    '...lmkmmkmd',
    '...eemmmmee',
    '....eemmeek',
    '......eek..',
  ], [-4, -7]);
  F(18, 'Máscara tiki', [X(P.brown, { e: '#ffd34a', f: '#e8343c' }), X(P.dbrown, { e: '#3ec0b0', f: '#ffd34a' })], [
    '....lmmmd.',
    '...lmememd',
    '...lmmmmmd',
    '...ekekekd',
    '...lmmmmmd',
    '...lmmfmmd',
    '...lkkkkkd',
    '...lkfkfkd',
    '....ddddd.',
  ], [-3, -7]);
  F(19, 'Máscara de comedia', [X(P.gold, { e: '#3a3450' }), X(P.whiteE, { e: '#3a3450' })], [
    'k...lmmmd.',
    '.k.lmmmmmd',
    '..klememmd',
    '...lmmmmmd',
    '...lememmd',
    '....leemd.',
    '.....dd...',
  ], [-4, -5]);
  F(20, 'Máscara de tragedia', [X(P.sky, { e: '#3a3450' }), X(P.whiteE, { e: '#3a3450' })], [
    'k...lmmmd.',
    '.k.lmmmmmd',
    '..klemmemd',
    '...lememmd',
    '...lmmmmmd',
    '....leemd.',
    '....lmmed.',
    '.....dd...',
  ], [-4, -5]);
  F(21, 'Máscara de gas', [X(P.olive, { c: '#c4f0ff', C: '#7ad0f4' }), X(P.dgray, { c: '#ffd34a', C: '#d8a020' })], [
    'k...kkkkk.',
    '.kkkcckcck',
    '...kCCkCCk',
    '...lmmmmd.',
    '....lmmd..',
    '...kgkgkk.',
    '...kGGGGk.',
    '....kkkk..',
  ], [-4, -4]);
  F(22, 'Careta de soldador', [X(P.dgray, { c: '#3ec0b0' }), X(P.navy, { c: '#ffd34a' }), X(P.black, { c: '#e8343c' })], [
    'k..lmmmmd.',
    '.klmmmmmmd',
    '..lmmmmmmd',
    '..lkkkkkkd',
    '..lkcccckd',
    '..lkkkkkkd',
    '..lmmmmmmd',
    '..lmmmmmmd',
    '...ddddd..',
  ], [-4, -6]);
  F(23, 'Gafas-nariz-bigote', [X(P.black, { e: '#ff9ab8', f: '#3a2420' })], [
    'kk..kkk.kkk',
    '..kkk.kkk.k',
    '....kkk.kkk',
    '.......eee.',
    '......ffeff',
    '.....ff..ff',
  ], [-5, -4]);
  F(24, 'Gafas redondas', [X(P.black, { c: '#e4f6ff' }), X(P.gold, { c: '#e4f6ff' }), X(P.red, { c: '#e4f6ff' })], [
    '.....mm..mm.',
    'mmm.mccmmccm',
    '....mccm.mcm',
    '.....mm..mm.',
  ], [-6, -4]);
  F(25, 'Gafas 3D', [X(P.whiteE, { c: '#e8343c', C: '#3ab0e8' })], [
    'kk...kkkkkkk',
    '..kkkkcckCCk',
    '.....kcckCCk',
    '.....kkkkkkk',
  ], [-6, -4]);
  F(26, 'Gafas de corazón', [X(P.pink, { c: '#e8343c' }), X(P.red, { c: '#ff8ab0' }), X(P.purple, { c: '#ffc0d8' })], [
    '.....mm.mmm.',
    'kkk.mccmmccm',
    '....mccmmccm',
    '.....mm..mm.',
  ], [-6, -4]);
  F(27, 'Bigote de manubrio', [P.black, P.dbrown, X(P.straw, {})], [
    'm.......m',
    'mm.mmm.mm',
    '.mmmmmmm.',
  ], [-1, 0]);
  F(28, 'Barba de chivo', [P.black, P.dbrown, X(P.gray, {})], [
    '..mmm.',
    '..mmd.',
    '..md..',
    '..d...',
  ], [1, 2]);
  // cara de papel: una hoja con una carita dibujada, pegada con cinta
  F(29, 'Cara de papel', [X(P.whiteE, { e: '#3a3450', f: '#ffe9a0' }), X(P.creamE, { e: '#e8343c', f: '#c4f0ff' })], [
    '...ff.....',
    '..lfmmmmmd',
    '..lmmmmmmd',
    '..lmmememd',
    '..lmmmmmmd',
    '..lmemmmed',
    '..lmmeeemd',
    '..lmmmmmff',
    '..ddddddf.',
  ], [-3, -5]);

  // ============================================================
  //  CUELLO
  // ============================================================
  const N = (id, name, vars, rows, at) => tinyItem('neck', Object.assign({ id, name, vars }, TW.neck(rows, at)));
  N(11, 'Corbata', [X(P.red, { e: '#ffffff' }), X(P.blue, { e: '#ffd34a' }), X(P.black, { e: '#e8343c' }), X(P.green, { e: '#ffffff' })], [
    'wlmdw',
    '.lmd.',
    '.mem.',
    '.lmd.',
    '.mem.',
    '.lmd.',
    '..d..',
  ], [-1, 0]);
  N(12, 'Collar de perlas', [X(P.cream, { e: '#fff8e4' }), X(P.pink, { e: '#ffffff' })], [
    'k.......k',
    'ek.....ke',
    'kek...kek',
    '.kekekek.',
  ], [-4, 0]);
  N(13, 'Medalla de oro', [X(P.red, { e: '#ffd34a', f: '#c8901e' }), X(P.blue, { e: '#ffd34a', f: '#c8901e' }), X(P.blue, { e: '#d4daea', f: '#7e8aa8' })], [
    'm.......m',
    '.m.....m.',
    '..m...m..',
    '...mmm...',
    '...eee...',
    '..eeeef..',
    '...eff...',
  ], [-4, 0]);
  N(14, 'Cascabel', [X(P.red, { e: '#ffd34a', f: '#c8901e' }), X(P.blue, { e: '#ffd34a', f: '#c8901e' }), X(P.pink, { e: '#ffd34a', f: '#c8901e' })], [
    'lmmmmmmmd',
    '...eef...',
    '...eff...',
    '....k....',
  ], [-4, 0]);
  N(15, 'Collar de pinchos', [X(P.black, {}), X(P.red, {})], [
    '.w..w..w.',
    'lmmmmmmmd',
    '.w.w..w..',
  ], [-4, -1]);
  N(16, 'Estola de plumas', [X(P.pink, {}), X(P.purple, {}), X(P.whiteE, {})], [
    '.lmlmlmlml.',
    'lmmmmmmmmmd',
    'lmd.....lmd',
    'lm.......md',
    'lmd.......d',
    '.d.........',
  ], [-5, -1]);
  N(17, 'Lazo', [P.red, P.pink, P.blue, P.yellow], [
    'lm...md',
    'lmmkmmd',
    'lmmmmmd',
    '..md.d.',
    '.md...d',
  ], [-3, 0]);
  N(18, 'Silbato', [X(P.blue, { e: '#d4daea' }), X(P.red, { e: '#d4daea' }), X(P.black, { e: '#ffd34a' })], [
    'm.......m',
    '.m.....m.',
    '..m...m..',
    '...mmm...',
    '...eeee..',
    '...eeek..',
  ], [-4, 0]);
})();
