'use strict';
// ============================================================
//  BURLAS — una por luchador y una por estilo de TinyME
// ------------------------------------------------------------
//  Botón de burla: Teclado 1 I / E · Teclado 2 N / Num 6 · Mando: Vista / Create / −
//  Solo de pie en el suelo, quieto y con las manos libres. Dura lo suyo y no se puede
//  cortar: si te pegan en plena burla, te la comes. No hace daño ni carga el rubí.
//
//  Cada una se lee por la SILUETA de la pose (los luchadores miden ~24 px): nada de
//  textos ni detalles de 1 píxel. La utilería sale de t (el frame de la burla), nunca
//  de Math.random: todas las pantallas la ven igual. Las de TinyME no dependen de la ropa.
//
//  ch.burla = { dur, start(f, g), frame(f, t, g), pose(p, f, t, z), back(c, f, p, A, t), front(c, f, p, A, t) }
//   back / front: utilería detrás / delante del cuerpo (en el lienzo del sprite, mirando a la derecha)
// ============================================================
(() => {
  const ease = (t, a, b) => clamp((t - a) / (b - a), 0, 1);
  const mix = (a, b, k) => [Math.round(lerp(a[0], b[0], k)), Math.round(lerp(a[1], b[1], k))];
  const lift = (p, d) => { for (const k of ['hip', 'neck', 'head', 'fh', 'bh', 'ff', 'bf']) p[k][1] -= d; };
  const burla = (id, def) => { if (CHARACTERS[id]) CHARACTERS[id].burla = def; };

  // ---------------- 🔥 REDSTEIN: clava la espada y se apoya en ella ----------------
  burla('redstein', {
    dur: 96,
    frame(f, t, g) {
      if (t === 2) Sfx.swing();
      if (t === 29) { Sfx.clank(); g.burst(f.x + f.dir * 9, f.y, 5, 'dust'); }
      if (t === 34) Sfx.saber();
    },
    pose(p, f, t) {
      if (t < 22) { p.sword = 2.55 + t * 0.55; p.fire = 1; p.fh = [6, -16]; p.neck[0] += 1; }            // floritura
      else if (t < 28) { p.sword = 1.57; p.fire = 1; p.fh = [8, -24]; p.bh = [-4, -13]; p.head[1] -= 1; }   // la alza, punta abajo
      else if (t < 32) { crouchPose(p, 2); p.sword = 1.57; p.fire = 1; p.fh = [9, -12]; p.bh = [-4, -11]; } // ¡la clava!
      else {                                                                     // apoyado en el pomo, piernas cruzadas
        p.sword = 1.57; p.fire = 1; p.fh = [9, -12]; p.bh = [-2, -9];
        p.neck[0] += 2; p.head[0] += 3;
        p.ff = [-1, 0]; p.bf = [3, 0];
        if (t > 56 && (t >> 3) % 2) p.bf[1] -= 1;                                // golpecitos con el pie
        if (t > 44 && t < 56 && (t >> 2) % 2) p.head[1] += 1;                    // "¿eso es todo?"
      }
    },
  });

  // ---------------- 🌪️ BRISA: un remolino sobre la mano, y a volar ----------------
  const WHIRL = ['#ffffff', '#bfeeff', '#7ccbe8', '#4a9cc8'];
  function whirl(c, cx, cy, t, rows) {                                         // embudo de viento de ~6 px de alto
    const W = [7, 6, 5, 4, 3, 2];
    for (let j = 6 - rows; j < 6; j++) {
      const w = W[j], ox = Math.round(Math.sin(t * 0.5 + j * 0.9)), x0 = cx - (w >> 1) + ox, y = cy - 6 + j;
      rect(c, x0 - 1, y, w + 2, 1, OUTLINE);
      for (let i = 0; i < w; i++) px(c, x0 + i, y, WHIRL[(i + j + (t >> 1)) % 4]);
    }
  }
  burla('brisa', {
    dur: 80,
    frame(f, t) { if (t === 8) Sfx.whoosh(); if (t === 14) Sfx.gust(0.35); if (t === 56) Sfx.toss(); },
    pose(p, f, t) {
      if (t < 56) {
        const k = ease(t, 0, 8), b = t > 10 ? (t >> 2) % 2 : 0;
        p.fh = mix(p.fh, [6, -26 + b], k); p.bh = [-3, -11]; p.head[1] -= 1;
      } else if (t < 62) { p.fh = [-5, -24]; p.neck[0] -= 1; p.head[0] -= 1; }   // ¡lo lanza por encima del hombro!
      else { p.fh = [3, -9]; p.bh = [-2, -9]; p.head[0] += 1; }                  // manos en la cintura
    },
    front(c, f, p, A, t) {
      if (t >= 8 && t < 56) { const h = A(p.fh); whirl(c, h[0], h[1] - 2, t, Math.min(6, 1 + ((t - 8) >> 1))); }
      else if (t >= 56 && t < 76) {                                              // sale volando hacia atrás y se deshace
        const k = t - 56, h = A([6 - k * 2.2, -28 - k * 1.3]);
        whirl(c, h[0], h[1], t, Math.max(1, 6 - (k >> 2)));
      }
    },
  });

  // ---------------- 🔮 RUNA: flota leyendo su grimorio, aburrida ----------------
  const BOOK = { c: '#5a2a9c', cd: '#3a1a6a', g: '#ffd34a', pg: '#f4ecd8', pd: '#d8c8a8', ln: '#9a8a70' };
  burla('runa', {
    dur: 88,
    frame(f, t) { if (t === 6) Sfx.appear(); if (t === 32) Sfx.brush(); if (t === 62) Sfx.bookSnap(); },
    pose(p, f, t) {
      const b = 3 + Math.round(Math.sin(t * 0.08));
      lift(p, b); p.ff = [2, 2 - b]; p.bf = [-2, 3 - b];
      p.staff = -1.57; p.fh = [10, -14 - b];
      p.bh = [6, -11 - b];
      if (t > 8 && t < 62) { p.head[0] += 1; p.head[1] += 1; }                  // mira el libro
    },
    front(c, f, p, A, t) {
      const h = A(p.bh), x = h[0] + 1, y = h[1] - 2;
      if (t < 8 || t >= 62) {                                                    // cerrado
        const up = t < 8 ? Math.max(0, 6 - t) : 0;
        rect(c, x - 3, y - 3 + up, 6, 5, OUTLINE); rect(c, x - 2, y - 2 + up, 4, 3, BOOK.c);
        rect(c, x - 2, y - 2 + up, 1, 3, BOOK.g); px(c, x + 1, y - 1 + up, BOOK.g);
        if (t >= 64 && t < 80) {                                                  // destellito al cerrarlo de golpe
          const s = (t >> 1) % 2, sx = x + 2, sy = y - 6;
          px(c, sx, sy, '#ffffff'); if (s) { px(c, sx - 1, sy, BOOK.g); px(c, sx + 1, sy, BOOK.g); px(c, sx, sy - 1, BOOK.g); px(c, sx, sy + 1, BOOK.g); }
        }
        return;
      }
      rect(c, x - 5, y - 3, 10, 5, OUTLINE);                                    // abierto: tapas y dos páginas
      rect(c, x - 4, y + 1, 8, 1, BOOK.c);
      rect(c, x - 4, y - 2, 4, 3, BOOK.pg); rect(c, x, y - 2, 4, 3, BOOK.pd);
      px(c, x - 3, y - 1, BOOK.ln); px(c, x - 2, y - 1, BOOK.ln); px(c, x + 1, y - 1, BOOK.ln); px(c, x + 2, y, BOOK.ln);
      if (t >= 30 && t < 38) { const k = x + 3 - (t - 30); rect(c, k, y - 3, 1, 4, '#ffffff'); }   // pasa una página
    },
  });

  // ---------------- 🪨 BLOQUE: se golpea el pecho como un gorila ----------------
  const HITS = [8, 16, 24, 32, 40, 48];
  const PEB = [[-0.7, -1.5], [0.9, -2.1], [1.7, -1.1]];
  burla('bloque', {
    dur: 74,
    frame(f, t) { if (HITS.includes(t)) Sfx.chestThump(); if (t === 56) Sfx.growl(); },
    pose(p, f, t) {
      if (t < 56) {
        crouchPose(p, 1);
        const ph = t % 8, side = (t >> 3) % 2, hit = t >= 8 && ph < 3;
        p.fh = side === 0 && hit ? [4, -19] : [11, -19];
        p.bh = side === 1 && hit ? [2, -20] : [-6, -20];
        if (t >= 8) p.head[1] -= 1;
      } else { p.fh = [10, -36]; p.bh = [-8, -35]; p.head[1] -= 2; p.neck[1] -= 1; }   // ¡ROAR!
    },
    front(c, f, p, A, t) {                                                       // piedritas que saltan del pecho
      for (const h of HITS) {
        const a = t - h; if (a < 0 || a >= 24) continue;
        PEB.forEach(([vx, vy], i) => {
          const s = (h >> 3) % 2 ? 1 : -1, x = 3 + vx * s * a, y = -19 + vy * a + 0.17 * a * a;
          if (y > 0) return;
          const q = A([x, y]);
          rect(c, q[0], q[1], 2, i === 1 ? 2 : 1, i === 1 ? '#d8cfb8' : '#a89e86');
        });
      }
    },
  });

  // ---------------- 🤖 MANIQUÍ: baile del robot ----------------
  const ROBO = [
    { fh: [13, -16], bh: [11, -16] },                       // brazos al frente
    { fh: [1, -31], bh: [-1, -9], hx: -1 },                 // uno arriba, otro abajo
    { fh: [13, -17], bh: [-11, -17], cr: 1 },               // en cruz
    { fh: [2, -9], bh: [-1, -31], hx: 1 },                  // al revés
    { fh: [13, -16], bh: [11, -16], cr: 3 },                // brazos al frente, agachado
  ];
  burla('maniqui', {
    dur: 72,
    frame(f, t) { if (t % 12 === 0 && t < 60) Sfx.robo(t / 12); if (t === 60) Sfx.robo(5); },
    pose(p, f, t) {
      if (t >= 60) { p.fh = [3, -27]; p.bh = [-3, -12]; p.head[1] -= 1; return; }   // "listo"
      const R = ROBO[(t / 12) | 0];
      if (R.cr) crouchPose(p, R.cr);
      p.fh = R.fh.slice(); p.bh = R.bh.slice();
      if (R.hx) p.head[0] += R.hx;
    },
  });

  // ---------------- ⛰️ COLOSO: bostezo enorme (y los pajaritos se van) ----------------
  const BIRDS = [[-6, -56, -0.9, -1.2], [1, -59, 0.5, -1.4], [7, -55, 1.1, -1.0]];
  burla('coloso', {
    dur: 96,
    frame(f, t, g) {
      if (t === 18) Sfx.yawn();
      if (t === 26) g.shake = Math.max(g.shake, 2);
      if (t === 30 || t === 38) Sfx.chirp();
    },
    pose(p, f, t) {
      const R = { fh: p.fh.slice(), bh: p.bh.slice() }, UP = { fh: [26, -66], bh: [-20, -64] };
      if (t < 18) { const k = ease(t, 0, 18); p.fh = mix(R.fh, UP.fh, k); p.bh = mix(R.bh, UP.bh, k); p.head[1] -= Math.round(2 * k); }
      else if (t < 62) {
        p.fh = UP.fh.slice(); p.bh = UP.bh.slice(); p.roar = 1; p.head[1] -= 3; p.head[0] -= 2; p.neck[1] -= 1;
        if (t < 50 && (t >> 1) % 2) for (const k of ['hip', 'neck', 'head']) p[k][0] += 1;   // tiembla de gusto
      } else if (t < 80) { const k = ease(t, 62, 80); p.fh = mix(UP.fh, R.fh, k); p.bh = mix(UP.bh, R.bh, k); }
      else { p.fh = [14, -30]; p.bh = [-12, -26]; }                              // se soba la barriga
    },
    front(c, f, p, A, t) {
      if (t >= 24 && t < 50 && t % 2) { const q = A([-14 + ((t * 7) % 28), -1]); px(c, q[0], q[1], '#c8b890'); }   // polvito
      if (t < 30) return;
      for (const [x0, y0, vx, vy] of BIRDS) {
        const a = t - 30; if (a > 44) continue;
        const q = A([x0 + vx * a, y0 + vy * a - 0.01 * a * a]), up = (t >> 2) % 2;
        rect(c, q[0] - 2, q[1] - 2, 6, 4, OUTLINE);
        px(c, q[0], q[1], '#ffffff'); px(c, q[0] + 1, q[1], '#ffd34a');
        px(c, q[0] - 1, q[1] - up, '#e8e4ff'); px(c, q[0] + 2, q[1] - up, '#e8e4ff');
      }
    },
  });

  // ================== TinyME ==================

  // ---------------- 🎭 PILLO: se da la vuelta y se da palmaditas en el trasero ----------------
  burla('tinyme_pillo', {
    dur: 80,
    frame(f, t) {
      if (t === 8 || t === 56) { f.dir = -f.dir; Sfx.boing(); }                // se da la vuelta (y vuelve)
      if (t >= 14 && t < 52 && (t - 14) % 10 === 4) Sfx.pat();
    },
    pose(p, f, t) {
      if (t < 8) { crouchPose(p, 2); return; }
      if (t < 14 || (t >= 56 && t < 62)) { lift(p, 3); p.ff = [3, -3]; p.bf = [-3, -2]; return; }   // saltito
      if (t < 56) {                                                             // agachado, el trasero hacia el rival
        const ph = (t - 14) % 10, w = (t >> 2) % 2;
        p.neck[0] += 3; p.head[0] += 4; p.neck[1] += 2; p.head[1] += 2; p.hip[0] -= 1 + w;
        p.fh = [7, -6]; p.bh = ph < 4 ? [-7, -14] : [-6, -9];
        return;
      }
      p.fh = [-1, -24]; p.bh = [-3, -24]; p.head[0] += 1;                      // manos detrás de la cabeza, tan pancho
      if ((t >> 3) % 2) p.ff[1] -= 1;
    },
  });

  // ---------------- 🤼 LUCHADOR: doble bíceps y señala al rival ----------------
  burla('tinyme_luchador', {
    dur: 84,
    frame(f, t) { if (t === 2) Sfx.crowd(); if (t === 32) Sfx.bell(1); },
    pose(p, f, t) {
      if (t < 30) { const pump = (t >> 3) % 2; p.fh = [7, -23 + pump]; p.bh = [-7, -23 + pump]; p.head[1] -= 1; p.ff = [5, 0]; p.bf = [-5, 0]; }
      else if (t < 58) { p.fh = [14, -17]; p.bh = [-2, -9]; p.neck[0] += 1; p.head[0] += 1; }      // ¡tú!
      else { p.fh = [3, -29]; p.bh = [-5, -10]; p.head[1] -= 1; if (t < 66) lift(p, (t >> 1) % 2 ? 2 : 1); }   // el campeón
    },
  });

  // ---------------- 🎨 PINTOR: hace girar el pincel y salpica el suelo ----------------
  const SPLAT = [[13, -1], [14, -1], [15, -1], [16, -1], [17, -1], [14, -2], [15, -2], [16, -2], [12, 0], [13, 0], [18, 0], [19, -1], [11, -1], [16, 0]];
  const brushA = t => t < 40 ? t * 0.7 : t < 46 ? -2.2 : t < 52 ? 0.3 : -0.8;
  burla('tinyme_pintor', {
    dur: 82,
    frame(f, t) { if (t < 40 && t % 10 === 0) Sfx.brush(); if (t === 50) Sfx.splat(0.6); },
    pose(p, f, t) {
      p.bh = [-5, -11];                                                          // la paleta
      if (t < 40) p.fh = [8, -14];
      else if (t < 46) { p.fh = [5, -22]; p.head[0] -= 1; }
      else if (t < 52) { p.fh = [12, -12]; p.neck[0] += 1; p.head[0] += 2; }
      else { p.fh = [6, -12]; p.head[0] += 1; }
    },
    front(c, f, p, A, t) {
      const C = CHARACTERS.tinyme_pintor.art, col = C.RAIN[(t >> 3) % C.RAIN.length], h = A(p.fh), a = brushA(t);
      const o = A([0, 0]), r = A([1, 0]), sx = r[0] - o[0] || 1;               // (lienzo del sprite: siempre mirando a la derecha)
      C.drawBrush(c, h[0], h[1], Math.cos(a) * sx, Math.sin(a), col, 0);
      if (t >= 46 && t < 52) {                                                   // gotas en el aire
        for (let i = 0; i < 3; i++) { const q = A([12 + (t - 46) * 1.2 + i, -16 + (t - 46) * 3 + i * 2]); if (q[1] < A([0, -1])[1]) rect(c, q[0], q[1], 1, 1, C.RAIN[(i + 2) % C.RAIN.length]); }
      }
      if (t >= 51) {                                                             // la mancha (se desvanece al final)
        const fade = Math.max(0, t - 66);
        SPLAT.forEach(([x, y], i) => { if ((i * 5) % 14 < 14 - fade) { const q = A([x, y]); px(c, q[0], q[1], C.RAIN[(i % 3) + 1]); } });
      }
    },
  });

  // ---------------- 🧱 CONSTRUCTOR: hora del refrigerio ----------------
  const SIT = { hip: [-4, -10], neck: [-3, -17], head: [-3, -23], ff: [5, -1], bf: [3, 0], fh: [3, -13], bh: [-9, -11] };
  burla('tinyme_constructor', {
    dur: 100,
    frame(f, t, g) {
      if (t === 10) { Sfx.brick(); g.burst(f.x - f.dir * 2, f.y, 4, 'dust'); }
      if (t === 44) Sfx.sip();
      if (t === 92) { Sfx.brick(); g.burst(f.x - f.dir * 2, f.y - 4, 6, 'dust'); }
    },
    pose(p, f, t) {
      if (t < 10) { p.head[1] -= 1; p.head[0] -= 1; return; }                    // mira caer el bloque
      const k = t < 16 ? ease(t, 10, 16) : t < 86 ? 1 : 1 - ease(t, 86, 94);
      for (const key in SIT) p[key] = mix(p[key], SIT[key], k);
      if (t >= 40 && t < 56) p.fh = mix(p.fh, [0, -20], k);                      // sorbito
    },
    back(c, f, p, A, t) {
      if (t >= 92) return;
      const drop = t < 10 ? Math.round((10 - t) * 3) : 0, q = A([-14, -8 - drop]);
      CHARACTERS.tinyme_constructor.art.drawBlock(c, q[0], q[1], 11, 8, 0);
    },
    front(c, f, p, A, t) {
      if (t < 16 || t >= 86) return;
      const h = A(p.fh), x = h[0] - 1, y = h[1] - 3;                             // la taza
      rect(c, x - 1, y - 1, 5, 5, OUTLINE); rect(c, x, y, 3, 3, '#f4f4fa'); rect(c, x, y, 3, 1, '#6a3a20');
      px(c, x + 3, y + 1, '#f4f4fa');
      if (t < 40 || t >= 56) for (let i = 0; i < 2; i++) {                        // vapor
        const a = (t + i * 7) % 14; if (a > 10) continue;
        px(c, x + 1 + Math.round(Math.sin((t + i * 7) * 0.45)), y - 2 - (a >> 1), '#e8e8f4');
      }
    },
  });

  // ---------------- 🎸 ROCKERO: riff rapidísimo ----------------
  const RIFF = [659, 784, 880, 988, 1175, 988, 880, 784];
  burla('tinyme_rockero', {
    dur: 72,
    start(f) { f._burlaBeat = -99; },
    frame(f, t, g) {
      const R = CHARACTERS.tinyme_rockero.art;
      if (t < 58 && t % 6 === 0) Sfx.gtrNote(RIFF[(t / 6 | 0) % 8], 0.12);
      if (t > 2 && t < 58 && R.beatOf(g.frame) === 0) { f._burlaBeat = t; Sfx.powerChord(0.5); }   // ¡en el pulso: chispa extra!
      if (t === 58) Sfx.powerChord(0.8);
    },
    pose(p, f, t) {
      if (t < 58) {
        p.play = 1; p.fh = [11, -18]; p.bh = [1, -10 + ((t >> 1) % 2) * 2];
        p.neck[0] -= 1; p.head[0] -= 1; p.head[1] += (t >> 3) % 2;               // cabecea al ritmo
      } else { p.play = 1; p.fh = [6, -30]; p.bh = [1, -16]; if (t < 64) lift(p, 2); }   // ¡guitarra al cielo!
    },
    front(c, f, p, A, t) {
      const R = CHARACTERS.tinyme_rockero.art;
      for (let s = 4; s < 56; s += 10) {                                         // notas que salen volando
        const a = t - s; if (a < 0 || a >= 20) continue;
        const q = A([8 + a * 0.6 + ((s / 10) % 2) * 3, -16 - a * 1.1]);
        R.drawNote(c, q[0], q[1], (s / 10) % 2 ? R.NEON.c : R.NEON.p, a > 14 ? 0.5 : 1);
      }
      const k = t - (f._burlaBeat ?? -99);
      if (k >= 0 && k < 8) {                                                     // chispa del pulso
        const q = A([4, -14]), r = 2 + (k >> 1);
        for (const [dx, dy] of [[r, 0], [-r, 0], [0, r], [0, -r]]) px(c, q[0] + dx, q[1] + dy, R.NEON.g);
        px(c, q[0], q[1], '#ffffff');
      }
    },
  });
})();
