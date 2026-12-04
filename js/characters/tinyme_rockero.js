'use strict';
// ============================================================
//  TinyME · ROCKERO — intenso y escandaloso (docs/TINYME.md §2-3)
//  Mueve la cabeza al ritmo y hace los cuernos. Juego de sonido: el Acorde (una onda que crece al
//  avanzar y se debilita con la distancia), la deslizada de rodillas que arrastra al rival, el salto
//  de escenario sobre un altavoz y el amplificador que retumba al ritmo y empuja a los cercanos.
//  RITMO: sus golpes pegan un poco más en el pulso (calculado con los frames de la partida, igual en
//  todas las pantallas). La utilería (guitarra, altavoz, amplificador) sale de la nada.
// ============================================================
(() => {
  const BEAT = 30;                                                     // un pulso cada 30 frames (120 por minuto)
  const beatOf = fr => ((fr % BEAT) + BEAT) % BEAT;
  const onBeat = fr => { const b = beatOf(fr); return b < 4 || b > BEAT - 3; };
  const nowF = T => (typeof game !== 'undefined' && game && game.frame != null ? game.frame : T);

  const GTR = { l: '#ff7a7a', m: '#e8343c', d: '#9a1a2a' };          // la guitarra: roja
  const WOOD = { l: '#e8b878', m: '#c8904e', d: '#8a5a2e' };
  const CHROME = { l: '#ffffff', m: '#c8ccd8', d: '#7a7e98' };
  const AMP = { l: '#4a4a66', m: '#2a2a3c', d: '#16161f' };
  const NEON = { c: '#5af0ff', p: '#c86aff', y: '#ffe14a', g: '#ffd34a' };
  const BOLT = '#ffe14a';

  // ---------- utilería ----------
  // GUITARRA ELÉCTRICA (en V), dibujada píxel a píxel en cualquier ángulo.
  // (ox, oy) = el punto u = grip del eje de la guitarra; (dx, dy) = hacia dónde apunta el mástil.
  // u: a lo largo (cuerpo de -7.5 a 1.5, mástil hasta 11.5, pala hasta 14.5); v: a lo ancho.
  const GW = 41, GH = 41, gMask = new Uint8Array(GW * GH);
  function gShape(u, v, vib) {
    const av = Math.abs(v), ru = Math.round(u);
    if (u >= -7.5 && u <= 1.5) {                                       // el cuerpo en V
      const w = 1.7 + (1.5 - u) * 0.5;
      if (av > w) return 0;
      if (u < -3.5 && av < (-3.5 - u) * 0.95) return 0;               // la muesca de la V
      if (u >= -1.5 && u <= -0.5 && av <= 1.3) return 5;              // pastilla
      if (u >= -3.4 && u <= -2.6 && av <= 1) return 6;                // puente
      if (av <= 0.5 && u > -2.6) return vib ? 7 : 6;                  // cuerdas
      if (u < -4.5 && av > w - 1.6 && av < w - 0.6) return 8;          // filete amarillo en las puntas
      return v < -w + 1.2 ? 1 : v > w - 1.2 ? 3 : 2;
    }
    if (u > 1.5 && u <= 11.5) {                                        // el mástil
      if (av > 0.9) return 0;
      if (ru === 5 || ru === 8) return 9;
      return v < 0 ? 10 : 12;
    }
    if (u > 11.5 && u <= 14.5) {                                       // la pala (en punta)
      if (av <= 1.4 - Math.max(0, u - 13) * 0.6) return 13;
      if (ru === 12 && av <= 2.2) return 6;                           // clavijas
    }
    return 0;
  }
  const G_COL = [null, GTR.l, GTR.m, GTR.d, null, '#1a1a26', CHROME.m, '#ffffff', BOLT, CHROME.l, WOOD.l, WOOD.m, WOOD.d, '#1a1a26'];
  function drawGuitar(c, ox, oy, dx, dy, grip = -4, vib = 0) {
    const L = Math.hypot(dx, dy) || 1; dx /= L; dy /= L;
    const ns = dx >= 0 ? 1 : -1, nx = -dy * ns, ny = dx * ns;           // (lado de la luz: siempre arriba)
    ox = Math.round(ox); oy = Math.round(oy);
    const cx = GW >> 1, cy = GH >> 1;
    gMask.fill(0);
    for (let j = 0; j < GH; j++) for (let i = 0; i < GW; i++) {
      const x = i - cx, y = j - cy, u = x * dx + y * dy + grip, v = x * nx + y * ny;
      gMask[j * GW + i] = gShape(u, v, vib);
    }
    for (let j = 1; j < GH - 1; j++) for (let i = 1; i < GW - 1; i++) {   // contorno
      const k = j * GW + i; if (gMask[k]) continue;
      if (gMask[k - 1] || gMask[k + 1] || gMask[k - GW] || gMask[k + GW]) rect(c, ox + i - cx, oy + j - cy, 1, 1, OUTLINE);
    }
    for (let j = 0; j < GH; j++) for (let i = 0; i < GW; i++) {
      const m = gMask[j * GW + i]; if (m && G_COL[m]) rect(c, ox + i - cx, oy + j - cy, 1, 1, G_COL[m]);
    }
  }
  // una nota musical (corchea) de 5x7
  function drawNote(c, x, y, col, a = 1) {
    x = Math.round(x); y = Math.round(y);
    withAlpha(c, a, () => {
      rect(c, x - 1, y + 3, 4, 4, OUTLINE); rect(c, x + 1, y - 1, 3, 6, OUTLINE); rect(c, x + 2, y - 1, 3, 3, OUTLINE);
      rect(c, x, y + 4, 2, 2, col); rect(c, x + 2, y, 1, 5, col); rect(c, x + 3, y, 1, 1, col); px(c, x + 3, y + 1, col);
    });
  }
  // un rayo (emblema y efectos)
  function drawBolt(c, x, y, s = 1) {
    x = Math.round(x); y = Math.round(y);
    const P = [[2, 0], [1, 1], [1, 2], [0, 3], [1, 3], [2, 3], [1, 4], [1, 5], [0, 6]];
    for (const [i, j] of P) rect(c, x + i * s - 1, y + j * s - 1, s + 2, s + 2, OUTLINE);
    for (const [i, j] of P) rect(c, x + i * s, y + j * s, s, s, BOLT);
  }
  // AMPLIFICADOR (x = centro, y = el suelo); pump: 0..1 (el cono empuja)
  function drawAmp(c, x, y, pump = 0, T = 0, big = 1) {
    x = Math.round(x); y = Math.round(y);
    const w = 15 * big, h = 14 * big, x0 = x - (w >> 1), y0 = y - h - (pump > 0.5 ? 1 : 0);
    rect(c, x0 - 1, y0 - 1, w + 2, h + 2, OUTLINE);
    rect(c, x0, y0, w, h, AMP.m); rect(c, x0, y0, w, 1, AMP.l); rect(c, x0, y0 + h - 1, w, 1, AMP.d);
    rect(c, x0 + 1, y0 + 1, w - 2, 3 * big, '#c8a86a'); rect(c, x0 + 1, y0 + 1, w - 2, 1, '#f0d898');       // panel de mandos
    for (let i = 0; i < 4; i++) px(c, x0 + 2 + i * Math.max(2, (w - 4) >> 2), y0 + 2, OUTLINE);
    px(c, x0 + w - 3, y0 + 2, (T >> 3) % 2 ? '#ff4a4a' : '#ff9a9a');                                        // piloto
    const gx = x0 + 1, gy = y0 + 1 + 3 * big + 1, gw = w - 2, gh = h - 3 * big - 3;
    rect(c, gx, gy, gw, gh, '#3a3a4e');                                                                   // rejilla
    for (let j = 0; j < gh; j += 2) for (let i = (j >> 1) % 2; i < gw; i += 2) px(c, gx + i, gy + j, '#2a2a38');
    const cxx = gx + (gw >> 1), cyy = gy + (gh >> 1), r = Math.max(2, Math.min(gw, gh) / 2 - 1 + pump);
    for (let dy = -Math.ceil(r); dy <= Math.ceil(r); dy++) { const ww = Math.round(Math.sqrt(Math.max(0, r * r - dy * dy))); rect(c, cxx - ww, cyy + dy, ww * 2 + 1, 1, '#1a1a26'); }
    rect(c, cxx - 1, cyy - 1, 2 + (pump > 0.5), 2 + (pump > 0.5), CHROME.d); px(c, cxx - 1, cyy - 1, CHROME.m);
    rect(c, x0 + 2, y0 + h - 3, 3 * big, 1, CHROME.m);                                                       // logo
    rect(c, x0 - 1, y, 3, 1, OUTLINE); rect(c, x0 + w - 2, y, 3, 1, OUTLINE);                                // patitas
  }
  // ondas de sonido: arcos (x, y = centro), hacia s (1/-1), de radio r
  function soundArc(c, x, y, r, s, col, a = 1, spread = 0.95) {
    if (r < 1) return;
    withAlpha(c, a, () => {
      const n = Math.max(6, Math.round(r * 2.2));
      for (let i = 0; i <= n; i++) {
        const ang = -spread + 2 * spread * i / n, xx = Math.round(x + s * Math.cos(ang) * r), yy = Math.round(y + Math.sin(ang) * r);
        rect(c, xx, yy, 1, 1, col);
      }
    });
  }
  // emblema: guitarra con rayo
  function emblem(c, x, y) {
    drawGuitar(c, x - 1, y + 3, 0.72, -0.7, -2);
    drawBolt(c, x + 4, y - 3);
  }

  const fxp = (g, x, y, vx, vy, col, life = 22, size = 1) => g.fx.push({ kind: 'part', ptype: 'spark', x, y, vx, vy, t: 0, life, size, col });
  const lift = (p, j) => { for (const k of ['hip', 'neck', 'head', 'fh', 'bh', 'ff', 'bf']) p[k][1] -= j; };
  const notesFx = (g, x, y, n = 3) => { for (let i = 0; i < n; i++) fxp(g, x, y, (i - (n - 1) / 2) * 0.5, -1 - i * 0.25, [NEON.c, NEON.p, NEON.y][i % 3], 22, 2); };

  // ---------- en la arena ----------
  // EL ACORDE: onda de sonido que crece al avanzar y se debilita con la distancia
  PROJ_STEP.chord = (g, p) => {
    const k = Math.min(1, p.t / p.life0);
    p.r = Math.min(p.beat ? 14 : 12, 5 + p.t * 0.22);
    p.h = Object.assign({}, p.h, { d: Math.max(3, Math.round(p.d0 * (1 - 0.55 * k))), g: p.g0 * (1 - 0.5 * k) });
    p.vx *= 0.985;
  };
  PROJ_DRAW.chord = (c, p, frame) => {
    const s = sgn(p.vx) || 1, k = Math.min(1, p.t / p.life0), a = 1 - k * 0.7;
    const col = p.beat ? NEON.g : NEON.c, col2 = p.beat ? '#ffffff' : NEON.p;
    for (let i = 0; i < 3; i++) {
      const r = p.r - i * 3.2; if (r < 2) continue;
      soundArc(c, p.x - s * (i * 3 + 2), p.y, r + 1, s, OUTLINE, a * 0.6);
      soundArc(c, p.x - s * (i * 3 + 2), p.y, r, s, i === 0 ? col2 : col, a * (1 - i * 0.25));
    }
    if ((p.t >> 2) % 3 === 0) drawNote(c, p.x - s * 4, p.y - p.r - 4 - ((p.t >> 1) % 3), col, a);
  };
  PROJ_END.chord = (g, p) => { for (let i = 0; i < 4; i++) fxp(g, p.x, p.y, Math.cos(i * 1.57) * 1.2, Math.sin(i * 1.57) * 1.2, p.beat ? NEON.g : NEON.c, 14); };

  // EL AMPLIFICADOR: retumba en cada pulso y empuja a los rivales cercanos
  ZONE_STEP.amp = (g, z) => {
    if (beatOf(g.frame) !== 0 || z.t < 6) return;
    z.pulse = g.frame; Sfx.ampThump();
    const o = z.owner; if (!o || !o.alive()) return;
    const sav = [o.landedHit, o.landedAt, o.hitlag];
    for (const f of g.fighters) {
      if (f === o || !f.alive() || f.st === 'respawn' || f.invuln > 0 || g.allies(o, f)) continue;
      if (Math.abs(f.x - z.x) > 40 || f.y < z.y - 34 || f.y > z.y + 6) continue;
      g.applyHit(o, f, { d: 3, b: 2.9, g: 1.2, ang: 38, noBeat: true }, sgn(f.x - z.x) || 1, 1, f.x, f.y - f.S.hh * 0.5);
    }
    [o.landedHit, o.landedAt, o.hitlag] = sav;
  };
  ZONE_DRAW.amp = (c, z, frame) => {
    const fall = z.wait > 0 ? z.wait * 5 : 0, k = z.pulse != null ? frame - z.pulse : 99;
    if (z.life < 40 && (frame >> 2) % 2) return;
    drawAmp(c, z.x, z.y - fall, k < 5 ? 1 : 0, frame);
    if (k < 16) {                                                       // ¡BUUM! ondas a los dos lados
      const r = 6 + k * 2.4, a = 1 - k / 16;
      for (const s of [-1, 1]) { soundArc(c, z.x + s * 4, z.y - 8, r, s, NEON.p, a, 0.8); soundArc(c, z.x + s * 4, z.y - 8, r - 4, s, NEON.c, a * 0.7, 0.8); }
    }
  };
  // el altavoz del salto de escenario (solo decora)
  ZONE_DRAW.speaker = (c, z, frame) => {
    const a = Math.min(1, z.life / 10), k = z.t;
    withAlpha(c, a, () => {
      drawAmp(c, z.x, z.y, k >= 6 && k < 11 ? 1 : 0, frame, 1);
      if (k >= 6 && k < 20) { const r = 4 + (k - 6) * 2.6, al = 1 - (k - 6) / 14; soundArc(c, z.x, z.y - 14, r, 1, NEON.y, al, 1.57); soundArc(c, z.x, z.y - 14, r, -1, NEON.y, al, 1.57); }
    });
  };

  defineTinyStyle('rockero', {
    role: 'Rockero · Escandaloso',
    desc: 'TinyME con guitarra: ondas de sonido, deslizadas de rodillas y un amplificador que retumba al ritmo. Pega más en el pulso.',
    stats: { weight: 94, hw: 6, hh: 24, walk: 2.5, airSpd: 2.25, aAcc: 0.22, jumpV: 6.6, djumpV: 6.2, fastFall: 6.8, grav: 0.31 },
    runRate: 0.42,
    bust: { k: 2, y: -28, h: 18, dx: 1 },
    selectH: 40,
    tagGap: 12,
    emblem,
    handProp: true,
    rest: { hip: [0, -8], neck: [0, -15], head: [0, -21], fh: [6, -11], bh: [-5, -11], ff: [4, 0], bf: [-4, 0] },
    // RITMO: en el pulso, los golpes pegan un 20 % más (y salen notas)
    hitMul(a, g, h) {
      if (!a.move || h.noBeat || h.ult || String(a.moveName).startsWith('ruby') || !onBeat(g.frame)) return 1;
      notesFx(g, a.x + a.dir * 10, a.y - 26, 3); Sfx.gtrNote(988, 0.1);
      return 1.2;
    },
    poses: {
      // Reposo: cabeceo al ritmo; a ratos, los cuernos en alto
      idle(p, f, T) {
        const b = beatOf(nowF(T)), bob = b < 6 ? 2 : b < 10 ? 1 : 0, t = T % 300;
        p.head[1] += bob; p.neck[1] += bob >> 1; p.head[0] += bob >> 1;
        p.fh = [5, -10]; p.bh = [-4, -11];
        if (t >= 150 && t < 230) { p.fh = [7, -27 + (bob >> 1)]; p.horns = 1; p.head[1] += 1; }
      },
      run(p, f, ph) {
        const s = Math.sin(ph), c = Math.cos(ph);
        p.ff = [Math.round(6 * s), -Math.max(0, Math.round(3 * c))];
        p.bf = [Math.round(-6 * s), -Math.max(0, Math.round(-3 * c))];
        p.neck[0] += 1; p.head[0] += 2;
        p.fh = [5 + Math.round(3 * c), -12 - Math.round(2 * s)]; p.bh = [-3 - Math.round(3 * c), -11 + Math.round(2 * s)];
        return true;
      },
      air(p, f, vy) {
        if (vy < -1) { p.ff = [3, -6]; p.bf = [-3, -3]; p.fh = [8, -25]; p.bh = [-7, -17]; p.horns = vy < -3 ? 1 : 0; }
        else if (vy < 1.5) { p.ff = [4, -4]; p.bf = [-4, -3]; p.fh = [9, -18]; p.bh = [-8, -15]; }
        else { p.ff = [3, -1]; p.bf = [-4, -2]; p.fh = [8, -20]; p.bh = [-7, -17]; }
        return true;
      },
      crouch(p) { p.fh = [8, p.neck[1] + 6]; p.bh = [3, p.neck[1] + 6]; },
      shield(p) { p.fh = [p.head[0] + 5, p.head[1] + 5]; p.bh = [p.head[0] + 4, p.head[1] + 7]; },
      hurt(p) { p.head[0] -= 1; p.ff = [6, -4]; },
      hold(p) { p.fh = [11, -15]; p.bh = [9, -13]; },
      // Selección: toca un riff cabeceando; luego guitarra en alto y los cuernos
      select(p, f, T) {
        const t = T % 260, b = (T >> 3) % 2;
        if (t < 150) { p.play = 1; p.fh = [11, -18]; p.bh = [1, -10 + b]; p.head[1] += b * 2; p.neck[1] += b; p.head[0] += 1; if (t > 90) { crouchPose(p, 2); p.ff = [6, 0]; p.bf = [-6, 0]; } }
        else if (t < 200) { p.play = 1; p.fh = [6, -30]; p.bh = [1, -16]; lift(p, t < 156 ? t - 150 : t < 192 ? 6 : 6 - (t - 192)); }
        else { p.fh = [7, -27]; p.horns = 1; p.bh = [-4, -11]; p.head[1] += b; }
        return true;
      },
      // VS: los cuernos y la lengua de fuera (cabeceo)
      taunt(p, f, T) {
        const b = (T >> 3) % 2; p.fh = [8, -26 + b]; p.horns = 1; p.bh = [-6, -14]; p.head[1] += b * 2; p.neck[1] += b;
        return true;
      },
      // Victoria: salto con la guitarra en alto
      win(p, f, T) {
        const t = T % 100, j = t < 24 ? Math.round(Math.sin(t / 24 * Math.PI) * 6) : 0;
        lift(p, j); p.play = 1;
        if (j) { p.ff = [4, -5 - j]; p.bf = [-3, -3 - j]; }
        p.fh = [6, -31 - j]; p.bh = [1, -16 - j];
        return true;
      },
      // Derrota: sentado, la guitarra rota a su lado
      lose(p, f, T) {
        crouchPose(p, 6); p.ff = [6, -1]; p.bf = [-2, -1];
        const k = (T >> 5) % 2; p.fh = [5, -10]; p.bh = [3, -10 + k]; p.head[1] += 3; p.head[0] += 2;
        return true;
      },
    },

    moves: {
      // golpes normales: la guitarra (agarrada del mástil) y alguna patada
      jab:    { s: 3, a: 2, e: 8,  hit: [{ box: [4, -19, 15, 9], d: 3, b: 2.0, g: 0.8, ang: 40 }], pose: { fh: [12, -15], wind: [5, -21] } },
      ftilt:  { s: 6, a: 4, e: 15, hit: [{ box: [4, -22, 22, 13], d: 8, b: 2.6, g: 4.3, ang: 38 }], pose: { fh: [15, -14], bh: [-4, -12], wind: [-5, -25], lean: 2 } },
      utilt:  { s: 5, a: 5, e: 13, hit: [{ box: [-12, -42, 26, 22], d: 7, b: 3.0, g: 3.8, ang: 88 }], pose: { fh: [3, -33], upper: true } },
      dtilt:  { s: 4, a: 3, e: 11, hit: [{ box: [3, -6, 18, 6], d: 6, b: 2.2, g: 3.0, ang: 25 }],
                pose(p) { crouchPose(p, 4); p.ff = [14, -1]; p.bf = [-5, 0]; p.fh = [-2, -12]; p.bh = [-6, -9]; p.neck[0] -= 1; } },   // barrida con la pierna
      // corriendo: de rodillas un tramo, con la guitarra por delante
      dash:   { s: 5, a: 9, e: 16, hit: [{ box: [3, -16, 18, 14], d: 9, b: 3.0, g: 4.4, ang: 40 }],
                pose(p, f, k, t) { if (t < 5) { crouchPose(p, 2); p.fh = [8, -16]; p.bh = [-2, -11]; return; } crouchPose(p, 6); p.ff = [7, -1]; p.bf = [-6, -1]; p.neck[0] -= 2; p.head[0] -= 3; p.fh = [13, -12]; p.bh = [2, -7]; p.play = 1; },
                onFrame(f, t, g) { if (t < 14) f.vx = f.dir * (t < 5 ? 2.2 : 3.8); else f.vx *= 0.8; if (t > 5 && t < 14 && t % 2 && f.grounded) fxp(g, f.x - f.dir * 3, f.y - 1, -f.dir * 0.8, -0.6, t % 4 ? '#ffffff' : NEON.y, 10); if (t === 5) Sfx.kneeSlide(); } },
      // guitarrazos fuertes
      fsmash: { s: 13, a: 4, e: 23, smash: true, hit: [{ box: [5, -27, 27, 21], d: 16, b: 3.6, g: 9.6, ang: 38 }],
                pose: { fh: [17, -14], bh: [13, -13], wind: [-8, -31], bwind: [-6, -29], lean: 4 },
                onFrame(f, t, g) { if (t === 13) { Sfx.powerChord(0.6); g.shake = Math.max(g.shake, 2); notesFx(g, f.x + f.dir * 26, f.y - 18, 4); } } },
      usmash: { s: 10, a: 6, e: 22, smash: true, hit: [{ box: [-11, -54, 24, 33], d: 14, b: 3.6, g: 9.0, ang: 88 }], pose: { fh: [3, -35], both: true, upper: true, wind: [8, -6] },
                onFrame(f, t, g) { if (t === 10) { Sfx.swing(); Sfx.powerChord(0.4, 110); } } },
      // la guitarra contra el suelo: onda a los dos lados
      dsmash: { s: 10, a: 4, e: 22, smash: true, hit: [{ box: [-30, -9, 60, 10], d: 13, b: 3.2, g: 8.3, ang: 30, away: true }],
                pose(p, f, k) { if (k < 0) { p.fh = [3, -31]; p.bh = [1, -29]; } else { crouchPose(p, 4); p.fh = [14, -2]; p.bh = [11, -3]; } },
                onFrame(f, t, g) { if (t === 10) { Sfx.slam(); Sfx.powerChord(0.5, 73.4); g.shake = Math.max(g.shake, 4); for (const s of [-1, 1]) for (let i = 0; i < 4; i++) fxp(g, f.x + s * (10 + i * 5), f.y - 2, s * (0.8 + i * 0.3), -0.8 - (i % 2) * 0.5, i % 2 ? NEON.c : NEON.p, 16); } } },
      nair:   { s: 4, a: 10, e: 10, air: true, land: 6, hit: [{ box: [-13, -26, 26, 26], d: 7, b: 2.6, g: 3.4, ang: 45, away: true }], pose: { spin: true, spinR: 10 } },
      fair:   { s: 7, a: 4, e: 14, air: true, land: 9, hit: [{ box: [4, -25, 20, 20], d: 11, b: 3.0, g: 5.3, ang: 45 }], pose: { fh: [14, -9], bh: [-6, -16], wind: [2, -33], lean: 3 } },
      bair:   { s: 6, a: 4, e: 14, air: true, land: 9, hit: [{ box: [-25, -19, 19, 13], d: 11, b: 3.0, g: 6.0, ang: 140 }], pose: { fh: [-14, -16], bh: [5, -14] } },
      uair:   { s: 5, a: 5, e: 12, air: true, land: 7, hit: [{ box: [-10, -45, 20, 19], d: 8, b: 2.9, g: 4.6, ang: 85 }], pose: { fh: [2, -33], upper: true } },
      dair:   { s: 8, a: 5, e: 17, air: true, land: 12, hit: [{ box: [-7, -6, 14, 13], d: 10, b: 2.4, g: 4.6, ang: -76 }], pose: { fh: [4, 3], bh: [-7, -18], ff: [3, -3], bf: [-3, -4] } },

      // ===== ESPECIALES (rápidos y sencillos) =====
      // ACORDE: rasguea y sale una onda que crece al avanzar y se debilita con la distancia (en el pulso: dorada y más fuerte)
      nspc:   { s: 9, a: 2, e: 16, air: true, land: 6, special: true, hit: [],
                pose(p, f, k, t) {
                  p.play = 1; p.fh = [11, -18];
                  if (t < 9) { p.bh = [2, -15 + (t >> 1)]; p.neck[0] -= 1; p.head[0] -= 1; return; }       // la mano arriba…
                  p.bh = [3, -7]; p.neck[0] += 1; p.head[0] += 2; p.head[1] += 1; p.vib = 1;               // …¡RAAANG!
                },
                onStart(f) { if (!f.grounded) f.vy = Math.min(f.vy, 1); },
                onFrame(f, t, g) {
                  f.vx *= 0.75; if (!f.grounded) f.vy = Math.min(f.vy, 1.2);
                  if (t !== 9) return;
                  const beat = onBeat(g.frame), d = beat ? 11 : 8;
                  g.spawnProjectile(f, { kind: 'chord', x: 14, y: -14, vx: 3.5, vy: 0, life: 52, r: 5, max: 2, silent: true, quiet: true,
                    h: { d, b: 2.4, g: beat ? 4.6 : 3.6, ang: 32, noBeat: true } });
                  const pr = g.projectiles[g.projectiles.length - 1]; pr.d0 = d; pr.g0 = pr.h.g; pr.life0 = 52; pr.beat = beat;
                  Sfx.powerChord(beat ? 0.75 : 0.5, beat ? 98 : 82.4);
                  if (beat) notesFx(g, f.x + f.dir * 8, f.y - 24, 3);
                  f.projCD = 40;
                } },
      // DESLIZADA DE RODILLAS: se tira de rodillas tocando y arrastra al rival; al final lo lanza
      sspc:   { s: 6, a: 26, e: 14, air: true, land: 8, special: true, keepVel: true,
                hit: [{ box: [3, -15, 17, 15], d: 2, b: 0.6, g: 0, ang: 8, on: [6, 28], rehit: 6 },
                      { box: [2, -22, 21, 22], d: 6, b: 3.1, g: 4.6, ang: 50, on: [29, 31] }],
                pose(p, f, k, t) {
                  if (t < 6) { crouchPose(p, 2); p.fh = [9, -18]; p.bh = [0, -12]; p.play = 1; return; }
                  crouchPose(p, 7); p.ff = [7, -1]; p.bf = [-7, -1]; p.neck[0] -= 3; p.head[0] -= 4; p.head[1] += 1;   // de rodillas, echado hacia atrás
                  p.play = 1; p.fh = t < 29 ? [12, -16] : [8, -24]; p.bh = [1, -9 + ((t >> 1) % 2)]; p.vib = 1;
                },
                onStart(f) { f.sideUsed = true; f._drag = null; },
                onFrame(f, t, g) {
                  if (t < 6) { f.vx *= 0.7; if (!f.grounded) f.vy = Math.min(f.vy, 0.6); return; }
                  if (t === 6) Sfx.kneeSlide();
                  if (t < 29) {
                    f.vx = f.dir * Math.max(2.4, 4.4 - (t - 6) * 0.08); if (!f.grounded) f.vy = Math.min(f.vy, 1.2);
                    if (f.grounded && t % 2 === 0) fxp(g, f.x - f.dir * 4, f.y - 1, -f.dir * (0.6 + (t % 3) * 0.3), -0.7, t % 4 ? '#ffffff' : NEON.y, 10);
                    if (!f._drag && f.landedHit) f._drag = g.fighters.find(v => v !== f && v.lastHitBy === f && g.frame - v.lastHitT <= 20 && v.st === 'hitstun') || null;
                    const v = f._drag;
                    if (v && v.alive() && v.st === 'hitstun') {                          // lo lleva por delante
                      v.x = f.x + f.dir * 15; v.lvx = f.vx; v.vx = 0; v.stun = Math.max(v.stun, 8);
                      if (f.grounded && v.grounded) v.y = f.y;
                    }
                  } else f.vx *= 0.8;
                  if (t === 29) { Sfx.powerChord(0.55, 110); notesFx(g, f.x + f.dir * 10, f.y - 24, 3); }
                } },
      // SALTO DE ESCENARIO: aparece un altavoz bajo sus pies, ¡BUM!, y lo lanza arriba (el estallido golpea cerca)
      uspc:   { s: 6, a: 14, e: 10, air: true, land: 10, special: true, keepVel: true, after: 'helpless', recovery: true,
                hit: [{ box: [-22, -26, 44, 30], d: 7, b: 3.0, g: 4.2, ang: 80, away: true, on: [6, 9] }],
                pose(p, f, k, t) {
                  if (t < 6) { crouchPose(p, 3); p.fh = [6, -20]; p.bh = [-5, -18]; return; }
                  p.ff = [3, -6]; p.bf = [-3, -3]; p.play = 1; p.fh = [5, -32]; p.bh = [1, -17];          // guitarra al cielo
                },
                onStart(f, g) {
                  f.upUsed = true;
                  g.addZone(f, { kind: 'speaker', x: Math.round(f.x), x1: Math.round(f.x) - 8, x2: Math.round(f.x) + 8, y: f.y, plat: f.grounded ? f.plat : null, life: 30, max: 1 });
                  if (!f.grounded) f.vy = Math.min(f.vy, 0.5);
                },
                onFrame(f, t, g) {
                  if (t < 6) { f.vx *= 0.6; if (!f.grounded) f.vy = Math.min(f.vy, 0.3); return; }
                  if (t === 6) { f.grounded = false; f.plat = null; f.vy = -8.7; f.vx = f.dir * 0.8; Sfx.speakerBoom(); g.shake = Math.max(g.shake, 3); g.burst(f.x, f.y, 4, 'dust'); }
                  if (t > 6) f.vx = clamp(f.vx + f.inp.mx * 0.14, -2.5, 2.5);
                } },
      // AMPLIFICADOR: lo planta delante; retumba al ritmo unos segundos y empuja a los cercanos (uno a la vez)
      dspc:   { s: 8, a: 2, e: 14, air: true, land: 6, special: true, aiDown: 'amp', hit: [],
                pose(p, f, k, t) {
                  if (t < 8) { crouchPose(p, 3); p.fh = [10, -8]; p.bh = [7, -8]; return; }
                  p.fh = [7, -27]; p.horns = 1; p.bh = [-4, -11];
                },
                onFrame(f, t, g) {
                  f.vx *= 0.7; if (!f.grounded) f.vy = Math.min(f.vy, 1.4);
                  if (t !== 8) return;
                  const x = Math.round(f.x + f.dir * 13), s = f.grounded && f.plat && x > f.plat.x1 + 7 && x < f.plat.x2 - 7 ? f.plat : surfaceBelow(x, f.y - 2);
                  if (!s || s.y - f.y > 160) { Sfx.blip(); return; }
                  const ax = clamp(x, s.x1 + 7, s.x2 - 7), wait = Math.round((s.y - f.y) / 5);
                  g.addZone(f, { kind: 'amp', x: ax, x1: ax - 8, x2: ax + 8, y: s.y, plat: s, life: 240, wait, max: 1 });
                  Sfx.ampThump(); g.burst(ax, s.y, 3, 'dust');
                } },

      // ===== ATAQUES RUBÍ (ver ruby.js) =====
      // Comeback — ¡ACORDE DE PODER!: un acorde brutal, onda corta y fortísima. Si falla, suena igual.
      rubyCb: { s: 16, a: 4, e: 28, special: true, keepVel: true, rubyName: '¡ACORDE DE PODER!', aiRange: [0, 44],
                hit: [{ box: [4, -32, 42, 34], d: 24, b: 4.6, g: 9.0, ang: 40 }],
                pose(p, f, k, t) {
                  p.play = 1;
                  if (t < 16) { p.fh = [8, -30]; p.bh = [1, -27 + Math.min(8, t >> 1)]; p.neck[0] -= 2; p.head[0] -= 3; lift(p, Math.min(3, t >> 2)); return; }   // la guitarra en alto…
                  crouchPose(p, 4); p.ff = [7, 0]; p.bf = [-7, 0]; p.fh = [12, -17]; p.bh = [3, -6]; p.neck[0] += 2; p.head[0] += 3; p.vib = 1;   // …¡RAAAAANG!
                },
                onFrame(f, t, g) {
                  f.vx *= 0.7;
                  if (t === 4) Sfx.feedback();
                  if (t === 16) { Sfx.powerChord(1.6, 73.4); g.shake = Math.max(g.shake, 9); notesFx(g, f.x + f.dir * 14, f.y - 26, 6); }
                },
                draw(c, f, t) {                                                         // ondas enormes delante
                  if (t < 16 || t > 34) return;
                  const k = t - 16;
                  for (let i = 0; i < 4; i++) { const r = 6 + k * 3.2 - i * 6; if (r > 2 && r < 52) soundArc(c, f.x + f.dir * 8, f.y - 16, r, f.dir, i % 2 ? NEON.p : NEON.y, 1 - k / 19, 0.9); }
                  if (k < 4) drawBolt(c, f.x + f.dir * 16 - 2, f.y - 40, 2);
                } },
      // Ultimate — ¡CONCIERTO FINAL!: guitarrazo; si acierta, empieza el concierto (ultimates.js)
      rubyUlt: { s: 10, a: 5, e: 20, special: true, keepVel: true, rubyName: 'CONCIERTO FINAL', aiRange: [0, 40],
                 hit: [{ box: [4, -28, 24, 26], ult: true, d: 0, b: 0, g: 0, ang: 40 }],
                 pose: { fh: [16, -11], bh: [-5, -12], wind: [-4, -31], lean: 3 },
                 onFrame(f, t, g) { f.vx *= 0.7; if (t === 9) Sfx.swing(); if (t === 13 && !f.landedHit) Sfx.powerChord(0.35); } },
      // posturas de la cinemática del Ultimate (no se usan en la pelea)
      ultSolo:   { s: 1, a: 1, e: 1, hit: [],
                   pose(p, f) {
                     const k = f._ultK || 0, b = f._ultS || 0; p.play = 1; p.vib = 1;
                     if (k === 0) { p.neck[0] -= 2; p.head[0] -= 3; p.head[1] -= 1; p.fh = [10, -21]; p.bh = [2, -10 + b]; p.ff = [6, 0]; p.bf = [-5, 0]; }   // echado atrás
                     else if (k === 1) { crouchPose(p, 6); p.ff = [7, -1]; p.bf = [-6, -1]; p.fh = [11, -19]; p.bh = [2, -8 + b]; p.head[1] += b; }      // de rodillas
                     else { p.fh = [8, -28]; p.bh = [1, -14 + b]; p.head[1] -= 1; p.ff = [5, -3]; }                                                        // mástil al cielo, pie en alto
                   } },
      ultJump:   { s: 1, a: 1, e: 1, hit: [],
                   pose(p) { p.ff = [3, -6]; p.bf = [-3, -4]; p.play = 1; p.fh = [6, -31]; p.bh = [1, -17]; } },
      ultKneel:  { s: 1, a: 1, e: 1, hit: [],
                   pose(p, f) { const k = f._ultK || 0; crouchPose(p, 6); p.ff = [7, -1]; p.bf = [-5, 0]; p.play = 1; p.fh = [7, -31 - k]; p.bh = [-4, -30 - k]; p.head[1] -= 1; } },
    },
  });

  // ------------------------------------------------------------
  //  Dibujo: el TinyME de siempre + su guitarra
  //  · colgada (reposo, correr, saltar): en bandolera, por delante del cuerpo
  //  · tocando (p.play): el cuerpo en la mano de atrás (rasguea), el mástil hacia la mano de delante
  //  · guitarrazo (golpes): agarrada del mástil con la mano de delante, el cuerpo hacia fuera
  // ------------------------------------------------------------
  const ch = CHARACTERS.tinyme_rockero;
  ch.art = { drawGuitar, drawAmp, drawNote, drawBolt, soundArc, GTR, NEON, AMP, BEAT, onBeat, beatOf };
  const SLUNG = new Set(['dtilt', 'grab', 'pummel', 'fthrow', 'bthrow', 'uthrow', 'dthrow', 'nspc', 'sspc', 'uspc', 'dspc', 'rubyCb', 'dash', 'ultSolo', 'ultJump', 'ultKneel']);
  ch.draw = (s, f, p, A, frame) => {
    const st = f.st, mine = ownPropVisible(f), T = f.animT || 0;
    if (!mine) return tinyDraw(s, f, p, A);
    if (st === 'lose') {                                                          // la guitarra, partida en el suelo
      const b = A([12, -2]); drawGuitar(s, b[0], b[1], A([1, 0])[0] - A([0, 0])[0] || 1, 0.25, -3);
      tinyDraw(s, f, p, A); return;
    }
    const swing = st === 'attack' && !SLUNG.has(f.moveName) && !p.play;
    let mid = null;
    if (p.play) {                                                                 // tocando
      const b = A([p.bh[0] + 1, p.bh[1] + 1]), n = A(p.fh);
      mid = () => drawGuitar(s, b[0], b[1], n[0] - b[0], n[1] - b[1], -2, p.vib && (frame >> 1) % 2);
    } else if (!swing) {                                                          // en bandolera
      const b = A([p.hip[0] + 3, p.hip[1] - 1]), n = A([p.hip[0] + 10, p.hip[1] - 8]), sh = A([p.neck[0] - 1, p.neck[1] + 1]);
      mid = () => {
        drawGuitar(s, b[0], b[1], n[0] - b[0], n[1] - b[1], -3);
        const e = A([p.hip[0] - 3, p.hip[1] + 2]); pline(s, sh[0], sh[1], e[0], e[1], 1, '#3a2a3a');   // la correa
      };
    }
    tinyDraw(s, f, p, A, mid);
    if (p.horns) {                                                                // ¡los cuernos! (índice y meñique)
      const u = A([p.fh[0] - 1, p.fh[1] - 3]), k = A([p.fh[0] + 1, p.fh[1] - 3]);
      for (const q of [u, k]) rect(s, q[0] - 1, q[1] - 1, 3, 3, OUTLINE);
      for (const q of [u, k]) rect(s, q[0], q[1], 1, 2, TINY_BODY.l);
    }
    if (swing && st === 'attack') {                                               // guitarrazo: agarrada del mástil
      const h = A(p.fh), n = A(p.neck), ax = h[0] - n[0], ay = h[1] - n[1], L = Math.hypot(ax, ay) || 1;
      drawGuitar(s, h[0], h[1], -ax / L, -ay / L, 8);
    }
  };
  // el pulso: una notita sobre la cabeza en cada golpe de ritmo (para tocar a tiempo)
  ch.overlay = (c, f, frame) => {
    if (!f.alive() || f.st === 'respawn' || (typeof game !== 'undefined' && game && game.duo)) return;
    const b = beatOf(frame); if (b > 7) return;
    drawNote(c, f.x - 2, f.y - f.S.hh - 16 - (b >> 1), onBeat(frame) ? NEON.g : NEON.c, 0.75 * (1 - b / 8));
  };

  // ------------------------------------------------------------
  //  Escena de selección: ESCENARIO DE CONCIERTO (focos, amplis, el público)
  // ------------------------------------------------------------
  ch.scene = {
    base(c, W, H, gy) {
      const fy = gy - 4;
      sceneGrad(c, 0, 0, W, fy, ['#07050f', '#100a22', '#1c1036', '#2a1446', '#3a1a52']);
      // estructura de focos (arriba)
      rect(c, 0, 6, W, 4, '#3a3a4e'); rect(c, 0, 6, W, 1, '#6a6a86');
      for (let x = 2; x < W; x += 6) { px(c, x, 8, '#1a1a26'); px(c, x + 3, 7, '#1a1a26'); }
      // pantallas laterales de amplis
      for (const side of [0, 1]) {
        const x0 = side ? W - 26 : 4;
        for (let j = 0; j < 3; j++) drawAmp(c, x0 + 11, fy - j * 15, 0, 0, 1);
      }
      // suelo del escenario
      rect(c, 0, fy, W, 1, '#000000');
      sceneGrad(c, 0, fy + 1, W, H - fy - 1, ['#1e1e2a', '#16161f', '#101018']);
      for (let x = 0; x < W; x += 8) rect(c, x, fy + 1, 4, 1, '#2e2e40');
    },
    anim(c, W, H, gy, T) {
      const fy = gy - 4;
      // focos de colores que barren el escenario
      const lamps = [[0.22, NEON.p], [0.5, NEON.c], [0.78, NEON.y]];
      lamps.forEach(([k, col], i) => {
        const lx = Math.round(W * k), sw = Math.sin(T * 0.03 + i * 2.1) * W * 0.18, tx = lx + sw;
        withAlpha(c, 0.13, () => { for (let y = 10; y < fy; y++) { const kk = (y - 10) / (fy - 10), w = 1 + kk * 10, xx = lx + (tx - lx) * kk; rect(c, Math.round(xx - w), y, Math.round(w * 2), 1, col); } });
        rect(c, lx - 2, 10, 5, 3, '#1a1a26'); rect(c, lx - 1, 12, 3, 1, col);
      });
      // humo de escenario
      for (let i = 0; i < 6; i++) { const x = (i * 41 + T * 0.3) % (W + 20) - 10; withAlpha(c, 0.12, () => rect(c, Math.round(x), fy - 6 - (i % 3) * 2, 14, 4, '#d8d0f0')); }
      // el público: cabezas y manos al ritmo
      const bt = (T % 30) < 8;
      for (let x = 2, i = 0; x < W; x += 7, i++) {
        const y = H - 4 - (i % 2), up = bt && i % 3 === 0;
        rect(c, x, y - 4, 5, 6, '#07050f'); rect(c, x + 1, y - 6, 3, 3, '#07050f');
        if (up) { rect(c, x + 3, y - 12, 1, 6, '#07050f'); px(c, x + 2, y - 13, '#07050f'); px(c, x + 4, y - 13, '#07050f'); }
        else if (i % 4 === 1) rect(c, x, y - 9, 1, 4, '#07050f');
      }
      // destellos de móviles en el público
      if ((T >> 4) % 3 === 0) px(c, (T * 7) % W, H - 9, '#ffffff');
    },
    platform(c, cx, gy, T, W) {
      // una tarima con luces en el borde
      const w = Math.min(48, W - 8), x0 = Math.round(cx - w / 2);
      rect(c, x0, gy - 1, w, 4, '#1a1a26'); rect(c, x0, gy - 1, w, 1, '#3a3a4e');
      for (let x = x0 + 2, i = 0; x < x0 + w - 1; x += 5, i++) px(c, x, gy + 1, (i + (T >> 3)) % 3 === 0 ? NEON.y : '#4a3a20');
    },
  };
})();
