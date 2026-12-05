'use strict';
// ============================================================
//  TinyME · PINTOR — artista soñador y dramático (docs/TINYME.md §2-3)
//  Enmarca a los rivales con los dedos y da pinceladas al aire. Distancia media:
//  gota de pintura cargable, rodillo que deja el suelo resbaloso, trazo veloz hacia arriba
//  y charco pegajoso. Cada brochazo toma un color del arcoíris con una semilla del frame
//  de la partida (nunca Math.random), para que en línea todos vean los mismos colores.
//  La utilería (pincel, paleta, rodillo, tarro, brocha gigante) sale de la nada:
//  nunca depende de la ropa del TinyME.
// ============================================================
(() => {
  // los 7 colores del arcoíris (claro, medio, oscuro)
  const RAIN = [
    { l: '#ff9a9a', m: '#e8343c', d: '#9c1a30' },
    { l: '#ffc88a', m: '#ff8a2a', d: '#b8561a' },
    { l: '#fff3a0', m: '#ffd34a', d: '#c8901e' },
    { l: '#a8f0b0', m: '#3ec96b', d: '#1d7448' },
    { l: '#a8d0ff', m: '#3d7ef2', d: '#263f9c' },
    { l: '#b8b0ff', m: '#5a4ad8', d: '#2e2480' },
    { l: '#eab8ff', m: '#a24ad8', d: '#5a2a9c' },
  ];
  const WOOD = { l: '#e8b878', m: '#c8904e', d: '#8a5a2e' };
  // color "al azar" pero igual en todas las pantallas: sale del frame de la partida
  const pick = (g, f, k = 0) => (Math.imul((g ? g.frame : 0) + k * 131 + (f.slot || 0) * 977 + 7, 2654435761) >>> 16) % 7;
  const colOf = f => RAIN[((f.paintC ?? 2) % 7 + 7) % 7];
  // cada golpe con el pincel moja el pincel en un color nuevo
  const paint = m => { const o = m.onStart; m.onStart = (f, g) => { f.paintC = pick(g, f); if (o) o(f, g); }; return m; };

  // ---------- utilería ----------
  // paleta de pintor con manchas (el emblema)
  const PAL_M = [
    '...kkkkkk...',
    '..kWWWWWWkk.',
    '.kWrrWWyyWWk',
    'kWWrrWWyyWWk',
    'kWWWWWkkWbbk',
    'kWggWk..kbbk',
    'kWggWWkkWWk.',
    '.kWWWWWWWk..',
    '..kkkkkkk...',
  ];
  const PAL_COL = { k: OUTLINE, W: WOOD.l, r: RAIN[0].m, y: RAIN[2].m, b: RAIN[4].m, g: RAIN[3].m };
  // paleta pequeña (en la mano de atrás)
  const PAL_S = [
    '.kkkkkk.',
    'kWrrWyyk',
    'kWWWWWbk',
    'kggWk.kk',
    '.kkk....',
  ];
  const emblem = (c, x, y) => tinyMatrix(c, PAL_M, x - 4, y, PAL_COL);

  // pincel (o brocha gigante con big): sale de la mano (x, y) en la dirección (dx, dy)
  function drawBrush(c, x, y, dx, dy, col, big = 0) {
    const L = Math.hypot(dx, dy) || 1; dx /= L; dy /= L;
    const P = k => [Math.round(x + dx * k), Math.round(y + dy * k)];
    const hb = big ? -5 : -2, h1 = big ? 12 : 5, f1 = big ? 14 : 6, b1 = big ? 22 : 9;
    let a = P(hb), b = P(h1);
    pline(c, a[0], a[1], b[0], b[1], big ? 3 : 1, WOOD.m);                        // mango
    if (big) { const m = P(hb + 1), n = P(h1 - 1); pline(c, m[0], m[1] - 1, n[0], n[1] - 1, 1, WOOD.l); }
    a = P(h1); b = P(f1); pline(c, a[0], a[1], b[0], b[1], big ? 5 : 2, '#c8ccd8');   // virola de metal
    if (big) { const m = P(h1 + 1); px(c, m[0], m[1] - 2, '#ffffff'); }
    a = P(f1); b = P(b1 - 1); pline(c, a[0], a[1], b[0], b[1], big ? 6 : 2, col.d);   // cerdas mojadas
    a = P(f1); b = P(b1); pline(c, a[0], a[1], b[0], b[1], big ? 4 : 1, col.m);
    if (big) { a = P(f1 + 1); b = P(b1 - 2); pline(c, a[0], a[1] - 1, b[0], b[1] - 1, 1, col.l); }
    else { const t = P(b1); px(c, t[0], t[1], col.l); }
  }
  // tarro de pintura (x, y = base)
  function drawCan(c, x, y, col, tilt = 0) {
    x = Math.round(x); y = Math.round(y);
    if (tilt) { c.save(); c.translate(x, y - 3); c.rotate(tilt); c.translate(-x, -(y - 3)); }
    rect(c, x - 3, y - 7, 7, 8, OUTLINE); rect(c, x - 2, y - 6, 5, 6, '#c8ccd8'); rect(c, x - 2, y - 6, 1, 6, '#ffffff');
    rect(c, x - 2, y - 4, 5, 2, col.m); px(c, x - 2, y - 4, col.l);                    // etiqueta
    rect(c, x - 2, y - 7, 5, 1, col.m); px(c, x + 2, y - 6, col.d);                    // pintura asomando
    rect(c, x - 3, y - 9, 1, 2, OUTLINE); rect(c, x + 3, y - 9, 1, 2, OUTLINE); rect(c, x - 2, y - 10, 5, 1, OUTLINE);   // asa
    if (tilt) c.restore();
  }
  // rodillo: rodillo en (x, y) con el mango hasta la mano (hx, hy)
  function drawRoller(c, x, y, hx, hy, col, T) {
    x = Math.round(x); y = Math.round(y);
    pline(c, Math.round(hx), Math.round(hy), x - 1, y - 9, 1, '#5d6080'); pline(c, x - 1, y - 9, x, y - 5, 1, '#5d6080');   // mango de metal
    rect(c, x - 6, y - 8, 13, 8, OUTLINE); rect(c, x - 5, y - 9, 11, 10, OUTLINE);
    rect(c, x - 5, y - 7, 11, 6, col.m); rect(c, x - 4, y - 8, 9, 8, col.m);
    rect(c, x - 4, y - 7, 9, 1, col.l); rect(c, x - 4, y - 1, 9, 1, col.d);
    const k = (T >> 1) % 3; for (let i = 0; i < 3; i++) px(c, x - 4 + ((i * 3 + k) % 9), y - 5 + (i % 2) * 2, i % 2 ? col.d : col.l);   // la felpa gira
    rect(c, x - 1, y - 5, 2, 2, '#e6e8f3');
  }

  // ---------- zonas en el suelo (game.stepZones) ----------
  const fadeOf = z => Math.min(1, z.life / 40, z.t / 4 + 0.2);
  // franja de pintura fresca del rodillo: brilla y resbala
  ZONE_DRAW.paintStrip = (c, z, frame) => {
    const col = RAIN[z.col % 7], x1 = Math.round(z.x1), x2 = Math.round(z.x2), y = Math.round(z.y);
    if (x2 - x1 < 2) return;
    withAlpha(c, fadeOf(z), () => {
      rect(c, x1 - 1, y - 3, x2 - x1 + 2, 4, OUTLINE); rect(c, x1, y - 2, x2 - x1, 3, col.m); rect(c, x1 + 1, y - 2, x2 - x1 - 2, 1, col.l);
      rect(c, x1, y + 1, x2 - x1, 1, col.d);
      for (let x = x1 + 3; x < x2 - 1; x += 7) { const h = ((x * 7) % 3) + 1; rect(c, x, y + 1, 1, h, col.d); px(c, x, y + h, col.m); }   // chorreones
      const g = x1 + ((frame >> 1) % Math.max(1, x2 - x1 + 12)) - 6;                    // brillo que corre
      if (g > x1 && g < x2 - 2) { rect(c, g, y - 1, 2, 1, '#ffffff'); }
    });
  };
  // charco pegajoso: espeso, con burbujas
  ZONE_DRAW.goo = (c, z, frame) => {
    const col = RAIN[z.col % 7], x1 = Math.round(z.x1), x2 = Math.round(z.x2), y = Math.round(z.y), cx = Math.round((x1 + x2) / 2);
    if (z.wait > 0) {                                                                // la gota todavía va cayendo
      const dy = Math.round(y - z.wait * 5); blob(c, cx, dy - 3, 2, col); px(c, cx, dy - 7, col.m); px(c, cx, dy - 9, col.l);
      return;
    }
    const grow = Math.min(1, z.t / 8), hw = Math.round((x2 - x1) / 2 * grow);
    withAlpha(c, fadeOf(z), () => {
      // alto de cada columna: más gordo en el centro, con bultos
      const H = i => { const e = Math.min(i, hw * 2 - i); return e < 1 ? 0 : e < 2 ? 1 : e < 5 ? 2 : 3 + (Math.sin(i * 0.45 + z.t * 0.04) > 0.75 ? 1 : 0); };
      for (let i = 0; i < hw * 2; i++) { const h = H(i); if (h) rect(c, cx - hw + i, y - h - 1, 1, h + 3, OUTLINE); }
      for (let i = 1; i < hw * 2 - 1; i++) {
        const h = H(i); if (!h) continue; const x = cx - hw + i;
        rect(c, x, y - h, 1, h + 1, col.m); px(c, x, y + 1, col.d);
        if (i % 4 === 1 && h > 1) px(c, x, y - h, col.l);
      }
      rect(c, cx - Math.round(hw * 0.5), y - 2, Math.max(1, Math.round(hw * 0.4)), 1, col.l);   // brillo
      for (let i = 0; i < 4; i++) {                                                  // burbujas que suben y revientan
        const k = (z.t + i * 23) % 46, bx = cx - hw + 4 + ((i * 11 + (z.t / 46 | 0) * 7) % Math.max(1, hw * 2 - 8));
        if (k < 12) { px(c, bx, y - 3 - (k >> 2), col.l); px(c, bx, y - 2 - (k >> 2), OUTLINE); }
        else if (k < 15) { px(c, bx - 1, y - 6, col.l); px(c, bx + 1, y - 6, col.l); }
      }
    });
  };

  // mancha (cuando la brocha gigante no encuentra a nadie): solo decora
  ZONE_DRAW.stain = (c, z) => {
    const col = RAIN[z.col % 7], cx = Math.round((z.x1 + z.x2) / 2), y = Math.round(z.y), hw = Math.round((z.x2 - z.x1) / 2);
    withAlpha(c, fadeOf(z), () => {
      rect(c, cx - hw, y - 1, hw * 2, 2, col.m); rect(c, cx - hw + 2, y - 2, hw * 2 - 4, 1, col.m); rect(c, cx - hw + 3, y - 2, hw - 2, 1, col.l);
      for (const [dx, h] of [[-hw + 3, 2], [-2, 3], [hw - 5, 2]]) { rect(c, cx + dx, y + 1, 1, h, col.d); }
      const P = z.plat, inP = x => !P || (x >= P.x1 && x < P.x2);                    // salpicones sueltos: solo sobre la plataforma
      if (inP(cx - hw - 3)) px(c, cx - hw - 3, y - 1, col.m); if (inP(cx + hw + 2)) px(c, cx + hw + 2, y - 2, col.m); if (inP(cx + hw + 4)) px(c, cx + hw + 4, y, col.d);
    });
  };
  // bola redonda por filas (con contorno): r = radio
  function blob(c, x, y, r, col) {
    for (let dy = -r - 1; dy <= r + 1; dy++) { const w = Math.round(Math.sqrt(Math.max(0, (r + 1) * (r + 1) - dy * dy) )); rect(c, x - w, y + dy, w * 2 + 1, 1, OUTLINE); }
    for (let dy = -r; dy <= r; dy++) { const w = Math.round(Math.sqrt(Math.max(0, r * r - dy * dy))); rect(c, x - w, y + dy, w * 2 + 1, 1, dy > r * 0.4 ? col.d : col.m); }
    rect(c, x - Math.max(1, r >> 1), y - r + 1, Math.max(1, r >> 1), 1, col.l); px(c, x - Math.max(1, r >> 1), y - r + 2, '#ffffff');
  }
  // gota de pintura (proyectil): crece con la carga, con una colita y gotitas detrás
  PROJ_DRAW.paintDrop = (c, pr, frame) => {
    const col = RAIN[(pr.col ?? 0) % 7], r = Math.max(2, pr.r - 1), x = Math.round(pr.x), y = Math.round(pr.y), d = sgn(pr.vx) || 1;
    for (let i = 1; i <= r; i++) rect(c, x - d * (r + i) - (d < 0 ? 0 : 0), y - Math.max(0, r - i * 2), 1, Math.max(1, (r - i) * 2 + 1), col.m);   // colita
    blob(c, x, y, r, col);
    for (let i = 1; i <= 2; i++) px(c, x - d * (r * 2 + 1 + i * 3), y + ((frame + i) % 3) - 1, col.m);   // gotitas detrás
  };

  const lift = (p, j) => { for (const k of ['hip', 'neck', 'head', 'fh', 'bh', 'ff', 'bf']) p[k][1] -= j; };
  const fxp = (g, x, y, vx, vy, col, life = 22, size = 1) => g.fx.push({ kind: 'part', ptype: 'spark', x, y, vx, vy, t: 0, life, size, col });
  // salpicadura de colores
  const splash = (g, x, y, n, base, sp = 1.6) => {
    for (let i = 0; i < n; i++) {
      const a = -Math.PI * (0.1 + 0.8 * ((i * 37) % 17) / 16), s = sp * (0.6 + ((i * 13) % 7) / 10);
      fxp(g, x, y, Math.cos(a) * s, Math.sin(a) * s, RAIN[(base + i) % 7].m, 18 + (i % 4) * 4, 1 + (i % 3 === 0));
    }
  };
  // ¿dónde está la mano delantera en el mundo?
  const handW = f => { const p = f._pose; return p ? [f.x + f.dir * p.fh[0], f.y + p.fh[1]] : [f.x + f.dir * 8, f.y - 14]; };

  defineTinyStyle('pintor', {
    role: 'Pintor · Soñador',
    desc: 'TinyME artista: distancia media y suelo lleno de pintura. Gota cargable, rodillo resbaloso, trazo veloz y charco pegajoso.',
    stats: { weight: 92, hw: 6, hh: 24, walk: 2.45, airSpd: 2.15, aAcc: 0.21, jumpV: 6.6, djumpV: 6.1, fastFall: 6.6, grav: 0.3 },
    runRate: 0.4,
    bust: { k: 2, y: -28, h: 18, dx: 1 },
    selectH: 40,
    tagGap: 12,
    emblem,
    handProp: true,          // el pincel: se guarda mientras lleva un objeto en la mano
    rest: { hip: [0, -8], neck: [0, -15], head: [0, -21], fh: [6, -11], bh: [-5, -11], ff: [4, 0], bf: [-4, 0] },
    poses: {
      // Reposo: pinceladas al aire, enmarca al rival con los dedos, se lleva la mano al mentón
      idle(p, f, T) {
        const t = T % 320, b = Math.sin(T * 0.07) > 0.3 ? 1 : 0;
        if (t >= 30 && t < 96) {                                                     // pinceladas al aire
          const s = (t >> 2) % 4; p.fh = [9 + (s === 1 ? 2 : 0), -17 + (s === 2 ? 2 : s === 3 ? -1 : 0)]; p.bh = [-5, -12];
        } else if (t >= 130 && t < 196) {                                            // enmarca con los dedos
          p.fh = [10, -21]; p.bh = [8, -15]; p.head[0] -= 1; p.neck[0] -= 1;
        } else if (t >= 230 && t < 290) {                                            // pensativo: mano al mentón
          p.bh = [3, -17]; p.fh = [6, -10]; p.head[0] += 1; p.head[1] += (t >> 4) % 2;
        } else { p.fh = [7, -11 + b]; p.bh = [-5, -11 + b]; }
        p.head[1] += b; p.neck[1] += b;
      },
      // Correr: dramático, inclinado y con el pincel atrás
      run(p, f, ph) {
        const s = Math.sin(ph), c = Math.cos(ph);
        p.ff = [Math.round(6 * s), -Math.max(0, Math.round(3 * c))];
        p.bf = [Math.round(-6 * s), -Math.max(0, Math.round(-3 * c))];
        p.neck[0] += 2; p.head[0] += 3;
        p.fh = [-6 + Math.round(2 * s), -15 + Math.round(c)]; p.bh = [5 - Math.round(3 * s), -12];
        return true;
      },
      air(p, f, vy) {
        if (vy < -1) { p.ff = [3, -5]; p.bf = [-3, -3]; p.fh = [8, -24]; p.bh = [-7, -19]; }
        else if (vy < 1.5) { p.ff = [4, -4]; p.bf = [-4, -3]; p.fh = [10, -17]; p.bh = [-8, -15]; }
        else { p.ff = [3, -1]; p.bf = [-4, -2]; p.fh = [8, -20]; p.bh = [-7, -18]; }
        return true;
      },
      crouch(p) { p.fh = [9, p.neck[1] + 5]; p.bh = [3, p.neck[1] + 6]; p.head[0] += 1; },
      shield(p) { p.fh = [p.head[0] + 5, p.head[1] + 4]; p.bh = [p.head[0] + 4, p.head[1] + 7]; },
      hurt(p) { p.head[0] -= 1; p.ff = [6, -4]; },
      hold(p) { p.fh = [11, -16]; p.bh = [9, -13]; },
      // Selección: pinceladas, enmarca con los dedos y lanza un beso de artista
      select(p, f, T) {
        const t = T % 240;
        if (t < 80) { const s = (t >> 2) % 4; p.fh = [9 + (s === 1 ? 3 : 0), -18 + (s === 2 ? 3 : s === 3 ? -2 : 0)]; p.bh = [-5, -12]; }
        else if (t < 150) { p.fh = [10, -21]; p.bh = [8, -15]; p.head[0] -= 1; p.neck[0] -= 1; }
        else if (t < 200) { const k = t < 170 ? 0 : 1; p.fh = k ? [12, -22] : [3, -20]; p.bh = [-5, -12]; if (k) { p.head[0] -= 1; } }
        else { p.fh = [7, -11]; p.bh = [-5, -11]; }
        return true;
      },
      // VS: apunta al rival con el pincel… y lo "mide" con el pulgar
      taunt(p, f, T) {
        const t = T % 90;
        if (t < 45) { p.fh = [14, -19]; p.bh = [-5, -12]; p.neck[0] += 1; p.head[0] += 1; }
        else { p.fh = [11, -20]; p.bh = [9, -18]; p.head[0] -= 1; }
        return true;
      },
      // Victoria: floritura con el pincel en alto
      win(p, f, T) {
        const t = T % 100, j = t < 20 ? Math.round(Math.sin(t / 20 * Math.PI) * 5) : 0;
        lift(p, j);
        const s = (T >> 3) % 4; p.fh = [5 + (s % 2) * 3, -30 - j + (s === 2 ? 2 : 0)]; p.bh = [-8, -16 - j];
        return true;
      },
      // Derrota: sentado, con las manos en la cabeza (su obra… arruinada)
      lose(p, f, T) {
        crouchPose(p, 6); p.ff = [6, -1]; p.bf = [-2, -1];
        const k = (T >> 4) % 2; p.fh = [3, -19 + k]; p.bh = [-1, -19 + k]; p.head[1] += 2; p.head[0] += 1;
        return true;
      },
    },

    moves: {
      // golpes normales: el pincel como espadín
      jab:    paint({ s: 3, a: 2, e: 8,  hit: [{ box: [4, -18, 14, 8], d: 3, b: 2.0, g: 0.8, ang: 40 }], pose: { fh: [13, -15], wind: [4, -19] } }),
      // brochazo horizontal largo
      ftilt:  paint({ s: 6, a: 4, e: 15, hit: [{ box: [4, -20, 22, 10], d: 8, b: 2.6, g: 4.4, ang: 38 }], pose: { fh: [16, -15], bh: [-4, -12], wind: [-6, -21], lean: 2 },
                onFrame(f, t, g) { if (t === 6) Sfx.brush(); } }),
      // arco por encima de la cabeza
      utilt:  paint({ s: 5, a: 5, e: 13, hit: [{ box: [-12, -40, 26, 22], d: 7, b: 3.0, g: 3.8, ang: 88 }], pose: { fh: [3, -34], upper: true },
                onFrame(f, t, g) { if (t === 5) Sfx.brush(); } }),
      // barrido bajo
      dtilt:  paint({ s: 4, a: 3, e: 11, hit: [{ box: [4, -7, 20, 7], d: 6, b: 2.2, g: 3.0, ang: 25 }], pose: { fh: [16, -3], crouch: true } }),
      // carrera: se desliza con el pincel por delante
      dash:   paint({ s: 5, a: 8, e: 16, hit: [{ box: [4, -15, 18, 12], d: 9, b: 3.0, g: 4.4, ang: 40 }],
                pose(p, f, k, t) { if (t < 5) { crouchPose(p, 3); p.fh = [-4, -16]; return; } crouchPose(p, 4); p.neck[0] += 4; p.head[0] += 6; p.fh = [16, -10]; p.bh = [-8, -10]; p.ff = [8, 0]; p.bf = [-8, -2]; },
                onFrame(f, t, g) { if (t < 13) f.vx = f.dir * (t < 5 ? 2.2 : 3.8); else f.vx *= 0.8; if (t === 5) Sfx.brush(); if (t > 5 && t < 13 && t % 2 && f.grounded) g.burst(f.x - f.dir * 4, f.y, 1, 'dust'); } }),
      // gran brochazo con salpicadura
      fsmash: paint({ s: 12, a: 4, e: 22, smash: true, hit: [{ box: [5, -24, 24, 16], d: 15, b: 3.6, g: 9.6, ang: 38 }],
                pose: { fh: [18, -14], bh: [-6, -13], wind: [-10, -24], bwind: [-7, -12], lean: 4 },
                onFrame(f, t, g) { if (t === 12) { Sfx.splat(1); splash(g, f.x + f.dir * 24, f.y - 16, 10, f.paintC); } } }),
      // fuente de pintura hacia arriba
      usmash: paint({ s: 10, a: 6, e: 22, smash: true, hit: [{ box: [-10, -50, 22, 30], d: 14, b: 3.6, g: 9.0, ang: 88 }], pose: { fh: [3, -36], both: true, upper: true, wind: [6, -8] },
                onFrame(f, t, g) { if (t >= 10 && t < 16) for (let i = 0; i < 2; i++) fxp(g, f.x + (i ? -3 : 3), f.y - 30, (i ? -0.4 : 0.4), -2.2 - (t - 10) * 0.2, RAIN[(f.paintC + t + i) % 7].m, 18, 2); if (t === 10) Sfx.splat(0.8); } }),
      // ¡plaf! la brocha contra el suelo, salpica a los dos lados
      dsmash: paint({ s: 9, a: 4, e: 22, smash: true, hit: [{ box: [-28, -8, 56, 9], d: 13, b: 3.2, g: 8.4, ang: 30, away: true }],
                pose(p, f, k) { if (k < 0) { p.fh = [4, -28]; p.bh = [-6, -20]; } else { crouchPose(p, 4); p.fh = [13, -1]; p.bh = [-9, -6]; } },
                onFrame(f, t, g) { if (t === 9) { Sfx.splat(1.1); g.shake = Math.max(g.shake, 3); splash(g, f.x + 14, f.y - 2, 7, f.paintC, 1.4); splash(g, f.x - 14, f.y - 2, 7, f.paintC + 3, 1.4); } } }),
      nair:   paint({ s: 4, a: 10, e: 10, air: true, land: 6, hit: [{ box: [-13, -25, 26, 25], d: 7, b: 2.6, g: 3.4, ang: 45, away: true }], pose: { spin: true, spinR: 10 } }),
      fair:   paint({ s: 6, a: 4, e: 13, air: true, land: 9, hit: [{ box: [4, -22, 20, 14], d: 10, b: 2.9, g: 5.2, ang: 40 }], pose: { fh: [15, -18], bh: [-6, -16], lean: 3, wind: [2, -26] } }),
      bair:   paint({ s: 6, a: 4, e: 14, air: true, land: 9, hit: [{ box: [-24, -18, 18, 12], d: 11, b: 3.0, g: 6.0, ang: 140 }], pose: { fh: [-15, -16], bh: [5, -14] } }),
      uair:   paint({ s: 5, a: 5, e: 12, air: true, land: 7, hit: [{ box: [-10, -44, 20, 18], d: 8, b: 2.9, g: 4.6, ang: 85 }], pose: { fh: [2, -34], upper: true } }),
      // brochazo hacia abajo (pincho)
      dair:   paint({ s: 8, a: 5, e: 17, air: true, land: 12, hit: [{ box: [-7, -6, 14, 13], d: 10, b: 2.4, g: 4.6, ang: -76 }], pose: { fh: [4, 3], bh: [-7, -18], ff: [3, -3], bf: [-3, -4] } }),

      // ===== ESPECIALES (rápidos y sencillos) =====
      // GOTA DE PINTURA: mantén ESPECIAL para cargarla (más carga, más grande y más fuerte)
      nspc:   { s: 10, a: 2, e: 16, air: true, land: 6, special: true, chargeSpc: true, maxCharge: 50, hit: [],
                pose(p, f, k, t) { if (t < 10) { p.fh = [-5, -21]; p.bh = [6, -14]; p.neck[0] -= 1; } else { p.fh = [15, -17]; p.bh = [-6, -12]; p.neck[0] += 1; p.head[0] += 1; } },
                onStart(f, g) { f.paintC = pick(g, f); if (!f.grounded) f.vy = Math.min(f.vy, 1); },
                onFrame(f, t, g) {
                  if (!f.grounded) f.vy = Math.min(f.vy, 1.4);
                  if (t === 10) {
                    const k = Math.min(1, f.charge / 50);
                    g.spawnProjectile(f, { kind: 'paintDrop', x: 12, y: -18, vx: 3.5 + k * 0.7, vy: -0.9, grav: 0.09, life: 90, r: 3 + Math.round(k * 3), silent: true, quiet: true,
                      h: { d: Math.round(5 + k * 9), b: 2.0 + k * 1.4, g: 2.6 + k * 3.8, ang: 40 } });
                    g.projectiles[g.projectiles.length - 1].col = f.paintC;
                    Sfx.toss(); if (k > 0.6) Sfx.splat(0.5);
                  }
                },
                draw(c, f, t) {
                  if (t >= 10) return;
                  const [hx, hy] = handW(f), r = 1 + Math.round(Math.min(1, f.charge / 50) * 3), col = colOf(f), x = Math.round(hx), y = Math.round(hy) - r;
                  rect(c, x - r - 1, y - r, r * 2 + 3, r * 2 + 1, OUTLINE); rect(c, x - r, y - r - 1, r * 2 + 1, r * 2 + 3, OUTLINE);
                  rect(c, x - r, y - r, r * 2 + 1, r * 2 + 1, col.m); px(c, x - r + 1, y - r + 1, '#ffffff');
                } },
      // RODILLO: avanza dejando una franja resbalosa unos segundos
      sspc:   { s: 6, a: 24, e: 12, air: true, land: 8, special: true, keepVel: true,
                hit: [{ box: [3, -12, 17, 12], d: 7, b: 2.8, g: 4.2, ang: 35, on: [6, 30] }],
                pose(p, f, k, t) {
                  crouchPose(p, 2); p.neck[0] += 3; p.head[0] += 4;
                  p.fh = [10, -10]; p.bh = [8, -9];
                  if (t >= 6) { const s = Math.sin(t * 0.8); p.ff = [Math.round(5 * s), -Math.max(0, Math.round(2 * Math.cos(t * 0.8)))]; p.bf = [Math.round(-5 * s), 0]; }
                },
                onStart(f, g) { f.sideUsed = true; f.paintC = pick(g, f); },
                onFrame(f, t, g) {
                  if (t < 6) { f.vx *= 0.7; if (!f.grounded) f.vy = Math.min(f.vy, 0.6); return; }
                  if (t < 30) {
                    f.vx = f.dir * 3.5; if (!f.grounded) f.vy = Math.min(f.vy, 1.2);
                    if (t === 6) Sfx.whoosh();
                    if (f.grounded && f.plat) {
                      let z = g.zones.find(o => o.owner === f && o.kind === 'paintStrip' && o.open);
                      if (z && (z.plat !== f.plat || z.t - z.lastT > 2)) { z.open = 0; z = null; }
                      if (!z) z = g.addZone(f, { kind: 'paintStrip', x1: f.x, x2: f.x, y: f.plat.y, plat: f.plat, life: 300, fric: 0.12, acc: 0.3, col: f.paintC, open: 1, max: 2 });
                      const rx = f.x + f.dir * 11;
                      z.x1 = Math.max(f.plat.x1, Math.min(z.x1, rx - 4)); z.x2 = Math.min(f.plat.x2, Math.max(z.x2, rx + 4));
                      z.life = 300; z.lastT = z.t;
                      if (t % 6 === 0) Sfx.peel();
                    }
                  } else f.vx *= 0.75;
                  if (t === 30) { const z = g.zones.find(o => o.owner === f && o.kind === 'paintStrip' && o.open); if (z) z.open = 0; }
                },
                draw(c, f, t) { const [hx, hy] = handW(f); drawRoller(c, f.x + f.dir * 13, f.y, hx, hy, colOf(f), t); } },
      // TRAZO VELOZ: brochazo diagonal hacia arriba que lo impulsa (deja una estela de arcoíris)
      uspc:   { s: 5, a: 14, e: 14, air: true, land: 12, special: true, keepVel: true, after: 'helpless', recovery: true,
                hit: [{ box: [-6, -34, 22, 32], d: 9, b: 3.0, g: 5.0, ang: 70, on: [5, 12] }, { box: [-8, -30, 18, 28], d: 3, b: 2.0, g: 1.2, ang: 80, on: [13, 18] }],
                pose(p, f, k, t) {
                  if (t < 5) { crouchPose(p, 3); p.fh = [-4, -6]; p.bh = [-6, -9]; return; }
                  p.fh = [9, -30]; p.bh = [-6, -14]; p.ff = [-1, -2]; p.bf = [-4, 1]; p.neck[0] += 2; p.head[0] += 3;
                },
                onStart(f, g) { f.upUsed = true; f.paintC = pick(g, f); },
                onFrame(f, t, g) {
                  if (t < 5) { f.vx *= 0.6; f.vy = Math.min(f.vy, 0.5); }
                  if (t === 5) { f.grounded = false; f.plat = null; f.vy = -8.5; f.vx = f.dir * 2.4 + f.inp.mx * 0.8; Sfx.brush(); Sfx.whoosh(); }
                  if (t > 5 && t < 19) {
                    f.vx = clamp(f.vx + f.inp.mx * 0.1, -2.8, 2.8);
                    fxp(g, f.x - f.dir * 1, f.y - 10, 0, 0.15, RAIN[(f.paintC + (t >> 1)) % 7].m, 24, 2);
                    fxp(g, f.x + f.dir * 2, f.y - 13, 0, 0.1, RAIN[(f.paintC + (t >> 1)) % 7].l, 16, 1);
                  }
                } },
      // CHARCO PEGAJOSO: vacía un tarro; los rivales se mueven lento dentro (en el aire, la gota cae al suelo)
      dspc:   { s: 8, a: 1, e: 16, air: true, land: 6, special: true, hit: [], aiDown: 'goo',
                pose(p, f, k, t) { if (t < 8) { p.fh = [7, -20]; p.bh = [5, -16]; } else { crouchPose(p, 2); p.fh = [13, -12]; p.bh = [10, -10]; } },
                onStart(f, g) { f.paintC = pick(g, f); },
                onFrame(f, t, g) {
                  f.vx *= 0.7; if (!f.grounded) f.vy = Math.min(f.vy, 1);
                  if (t !== 8) return;
                  const cx = f.x + f.dir * 15;
                  const s = f.grounded && f.plat ? f.plat : surfaceBelow(cx, f.y - 2);
                  if (!s || s.y - f.y > 190) { Sfx.toss(); return; }                     // nada debajo: la pintura se pierde
                  const x1 = Math.max(s.x1 + 1, cx - 28), x2 = Math.min(s.x2 - 1, cx + 28);   // nunca se sale de la plataforma
                  const wait = f.grounded ? 0 : Math.ceil(Math.max(0, s.y - f.y) / 5);
                  g.addZone(f, { kind: 'goo', x1, x2, y: s.y, plat: s, life: 360, walk: 0.42, jump: 0.27, col: f.paintC, max: 1, wait, landSfx: 'goo' });
                  if (f.grounded) { Sfx.goo(); splash(g, cx, f.y - 3, 6, f.paintC, 1.1); } else Sfx.toss();
                },
                draw(c, f, t) {
                  const [hx, hy] = handW(f), col = colOf(f);
                  if (t < 8) { drawCan(c, hx, hy + 4, col); return; }
                  if (t < 14) {
                    drawCan(c, hx, hy + 4, col, f.dir * 1.9);
                    const sx = Math.round(hx + f.dir * 4), sy = Math.round(hy);
                    rect(c, sx - 1, sy, 3, Math.max(1, Math.round(f.y - sy)), col.d); rect(c, sx, sy, 1, Math.max(1, Math.round(f.y - sy)), col.m);
                  }
                } },

      // ===== ATAQUES RUBÍ (ver ruby.js) =====
      // Comeback — ¡OBRA MAESTRA!: brocha gigante, brochazo horizontal con estela.
      // Si falla, la pintura chorrea y deja una mancha en el suelo.
      rubyCb: { s: 10, a: 6, e: 28, special: true, keepVel: true, rubyName: '¡OBRA MAESTRA!', aiRange: [0, 48],
                hit: [{ box: [4, -28, 30, 22], d: 25, b: 4.8, g: 9.4, ang: 38 }],
                pose(p, f, k, t) {
                  if (t < 10) { p.fh = [-8, -26]; p.bh = [-6, -22]; p.neck[0] -= 2; p.head[0] -= 2; crouchPose(p, 1); return; }   // la levanta atrás
                  if (t < 16) { p.fh = [15, -15]; p.bh = [12, -13]; p.neck[0] += 3; p.head[0] += 4; p.ff = [8, 0]; p.bf = [-6, 0]; return; }
                  if (f.landedHit) { p.fh = [6, -28]; p.bh = [-7, -16]; return; }        // ¡obra maestra!
                  crouchPose(p, 3); p.fh = [14, -4]; p.bh = [10, -5]; p.head[0] += 2; p.head[1] += 1;   // la brocha gotea en el suelo
                },
                onStart(f, g) { f.paintC = pick(g, f); },
                onFrame(f, t, g) {
                  if (t < 10) f.vx *= 0.7; else if (t < 16) f.vx = f.dir * 2.4; else f.vx *= 0.75;
                  if (t === 10) { Sfx.swing(); Sfx.brush(); }
                  if (t >= 10 && t < 16) for (let i = 0; i < 3; i++) {                     // estela de arcoíris
                    const k = (t - 10 + i / 3) / 6, ang = -0.9 + k * 1.2;
                    fxp(g, f.x + f.dir * (6 + Math.cos(ang) * 24), f.y - 16 + Math.sin(ang) * 14, f.dir * 0.3, 0.1, RAIN[(f.paintC + t + i) % 7].m, 22, 2);
                  }
                  if (t === 16) {
                    if (f.landedHit) { Sfx.splat(1.4); splash(g, f.x + f.dir * 22, f.y - 18, 16, f.paintC, 2.2); }
                    else {
                      Sfx.splat(0.8);
                      const s = f.grounded && f.plat ? f.plat : surfaceBelow(f.x, f.y);
                      if (s) g.addZone(f, { kind: 'stain', x1: Math.max(s.x1, f.x + f.dir * 22 - 14), x2: Math.min(s.x2, f.x + f.dir * 22 + 14), y: s.y, plat: s, life: 300, col: f.paintC, max: 1 });
                      for (let i = 0; i < 6; i++) fxp(g, f.x + f.dir * (16 + i * 2), f.y - 6, 0, 0.6 + i * 0.1, RAIN[f.paintC].m, 16, 1);
                    }
                  }
                } },
      // Ultimate — ¡GALERÍA DE ARTE!: lanza un tarro de pintura; si acierta, empieza la técnica (ultimates.js)
      rubyUlt: { s: 8, a: 8, e: 20, special: true, keepVel: true, rubyName: 'GALERÍA DE ARTE', aiRange: [0, 56],
                 hit: [{ box: [6, -26, 40, 22], ult: true, d: 0, b: 0, g: 0, ang: 40 }],
                 pose(p, f, k, t) { if (t < 8) { p.fh = [-6, -22]; p.bh = [-4, -14]; p.neck[0] -= 1; } else { p.fh = [15, -17]; p.bh = [-6, -12]; p.neck[0] += 2; p.head[0] += 2; } },
                 onStart(f, g) { f.paintC = pick(g, f); },
                 onFrame(f, t, g) {
                   f.vx *= 0.7;
                   if (t === 8) Sfx.toss();
                   if (t === 16 && !f.landedHit) {                                        // falló: el tarro se estrella y salpica
                     Sfx.splat(1);
                     const x = f.x + f.dir * 44, s = surfaceBelow(x, f.y - 2);
                     if (s && Math.abs(s.y - f.y) < 40) g.addZone(f, { kind: 'stain', x1: Math.max(s.x1, x - 12), x2: Math.min(s.x2, x + 12), y: s.y, plat: s, life: 300, col: f.paintC, max: 1 });
                     splash(g, x, f.y - 4, 10, f.paintC, 1.4);
                   }
                 },
                 draw(c, f, t) {
                   const col = colOf(f), [hx, hy] = handW(f);
                   if (t < 8) { drawCan(c, hx, hy + 4, col); return; }
                   if (t < 16 && !f.landedHit) {                                            // el tarro vuela dando vueltas
                     const k = (t - 8) / 8, x = hx + f.dir * k * 38, y = hy + 4 - Math.sin(k * Math.PI) * 8 + k * 10;
                     drawCan(c, x, y, col, f.dir * k * 4);
                     for (let i = 1; i < 4; i++) px(c, Math.round(x - f.dir * i * 3), Math.round(y - 4 + i), col.m);
                   }
                 } },
      // posturas de la cinemática del Ultimate (no se usan en la pelea)
      ultPaint: { s: 1, a: 1, e: 1, hit: [],
                  pose(p, f) {
                    const k = f._ultK || 0;                                                 // 0: arriba · 1: abajo (la brocha recorre el lienzo)
                    p.fh = [13, -30 + Math.round(k * 22)]; p.bh = [-6, -14]; p.neck[0] += 2; p.head[0] += 2;
                    if (f._ultStep) { p.ff = [7, -2]; p.bf = [-5, 0]; }
                  } },
      ultFrame: { s: 1, a: 1, e: 1, hit: [],
                  pose(p) { p.fh = [10, -21]; p.bh = [8, -15]; p.head[0] -= 1; p.neck[0] -= 1; } },
      ultBow:   { s: 1, a: 1, e: 1, hit: [],
                  pose(p) { p.fh = [6, -31]; p.bh = [-9, -18]; p.neck[0] -= 1; p.head[0] -= 2; p.head[1] -= 1; } },
    },
  });

  // ------------------------------------------------------------
  //  Dibujo: el TinyME de siempre + el pincel (o la brocha gigante) y la paleta
  // ------------------------------------------------------------
  const ch = CHARACTERS.tinyme_pintor;
  ch.art = { drawBrush, drawCan, RAIN, pick };
  const NO_BRUSH = new Set(['sspc', 'dspc', 'rubyUlt', 'grab', 'pummel', 'fthrow', 'bthrow', 'uthrow', 'dthrow']);
  ch.draw = (s, f, p, A, frame) => {
    const st = f.st, mine = ownPropVisible(f);
    const showPal = mine && ['select', 'taunt', 'win', 'ground', 'air', 'burla'].includes(st) && p.bh[1] > -16;
    const T = f.animT || 0, col = st === 'select' || st === 'win' || st === 'taunt' ? RAIN[(T >> 5) % 7] : colOf(f);
    if (showPal) { const b = A(p.bh); tinyMatrix(s, PAL_S, b[0] - 4, b[1] - 2, PAL_COL); }        // paleta (detrás del cuerpo)
    tinyDraw(s, f, p, A);
    if (!mine || st === 'lose' || st === 'grabbed' || st === 'hitstun' || st === 'hold' || st === 'shield' || st === 'burla') return;   // (en la burla, el pincel lo dibuja js/burlas.js)
    if (st === 'attack' && NO_BRUSH.has(f.moveName)) return;
    const big = f._ultBrush || (st === 'attack' && f.moveName === 'rubyCb');
    const h = A(p.fh), n = A(p.neck), ax = h[0] - n[0], ay = h[1] - n[1], L = Math.hypot(ax, ay) || 1;
    // el pincel sigue el brazo, un poco hacia delante y arriba (como lo sostiene un pintor)
    const k = st === 'attack' || big ? 0.85 : 0.5, dx = ax / L * k + 0.8 * (1 - k), dy = ay / L * k - 0.55 * (1 - k);
    drawBrush(s, h[0], h[1], dx, dy, col, big ? 1 : 0);
  };

  // ------------------------------------------------------------
  //  Escena de selección: ESTUDIO DE PINTOR en la buhardilla (atardecer por la ventana)
  // ------------------------------------------------------------
  // un cuadro abstracto pequeño (lo que cuelga y lo que hay en el caballete)
  function miniArt(c, x, y, w, h, seed) {
    rect(c, x - 1, y - 1, w + 2, h + 2, OUTLINE); rect(c, x, y, w, h, '#f4eedc');
    for (let i = 0; i < 4; i++) {
      const r = RAIN[(seed * 3 + i * 2) % 7], yy = y + 1 + ((seed + i * 3) % Math.max(1, h - 2)), xx = x + ((seed * 5 + i * 4) % Math.max(1, w - 3));
      rect(c, xx, yy, Math.min(w - (xx - x), 3 + (i % 2) * 2), 1 + (i === 1), r.m);
    }
    px(c, x + w - 2, y + h - 2, RAIN[seed % 7].d);
  }
  // un paisaje (el cuadro grande del caballete): cielo, sol, colinas y un arbolito
  function landArt(c, x, y, w, h) {
    rect(c, x - 1, y - 1, w + 2, h + 2, OUTLINE);
    sceneGrad(c, x, y, w, h, ['#8ac8ff', '#a8d8ff', '#ffe0a8']);
    rect(c, x + w - 6, y + 2, 3, 3, '#ffd34a'); px(c, x + w - 6, y + 2, '#fff3a0');
    for (let i = 0; i < w; i++) {
      const h1 = Math.round(h * 0.55 + Math.sin(i / w * 5) * 2), h2 = Math.round(h * 0.72 + Math.cos(i / w * 4 + 1) * 1.5);
      rect(c, x + i, y + h1, 1, h - h1, '#5ac878'); rect(c, x + i, y + h2, 1, h - h2, '#3a9a58');
    }
    rect(c, x + 4, y + Math.round(h * 0.45), 1, 4, '#8a5a2e'); rect(c, x + 3, y + Math.round(h * 0.3), 3, 3, '#1d7448'); px(c, x + 3, y + Math.round(h * 0.3), '#3ec96b');
    for (let i = 0; i < 3; i++) rect(c, x + 2 + i * 5, y + 3 + (i % 2), 3, 1, '#ffffff');      // nubes
    rect(c, x, y + h - 1, w, 1, '#2a6a3a');
  }
  ch.scene = {
    base(c, W, H, gy) {
      const fy = gy - 4;
      // pared de buhardilla, cálida, con vigas de madera
      sceneGrad(c, 0, 0, W, fy, ['#2a1a30', '#3a2440', '#4a2e4c', '#583656', '#62405c']);
      for (let x = 8; x < W; x += 38) { rect(c, x, 0, 4, fy, '#2a1824'); rect(c, x, 0, 1, fy, '#4a3040'); rect(c, x + 3, 0, 1, fy, '#1c1018'); }
      rect(c, 0, 0, W, 4, '#2a1824'); rect(c, 0, 4, W, 1, '#1c1018');
      // ventana grande en arco: atardecer con la ciudad
      const ww = Math.min(54, Math.round(W * 0.34)), wx = Math.round(W / 2 - ww / 2), wy = 9, wh = Math.round(fy * 0.58);
      rect(c, wx - 3, wy - 3, ww + 6, wh + 6, '#2a1824');
      rect(c, wx - 2, wy - 2, ww + 4, wh + 4, WOOD.d);
      sceneGrad(c, wx, wy, ww, wh, ['#2c2a6e', '#5a3a8e', '#a84a8c', '#e8706a', '#ffa860', '#ffd07a']);
      const sx = wx + Math.round(ww * 0.62), sy = wy + Math.round(wh * 0.72);
      for (let r = 6; r > 0; r--) rect(c, sx - r, sy - Math.round(Math.sqrt(36 - (r - 0.5) * (r - 0.5))) + 0, r * 2, 1, '#fff3c0');   // el sol poniéndose
      rect(c, sx - 6, sy - 3, 12, 3, '#ffe08a');
      for (let x = wx, i = 0; x < wx + ww; i++) {                                    // la ciudad, en silueta
        const bw = 4 + (i * 5) % 5, bh = 5 + (i * 7) % 10; rect(c, x, wy + wh - bh, bw, bh, '#3a2240');
        if (bh > 8) px(c, x + 1, wy + wh - bh + 2, '#ffd34a');
        x += bw + 1;
      }
      rect(c, wx + Math.round(ww / 2) - 1, wy, 2, wh, WOOD.d); rect(c, wx, wy + Math.round(wh * 0.45), ww, 2, WOOD.d);   // parteluz
      rect(c, wx - 4, wy + wh + 2, ww + 8, 3, WOOD.m); rect(c, wx - 4, wy + wh + 2, ww + 8, 1, WOOD.l);                 // alféizar
      drawCan(c, wx + 4, wy + wh + 2, RAIN[4]); drawCan(c, wx + ww - 6, wy + wh + 2, RAIN[0]);
      // cuerda con cuadros secándose (pinzas)
      for (let x = 0; x < W; x += 2) px(c, x, 7 + Math.round(Math.sin(x / W * Math.PI) * 4), '#8a7a6a');
      for (let i = 0; i < 4; i++) {
        const x = Math.round(W * (0.06 + i * 0.25)); if (x > wx - 14 && x < wx + ww + 4) continue;
        const y = 9 + Math.round(Math.sin(x / W * Math.PI) * 4);
        miniArt(c, x, y, 11, 9, i + 2); rect(c, x + 4, y - 3, 2, 3, '#d8a868');
      }
      // estante a la izquierda: tarros de colores y un vaso con pinceles
      const shy = Math.round(fy * 0.55), shx = 4;
      rect(c, shx, shy, Math.max(20, wx - 12), 3, WOOD.d); rect(c, shx, shy, Math.max(20, wx - 12), 1, WOOD.l);
      for (let i = 0; i < 4 && shx + 4 + i * 8 < wx - 12; i++) drawCan(c, shx + 4 + i * 8, shy, RAIN[(i * 2 + 1) % 7]);
      const vx = Math.min(wx - 14, shx + 38); if (vx > shx + 32) {
        rect(c, vx - 3, shy - 6, 7, 6, OUTLINE); rect(c, vx - 2, shy - 5, 5, 5, '#7a8ab8');
        for (let i = 0; i < 3; i++) { pline(c, vx - 1 + i, shy - 6, vx - 2 + i * 2, shy - 13 + i, 1, WOOD.m); px(c, vx - 2 + i * 2, shy - 13 + i, RAIN[i * 2].m); }
      }
      // caballete a la derecha con un cuadro grande
      const ex = Math.min(W - 18, wx + ww + 22), eTop = Math.round(fy * 0.36);
      pline(c, ex - 9, fy, ex - 2, eTop, 2, WOOD.d); pline(c, ex + 9, fy, ex + 2, eTop, 2, WOOD.d); pline(c, ex, eTop + 4, ex, fy, 1, WOOD.d);
      rect(c, ex - 11, eTop + 21, 22, 2, WOOD.m);
      landArt(c, ex - 9, eTop + 2, 18, 18);
      // suelo de madera con salpicaduras de pintura
      rect(c, 0, fy, W, 1, '#1a0e14');
      sceneGrad(c, 0, fy + 1, W, H - fy - 1, ['#8a5a32', '#7a4e2c', '#6a4226', '#5a3820']);
      for (let x = -3, i = 0; x < W; x += 13, i++) rect(c, x, fy + 1, 1, H - fy, '#4a2e1a');
      for (let y = fy + 4; y < H; y += 5) rect(c, 0, y, W, 1, '#6a4226');
      for (let i = 0; i < 9; i++) {
        const x = (i * 47 + 11) % W, y = fy + 3 + (i * 5) % Math.max(1, H - fy - 4), r = RAIN[i % 7];
        rect(c, x, y, 2 + i % 2, 1, r.m); px(c, x + 3, y + 1, r.m); px(c, x - 1, y - 1, r.l);
      }
    },
    anim(c, W, H, gy, T) {
      const fy = gy - 4, ww = Math.min(54, Math.round(W * 0.34)), wx = Math.round(W / 2 - ww / 2), wh = Math.round(fy * 0.58);
      // rayo de luz del atardecer que entra en diagonal, con motas de polvo
      withAlpha(c, 0.08, () => { for (let y = 9 + wh; y < fy; y++) { const k = (y - 9 - wh) / Math.max(1, fy - 9 - wh); rect(c, wx + Math.round(k * 18), y, ww + Math.round(k * 10), 1, '#ffd8a0'); } });
      for (let i = 0; i < 8; i++) {
        const x = wx + ((i * 23 + (T >> 2) + Math.round(Math.sin(T * 0.02 + i) * 6)) % (ww + 20)), y = 12 + wh + ((i * 17 + (T >> 3)) % Math.max(1, fy - wh - 14));
        px(c, x, y, '#ffe8c0', 0.6);
      }
      // gota que cae de un tarro del estante
      const shy = Math.round(fy * 0.55), k = T % 90;
      if (k < 40) { const dy = shy + 2 + Math.round(k * k / 60); if (dy < fy) { px(c, 13, dy, RAIN[3].m); px(c, 13, dy - 1, RAIN[3].l); } else px(c, 12, fy - 1, RAIN[3].m); }
      // el cuadro del caballete se va pintando trazo a trazo
      const ex = Math.min(W - 18, wx + ww + 22), eTop = Math.round(fy * 0.36), n = (T >> 4) % 10;
      for (let i = 0; i < Math.min(n, 7); i++) { const r = RAIN[(i * 3) % 7], fx = ex - 6 + ((i * 5) % 13), fy2 = eTop + 15 + (i % 3) * 2; px(c, fx, fy2, r.m); px(c, fx + 1, fy2 - 1, r.l); }   // va pintando florecitas
    },
    platform(c, cx, gy, T, W) {
      // una sábana de pintor manchada bajo sus pies
      const w = Math.min(50, W - 8), x0 = Math.round(cx - w / 2);
      rect(c, x0, gy - 1, w, 3, '#d8cdb4'); rect(c, x0 + 1, gy - 1, w - 2, 1, '#f0e8d4'); rect(c, x0, gy + 2, w, 1, '#a8987c');
      for (let i = 0; i < 6; i++) { const r = RAIN[(i * 2) % 7]; px(c, x0 + 4 + i * 8, gy + (i % 2), r.m); px(c, x0 + 5 + i * 8, gy + (i % 2), r.l); }
    },
  };
})();
