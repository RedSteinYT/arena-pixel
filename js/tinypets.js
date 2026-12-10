'use strict';
// ============================================================
//  TinyME · MASCOTAS (docs/TINYME.md §4)
//  · Solo decorativas: sin colisión, no golpean ni las golpean.
//  · Su posición se calcula en la simulación a partir de su dueño (igual en todas las pantallas).
//  · Durante cualquier Ultimate / ¡¡¡DUPLA!!! en curso se esfuman con un puf de humo y reaparecen al terminar.
//  Cada mascota: { id, name, vars, fly, frames: [matrizA, matrizB], h, spd } (mirando a la derecha, pies abajo;
//  spd: cada 2^spd frames cambia de cuadro)
// ============================================================
(() => {
  const P = TP, X = TX;
  const pet = (id, name, vars, fly, frames, extra) => tinyItem('pet', Object.assign({ id, name, vars, fly, frames }, extra || {}));

  // ---------- los que caminan ----------
  pet(1, 'Pollito', [X(P.yellow, { e: '#ff7a2a' }), X(P.white, { e: '#ff7a2a' }), X(P.brown, { e: '#ffd34a' })], false, [[
    '..lmd...',
    '.lmmxme.',
    '.lmmmmd.',
    'lmllmmd.',
    '.lmmmd..',
    '..e.e...',
  ], [
    '..lmd...',
    '.lmmxme.',
    '.lmmmmd.',
    'lmllmmd.',
    '.lmmmd..',
    '.e...e..',
  ]]);
  pet(2, 'Gato', [X(P.orange, { e: '#ffc0d8' }), X(P.black, { e: '#ff8ab0' }), X(P.gray, { e: '#ffc0d8' }), X(P.whiteE, { e: '#ff8ab0' })], false, [[
    'l.......l.l.',
    'm.......lmlm',
    'm.......mmxw',
    '.m.lmmmmmmme',
    '..lmmmmmmmd.',
    '..lmmmmmmd..',
    '..m.d..m.d..',
  ], [
    '.l......l.l.',
    'm.......lmlm',
    'm.......mmxw',
    '.m.lmmmmmmme',
    '..lmmmmmmmd.',
    '..lmmmmmmd..',
    '...md...md..',
  ]]);
  pet(3, 'Perrito', [X(P.brown, { e: '#3a3450' }), X(P.whiteE, { e: '#3a3450' }), X(P.dbrown, { e: '#24203a' }), X(P.tan, { e: '#3a3450' })], false, [[
    '........ddm..',
    '.l......dmmm.',
    '.m.....lmmxme',
    '..mlmmmmmmmm.',
    '..lmmmmmmmd..',
    '..lmmmmmmd...',
    '..m.d..m.d...',
  ], [
    '........ddm..',
    'l.......dmmm.',
    '.m.....lmmxme',
    '..mlmmmmmmmm.',
    '..lmmmmmmmd..',
    '..lmmmmmmd...',
    '...md...md...',
  ]]);
  pet(4, 'Cuy', [X(P.brown, { e: '#ffffff', f: '#ff9ab8' }), X(P.orange, { e: '#ffffff', f: '#ff9ab8' }), X(P.whiteE, { e: '#c88a5a', f: '#ff9ab8' })], false, [[
    '....eem.....',
    '..lmmeemmf..',
    '.lmmmmeemxm.',
    'lmmeemmmmmmf',
    '.lmmeemmmmd.',
    '..d.d...d.d.',
  ], [
    '....eem.....',
    '..lmmeemmf..',
    '.lmmmmeemxm.',
    'lmmeemmmmmmf',
    '.lmmeemmmmd.',
    '...d.d..d.d.',
  ]]);
  pet(5, 'Llamita', [X(P.cream, { e: '#e8343c', f: '#3ec0b0' }), X(P.white, { e: '#ff8ab0', f: '#ffd34a', k: '#7a7e96' }), X(P.brown, { e: '#ffd34a', f: '#e8343c' })], false, [[
    '.......l.l..',
    '.......lmm..',
    '.......mmxm.',
    '.......mmmmd',
    '.......lmm..',
    '.......lmm..',
    '.lmmmmmmmm..',
    'lmefefefemd.',
    '.lmmmmmmmd..',
    '.m.d...m.d..',
  ], [
    '.......l.l..',
    '.......lmm..',
    '.......mmxm.',
    '.......mmmmd',
    '.......lmm..',
    '.......lmm..',
    '.lmmmmmmmm..',
    'lmefefefemd.',
    '.lmmmmmmmd..',
    '..md....md..',
  ]]);
  pet(6, 'Osito', [X(P.brown, { e: '#ffe9c4' }), X(P.white, { e: '#ff9ab8', k: '#7a7e96' }), X(P.pink, { e: '#ffffff' })], false, [[
    '.l..l..',
    'lmmmmd.',
    'mxmxmd.',
    'mmeemd.',
    '.lmmd..',
    'lmeemd.',
    'lmmmmd.',
    '.d..d..',
  ], [
    '.l..l..',
    'lmmmmd.',
    'mxmxmd.',
    'mmeemd.',
    '.lmmd..',
    'lmeemd.',
    'lmmmmd.',
    '..dd...',
  ]]);
  pet(7, 'Slime', [X(P.green, { e: '#c8f4a0' }), X(P.pink, { e: '#ffffff' }), X(P.sky, { e: '#ffffff' }), X(P.purple, { e: '#ffc0ff' })], false, [[
    '...lmmd...',
    '..lemmmd..',
    '.lmmmxmxd.',
    'lmmmmmmmmd',
    'dddddddddd',
  ], [
    '..........',
    '...lmmd...',
    '.lemmmmxd.',
    'lmmmmxmmmd',
    'dddddddddd',
  ]]);
  pet(8, 'Caracol', [X(P.yellow, { e: '#9a5e36', f: '#c88a5a' }), X(P.green, { e: '#ff8ab0', f: '#ffc0d8' }), X(P.sky, { e: '#8a5ae0', f: '#c8a0ff' })], false, [[
    '..eeee...l.l',
    '.effffe..m.m',
    'effeefe..mmx',
    'efeffe..lmmm',
    'lmmmmmmmmmd.',
  ], [
    '..eeee..l.l.',
    '.effffe.m.m.',
    'effeefe.mmx.',
    'efeffe.lmmm.',
    'lmmmmmmmmd..',
  ]]);

  // ---------- los que vuelan ----------
  pet(9, 'Búho', [X(P.brown, { e: '#ffd34a', f: '#ffe9c4' }), X(P.white, { e: '#ffd34a', f: '#ffffff', k: '#7a7e96' }), X(P.gray, { e: '#ff7a2a', f: '#e6e8f3' })], true, [[
    'm.l.....l..m',
    'mllmmmmmmdmm',
    '.mmfxmfxmdm.',
    '..mffeffmd..',
    '..lmmmmmmd..',
    '..lmfmfmd...',
    '...lmmmd....',
    '....e.e.....',
  ], [
    '..l.....l...',
    '..lmmmmmmd..',
    '..mfxmfxmd..',
    '.mmffeffmdm.',
    'mllmmmmmmdmm',
    'm.lmfmfmd..m',
    '...lmmmd....',
    '....e.e.....',
  ]], { spd: 3 });                     // alas arriba / alas abajo, sin prisa
  pet(10, 'Loro', [X(P.green, { e: '#ffd34a', f: '#e8343c', c: '#3a7ad8' }), X(P.red, { e: '#ffd34a', f: '#3a7ad8', c: '#4ab04a' }), X(P.blue, { e: '#ffd34a', f: '#e8343c', c: '#4ab04a' })], true, [[
    '....lmm..',
    '...lmmxe.',
    '...lmmmee',
    'cc.lmmm..',
    '.cclmmd..',
    '..cfmd...',
    '...ff....',
    '....f....',
  ], [
    '....lmm..',
    '...lmmxe.',
    '...lmmmee',
    '...lmmm..',
    '..clmmd..',
    '.ccfmd...',
    'cc.ff....',
    '....f....',
  ]]);
  pet(11, 'Murciélago', [X(P.black, { e: '#ff8ab0' }), X(P.purple, { e: '#ffd34a' }), X(P.brown, { e: '#ff8ab0' })], true, [[
    'm..........m',
    'mm..l.l...mm',
    'mmm.mmm..mmm',
    'mmmmmeemmmmm',
    '.m.mmmmm.m.m',
    '....mmm.....',
  ], [
    '............',
    '....l.l.....',
    '....mmm.....',
    '.mmmmeemmmm.',
    'mmmmmmmmmmmm',
    'm...mmm....m',
  ]]);
  pet(12, 'Mariposa', [X(P.pink, { e: '#ffd34a', f: '#3a3450' }), X(P.sky, { e: '#ffffff', f: '#3a3450' }), X(P.orange, { e: '#24203a', f: '#24203a' }), X(P.purple, { e: '#5ee08a', f: '#3a3450' })], true, [[
    '..f...f..',
    '...f.f...',
    'lmm.f.mmd',
    'lemmfmmed',
    'lmmmfmmmd',
    '.lmdfdmd.',
    '..ld.dl..',
  ], [
    '..f...f..',
    '...f.f...',
    '..lmfmd..',
    '..lefed..',
    '..lmfmd..',
    '...dfd...',
    '...d.d...',
  ]]);
  pet(13, 'Abejita', [X(P.yellow, { c: '#e4f6ff' }), X(P.orange, { c: '#e4f6ff' })], true, [[
    '..cc.cc..',
    '..cccc...',
    '.lmxmxmd.',
    'kmxmxmxmw',
    '.lmxmxmd.',
  ], [
    '.........',
    '.ccc.cc..',
    '.lmxmxmd.',
    'kmxmxmxmw',
    '.lmxmxmd.',
  ]]);
  // pez en su pecera flotante (con burbujitas)
  pet(14, 'Pez en pecera', [X(P.orange, { c: '#c4f0ff', C: '#8ac8f4' }), X(P.yellow, { c: '#c4f0ff', C: '#8ac8f4' }), X(P.pink, { c: '#c4f0ff', C: '#8ac8f4' })], true, [[
    '..ssssss..',
    '.sw.....s.',
    'sc.....w.s',
    'scl.lmm.Cs',
    'scmmmmxmCs',
    'scd.dmm.Cs',
    '.sccccCCs.',
    '..ssssss..',
  ], [
    '..ssssss..',
    '.sw...w.s.',
    'sc.......s',
    'sc.llmm.Cs',
    'sc.mmmxmCs',
    'sc.ddmm.Cs',
    '.sccccCCs.',
    '..ssssss..',
  ]], { spd: 4 });                     // más pausado: el pez mueve la cola despacio
  pet(15, 'Mini-dron', [X(P.silver, { e: '#3ec0b0', f: '#e8343c' }), X(P.yellow, { e: '#3a7ad8', f: '#e8343c' }), X(P.black, { e: '#5ee08a', f: '#e8343c' })], true, [[
    'kkk....kkk',
    '..k....k..',
    '.lmmmmmmd.',
    'lmmeeemmmd',
    'lmmeeemmmd',
    '.dddddddd.',
    '...f..f...',
  ], [
    '.kkk..kkk.',
    '..k....k..',
    '.lmmmmmmd.',
    'lmmeeemmmd',
    'lmmeeemmmd',
    '.dddddddd.',
    '..........',
  ]]);
  pet(16, 'Fantasmita', [X(P.whiteE, { e: '#3a3450' }), X(P.sky, { e: '#24203a' }), X(P.pink, { e: '#24203a' }), X(P.mint, { e: '#24203a' })], true, [[
    '..lmmmd..',
    '.lmmmmmd.',
    'lmmmeme.d',
    'lmmmmmmmd',
    'lmmmmmemd',
    'lmmmmmmmd',
    'lm.md.md.',
  ], [
    '..lmmmd..',
    '.lmmmmmd.',
    'lmmmeme.d',
    'lmmmmmmmd',
    'lmmmmmemd',
    'lmmmmmmmd',
    '.md.md.md',
  ]]);

  // las mascotas de los conjuntos (Granjero con pollito, Pirata con loro…)
  const SET_PETS = { Granjero: 1, Apicultor: 13, Astronauta: 15, Pirata: 10, Mago: 9, Hada: 12, Faraón: 2, Vampiro: 11,
    Calabaza: [2, 1], Buzo: 14, Andino: 5, Pijama: 6 };
  for (const s of TINY_SETS) { const v = SET_PETS[s.name]; if (v) s.items.pet = Array.isArray(v) ? v.slice() : [v, 0]; }
})();

// ============================================================
//  Dibujo de una mascota (con su contorno, como los luchadores) y la simulación
// ============================================================
const petCv = mkCanvas(32, 32), petCtx = petCv.getContext('2d');
const petOl = mkCanvas(32, 32), petOlCtx = petOl.getContext('2d');
// dibuja la mascota con los pies en (x, y); dir 1 = mirando a la derecha
function tinyDrawPet(c, def, C, x, y, dir, t, moving, st) {
  const fr = def.frames[(moving || def.fly ? (t >> (def.spd || (def.fly ? 2 : 3))) : 0) % def.frames.length], w = fr[0].length, h = fr.length;
  petCtx.clearRect(0, 0, 32, 32);
  tinyStamp(petCtx, fr, 16 - (w >> 1), 30 - h, C);
  petOlCtx.clearRect(0, 0, 32, 32);
  for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) petOlCtx.drawImage(petCv, dx, dy);
  petOlCtx.globalCompositeOperation = 'source-in'; petOlCtx.fillStyle = OUTLINE; petOlCtx.fillRect(0, 0, 32, 32);
  petOlCtx.globalCompositeOperation = 'source-over'; petOlCtx.drawImage(petCv, 0, 0);
  const X0 = Math.round(x), Y0 = Math.round(y);
  if (def.fxBack) def.fxBack(c, X0, Y0 - (h >> 1), dir, t, C);                 // (mascotas de premio: brillo y chispas detrás)
  if (dir > 0) c.drawImage(petOl, X0 - 16, Y0 - 30);
  else { c.save(); c.translate(X0 + 16, Y0 - 30); c.scale(-1, 1); c.drawImage(petOl, 0, 0); c.restore(); }
  if (def.fx) def.fx(c, X0, Y0 - (h >> 1), dir, t, C, st);                     // (y delante; st: su estado en la pelea, si lo hay)
}
function tinyPetOf(outfit) {
  const R = tinyResolve(outfit); return R && R.pet ? R.pet : null;
}

const PetSys = {
  // un paso de simulación: cada mascota persigue un punto detrás de su dueño
  step(g) {
    const hide = !!g.duo;                                              // Ultimate / ¡¡¡DUPLA!!! en curso
    for (const f of g.fighters) {
      const R = f.outfit && tinyPetOf(f.outfit); if (!R) continue;
      const fly = R.def.fly, away = f.out || f.st === 'dead' || f.st === 'gone';
      let p = f._pet;
      if (!p) p = f._pet = { x: f.x - f.dir * 16, y: f.y, dir: f.dir, t: 0, moving: 0, gone: 0, puff: 0, puffX: 0, puffY: 0 };
      p.t++;
      const gone = hide || away;
      if (gone !== !!p.gone) {                                          // ¡puf! (al irse y al volver)
        if (!gone) { p.x = f.x - f.dir * 16; p.y = fly ? f.y - 26 : f.y; }
        p.gone = gone ? 1 : 0; p.puff = 18; p.puffX = p.x; p.puffY = p.y - 5;
      }
      if (p.puff > 0) p.puff--;
      if (p.gone) continue;
      // con la burla de su dueño, algunas despegan en círculo (y sueltan confeti: lo dibuja su fx)
      const loop = R.def.burlaLoop && f.st === 'burla';
      p.tb = loop ? (p.tb || 0) + 1 : 0;
      if (p.tb === 1 || p.tb === 46) p.cf = { x: Math.round(p.x), y: Math.round(p.y) - 8, t: 0, seed: (p.t % 7) * 0.9 };
      if (p.cf && ++p.cf.t > 70) p.cf = null;
      // punto de destino: detrás del dueño (en el suelo, o volando a la altura de su hombro)
      let tx = f.x - f.dir * (fly ? 20 : 16), ty = fly ? f.y - 28 + Math.round(Math.sin(p.t * 0.08) * 3) : f.y;
      if (loop) { const a = p.tb * 0.16 - Math.PI / 2; tx = f.x + Math.cos(a) * 22; ty = f.y - 30 + Math.sin(a) * 14; }
      const dx = tx - p.x;
      p.x += loop ? dx * 0.4 : Math.max(-4, Math.min(4, dx * 0.12));
      p.y += (ty - p.y) * (loop ? 0.4 : fly ? 0.12 : 0.25);
      p.moving = Math.abs(dx) > 2 ? 1 : 0;
      if (Math.abs(dx) > 3) p.dir = dx > 0 ? 1 : -1; else if (!p.moving) p.dir = f.dir;
      if (Math.abs(dx) > 160 || Math.abs(ty - p.y) > 160) { p.x = tx; p.y = ty; }   // se quedó muy atrás (respawn, teletransporte)
    }
  },
  draw(c, g) {
    for (const f of g.fighters) {
      const p = f._pet; if (!p) continue;
      const R = f.outfit && tinyPetOf(f.outfit);
      if (R && !p.gone) tinyDrawPet(c, R.def, R.C, p.x, p.y, p.dir, p.t, p.moving, p);
      if (p.puff > 0) drawPetPuff(c, p.puffX, p.puffY, 18 - p.puff);
    }
  },
};
// puf de humo: bolitas que se abren y se desvanecen
function drawPetPuff(c, x, y, k) {
  const r = 2 + (k >> 2), a = 1 - k / 18;
  c.globalAlpha = Math.max(0, a);
  const pts = [];
  for (let i = 0; i < 6; i++) {
    const ang = i * Math.PI / 3 + 0.4, d = 2 + k * 0.6;
    pts.push([Math.round(x + Math.cos(ang) * d), Math.round(y + Math.sin(ang) * d * 0.7)]);
  }
  // sombra gris abajo a la derecha (para que se lea también sobre fondos claros, como el hielo)
  c.fillStyle = '#9296b8'; for (const [px2, py2] of pts) c.fillRect(px2 - r + 1, py2 - r + 1, r * 2, r * 2);
  pts.forEach(([px2, py2], i) => { c.fillStyle = i & 1 ? '#e6e8f3' : '#ffffff'; c.fillRect(px2 - r, py2 - r, r * 2, r * 2); });
  c.globalAlpha = 1;
}
