'use strict';
// ============================================================
//  TinyME · CONSTRUCTOR — obrero trabajador y serio (docs/TINYME.md §2-3)
//  Mide cosas con los dedos y se apoya en su martillo. Juego de obra: la grúa deja caer un bloque
//  donde él señala, carretilla que embiste, andamio colgante que lo sube (y queda como
//  plataforma para todos) y martillazo que en el aire entierra al rival.
//  La utilería (martillo, mazo, bloques, carretilla, andamio, grúa, detonador) sale de la nada:
//  nunca depende de la ropa del TinyME.
// ============================================================
(() => {
  const BR = { l: '#f08a5a', m: '#c8553a', d: '#8a3424' };          // ladrillo
  const MORT = { l: '#f0e4cc', d: '#b8a088' };                        // mortero
  const YEL = { l: '#fff08c', m: '#ffc23a', d: '#c8861e' };          // amarillo de obra
  const STEEL = { l: '#eef0f8', m: '#a8aec8', d: '#5d6080' };
  const WOOD = { l: '#e8b878', m: '#c8904e', d: '#8a5a2e' };
  const GLASS = { l: '#d8f0ff', m: '#7ac0f0', d: '#3a78b8' };

  // ---------- utilería ----------
  // martillo (o mazo con big): sale de la mano (x, y) en la dirección (dx, dy); la cabeza va al final
  function drawHammer(c, x, y, dx, dy, big = 0) {
    const L = Math.hypot(dx, dy) || 1; dx /= L; dy /= L;
    const nx = -dy, ny = dx, P = k => [Math.round(x + dx * k), Math.round(y + dy * k)];
    const len = big ? 19 : 9;
    let a = P(big ? -4 : -2), b = P(len);
    pline(c, a[0], a[1], b[0], b[1], big ? 3 : 2, OUTLINE);
    pline(c, a[0], a[1], b[0], b[1], big ? 2 : 1, WOOD.m);                                  // mango
    if (big) { const m = P(-3), n = P(len - 2); pline(c, m[0], m[1], n[0], n[1], 1, WOOD.l); }
    const g0 = P(big ? -4 : -2), g1 = P(big ? 1 : 1); pline(c, g0[0], g0[1], g1[0], g1[1], big ? 2 : 1, '#3a3a52');   // empuñadura de goma
    const H = P(len + (big ? 3 : 1)), hw = big ? 6 : 3, hb = big ? 6 : 2;
    const A = [Math.round(H[0] + nx * hw), Math.round(H[1] + ny * hw)], B = [Math.round(H[0] - nx * hb), Math.round(H[1] - ny * hb)];
    pline(c, A[0], A[1], B[0], B[1], big ? 8 : 4, OUTLINE);
    pline(c, A[0], A[1], B[0], B[1], big ? 6 : 2, STEEL.m);                                  // cabeza de acero
    const A2 = [Math.round(H[0] + nx * (hw - 1) - dx), Math.round(H[1] + ny * (hw - 1) - dy)], B2 = [Math.round(H[0] - nx * (hb - 1) - dx), Math.round(H[1] - ny * (hb - 1) - dy)];
    pline(c, A2[0], A2[1], B2[0], B2[1], 1, STEEL.l);
    if (big) { const D2 = [Math.round(H[0] + nx * (hw - 1) + dx * 2), Math.round(H[1] + ny * (hw - 1) + dy * 2)], E2 = [Math.round(H[0] - nx * (hb - 1) + dx * 2), Math.round(H[1] - ny * (hb - 1) + dy * 2)]; pline(c, D2[0], D2[1], E2[0], E2[1], 1, STEEL.d); }
    else px(c, B[0] + Math.round(dx), B[1] + Math.round(dy), OUTLINE);                       // la uña (partida)
  }
  // un bloque de ladrillos (x, y = esquina de arriba a la izquierda)
  function drawBlock(c, x, y, bw = 10, bh = 8, kind = 0) {
    x = Math.round(x); y = Math.round(y);
    rect(c, x, y, bw, bh, OUTLINE); rect(c, x + 1, y + 1, bw - 2, bh - 2, BR.m);
    const mid = y + (bh >> 1);
    rect(c, x + 1, mid - 1, bw - 2, 1, MORT.d);
    rect(c, x + (bw >> 1), y + 1, 1, mid - y - 2, MORT.d);
    rect(c, x + (bw >> 2), mid, 1, y + bh - 1 - mid, MORT.d); rect(c, x + bw - (bw >> 2) - 1, mid, 1, y + bh - 1 - mid, MORT.d);
    rect(c, x + 1, y + 1, (bw >> 1) - 1, 1, BR.l); rect(c, x + (bw >> 2) + 1, mid, (bw >> 1) - 2, 1, BR.l);
    rect(c, x + 1, y + bh - 2, bw - 2, 1, BR.d);
    if (kind === 1) {                                                              // ventana
      rect(c, x + 2, y + 1, bw - 4, bh - 2, OUTLINE); rect(c, x + 3, y + 2, bw - 6, bh - 4, GLASS.m);
      px(c, x + 3, y + 2, GLASS.l); rect(c, x + (bw >> 1), y + 2, 1, bh - 4, MORT.l); rect(c, x + 3, y + bh - 3, bw - 6, 1, GLASS.d);
    } else if (kind === 2) {                                                       // puerta
      rect(c, x + 2, y + 1, bw - 4, bh - 1, OUTLINE); rect(c, x + 3, y + 2, bw - 6, bh - 2, WOOD.d); rect(c, x + 3, y + 2, 1, bh - 2, WOOD.m); px(c, x + bw - 4, y + (bh >> 1) + 1, YEL.m);
    }
  }
  // carretilla llena de ladrillos (x = el luchador, y = el suelo); con spill vuelca y se vacía
  function drawBarrow(c, x, y, dir, hx, hy, T, spill = 0) {
    x = Math.round(x); y = Math.round(y);
    c.save(); c.translate(x, 0); c.scale(dir, 1);
    const tip = spill ? Math.min(3, spill) : 0, wx = 19, wy = y - 3;
    // rueda (con radios que giran)
    rect(c, wx - 3, wy - 3, 7, 7, OUTLINE); rect(c, wx - 4, wy - 2, 9, 5, OUTLINE);
    rect(c, wx - 2, wy - 2, 5, 5, '#3a3a52'); rect(c, wx - 3, wy - 1, 7, 3, '#3a3a52');
    const k = (T >> 1) % 2; if (k) { rect(c, wx - 2, wy, 5, 1, STEEL.m); } else { rect(c, wx, wy - 2, 1, 5, STEEL.m); }
    px(c, wx, wy, STEEL.l);
    // pata trasera
    pline(c, 7, y - 7, 6, y - 1, 1, OUTLINE);
    // la batea (se inclina hacia delante al volcar)
    for (let r = 0; r < 7; r++) {
      const yy = y - 13 + r + (r < 3 ? tip : Math.round(tip / 2)), x0 = 4 + Math.round(r * 0.6), x1 = 22 - Math.round(r * 0.4) + (r < 2 ? tip : 0);
      rect(c, x0 - 1, yy, x1 - x0 + 2, 1, OUTLINE);
      if (r > 0 && r < 6) { rect(c, x0, yy, x1 - x0, 1, r < 2 ? YEL.l : r < 4 ? YEL.m : YEL.d); }
    }
    pline(c, 4, y - 12, 20, wy - 1, 1, OUTLINE);                                    // varillas a la rueda
    // ladrillos asomando
    if (!spill) for (const [bx, by, w] of [[6, y - 17, 6], [12, y - 16, 6], [9, y - 20, 5], [16, y - 15, 4]]) {
      rect(c, bx - 1, by - 1, w + 2, 5, OUTLINE); rect(c, bx, by, w, 3, BR.m); rect(c, bx, by, w, 1, BR.l); px(c, bx + (w >> 1), by + 1, MORT.d);
    }
    c.restore();
    // los mangos, hasta las manos
    pline(c, Math.round(hx), Math.round(hy), x + dir * 5, y - 11, 1, WOOD.d);
  }
  // detonador (x, y = el suelo); down: émbolo hundido
  function drawDetonator(c, x, y, down) {
    x = Math.round(x); y = Math.round(y);
    const py = down ? y - 9 : y - 14;
    rect(c, x - 1, py, 3, y - 6 - py, OUTLINE); px(c, x, py + 1, STEEL.m);
    rect(c, x - 4, py - 1, 9, 3, OUTLINE); rect(c, x - 3, py, 7, 1, STEEL.l);
    rect(c, x - 5, y - 7, 11, 8, OUTLINE); rect(c, x - 4, y - 6, 9, 6, YEL.m); rect(c, x - 4, y - 6, 9, 1, YEL.l);
    for (let i = 0; i < 3; i++) px(c, x - 3 + i * 3, y - 3, OUTLINE), px(c, x - 2 + i * 3, y - 2, OUTLINE);   // franjas
    rect(c, x - 4, y - 1, 9, 1, YEL.d);
  }
  // bandera de la obra (x, y = base del mástil)
  function drawFlag(c, x, y, T, s = 1) {
    x = Math.round(x); y = Math.round(y);
    rect(c, x - 1, y - 22, 3, 23, OUTLINE); rect(c, x, y - 21, 1, 21, STEEL.l); rect(c, x - 1, y - 24, 3, 3, YEL.m);
    for (let i = 0; i < 11; i++) {
      const w = Math.round(Math.sin(T * 0.25 - i * 0.6) * 1.2), h = Math.max(1, 7 - Math.round(i * 0.55));
      const xx = x + s * (1 + i), yy = y - 21 + w + (7 - h >> 1);
      rect(c, xx, yy - 1, 1, h + 2, OUTLINE); rect(c, xx, yy, 1, h, i % 4 < 2 ? '#e8343c' : '#ff6a4a');
      if (i > 2 && i < 7) px(c, xx, yy + (h >> 1), YEL.l);
    }
  }
  // emblema: ladrillo con martillo cruzado
  function emblem(c, x, y) {
    x = Math.round(x); y = Math.round(y);
    drawBlock(c, x - 4, y + 3, 11, 7);
    pline(c, x - 4, y + 9, x + 6, y - 1, 2, OUTLINE); pline(c, x - 4, y + 9, x + 6, y - 1, 1, WOOD.m);
    rect(c, x + 3, y - 3, 6, 4, OUTLINE); rect(c, x + 4, y - 2, 4, 2, STEEL.m); px(c, x + 4, y - 2, STEEL.l);
  }

  const fxp = (g, x, y, vx, vy, col, life = 22, size = 1) => g.fx.push({ kind: 'part', ptype: 'spark', x, y, vx, vy, t: 0, life, size, col });
  // cascotes que saltan (trocitos de ladrillo y piedra)
  const rubble = (g, x, y, n, sp = 1.6, dir = 0) => {
    for (let i = 0; i < n; i++) {
      const a = dir ? -Math.PI / 2 + dir * (0.4 + 0.7 * ((i * 37) % 11) / 10) : -Math.PI * (0.12 + 0.76 * ((i * 37) % 17) / 16);
      const s = sp * (0.6 + ((i * 13) % 7) / 10);
      fxp(g, x + ((i * 5) % 7) - 3, y, Math.cos(a) * s, Math.sin(a) * s, [BR.m, BR.d, '#9a9cb0', BR.l][i % 4], 20 + (i % 4) * 5, 1 + (i % 3 === 0));
    }
  };
  const lift = (p, j) => { for (const k of ['hip', 'neck', 'head', 'fh', 'bh', 'ff', 'bf']) p[k][1] -= j; };
  const handW = f => { const p = f._pose; return p ? [f.x + f.dir * p.fh[0], f.y + p.fh[1]] : [f.x + f.dir * 8, f.y - 14]; };

  // ---------- obras en la arena ----------
  // BLOQUE DESDE LA GRÚA: cae del cielo con su sombra en el suelo (avisa dónde va a caer)
  PROJ_DRAW.brickDrop = (c, pr, frame) => {
    const x = Math.round(pr.x), y = Math.round(pr.y), sy = pr.landY != null && pr.landY < 9000 ? pr.landY : null;
    if (sy != null && sy - pr.y > 4) {                                             // sombra en su suelo, que crece al acercarse
      const k = Math.max(0, 1 - (sy - pr.y) / 150), w = Math.round(3 + k * 5);
      rect(c, x - w, Math.round(sy) - 1, w * 2 + 1, 2, '#000000', 0.25 + k * 0.3);
    }
    rect(c, x, y - 18, 1, 8, '#c8b088'); px(c, x - 1, y - 11, '#c8b088'); px(c, x + 1, y - 10, '#c8b088');   // la cuerda rota de la grúa
    drawBlock(c, x - 5, y - 8, 10, 8);
    if (pr.vy > 4) { px(c, x - 6, y - 12, '#ffffff', 0.6); px(c, x + 6, y - 14, '#ffffff', 0.6); }          // rayitas de velocidad
  };
  PROJ_END.brickDrop = (g, pr) => {                                                // ¡crac! se hace cascotes
    rubble(g, pr.x, pr.y - 3, 10, 1.6); g.burst(pr.x, pr.y, 4, 'dust'); Sfx.brick();
    g.shake = Math.max(g.shake, 2);
  };
  // andamio colgante: tablón con barandilla, colgado de dos cuerdas que suben fuera de la pantalla
  PLAT_DRAW.scaffold = (c, p, frame) => {
    const x1 = Math.round(p.x1), x2 = Math.round(p.x2), y = Math.round(p.y), w = x2 - x1;
    if (p.life < 50 && (frame >> 2) % 2) return;
    withAlpha(c, Math.min(1, p.t / 4 + 0.25), () => {
      for (const x of [x1 + 2, x2 - 3]) { rect(c, x, y - 400, 1, 389, '#c8b088'); if (((y + frame) >> 1) % 6 === 0 && p.y !== p.ty) px(c, x, y - 14, '#ffffff'); }   // cuerdas
      for (const x of [x1 + 1, x2 - 4]) { rect(c, x - 1, y - 12, 5, 13, OUTLINE); rect(c, x, y - 11, 3, 11, STEEL.m); rect(c, x, y - 11, 1, 11, STEEL.l); }   // postes
      rect(c, x1, y - 13, w, 3, OUTLINE); rect(c, x1 + 1, y - 12, w - 2, 1, YEL.m);                 // barandilla
      rect(c, x1 + 1, y - 7, w - 2, 2, OUTLINE); rect(c, x1 + 2, y - 7, w - 4, 1, STEEL.l);
      rect(c, x1 - 1, y - 1, w + 2, 5, OUTLINE); rect(c, x1, y, w, 3, WOOD.m); rect(c, x1, y, w, 1, WOOD.l); rect(c, x1, y + 2, w, 1, WOOD.d);   // tablón
      for (let x = x1 + 5; x < x2 - 3; x += 8) px(c, x, y + 1, WOOD.d);
      for (let x = x1; x < x2; x += 4) { rect(c, x, y + 4, 2, 1, YEL.m); rect(c, x + 2, y + 4, 2, 1, OUTLINE); }   // franja de aviso
    });
  };
  PLAT_DRAW.scaffold.end = (g, p) => {                                              // se suelta: caen tablones
    for (let i = 0; i < 8; i++) fxp(g, p.x1 + i * (p.x2 - p.x1) / 7, p.y, (i - 3.5) * 0.25, 0.5 + (i % 3) * 0.3, i % 2 ? WOOD.m : STEEL.m, 26, 2);
    Sfx.brick();
  };
  // grieta en el suelo (¡DEMOLICIÓN!): solo decora
  ZONE_DRAW.crack = (c, z) => {
    const cx = Math.round((z.x1 + z.x2) / 2), y = Math.round(z.y), a = Math.min(1, z.life / 40);
    withAlpha(c, a, () => {
      const segs = [[0, 0, -6, 1], [-6, 1, -11, 0], [-11, 0, -16, 2], [0, 0, 5, 2], [5, 2, 10, 1], [10, 1, 15, 2], [-6, 1, -8, 3], [5, 2, 7, 4]];
      for (const [x0, y0, x1, y1] of segs) pline(c, cx + x0, y + y0, cx + x1, y + y1, 1, OUTLINE);
      rect(c, cx - 2, y - 1, 5, 2, OUTLINE); px(c, cx - 1, y - 2, '#9a9cb0'); px(c, cx + 2, y - 2, '#6a6c84');
    });
  };

  defineTinyStyle('constructor', {
    role: 'Constructor · Trabajador',
    desc: 'TinyME de obra: la grúa le lanza bloques, embiste con la carretilla, sube en andamio y entierra a martillazos.',
    stats: { weight: 104, hw: 6, hh: 24, walk: 2.3, airSpd: 2.0, aAcc: 0.2, jumpV: 6.3, djumpV: 5.9, fastFall: 6.9, grav: 0.31 },
    runRate: 0.38,
    bust: { k: 2, y: -28, h: 18, dx: 1 },
    selectH: 40,
    tagGap: 12,
    emblem,
    handProp: true,          // el martillo: se guarda mientras lleva un objeto en la mano
    rest: { hip: [0, -8], neck: [0, -15], head: [0, -21], fh: [6, -11], bh: [-5, -11], ff: [4, 0], bf: [-4, 0] },
    poses: {
      // Reposo: apoyado en su martillo; a ratos mide algo con los dedos o se seca la frente
      idle(p, f, T) {
        const t = T % 320, b = Math.sin(T * 0.06) > 0.4 ? 1 : 0;
        p.fh = [8, -11 + b]; p.bh = [-5, -11 + b];
        if (t >= 90 && t < 170) {                                                   // mide con los dedos (pulgar e índice)
          const k = ((t - 90) >> 4) % 3; p.fh = [11, -17]; p.bh = [11 - 3 - k * 2, -17]; p.head[0] += 1; p.head[1] += 1;
        } else if (t >= 200 && t < 250) {                                           // se seca la frente
          const k = ((t - 200) >> 3) % 2; p.bh = [2 + k, -22]; p.head[1] += 1;
        }
        p.head[1] += b; p.neck[1] += b;
      },
      // Correr: con el martillo al hombro
      run(p, f, ph) {
        const s = Math.sin(ph), c = Math.cos(ph);
        p.ff = [Math.round(6 * s), -Math.max(0, Math.round(3 * c))];
        p.bf = [Math.round(-6 * s), -Math.max(0, Math.round(-3 * c))];
        p.neck[0] += 1; p.head[0] += 2;
        p.fh = [3, -16]; p.bh = [4 - Math.round(4 * s), -12 + Math.round(c)];
        return true;
      },
      air(p, f, vy) {
        if (vy < -1) { p.ff = [3, -5]; p.bf = [-3, -3]; p.fh = [6, -25]; p.bh = [-7, -18]; }
        else if (vy < 1.5) { p.ff = [4, -4]; p.bf = [-4, -3]; p.fh = [9, -19]; p.bh = [-8, -15]; }
        else { p.ff = [3, -1]; p.bf = [-4, -2]; p.fh = [8, -21]; p.bh = [-7, -17]; }
        return true;
      },
      crouch(p) { p.fh = [9, p.neck[1] + 6]; p.bh = [4, p.neck[1] + 6]; },
      shield(p) { p.fh = [p.head[0] + 5, p.head[1] + 5]; p.bh = [p.head[0] + 4, p.head[1] + 7]; },
      hurt(p) { p.head[0] -= 1; p.ff = [6, -4]; },
      hold(p) { p.fh = [11, -15]; p.bh = [9, -13]; },
      // Selección: lanza el martillo dando vueltas y lo atrapa; luego mide con los dedos
      select(p, f, T) {
        const t = T % 260;
        if (t < 60) { const k = t < 30 ? t / 30 : 1 - (t - 30) / 30; p.fh = [8, -16 - Math.round(k * 8)]; p.bh = [-5, -12]; p.head[1] -= Math.round(k * 1); }
        else if (t < 140) { const k = ((t - 60) >> 4) % 3; p.fh = [11, -17]; p.bh = [8 - k * 2, -17]; p.head[0] += 1; p.head[1] += 1; }
        else if (t < 200) { p.fh = [8, -11]; p.bh = [-5, -11]; }
        else { const k = (t >> 3) % 2; p.fh = [8, -11]; p.bh = [3, -20 - k]; p.head[1] += 1; }     // ¡bien hecho! (pulgar arriba)
        return true;
      },
      // VS: apunta al rival con el martillo
      taunt(p, f, T) {
        const t = T % 90;
        if (t < 50) { p.fh = [14, -18]; p.bh = [-5, -12]; p.neck[0] += 1; p.head[0] += 1; }
        else { const k = (t >> 2) % 2; p.fh = [9, -14 + k * 3]; p.bh = [7, -12]; }           // golpecitos en la palma
        return true;
      },
      // Victoria: martillo en alto, firme
      win(p, f, T) {
        const t = T % 110, j = t < 20 ? Math.round(Math.sin(t / 20 * Math.PI) * 4) : 0;
        lift(p, j);
        p.fh = [5, -31 - j]; p.bh = [-6, -14 - j];
        return true;
      },
      // Derrota: sentado sobre un ladrillo, cabizbajo
      lose(p, f, T) {
        crouchPose(p, 6); p.ff = [6, -1]; p.bf = [-2, -1];
        const k = (T >> 5) % 2; p.fh = [5, -10]; p.bh = [3, -10 + k]; p.head[1] += 3; p.head[0] += 2;
        return true;
      },
    },

    moves: {
      // golpes normales: el martillo
      jab:    { s: 3, a: 2, e: 8,  hit: [{ box: [4, -18, 14, 9], d: 3, b: 2.0, g: 0.8, ang: 40 }], pose: { fh: [12, -14], wind: [4, -21] } },
      ftilt:  { s: 6, a: 4, e: 15, hit: [{ box: [4, -21, 21, 12], d: 8, b: 2.6, g: 4.4, ang: 38 }], pose: { fh: [15, -14], bh: [-4, -12], wind: [-5, -25], lean: 2 } },
      utilt:  { s: 5, a: 5, e: 13, hit: [{ box: [-12, -40, 26, 22], d: 7, b: 3.0, g: 3.8, ang: 88 }], pose: { fh: [3, -33], upper: true } },
      dtilt:  { s: 4, a: 3, e: 11, hit: [{ box: [4, -7, 19, 7], d: 6, b: 2.2, g: 3.0, ang: 25 }], pose: { fh: [15, -3], crouch: true } },
      dash:   { s: 5, a: 8, e: 16, hit: [{ box: [4, -16, 17, 13], d: 9, b: 3.0, g: 4.4, ang: 40 }],
                pose(p, f, k, t) { if (t < 5) { crouchPose(p, 3); p.fh = [-3, -22]; return; } crouchPose(p, 3); p.neck[0] += 3; p.head[0] += 4; p.fh = [15, -11]; p.bh = [-7, -11]; p.ff = [7, 0]; p.bf = [-8, -2]; },
                onFrame(f, t, g) { if (t < 13) f.vx = f.dir * (t < 5 ? 2.2 : 3.7); else f.vx *= 0.8; if (t > 5 && t < 13 && t % 2 && f.grounded) g.burst(f.x - f.dir * 4, f.y, 1, 'dust'); } },
      // mazo: gran golpe horizontal con chispas
      fsmash: { s: 13, a: 4, e: 23, smash: true, hit: [{ box: [5, -26, 26, 20], d: 16, b: 3.6, g: 9.8, ang: 38 }],
                pose: { fh: [17, -13], bh: [13, -12], wind: [-8, -30], bwind: [-6, -28], lean: 4 },
                onFrame(f, t, g) { if (t === 13) { Sfx.clank(); g.shake = Math.max(g.shake, 2); for (let i = 0; i < 5; i++) fxp(g, f.x + f.dir * 26, f.y - 16, f.dir * (0.5 + i * 0.3), -1 + i * 0.4, i % 2 ? '#ffffff' : YEL.l, 14); } } },
      // mazo hacia arriba
      usmash: { s: 10, a: 6, e: 22, smash: true, hit: [{ box: [-11, -52, 24, 32], d: 14, b: 3.6, g: 9.0, ang: 88 }], pose: { fh: [3, -35], both: true, upper: true, wind: [8, -6] },
                onFrame(f, t, g) { if (t === 10) Sfx.swing(); } },
      // ¡pum! el mazo contra el suelo: saltan cascotes a los dos lados
      dsmash: { s: 10, a: 4, e: 22, smash: true, hit: [{ box: [-29, -8, 58, 9], d: 13, b: 3.2, g: 8.4, ang: 30, away: true }],
                pose(p, f, k) { if (k < 0) { p.fh = [3, -31]; p.bh = [1, -29]; } else { crouchPose(p, 4); p.fh = [14, -2]; p.bh = [11, -3]; } },
                onFrame(f, t, g) { if (t === 10) { Sfx.slam(); Sfx.clank(); g.shake = Math.max(g.shake, 4); rubble(g, f.x + 16, f.y - 2, 7, 1.5, 1); rubble(g, f.x - 16, f.y - 2, 7, 1.5, -1); } } },
      nair:   { s: 4, a: 10, e: 10, air: true, land: 6, hit: [{ box: [-13, -25, 26, 25], d: 7, b: 2.6, g: 3.4, ang: 45, away: true }], pose: { spin: true, spinR: 10 } },
      fair:   { s: 7, a: 4, e: 14, air: true, land: 9, hit: [{ box: [4, -24, 19, 19], d: 11, b: 3.0, g: 5.4, ang: 45 }], pose: { fh: [14, -9], bh: [-6, -16], wind: [2, -33], lean: 3 } },
      bair:   { s: 6, a: 4, e: 14, air: true, land: 9, hit: [{ box: [-24, -18, 18, 12], d: 11, b: 3.0, g: 6.0, ang: 140 }], pose: { fh: [-14, -16], bh: [5, -14] } },
      uair:   { s: 5, a: 5, e: 12, air: true, land: 7, hit: [{ box: [-10, -44, 20, 18], d: 8, b: 2.9, g: 4.6, ang: 85 }], pose: { fh: [2, -33], upper: true } },
      dair:   { s: 8, a: 5, e: 17, air: true, land: 12, hit: [{ box: [-7, -6, 14, 13], d: 10, b: 2.4, g: 4.6, ang: -76 }], pose: { fh: [4, 3], bh: [-7, -18], ff: [3, -3], bf: [-3, -4] } },

      // ===== ESPECIALES (rápidos y sencillos) =====
      // BLOQUE DESDE LA GRÚA: silba a la grúa y un bloque cae del cielo delante de él (mantén ESPECIAL
      // para que caiga más lejos; en el suelo se ve dónde). Golpea hacia abajo: en el aire, hunde.
      nspc:   { s: 8, a: 1, e: 20, air: true, land: 6, special: true, chargeSpc: true, maxCharge: 40, hit: [],
                pose(p, f, k, t) {
                  if (t < 8) { p.fh = [5, -31]; p.bh = [-2, -19]; p.head[1] -= 1; return; }      // llama a la grúa, mano en alto
                  p.fh = [15, -16]; p.bh = [-5, -12]; p.neck[0] += 1; p.head[0] += 1;           // ¡ahí!
                },
                onStart(f) { if (!f.grounded) f.vy = Math.min(f.vy, 1); },
                onFrame(f, t, g) {
                  f.vx *= 0.7; if (!f.grounded) f.vy = Math.min(f.vy, 1.2);
                  if (t === 2) Sfx.whistle();
                  if (t !== 8) return;
                  const k = Math.min(1, f.charge / 40);
                  g.spawnProjectile(f, { kind: 'brickDrop', x: Math.round(44 + k * 76), y: -150, vx: 0, vy: 3, grav: 0.34, life: 140, r: 5, max: 1, silent: true, quiet: true,
                    h: { d: 11, b: 2.6, g: 5.0, ang: -72 } });
                  const pr = g.projectiles[g.projectiles.length - 1], s = surfaceBelow(pr.x, f.y - 2);
                  pr.landY = s && s.y - f.y < 200 ? s.y : 9999;                               // cae hasta el suelo que él señaló
                  Sfx.creak(0.5);
                },
                draw(c, f, t) {                                                         // dónde va a caer (mientras apunta)
                  if (t >= 10) return;
                  const k = Math.min(1, f.charge / 40), tx = Math.round(f.x + f.dir * (44 + k * 76)), s = surfaceBelow(tx, f.y - 2);
                  if (!s || s.y - f.y > 200) return;
                  const y = Math.round(s.y), b = (f.t >> 2) % 2;
                  for (const d of [-1, 1]) { pline(c, tx + d * (4 + b), y - 3, tx + d * (2 + b), y - 1, 1, YEL.m); }
                  rect(c, tx - 3, y, 7, 1, YEL.m, 0.7); px(c, tx, y - 2, '#ffffff');
                } },
      // CARRETILLA: embiste; al chocar, los ladrillos se desparraman
      sspc:   { s: 6, a: 26, e: 14, air: true, land: 8, special: true, keepVel: true,
                hit: [{ box: [8, -15, 18, 15], d: 8, b: 3.0, g: 5.0, ang: 40, on: [6, 32] }],
                pose(p, f, k, t) {
                  crouchPose(p, 2); p.neck[0] += 3; p.head[0] += 4; p.fh = [9, -9]; p.bh = [7, -8];
                  if (t >= 6 && !f._spill) { const s = Math.sin(t * 0.8); p.ff = [Math.round(5 * s), -Math.max(0, Math.round(2 * Math.cos(t * 0.8)))]; p.bf = [Math.round(-5 * s), 0]; }
                },
                onStart(f) { f.sideUsed = true; f._spill = 0; },
                onFrame(f, t, g) {
                  if (t < 6) { f.vx *= 0.7; if (!f.grounded) f.vy = Math.min(f.vy, 0.6); return; }
                  if (!f._spill && (f.landedHit || t === 32)) {                              // ¡choque! los ladrillos salen volando
                    f._spill = t; f.vx *= 0.3; Sfx.brick(); Sfx.hit(4);
                    rubble(g, f.x + f.dir * 16, f.y - 14, 12, 2.0, f.dir);
                  }
                  if (!f._spill) { f.vx = f.dir * 3.7; if (!f.grounded) f.vy = Math.min(f.vy, 1.2); if (t % 8 === 6) Sfx.squeak(); if (f.grounded && t % 3 === 0) g.burst(f.x + f.dir * 19, f.y, 1, 'dust'); }
                  else f.vx *= 0.75;
                },
                draw(c, f, t) { const [hx, hy] = handW(f); drawBarrow(c, f.x, f.y, f.dir, hx, hy, t, f._spill ? t - f._spill + 1 : 0); } },
      // ANDAMIO: un andamio colgante lo sube rápido y queda unos segundos como plataforma para todos
      // (uno cada 5 s; sin andamio, solo un salto con el martillo en alto)
      uspc:   { s: 5, a: 16, e: 10, air: true, land: 10, special: true, keepVel: true, after: 'helpless', recovery: true,
                hit: [{ box: [-9, -40, 18, 15], d: 6, b: 2.8, g: 4.0, ang: 85, on: [5, 14] }],
                pose(p, f, k, t) {
                  if (t < 5) { crouchPose(p, 3); p.fh = [5, -20]; p.bh = [-5, -18]; return; }
                  if (f._scaf) { p.fh = [4, -33]; p.bh = [-4, -22]; p.head[1] -= 1; }            // agarrado a la cuerda, martillo arriba
                  else { p.fh = [6, -31]; p.bh = [-6, -24]; p.ff = [3, -5]; p.bf = [-3, -3]; }
                },
                onStart(f) { f.upUsed = true; f._scaf = 0; },
                onFrame(f, t, g) {
                  if (t < 5) { f.vx *= 0.6; if (!f.grounded) f.vy = Math.min(f.vy, 0.3); return; }
                  if (t === 5) {
                    if (g.frame - (f.scafF ?? -99999) >= 300) {
                      f.scafF = g.frame; f._scaf = 1;
                      const y = f.y, M = STAGE.main; let ty = y - 74;
                      if (f.x + f.S.hw > M.x1 && f.x - f.S.hw < M.x2 && y > M.y + 1) ty = Math.max(ty, M.bottom + f.S.hh + 2);   // debajo del escenario: tope en el techo
                      const p = g.addPlat(f, { kind: 'scaffold', x1: Math.round(f.x) - 15, x2: Math.round(f.x) + 15, y, ty, rise: 5.5, life: 330, max: 1 });
                      f.grounded = true; f.plat = p; f.vy = 0; f.vx = 0;
                      Sfx.creak(0.8); Sfx.whoosh();
                    } else { f.grounded = false; f.plat = null; f.vy = -7.4; f.vx = f.dir * 1.2; Sfx.jump(); }
                  }
                  if (f._scaf) f.vx = 0; else if (t > 5) f.vx = clamp(f.vx + f.inp.mx * 0.12, -2.4, 2.4);
                } },
      // MARTILLAZO: en el suelo saltan cascotes a ambos lados; en el aire cae con el martillo y entierra
      dspc:   { s: 6, a: 70, e: 6, air: true, land: 0, special: true, keepVel: true, landTo: 'dspcLand',
                hit: [{ box: [-8, -6, 16, 14], d: 9, b: 2.2, g: 3.4, ang: -80, bury: 40, on: [8, 76] }],
                pose(p, f, k, t) {
                  if (t < 6) { crouchPose(p, 1); p.fh = [2, -33]; p.bh = [-2, -31]; return; }
                  p.fh = [5, 2]; p.bh = [2, 1]; p.ff = [4, -6]; p.bf = [-4, -5]; p.neck[0] += 1;
                },
                onStart(f) { f.wasGrounded = f.grounded; },
                onFrame(f, t, g) {
                  if (t < 6) { f.vx *= 0.7; if (!f.grounded) f.vy = Math.min(f.vy, 0.3); }
                  if (t === 6) { f.grounded = false; f.plat = null; f.vy = f.wasGrounded ? -3.2 : 1.5; f.vx = f.dir * (f.wasGrounded ? 0.6 : 0.4); Sfx.whoosh(); }
                  if (t > 6) { f.vy = Math.min(f.vy + (f.wasGrounded ? 0 : 0.6), 9); f.vx *= 0.95; }
                } },
      dspcLand: { s: 1, a: 4, e: 20, special: true, hit: [{ box: [-32, -9, 64, 10], d: 8, b: 3.0, g: 4.2, ang: 65, away: true }],
                  pose(p) { crouchPose(p, 5); p.fh = [12, 0]; p.bh = [9, -1]; p.neck[0] += 2; p.head[0] += 3; },
                  onStart(f, g) {
                    g.shake = Math.max(g.shake, 6); Sfx.slam(); Sfx.clank();
                    rubble(g, f.x + 14, f.y - 2, 7, 1.7, 1); rubble(g, f.x - 14, f.y - 2, 7, 1.7, -1);
                    g.burst(f.x + 20, f.y, 5, 'dust'); g.burst(f.x - 20, f.y, 5, 'dust');
                  } },

      // ===== ATAQUES RUBÍ (ver ruby.js) =====
      // Comeback — ¡DEMOLICIÓN!: mazo enorme de arriba abajo que agrieta el suelo.
      // Si falla, el mazo queda clavado un instante y tiene que arrancarlo.
      rubyCb: { s: 14, a: 4, e: 30, special: true, keepVel: true, rubyName: '¡DEMOLICIÓN!', aiRange: [0, 40],
                hit: [{ box: [2, -40, 30, 40], d: 25, b: 4.6, g: 9.2, ang: 80 }],
                pose(p, f, k, t) {
                  if (t < 14) { crouchPose(p, 1); p.fh = [-4, -35]; p.bh = [-2, -33]; p.neck[0] -= 1; p.head[0] -= 2; return; }   // el mazo, atrás en alto
                  if (t < 18) { crouchPose(p, 4); p.fh = [15, -4]; p.bh = [12, -3]; p.neck[0] += 3; p.head[0] += 4; return; }
                  if (f.landedHit) { if (t < 26) { crouchPose(p, 3); p.fh = [15, -4]; p.bh = [12, -3]; } else { p.fh = [3, -16]; p.bh = [-3, -14]; } return; }
                  if (t < 40) { const j = (t >> 2) % 2; crouchPose(p, 4); p.fh = [14 - j, -4]; p.bh = [11 - j, -3]; p.neck[0] -= 1 + j; p.head[0] -= 2 + j; p.ff = [6, 0]; p.bf = [-6 - j, 0]; return; }   // ¡atascado! tira y tira
                  p.fh = [2, -30]; p.bh = [-4, -27]; p.neck[0] -= 2; p.head[0] -= 3;                // ¡lo arranca!
                },
                onFrame(f, t, g) {
                  f.vx *= 0.7;
                  if (t === 12) Sfx.swing();
                  if (t === 16) {                                                         // ¡PUM! el suelo se agrieta
                    const x = f.x + f.dir * 26, s = f.grounded && f.plat ? f.plat : surfaceBelow(x, f.y - 2);
                    g.shake = Math.max(g.shake, f.landedHit ? 10 : 7); Sfx.slam(); Sfx.clank();
                    if (s && Math.abs(s.y - f.y) < 30) g.addZone(f, { kind: 'crack', x1: Math.max(s.x1, x - 16), x2: Math.min(s.x2, x + 16), y: s.y, plat: s, life: 240, max: 1 });
                    rubble(g, x, f.y - 2, 12, 2.0); g.burst(x - 8, f.y, 5, 'dust'); g.burst(x + 8, f.y, 5, 'dust');
                  }
                  if (!f.landedHit && t >= 20 && t < 40 && t % 6 === 2) { Sfx.creak(0.5); g.burst(f.x + f.dir * 26, f.y, 2, 'dust'); }
                  if (!f.landedHit && t === 40) { Sfx.whoosh(); rubble(g, f.x + f.dir * 26, f.y - 2, 6, 1.4); }
                } },
      // Ultimate — ¡OBRA EXPRÉS!: martillazo; si acierta, empieza la técnica (ultimates.js)
      rubyUlt: { s: 10, a: 5, e: 20, special: true, keepVel: true, rubyName: 'OBRA EXPRÉS', aiRange: [0, 40],
                 hit: [{ box: [4, -28, 24, 26], ult: true, d: 0, b: 0, g: 0, ang: 40 }],
                 pose: { fh: [16, -10], bh: [-5, -12], wind: [-4, -31], lean: 3 },
                 onFrame(f, t, g) { f.vx *= 0.7; if (t === 9) Sfx.swing(); if (t === 13 && !f.landedHit) { Sfx.clank(); for (let i = 0; i < 4; i++) fxp(g, f.x + f.dir * 24, f.y - 10, f.dir * (0.4 + i * 0.3), -0.8 + i * 0.3, YEL.l, 12); } } },
      // posturas de la cinemática del Ultimate (no se usan en la pelea)
      ultHammer: { s: 1, a: 1, e: 1, hit: [],
                   pose(p, f) { const k = f._ultK || 0; crouchPose(p, 1); p.fh = k ? [13, -9] : [7, -27]; p.bh = [-5, -12]; p.neck[0] += 1; p.head[0] += 1; } },
      ultJump:   { s: 1, a: 1, e: 1, hit: [],
                   pose(p) { p.ff = [3, -5]; p.bf = [-3, -3]; p.fh = [7, -24]; p.bh = [-7, -20]; } },
      ultFlag:   { s: 1, a: 1, e: 1, hit: [],
                   pose(p, f) { const k = f._ultK || 0; p.fh = [9, -23 + k * 8]; p.bh = [7, -21 + k * 8]; p.neck[0] += 1; } },
      ultPush:   { s: 1, a: 1, e: 1, hit: [],
                   pose(p, f) { const k = f._ultK || 0; crouchPose(p, 3 + k * 2); p.fh = [7, -16 + k * 5]; p.bh = [5, -16 + k * 5]; p.head[0] += 1; } },
    },
  });

  // ------------------------------------------------------------
  //  Dibujo: el TinyME de siempre + su martillo (o el mazo)
  // ------------------------------------------------------------
  const ch = CHARACTERS.tinyme_constructor;
  ch.art = { drawHammer, drawBlock, drawFlag, drawDetonator, BR, YEL, STEEL, WOOD };
  const NO_HAMMER = new Set(['sspc', 'grab', 'pummel', 'fthrow', 'bthrow', 'uthrow', 'dthrow', 'ultFlag', 'ultPush']);
  const BIG = new Set(['fsmash', 'usmash', 'dsmash', 'rubyCb']);
  ch.draw = (s, f, p, A, frame) => {
    const st = f.st, mine = ownPropVisible(f), T = f.animT || 0;
    const idle = mine && ((st === 'ground' && Math.abs(f.vx) <= 0.4 && !(f.inp && f.inp.my > 0.6)) || st === 'burla' || (st === 'select' && (T % 260) >= 60 && (T % 260) < 200));
    if (idle) {                                                                      // el martillo, de pie en el suelo (apoyado)
      const b = A([8, -10]); drawHammer(s, b[0], b[1] - 1, 0, 1);
    }
    if (mine && st === 'lose') { const b = A([11, -1]); drawHammer(s, b[0] - 4, b[1], 1, 0); }   // tirado en el suelo
    tinyDraw(s, f, p, A);
    if (!mine || idle || st === 'lose' || st === 'grabbed' || st === 'hitstun' || st === 'hold' || st === 'shield') return;
    if (st === 'attack' && NO_HAMMER.has(f.moveName)) return;
    const big = st === 'attack' && BIG.has(f.moveName);
    const h = A(p.fh), n = A(p.neck);
    const flip = A([1, 0])[0] < A([0, 0])[0] ? -1 : 1;                               // direcciones fijas: según hacia dónde mira el sprite
    let dx, dy;
    if (st === 'select') { const a = (T % 260) < 60 ? T * 0.35 : -1.2; dx = Math.cos(a) * flip; dy = Math.sin(a); }   // el martillo dando vueltas
    else if (st === 'ground') { dx = -0.75 * flip; dy = -0.66; }                    // corriendo: al hombro
    else {
      const ax = h[0] - n[0], ay = h[1] - n[1], L = Math.hypot(ax, ay) || 1, k = st === 'attack' ? 0.9 : 0.45;
      dx = ax / L * k + 0.6 * flip * (1 - k); dy = ay / L * k - 0.8 * (1 - k);
    }
    drawHammer(s, h[0], h[1], dx, dy, big ? 1 : 0);
  };

  // ------------------------------------------------------------
  //  Escena de selección: OBRA EN CONSTRUCCIÓN al atardecer (grúa, andamios, ladrillos)
  // ------------------------------------------------------------
  ch.scene = {
    base(c, W, H, gy) {
      const fy = gy - 4;
      sceneGrad(c, 0, 0, W, fy, ['#2a2a5a', '#4a3a70', '#8a4a6a', '#d0685a', '#f0985a', '#ffc87a']);
      // ciudad lejana
      for (let x = 0, i = 0; x < W; i++) { const bw = 6 + (i * 7) % 7, bh = 10 + (i * 11) % 18; rect(c, x, fy - bh, bw, bh, '#5a3a5a'); if (bh > 16) px(c, x + 2, fy - bh + 4, '#ffd34a'); x += bw; }
      // edificio a medio hacer con andamio (a la izquierda)
      const bx = Math.round(W * 0.08), bw = Math.min(46, Math.round(W * 0.3)), top = Math.round(fy * 0.34);
      for (let y = fy - 8, r = 0; y >= top; y -= 8, r++) for (let x = bx, k = 0; x + 10 <= bx + bw; x += 10, k++) {
        if (r > 3 && k > 2 - (r - 4)) continue;                                       // aún sin terminar arriba
        drawBlock(c, x, y, 10, 8, r > 0 && (r + k) % 2 ? 1 : 0);
      }
      for (const x of [bx - 4, bx + bw + 2]) { rect(c, x, top - 4, 2, fy - top + 4, STEEL.d); rect(c, x, top - 4, 1, fy - top + 4, STEEL.m); }
      for (let y = top + 4; y < fy; y += 16) { rect(c, bx - 6, y, bw + 10, 2, WOOD.d); rect(c, bx - 6, y, bw + 10, 1, WOOD.m); }
      // la grúa (a la derecha)
      const cx = Math.min(W - 16, Math.round(W * 0.78)), ctop = 10;
      for (let y = ctop; y < fy; y++) { rect(c, cx - 3, y, 1, 1, YEL.d); rect(c, cx + 3, y, 1, 1, YEL.d); if ((y - ctop) % 6 === 0) rect(c, cx - 3, y, 7, 1, YEL.m); else if ((y - ctop) % 6 === 3) px(c, cx, y, YEL.m); }
      rect(c, Math.round(W * 0.3), ctop, cx - Math.round(W * 0.3) + 14, 3, YEL.m); rect(c, Math.round(W * 0.3), ctop, cx - Math.round(W * 0.3) + 14, 1, YEL.l);
      for (let x = Math.round(W * 0.3); x < cx; x += 4) px(c, x + 2, ctop + 3, YEL.d);
      rect(c, cx + 7, ctop + 3, 7, 6, '#5d6080'); rect(c, cx - 4, ctop - 6, 9, 6, YEL.d); rect(c, cx - 3, ctop - 5, 3, 3, GLASS.m);
      // pila de ladrillos, conos y cinta de aviso
      for (let i = 0; i < 3; i++) for (let j = 0; j < 3 - i; j++) drawBlock(c, cx - 30 + j * 10 + i * 5, fy - 8 - i * 8, 10, 8);
      for (const x of [Math.round(W * 0.42), Math.round(W * 0.6)]) {
        rect(c, x - 3, fy - 1, 7, 2, OUTLINE); rect(c, x - 2, fy - 7, 5, 6, '#ff7a2a'); rect(c, x - 1, fy - 9, 3, 2, '#ff7a2a'); rect(c, x - 2, fy - 5, 5, 1, '#ffffff');
      }
      for (let x = 0; x < W; x += 4) { rect(c, x, fy - 15, 2, 2, YEL.m); rect(c, x + 2, fy - 15, 2, 2, OUTLINE); }
      // suelo de tierra apisonada
      rect(c, 0, fy, W, 1, '#2a1a14');
      sceneGrad(c, 0, fy + 1, W, H - fy - 1, ['#9a7a56', '#8a6a4a', '#7a5c40', '#6a4e36']);
      for (let i = 0; i < 18; i++) { const x = (i * 37 + 5) % W, y = fy + 3 + (i * 7) % Math.max(1, H - fy - 4); px(c, x, y, i % 3 ? '#6a4e36' : '#b09070'); }
    },
    anim(c, W, H, gy, T) {
      const fy = gy - 4, cx = Math.min(W - 16, Math.round(W * 0.78)), ctop = 10;
      // el gancho de la grúa balanceándose con un bloque
      const hx = Math.round(W * 0.48 + Math.sin(T * 0.03) * 6), hy = ctop + 26 + Math.round(Math.sin(T * 0.05) * 2);
      for (let y = ctop + 3; y < hy; y++) px(c, Math.round(W * 0.48 + Math.sin(T * 0.03) * 6 * (y - ctop) / (hy - ctop)), y, '#3a3a52');
      rect(c, hx - 1, hy, 3, 2, STEEL.d); drawBlock(c, hx - 5, hy + 2, 10, 8);
      // luz roja que parpadea en lo alto de la grúa
      if ((T >> 4) % 2) { px(c, cx, ctop - 8, '#ff4a4a'); px(c, cx, ctop - 7, '#ff9a9a'); }
      // chispas de soldadura en el andamio
      const bx = Math.round(W * 0.08), top = Math.round(fy * 0.34);
      if ((T % 60) < 18) for (let i = 0; i < 3; i++) { const k = ((T + i * 5) % 18) / 18; px(c, bx + 34 + Math.round(i * 2 * k), top + 16 + Math.round(k * 6 + i), i % 2 ? '#ffffff' : YEL.l); }
    },
    platform(c, cx, gy, T, W) {
      // un palé de madera bajo sus pies
      const w = Math.min(46, W - 8), x0 = Math.round(cx - w / 2);
      rect(c, x0, gy - 1, w, 3, WOOD.m); rect(c, x0, gy - 1, w, 1, WOOD.l); rect(c, x0, gy + 2, w, 1, WOOD.d);
      for (let x = x0 + 2; x < x0 + w - 2; x += 7) rect(c, x, gy - 1, 1, 3, WOOD.d);
    },
  };
})();
