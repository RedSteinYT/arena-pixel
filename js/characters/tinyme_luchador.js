'use strict';
// ============================================================
//  TinyME · LUCHADOR — lucha libre (docs/TINYME.md §2-3)
//  Fanfarrón: saca pecho, saluda a un público imaginario y flexiona los bracitos.
//  Pesado y de golpes fuertes; agarre de comando, placaje con aguante y plancha.
//  La utilería (cinturón, máscara, cuerdas del ring) la saca de la nada:
//  nunca depende de la ropa del TinyME.
// ============================================================
(() => {
  const GOLD = { l: '#fff08c', m: '#ffd34a', d: '#c8901e' };
  const STRAP = { l: '#e8443f', m: '#b8243a', d: '#7a1428' };
  const MASK = { r: '#e8343c', R: '#9c1a30', y: '#ffd34a', Y: '#c8901e', w: '#ffffff', k: '#1a1030' };

  // ---------- utilería ----------
  // cinturón de campeón (centro en x, y) · el emblema y lo que levanta al ganar
  const BELT = [
    '..kkk.......kkk..',
    'kkSSSkkkkkkkSSSkk',
    'kSSSSkYYYYYkSSSSk',
    'kSsSkYGGGGGYkSsSk',
    'kSSSkYGwwwGYkSSSk',
    'kSsSkYGGGGGYkSsSk',
    'kSSSSkYYYYYkSSSSk',
    'kkSSSkkkkkkkSSSkk',
    '..kkk.......kkk..',
  ];
  const BELT_COL = { k: OUTLINE, S: STRAP.m, s: STRAP.l, Y: GOLD.d, G: GOLD.m, w: '#ffffff' };
  function drawBelt(c, x, y) { tinyMatrix(c, BELT, Math.round(x) - 8, Math.round(y) - 4, BELT_COL); px(c, Math.round(x) - 2, Math.round(y) - 2, GOLD.l); }

  // máscara de lucha libre (encima de la cabeza 11×10; mira a la derecha: los ojos van delante)
  const MASK_M = [
    '...rrrrr...',
    '..rryyyrR..',
    '.rrrrrrrRR.',
    'rrrryyyyyRR',
    'krrywwywwyR',
    'rkrryyyyyRR',
    'krrrrrrrRRR',
    '.RrrrrrrRR.',
    '..yyyyyyY..',
    '...RRRRR...',
  ];
  function drawMask(c, hx, hy, dir) {
    hx = Math.round(hx); hy = Math.round(hy);
    if (dir > 0) { tinyMatrix(c, MASK_M, hx - 5, hy - 5, MASK); return; }
    c.save(); c.translate(hx, 0); c.scale(-1, 1); tinyMatrix(c, MASK_M, -5, hy - 5, MASK); c.restore();
  }

  // cuerdas del ring: tres cuerdas entre dos postes (bend: cuánto se estira una cuerda en (bx))
  function drawRing(c, x1, x2, gy, alpha, bend = 0, bx = 0) {
    withAlpha(c, alpha, () => {
      const cols = ['#e8443f', '#ffffff', '#3d7ef2'];
      for (let i = 0; i < 3; i++) {
        const y = gy - 11 - i * 9;
        if (!bend) { rect(c, x1, y - 1, x2 - x1, 3, OUTLINE); rect(c, x1, y, x2 - x1, 1, cols[i]); continue; }
        // la cuerda se hunde hacia afuera donde la empujan
        const mid = Math.round(bx), out = Math.round(bend);
        pline(c, x1, y, mid + out, y + (i - 1), 3, OUTLINE); pline(c, mid + out, y + (i - 1), x2, y, 3, OUTLINE);
        pline(c, x1, y, mid + out, y + (i - 1), 1, cols[i]); pline(c, mid + out, y + (i - 1), x2, y, 1, cols[i]);
      }
      for (const [x, pad] of [[x1, '#e8443f'], [x2, '#3d7ef2']]) {           // postes con esquineros
        rect(c, x - 3, gy - 38, 6, 38, OUTLINE); rect(c, x - 2, gy - 37, 4, 37, '#9296b8'); rect(c, x - 2, gy - 37, 1, 37, '#d8e0ff');
        for (let i = 0; i < 3; i++) { const y = gy - 13 - i * 9; rect(c, x - 4, y - 2, 8, 6, OUTLINE); rect(c, x - 3, y - 1, 6, 4, pad); rect(c, x - 3, y - 1, 6, 1, '#ffffff'); }
      }
    });
  }

  const emblem = (c, x, y) => {                                     // cinturón de campeón (objeto, nunca prenda)
    tinyMatrix(c, BELT, x - 4, y + 1, BELT_COL);
  };

  // ¡bum! onda de polvo a los dos lados (plancha, suplex)
  const quake = (f, g, n, spread = 22) => {
    g.shake = Math.max(g.shake, n);
    g.burst(f.x + spread, f.y, 6, 'dust'); g.burst(f.x - spread, f.y, 6, 'dust');
    Sfx.slam();
  };
  const lift = (p, j) => { for (const k of ['hip', 'neck', 'head', 'fh', 'bh', 'ff', 'bf']) p[k][1] -= j; };

  defineTinyStyle('luchador', {
    role: 'Luchador · Fanfarrón',
    desc: 'TinyME de lucha libre: pesado y de golpes fuertes. Agarre de comando, placaje que aguanta golpes, plancha y suplex.',
    stats: { weight: 112, hw: 6, hh: 24, walk: 2.15, airSpd: 1.9, aAcc: 0.19, jumpV: 6.2, djumpV: 5.8, fastFall: 7.2, grav: 0.32 },
    runRate: 0.36,
    bust: { k: 2, y: -28, h: 18, dx: 1 },
    selectH: 40,
    tagGap: 12,
    emblem,
    rest: { hip: [0, -8], neck: [0, -15], head: [0, -21], fh: [6, -11], bh: [-5, -11], ff: [4, 0], bf: [-4, 0] },
    poses: {
      // Reposo: saca pecho, flexiona los bracitos y saluda a un público imaginario
      idle(p, f, T) {
        const t = T % 300, b = Math.sin(T * 0.08) > 0.4 ? 1 : 0;
        p.neck[0] -= 1; p.head[0] -= 1;                                              // pecho fuera
        if (t >= 90 && t < 140) {                                                   // ¡míralos, mis bíceps!
          const sq = (t >> 3) % 2;
          p.fh = [9, -18 - sq]; p.bh = [-9, -18 - sq]; crouchPose(p, 1);
        } else if (t >= 200 && t < 250) {                                           // saluda al público
          const w = (t >> 2) % 2;
          p.fh = [5 + w * 2, -27]; p.bh = [-4, -11];
        } else { p.fh = [6, -10 + b]; p.bh = [-5, -10 + b]; }
        p.head[1] += b; p.neck[1] += b;
      },
      // Correr: pesado y decidido, brazos que bombean
      run(p, f, ph) {
        const s = Math.sin(ph), c = Math.cos(ph);
        crouchPose(p, 1);
        p.ff = [Math.round(6 * s), -Math.max(0, Math.round(3 * c))];
        p.bf = [Math.round(-6 * s), -Math.max(0, Math.round(-3 * c))];
        p.neck[0] += 2; p.head[0] += 3;
        p.fh = [4 + Math.round(-4 * s), -12 + Math.round(2 * c)]; p.bh = [-2 + Math.round(4 * s), -12 - Math.round(2 * c)];
        if (Math.abs(c) > 0.85) { p.hip[1] += 1; p.neck[1] += 1; p.head[1] += 1; }   // pisa fuerte
        return true;
      },
      air(p, f, vy) {
        if (vy < -1) { p.ff = [3, -5]; p.bf = [-3, -3]; p.fh = [8, -24]; p.bh = [-7, -23]; }    // salto: brazos en alto
        else if (vy < 1.5) { p.ff = [4, -4]; p.bf = [-4, -4]; p.fh = [9, -16]; p.bh = [-8, -16]; }
        else { p.ff = [4, -1]; p.bf = [-4, -2]; p.fh = [8, -19]; p.bh = [-7, -19]; }            // cayendo: listo para aplastar
        return true;
      },
      crouch(p) { p.fh = [7, p.neck[1] + 4]; p.bh = [4, p.neck[1] + 5]; p.neck[0] += 1; p.head[0] += 2; },   // en guardia de lucha
      shield(p) { p.fh = [p.head[0] + 5, p.head[1] + 3]; p.bh = [p.head[0] + 5, p.head[1] + 6]; },          // brazos cruzados delante
      hurt(p, f, w) { p.head[0] -= 1; p.ff = [6, -4]; },
      hold(p) { p.fh = [11, -16]; p.bh = [9, -13]; p.neck[0] += 1; },
      // Selección: bíceps, saludo al público… y levanta el cinturón de campeón
      select(p, f, T) {
        const t = T % 240;
        p.neck[0] -= 1; p.head[0] -= 1;
        if (t < 60) { const sq = (t >> 3) % 2; crouchPose(p, 1); p.fh = [9, -18 - sq]; p.bh = [-9, -18 - sq]; }
        else if (t < 110) { const w = (t >> 2) % 2; p.fh = [5 + w * 2, -27]; p.bh = [-5, -11]; }
        else if (t < 200) {
          const j = t < 126 ? Math.round(Math.sin((t - 110) / 16 * Math.PI) * 4) : 0;
          lift(p, j); p.fh = [4, -32 - j]; p.bh = [-4, -32 - j]; p.head[1] -= 1;
        } else { p.fh = [6, -10]; p.bh = [-5, -10]; }
        return true;
      },
      // VS: se golpea el pecho y llama al rival con la mano
      taunt(p, f, T) {
        const t = T % 80;
        p.neck[0] -= 1; p.head[0] -= 1;
        if (t < 40) { const k = (T >> 3) % 2; p.fh = [2 + k, -14]; p.bh = [1 - k, -13]; }
        else { const k = (T >> 2) % 2; p.fh = [12, -15 - k * 2]; p.bh = [-5, -11]; }
        return true;
      },
      // Victoria: salta con el cinturón en alto
      win(p, f, T) {
        const t = T % 100, j = t < 24 ? Math.round(Math.sin(t / 24 * Math.PI) * 6) : 0;
        lift(p, j); p.fh = [4, -32 - j]; p.bh = [-4, -32 - j]; p.head[1] -= 1;
        return true;
      },
      // Derrota: de rodillas, golpea el suelo
      lose(p, f, T) {
        crouchPose(p, 5); p.ff = [5, -2]; p.bf = [-3, -1];
        const k = (T >> 3) % 3 === 0 ? 3 : 0;
        p.fh = [8, -5 + k]; p.bh = [5, -4]; p.head[0] += 2; p.head[1] += 2;
        return true;
      },
    },

    moves: {
      // golpes normales: pesados, de lucha libre
      jab:    { s: 3, a: 2, e: 8,  hit: [{ box: [4, -18, 12, 8], d: 3, b: 2.0, g: 0.8, ang: 40 }], pose: { fh: [11, -15], wind: [4, -20] } },            // chop
      ftilt:  { s: 6, a: 3, e: 14, hit: [{ box: [4, -18, 15, 10], d: 8, b: 2.8, g: 4.4, ang: 36 }], pose: { fh: [13, -14], bh: [-4, -12], lean: 3 } },   // antebrazo
      utilt:  { s: 5, a: 4, e: 12, hit: [{ box: [-6, -38, 16, 20], d: 7, b: 3.0, g: 3.8, ang: 86 }], pose: { fh: [6, -32], upper: true } },              // gancho hacia arriba
      dtilt:  { s: 4, a: 3, e: 11, hit: [{ box: [4, -6, 17, 6], d: 6, b: 2.2, g: 3.0, ang: 22 }], pose: { ff: [15, -1], crouch: true } },               // barrida
      // carrera: patada voladora con los dos pies (dropkick)
      dash:   { s: 5, a: 8, e: 16, hit: [{ box: [3, -18, 18, 14], d: 10, b: 3.2, g: 4.6, ang: 42 }],
                pose(p, f, k, t) { if (t < 5) { crouchPose(p, 3); return; } p.hip[1] -= 6; p.neck = [-4, -17]; p.head = [-8, -21]; p.ff = [13, -14]; p.bf = [12, -11]; p.fh = [-9, -12]; p.bh = [-6, -9]; },
                onFrame(f, t, g) { if (t < 13) f.vx = f.dir * (t < 5 ? 2.2 : 3.8); else f.vx *= 0.8; if (t === 13 && f.grounded) g.burst(f.x, f.y, 3, 'dust'); } },
      // lazo con todo el brazo
      fsmash: { s: 13, a: 3, e: 22, smash: true, hit: [{ box: [5, -21, 20, 12], d: 16, b: 3.6, g: 9.8, ang: 37 }],
                pose: { fh: [17, -17], bh: [-6, -13], wind: [-9, -18], bwind: [-7, -12], lean: 4 } },
      // martillo de dos manos hacia arriba
      usmash: { s: 10, a: 5, e: 22, smash: true, hit: [{ box: [-10, -46, 22, 24], d: 15, b: 3.6, g: 9.0, ang: 88 }], pose: { fh: [4, -36], both: true, upper: true, wind: [6, -8] } },
      // pisotón con los dos pies: retumba a los lados
      dsmash: { s: 9, a: 4, e: 22, smash: true, hit: [{ box: [-28, -8, 56, 9], d: 13, b: 3.2, g: 8.4, ang: 30, away: true }],
                pose(p, f, k) { if (k < 0) { lift(p, Math.round(-k * 5)); p.fh = [8, -24]; p.bh = [-7, -24]; } else { crouchPose(p, 4); p.fh = [10, -8]; p.bh = [-9, -8]; p.ff = [8, 0]; p.bf = [-8, 0]; } },
                onFrame(f, t, g) { if (t === 9) quake(f, g, 4, 18); } },
      nair:   { s: 4, a: 10, e: 10, air: true, land: 6, hit: [{ box: [-13, -25, 26, 25], d: 7, b: 2.6, g: 3.4, ang: 45, away: true }], pose: { spin: true, spinR: 10 } },
      // codazo volador
      fair:   { s: 6, a: 4, e: 13, air: true, land: 9, hit: [{ box: [4, -20, 16, 12], d: 10, b: 2.9, g: 5.4, ang: 40 }], pose: { fh: [9, -18], bh: [4, -20], lean: 3 } },
      // patada hacia atrás con los dos pies
      bair:   { s: 6, a: 4, e: 14, air: true, land: 9, hit: [{ box: [-23, -16, 17, 12], d: 11, b: 3.1, g: 6.2, ang: 140 }], pose: { bf: [-14, -10], ff: [-12, -8], fh: [6, -18] } },
      uair:   { s: 5, a: 5, e: 12, air: true, land: 7, hit: [{ box: [-9, -42, 18, 18], d: 8, b: 2.9, g: 4.6, ang: 85 }], pose: { fh: [3, -33], both: true } },
      // rodillazo hacia abajo (aplasta)
      dair:   { s: 9, a: 5, e: 17, air: true, land: 12, hit: [{ box: [-7, -6, 14, 13], d: 11, b: 2.4, g: 4.8, ang: -82 }], pose: { ff: [2, 4], bf: [-3, -2], fh: [8, -20], bh: [-7, -20] } },
      // agarre normal: con las dos manos, firme
      grab:   { s: 7, a: 3, e: 24, hit: [{ box: [3, -20, 15, 15], grab: true }], hold: [12, -12], pose: { fh: [12, -14], bh: [10, -12], lean: 2 } },
      // lanzamiento abajo: lo azota contra la lona
      dthrow: { s: 11, a: 1, e: 18, hit: [], throw: { d: 8, b: 2.6, g: 3.4, ang: 76 },
                path: t => { const k = Math.min(t / 11, 1); return k < 0.5 ? [12 - k * 16, -12 - k * 40] : [4 + (k - 0.5) * 20, -32 + (k - 0.5) * 60]; },
                pose(p, f, k, t) { if (t < 6) { p.fh = [3, -30]; p.bh = [-3, -29]; } else { crouchPose(p, 3); p.fh = [12, -6]; p.bh = [9, -6]; } },
                onFrame(f, t, g) { if (t === 11) quake(f, g, 5, 14); } },

      // ===== ESPECIALES (rápidos y sencillos) =====
      // AGARRE DE COMANDO: corto y no se escuda; quebradora y lo lanza hacia adelante
      nspc:   { s: 6, a: 3, e: 24, special: true, cmdGrab: 'nspcThrow', hit: [{ box: [3, -21, 13, 18], grab: true }],
                pose: { fh: [12, -14], bh: [10, -12], wind: [-2, -18], lean: 2 } },
      nspcThrow: { s: 22, a: 1, e: 16, special: true, hit: [], throw: { d: 12, b: 3.4, g: 5.6, ang: 34 },
                path: t => {
                  if (t < 10) { const k = t / 10; return [12 - k * 10, -12 - k * 24]; }      // arriba, sobre la cabeza
                  if (t < 15) { const k = (t - 10) / 5; return [2 + k * 6, -36 + k * 26]; }   // ¡contra la rodilla!
                  return [8 + (t - 15) * 1.6, -10 - (t - 15)];                                  // y afuera
                },
                pose(p, f, k, t) {
                  if (t < 10) { p.fh = [3, -26]; p.bh = [-2, -25]; p.neck[0] -= 1; }
                  else if (t < 16) { crouchPose(p, 3); p.ff = [5, -6]; p.fh = [9, -14]; p.bh = [6, -16]; }
                  else { p.fh = [13, -14]; p.bh = [-5, -12]; p.neck[0] += 2; p.head[0] += 3; }
                },
                onFrame(f, t, g) { f.vx *= 0.6; if (t === 15) { g.shake = Math.max(g.shake, 5); Sfx.hit(10); if (f.holding) g.spark(f.holding.x, f.holding.y - 6, 9, '#ffffff'); } } },
      // PLACAJE: embiste aguantando golpes débiles; si toca, lo derriba y lo estrella
      sspc:   { s: 8, a: 16, e: 16, air: true, land: 10, special: true, keepVel: true,
                hit: [{ box: [2, -21, 14, 21], d: 10, b: 3.2, g: 5.4, ang: 24 }],
                pose(p, f, k, t) {
                  if (t < 8) { crouchPose(p, 3); p.fh = [3, -10]; p.bh = [-6, -12]; return; }
                  crouchPose(p, 2); p.neck[0] += 4; p.head[0] += 6; p.head[1] += 2;
                  p.fh = [11, -13]; p.bh = [9, -10];
                  const s = Math.sin(t * 0.9); p.ff = [Math.round(5 * s), -Math.max(0, Math.round(3 * Math.cos(t * 0.9)))]; p.bf = [Math.round(-5 * s), 0];
                },
                onStart(f) { f.sideUsed = true; },
                onFrame(f, t, g) {
                  if (t < 8) { f.vx *= 0.7; if (!f.grounded) f.vy = Math.min(f.vy, 0.6); }
                  else if (t < 24 && !f.landedHit) { f.vx = f.dir * 4.4; if (!f.grounded) f.vy = Math.min(f.vy, 1); if (t % 3 === 0 && f.grounded) g.burst(f.x - f.dir * 4, f.y, 1, 'dust'); }
                  else f.vx *= 0.75;
                  if (t === 8) Sfx.whoosh();
                },
                // aguanta golpes débiles: recibe el daño pero no se detiene
                counter(f, a, g, h) {
                  if (!h || f.t < 6 || f.t >= 24 || a === f || (h.d || 0) > 7) return false;
                  f.dmg = Math.min(999, f.dmg + (h.d || 0)); f.flash = 2; a.landedHit = true; a.hitlag = 4; f.hitlag = 3;
                  g.spark(f.x + f.dir * 4, f.y - 14, 8, '#ffd34a'); Sfx.shield();
                  return true;
                } },
      // DESDE LA TERCERA CUERDA: sube en espiral con los brazos abiertos, varios golpes
      uspc:   { s: 5, a: 22, e: 14, air: true, land: 14, special: true, keepVel: true, after: 'helpless', recovery: true,
                hit: [{ box: [-13, -30, 26, 30], d: 2, b: 1.4, g: 0.2, ang: 84, on: [5, 22], rehit: 4 },
                      { box: [-15, -34, 30, 30], d: 5, b: 3.4, g: 4.6, ang: 72, on: [23, 26] }],
                pose(p, f, k, t) {
                  if (t < 5) { crouchPose(p, 3); p.fh = [8, -10]; p.bh = [-7, -10]; return; }
                  const a = t * 0.8, c = Math.cos(a);
                  p.fh = [Math.round(c * 12), -16]; p.bh = [Math.round(-c * 12), -15];      // brazos abiertos que giran
                  p.ff = [2, -3]; p.bf = [-2, -1];
                },
                onStart(f) { f.upUsed = true; },
                onFrame(f, t, g) {
                  if (t < 5) { f.vx *= 0.6; f.vy = Math.min(f.vy, 0.5); }
                  if (t === 5) { f.grounded = false; f.plat = null; f.vy = -8.6; f.vx = f.inp.mx * 1.2; Sfx.whoosh(); g.burst(f.x, f.y, 4, 'dust'); }
                  if (t > 5 && t < 27) { f.vx = clamp(f.vx + f.inp.mx * 0.12, -2.0, 2.0); if (t % 2) f.trail = 1; if ((t - 5) % 8 === 0) Sfx.whoosh(); }
                } },
      // PLANCHA: en el suelo cae de panza con una onda a los lados; en el aire cae en picada
      dspc:   { s: 6, a: 70, e: 6, air: true, land: 0, special: true, keepVel: true, landTo: 'dspcLand',
                hit: [{ box: [-9, -14, 18, 16], d: 9, b: 2.2, g: 3.6, ang: -78, on: [8, 76] }],
                pose(p, f, k, t) {
                  if (t < 6) { crouchPose(p, 3); p.fh = [6, -24]; p.bh = [-6, -24]; return; }
                  crouchPose(p, 3); p.neck[0] += 3; p.head[0] += 5;
                  p.fh = [13, -10]; p.bh = [-11, -10]; p.ff = [7, -3]; p.bf = [-8, -3];         // en cruz, de panza
                },
                onStart(f) { f.wasGrounded = f.grounded; },
                onFrame(f, t, g) {
                  if (t < 6) { f.vx *= 0.7; if (!f.grounded) f.vy = Math.min(f.vy, 0.4); }
                  if (t === 6) { f.grounded = false; f.plat = null; f.vy = f.wasGrounded ? -4.2 : 2; f.vx = f.dir * (f.wasGrounded ? 1.4 : 0.8); }
                  if (t > 6) { f.vy = Math.min(f.vy + (f.wasGrounded ? 0 : 0.5), f.wasGrounded ? 7 : 8.5); f.vx *= 0.97; }
                } },
      dspcLand: { s: 1, a: 4, e: 20, special: true, hit: [{ box: [-34, -9, 68, 10], d: 8, b: 3.0, g: 4.4, ang: 62, away: true }],
                  pose(p) { crouchPose(p, 7); p.neck[0] += 3; p.head[0] += 6; p.fh = [14, -3]; p.bh = [-12, -3]; p.ff = [8, -1]; p.bf = [-9, -1]; },
                  onStart(f, g) { quake(f, g, 7, 24); } },

      // ===== ATAQUES RUBÍ (ver ruby.js) =====
      // Comeback — ¡LAZO DE CAMPEÓN!: carrera corta y lazo. Si falla, se pasa de largo frenando.
      rubyCb: { s: 8, a: 9, e: 26, special: true, keepVel: true, rubyName: '¡LAZO DE CAMPEÓN!', aiRange: [0, 70],
                hit: [{ box: [3, -24, 20, 11], d: 24, b: 4.8, g: 9.3, ang: 36 }],
                pose(p, f, k, t) {
                  if (t < 8) { crouchPose(p, 2); p.neck[0] += 3; p.head[0] += 4; p.fh = [-6, -20]; p.bh = [-4, -12]; const s = Math.sin(t * 1.1); p.ff = [Math.round(5 * s), 0]; p.bf = [Math.round(-5 * s), 0]; return; }
                  if (t < 17) { p.neck[0] += 2; p.head[0] += 3; p.fh = [17, -18]; p.bh = [-6, -13]; p.ff = [6, 0]; p.bf = [-6, 0]; return; }
                  if (f.landedHit) { p.fh = [6, -27]; p.bh = [-5, -11]; return; }           // ¡campeón!
                  p.neck[0] -= 3; p.head[0] -= 4; p.ff = [9, 0]; p.bf = [-2, 0]; p.fh = [3, -15]; p.bh = [-9, -17];   // frena de talones
                },
                onFrame(f, t, g) {
                  if (t < 17) { f.vx = f.dir * (t < 8 ? 3.2 : 4.6); if (t % 2 && f.grounded) g.burst(f.x - f.dir * 4, f.y, 1, 'dust'); }
                  else if (!f.landedHit) { f.vx = f.dir * Math.max(0, 4.2 - (t - 17) * 0.22); if (t % 3 === 0 && f.grounded && Math.abs(f.vx) > 0.5) g.burst(f.x + f.dir * 3, f.y, 2, 'dust'); }
                  else f.vx *= 0.7;
                  if (t === 8) Sfx.swing();
                } },
      // Ultimate — SÚPER SUPLEX ESTELAR: agarre en carrera; si conecta, empieza la técnica (ultimates.js)
      rubyUlt: { s: 6, a: 10, e: 22, special: true, keepVel: true, rubyName: 'SÚPER SUPLEX ESTELAR', aiRange: [0, 50],
                 hit: [{ box: [3, -22, 16, 20], ult: true, d: 0, b: 0, g: 0, ang: 40 }],
                 pose(p, f, k, t) {
                   crouchPose(p, 2); p.neck[0] += 3; p.head[0] += 4;
                   p.fh = t < 6 ? [-2, -14] : [13, -15]; p.bh = t < 6 ? [-5, -13] : [11, -12];
                   const s = Math.sin(t * 1.1); p.ff = [Math.round(5 * s), 0]; p.bf = [Math.round(-5 * s), 0];
                 },
                 onFrame(f, t, g) { if (t < 16) { f.vx = f.dir * 4; if (t % 2 && f.grounded) g.burst(f.x - f.dir * 4, f.y, 1, 'dust'); } else f.vx *= 0.7; if (t === 6) Sfx.whoosh(); } },
      // posturas de la cinemática del Ultimate (no se usan en la pelea)
      ultLift:   { s: 1, a: 1, e: 1, hit: [],
                   pose(p, f) {
                     p.fh = [3, -27]; p.bh = [-3, -26]; p.head[1] += 1;
                     if (f._ultRun) { const s = Math.sin(f.animT * 0.6); p.ff = [Math.round(6 * s), -Math.max(0, Math.round(3 * Math.cos(f.animT * 0.6)))]; p.bf = [Math.round(-6 * s), 0]; p.neck[0] += 1; }
                     if (f._ultCrouch) crouchPose(p, 4);
                   } },
      ultBridge: { s: 1, a: 1, e: 1, hit: [],
                   pose(p) { crouchPose(p, 6); p.neck[0] -= 5; p.head = [-11, -8]; p.fh = [-14, -2]; p.bh = [-12, -1]; p.ff = [6, 0]; p.bf = [3, 0]; } },
    },
  });

  // ------------------------------------------------------------
  //  Dibujo: el TinyME de siempre + la utilería (el cinturón al presumir)
  // ------------------------------------------------------------
  const ch = CHARACTERS.tinyme_luchador;
  ch.art = { drawBelt, drawMask, drawRing };
  ch.draw = (s, f, p, A, frame) => {
    tinyDraw(s, f, p, A);
    // el cinturón: en alto en la selección (su momento de gloria) y al ganar
    const T = f.animT % 240;
    if ((f.st === 'select' && T >= 110 && T < 200) || f.st === 'win') {
      const h1 = A(p.fh), h2 = A(p.bh);
      drawBelt(s, (h1[0] + h2[0]) / 2, Math.min(h1[1], h2[1]) - 3);
    }
  };

  // ------------------------------------------------------------
  //  Escena de selección: ARENA DE LUCHA LIBRE (público en la sombra, reflectores, flashes)
  // ------------------------------------------------------------
  ch.scene = {
    base(c, W, H, gy) {
      const fy = gy - 4;
      sceneGrad(c, 0, 0, W, fy, ['#07040f', '#0e0820', '#170c30', '#221242', '#2c1852']);
      // pantalla gigante en el centro, con el cinturón
      const sw = Math.min(46, Math.round(W * 0.3)), sx = Math.round(W / 2 - sw / 2), sy = 3, sh = Math.round(sw * 0.45);
      rect(c, sx - 2, sy - 1, sw + 4, sh + 3, OUTLINE); rect(c, sx - 1, sy, sw + 2, sh + 1, '#3a3450');
      sceneGrad(c, sx, sy + 1, sw, sh - 1, ['#2a1a6e', '#3a238f', '#4a2aa8', '#2a1a6e']);
      for (let y = sy + 2; y < sy + sh; y += 2) rect(c, sx, y, sw, 1, '#1d1150');
      tinyMatrix(c, BELT, Math.round(W / 2) - 8, sy + Math.round(sh / 2) - 4, BELT_COL);
      rect(c, Math.round(W / 2) - 1, sy + sh + 2, 2, 4, '#3a3450');
      // armazón de luces colgante
      rect(c, 0, sy + 2, sx - 4, 2, '#3a3450'); rect(c, sx + sw + 4, sy + 2, W - sx - sw - 4, 2, '#3a3450');
      for (let x = 3; x < W; x += 9) if (x < sx - 6 || x > sx + sw + 6) { rect(c, x - 1, sy + 4, 4, 3, OUTLINE); rect(c, x, sy + 5, 2, 1, ['#ff5f5f', '#ffd34a', '#3d7ef2', '#3ec96b'][(x / 9 | 0) % 4]); }
      // gradas: tres filas de público, cada vez más claras (más cerca), con camisetas de colores
      const shirts = ['#b8243a', '#263f9c', '#c8901e', '#1d7448', '#5a2a9c', '#5d6080'];
      for (let row = 0; row < 3; row++) {
        const y0 = Math.round(fy * 0.42) + row * 9, body = ['#2a1d4a', '#36265c', '#45306e'][row], head = ['#3c2c62', '#4a3878', '#5c4790'][row];
        rect(c, 0, y0 + 4, W, 12, ['#160d2a', '#1c1236', '#241744'][row]);
        for (let x = (row * 3) % 6 - 2, i = 0; x < W; x += 6, i++) {
          const k = (i * 7 + row * 5) % 11, up = k % 4 === 0 ? 1 : 0;
          rect(c, x, y0 + 3 - up, 5, 5, k % 3 === 0 ? shirts[(i + row) % shirts.length] : body);   // cuerpo
          rect(c, x + 1, y0 - 1 - up, 3, 3, head);                                                  // cabeza
          px(c, x + 1, y0 - 1 - up, ['#6c5aa0', '#7a68b0', '#8a78c0'][row]);
        }
      }
      // pancartas del público
      const ban = [['#e8443f', '#ffffff'], ['#3d7ef2', '#ffd34a'], ['#ffd34a', '#b8243a']];
      for (let i = 0; i < 3; i++) {
        const x = Math.round(W * (0.08 + i * 0.36)), y = Math.round(fy * 0.42) + 4 + (i % 2) * 9, [b, t] = ban[i];
        rect(c, x - 1, y - 1, 14, 7, OUTLINE); rect(c, x, y, 12, 5, b);
        for (let k = 0; k < 4; k++) rect(c, x + 2 + k * 2 + (k > 1 ? 1 : 0), y + 1, 1, 3, t);
        rect(c, x + 2, y + 6, 1, 3, '#8a5a32'); rect(c, x + 9, y + 6, 1, 3, '#8a5a32');
      }
      // valla del ring (lo que separa al público)
      const by = Math.round(fy * 0.42) + 27;
      rect(c, 0, by, W, fy - by, '#120b22'); rect(c, 0, by, W, 1, '#3a3450');
      // la lona: blanca, con sombra y el delantal azul con estrellas
      rect(c, 0, fy, W, 1, '#0b0610');
      sceneGrad(c, 0, fy + 1, W, 5, ['#eef0fa', '#d8dcef', '#b8bdda']);
      rect(c, 0, fy + 6, W, H - fy - 6, '#1e3c8c'); rect(c, 0, fy + 6, W, 1, '#3d7ef2'); rect(c, 0, H - 2, W, 2, '#142a66');
      for (let x = 5; x < W; x += 14) tinyMatrix(c, ['.y.', 'yyy', '.y.'], x, fy + 9, { y: '#ffd34a' });
    },
    anim(c, W, H, gy, T) {
      const fy = gy - 4;
      // dos reflectores que barren el ring
      for (const [x0, sp, ph] of [[Math.round(W * 0.12), 0.021, 0], [Math.round(W * 0.88), 0.017, 2]]) {
        const sw = Math.sin(T * sp + ph) * W * 0.16;
        withAlpha(c, 0.09, () => { for (let y = 8; y < fy; y++) { const k = y / fy, hw = Math.round(2 + k * 14), cx = Math.round(x0 + sw * k); rect(c, cx - hw, y, hw * 2, 1, '#fff3c8'); } });
      }
      // flashes de cámara y brazos que se agitan en las gradas
      for (let i = 0; i < 7; i++) {
        const k = (T + i * 29) % 70; if (k > 3) continue;
        const x = (i * 41 + (T / 70 | 0) * 23) % W, y = Math.round(fy * 0.42) + (i % 3) * 9;
        rect(c, x - 1, y, 3, 1, '#ffffff'); rect(c, x, y - 1, 1, 3, '#ffffff');
      }
      for (let i = 0; i < 5; i++) {
        const x = (i * 37 + 11) % W, y = Math.round(fy * 0.42) - 3 + (i % 2) * 9, up = ((T >> 3) + i) % 2;
        rect(c, x, y - up * 2, 1, 3, '#5c4790'); rect(c, x + 4, y - (1 - up) * 2, 1, 3, '#5c4790');
      }
      // postes y cuerdas del ring, detrás del luchador
      const cols = ['#e8443f', '#e6e8f3', '#3d7ef2'], px0 = 3, px1 = W - 4;
      for (let i = 0; i < 3; i++) { const y = fy - 9 - i * 7; rect(c, px0, y, px1 - px0, 1, cols[i]); rect(c, px0, y + 1, px1 - px0, 1, '#0b0610'); }
      for (const [x, pad] of [[px0, '#e8443f'], [px1, '#3d7ef2']]) {
        rect(c, x - 2, fy - 28, 5, 28, OUTLINE); rect(c, x - 1, fy - 27, 3, 27, '#9296b8'); px(c, x - 1, fy - 27, '#d8e0ff');
        for (let i = 0; i < 3; i++) { const y = fy - 10 - i * 7; rect(c, x - 3, y - 1, 7, 4, OUTLINE); rect(c, x - 2, y, 5, 2, pad); }
      }
    },
    platform(c, cx, gy, T, W) {
      // el centro del ring: un círculo dorado pintado en la lona
      const w = Math.min(48, W - 8), x0 = Math.round(cx - w / 2);
      rect(c, x0 + 4, gy, w - 8, 1, '#c8901e'); rect(c, x0, gy + 1, w, 1, '#ffd34a'); rect(c, x0 + 4, gy + 2, w - 8, 1, '#c8901e');
    },
  };
})();
