'use strict';
// ============================================================
//  TinyME · CATÁLOGO 2: AVENTURA Y FANTASÍA (docs/TINYME.md §9.1)
//  ¡Los id son PERMANENTES! (siguen a los del catálogo de Oficios)
// ============================================================
(() => {
  const P = TP, X = TX, lineEach = tinyLineEach;
  const mid = w => w >> 1;
  const at = (fn) => ({ draw(c, Pp, C) { fn(c, Pp.hd[0], Pp.hd[1], C); } });   // pieza de cabeza dibujada a mano

  // ============================================================
  //  CABEZA
  // ============================================================
  // casco espacial: una pecera de cristal alrededor de la cabeza (se ve la cabeza dentro)
  tinyItem('head', Object.assign({ id: 10, name: 'Casco espacial', tapaCara: true,
    vars: [X(P.white, { c: '#a8e4ff', e: '#ff7a2a' }), X(P.white, { c: '#a8e4ff', e: '#3a7ad8' }), X(P.white, { c: '#ffe08a', e: '#e8343c' })] },
    at((c, x, y, C) => {
      const cy = y - 1;
      for (let dy = -8; dy <= 7; dy++) for (let dx = -8; dx <= 8; dx++) {
        const d = dx * dx + dy * dy;
        if (d > 72) continue;
        if (d > 56) px(c, x + dx, cy + dy, dx > 3 || dy > 4 ? C.d : C.m);                        // aro de cristal
        else if (d > 40 && dx < -1 && dy < -1) px(c, x + dx, cy + dy, '#ffffff');               // brillo arriba-atrás
        else if (d > 44 && dx > 2) px(c, x + dx, cy + dy, C.c);                                 // reflejo delante
      }
      rect(c, x - 6, cy + 7, 13, 2, C.m); rect(c, x - 6, cy + 7, 13, 1, C.l); rect(c, x - 6, cy + 9, 13, 1, C.k);   // cuello del traje
      px(c, x + 4, cy + 8, C.e); px(c, x + 2, cy + 8, C.e);
    })));
  tinyItem('head', Object.assign({ id: 11, name: 'Tricornio', vars: [X(P.black, { e: '#ffd34a' }), X(P.dbrown, { e: '#ffd34a' }), X(P.navy, { e: '#ffffff' })] },
    TW.hat([
      '.......lmd.......',
      '.....lmmmmmd.....',
      'ke..lmmmwmmmd..ek',
      'kke.lmmwkwmmd.ekk',
      '.kkeemmmwmmmeekk.',
      '..kkkeeeeeeekkk..',
      '....kkkkkkkkk....',
    ], [-8, -10])));
  tinyItem('head', Object.assign({ id: 12, name: 'Yelmo', tapaCara: true, vars: [X(P.steel, { e: '#e8343c', E: '#a81c30' }), X(P.gold, { e: '#3a7ad8', E: '#1e3c8c' }), X(P.dgray, { e: '#ffd34a', E: '#c8901e' })] },
    TW.hat([
      '.....eE......',
      '....eeEE.....',
      '...lllmmmd...',
      '..llmmmmmmdd.',
      '.lmmmmmmmmmdd',
      '.lmmmmmmmmmdd',
      '.lmmmmmkkkkkd',
      '.lmmmmmmmmmdd',
      '.lmmmmmmmmmdd',
      '.lmmmmmmkmkdd',
      '.lmmmmmmmmmdd',
      '..kddddddddk.',
    ], [-6, -8])));
  tinyItem('head', Object.assign({ id: 13, name: 'Capucha ninja', vars: [P.black, P.navy, X(P.red, {}), P.gray] },
    TW.hat([
      '.....lmmmmd....',
      '....lmmmmmmdd..',
      '...lmmmmmmmmdd.',
      '..lmmmmmmmmmmdd',
      'kdlmmmmm.......',
      '.kdmmmmmm......',
      '..lmmmmmmmmmmdd',
      '...lmmmmmmmmdd.',
      '....dmmmmmddd..',
      '.....ddddd.....',
    ], [-8, -6])));
  tinyItem('head', Object.assign({ id: 14, name: 'Kabuto', vars: [X(P.black, { e: '#c8283c', E: '#8a1428', f: '#ffd34a' }), X(P.red, { e: '#3a3450', E: '#24203a', f: '#ffd34a' }), X(P.navy, { e: '#d8a020', E: '#9a6a14', f: '#ffffff' })] },
    TW.hat([
      '.....f.....f...',
      '.....ff...ff...',
      '......fffff....',
      '....lmmmfmmd...',
      '...lmmmmmmmmd..',
      '..lmmmmmmmmmmd.',
      '.kkkkkkkkkkkkkk',
      '.eeeeeee.......',
      '.EEEEEE........',
      '..eeee.........',
      '..EEE..........',
    ], [-8, -10])));
  tinyItem('head', Object.assign({ id: 15, name: 'Casco con cuernos', vars: [X(P.steel, { e: '#fff4e0', E: '#c8b088' }), X(P.gold, { e: '#fff4e0', E: '#c8b088' }), X(P.dgray, { e: '#fff4e0', E: '#c8b088' })] },
    TW.hat([
      'e................e',
      'ee..............ee',
      'eEe....lmmd....eEe',
      '.eEelmmmmmmmd.eEe.',
      '..EElmmmmmmmmdEE..',
      '....lmmmmmmmmd....',
      '...kddddddddddk...',
      '...........kd.....',
      '...........kd.....',
    ], [-9, -10])));
  tinyItem('head', Object.assign({ id: 16, name: 'Sombrero vaquero', vars: [X(P.brown, { e: '#3a2440' }), X(P.black, { e: '#c9d4ea' }), X(P.cream, { e: '#8a5a32' }), X(P.tan, { e: '#6a1028' })] },
    TW.hat([
      '.....lmm.mmd.....',
      '....lmmmmmmmd....',
      '....lmmmmmmmd....',
      'k...eeeeeeeee...k',
      'kl.lmmmmmmmmmd.dk',
      '.llmmmmmmmmmmmdd.',
      '..kkdddddddddkk..',
    ], [-8, -10])));
  tinyItem('head', Object.assign({ id: 17, name: 'Salacot', vars: [X(P.khaki, { e: '#6e5624' }), X(P.white, { e: '#7a7e96' }), X(P.olive, { e: '#3c3e1c' })] },
    TW.hat([
      '.......lm.......',
      '.....llmmmd.....',
      '....lmmmmmmd....',
      '...lmmmmmmmmd...',
      '...eeeeeeeeee...',
      '.llmmmmmmmmmmmd.',
      'kdddddddddddddddk',
    ], [-8, -10])));
  tinyItem('head', Object.assign({ id: 18, name: 'Sombrero de mago', vars: [X(P.purple, { e: '#ffd34a' }), X(P.navy, { e: '#ffd34a' }), X(P.red, { e: '#fff08c' }), X(P.black, { e: '#c8a0ff' })] },
    TW.hat([
      '..kd.............',
      '...dm............',
      '....mm...........',
      '....lmm..........',
      '....lmmd.........',
      '....lmmmd........',
      '....lmemd........',
      '...lmmmmmd.......',
      '...lmmmmmmd......',
      '..lmmemmmmd......',
      '..lmmmmmmemd.....',
      '..eeeeeeeeeee....',
      'llmmmmmmmmmmmmd..',
      '.kddddddddddddk..',
    ], [-7, -17])));
  tinyItem('head', Object.assign({ id: 19, name: 'Corona', vars: [X(P.gold, { e: '#e8343c', f: '#3a7ad8' }), X(P.silver, { e: '#8a5ae0', f: '#4ab04a' })] },
    TW.hat([
      '.m...m...m.',
      '.mm.lmm.mm.',
      'lmmmmmmmmmd',
      'lmemmfmmemd',
      'kdddddddddk',
    ], [-5, -9])));
  tinyItem('head', Object.assign({ id: 20, name: 'Corona de flores', vars: [X(P.green, { e: '#ff8ab0', f: '#ffffff', g2: '#ffd34a' }), X(P.green, { e: '#ffd34a', f: '#ff7a2a', g2: '#ffffff' }), X(P.green, { e: '#c8a0ff', f: '#8ac8f4', g2: '#ffffff' })] },
    TW.hat([
      '...e.f.e.f...',
      '..eye.fyf.eye',
      '.mmememfmmem.',
      'mm.........md',
    ], [-6, -7])));
  tinyItem('head', Object.assign({ id: 21, name: 'Nemes', vars: [X(P.gold, { e: '#2e4a9a' }), X(P.gold, { e: '#e8343c' }), X(P.white, { e: '#3a7ad8' })] },
    TW.hat([
      '.....mememe...',
      '...mememememe.',
      '..memememememe',
      '.memememememer',
      'lmmmmmmmmmmmmd',
      'mem...........',
      'mem...........',
      'meme..........',
      'meme..........',
      'meme..........',
      '.eme..........',
      '..me..........',
    ], [-8, -7])));

  // ============================================================
  //  CARA
  // ============================================================
  tinyItem('face', Object.assign({ id: 4, name: 'Parche', vars: [P.black, X(P.brown, {}), X(P.red, {})] },
    TW.hat([
      'kk.........',
      '..kk.......',
      '....kk.mmm.',
      '......mmmmd',
      '.......mmd.',
    ], [-5, -5])));
  tinyItem('face', Object.assign({ id: 5, name: 'Máscara ninja', vars: [P.black, P.navy, P.red, P.gray] },
    TW.hat([
      'lmmmmmmmmmd',
      '.lmmmmmmmd.',
      '..ddddddd..',
    ], [-5, 1])));
  tinyItem('face', Object.assign({ id: 6, name: 'Barba postiza', vars: [X(P.white, { m: '#eef0f6', d: '#a8acc4', k: '#6e7494' }), X(P.orange, {}), P.dbrown, P.black] },
    TW.hat([
      'ggg.........',
      '...kkkkkkkk.',
      '..klmmmmmmmk',
      '..klmdmmdmdk',
      '..kmmmdmmmdk',
      '...kmmmdmdk.',
      '....kmmmdk..',
      '.....kmdk...',
      '......kk....',
    ], [-5, -1])));
  tinyItem('face', Object.assign({ id: 7, name: 'Antifaz', vars: [P.black, P.red, P.blue, P.purple] },
    TW.hat([
      'dd...lmmmmmd',
      '..ddlm.mm.md',
      '.....dddddd.',
    ], [-5, -3])));

  // ============================================================
  //  CUELLO
  // ============================================================
  tinyItem('neck', Object.assign({ id: 4, name: 'Gorguera', vars: [P.whiteE, P.cream] },
    TW.neck([
      '.lmlmlmlmlm.',
      'lmkmkmkmkmkd',
      '.dkdkdkdkdk.',
    ], [-6, -1])));
  tinyItem('neck', Object.assign({ id: 5, name: 'Collar ancho', vars: [X(P.gold, { e: '#2e4a9a', f: '#e8343c' }), X(P.gold, { e: '#3ec0b0', f: '#ff8ab0' })] },
    TW.neck([
      'lmmmmmmmd',
      'eefeeefee',
      '.mmmmmmm.',
      '..efefe..',
    ], [-4, 0])));

  // ============================================================
  //  TORSO
  // ============================================================
  tinyItem('torso', Object.assign({ id: 11, name: 'Traje espacial', vars: [X(P.whiteE, { e: '#ff7a2a' }), X(P.whiteE, { e: '#3a7ad8' }), X(P.orange, { e: '#ffffff', edge: 0 })] },
    TW.shirt({ sleeve: 0.85, sleeveW: 3, cuff: 'e',
      pat: (i, r, w, n) => {
        const m = mid(w);
        if (r === 2 && i >= m - 1 && i <= m + 1) return i === m ? 'r' : 'k';                    // panel de control
        if (r === 3 && i >= m - 1 && i <= m + 1) return i === m - 1 ? 'b' : i === m ? 'v' : 'y';
        if (r === n - 1) return 'e';
        return null;
      } })));
  tinyItem('torso', Object.assign({ id: 12, name: 'Chaleco pirata', vars: [X(P.red, { e: '#ffd34a', f: '#24203a' }), X(P.black, { e: '#ffd34a', f: '#e8343c' }), X(P.navy, { e: '#ffd34a', f: '#e8343c' })] },
    TW.shirt({ sleeve: 0,
      pat: (i, r, w, n) => {
        const m = mid(w);
        if (r === n - 1) return i === m ? 'e' : 'f';                                             // fajín con hebilla
        if (r < n - 1 && i >= m - 1 && i <= m + 1 && r < n - 2) return '_';                     // abierto: camisa (cuerpo)
        if ((i === m - 2 || i === m + 2) && r % 2 === 1) return 'e';                             // botones dorados
        return null;
      } })));
  tinyItem('torso', Object.assign({ id: 13, name: 'Armadura', vars: [X(P.steel, { e: '#e8343c' }), X(P.gold, { e: '#3a7ad8' }), X(P.dgray, { e: '#ffd34a' })] },
    TW.shirt({ sleeve: 0.4, sleeveW: 3, sleeveCol: 'l', cuff: 'd',
      pat: (i, r, w, n) => {
        if (r % 2 === 0 && r > 0 && r < n) return i === 0 ? 'l' : 'd';                          // placas
        if (i === mid(w) - 1 && r > 0) return 'l';                                              // brillo del pecho
        if (r === 0 && i === mid(w)) return 'e';
        return null;
      } })));
  tinyItem('torso', Object.assign({ id: 14, name: 'Traje ninja', vars: [X(P.black, { e: '#5a5470' }), X(P.navy, { e: '#e8343c' }), X(P.red, { e: '#24203a' }), X(P.gray, { e: '#3a3450' })] },
    TW.shirt({ sleeve: 0.85, cuff: 'd',
      pat: (i, r, w, n) => {
        if (r === n - 1) return 'e';
        if (r < n - 1 && i === r + 1) return 'd';                                                // cruce de la tela
        return null;
      } })));
  tinyItem('torso', Object.assign({ id: 15, name: 'Armadura samurái', vars: [X(P.red, { e: '#24203a', f: '#ffd34a' }), X(P.navy, { e: '#9a6a14', f: '#ffd34a' }), X(P.black, { e: '#a81c30', f: '#ffd34a' })] },
    TW.shirt({ sleeve: 0.45, sleeveW: 3, sleeveCol: 'e', cuff: 'f',
      pat: (i, r, w, n) => {
        if (r === 0 || r === n) return 'e';
        if (r % 2 === 0) return i % 3 === 1 ? 'f' : 'e';                                         // hileras de láminas con cordones
        return null;
      } })));
  tinyItem('torso', Object.assign({ id: 16, name: 'Chaleco de piel', vars: [X(P.brown, { e: '#f4e8c8', f: '#d8c49a' }), X(P.dgray, { e: '#f4e8c8', f: '#d8c49a' }), X(P.dbrown, { e: '#ffffff', f: '#c9cce0' })] },
    TW.shirt({ sleeve: 0,
      pat: (i, r, w, n) => {
        if (r === 0 || i === 0 || i === w - 1) return (i + r) & 1 ? 'e' : 'f';                  // borde de pelo
        if (r === n) return (i & 1) ? 'e' : '_';                                                 // pelo desflecado
        if ((i * 7 + r * 3) % 5 === 0) return 'd';
        return null;
      } })));
  tinyItem('torso', Object.assign({ id: 17, name: 'Chaleco vaquero', vars: [X(P.brown, { e: '#ffd34a' }), X(P.black, { e: '#c9d4ea' }), X(P.tan, { e: '#ffd34a' })] },
    TW.shirt({ sleeve: 0,
      pat: (i, r, w, n) => {
        const m = mid(w);
        if (i === m && r < n) return '_';
        if (r === 2 && i === m - 2) return 'e';                                                  // estrella de sheriff
        if (r === 1 && i === m - 2) return 'e';
        if (r === 2 && (i === m - 3 || i === m - 1)) return 'e';
        if (r === n - 1) return 'k';
        return null;
      } })));
  tinyItem('torso', Object.assign({ id: 18, name: 'Camisa de explorador', vars: [X(P.khaki, { e: '#8a5a32' }), X(P.olive, { e: '#5a3a20' }), X(P.cream, { e: '#8a5a32' })] },
    TW.shirt({ sleeve: 0.5, cuff: 'l',
      pat: (i, r, w, n) => {
        const m = mid(w);
        if (r === 0) return i > 1 && i < w - 2 ? 'd' : null;
        if (i === m) return r % 2 ? 'k' : 'd';
        if ((r === 2 || r === 3) && (i === 2 || i === w - 3)) return r === 2 ? 'd' : 'k';        // bolsillos
        if (r === n - 1) return 'e';
        return null;
      } })));
  tinyItem('torso', Object.assign({ id: 19, name: 'Túnica estrellada', vars: [X(P.purple, { e: '#ffd34a' }), X(P.navy, { e: '#ffd34a' }), X(P.red, { e: '#fff08c' }), X(P.black, { e: '#c8a0ff' })] },
    TW.shirt({ sleeve: 0.85, sleeveW: 3, cuff: 'e', long: 6,
      pat: (i, r, w, n) => {
        if ((i * 5 + r * 3) % 11 === 0 && i > 0 && i < w - 1) return 'e';                        // estrellitas
        if (r === n - 1) return 'e';
        return null;
      } })));
  tinyItem('torso', Object.assign({ id: 20, name: 'Camisa de gala', vars: [X(P.red, { e: '#ffd34a' }), X(P.blue, { e: '#ffd34a' }), X(P.purple, { e: '#ffd34a' }), X(P.whiteE, { e: '#ffd34a' })] },
    TW.shirt({ sleeve: 0.85, cuff: 'e',
      pat: (i, r, w, n) => {
        const m = mid(w);
        if (i === m) return 'e';
        if ((i === m - 1 || i === m + 1) && r % 2 === 0) return 'd';
        if (r === n - 1) return 'e';
        return null;
      } })));
  tinyItem('torso', Object.assign({ id: 21, name: 'Vestido de pétalos', vars: [X(P.pink, { e: '#4ab04a', f: '#ffc0d8' }), X(P.yellow, { e: '#4ab04a', f: '#fff08c' }), X(P.sky, { e: '#4ab04a', f: '#c4e6ff' })] },
    TW.shirt({ sleeve: 0, long: 4,
      pat: (i, r, w, n, C, ln) => {
        if (r <= 1) return (i + r) & 1 ? 'e' : 'v';                                              // corpiño de hojas
        if (r > n) {
          const k = (i + (r & 1) * 2) % 4;                                                       // pétalos en capas
          if (r === n + ln) return k === 3 ? '_' : k === 0 ? 'd' : 'm';
          return k === 0 ? 'f' : k === 3 ? 'd' : null;
        }
        return null;
      } })));
  tinyItem('torso', Object.assign({ id: 22, name: 'Traje de héroe', vars: [X(P.blue, { e: '#ffd34a', f: '#e8343c' }), X(P.red, { e: '#ffd34a', f: '#2e4a9a' }), X(P.green, { e: '#ffffff', f: '#24203a' }), X(P.purple, { e: '#5ee08a', f: '#24203a' })] },
    TW.shirt({ sleeve: 0.85, cuff: 'm',
      pat: (i, r, w, n) => {
        const m = mid(w);
        if ((r === 1 && i === m) || (r === 2 && i >= m - 1 && i <= m + 1) || (r === 3 && i === m)) return r === 2 && i === m ? 'f' : 'e';   // emblema
        if (r === n - 1) return 'e';
        return null;
      } })));

  // ============================================================
  //  MANOS
  // ============================================================
  tinyItem('hands', Object.assign({ id: 6, name: 'Guantes espaciales', vars: [X(P.whiteE, { e: '#ff7a2a' }), X(P.whiteE, { e: '#3a7ad8' })] }, TW.glove({ big: true, cuff: 2, cuffCol: 'e' })));
  tinyItem('hands', Object.assign({ id: 7, name: 'Guanteletes', vars: [P.steel, P.gold, P.dgray] }, TW.glove({ big: true, cuff: 3, cuffCol: 'd', deco: (c, h, C) => px(c, h[0] - 1, h[1] - 1, '#ffffff') })));
  tinyItem('hands', Object.assign({ id: 8, name: 'Vendas', vars: [X(P.cream, {}), X(P.whiteE, {}), X(P.black, {})] },
    TW.glove({ cuff: 3, cuffCol: 'm', deco: (c, h, C, s0) => { const dx = Math.sign(s0[0] - h[0]), dy = Math.sign(s0[1] - h[1]); px(c, h[0] + dx * 2, h[1] + dy * 2, C.d); px(c, h[0], h[1], C.d); } })));
  tinyItem('hands', Object.assign({ id: 9, name: 'Brazales', vars: [X(P.brown, { e: '#c9d4ea' }), X(P.dbrown, { e: '#ffd34a' })] },
    TW.glove({ bare: true, cuff: 3, cuffCol: 'm', deco: (c, h, C, s0) => { const dx = Math.sign(s0[0] - h[0]), dy = Math.sign(s0[1] - h[1]); px(c, h[0] + dx * 3, h[1] + dy * 3, C.e); } })));
  tinyItem('hands', Object.assign({ id: 10, name: 'Guantes blancos', vars: [P.whiteE, P.cream] }, TW.glove({ cuff: 1, cuffCol: 'd' })));
  tinyItem('hands', Object.assign({ id: 11, name: 'Guantes de héroe', vars: [P.red, P.blue, P.yellow, P.green] }, TW.glove({ cuff: 3, cuffCol: 'm', deco: (c, h, C, s0) => { const dx = Math.sign(s0[0] - h[0]), dy = Math.sign(s0[1] - h[1]); px(c, h[0] + dx * 3, h[1] + dy * 3 - 1, C.d); } })));
  tinyItem('hands', Object.assign({ id: 12, name: 'Brazaletes dorados', vars: [X(P.gold, { e: '#2e4a9a' }), X(P.silver, { e: '#3ec0b0' })] },
    TW.glove({ bare: true, cuff: 2, cuffCol: 'm', deco: (c, h, C, s0) => { const dx = Math.sign(s0[0] - h[0]), dy = Math.sign(s0[1] - h[1]); px(c, h[0] + dx * 2, h[1] + dy * 2, C.e); } })));

  // ============================================================
  //  PIERNAS
  // ============================================================
  tinyItem('legs', Object.assign({ id: 8, name: 'Pantalón espacial', vars: [X(P.whiteE, { e: '#ff7a2a' }), X(P.whiteE, { e: '#3a7ad8' }), X(P.orange, { e: '#ffffff' })] }, TW.pants({ len: 0.85, w: 3, cuff: 'e' })));
  tinyItem('legs', Object.assign({ id: 9, name: 'Pantalón rasgado', vars: [X(P.khaki, {}), X(P.navy, {}), X(P.brown, {})] },
    TW.pants({ len: 0.65, legDeco: (c, a, b, C) => { px(c, b[0] - 1, b[1] + 1, C.m); px(c, b[0] + 1, b[1] + 1, C.d); }, pat: (i, r) => (r === 1 && i === 5 ? 'k' : null) })));
  tinyItem('legs', Object.assign({ id: 10, name: 'Grebas', vars: [P.steel, P.gold, P.dgray] },
    TW.pants({ len: 0.85, legDeco: (c, a, b, C) => { const k = [Math.round((a[0] + b[0]) / 2), Math.round((a[1] + b[1]) / 2)]; rect(c, k[0] - 1, k[1] - 1, 2, 2, C.l); }, pat: (i, r) => (r === 1 ? 'd' : null) })));
  tinyItem('legs', Object.assign({ id: 11, name: 'Pantalón ninja', vars: [X(P.black, { e: '#5a5470' }), X(P.navy, { e: '#e8343c' }), X(P.red, { e: '#24203a' }), X(P.gray, { e: '#3a3450' })] }, TW.pants({ len: 0.85, cuff: 'e' })));
  tinyItem('legs', Object.assign({ id: 12, name: 'Hakama', vars: [P.navy, P.black, X(P.gray, {}), P.red] },
    TW.skirt({ len: 7, flare: 2, pat: (i, r, w, h) => (r === 0 ? 'k' : (i & 1) && r > 1 && i < w - 1 ? 'd' : null) })));
  tinyItem('legs', Object.assign({ id: 13, name: 'Pantalón de piel', vars: [X(P.brown, { e: '#f4e8c8' }), X(P.dgray, { e: '#f4e8c8' })] }, TW.pants({ len: 0.85, w: 3, cuff: 'e', pat: (i, r) => ((i + r) % 3 === 0 ? 'd' : null) })));
  tinyItem('legs', Object.assign({ id: 14, name: 'Bermuda', vars: [P.khaki, P.olive, P.denim] }, TW.pants({ len: 0.55, w: 3, cuff: 'd', pat: (i, r) => (r === 0 ? 'k' : null) })));
  tinyItem('legs', Object.assign({ id: 15, name: 'Pantalón de gala', vars: [X(P.whiteE, { e: '#ffd34a' }), X(P.black, { e: '#ffd34a' }), X(P.red, { e: '#ffd34a' })] },
    TW.pants({ len: 0.85, legDeco: (c, a, b, C) => lineEach(a, b, (x, y) => px(c, x + 1, y, C.e)), pat: (i, r) => (r === 0 ? 'e' : null) })));
  tinyItem('legs', Object.assign({ id: 16, name: 'Mallas de héroe', vars: [X(P.blue, { e: '#e8343c' }), X(P.red, { e: '#2e4a9a' }), X(P.green, { e: '#24203a' }), X(P.purple, { e: '#24203a' })] },
    TW.pants({ len: 0.85, pat: (i, r) => (r < 2 ? 'e' : null) })));
  tinyItem('legs', Object.assign({ id: 17, name: 'Falda egipcia', vars: [X(P.whiteE, { e: '#ffd34a' }), X(P.cream, { e: '#2e4a9a' })] },
    TW.skirt({ len: 4, flare: 1, pat: (i, r, w) => (r === 0 ? 'e' : (i === (w >> 1) && r > 0) ? 'e' : null) })));

  // ============================================================
  //  PIES
  // ============================================================
  tinyItem('feet', Object.assign({ id: 8, name: 'Botas lunares', vars: [X(P.whiteE, { e: '#ff7a2a' }), X(P.whiteE, { e: '#3a7ad8' }), X(P.silver, { e: '#e8343c' })] },
    TW.shoe(['.lmmm..', 'lmmmmmm', 'eeeeeee', 'kkkkkkk'], [-3, -4], 3)));
  tinyItem('feet', Object.assign({ id: 9, name: 'Botas altas', vars: [P.black, P.dbrown, P.red] },
    TW.shoe(['.mm...', '.mmmmm', 'kkkkkk'], [-2, -3], 6, 'm', (c, f, C, hip) => {
      const dx = hip[0] - f[0], dy = hip[1] - f[1], L = Math.max(1, Math.hypot(dx, dy));
      rect(c, Math.round(f[0] + dx / L * 6) - 1, Math.round(f[1] - 2 + dy / L * 6), 3, 1, C.l);                  // vuelta de la caña
    })));
  tinyItem('feet', Object.assign({ id: 10, name: 'Escarpes', vars: [P.steel, P.gold, P.dgray] },
    TW.shoe(['.lm....', 'lmmmmm.', 'kddddmk'], [-2, -3], 2, 'l')));
  tinyItem('feet', Object.assign({ id: 11, name: 'Tabi', vars: [P.black, P.navy, P.whiteE] },
    TW.shoe(['.mm..', 'lmmkm', 'kkkkk'], [-2, -3])));
  tinyItem('feet', Object.assign({ id: 12, name: 'Sandalias de madera', vars: [X(P.brown, { e: '#e8343c' }), X(P.tan, { e: '#24203a' })] },
    TW.shoe(['..e..', 'mmmmm', 'k.k..'], [-2, -2])));
  tinyItem('feet', Object.assign({ id: 13, name: 'Botas de piel', vars: [X(P.brown, { e: '#f4e8c8' }), X(P.dgray, { e: '#f4e8c8' })] },
    TW.shoe(['emme..', '.mmmmm', 'kkkkkk'], [-2, -3], 3, 'm', (c, f, C, hip) => {
      const dx = hip[0] - f[0], dy = hip[1] - f[1], L = Math.max(1, Math.hypot(dx, dy));
      rect(c, Math.round(f[0] + dx / L * 3) - 1, Math.round(f[1] - 2 + dy / L * 3), 3, 1, C.e);
    })));
  tinyItem('feet', Object.assign({ id: 14, name: 'Botas con espuelas', vars: [X(P.brown, { e: '#d4daea' }), X(P.black, { e: '#ffd34a' }), X(P.tan, { e: '#d4daea' })] },
    TW.shoe(['..mm...', '..mmmmm', 'ekkkkkk'], [-3, -3], 4)));
  tinyItem('feet', Object.assign({ id: 15, name: 'Sandalias', vars: [P.brown, P.gold, P.red] },
    TW.shoe(['.m.m.', 'kdddk'], [-2, -2])));
  tinyItem('feet', Object.assign({ id: 16, name: 'Zapatillas de ballet', vars: [P.pink, P.whiteE, P.sky] },
    TW.shoe(['..m..', '.lmmm', '.kkkk'], [-2, -3], 3, 'd')));
  tinyItem('feet', Object.assign({ id: 17, name: 'Botas de héroe', vars: [P.red, P.blue, P.yellow, P.green] },
    TW.shoe(['.mm...', '.mmmmm', 'kkkkkk'], [-2, -3], 4, 'm', (c, f, C, hip) => {
      const dx = hip[0] - f[0], dy = hip[1] - f[1], L = Math.max(1, Math.hypot(dx, dy));
      rect(c, Math.round(f[0] + dx / L * 4) - 1, Math.round(f[1] - 2 + dy / L * 4), 4, 1, C.d);
    })));

  // ============================================================
  //  ESPALDA
  // ============================================================
  tinyItem('back', Object.assign({ id: 4, name: 'Mochila de oxígeno', vars: [X(P.whiteE, { e: '#ff7a2a' }), X(P.whiteE, { e: '#3a7ad8' }), X(P.silver, { e: '#e8343c' })] },
    TW.back([
      '...g..',
      '..gG..',
      'kkkkkk',
      'lmmmmd',
      'lmeemd',
      'lmmmmd',
      'lmmmmd',
      'lmmmmd',
      'kkkkkk',
    ], [-8, -1])));
  tinyItem('back', Object.assign({ id: 5, name: 'Escudo', vars: [X(P.silver, { e: '#e8343c' }), X(P.blue, { e: '#ffd34a' }), X(P.red, { e: '#ffffff' })] },
    TW.back([
      'kkkkkkk',
      'lmmemmd',
      'lmmemmd',
      'leeeeed',
      'lmmemmd',
      '.lmemd.',
      '.lmmmd.',
      '..ldd..',
      '...k...',
    ], [-10, 0])));
  tinyItem('back', Object.assign({ id: 6, name: 'Escudo redondo', vars: [X(P.brown, { e: '#c9d4ea', f: '#e8343c' }), X(P.dbrown, { e: '#ffd34a', f: '#3a7ad8' })] },
    TW.back([
      '..kkkkk..',
      '.kfmmmfk.',
      'kmfmmmfdk',
      'kmmfmfmdk',
      'kmmmemmdk',
      'kmmfmfmdk',
      'kmfmmmfdk',
      '.kfdddfk.',
      '..kkkkk..',
    ], [-11, 0])));
  tinyItem('back', Object.assign({ id: 7, name: 'Mochila grande', vars: [X(P.green, { e: '#e8343c', f: '#d8b860' }), X(P.orange, { e: '#2e4a9a', f: '#d8b860' }), X(P.khaki, { e: '#5a3a20', f: '#a8c4f0' })] },
    TW.back([
      'kffffffk',
      'fffffffd',
      '.lmmmmd.',
      'lmmmmmmd',
      'lmmeemmd',
      'lmmmmmmd',
      'lmkkkkmd',
      'lmmmmmmd',
      '.dddddd.',
    ], [-10, -3], [
      'd.....',
      '.d....',
      '..d...',
    ], [-2, 1])));
  tinyItem('back', Object.assign({ id: 8, name: 'Capa estrellada', vars: [X(P.purple, { e: '#ffd34a' }), X(P.navy, { e: '#ffd34a' }), X(P.red, { e: '#fff08c' }), X(P.black, { e: '#c8a0ff' })] },
    TW.cape({ len: 7, pat: (i, r, w, n) => ((i * 5 + r * 3) % 9 === 0 && i > 0 && i < w - 1 && r < n ? 'e' : null) })));
  tinyItem('back', Object.assign({ id: 9, name: 'Capa real', vars: [X(P.red, { e: '#ffffff' }), X(P.purple, { e: '#ffffff' }), X(P.blue, { e: '#ffffff' })] },
    TW.cape({ len: 7, collar: 'e', trim: 'e', trimH: 1,
      pat: (i, r, w, n) => (r >= n - 1 ? ((i % 3 === 1 && r === n - 1) ? 'x' : 'e') : null) })));
  tinyItem('back', Object.assign({ id: 10, name: 'Alas de hada', vars: [X(P.sky, { c: '#ffffff' }), X(P.pink, { c: '#ffffff' }), X(P.yellow, { c: '#ffffff' })] },
    TW.back([
      '....lll...',
      '..llccmm..',
      '.lccmmmd..',
      'lcmmmmd...',
      'lmmmmdd...',
      '.dmmd.....',
      '..lcmd....',
      '.lcmmd....',
      '.lmmd.....',
      '..dd......',
    ], [-12, -2])));
  tinyItem('back', Object.assign({ id: 11, name: 'Capa', vars: [X(P.red, { y: '#ffd34a' }), X(P.blue, {}), X(P.black, { y: '#e8343c' }), X(P.yellow, { y: '#e8343c' })] },
    TW.cape({ len: 6, zig: false })));

  // ============================================================
  //  CONJUNTOS
  // ============================================================
  const S = (name, items) => tinySet({ name, items });
  S('Astronauta', { head: [10, 0], torso: [11, 0], hands: [6, 0], legs: [8, 0], feet: [8, 0], back: [4, 0] });
  S('Pirata',     { head: [11, 0], face: [4, 0], torso: [12, 0], legs: [9, 0], feet: [9, 0] });
  S('Caballero',  { head: [12, 0], torso: [13, 0], hands: [7, 0], legs: [10, 0], feet: [10, 0], back: [5, 0] });
  S('Ninja',      { head: [13, 0], face: [5, 0], torso: [14, 0], hands: [8, 2], legs: [11, 0], feet: [11, 0] });
  S('Samurái',    { head: [14, 0], torso: [15, 0], legs: [12, 0], feet: [12, 0] });
  S('Vikingo',    { head: [15, 0], face: [6, 1], torso: [16, 0], hands: [9, 0], legs: [13, 0], feet: [13, 0], back: [6, 0] });
  S('Vaquero',    { head: [16, 0], neck: [2, 0], torso: [17, 0], legs: [5, 0], feet: [14, 0] });
  S('Explorador', { head: [17, 0], torso: [18, 0], legs: [14, 1], feet: [4, 0], back: [7, 0] });
  S('Mago',       { head: [18, 0], face: [6, 0], torso: [19, 0], feet: [15, 0], back: [8, 0] });
  S('Rey',        { head: [19, 0], neck: [4, 0], torso: [20, 0], hands: [10, 0], legs: [15, 0], feet: [3, 0], back: [9, 0] });
  S('Hada',       { head: [20, 0], torso: [21, 0], feet: [16, 0], back: [10, 0] });
  S('Superhéroe', { face: [7, 0], torso: [22, 0], hands: [11, 0], legs: [16, 0], feet: [17, 0], back: [11, 0] });
  S('Faraón',     { head: [21, 0], neck: [5, 0], hands: [12, 0], legs: [17, 0], feet: [15, 1] });
})();
