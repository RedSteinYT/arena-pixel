'use strict';
// ============================================================
//  CÓDIGOS · HOMENAJES a los youtubers de la infancia de RedStein
// ------------------------------------------------------------
//  · El TinyME sigue siendo el TinyME: son DISFRACES hechos con cosas que representan a cada uno
//    (nada de imitar su cara ni su cuerpo). Cada uno es un conjunto que da su código.
//  · Los códigos y sus huellas: Codigos (js/characters/tinyme_codigos.js).
//  · Las piezas van del 600 en adelante en cada ranura. ¡Los id son PERMANENTES!
// ============================================================
(() => {
  const P = TP, X = TX;
  const animOf = Pp => (Pp && Pp.f && Pp.f.animT) || 0;
  const curT = () => (TINY_CUR.f && TINY_CUR.f.animT) || 0;
  const runOf = Pp => (Pp && Pp.f ? Math.min(4, Math.round(Math.abs(Pp.f.vx || 0))) : 0);
  const stamp = (c, rows, x, y, C) => tinyStamp(c, rows, x, y, C);
  const mid = w => w >> 1;
  const piece = (slot, id, name, code, vars, def) => tinyItem(slot, Object.assign({ id, name, vars, code }, def));
  const pet = (id, name, code, vars, fly, frames, extra) => tinyItem('pet', Object.assign({ id, name, code, vars, fly, frames }, extra || {}));
  // algo en la mano de adelante (se dibuja antes que la mano: así los dedos lo agarran)
  const hold = (fn, cuff) => ({
    draw(c, h, s0, C, back) {
      const B = TINY_BODY;
      if (cuff) { const dx = s0[0] - h[0], dy = s0[1] - h[1], L = Math.max(1, Math.hypot(dx, dy)); pline(c, Math.round(h[0] + dx / L), Math.round(h[1] + dy / L), Math.round(h[0] + dx / L * 3), Math.round(h[1] + dy / L * 3), 2, C[cuff]); }
      if (!back) fn(c, h, C, curT());
      tinyHand(c, h[0], h[1], back ? B.d : B.l, back ? B.m : B.l);
    },
  });
  // capucha de animal: la cabeza cubierta con su hueco para la cara (a la derecha) y sus orejas
  const hoodRows = ears => ears.concat([
    '...lmmmmmmmmdd.',
    '..lmmmmmmmmmmdd',
    '.lmmmmmmmmmmmmd',
    '.lmmmmmmmm.....',
    '.lmmmmmmm......',
    'lmmmmmmmm......',
    'lmmmmmmmm......',
    'lmmmmmmmmm.....',
    '.lmmmmmmmmmmmd.',
    '..dmmmmmmmmdd..',
    '...ddddddddd...',
  ]);

  // ============================================================
  //  1 · GERMÁN GARMENDIA — la época de la guitarra y el flequillo
  // ============================================================
  piece('head', 600, 'Peluca de flequillo', 'german', [tpal('#5a5070', '#2e2840', '#1c1830', '#0c0a18'), tpal('#8a6248', '#5a3a26', '#3a2416', '#1e120a')], {
    behind(c, Pp, C) { stamp(c, ['.lmmd', 'lmmmd', 'lmmmd', 'lmmd.', 'lmd..', '.d...'], Pp.hd[0] - 7, Pp.hd[1] - 1, tinyShade(C)); },
    draw(c, Pp, C) {
      stamp(c, [                                                                       // el flequillo le tapa los ojos, de lado
        '...lmmmmd.....',
        '.llmmmmmmmd...',
        'lmmlmmmmmmmd..',
        'lmmmlmmmmmmmd.',
        'lmmmmlmmmmmmmd',
        'lmmmmmmmmmmmd.',
        'lmmmmd.dmmmmd.',
        'lmmmd....dmd..',
        'lmmd......d...',
        'lmd...........',
        '.d............',
      ], Pp.hd[0] - 6, Pp.hd[1] - 7, C);
    } });
  piece('neck', 600, 'Bufanda a cuadros', 'german', [tpal('#ffffff', '#d4daea', '#3a3450', '#24203a'), tpal('#ffffff', '#ffd0d0', '#c8283c', '#6a1028')], {
    draw(c, Pp, C) {
      const x0 = Pp.neck[0] - 4, y0 = Pp.neck[1] - 1;
      const M = ['.xxxxxxx..', 'xxxxxxxxx.', '.xxxxxxxx.', '....xxx...', '....xxx...', '....xxxx..', '.....xxx..', '.....x.x..'];
      M.forEach((row, r) => [...row].forEach((ch, i) => { if (ch === 'x') px(c, x0 + i, y0 + r, (i + r) & 1 ? (r === 2 || i === 0 ? C.k : C.d) : (i === 0 ? C.m : C.l)); }));
    } });
  piece('torso', 600, 'Camiseta amarilla', 'german', [X(P.yellow, {}), X(P.white, {}), X(P.red, {})],
    TW.shirt({ sleeve: 0.5, pat: (i, r, w) => (r === 0 && i > 2 && i < w - 2 ? 'd' : (r === 3 && i >= mid(w) && i <= mid(w) + 1 ? 'd' : null)) }));
  piece('legs', 600, 'Jeans gastados', 'german', [X(P.denim, {})], TW.pants({ len: 1, w: 2, cuff: 'd', legDeco: (c, a, b, C) => px(c, Math.round((a[0] + b[0]) / 2), Math.round((a[1] + b[1]) / 2), C.l) }));
  piece('hands', 600, 'Control de consola', 'german', [X(P.black, {}), X(P.white, { k: '#6e7494' })], hold((c, h, C, T) => {
    stamp(c, ['.kkkkkkk.', 'kmmmmmmmk', 'kmlmmmymk', 'kmmmmrmbk', '.kdk.kdk.'], h[0] - 3, h[1] - 3, C);
    if ((T >> 4) & 1) px(c, h[0] + 3, h[1] - 1, '#ffffff');                       // (una lucecita parpadea)
  }));
  piece('back', 600, 'Guitarra eléctrica', 'german', [tpal('#ffd34a', '#ff7a2a', '#c8283c', '#5a0a1a'), tpal('#ffffff', '#9ac4ff', '#3a7ad8', '#1a2a5a')], {
    behind(c, Pp, C) {
      const x = Pp.neck[0], y = Pp.neck[1];
      pline(c, x - 7, y + 1, x - 12, y - 10, 2, '#8a5a32'); pline(c, x - 7, y + 1, x - 12, y - 10, 1, '#c88a5a');   // el mástil
      for (let k = 2; k < 11; k += 3) px(c, x - 8 - Math.round(k * 0.45), y - k + 1, '#d4daea');                  // trastes
      stamp(c, ['kk', 'kn', 'kk', '.k'], x - 14, y - 13, C);                                                    // pala
      stamp(c, [
        '..kkkk..',
        '.kddddk.',
        '.kdmmdk.',
        '..kdmmdk',
        '.kdmllmdk',
        'kdmlllmdk',
        'kdmlgglmdk',
        'kdmmllmmdk',
        '.kdmmmmdk.',
        '..kddddk..',
        '...kkkk...',
      ], x - 13, y, C);
      px(c, x - 9, y + 7, '#ffffff'); px(c, x - 8, y + 7, '#ffffff');               // pastillas
    },
    front(c, Pp) { pline(c, Pp.neck[0] + 2, Pp.neck[1] + 1, Pp.hip[0] - 3, Pp.hip[1] - 1, 1, '#4a2816'); } });   // la correa

  // ============================================================
  //  2 · MIKECRACK — el perrito amarillo, el chocolate y los diamantes
  // ============================================================
  const YEL = tpal('#fff08c', '#ffd34a', '#d8a020', '#8a5a14', { e: '#fff8d8', f: '#ff8a9a' });
  piece('head', 601, 'Cabeza de perrito', 'mike', [YEL], { tapaCara: true,
    draw(c, Pp, C) {
      const x = Pp.hd[0], y = Pp.hd[1];
      stamp(c, [
        '...ld.............',
        '..lmmd............',
        '..lmmmd...........',
        '..lmmmd....ld.....',
        '...lmmmd..lmmd....',
        '...lmmmmllmmmmd...',
        '..lmmmmmmmmmmmmd..',
        '.lmmmmmmmmmmmmmmd.',
        '.lmmmmooooooooooo.',
        'lmmmmmowwoomowwoo.',
        'lmmmmmmoooomoooo..',
        'lmmmmmmmmmmmeeeooo',
        'lmmmmmmmmmmeeeeooo',
        '.lmmmmmmmmmeoooed.',
        '..dmmmmmmmmmeffd..',
        '...ddddddddddd....',
      ], x - 8, y - 11, C);
    } });
  piece('torso', 609, 'Traje de perrito', 'mike', [YEL],
    TW.shirt({ sleeve: 1, sleeveW: 3,
      pat: (i, r, w, n) => (r >= 2 && r < n && i >= mid(w) - 1 && i <= mid(w) + 1 + (r > 2 && r < n - 1 ? 1 : 0) ? 'e' : null) }));
  piece('legs', 604, 'Patas de perrito', 'mike', [YEL], TW.pants({ len: 1, w: 3 }));
  piece('feet', 601, 'Pies de perrito', 'mike', [YEL], TW.shoe(['.lmm...', 'lmmmmm.', 'lmmmmmm', 'kdkdkk.'], [-2, -4]));
  piece('hands', 601, 'Barra de chocolate', 'mike', [X(P.red, {}), X(P.blue, {}), X(P.purple, {})], {
    draw(c, h, s0, C, back) {
      if (!back) stamp(c, ['.nn.', 'nNnN', 'NnNn', 'nNnN', 'lmmd', 'lyyd', 'lmmd', 'dddd'], h[0] - 1, h[1] - 6, C);
      tinyHand(c, h[0], h[1], back ? YEL.d : YEL.m, back ? YEL.m : YEL.l);           // la patita amarilla del disfraz
    } });
  piece('back', 601, 'Capa de perrito', 'mike', [X(P.teal, {})], TW.cape({ len: 6, collar: 'm', clasp: 'd' }));
  pet(600, 'Diamantito', 'mike', [tpal('#e8ffff', '#5ef0e0', '#1aa0b0', '#0c4a5a', { e: '#b8fff8' })], true, [
    ['...lllll...', '..lwleemmd.', '.lwleemmmdd', 'llllllmmddd', 'lmmmmmmmmdd', 'lmmmmxmxmdd', '.lmmmxmxmd.', '..lpmmmpd..', '...lmmmd...', '....lmd....', '.....d.....'],
    ['...lllll...', '..leeemmmd.', '.leewmmmmdd', 'llllllmmddd', 'lmmmmmmmmdd', 'lmmmmxmxmdd', '.lmmmxmxmd.', '..lpmmmpd..', '...lmmmd...', '....lmd....', '.....d.....'],
  ], { spd: 3, fx(c, x, y, dir, t) { const ph = (t + 11) % 50; if (ph < 6) { px(c, x - 4 * dir, y - 9, '#ffffff'); if (ph > 1 && ph < 5) { px(c, x - 5 * dir, y - 9, '#c8fbff'); px(c, x - 3 * dir, y - 9, '#c8fbff'); px(c, x - 4 * dir, y - 10, '#c8fbff'); px(c, x - 4 * dir, y - 8, '#c8fbff'); } } } });

  // ============================================================
  //  3 · MRBEAST — la pantera azul del rayo rosa y los retos de dinero
  // ============================================================
  const BEAST = tpal('#9aeaff', '#3ec8f0', '#1e8ac0', '#0e4a78', { e: '#ff5a9a', E: '#c01a5a' });
  piece('head', 602, 'Capucha de pantera', 'beast', [BEAST], {
    draw(c, Pp, C) {
      const x = Pp.hd[0], y = Pp.hd[1];
      stamp(c, hoodRows([
        '...k......k....',
        '..lmk....lmk...',
        '..lmmd..lmmd...',
      ]), x - 8, y - 9, C);
      stamp(c, ['ee.......', '.eee.....', '..eeeeee.', '.....eee.', '......eEE'], x - 7, y - 6, C);   // el rayo rosa que la cruza
      px(c, x + 2, y - 3, '#ffffff'); px(c, x + 2, y + 1, '#ffffff'); px(c, x + 3, y + 2, '#ffffff');   // colmillos en el borde
    } });
  piece('torso', 601, 'Sudadera azul eléctrico', 'beast', [BEAST],
    TW.shirt({ sleeve: 0.9, sleeveW: 3, cuff: 'd', long: 1,
      pat: (i, r, w, n, C, ln) => {
        const m = mid(w);
        if (r === 0) return i < 3 ? 'd' : null;
        if ((r === 2 && i === m) || (r === 3 && (i === m - 1 || i === m)) || (r === 4 && i === m - 1)) return 'e';   // rayito
        if (r === 1 && (i === m + 1 || i === m + 3)) return 'w';                                                    // cordones
        if (r >= n + ln - 1) return 'd';
        return null;
      } }));
  piece('hands', 602, 'Maletín de billetes', 'beast', [X(P.black, {}), X(P.silver, {})], hold((c, h, C, T) => {
    const x = h[0] - 4, y = h[1];
    stamp(c, ['..k..k..', '.vVvVvV.', 'kkkkkkkk', 'kmmmmmmk', 'kmmyymmk', 'kmmmmmmk', 'kddddddk', 'kkkkkkkk'], x, y, C);
    const ph = T % 90; if (ph < 30) { const bx = x + 6 + (ph >> 2), by = y - (ph >> 3) + ((ph >> 2) & 1); rect(c, bx, by, 3, 2, '#5ee08a'); px(c, bx + 1, by, '#2a8a4a'); }   // ¡se escapa un billete!
  }));
  pet(601, 'Billetín', 'beast', [tpal('#c8f8c8', '#5ee08a', '#2a8a4a', '#14502a', { e: '#fff8e0', f: '#e8d8a8' })], true, [
    ['.ww.......ww.', 'wWWw.....wWWw', '.wWWw...wWWw.', '..wWwlelwWw..', '..lmmmemmmmd.', '..ddddfdddddd', '..lmmmemmmmd.', '..lmmxexmxmd.', '..ddddfdddddd', '..lmmmemmmmd.', '...ddddddddd.'],
    ['.............', '.............', '.............', '.....lel.....', '..lmmmemmmmd.', 'wwddddfddddww', 'WwlmmmemmmmwW', '.WlmmxexmxmW.', '..ddddfdddddd', '..lmmmemmmmd.', '...ddddddddd.'],
  ], { spd: 3 });

  // ============================================================
  //  4 · TOP MANÍAS — la gorra al revés, el polo de la papa, la sandía y Wiggles
  // ============================================================
  piece('head', 603, 'Gorra gris al revés', 'topm', [X(P.gray, {}), X(P.dgray, {})], TW.hat([
    '.....lmmmmd...',
    '...lmmmmmmmmd.',
    '...lmmmmmmmmd.',
    '...lmmmmmmmmd.',
    'mmmkkkkkkkkkk.',
    'kkkk..........',
  ], [-8, -9]));
  piece('face', 603, 'Lentes amarillos y barba', 'topm', [tpal('#fff08c', '#ffd34a', '#d8a020', '#8a5a14', { e: '#2a2440', E: '#8a80c8', n: '#9a7a5a', N: '#6a4a30' })], {
    draw(c, Pp, C) {
      const x = Pp.hd[0], y = Pp.hd[1];
      stamp(c, ['.n.......', '....nNnN.', '.........', '....n.n..', '.....N...'], x - 2, y, C);      // barba y bigote cortos
      stamp(c, ['ll...lmmmmmd.', '..lmmmeEeemeEed', '.....deeed.deed'], x - 6, y - 3, C);           // lentes deportivos amarillos
    } });
  const POTA = { a: '#ffe08a', A: '#d8a040', R: '#8a1a30', p: '#ff8ab0' };
  piece('torso', 602, 'Sudadera con la papa', 'topm', [X(P.black, {})],
    TW.shirt({ sleeve: 0.9, cuff: 'd', long: 1,
      pat: (i, r, w, n, C, ln) => {
        const m = mid(w);
        if (r === 0) return i < 3 ? 'd' : null;
        if (i >= m - 2 && i <= m + 2 && r >= 1 && r < n + ln) return 'w';                // el polo blanco, con la sudadera abierta
        if (r === n + ln) return 'k';
        return null;
      },
      deco(c, Pp, C, rows) {
        const R = rows[2]; if (!R) return; const x = R[0] + mid(R[2]) - 2, y = R[1];
        stamp(c, ['.aAa.', 'akaka', 'aRRRA', 'aRpRA', '.AAA.'], x, y, POTA);           // la papa sonriente
      } }));
  piece('hands', 603, 'Sandía', 'topm', [tpal('#ff9aa8', '#ff4a5a', '#c8283c', '#2a2440')], hold((c, h, C) => {
    stamp(c, ['.mmmmmm.', 'VmkmmkmV', '.VmmmmV.', '..VvvV..'], h[0] - 3, h[1] - 4, Object.assign({ v: '#5ee08a', V: '#2a8a4a' }, C));
    px(c, h[0] - 1, h[1] - 4, C.l); px(c, h[0], h[1] - 4, C.l);
  }));
  pet(602, 'Wiggles', 'topm', [tpal('#f4f6fc', '#b4bad0', '#7e84a2', '#4e526c')], true, [
    ['...llllll...', '..lwwlmmmd..', '.lwlmmmmmmd.', '.lmmmmmmmmd.', 'loooommoooom', 'looWoomooWod', 'looooomoooo.', '.lmoommmood.', '..lmmmmmmd..', '...lmmmmd...', 'ld..lmmd..ld', '.lmllmmddmd.', '...lmmmmd...', '...lmmmmd...', '...lm..md...'],
    ['...llllll...', '..lwwlmmmd..', '.lwlmmmmmmd.', '.lmmmmmmmmd.', 'loooommoooom', 'looWoomooWod', 'looooomoooo.', '.lmoommmood.', '..lmmmmmmd..', '...lmmmmd...', '....lmmd....', 'lmmllmmddmmd', 'd..lmmmmd..d', '...lmmmmd...', '..lm....md..'],
  ], { spd: 4 });

  // ============================================================
  //  5 · BIOLOGÍA DESDE CERO — la gota verde de la B, la bata y el tardígrado
  // ============================================================
  piece('head', 604, 'Máscara de la B', 'bio', [tpal('#a8f08a', '#4ad04a', '#2a9a3a', '#145a22')], { tapaCara: true,
    draw(c, Pp, C) {
      const x = Pp.hd[0], y = Pp.hd[1];
      stamp(c, [
        '....lllll....',
        '..llmmmmmdd..',
        '.lmmmmmmmmmd.',
        'lmmmmmmmmmmmd',
        'lmmmmmmmmmmmd',
        'lmmmmmmmmmmmd',
        'lmmmmmmmmmmmd',
        'lmmmmmmmmmmmd',
        'lmmmmmmmmmmmd',
        '.dmmmmmmmmmd.',
        '..ddmmmmmdd..',
        '....ddddd....',
      ], x - 6, y - 7, C);
      stamp(c, ['ww.', 'w.w', 'ww.', 'w.w', 'ww.'], x + 1, y - 3, C);                   // la B
      px(c, x - 1, y - 1, '#ffffff'); px(c, x + 5, y - 1, '#ffffff');                    // y sus puntitos
      px(c, x - 3, y - 5, C.l); px(c, x - 4, y - 4, C.l);                                // brillo
    } });
  piece('torso', 603, 'Bata de biólogo', 'bio', [X(P.whiteE, { e: '#4ad04a' })],
    TW.shirt({ sleeve: 0.85, long: 4, cuff: 'd',
      pat: (i, r, w, n, C, ln) => {
        const m = mid(w);
        if (r >= 1 && r < 3 && i === m) return 'G';                                     // cuello de la camisa
        if (i === m && r >= 3 && r < n + ln) return 'd';                                // botonadura
        if (r === 3 && i === 2) return 'e';                                             // insignia verde
        if (r === 4 && i === w - 3) return 'b';                                          // lapicero en el bolsillo
        return null;
      } }));
  piece('legs', 601, 'Pantalón marrón', 'bio', [X(P.brown, {})], TW.pants({ len: 1, w: 2, cuff: 'd' }));
  piece('hands', 604, 'Matraz burbujeante', 'bio', [tpal('#c8ffd8', '#5ee08a', '#2a8a4a', '#5e6880'), tpal('#ffd0e8', '#ff8ab0', '#c8507a', '#5e6880'), tpal('#c8e8ff', '#6ab8ff', '#2a6ac0', '#5e6880')], hold((c, h, C, T) => {
    stamp(c, ['..kgk..', '..kgk..', '..kgk..', '.kglgk.', '.kmmmk.', 'kmmlmmk', 'kmmmmmk', '.kkkkk.'], h[0] - 3, h[1] - 6, Object.assign({ g: '#e8faff' }, C));
    const b = (T >> 3) % 6; if (b < 4) px(c, h[0] + (b & 1), h[1] - 7 - b, C.l);       // burbujas que suben
  }));
  pet(603, 'Tardígrado', 'bio', [tpal('#f8e4c0', '#d0a878', '#9a7450', '#5a4028', { e: '#e8708a' }), tpal('#e0f4d0', '#a4cc84', '#6a9450', '#344c24', { e: '#e8708a' })], false, [
    ['.....llllllll.....', '...llmmmlmmmlmll..', '..lmmmdmmmdmmmmmml.', '.lmmmmdmmmdmmmmxmml', 'lmmmmmdmmmdmmmmmmlee', 'lmmmmmdmmmdmmmmmmd.', '.dmmmmdmmmdmmmmmd..', '..dddddddddddddd...', '..dm.dm..dm..dm....', '..oo.oo..oo..oo....'],
    ['.....llllllll.....', '...llmmmlmmmlmll..', '..lmmmdmmmdmmmmmml.', '.lmmmmdmmmdmmmmxmml', 'lmmmmmdmmmdmmmmmmlee', 'lmmmmmdmmmdmmmmmmd.', '.dmmmmdmmmdmmmmmd..', '..dddddddddddddd...', '...dm.dm..dm..dm...', '...oo.oo..oo..oo...'],
  ], { spd: 4 });

  // ============================================================
  //  6 · DROSS — sombrero con banda de leopardo, lentes oscuros, chaqueta de cuero y misterio
  // ============================================================
  const DROSS_HAT = TW.hat([
    '.....lmmmmd.....',
    '....lmmmdmmd....',
    '....lmmmmmmd....',
    '....eEeeEeEe....',
    '.lmmmmmmmmmmmmd.',
    'kkddddddddddddkk',
  ], [-8, -11]);
  const DROSS_PELO = tpal('#5a5070', '#2e2840', '#1c1830', '#0c0a18');
  piece('head', 605, 'Sombrero y melena', 'dross', [X(P.brown, { e: '#e8c070', E: '#3a2410' }), X(P.black, { e: '#e8c070', E: '#3a2410' })], {
    behind(c, Pp) { stamp(c, ['.lmmd', 'lmmmd', 'lmmmd', 'lmmmd', 'lmmmd', 'lmmmd', '.lmmd', '.lmmd', '..lmd', '..ld.', '...d.'], Pp.hd[0] - 7, Pp.hd[1] - 4, tinyShade(DROSS_PELO)); },
    draw(c, Pp, C) {
      const x = Pp.hd[0], y = Pp.hd[1];
      stamp(c, ['lmmmmmmd', 'lmmmmd..', 'lmmmd...', 'lmmmd...', 'lmmmd...', 'lmmd....', 'lmmd....', '.lmd....', '..d.....'], x - 6, y - 5, DROSS_PELO);   // melena larga que asoma bajo el sombrero
      DROSS_HAT.draw(c, Pp, C);
    } });
  piece('face', 600, 'Lentes oscuros', 'dross', [X(P.black, { c: '#2a2440', C: '#8a80c8' }), X(P.black, { c: '#5a1a2a', C: '#ff8a9a' })], TW.hat([
    'kk...kkkk.kkk.',
    '..kkkcCcckcCck',
    '.....kcck.kcck',
    '......kk...kk.',
  ], [-6, -3]));
  piece('torso', 604, 'Chaqueta negra de cuero', 'dross', [X(P.black, { e: '#9aa4c0' })],
    TW.shirt({ sleeve: 0.85, cuff: 'k',
      pat: (i, r, w, n) => {
        const m = mid(w);
        if (r === 0 || (r === 1 && (i < 2 || i > w - 3))) return 'l';                   // cuello levantado
        if (i === m + 1 && r >= 1 && r < n) return 'k';                                 // la abertura
        if (i === m + 2 && r >= 1 && r < n) return 'e';                                 // cremallera
        if (i === 1 && r >= 2 && r <= 4) return 'l';                                     // brillo del cuero
        return null;
      } }));
  piece('hands', 605, 'Libro de la luna', 'dross', [X(P.black, {}), X(P.purple, {})], hold((c, h, C) => {
    stamp(c, ['kkkkkkW', 'kmmmmkW', 'kmmyykW', 'kmymmkW', 'kmmyykW', 'kmmmmkW', 'kkkkkkW'], h[0] - 3, h[1] - 5, Object.assign({ W: '#e6e8f3' }, C));
  }));
  pet(604, 'Cuervo', 'dross', [tpal('#8a84b4', '#4a4278', '#2c2654', '#161230', { e: '#b4b4f4' })], true, [
    ['.ee............', '..eee..........', '..lmee.........', '...lmme...lmm..', '....lmme.lmmmm.', 'k...lmmmmmmrmss', 'kdd.lmmmmmmmmS.', '.kddmmmmmmmmd..', '...ddmmmmmdd...', '.....S...S.....'],
    ['...............', '...............', '...............', '..........lmm..', '.........lmmmm.', 'k...lmmmmmmrmss', 'kddlmmmmmmmmmS.', '.kdlmeemmmmmd..', '...lmeemmmdd...', '...lmee..S.....', '....le.........'],
  ], { spd: 3 });

  // ============================================================
  //  7 · EL BANANERO — gorra de camionero, camisa hawaiana, calzoncillos rojos, su lata y el ganso
  // ============================================================
  const BAN_PELO = tpal('#9a7050', '#5a3a26', '#3a2416', '#1e120a', { e: '#f0d890' });   // castaño con mechones rubios
  piece('head', 606, 'Gorra roja y melena', 'bananero', [X(P.red, { e: '#ffffff' }), X(P.blue, { e: '#ffffff' })], {
    behind(c, Pp) {
      stamp(c, ['..lmmd..', '.lmmmmd.', 'lmmemmd.', 'lmmemmmd', 'lmmmemmd', '.lmmemmd', '.lmmmemd', '..lmmed.', '..lmd.d.', '...d....'], Pp.hd[0] - 8, Pp.hd[1] - 5, tinyShade(BAN_PELO));
    },
    draw(c, Pp, C) {
      const x = Pp.hd[0], y = Pp.hd[1];
      stamp(c, ['lmmmmmmd', 'lmemmd..', 'lmmed...', 'lmmmd...', '.lmed...', '..md....'], x - 6, y - 5, BAN_PELO);   // melena rizada bajo la gorra
      stamp(c, ['.md.....', '.mm.mmmd', '.mmmmmmd', '.mmmmmd.', '..mmmd..', '...md...'], x - 2, y, BAN_PELO);   // barba y bigote
      stamp(c, [
        '....lmmmmmd.....',
        '..lmmmmmmmmmd...',
        '..lmmmeeemmmd...',
        '..lmmememmemd...',
        '..kkkkkkkkkkmmmd',
      ], x - 7, y - 9, C);
    } });
  piece('torso', 605, 'Camisa hawaiana', 'bananero', [X(P.whiteE, { e: '#e8343c', f: '#4ab04a' }), X(P.whiteE, { e: '#3a7ad8', f: '#ffd34a' })],
    TW.shirt({ sleeve: 0.5, cuff: 'k',
      pat: (i, r, w, n) => {
        const m = mid(w);
        if (r >= 1 && i >= m - 1 && i <= m + 1) return r === 1 && i !== m ? 'm' : '_';   // abierta: se ve la panza
        const h = (i * 7 + r * 5) % 6;
        if (h === 0) return 'e'; if (h === 3) return 'f';                                // flores y hojas
        return null;
      } }));
  piece('legs', 602, 'Calzoncillos rojos', 'bananero', [X(P.red, {})], TW.pants({ len: 0, waistH: 3, pat: (i, r) => (r === 0 ? 'd' : null) }));
  piece('hands', 606, 'Su lata', 'bananero', [tpal('#ff8a8a', '#e8343c', '#a81c30', '#6a1028')], hold((c, h, C) => {
    stamp(c, ['sssS', 'mmmd', 'wwwg', 'mmmd', 'mmmd', 'sssS'], h[0] - 1, h[1] - 4, C);
  }));
  pet(605, 'Ganso', 'bananero', [X(P.whiteE, { e: '#ff8a1e', E: '#c85a10' })], false, [
    ['........lmE..', '.......lmxeee', '........lmE..', '........lm...', '.l......lmd..', 'lmlllllllmd..', 'lmgglggmmmd..', '.lmmgggmmmd..', '..dmmmmmmd...', '...dddddd....', '....e..e.....', '...ee.ee.....'],
    ['........lmE..', '.......lmxeee', '........lmE..', '........lm...', '.l......lmd..', 'lmlllllllmd..', 'lmgglggmmmd..', '.lmmgggmmmd..', '..dmmmmmmd...', '...dddddd....', '...e....e....', '..ee...ee....'],
  ], { spd: 3 });

  // ============================================================
  //  8 · FERNANFLOO — la gorra verde de la F, sus audífonos, la ropa de entrenamiento y Curly
  // ============================================================
  piece('head', 607, 'Gorra verde de la F', 'fernan', [X(P.green, { e: '#ffffff' })], TW.hat([
    '....lmmmmmd.....',
    '...lmmmeeemd....',
    '..lmmmemmmed....',
    '..lmmmemeeed....',
    '..lmmmemmeed....',
    '..kkkkkkkkkkmmmd',
  ], [-7, -10]));
  piece('face', 601, 'Audífonos con micrófono', 'fernan', [X(P.black, { e: '#e8343c' }), X(P.white, { e: '#4ab04a' })], {
    draw(c, Pp, C) {
      const x = Pp.hd[0], y = Pp.hd[1];
      pline(c, x - 1, y - 2, x - 1, y - 6, 1, C.d); pline(c, x, y - 6, x + 3, y - 6, 1, C.d);   // el arco
      stamp(c, ['.km.', 'kmmk', 'kmek', 'kmmk', '.kk.'], x - 3, y - 2, C);                      // auricular
      pline(c, x, y + 2, x + 4, y + 3, 1, C.k); rect(c, x + 4, y + 2, 2, 2, C.m); px(c, x + 5, y + 2, C.e);   // micrófono
    } });
  const GI = X(P.orange, { e: '#3a7ad8', E: '#1e3c8c' });
  piece('torso', 606, 'Traje de entrenamiento', 'fernan', [GI],
    TW.shirt({ sleeve: 0.5, sleeveCol: 'm', cuff: 'd',
      pat: (i, r, w, n) => {
        const m = mid(w);
        if (r < 3 && Math.abs(i - m) <= 2 - r) return r === 0 ? 'E' : 'e';              // la camiseta azul en V
        if (r === n - 1) return i === w - 1 ? 'E' : 'e';                                // el cinturón azul
        if (r === n && i === m + 1) return 'e';                                         // su nudo
        return null;
      } }));
  piece('legs', 603, 'Pantalón de entrenamiento', 'fernan', [X(P.orange, {})], TW.pants({ len: 0.8, w: 3, cuff: 'd' }));
  piece('feet', 600, 'Botas de entrenamiento', 'fernan', [X(P.blue, { e: '#e8343c' })], TW.shoe(['.lm...', 'lmmmm.', 'lmmmmd', 'kkkkkk'], [-2, -4], 3, 'm', (c, f, C, hip) => {
    const dx = hip[0] - f[0], dy = hip[1] - f[1], L = Math.max(1, Math.hypot(dx, dy));
    rect(c, Math.round(f[0] + dx / L * 3) - 1, Math.round(f[1] - 2 + dy / L * 3), 3, 1, C.e);
  }));
  piece('hands', 607, 'Muñequeras azules', 'fernan', [X(P.blue, {})], TW.glove({ bare: true, cuff: 2, cuffCol: 'm' }));
  pet(606, 'Curly', 'fernan', [X(P.whiteE, { e: '#4ab04a', E: '#2a7a36', f: '#ff8ab0' })], false, [
    ['.......eeee...', '......eeweeEE.', '.....lEEEEEE..', '....lmlmmmmm..', '....lmmmxmmmo.', 'l...lmmmmmmd..', 'ml.lmlmmmfd...', '.mlmmmlmmmd...', '.lmlmmmmlmd...', '.lmmmlmmmmd...', '.dmdmmdmdmd...', '..m.d...m.d...'],
    ['.......eeee...', '......eeweeEE.', '.....lEEEEEE..', '....lmlmmmmm..', '....lmmmxmmmo.', '.l..lmmmmmmd..', '.mllmlmmmfd...', '..lmmmlmmmd...', '.lmlmmmmlmd...', '.lmmmlmmmmd...', '.dmdmmdmdmd...', '...md....md...'],
  ]);

  // ============================================================
  //  9 · AQUINO — la peluca castaña, la tela negra, la sudadera de la A y su capibara
  // ============================================================
  piece('head', 608, 'Peluca castaña despeinada', 'aquino', [X(P.dbrown, {}), X(P.black, {})], {
    behind(c, Pp, C) { stamp(c, ['.lmd', 'lmmd', 'lmd.', '.d..'], Pp.hd[0] - 7, Pp.hd[1] - 2, tinyShade(C)); },
    draw(c, Pp, C) {
      stamp(c, [
        '....d..l..d....',
        '..ldlmdlmlmd...',
        '.lmmmmmmmmmmdd.',
        'lmmmmmmmmmmmmmd',
        'lmmmmmmmmmmmmmd',
        'lmmmd.dmmdmmmd.',
        'lmmd...dd.dmd..',
        'lmd........d...',
        '.d.............',
      ], Pp.hd[0] - 7, Pp.hd[1] - 8, C);
    } });
  piece('face', 602, 'Tela negra', 'aquino', [X(P.black, {})], TW.hat([
    '...lmmmmmd',
    '...lmmmmmmd',
    '..lmmmmmmd.',
    '..lmmmmmd..',
    '..dmmmmd...',
    '...dmmd....',
  ], [-4, 0]));
  piece('torso', 607, 'Sudadera de la A', 'aquino', [X(P.silver, { e: '#e8343c' }), X(P.black, { e: '#e8343c' })],
    TW.shirt({ sleeve: 0.9, cuff: 'd', long: 1,
      pat: (i, r, w, n, C, ln) => {
        if (r === 0) return i < 3 ? 'd' : null;
        if (r === 1 && (i === mid(w) + 1 || i === mid(w) + 3)) return 'G';             // cordones
        if (r >= n + ln - 1) return 'd';
        return null;
      },
      deco(c, Pp, C, rows) { const R = rows[rows.length - 3]; if (R) stamp(c, ['.e.', 'eee', 'e.e'], R[0] + 2, R[1] - 2, C); } }));   // la A roja
  pet(607, 'Capibara', 'aquino', [tpal('#d8a878', '#a8784a', '#7a5232', '#4a3020', { e: '#ffa040', E: '#d0601a', f: '#5ee08a' })], false, [
    ['.........ff..', '........eeE..', '.......eeeeE.', '.......eEEE..', '..llll.ldllld.', '.lmmmmllmmmmmm.', 'lmmmmmmmmmxmmm.', 'lmmmmmmmmmmmmmN', 'lmmmmmmmmmmmmd.', 'ldmmmmmmmmmdd..', '.dmmmmmmmmmd...', '..dd.d...dd.d..'],
    ['.........ff..', '........eeE..', '.......eeeeE.', '.......eEEE..', '..llll.ldllld.', '.lmmmmllmmmmmm.', 'lmmmmmmmmmxmmm.', 'lmmmmmmmmmmmmmN', 'lmmmmmmmmmmmmd.', 'ldmmmmmmmmmdd..', '.dmmmmmmmmmd...', '...dd.d...dd.d.'],
  ], { spd: 4 });

  // ============================================================
  //  10 · BOBICRAFT — la capucha de lobo gris, el pañuelo, la bata y Comandiu
  // ============================================================
  piece('head', 609, 'Capucha de lobo gris', 'bobi', [tpal('#b8b4c8', '#7a7690', '#545068', '#2e2a44', { e: '#3a3450' })], TW.hat(['..l.........l..', '.lmd.......lmd.', '.lemd.lmd.lemd.', '.lemdlmmmdlemd.'].concat(hoodRows([])), [-8, -10]));
  piece('neck', 601, 'Pañuelo celeste', 'bobi', [X(P.sky, {})], TW.neck(['.lmmmmmd.', 'lmmmmmmmd', '...lmmd..', '....md...'], [-4, -1]));
  piece('torso', 608, 'Bata abierta', 'bobi', [X(P.whiteE, {})],
    TW.shirt({ sleeve: 0.85, long: 4, cuff: 'd',
      pat: (i, r, w, n, C, ln) => {
        const m = mid(w);
        if (r >= 1 && r < n && i >= m - 1 && i <= m + 1) return i === m + 1 ? 'G' : 'g';  // la camiseta gris de adentro
        if (r === 4 && i === 2) return 'd';                                             // bolsillo
        return null;
      } }));
  pet(608, 'Comandiu', 'bobi', [
    tpal('#f8c090', '#d8884e', '#9a5630', '#4a2a18', { e: '#fbe8cc', f: '#6a3a20' }),          // Comandiu (bloque de comandos)
    tpal('#d4b4f8', '#9068d0', '#5a3a98', '#2a1a50', { e: '#ece0fc', f: '#3a2260' }),          // Repitiu
    tpal('#b0f0c8', '#4abc84', '#2a7e52', '#143a28', { e: '#d8f8e4', f: '#1e4a30' }),          // Chainiu
  ], false, [
    ['.........l..l.', '........lml.lm.', '........lmmmmm.', 'l.......lmxmmeo', 'ml......lmmmeee', '.ml.lllllmmmmd.', '..lmmeemmmmmmd.', '..lmeemmmeemd..', '..lmmmmeemmmd..', '..dmmmmmmmmdd..', '..lm.dm..lm.dm.', '..dd.dd..dd.dd.'],
    ['.........l..l.', '........lml.lm.', '........lmmmmm.', '.l......lmxmmeo', '.ml.....lmmmeee', '..ml.llllmmmmd.', '..lmmeemmmmmmd.', '..lmeemmmeemd..', '..lmmmmeemmmd..', '..dmmmmmmmmdd..', '...lmdm...lmdm.', '...dddd...dddd.'],
  ], { spd: 3 });

  // ============================================================
  //  LOS CONJUNTOS
  // ============================================================
  tinySet({ name: 'Germán Garmendia', code: 'german', items: { head: [600, 0], neck: [600, 0], torso: [600, 0], legs: [600, 0], hands: [600, 0], back: [600, 0] } });
  tinySet({ name: 'Mikecrack', code: 'mike', items: { head: [601, 0], torso: [609, 0], legs: [604, 0], feet: [601, 0], hands: [601, 0], back: [601, 0], pet: [600, 0] } });
  tinySet({ name: 'MrBeast', code: 'beast', items: { head: [602, 0], torso: [601, 0], hands: [602, 0], pet: [601, 0] } });
  tinySet({ name: 'Top Manías', code: 'topm', items: { head: [603, 0], face: [603, 0], torso: [602, 0], hands: [603, 0], pet: [602, 0] } });
  tinySet({ name: 'Biología desde Cero', code: 'bio', items: { head: [604, 0], torso: [603, 0], legs: [601, 0], hands: [604, 0], pet: [603, 0] } });
  tinySet({ name: 'Dross', code: 'dross', items: { head: [605, 0], face: [600, 0], torso: [604, 0], hands: [605, 0], pet: [604, 0] } });
  tinySet({ name: 'El Bananero', code: 'bananero', items: { head: [606, 0], torso: [605, 0], legs: [602, 0], hands: [606, 0], pet: [605, 0] } });
  tinySet({ name: 'Fernanfloo', code: 'fernan', items: { head: [607, 0], face: [601, 0], torso: [606, 0], legs: [603, 0], feet: [600, 0], hands: [607, 0], pet: [606, 0] } });
  tinySet({ name: 'Aquino', code: 'aquino', items: { head: [608, 0], face: [602, 0], torso: [607, 0], pet: [607, 0] } });
  tinySet({ name: 'BobiCraft', code: 'bobi', items: { head: [609, 0], neck: [601, 0], torso: [608, 0], pet: [608, 0] } });
})();
