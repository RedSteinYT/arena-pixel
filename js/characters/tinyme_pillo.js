'use strict';
// ============================================================
//  TinyME · PILLO — el escapista (docs/TINYME.md §2-3)
//  Desconfiado y travieso: rápido, ligero y tramposo.
//  Toda la utilería (sábana, bomba de humo, caja, cáscara) la saca de la nada:
//  nunca depende de la ropa del TinyME.
// ============================================================
(() => {
  // sábana de cuadros vichy (mantel de picnic): blanco · rosado (una franja) · rojo (cruce de franjas)
  const SHEET = ['#fff1e6', '#f2878a', '#d8283c'];
  const SHEET_D = ['#d8c4c0', '#b85a64', '#9c1a30'];
  const ging = (i, j, sq) => ((i / sq | 0) & 1) + ((j / sq | 0) & 1);
  const BOX = { l: '#c07aff', m: '#8e48e0', d: '#5a2a9c', y: '#ffd34a', yd: '#c8901e' };
  const CARD = { l: '#e0b47a', m: '#c08c52', d: '#8a5a30' };   // cartón

  // ---------- utilería ----------
  // sábana a cuadros que cuelga de una mano (dir: hacia dónde ondea)
  function drawSheet(c, x, y, dir, t, w = 11, h = 15) {
    x = Math.round(x); y = Math.round(y);
    for (let i = 0; i < w; i++) {
      const wave = Math.round(Math.sin(t * 0.45 + i * 0.7) * 1.5), hh = h - (i === w - 1 ? 2 : 0) + wave;
      const cx = x + dir * i;
      rect(c, cx, y - 1, 1, hh + 2, OUTLINE);
      for (let j = 0; j < hh; j++) {
        const shade = i > w - 4 || j > hh - 3;
        px(c, cx, y + j, (shade ? SHEET_D : SHEET)[ging(i, j, 2)]);
      }
    }
    rect(c, x - 1, y - 1, 3, 2, OUTLINE);
  }
  // caja sorpresa (con tapa abierta si open > 0) · x, y: centro de la base
  function drawBox(c, x, y, open = 0, spring = 0) {
    x = Math.round(x); y = Math.round(y);
    rect(c, x - 6, y - 10, 13, 11, OUTLINE);
    rect(c, x - 5, y - 9, 11, 9, BOX.m); rect(c, x - 5, y - 9, 11, 1, BOX.l); rect(c, x - 5, y - 9, 1, 9, BOX.l);
    rect(c, x + 5, y - 8, 1, 8, BOX.d); rect(c, x - 5, y - 1, 11, 1, BOX.d);
    rect(c, x - 1, y - 9, 3, 9, BOX.y); rect(c, x + 1, y - 9, 1, 9, BOX.yd);            // cinta
    // ? en la cara
    px(c, x - 4, y - 7, BOX.y); px(c, x - 3, y - 7, BOX.y); px(c, x - 2, y - 6, BOX.y); px(c, x - 3, y - 5, BOX.y); px(c, x - 3, y - 3, BOX.y);
    if (open > 0) {                                                                     // tapa abierta hacia atrás
      rect(c, x - 7, y - 12 - open, 4, 3 + open, OUTLINE); rect(c, x - 6, y - 11 - open, 2, 1 + open, BOX.l);
    } else { rect(c, x - 7, y - 12, 15, 3, OUTLINE); rect(c, x - 6, y - 11, 13, 1, BOX.l); }
    if (spring > 0) for (let i = 0; i < spring; i++) px(c, x + (i % 2 ? 1 : -1), y - 10 - i, i % 2 ? '#d8e0ff' : '#8a8fb8');
  }
  // cáscara de plátano (en el suelo)
  function drawPeel(c, x, y) {
    x = Math.round(x); y = Math.round(y);
    rect(c, x - 4, y - 2, 9, 3, OUTLINE); rect(c, x - 2, y - 4, 5, 2, OUTLINE);
    rect(c, x - 3, y - 1, 7, 1, '#f4c03a'); px(c, x - 3, y - 2, '#fff08c'); px(c, x + 3, y - 2, '#f4c03a');
    rect(c, x - 1, y - 3, 3, 2, '#fff08c'); px(c, x + 1, y - 2, '#c8901e'); px(c, x, y - 4, '#6b4a20');
  }
  PROJ_DRAW.peel = (c, pr, frame) => { drawPeel(c, pr.x, pr.y + 2); if (pr.rested && (frame >> 4) % 6 === 0) px(c, Math.round(pr.x) - 1, Math.round(pr.y), '#ffffff'); };
  PROJ_DRAW.tbox = (c, pr) => drawBox(c, pr.x, pr.y + 5, 2, 0);

  // muñeco de cartón del Cambiazo, pintado con el disfraz del TinyME
  const cardTmp = mkCanvas(SPR, SPR), cardTc = cardTmp.getContext('2d');
  const cardEdge = mkCanvas(SPR, SPR), cardEc = cardEdge.getContext('2d');
  // Un Pillo de cartón (pintado con el disfraz de f) · k: 1 de pie … 0.1 tumbado · pose: { st, animT, move, t }
  function drawCard(c, f, x, y, dir, k = 1, alpha = 1, pose = null, wob = 0) {
    const fake = Object.assign({ ch: f.ch, S: f.S, pal: f.pal, st: 'ground', animT: 0, vx: 0, vy: 0, inp: { my: 0 }, dir: 1, x: OX, y: OY,
      flash: 0, invuln: 0, scarf: null, jumps: 1, outfit: f.outfit, t: 0 }, pose || {});
    cardTc.clearRect(0, 0, SPR, SPR);
    renderFighter(cardTc, fake, 0);
    // el canto del cartón: la misma silueta en marrón, desplazada un píxel hacia atrás
    cardEc.clearRect(0, 0, SPR, SPR); cardEc.drawImage(cardTmp, 0, 0);
    cardEc.globalCompositeOperation = 'source-in'; cardEc.fillStyle = CARD.d; cardEc.fillRect(0, 0, SPR, SPR); cardEc.globalCompositeOperation = 'source-over';
    const top = OY - 34, hgt = 35, h = Math.max(3, Math.round(hgt * k));    // recorte del sprite (sus pies en OY)
    x = Math.round(x); y = Math.round(y);
    withAlpha(c, alpha, () => {
      c.save(); c.translate(x + wob, 0); c.scale(dir, 1);
      c.drawImage(cardEdge, OX - 24, top, 48, hgt, -24 - 1, y - h, 48, h);
      c.drawImage(cardTmp, OX - 24, top, 48, hgt, -24, y - h, 48, h);
      if (k > 0.6) {                                                 // cinta adhesiva y soporte: se nota que es un muñeco
        rect(c, -3, y - Math.round(13 * k), 5, 2, '#d8d0a8'); px(c, -3, y - Math.round(13 * k), '#f4ecd0');
        pline(c, -8, y - 1, -3, y - 10, 1, CARD.d); rect(c, -9, y - 1, 4, 1, CARD.m);
      } else rect(c, -10, y - 1, 20, 1, CARD.d);
      c.restore();
    });
  }
  // el muñeco del Cambiazo: 0-26 de pie (se tambalea), 26-36 cae de espaldas, luego tumbado y se desvanece
  function drawDecoy(c, f, D, frame) {
    const age = frame - D.f0; if (age < 0 || age > 90) return;
    const k = age > 26 ? Math.max(0.1, Math.cos(Math.min(1, (age - 26) / 10) * Math.PI / 2)) : 1;
    const wob = age < 26 ? Math.round(Math.sin(age * 0.6) * 1.5 * (1 - age / 26)) : 0;
    drawCard(c, f, D.x, D.y, D.dir, k, age > 70 ? 1 - (age - 70) / 20 : 1, null, wob);
  }
  // la sábana a cuadros envolviendo a alguien: un bulto armado desde su caja de colisión (sirve para cualquier tamaño)
  //  x: centro · gy: suelo · hw/hh: media anchura y altura del envuelto · t: tiempo · sh: sacudida
  function drawBundle(c, x, gy, hw, hh, t, sh = 0) {
    const w = Math.round(hw * 2 + 8), h = Math.round(hh + 4), x0 = Math.round(x - w / 2) + sh, top = Math.round(gy - h);
    const sq = Math.max(2, Math.round(Math.min(w, h) / 9));          // cuadros a la escala del bulto
    const rowW = y => { const r = Math.min(1, (y + 1) / Math.max(4, w * 0.35)); return Math.round(w * (0.55 + 0.45 * Math.sqrt(r))); };   // hombros redondeados
    for (let y = 0; y < h; y++) {
      const rw = y === h - 1 ? w + 2 : rowW(y), xl = x0 + Math.round((w - rw) / 2);
      rect(c, xl - 1, top + y, rw + 2, 1, OUTLINE);
    }
    rect(c, x0 - 2, top + h, w + 4, 1, OUTLINE);
    for (let y = 0; y < h; y++) {
      const rw = y === h - 1 ? w + 2 : rowW(y), xl = x0 + Math.round((w - rw) / 2);
      for (let i = 0; i < rw; i++) {
        const X = xl + i, gi = X - x0 + 64;                           // (el estampado no se mueve con la forma)
        const shade = i >= rw - 2 || y >= h - 2 || (gi % (sq * 4) === 0 && y > 4 && y < h - 3);   // sombra y pliegues verticales
        px(c, X, top + y, (shade ? SHEET_D : SHEET)[ging(gi, y, sq)]);
      }
      if (y < h - 2) px(c, xl, top + y, '#ffffff');                   // luz en el borde izquierdo
    }
    // el nudo de arriba: un moño con dos puntas
    const kx = Math.round(x) + sh, ky = top - 2;
    pline(c, kx - 3, ky - 2, kx - 7, ky - 7, 3, OUTLINE); pline(c, kx + 3, ky - 2, kx + 7, ky - 7, 3, OUTLINE);
    pline(c, kx - 3, ky - 2, kx - 6, ky - 6, 1, SHEET[1]); pline(c, kx + 3, ky - 2, kx + 6, ky - 6, 1, SHEET[2]);
    rect(c, kx - 4, ky - 3, 9, 5, OUTLINE); rect(c, kx - 3, ky - 2, 7, 3, SHEET[2]); rect(c, kx - 3, ky - 2, 3, 1, SHEET[1]); rect(c, kx - 1, ky - 1, 3, 2, SHEET_D[2]);
    // puntas que cuelgan a los lados y arrastran por el suelo
    for (const s of [-1, 1]) { const ex = s < 0 ? x0 - 2 : x0 + w + 1; rect(c, ex, gy - 3, 2, 3, OUTLINE); px(c, ex + (s < 0 ? 1 : 0), gy - 2, SHEET[1 + ((t >> 3) & 1)]); }
  }

  const emblem = (c, x, y) => {                                     // caja sorpresa con "?" (objeto, nunca prenda)
    rect(c, x - 1, y - 1, 11, 11, OUTLINE);
    rect(c, x, y, 9, 9, BOX.m); rect(c, x, y, 9, 1, BOX.l); rect(c, x, y, 1, 9, BOX.l); rect(c, x + 8, y + 1, 1, 8, BOX.d); rect(c, x, y + 8, 9, 1, BOX.d);
    const Q = ['.YYY.', 'Y...Y', '...Y.', '..Y..', '.....', '..Y..'];
    tinyMatrix(c, Q, x + 2, y + 2, { Y: BOX.y });
  };

  defineTinyStyle('pillo', {
    role: 'Pillo · Escapista',
    desc: 'TinyME escapista: rápido y tramposo. Señuelos de cartón, bombas de humo, cajas sorpresa y cáscaras.',
    stats: { weight: 84, hw: 6, hh: 24, walk: 2.7, airSpd: 2.25, aAcc: 0.24, jumpV: 6.6, djumpV: 6.2, fastFall: 6.8 },
    runRate: 0.46,
    bust: { k: 2, y: -28, h: 18, dx: 1 },
    selectH: 32,
    tagGap: 12,
    emblem,
    rest: { hip: [0, -8], neck: [0, -14], head: [1, -20], fh: [5, -10], bh: [-3, -11], ff: [3, 0], bf: [-3, 0] },
    poses: {
      // Reposo: agachadito, se frota las manos, mira a los lados… y a ratos se tapa "la cara" creyendo que no lo ven
      idle(p, f, T) {
        const t = T % 320, b = Math.sin(T * 0.09) > 0.35 ? 1 : 0;
        crouchPose(p, 1);
        const rub = (T >> 2) % 4 < 2 ? 1 : 0;
        p.fh = [4 + rub, -10 + b]; p.bh = [2 - rub, -10 + b];
        if (t >= 70 && t < 100) { p.head[0] -= 3; p.neck[0] -= 1; }                 // ¿quién anda ahí atrás?
        else if (t >= 100 && t < 130) { p.head[0] += 2; p.neck[0] += 1; }           // …¿y delante?
        else if (t >= 210 && t < 262) {                                              // ¡no me ven!
          crouchPose(p, 1);
          p.fh = [p.head[0] + 4, p.head[1] + 1]; p.bh = [p.head[0] + 3, p.head[1] - 1];
          if (t > 240 && (t >> 2) % 2) p.fh = [p.head[0] + 4, p.head[1] + 4];         // espía entre los dedos
        }
        p.head[1] += b; p.neck[1] += b;
      },
      // Correr: inclinado, de puntillas y con los brazos atrás (escurridizo)
      run(p, f, ph) {
        const s = Math.sin(ph), c = Math.cos(ph);
        crouchPose(p, 2);
        p.ff = [Math.round(6 * s), -Math.max(0, Math.round(4 * c))];
        p.bf = [Math.round(-6 * s), -Math.max(0, Math.round(-4 * c))];
        p.neck[0] += 3; p.head[0] += 4; p.hip[0] += 1;
        p.fh = [-3 + Math.round(-2 * s), p.neck[1] + 3]; p.bh = [-6 + Math.round(2 * s), p.neck[1] + 2];
        if (Math.abs(c) > 0.8) { p.head[1] -= 1; p.neck[1] -= 1; p.hip[1] -= 1; }
        return true;
      },
      air(p, f, vy) {
        if (vy < -1) { p.ff = [3, -6]; p.bf = [-2, -4]; p.fh = [6, -22]; p.bh = [-5, -20]; p.head[1] -= 1; }   // salto: estirado
        else if (vy < 1.5) { crouchPose(p, 2); p.ff = [4, -5]; p.bf = [-3, -5]; p.fh = [6, -14]; p.bh = [-6, -14]; }   // arriba: hecho bolita
        else {                                                                        // cayendo: agita los brazos
          const w = (f.animT >> 2) % 2;
          p.ff = [4, -1]; p.bf = [-4, -3]; p.fh = [8, -18 - w * 3]; p.bh = [-7, -15 - (1 - w) * 3];
        }
        return true;
      },
      crouch(p) { crouchPose(p, 1); p.fh = [p.head[0] + 2, p.head[1] - 4]; p.bh = [p.head[0] - 3, p.head[1] - 4]; },   // se cubre la cabeza
      shield(p) { p.fh = [p.head[0] + 5, p.head[1] + 1]; p.bh = [p.head[0] + 4, p.head[1] + 3]; p.head[0] -= 1; },     // se esconde tras las manos
      hurt(p, f, w) { p.head[0] -= 1; p.fh[1] -= 3; p.bh[1] -= 3; p.ff = [6, -5]; },
      // Selección: mira a todos lados, se tapa, espía… y "jeje": saltito con las manos abiertas
      select(p, f, T) {
        const t = T % 220;
        crouchPose(p, 1);
        p.fh = [4, -10]; p.bh = [2, -10];
        if (t < 30) { p.head[0] -= 3; p.neck[0] -= 1; }
        else if (t < 60) { p.head[0] += 2; p.neck[0] += 1; }
        else if (t < 110) { p.fh = [p.head[0] + 4, p.head[1] + 1]; p.bh = [p.head[0] + 3, p.head[1] - 1]; if (t > 85) p.fh = [p.head[0] + 5, p.head[1] + 5]; }
        else if (t < 140) {
          const j = Math.round(Math.sin((t - 110) / 30 * Math.PI) * 4);
          for (const k of ['hip', 'neck', 'head', 'fh', 'bh', 'ff', 'bf']) p[k][1] -= j;
          p.fh = [9, -17 - j]; p.bh = [-8, -16 - j];
        } else { const rub = (T >> 2) % 4 < 2 ? 1 : 0; p.fh = [4 + rub, -10]; p.bh = [2 - rub, -10]; }
        return true;
      },
      // VS: se frota las manos con malicia y señala al rival
      taunt(p, f, T) {
        const t = T % 90, rub = (T >> 1) % 4 < 2 ? 1 : 0;
        crouchPose(p, 2); p.neck[0] += 1; p.head[0] += 2;
        if (t < 55) { p.fh = [5 + rub, -10]; p.bh = [3 - rub, -10]; }
        else { p.fh = [12, -15]; p.bh = [-4, -10]; }
        return true;
      },
      // Victoria: "¡ta-dá!" con los brazos abiertos y reverencia teatral
      win(p, f, T) {
        const t = T % 130;
        if (t < 60) {
          const j = t < 20 ? Math.round(Math.sin(t / 20 * Math.PI) * 5) : 0;
          for (const k of ['hip', 'neck', 'head', 'fh', 'bh', 'ff', 'bf']) p[k][1] -= j;
          p.fh = [10, -20 - j]; p.bh = [-9, -19 - j]; p.head[1] -= 1;
          if (t >= 20 && (t >> 3) % 2) { p.fh[1] -= 1; p.bh[1] += 1; }               // "jazz hands"
        } else {
          p.neck[0] += 3; p.head[0] += 5; p.head[1] += 3; p.neck[1] += 1;            // reverencia
          p.fh = [2, -9]; p.bh = [-9, -15];
          p.bf = [-4, 0]; p.ff = [3, 0];
        }
        return true;
      },
      // Derrota: sentado abrazándose las rodillas, temblando
      lose(p, f, T) {
        const sh = (T >> 2) % 2;
        crouchPose(p, 5); p.ff = [5, -2]; p.bf = [3, -1];
        p.fh = [5, -7]; p.bh = [4, -6];
        p.head[0] += 1 + sh; p.head[1] += 2;
        return true;
      },
    },

    moves: {
      jab:    { s: 2, a: 2, e: 7,  hit: [{ box: [4, -16, 12, 7], d: 2, b: 2.0, g: 0.8, ang: 40 }], pose: { fh: [11, -13] } },
      ftilt:  { s: 5, a: 3, e: 13, hit: [{ box: [4, -12, 18, 8], d: 7, b: 2.6, g: 4.2, ang: 35 }], pose: { ff: [13, -8], fh: [-2, -14], bh: [-5, -12] } },
      utilt:  { s: 4, a: 5, e: 11, hit: [{ box: [-9, -36, 18, 18], d: 5, b: 3.0, g: 3.6, ang: 88 }], pose: { fh: [7, -29], upper: true } },
      dtilt:  { s: 3, a: 3, e: 9,  hit: [{ box: [4, -6, 16, 6], d: 4, b: 2.2, g: 2.4, ang: 25 }], pose: { ff: [14, -1], crouch: true } },
      // carrera: se tira de barriga deslizándose
      dash:   { s: 4, a: 10, e: 14, hit: [{ box: [2, -9, 18, 9], d: 8, b: 3.0, g: 4.0, ang: 55 }],
                pose(p, f, k) { crouchPose(p, 5); p.neck[0] += 6; p.head[0] += 9; p.head[1] += 3; p.fh = [14, -6]; p.bh = [11, -5]; p.ff = [-6, -2]; p.bf = [-9, -1]; },
                onFrame(f, t, g) { if (t < 14) f.vx = f.dir * 3.6; if (t % 3 === 0 && f.grounded) g.burst(f.x - f.dir * 4, f.y, 1, 'dust'); } },
      fsmash: { s: 12, a: 3, e: 22, smash: true, hit: [{ box: [5, -20, 20, 14], d: 14, b: 3.5, g: 9.6, ang: 38 }],
                pose: { fh: [16, -15], bh: [14, -11], wind: [-6, -14], bwind: [-7, -12], lean: 4 } },
      usmash: { s: 9, a: 6, e: 20, smash: true, hit: [{ box: [-10, -44, 20, 22], d: 13, b: 3.5, g: 9.0, ang: 88 }], pose: { fh: [8, -32], bh: [-6, -31], upper: true } },
      dsmash: { s: 7, a: 4, e: 20, smash: true, hit: [{ box: [-26, -7, 52, 8], d: 11, b: 3.1, g: 8.2, ang: 28, away: true }], pose: { ff: [14, -2], bf: [-14, -2], crouch: true } },
      nair:   { s: 3, a: 10, e: 9, air: true, land: 5, hit: [{ box: [-12, -24, 24, 24], d: 6, b: 2.5, g: 3.2, ang: 45, away: true }], pose: { spin: true } },
      fair:   { s: 5, a: 4, e: 12, air: true, land: 8, hit: [{ box: [4, -18, 16, 14], d: 9, b: 2.8, g: 5.2, ang: 40 }], pose: { ff: [12, -10], fh: [3, -20] } },
      bair:   { s: 5, a: 4, e: 13, air: true, land: 8, hit: [{ box: [-22, -18, 16, 12], d: 10, b: 3.0, g: 6.0, ang: 140 }], pose: { bf: [-13, -9], fh: [6, -16] } },
      uair:   { s: 4, a: 5, e: 11, air: true, land: 6, hit: [{ box: [-9, -40, 18, 18], d: 7, b: 2.8, g: 4.4, ang: 85 }], pose: { ff: [2, -28], fh: [8, -25] } },
      dair:   { s: 8, a: 4, e: 16, air: true, land: 11, hit: [{ box: [-6, -4, 12, 12], d: 10, b: 2.5, g: 4.8, ang: -80 }], pose: { ff: [1, 5], bf: [-2, 3] } },

      // ===== ESPECIALES (rápidos y sencillos) =====
      // CAMBIAZO: sacude la sábana; si lo golpean justo entonces, deja un muñeco de cartón
      // y aparece detrás del atacante con una patada. (Contra golpes lejanos, solo esquiva.)
      nspc:   { s: 3, a: 20, e: 14, air: true, land: 4, special: true, hit: [], cd: 50,
                pose(p, f, k, t) {
                  crouchPose(p, 1); p.neck[0] -= 1; p.head[0] -= 2;
                  const sw = t >= 3 && t < 23 ? ((t >> 2) % 2) : 0;
                  p.fh = [8, -19 + sw]; p.bh = [3, -12];
                },
                onFrame(f, t, g) { f.vx *= 0.8; if (!f.grounded) f.vy = Math.min(f.vy, 0.8); if (t === 3) Sfx.whoosh(); },
                counter(f, a, g) {
                  if (f.t < 3 || f.t >= 23 || a === f) return false;
                  f.decoy = { x: f.x, y: f.y, dir: f.dir, f0: g.frame };
                  g.burst(f.x, f.y - 12, 10, 'smoke'); Sfx.swap();
                  const side = sgn(a.x - f.x) || a.dir, nx = a.x + side * (a.S.hw + f.S.hw + 5), M = STAGE.main;
                  const ok = Math.abs(a.x - f.x) < 70 && (a.grounded ? a.plat && nx > a.plat.x1 + 2 && nx < a.plat.x2 - 2 : nx > M.x1 - 30 && nx < M.x2 + 30);
                  if (ok) {
                    f.x = nx; f.y = a.y; f.grounded = a.grounded; f.plat = a.grounded ? a.plat : null; f.vx = f.vy = 0;
                    f.dir = -side; a.hitlag = Math.max(a.hitlag, 14); f.invuln = Math.max(f.invuln, 12);
                    g.burst(f.x, f.y - 12, 8, 'smoke');
                    f.startMove('nspcHit', g);
                  } else { f.invuln = Math.max(f.invuln, 24); f.vx = -f.dir * 2.4; }
                  return true;
                },
                draw(c, f, t) {
                  if (t >= 24 || !f._pose) return;
                  const p = f._pose, hx = f.x + f.dir * p.fh[0], hy = f.y + p.fh[1];
                  drawSheet(c, hx, hy, f.dir, t, t < 3 ? 6 + t * 2 : 11);
                } },
      nspcHit: { s: 2, a: 3, e: 14, air: true, land: 6, special: true, hit: [{ box: [2, -16, 16, 12], d: 9, b: 3.4, g: 5.2, ang: 40 }],
                 pose: { ff: [13, -10], fh: [-3, -15], bh: [-6, -13] }, onStart() { Sfx.swing(); } },
      // BOMBA DE HUMO: la tira y rueda a través del humo (no se le puede golpear al empezar la rodada)
      sspc:   { s: 5, a: 14, e: 10, air: true, land: 8, special: true, keepVel: true,
                hit: [{ box: [2, -14, 14, 12], d: 6, b: 2.8, g: 4.0, ang: 45, on: [16, 19] }],
                pose(p, f, k, t) {
                  if (t < 5) { p.fh = [6, -20]; p.bh = [-4, -12]; return; }
                  if (t < 19) {                                                       // rodando: hecho una bola
                    const r = ((t - 5) >> 1) % 4, q = [[0, -1], [1, 0], [0, 1], [-1, 0]][r];
                    crouchPose(p, 7); p.head = [3 + q[0] * 2, -9 + q[1] * 2]; p.neck = [1, -6];
                    p.fh = [4 - q[1] * 3, -5 + q[0] * 3]; p.bh = [-3 + q[1] * 3, -5 - q[0] * 3];
                    p.ff = [3 + q[1], -2]; p.bf = [-3 - q[1], -2]; return;
                  }
                  p.fh = [10, -12]; p.ff = [6, -3];
                },
                onStart(f) { f.sideUsed = true; },
                onFrame(f, t, g) {
                  if (t < 5) { f.vx *= 0.7; f.vy *= 0.5; }
                  if (t === 5) { g.burst(f.x + f.dir * 6, f.y - 8, 12, 'smoke'); Sfx.smokePuff(); f.invuln = Math.max(f.invuln, 8); }
                  if (t >= 5 && t < 19) { f.vx = f.dir * 4.4; f.vy = 0; if (t % 3 === 0) g.burst(f.x - f.dir * 4, f.y - 5, 1, 'smoke'); }
                  else if (t >= 19) f.vx *= 0.8;
                },
                noGrav: (f, t) => t < 19 },
      // CAJA SORPRESA: se mete en una caja y un resorte lo lanza arriba; la caja vacía cae y golpea debajo
      uspc:   { s: 6, a: 14, e: 12, air: true, land: 12, special: true, keepVel: true, after: 'helpless', recovery: true,
                hit: [{ box: [-8, -34, 16, 28], d: 8, b: 3.2, g: 4.0, ang: 82, on: [6, 14] }],
                pose(p, f, k, t) {
                  if (t < 6) { crouchPose(p, 6); p.fh = [3, -6]; p.bh = [-2, -6]; return; }   // escondido en la caja
                  p.fh = [8, -29]; p.bh = [-6, -27]; p.ff = [1, -2]; p.bf = [-2, 0]; p.head[1] -= 1;
                },
                onStart(f) { f.upUsed = true; },
                onFrame(f, t, g) {
                  if (t < 6) { f.vx *= 0.5; f.vy = Math.min(f.vy, 0.5); }
                  if (t === 6) {
                    f.grounded = false; f.vy = -8.9; f.vx = f.inp.mx * 1.6; f.trail = 1; Sfx.boing();
                    g.spawnProjectile(f, { kind: 'tbox', x: 0, y: -4, vx: 0, vy: 1.2, grav: 0.32, life: 90, r: 6, silent: true, quiet: true,
                      h: { d: 7, b: 2.8, g: 3.0, ang: -70 } });
                  }
                  if (t > 6 && t < 20) { f.vx = clamp(f.vx + f.inp.mx * 0.1, -2.2, 2.2); if (t % 2) f.trail = 1; }
                },
                draw(c, f, t) { if (t < 6) drawBox(c, f.x, f.y, 0, 0); else if (t < 9) drawBox(c, f.x, f.y + (t - 6) * 3, 3, 8); } },
      // CÁSCARA: deja una cáscara de plátano (una a la vez); el rival que la pisa resbala y cae
      dspc:   { s: 6, a: 1, e: 12, air: true, land: 6, special: true, hit: [],
                pose(p, f, k, t) { if (t < 6) { crouchPose(p, 2); p.fh = [4, -14]; } else { crouchPose(p, 4); p.fh = [9, -3]; } },
                onFrame(f, t, g) {
                  f.vx *= 0.7;
                  if (t === 6) {
                    g.spawnProjectile(f, { kind: 'peel', x: 9, y: f.grounded ? -2 : -6, vx: f.grounded ? 0 : 0.6, vy: 0, grav: f.grounded ? 0 : 0.3,
                      life: 600, r: 4, max: 1, silent: true, quiet: true, rest: true, h: { d: 4, b: 4.2, g: 1.4, ang: 84 } });
                    Sfx.peel();
                  }
                },
                draw(c, f, t) { if (t < 6 && f._pose) drawPeel(c, f.x + f.dir * f._pose.fh[0], f.y + f._pose.fh[1] + 1); } },

      // ===== ATAQUES RUBÍ (ver ruby.js) =====
      // Comeback — ¡SORPRESA!: se mete de un salto en una caja de regalo que sale disparada y él asoma
      // con un guante de resorte. Si no hay nadie: la caja se abre con confeti y queda en ridículo.
      rubyCb: { s: 14, a: 6, e: 26, special: true, keepVel: true, rubyName: '¡SORPRESA!', aiRange: [0, 40],
                hit: [{ box: [10, -22, 26, 16], d: 25, b: 4.8, g: 9.4, ang: 38 }],
                pose(p, f, k, t) {
                  if (t < 4) { crouchPose(p, 2); p.fh = [6, -22]; p.bh = [-5, -20]; return; }   // ¡hop!
                  if (t < 20) { crouchPose(p, 9); p.head[1] += 2; p.fh = [3, -4]; p.bh = [-2, -4]; p.ff = [2, 0]; p.bf = [-2, 0]; return; }   // dentro de la caja
                  if (f.landedHit) { p.fh = [9, -22]; p.bh = [-8, -21]; return; }       // ¡jeje!
                  crouchPose(p, 2); p.fh = [p.head[0] + 3, p.head[1] + 1]; p.bh = [p.head[0] + 2, p.head[1] - 1];   // queda en ridículo
                },
                onFrame(f, t, g) {
                  if (t === 4) { g.burst(f.x, f.y - 6, 6, 'smoke'); Sfx.boing(); }
                  if (t < 14) f.vx *= 0.6;
                  else if (t < 20) { f.vx = f.dir * 5.2; if (t % 2) g.burst(f.x - f.dir * 6, f.y, 1, 'dust'); }
                  else f.vx *= 0.7;
                  if (t === 14) Sfx.swing();
                  if (t === 20 && !f.landedHit) {                                    // nada: ¡confeti!
                    Sfx.peel(); Sfx.boing();
                    for (let i = 0; i < 18; i++) g.fx.push({ kind: 'part', ptype: 'spark', x: f.x, y: f.y - 14, vx: (((i * 7) % 11) - 5) * 0.35, vy: -1.6 - (i % 4) * 0.5, t: 0, life: 34, size: 1, col: ['#ff5f5f', '#ffd34a', '#3ec96b', '#3d7ef2', '#c07aff'][i % 5] });
                  }
                },
                draw(c, f, t) {
                  if (t < 4 || t >= 24) return;
                  drawBox(c, f.x, f.y, t >= 14 ? 3 : 0, 0);
                  if (t >= 14 && t < 22) {                                           // el guante de resorte
                    const ext = Math.min(1, (t - 13) / 3) * 24, x0 = f.x + f.dir * 4, y = Math.round(f.y - 14);
                    for (let i = 0; i < ext; i += 2) px(c, Math.round(x0 + f.dir * i), y + ((i >> 1) % 2 ? 1 : -1), i % 4 ? '#d8e0ff' : '#8a8fb8');
                    const gx = Math.round(x0 + f.dir * ext);
                    rect(c, gx - 4, y - 5, 9, 10, OUTLINE); rect(c, gx - 3, y - 4, 7, 8, '#e8443f'); rect(c, gx - 3, y - 4, 3, 2, '#ff9a76'); rect(c, gx - f.dir * 3, y + 2, 2, 2, '#9c1f3c');
                  }
                } },
      // Ultimate — ¡TODOS SON PILLO!: sacude la sábana como torero; si acierta, empieza la técnica (ultimates.js)
      rubyUlt: { s: 8, a: 6, e: 22, special: true, rubyName: '¡TODOS SON PILLO!', aiRange: [0, 34],
                 hit: [{ box: [6, -24, 22, 22], ult: true, d: 0, b: 0, g: 0, ang: 40 }],
                 pose(p, f, k, t) { crouchPose(p, 1); p.fh = t < 8 ? [-4, -20] : [11, -18]; p.bh = [3, -12]; p.neck[0] += t < 8 ? -1 : 2; p.head[0] += t < 8 ? -2 : 3; },
                 onFrame(f, t) { f.vx *= 0.7; if (t === 8) Sfx.whoosh(); },
                 draw(c, f, t) { if (!f._pose || t >= 20) return; drawSheet(c, f.x + f.dir * f._pose.fh[0], f.y + f._pose.fh[1], f.dir, t, 11); } },
    },

    // el muñeco de cartón del Cambiazo
    overlay(c, f, frame) { if (f.decoy) drawDecoy(c, f, f.decoy, frame); },
  });

  // ------------------------------------------------------------
  //  Escena de selección: TRASTIENDA DEL TEATRO (telón, perchero de disfraces, cajas sorpresa)
  // ------------------------------------------------------------
  const ch = CHARACTERS.tinyme_pillo;
  ch.art = { drawSheet, drawBox, drawCard, drawBundle, SHEET };     // utilería para su Ultimate (ultimates.js)
  ch.scene = {
    base(c, W, H, gy) {
      const fy = gy - 4;
      sceneGrad(c, 0, 0, W, fy, ['#140b1c', '#1f1129', '#2a1834', '#331d3c', '#3b2242']);
      // pared de tablas
      for (let x = 0; x < W; x += 9) { rect(c, x, 0, 1, fy, '#120a18'); rect(c, x + 1, 0, 1, fy, '#45294f'); }
      for (let x = 4; x < W; x += 18) for (let y = 6; y < fy - 4; y += 23) px(c, x, y, '#5d3a66');
      // telón rojo a la izquierda, recogido con un cordón dorado
      const cw = Math.round(W * 0.2);
      for (let x = 0; x < cw; x++) {
        const fold = (x % 6), col = fold < 2 ? '#b8243a' : fold < 4 ? '#8e1830' : '#5e0f22';
        const bulge = x > cw * 0.45 ? Math.round((x - cw * 0.45) * 0.8) : 0;
        const tie = Math.round(fy * 0.55);
        for (let y = 0; y < fy; y++) {
          const inside = y < tie ? x < cw - Math.round((tie - y) * 0.05) : x < cw - bulge + Math.round((y - tie) * 0.25);
          if (inside) px(c, x, y, y % 23 === 0 && fold === 1 ? '#e04a5a' : col);
        }
      }
      rect(c, 0, Math.round(fy * 0.55) - 1, cw - 2, 3, '#f4c03a'); rect(c, 0, Math.round(fy * 0.55) - 1, cw - 2, 1, '#fff08c');
      rect(c, cw - 4, Math.round(fy * 0.55) + 2, 3, 5, '#c8901e'); px(c, cw - 3, Math.round(fy * 0.55) + 7, '#f4c03a');
      // perchero de disfraces a la derecha
      const rx0 = Math.round(W * 0.66), rx1 = W - 4, ry = Math.round(fy * 0.3);
      rect(c, rx0, ry, rx1 - rx0, 2, '#8a8fb8'); rect(c, rx0, ry, rx1 - rx0, 1, '#d8e0ff');
      rect(c, rx0, ry, 2, fy - ry, '#5d6088'); rect(c, rx1 - 2, ry, 2, fy - ry, '#5d6088');
      const clothes = [['#3d7ef2', '#263f9c'], ['#3ec96b', '#1d7448'], ['#f4c03a', '#b06a1f'], ['#e8443f', '#9c1f3c'], ['#c07aff', '#5a2a9c'], ['#33d6d0', '#1a7d8f']];
      for (let i = 0, x = rx0 + 4; x < rx1 - 8; i++, x += 9) {
        const [m, d] = clothes[i % clothes.length], len = 18 + (i * 7) % 9;
        pline(c, x + 3, ry + 2, x + 3, ry + 4, 1, '#d8e0ff');
        rect(c, x - 1, ry + 4, 9, len + 2, OUTLINE);
        rect(c, x, ry + 5, 7, len, m); rect(c, x + 5, ry + 5, 2, len, d); rect(c, x, ry + 5, 7, 2, d);
        if (i % 3 === 0) for (let y = ry + 9; y < ry + 5 + len; y += 4) rect(c, x + 1, y, 4, 1, '#ffffff');   // rayas
        if (i % 3 === 1) px(c, x + 3, ry + 11, '#ffffff');
      }
      // cajas sorpresa apiladas (izquierda, delante del telón)
      const bx = Math.round(W * 0.24);
      drawBox(c, bx, fy, 0, 0); drawBox(c, bx + 13, fy, 0, 0); drawBox(c, bx + 6, fy - 12, 0, 0);
      // suelo de tablas del escenario
      rect(c, 0, fy, W, 1, '#0b0610');
      sceneGrad(c, 0, fy + 1, W, H - fy - 1, ['#6b4a30', '#553822', '#3d2818', '#24160c']);
      for (let y = fy + 3; y < H; y += 4) rect(c, 0, y, W, 1, '#2a180c');
      for (let y = fy + 1, r = 0; y < H; y += 4, r++) for (let x = (r * 11) % 23; x < W; x += 23) rect(c, x, y, 1, 3, '#2a180c');
    },
    anim(c, W, H, gy, T) {
      // foco colgante que se balancea, con su cono de luz y polvo flotando
      const sw = Math.sin(T * 0.025) * 6, lx = Math.round(W / 2 + sw), ly = 10;
      pline(c, Math.round(W / 2), 0, lx, ly, 1, '#5d6088');
      withAlpha(c, 0.1, () => { for (let y = ly + 4; y < gy; y++) { const k = (y - ly) / (gy - ly), hw = Math.round(4 + k * 30), cx = Math.round(lx + (W / 2 - lx) * k); rect(c, cx - hw, y, hw * 2, 1, '#fff3c8'); } });
      rect(c, lx - 4, ly - 1, 9, 5, OUTLINE); rect(c, lx - 3, ly, 7, 3, '#5d6088'); rect(c, lx - 3, ly + 3, 7, 1, '#fff3c8');
      for (let i = 0; i < 14; i++) {
        const y = gy - ((i * 37 + T * 0.3) % (gy - 16)), k = (y - ly) / (gy - ly);
        const x = Math.round(lx + (W / 2 - lx) * k + Math.sin(T * 0.02 + i) * (4 + k * 22));
        if ((T + i * 9) % 50 < 38) px(c, x, Math.round(y), '#fff3c8');
      }
    },
    platform(c, cx, gy, T, W) {
      // tarima con una estrella pintada (marca de posición)
      const w = Math.min(64, W - 8), x0 = Math.round(cx - w / 2);
      rect(c, x0 - 1, gy - 1, w + 2, 10, OUTLINE);
      rect(c, x0, gy, w, 2, '#c08c52'); rect(c, x0, gy + 2, w, 5, '#8a5a30'); rect(c, x0, gy + 7, w, 1, '#5a3418');
      for (let x = x0 + 8; x < x0 + w; x += 12) rect(c, x, gy + 2, 1, 5, '#5a3418');
      const st = ['..Y..', 'YYYYY', '.YYY.', 'Y...Y'];
      tinyMatrix(c, st, cx - 2, gy + 2, { Y: (T >> 4) % 2 ? '#ffd34a' : '#f4c03a' });
    },
  };
})();
