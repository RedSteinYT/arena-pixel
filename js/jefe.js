'use strict';
// ============================================================
//  JEFE FINAL: CLAUDE  (PROTOTIPO — se prueba en pruebas/jefe.html; el juego no lo carga)
// ------------------------------------------------------------
//  Un ser de luz naranja que flota: núcleo radiante con ojos, rayos que giran, un anillo de
//  bloques de datos y dos manos hechas de bloques de píxel. No es jugable: no tiene botones,
//  así que puede tocar TODO (la arena, la física, los eventos, a ti mismo).
//
//  Por dentro es un Fighter más (equipo 1) para que TODOS los golpes, proyectiles y Ultimates
//  del juego le peguen sin código repetido; pero su update es propio (sin física) y el daño
//  que recibe se convierte en VIDA (barra arriba). Este archivo solo "envuelve" funciones del
//  motor cuando la pelea es la del jefe: index.html y game.js no se tocan.
//
//  6 fases (cada una mide un dominio distinto de los controles):
//   1 EL ARQUITECTO   mueve, borra y crea plataformas (movimiento y volver al escenario)
//   2 LAS REGLAS      gravedad baja/doble, hielo, viento, cámara lenta, MOVIMIENTO invertido
//   3 TE LEO          se vuelve inmune al golpe que más repites (variar)
//   4 COPIAS          clones de tu luchador; uno usa tus golpes favoritos
//   5 TODO A LA VEZ   salta por todas las arenas con sus eventos, y mezcla todo lo anterior
//   6 ÚLTIMA LÍNEA    el suelo se encoge y dispara un rayo gigante que hay que PARAR (escudo
//                     justo a tiempo); después te da el rubí y lo terminas con tu Ultimate
// ============================================================
const Jefe = (() => {
  const COL = { white: '#fffaf0', core: '#fff1cf', hot: '#ffd27a', m: '#ff9f45', o: '#f0782e', d: '#c4502a', dd: '#7c2a22', deep: '#3a1220', glow: '#ff9a4a' };
  const PAL = { main: '#f0782e', dark: '#7c2a22', light: '#ffd27a', glow: '#fff1cf' };
  const PH_NAMES = ['', 'EL ARQUITECTO', 'LAS REGLAS', 'TE LEO', 'COPIAS', 'TODO A LA VEZ', 'ÚLTIMA LÍNEA'];
  const PARRY_WIN = 18;                        // fotogramas de escudo recién puesto que cuentan como PARADA
  // RAYO DE CIERRE: cada fase termina con un rayo que hay que PARAR. Cada uno, más rápido y con más furia
  const CLOSE = {
    chg: [0, 104, 94, 84, 74, 64, 54],          // carga (fotogramas de aviso)
    sp: [0, 7, 8.5, 10, 11.5, 13, 15.5],         // velocidad del frente del rayo
    d: [0, 8, 12, 17, 23, 30, 42],               // daño si no lo paras
    b: [0, 3.6, 4.2, 4.8, 5.4, 6.2, 7.4],        // empuje
    half: [0, 30, 30, 31, 32, 34, 38],           // medio alto del rayo
  };
  const CLOSE_LINES = ['', 'Veamos tus reflejos. Bloquea justo a tiempo.', 'Otra vez. Y esta va en serio.', 'Deja de adivinar. ¡Para esto!', '¡Para ESTO, si puedes!', '¡¡Ya me cansaste!!', '¡¡CON TODO LO QUE TENGO!!'];
  const AFTER_LINES = ['', 'Ngh… Interesante.', '¡Eso dolió!', 'Me estás… rompiendo.', '¡BASTA!', '¡No vas a ganar!'];
  let HP_SEG = 180;                            // vida de cada fase
  let J = null, opts = null, installed = false;

  // ============================================================
  //  ARENA: "EL NÚCLEO" (dominio de Claude)
  // ============================================================
  const ARENA = {
    main: { x1: 104, x2: 376, y: 192, bottom: 232 },
    plats: [{ x1: 132, x2: 196, y: 148 }, { x1: 284, x2: 348, y: 148 }, { x1: 208, x2: 272, y: 106 }],
  };
  const ST = { s1: '#4a2c3e', s2: '#3a2032', s3: '#2a1626', rim: '#ffb35a', rimH: '#ffe3b0', seam: '#ff8a3a', face: '#7a3a2e' };
  const hsh = n => { n = Math.imul(n ^ (n >>> 15), 0x2c1b3c6d); n = Math.imul(n ^ (n >>> 12), 0x297a2d39); return (n ^ (n >>> 15)) >>> 0; };

  function makeBg() {
    const cv = mkCanvas(W, H), c = cv.getContext('2d');
    // cielo en bandas con trama (sin degradados suaves: pixel art)
    const bands = ['#12081a', '#160a1e', '#1b0c21', '#210e24', '#271026', '#2d1227', '#2a0f22', '#220c1c', '#1a0a16'];
    for (let y = 0; y < H; y++) {
      const f = y / H * (bands.length - 1), i = Math.floor(f), k = f - i;
      for (let x = 0; x < W; x++) px(c, x, y, k * 16 > BAYER[y & 3][x & 3] ? bands[Math.min(i + 1, bands.length - 1)] : bands[i]);
    }
    // anillos gigantes detrás (donde flota Claude)
    for (const [r, a] of [[64, 0.35], [92, 0.25], [122, 0.18], [156, 0.12]]) withAlpha(c, a, () => ring(c, 240, 86, r, '#ff8a4a'));
    for (let k = 0; k < 72; k++) { const a = k / 72 * Math.PI * 2; if (k % 3) continue; rect(c, Math.round(240 + Math.cos(a) * 92) - 1, Math.round(86 + Math.sin(a) * 92) - 1, 2, 2, '#ffb35a', 0.35); }
    // suelo en perspectiva que se pierde en el horizonte
    const hz = 206;
    rect(c, 0, hz, W, 1, '#5a2030');
    for (let i = -16; i <= 16; i++) pline(c, 240 + i * 8, hz, 240 + i * 64, H, 1, '#3a1626');
    for (let k = 1; k < 7; k++) rect(c, 0, Math.round(hz + Math.pow(k / 7, 2) * (H - hz)), W, 1, '#341422');
    // monolitos lejanos con el borde iluminado
    const r = rng(11);
    for (let i = 0; i < 9; i++) {
      const x = Math.round(r() * W), w = 8 + Math.round(r() * 14), h = 20 + Math.round(r() * 50), y = hz - h + Math.round(r() * 6);
      if (x > 150 && x < 330 && h > 40) continue;
      rect(c, x, y, w, h, '#1e0c1a'); rect(c, x, y, w, 2, '#5a2230'); rect(c, x, y, 2, h, '#2c1222');
    }
    // polvo de estrellas
    for (let i = 0; i < 90; i++) { const x = Math.round(r() * W), y = Math.round(r() * 190), big = r() < 0.3; rect(c, x, y, big ? 2 : 1, big ? 2 : 1, r() < 0.5 ? '#ffcf9a' : '#ff9a6a', 0.25 + r() * 0.45); }
    return cv;
  }
  // textura de ladrillos de la plataforma (por coordenada absoluta: al encogerse no "resbala")
  function makeTex() {
    const cv = mkCanvas(W, 40), c = cv.getContext('2d');
    rect(c, 0, 0, W, 40, ST.s1);
    for (let row = 0; row < 5; row++) {
      const y = row * 8, off = row % 2 ? 12 : 0;
      rect(c, 0, y + 7, W, 1, ST.s3);
      for (let x = off; x < W; x += 24) { rect(c, x, y, 1, 7, ST.s3); rect(c, x + 1, y, 23, 1, '#5a3850'); }
    }
    // pistas de circuito (se encienden en el dibujo)
    for (let i = 0; i < 26; i++) {
      const x = 8 + (hsh(i * 7 + 3) % (W - 16)), y = 3 + (hsh(i * 13 + 1) % 30), l = 6 + hsh(i * 5) % 16;
      rect(c, x, y, l, 1, '#6a2e2a'); rect(c, x + l - 1, y, 1, 4, '#6a2e2a'); rect(c, x - 1, y - 1, 2, 2, '#8a3a2a');
    }
    return cv;
  }
  function makeCube(s) {
    const cv = mkCanvas(s + 6, s + 6), c = cv.getContext('2d'), d = Math.round(s * 0.35);
    rect(c, 0, d, s, s, '#2a1222'); rect(c, d, 0, s, d, '#5a2230');
    for (let y = 0; y < d; y++) rect(c, d - y, y, s, 1, y < 2 ? '#ff8a4a' : '#4a1c2a');
    for (let x = 0; x < d; x++) rect(c, s + x, d - x, 1, s, '#1a0a16');
    rect(c, 0, d, s, 1, '#ffb35a'); rect(c, 0, d, 1, s, '#6a2a34');
    return cv;
  }
  let TEX = null, CUBES = null;

  function drawMain(c, M, T, g) {
    if (!TEX) TEX = makeTex();
    const x1 = Math.round(M.x1), x2 = Math.round(M.x2), w = x2 - x1, y = M.y, hb = M.bottom - y;
    // panza flotante en escalones (debajo)
    for (let k = 0; k < 4; k++) {
      const ww = w - 28 * (k + 1), yy = M.bottom + k * 6; if (ww < 16) break;
      const xx = Math.round((x1 + x2) / 2 - ww / 2);
      rect(c, xx - 1, yy, ww + 2, 7, OUTLINE); rect(c, xx, yy, ww, 6, k % 2 ? ST.s3 : ST.s2);
      for (let x = xx + 6; x < xx + ww - 4; x += 18) rect(c, x, yy + 2, 6, 1, ST.seam, 0.25 + 0.2 * Math.sin(T * 0.05 + x));
    }
    for (let i = 0; i < 5; i++) {                                         // esquirlas que flotan debajo
      const sx = Math.round((x1 + x2) / 2 + (i - 2) * 26), sy = Math.round(M.bottom + 30 + (i % 2) * 8 + Math.sin(T * 0.04 + i * 1.7) * 3);
      rect(c, sx - 1, sy - 1, 8, 7, OUTLINE); rect(c, sx, sy, 6, 5, ST.s2); rect(c, sx, sy, 6, 1, '#6a3a4a');
    }
    // cuerpo
    rect(c, x1 - 1, y - 1, w + 2, hb + 2, OUTLINE);
    c.drawImage(TEX, x1, 0, w, Math.min(hb - 7, 40), x1, y + 7, w, Math.min(hb - 7, 40));
    // circuitos que laten (recorre una onda de luz de izquierda a derecha)
    for (let i = 0; i < 26; i++) {
      const x = 8 + (hsh(i * 7 + 3) % (W - 16)), yy = 3 + (hsh(i * 13 + 1) % 30), l = 6 + hsh(i * 5) % 16;
      if (x < x1 + 2 || x + l > x2 - 2 || yy + 7 > hb - 2) continue;
      const k = 0.5 + 0.5 * Math.sin(T * 0.06 - x * 0.03);
      rect(c, x, y + 7 + yy, l, 1, ST.seam, 0.3 + 0.6 * k); rect(c, x + l - 1, y + 7 + yy, 1, 4, ST.seam, 0.3 + 0.6 * k);
      rect(c, x - 1, y + 6 + yy, 2, 2, COL.hot, 0.4 + 0.6 * k);
    }
    // borde superior iluminado
    rect(c, x1, y, w, 2, ST.rimH); rect(c, x1, y + 2, w, 2, ST.rim); rect(c, x1, y + 4, w, 3, ST.face);
    for (let x = x1 + ((16 - (x1 % 16)) % 16); x < x2; x += 16) rect(c, x, y + 2, 1, 5, '#a8482e');
    // bordes: columnas de luz
    for (const ex of [x1, x2 - 4]) { rect(c, ex, y, 4, hb, ST.s2); rect(c, ex + 1, y + 7, 2, hb - 10, ST.seam, 0.5 + 0.3 * Math.sin(T * 0.1)); }
    // aviso de un trozo que se va a borrar
    const cut = J && J.g === g && J.floorCut;
    if (cut && cut.warn > 0 && (T >> 2) % 2) {
      const cx1 = cut.side < 0 ? x1 : x2 - cut.w;
      rect(c, cx1, y, cut.w, hb, '#ff5a3a', 0.35);
      for (let k = 0; k < cut.w; k += 8) pline(c, cx1 + k, y, cx1 + k + 6, y + hb, 2, '#ffd27a');
    }
  }
  function drawPlat(c, p, T) {
    const x1 = Math.round(p.x1), w = Math.round(p.x2 - p.x1), y = Math.round(p.y);
    let a = 1;
    if (p.born != null) { const k = Math.min(1, (T - p.born) / 30); a = k; if (k < 1) { const n = Math.round(w / 8 * k); for (let i = 0; i < n; i++) { const xx = x1 + (i % 2 ? w - 8 - (i >> 1) * 8 : (i >> 1) * 8); rect(c, xx, y, 8, 6, COL.hot, 0.6); } return; } }
    const warn = p.warn > 0 && (T >> 2) % 2;
    withAlpha(c, a, () => {
      rect(c, x1 - 1, y - 1, w + 2, 8, OUTLINE);
      rect(c, x1, y, w, 2, warn ? '#ff6a4a' : ST.rimH); rect(c, x1, y + 2, w, 4, warn ? '#8a2a2a' : ST.s1);
      for (let x = x1 + 8; x < x1 + w; x += 8) rect(c, x, y + 2, 1, 4, ST.s3);
      rect(c, x1 + 2, y + 6, w - 4, 1, ST.seam, 0.5);
      for (const ex of [x1 + 3, x1 + w - 7]) {                            // propulsores de luz debajo
        rect(c, ex - 1, y + 6, 6, 3, OUTLINE); rect(c, ex, y + 6, 4, 2, ST.s2);
        const fl = 3 + ((T + ex) >> 2) % 3;
        rect(c, ex + 1, y + 9, 2, fl, COL.m, 0.8); rect(c, ex + 1, y + 9, 2, 2, COL.hot);
      }
      if (p.warn > 0) for (let k = 0; k < 3; k++) pline(c, x1 + 10 + k * 18, y, x1 + 16 + k * 18, y + 5, 1, '#ffd27a');
    });
  }

  defineStage({
    id: 'claude', name: 'El Núcleo', desc: 'El dominio de Claude.', hidden: true,
    main: ARENA.main, plats: ARENA.plats,
    spawns: [[176, 1], [304, -1], [150, 1], [330, -1]],
    respawn: { x: 240, y: 50 },
    build() { return { bg: makeBg(), stage: mkCanvas(W, H) }; },
    renderBack(c, st, g) {
      const T = g.frame || 0;
      c.drawImage(st.def.art.bg, 0, 0);
      glow(c, 240, 86, 70 + Math.sin(T * 0.03) * 4, '#ff7a3a', 0.1, 4);
      if (!CUBES) CUBES = [makeCube(10), makeCube(14), makeCube(8)];
      [[44, 54, 0], [420, 40, 1], [380, 132, 2], [70, 140, 2], [130, 30, 2]].forEach(([x, y, k], i) => c.drawImage(CUBES[k], x, Math.round(y + Math.sin(T * 0.02 + i * 1.3) * 4)));
      for (let i = 0; i < 26; i++) {                                     // motas de luz que suben
        const sp = 0.15 + (hsh(i * 31) % 10) / 30, x = hsh(i * 17 + 5) % W, y = ((hsh(i * 7) % 300) - T * sp) % 300;
        const yy = y < 0 ? y + 300 : y;
        if (yy < H) rect(c, x + Math.round(Math.sin(T * 0.02 + i) * 3), yy, 2, 2, i % 3 ? '#ffb35a' : '#fff1cf', 0.25 + (i % 4) * 0.1);
      }
    },
    renderMid(c, st, g) {
      const T = g.frame || 0;
      for (const p of st.plats) drawPlat(c, p, T);
      drawMain(c, st.main, T, g);
    },
  });

  // ============================================================
  //  DIBUJO DE CLAUDE
  // ============================================================
  const SPR_N = 164, SC = SPR_N / 2;
  let sprA = null, sprB = null, sprW = null;
  function outlineInto(dst, src, col) {
    const x = dst.getContext('2d'); x.clearRect(0, 0, dst.width, dst.height);
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) x.drawImage(src, dx, dy);
    x.globalCompositeOperation = 'source-in'; x.fillStyle = col; x.fillRect(0, 0, dst.width, dst.height);
    x.globalCompositeOperation = 'source-over'; x.drawImage(src, 0, 0);
  }
  function tint(dst, src, col) {
    const x = dst.getContext('2d'); x.clearRect(0, 0, dst.width, dst.height); x.drawImage(src, 0, 0);
    x.globalCompositeOperation = 'source-in'; x.fillStyle = col; x.fillRect(0, 0, dst.width, dst.height); x.globalCompositeOperation = 'source-over';
  }
  // grietas del núcleo (de dentro hacia el borde)
  const CRACKS = [
    [[0, -2], [-4, -8], [-9, -11], [-12, -17]],
    [[1, 1], [7, 4], [11, 9], [17, 11]],
    [[0, 3], [-3, 9], [-2, 14], [-5, 19]],
    [[-1, 0], [-7, 1], [-12, -1], [-19, 2]],
    [[2, -2], [6, -8], [11, -12], [13, -16]],
    [[-2, 2], [-8, 7], [-11, 12], [-14, 15]],
    [[3, 2], [5, 10], [9, 15], [10, 19]],
    [[-3, -3], [-6, -4], [-10, -7], [-16, -9]],
  ];
  // bloque de datos (4x4 con brillo de 2x2)
  function dataBlock(c, x, y, col) { rect(c, x - 3, y - 3, 6, 6, col); rect(c, x - 3, y - 3, 3, 2, COL.white); rect(c, x - 3, y + 1, 6, 2, COL.dd); }

  // s: { T, eye, rayK (0..1 brillo de los rayos), crack (0..1), dead }
  function drawCore(c, x, y, s) {
    if (!sprA) { sprA = mkCanvas(SPR_N, SPR_N); sprB = mkCanvas(SPR_N, SPR_N); sprW = mkCanvas(SPR_N, SPR_N); }
    const q = sprA.getContext('2d'), T = s.T, cx = SC, cy = SC;
    q.clearRect(0, 0, SPR_N, SPR_N);
    // anillo de bloques (la mitad de atrás)
    const ringPts = [];
    for (let k = 0; k < 10; k++) {
      const a = T * 0.025 + k * Math.PI * 2 / 10;
      ringPts.push({ x: Math.round(cx + Math.cos(a) * 54), y: Math.round(cy + Math.sin(a) * 14 + Math.cos(a) * 7), front: Math.sin(a) > 0, k });
    }
    const orbit = front => { for (let k = 0; k < 64; k++) { const a = k / 64 * Math.PI * 2; if ((Math.sin(a) > 0) !== front || k % 2) continue; rect(q, Math.round(cx + Math.cos(a) * 54), Math.round(cy + Math.sin(a) * 14 + Math.cos(a) * 7), 2, 1, front ? COL.hot : COL.dd); } };
    orbit(false);
    for (const p of ringPts) if (!p.front) dataBlock(q, p.x, p.y, COL.d);
    // rayos: 12, largos y cortos alternos, que giran y laten
    const rot = T * 0.006, n = 12, rk = s.rayK ?? 1;
    for (let i = 0; i < n; i++) {
      if (s.lost && i < s.lost) continue;                                   // (al final se apagan uno a uno)
      if (s.flick && hsh(T * 3 + i * 17) % 100 < s.flick * 55) continue;    // gritando: los rayos parpadean
      const a = rot + i * Math.PI * 2 / n, long = i % 2 === 0;
      const len = ((long ? 46 : 31) + Math.sin(T * 0.09 + i * 1.7) * 3) * (0.55 + 0.45 * rk);
      const ca = Math.cos(a), sa = Math.sin(a);
      pline(q, cx + ca * 16, cy + sa * 16, cx + ca * len * 0.6, cy + sa * len * 0.6, 6, long ? COL.o : COL.d);
      pline(q, cx + ca * len * 0.58, cy + sa * len * 0.58, cx + ca * len * 0.85, cy + sa * len * 0.85, 4, long ? COL.o : COL.d);
      pline(q, cx + ca * len * 0.84, cy + sa * len * 0.84, cx + ca * len, cy + sa * len, 2, long ? COL.o : COL.d);
      pline(q, cx + ca * 17, cy + sa * 17, cx + ca * len * 0.62, cy + sa * len * 0.62, 2, long ? COL.hot : COL.m);
    }
    // núcleo: esfera de luz con sombra abajo a la derecha
    disc(q, cx, cy, 22, COL.dd);
    disc(q, cx, cy, 21, COL.d);
    disc(q, cx - 1, cy - 1, 19, COL.o);
    disc(q, cx - 3, cy - 3, 15, COL.m);
    disc(q, cx - 4, cy - 4, 10, COL.hot);
    disc(q, cx - 6, cy - 6, 4, COL.core);
    for (let k = 0; k < 6; k++) { const a = T * 0.01 + k * Math.PI / 3; rect(q, Math.round(cx + Math.cos(a) * 17) - 1, Math.round(cy + Math.sin(a) * 17) - 1, 3, 3, COL.hot); }   // anillo de chispas sobre la esfera
    rect(q, cx - 14, cy - 14, 4, 3, COL.white); rect(q, cx - 15, cy - 11, 3, 3, COL.white);
    // grietas: crecen con cada rayo que le devuelves (luz blanca que se escapa por dentro)
    if (s.crack > 0) {
      const nn = Math.min(CRACKS.length, Math.ceil(s.crack * CRACKS.length)), hot = s.crack > 0.6 && (T >> 2) % 2;
      for (let i = 0; i < nn; i++) { const l = CRACKS[i]; for (let k = 1; k < l.length; k++) pline(q, cx + l[k - 1][0], cy + l[k - 1][1], cx + l[k][0], cy + l[k][1], 4, COL.dd); }
      for (let i = 0; i < nn; i++) { const l = CRACKS[i]; for (let k = 1; k < l.length; k++) pline(q, cx + l[k - 1][0], cy + l[k - 1][1], cx + l[k][0], cy + l[k][1], 2, hot && k === 1 ? COL.core : COL.white); }
    }
    // ojos
    const ex = [cx - 9, cx + 4], ey = cy - 5, ink = COL.deep;
    const blink = s.eye !== 'hurt' && s.eye !== 'angry' && s.eye !== 'scream' && (T % 210) < 6;
    if (s.eye === 'scream') {                                                // boca abierta: el grito
      const mw = 12 + ((T >> 1) % 2) * 2, mh = 9 + ((T >> 2) % 2) * 2;
      rect(q, cx - mw / 2 - 1, cy + 6, mw + 2, mh + 2, COL.dd); rect(q, cx - mw / 2, cy + 7, mw, mh, ink); rect(q, cx - mw / 2 + 2, cy + 7 + mh - 4, mw - 4, 3, '#c4302a');
    }
    for (let i = 0; i < 2; i++) {
      const X = ex[i];
      if (blink) { rect(q, X, ey + 4, 5, 2, ink); continue; }
      switch (s.eye) {
        case 'focus': rect(q, X, ey + 2, 5, 5, ink); rect(q, X, ey + 2, 2, 2, COL.white); break;
        case 'angry': rect(q, X, ey + 2, 5, 7, ink); rect(q, X, ey + 2, 2, 2, COL.white); pline(q, X - 1, i ? ey + 1 : ey - 2, X + 5, i ? ey - 2 : ey + 1, 2, ink); break;
        case 'hurt': pline(q, X, ey, X + 4, ey + 3, 2, ink); pline(q, X + 4, ey + 3, X, ey + 6, 2, ink); break;
        case 'happy': rect(q, X + 1, ey + 2, 3, 2, ink); rect(q, X, ey + 3, 2, 3, ink); rect(q, X + 3, ey + 3, 2, 3, ink); break;
        case 'dim': rect(q, X, ey + 5, 5, 2, ink); break;
        case 'scream': rect(q, X - 1, ey - 2, 7, 10, ink); rect(q, X + 1, ey + 1, 3, 3, COL.white); pline(q, X - 2, i ? ey - 2 : ey - 5, X + 6, i ? ey - 5 : ey - 2, 2, ink); break;
        default: rect(q, X, ey, 5, 9, ink); rect(q, X, ey, 2, 3, COL.white);
      }
    }
    orbit(true);
    for (const p of ringPts) if (p.front) dataBlock(q, p.x, p.y, COL.hot);
    outlineInto(sprB, sprA, OUTLINE);
    const X0 = Math.round(x - SC), Y0 = Math.round(y - SC);
    // corona: destellos finos que giran al revés (luz, sin contorno)
    withAlpha(c, 0.4 * (s.rayK ?? 1), () => {
      for (let i = 0; i < 16; i++) {
        const a = -T * 0.004 + i * Math.PI / 8 + Math.PI / 16, l = 30 + ((i * 7 + (T >> 3)) % 5) * 3;
        pline(c, x + Math.cos(a) * 24, y + Math.sin(a) * 24, x + Math.cos(a) * l, y + Math.sin(a) * l, 2, COL.hot);
      }
    });
    c.drawImage(sprB, X0, Y0);
    // puntas de los rayos largos: chispa que parpadea
    if (!s.lost) for (let i = 0; i < 12; i += 2) {
      const a = T * 0.006 + i * Math.PI / 6, len = (46 + Math.sin(T * 0.09 + i * 1.7) * 3) * (0.55 + 0.45 * (s.rayK ?? 1)) + 3;
      if (((T >> 3) + i) % 4 === 0) rect(c, Math.round(x + Math.cos(a) * len) - 1, Math.round(y + Math.sin(a) * len) - 1, 3, 3, COL.core);
    }
    if (s.flash > 0) { tint(sprW, sprA, '#ffffff'); withAlpha(c, Math.min(0.9, s.flash / 5), () => c.drawImage(sprW, X0, Y0)); }
  }

  // ---------- manos de bloques (rejilla de celdas de 3 px con bisel) ----------
  const HAND_MAPS = {
    open: ['.X.X.X..', '.X.X.X..', '.XXXXX..', '.XXXXX.X', '.XXXXXXX', '.XXXXXX.', '..XXXX..', '..XXXX..'],
    fist: ['........', '.XXXXX..', '.XXXXXX.', '.XXXXXX.', '.XXXXXX.', '..XXXXX.', '..XXXX..', '..XXXX..'],
    point: ['........', '........', '.XXXXXXX', '.XXXX...', '.XXXXX..', '.XXXX...', '..XXX...', '........'],
  };
  const HANDS = {};
  function handSprite(pose, flip) {
    const key = pose + (flip ? 'L' : 'R');
    if (HANDS[key]) return HANDS[key];
    const map = HAND_MAPS[pose], n = 8, cs = 4, S = n * cs + 2;
    const a = mkCanvas(S, S), q = a.getContext('2d');
    const M = (x, y) => { const k = Math.floor((x - 1) / cs), r = Math.floor((y - 1) / cs); if (x < 1 || y < 1 || k >= n || r >= n) return false; return map[r][flip ? n - 1 - k : k] === 'X'; };
    // forma entera con luz arriba-izquierda y sombra abajo-derecha (bloques de luz, no ladrillos)
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      if (!M(x, y)) continue;
      let col = COL.m;
      if (!M(x, y + 1) || !M(x + (flip ? -1 : 1), y)) col = COL.d;
      if (!M(x, y + 2) && M(x, y + 1)) col = COL.o;
      if (!M(x, y - 1) || !M(x + (flip ? 1 : -1), y)) col = COL.hot;
      px(q, x, y, col);
    }
    // nudillos: juntas suaves entre los bloques de los dedos
    for (let r = 1; r < n; r++) for (let k = 0; k < n; k++) if (map[r][k] === 'X' && map[r - 1][k] === 'X' && r <= 2) { const kk = flip ? n - 1 - k : k; rect(q, 2 + kk * cs, 1 + r * cs, cs - 2, 1, COL.o); }
    // núcleo de luz en la palma
    if (pose !== 'point') {
      const pxx = 1 + (flip ? 3 : 3) * cs + (flip ? 1 : 0), pyy = 1 + 4 * cs;
      rect(q, pxx, pyy, 6, 6, COL.hot); rect(q, pxx + 1, pyy + 1, 4, 4, COL.core); rect(q, pxx + 2, pyy + 2, 2, 2, COL.white);
    } else rect(q, 1 + (flip ? 6 : 1) * cs, 1 + 2 * cs + 1, cs, 2, COL.core);
    const o = mkCanvas(S, S); outlineInto(o, a, OUTLINE);
    return (HANDS[key] = o);
  }
  function drawHand(c, h, T, flash) {
    const spr = handSprite(h.pose, h.flip);
    glow(c, h.x, h.y, 18, COL.glow, 0.16, 3);
    c.drawImage(spr, Math.round(h.x - spr.width / 2), Math.round(h.y - spr.height / 2));
    if (h.charge > 0) {                                                      // cargando: chispas que se juntan
      const k = h.charge;
      glow(c, h.x, h.y, 8 + k * 10, COL.hot, 0.35, 3);
      for (let i = 0; i < 6; i++) { const a = T * 0.2 + i * 1.05, r = 18 * (1 - ((T * 0.05 + i * 0.17) % 1)); rect(c, Math.round(h.x + Math.cos(a) * r) - 1, Math.round(h.y + Math.sin(a) * r) - 1, 2, 2, COL.core); }
    }
  }

  function drawBoss(c, g) {
    const b = J.b, T = J.tt;
    if (J.dead) return;
    // temblor: por los golpes, por el enojo (fases altas) y al gritar
    const trem = (J.trem || 0) + (J.anger >= 4 && !J.final ? (hsh(T >> 2) % 9 === 0 ? 1 : 0) : 0);
    const jx = trem ? (hsh(T * 7) % (trem * 2 + 1)) - trem : 0, jy = trem ? (hsh(T * 11 + 5) % (trem * 2 + 1)) - trem : 0;
    const bob = Math.sin(T * 0.05) * 3, x = J.bx + jx + (J.hitT > 0 ? ((J.hitT & 1) ? 1 : -1) : 0), y = J.by + bob + jy;
    const inv = b.invuln > 0 && !J.cine && g.phase !== 'end';
    const angry = (J.anger || 0) / 6;
    glow(c, x, y, 66 + angry * 14, angry > 0.5 ? '#ff6a3a' : COL.glow, 0.2 + angry * 0.08, 4);
    glow(c, x, y, 34, COL.hot, 0.16, 3);
    if (J.leak > 0) {                                                        // la luz se escapa por las grietas
      const k = J.leak;
      for (let i = 0; i < 12; i++) {
        const a = i * 2.39996 + 0.4 + Math.sin(T * 0.07 + i) * 0.05, l = 40 + k * 230 * (0.45 + (hsh(i * 31) % 100) / 180), w = 2 + Math.round(k * 5 * ((i % 3) + 1) / 3);
        if (hsh(T * 5 + i * 13) % 100 < 20 * (1 - k)) continue;
        withAlpha(c, 0.25 + 0.5 * k, () => pline(c, x + Math.cos(a) * 10, y + Math.sin(a) * 10, x + Math.cos(a) * l, y + Math.sin(a) * l, w + 4, COL.hot));
        withAlpha(c, 0.4 + 0.6 * k, () => pline(c, x + Math.cos(a) * 10, y + Math.sin(a) * 10, x + Math.cos(a) * l * 0.92, y + Math.sin(a) * l * 0.92, Math.max(2, w), COL.white));
      }
      glow(c, x, y, 40 + k * 60, '#ffffff', 0.25 * k, 3);
    }
    // manos detrás del núcleo si están arriba; delante si están abajo
    drawCore(c, x, y, { T, eye: eyeOf(g), rayK: J.restK, crack: J.crack || 0, lost: J.lostRays || 0, flash: b.flash, flick: J.flick || 0 });
    for (const h of J.hands) { if (trem) { const hx = h.x, hy = h.y; h.x += jx; h.y += jy; drawHand(c, h, T, b.flash); h.x = hx; h.y = hy; } else drawHand(c, h, T, b.flash); }
    if (inv && !J.trans) {                                                    // escudo: anillo de segmentos que gira
      withAlpha(c, 0.75, () => {
        for (let k = 0; k < 48; k++) { if ((k >> 2) % 2) continue; const a = k / 48 * Math.PI * 2 + T * 0.03; rect(c, Math.round(x + Math.cos(a) * 46) - 1, Math.round(y + Math.sin(a) * 46) - 1, 3, 3, COL.hot); }
      });
      glow(c, x, y, 48, COL.hot, 0.07, 2);
    }
  }
  function eyeOf(g) {
    if (J.eyeT > 0 && J.eyeSet) return J.eyeSet;
    if (J.cine) return J.cine.eye || 'hurt';
    if (J.result === 'lose') return 'happy';
    if (J.final) return 'dim';
    if (J.b.flash > 0) return 'hurt';
    if (J.close) return J.anger >= 2 ? 'angry' : 'focus';
    if (J.anger >= 3) return 'angry';
    if (J.atk) return 'focus';
    return 'calm';
  }

  // ============================================================
  //  ESTADO, VIDA Y FRASES
  // ============================================================
  function hpTotal() { return Math.max(0, (6 - J.phase) * HP_SEG + J.hp); }
  function say(txt, dur = 200) { J.line = { txt: txt.replace('{n}', J.name), t: 0, dur }; }
  const pick = a => a[Math.random() * a.length | 0];
  function banner(txt, sub, col = COL.hot, dur = 110) { J.banner = { txt, sub, col, t: 0, dur }; }
  function pop(txt, x, y, col = COL.hot) { J.pops.push({ txt, x, y, t: 0, col }); }
  function players(g) { return g.fighters.filter(f => f.team === 0); }

  const GROUP = { jab: 'jab', jab2: 'jab', jab3: 'jab', ftilt: 'ftilt', utilt: 'utilt', dtilt: 'dtilt', dash: 'dash', fsmash: 'smash', usmash: 'smash', dsmash: 'smash', nair: 'nair', fair: 'fair', bair: 'bair', uair: 'uair', dair: 'dair', nspc: 'nspc', sspc: 'sspc', uspc: 'uspc', dspc: 'dspc' };
  const GNAME = { jab: 'GOLPE RÁPIDO', ftilt: 'GOLPE LATERAL', utilt: 'GOLPE HACIA ARRIBA', dtilt: 'GOLPE BAJO', dash: 'ATAQUE EN CARRERA', smash: 'ATAQUE FUERTE', nair: 'AÉREO NEUTRAL', fair: 'AÉREO DELANTERO', bair: 'AÉREO TRASERO', uair: 'AÉREO HACIA ARRIBA', dair: 'AÉREO HACIA ABAJO', nspc: 'ESPECIAL NEUTRAL', sspc: 'ESPECIAL LATERAL', uspc: 'ESPECIAL HACIA ARRIBA', dspc: 'ESPECIAL HACIA ABAJO', proj: 'PROYECTIL' };

  function vulnerable(g) {
    if (g.phase !== 'play' || J.trans || J.cine || J.result) return false;
    if (J.close) return false;
    if (J.final) return J.final.st === 'wait';
    if (J.phase === 4 && J.clones.some(c => !c.out)) return false;
    return true;
  }

  function takeDmg(g, d) {
    if (J.trans || J.cine || J.final || J.close || J.outro || J.result || d <= 0) return;
    J.hp -= d; J.hitT = 6;
    if (J.hp <= 0) { J.hp = 0; startClose(g); }
  }

  // ============================================================
  //  EL CUERPO (un Fighter sin física: el daño se vuelve vida)
  // ============================================================
  function bossUpdate(b, g) {
    J.ticked = true;
    if (b.dmg > 0) { const d = b.dmg; b.dmg = 0; takeDmg(g, d); }
    if (b.hitlag > 0) { J.hitT = Math.max(J.hitT, b.hitlag); b.hitlag = 0; }
    if (b.flash > 0) b.flash--;
    b.lvx = b.lvy = b.vx = b.vy = 0; b.stun = 0; b.burn = 0; b.st = 'boss'; b.grounded = false; b.plat = null;
    b.comboN = 0; b.move = null; b.holding = null; b.heldBy = null;
    b.x = J.bx; b.y = J.by + 28;
    b.invuln = vulnerable(g) ? 0 : 3;
    b.animT++;
  }

  // ============================================================
  //  MANOS Y MOVIMIENTO
  // ============================================================
  function restHands() {
    const T = J.tt;
    J.hands.forEach((h, i) => {
      const s = i ? 1 : -1;
      h.tx = J.bx + s * 54; h.ty = J.by + 14 + Math.sin(T * 0.05 + i * 2) * 4; h.pose = 'open'; h.flip = s < 0; h.charge = 0; h.k = 0.14;
    });
  }
  function stepHands() {
    for (const h of J.hands) {
      if (h.ctl > 0) { h.ctl--; } else {
        const i = J.hands.indexOf(h), s = i ? 1 : -1;
        h.tx = J.bx + s * 54; h.ty = J.by + 14 + Math.sin(J.tt * 0.05 + i * 2) * 4; h.pose = 'open'; h.flip = s < 0; h.charge = 0; h.k = 0.14;
      }
      if (!h.direct) { h.x += (h.tx - h.x) * h.k; h.y += (h.ty - h.y) * h.k; }
    }
  }
  function useHand(i, tx, ty, pose, frames = 2, k = 0.2) { const h = J.hands[i]; h.tx = tx; h.ty = ty; h.pose = pose; h.ctl = frames; h.k = k; h.flip = tx < J.bx; return h; }
  function nearHand(x) { return x < J.bx ? 0 : 1; }
  function moveBoss() {
    J.bx += (J.tx - J.bx) * J.mk; J.by += (J.ty - J.by) * J.mk;
    J.restK += ((J.cd > 0 && J.cd > J.cdMax - 70 && !J.atk ? 0.55 : 1) - J.restK) * 0.1;
  }
  function hover(g) {
    const M = STAGE.main, cx = (M.x1 + M.x2) / 2, half = Math.max(30, (M.x2 - M.x1) / 2 - 50);
    J.tx = cx + Math.sin(J.tt * 0.008) * half;
    const resting = J.cd > 0 && J.cd > J.cdMax - 70 && !J.atk;                // tras cada ataque baja un momento: ¡ventana para pegarle!
    let hy = M.y - 118, ly = M.y - 76;
    if (J.phase === 2 && J.phys && J.phys.on && J.phys.kind === 'heavy') { hy = M.y - 86; ly = M.y - 62; }
    if (J.phase === 4 && J.clones.some(c => !c.out)) hy = M.y - 140;
    J.ty = resting || (J.phase === 4 && J.copy.exposeT > 0) ? ly : hy;
    J.mk = 0.04;
  }

  // ============================================================
  //  PELIGROS (lo que lanza Claude)
  // ============================================================
  function hurt(g, h, box, hit, dir) {
    for (const f of players(g)) {
      if (!f.alive() || f.st === 'respawn' || f.st === 'grabbed' || f.invuln > 0 || h.hitSet.has(f)) continue;
      if (!boxHit(box, f.hurtbox())) continue;
      h.hitSet.add(f);
      g.applyHit(J.b, f, hit, dir || (sgn(f.x - (box.x + box.w / 2)) || 1), 1, f.x, f.y - f.S.hh / 2);
      return true;
    }
    return false;
  }
  // los golpes del jugador rompen los orbes
  function smashed(g, box) {
    for (const f of players(g)) for (const hb of f.activeHits()) if (!hb.h0.grab && boxHit(hb, box)) { f.hitlag = Math.max(f.hitlag, 3); return true; }
    return false;
  }
  function addHaz(o) { o.t = 0; o.hitSet = new Set(); J.haz.push(o); return o; }

  const HAZ = {
    orb: {
      step(g, h) {
        const p = J.p;
        if (h.t < h.home && p.alive()) {
          const dx = p.x - h.x, dy = p.y - 14 - h.y, d = Math.hypot(dx, dy) || 1;
          h.vx += (dx / d * h.sp - h.vx) * 0.045; h.vy += (dy / d * h.sp - h.vy) * 0.045;
        }
        h.x += h.vx; h.y += h.vy;
        const box = { x: h.x - 5, y: h.y - 5, w: 10, h: 10 }, M = STAGE.main;
        if (h.t % 3 === 0) g.fx.push({ kind: 'part', ptype: 'spark', x: h.x, y: h.y, vx: -h.vx * 0.2, vy: -h.vy * 0.2, t: 0, life: 12, size: 1, col: COL.m });
        if (smashed(g, box)) { g.spark(h.x, h.y, 9, COL.hot); Sfx.clank(); return false; }
        if (hurt(g, h, box, { d: 7, b: 3, g: 1.6, ang: 40 })) { g.spark(h.x, h.y, 10, COL.hot); return false; }
        if (h.x > M.x1 && h.x < M.x2 && h.y > M.y + 2 && h.y < M.bottom) { g.spark(h.x, h.y, 7, COL.m); return false; }
        return h.t < h.life && h.x > -30 && h.x < W + 30 && h.y < H + 30;
      },
      draw(c, g, h) {
        const k = h.life - h.t < 20 ? (h.life - h.t) / 20 : 1;
        withAlpha(c, k, () => {
          glow(c, h.x, h.y, 10, COL.glow, 0.35, 3);
          disc(c, h.x, h.y, 5, OUTLINE); disc(c, h.x, h.y, 4, COL.o); disc(c, h.x - 1, h.y - 1, 2, COL.core);
        });
      },
    },
    shot: {
      step(g, h) {
        h.x += h.vx; h.y += h.vy;
        const box = { x: h.x - 3, y: h.y - 3, w: 6, h: 6 }, M = STAGE.main;
        if (h.t % 2 === 0) g.fx.push({ kind: 'part', ptype: 'spark', x: h.x, y: h.y, vx: 0, vy: 0, t: 0, life: 8, size: 1, col: COL.hot });
        if (smashed(g, box)) { g.spark(h.x, h.y, 7, COL.hot); Sfx.clank(); return false; }
        if (hurt(g, h, box, { d: 6, b: 2.8, g: 1.4, ang: 40 }, sgn(h.vx) || 1)) { g.spark(h.x, h.y, 8, COL.hot); return false; }
        if (h.x > M.x1 && h.x < M.x2 && h.y > M.y + 2 && h.y < M.bottom) return false;
        return h.t < 140 && h.x > -20 && h.x < W + 20 && h.y > -20 && h.y < H + 20;
      },
      draw(c, g, h) {
        const a = Math.atan2(h.vy, h.vx);
        pline(c, h.x - Math.cos(a) * 9, h.y - Math.sin(a) * 9, h.x, h.y, 4, OUTLINE);
        pline(c, h.x - Math.cos(a) * 8, h.y - Math.sin(a) * 8, h.x, h.y, 2, COL.m);
        rect(c, Math.round(h.x) - 1, Math.round(h.y) - 1, 3, 3, COL.core);
      },
    },
    // bloque que cae (primero, la marca en el suelo)
    block: {
      step(g, h) {
        if (h.wait > 0) { h.wait--; return true; }
        h.vy = Math.min(9, h.vy + 0.5); h.y += h.vy;
        const box = { x: h.x - 7, y: h.y - 14, w: 14, h: 14 };
        if (smashed(g, box) && h.y > 10) { g.burst(h.x, h.y - 7, 8, 'spark', COL.hot); Sfx.brick(); return false; }
        if (hurt(g, h, box, { d: 9, b: 3.6, g: 1.7, ang: 70 })) { g.burst(h.x, h.y - 7, 8, 'spark', COL.hot); Sfx.brick(); return false; }
        if (h.y >= h.land) { g.burst(h.x, h.land, 10, 'dust'); g.spark(h.x, h.land - 6, 10, COL.hot); Sfx.brick(); g.shake = Math.max(g.shake, 2); return false; }
        return h.y < H + 40;
      },
      draw(c, g, h) {
        if (h.wait > 0 || h.y < h.land - 60) {                              // marca en el suelo: dos flechas que parpadean
          if (h.land < H) {
            const blink = (g.frame >> 2) % 2, ly = Math.round(h.land);
            rect(c, Math.round(h.x) - 8, ly - 2, 16, 2, blink ? COL.hot : COL.d, 0.8);
            for (const s of [-1, 1]) pline(c, h.x + s * 7, ly - 9, h.x + s * 2, ly - 4, 2, blink ? COL.hot : COL.o);
          }
          if (h.wait > 0) { withAlpha(c, 0.25, () => rect(c, Math.round(h.x) - 1, 0, 2, Math.round(h.land), COL.hot)); return; }
        }
        const x = Math.round(h.x) - 7, y = Math.round(h.y) - 14;
        rect(c, x - 1, y - 1, 16, 16, OUTLINE); rect(c, x, y, 14, 14, COL.o);
        rect(c, x, y, 14, 3, COL.hot); rect(c, x, y + 11, 14, 3, COL.d); rect(c, x, y, 3, 14, COL.m); rect(c, x + 11, y, 3, 14, COL.d);
        rect(c, x + 5, y + 5, 4, 4, COL.core);
        for (let i = 1; i < 4; i++) rect(c, x + 2 + ((i * 3) % 10), y - 2 - i * 5, 2, 3, COL.hot, 0.5 - i * 0.12);
      },
    },
    // onda en el suelo tras un manotazo (salta por encima)
    wave: {
      step(g, h) {
        h.x += h.dir * 3.4;
        const s = h.surf;
        if (h.x < s.x1 || h.x > s.x2 || (s !== STAGE.main && !STAGE.plats.includes(s))) return false;
        h.y = s.y;
        if (h.t % 2 === 0) g.burst(h.x, h.y, 1, 'dust');
        hurt(g, h, { x: h.x - 6, y: h.y - 11, w: 12, h: 11 }, { d: 6, b: 3.2, g: 1.2, ang: 80 }, h.dir);
        return h.t < 120;
      },
      draw(c, g, h) {
        const x = Math.round(h.x), y = Math.round(h.y);
        for (let i = 0; i < 4; i++) { const hh = 10 - i * 2; rect(c, x - h.dir * i * 4 - 2, y - hh, 4, hh, i ? COL.m : COL.core, 0.9 - i * 0.2); }
      },
    },
    // barrido de luz horizontal (aviso: línea discontinua)
    sweep: {
      step(g, h) {
        if (h.t < h.warn) return true;
        const k = h.t - h.warn;
        h.front = h.side < 0 ? Math.min(W + 20, -20 + k * 18) : Math.max(-20, W + 20 - k * 18);
        const x1 = h.side < 0 ? -20 : h.front, x2 = h.side < 0 ? h.front : W + 20;
        if (k < 40) hurt(g, h, { x: x1, y: h.y - 4, w: x2 - x1, h: 8 }, { d: 10, b: 4, g: 1.6, ang: 45 }, -h.side);
        if (k === 1) { Sfx.laser(); g.shake = Math.max(g.shake, 3); }
        return k < 48;
      },
      draw(c, g, h) {
        const y = Math.round(h.y);
        if (h.t < h.warn) {
          if ((g.frame >> 2) % 2 || h.t > h.warn - 14) for (let x = 0; x < W; x += 10) rect(c, x + ((g.frame * 2) % 10), y - 1, 5, 2, h.t > h.warn - 14 ? COL.core : COL.o, 0.8);
          return;
        }
        const k = h.t - h.warn, fade = k > 36 ? (48 - k) / 12 : 1;
        const x1 = h.side < 0 ? 0 : Math.round(h.front), x2 = h.side < 0 ? Math.round(h.front) : W;
        withAlpha(c, fade, () => {
          rect(c, x1, y - 6, x2 - x1, 12, COL.glow, 0.25);
          rect(c, x1, y - 4, x2 - x1, 8, COL.o); rect(c, x1, y - 2, x2 - x1, 4, COL.hot); rect(c, x1, y - 1, x2 - x1, 2, COL.white);
        });
      },
    },
  };
  function stepHaz(g) { J.haz = J.haz.filter(h => { h.t++; return HAZ[h.kind].step(g, h) !== false; }); }

  // ============================================================
  //  ATAQUES (Claude los elige; cada uno mueve sus manos)
  // ============================================================
  const ATK = {
    orbs: {
      start(g, A) { A.i = nearHand(J.p.x); A.n = J.phase >= 5 ? 4 : 3; },
      step(g, A) {
        const s = A.i ? 1 : -1, h = useHand(A.i, J.bx + s * 46, J.by - 30, 'open');
        h.charge = Math.min(1, A.t / 36);
        if (A.t === 36) {
          for (let k = 0; k < A.n; k++) {
            const a = Math.atan2(J.p.y - 14 - h.y, J.p.x - h.x) + (k - (A.n - 1) / 2) * 0.5;
            addHaz({ kind: 'orb', x: h.x, y: h.y, vx: Math.cos(a) * 1.8, vy: Math.sin(a) * 1.8, sp: 1.7, home: 80, life: 280 });
          }
          Sfx.shoot(); g.spark(h.x, h.y, 10, COL.hot);
        }
        return A.t < 56;
      },
    },
    blocks: {
      start(g, A) {
        const M = STAGE.main, n = J.phase >= 5 ? 4 : 3, xs = [clamp(J.p.x, M.x1 + 8, M.x2 - 8)];
        for (let tries = 0; xs.length < n && tries < 40; tries++) { const x = M.x1 + 10 + Math.random() * (M.x2 - M.x1 - 20); if (xs.every(o => Math.abs(o - x) > 34)) xs.push(x); }
        A.xs = xs;
      },
      step(g, A) {
        useHand(0, J.bx - 42, J.by - 44, 'point'); useHand(1, J.bx + 42, J.by - 44, 'point');
        if (A.t === 14) {
          A.xs.forEach((x, i) => { const s = surfaceBelow(x, -40); addHaz({ kind: 'block', x, y: -24, vy: 0, wait: 46 + i * 9, land: s ? s.y : H + 50 }); });
          Sfx.beep();
        }
        return A.t < 70;
      },
    },
    slam: {
      start(g, A) { A.i = nearHand(J.p.x); A.st = 'track'; A.hitSet = new Set(); },
      step(g, A) {
        const h = J.hands[A.i], p = J.p;
        if (A.st === 'track') {
          const s = surfaceBelow(p.x, p.y - 4) || STAGE.main;
          A.surf = s; A.x = clamp(p.x, s.x1, s.x2);
          useHand(A.i, A.x, s.y - 70, 'fist', 2, 0.16);
          if (A.t >= 52) { A.st = 'hold'; A.t0 = A.t; h.direct = true; h.x = h.x; }
          return true;
        }
        if (A.st === 'hold') { h.ctl = 2; h.x = A.x + ((A.t & 1) ? 1 : -1); if (A.t - A.t0 >= 12) { A.st = 'fall'; A.vy = 1; } return true; }
        if (A.st === 'fall') {
          h.ctl = 2; A.vy = Math.min(12, A.vy + 1.4); h.y += A.vy; h.x = A.x;
          hurt(g, A, { x: h.x - 14, y: h.y - 14, w: 28, h: 28 }, { d: 12, b: 4.8, g: 1.9, ang: 65 });
          const sy = A.surf.y - 14;
          if (h.y >= sy) {
            h.y = sy; A.st = 'stuck'; A.t0 = A.t;
            g.shake = Math.max(g.shake, 8); Sfx.slam(); g.burst(h.x, A.surf.y, 14, 'dust'); g.spark(h.x, A.surf.y - 4, 16, COL.hot);
            for (const d of [-1, 1]) addHaz({ kind: 'wave', x: h.x + d * 8, y: A.surf.y, dir: d, surf: A.surf });
          }
          return true;
        }
        h.ctl = 2;
        if (A.t - A.t0 > 30) { h.direct = false; return false; }
        return true;
      },
      done(A) { J.hands[A.i].direct = false; },
    },
    sweep: {
      start(g, A) {
        const M = STAGE.main;
        A.side = Math.random() < 0.5 ? -1 : 1; A.low = Math.random() < 0.6;
        addHaz({ kind: 'sweep', side: A.side, y: A.low ? M.y - 6 : M.y - 54, warn: 56, front: 0 });
        A.y = A.low ? M.y - 6 : M.y - 54;
      },
      step(g, A) {
        const i = A.side < 0 ? 0 : 1, h = useHand(i, A.side < 0 ? 18 : W - 18, A.y, 'point', 2, 0.18);
        h.flip = A.side > 0; h.charge = Math.min(1, A.t / 56);
        return A.t < 100;
      },
    },
    aimed: {
      start(g, A) { A.i = nearHand(J.p.x); },
      step(g, A) {
        const p = J.p, s = A.i ? 1 : -1, h = useHand(A.i, J.bx + s * 50, J.by - 8, 'point');
        h.flip = p.x < h.x; h.charge = 0.6;
        if (A.t === 30 || A.t === 44 || A.t === 58) {
          const sp = 5.4, dist = Math.hypot(p.x - h.x, p.y - 14 - h.y), n = dist / sp;      // "te lee": apunta adonde VAS a estar
          const tx = p.x + (p.vx + p.lvx) * n * 0.9, ty = p.y - 14 + (p.grounded ? 0 : (p.vy + p.lvy) * n * 0.45);
          const a = Math.atan2(ty - h.y, tx - h.x);
          addHaz({ kind: 'shot', x: h.x, y: h.y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp });
          Sfx.laser();
        }
        return A.t < 74;
      },
    },
    // lluvia de luz (solo en CÁMARA LENTA): filas con un hueco
    rain: {
      start(g, A) { A.rows = 0; },
      step(g, A) {
        useHand(0, J.bx - 44, J.by - 40, 'open'); useHand(1, J.bx + 44, J.by - 40, 'open');
        if (A.t % 40 === 1 && A.rows < 4) {
          A.rows++;
          const M = STAGE.main, gap = M.x1 + 20 + Math.random() * (M.x2 - M.x1 - 70);
          for (let x = M.x1 - 20; x < M.x2 + 20; x += 18) if (x < gap || x > gap + 46) addHaz({ kind: 'orb', x, y: -8, vx: 0, vy: 1.5, sp: 0, home: 0, life: 240 });
          Sfx.shoot();
        }
        return A.t < 190;
      },
    },
  };
  const POOLS = {
    1: ['orbs', 'blocks', 'slam', 'orbs', 'blocks'],
    2: ['orbs', 'sweep', 'blocks', 'sweep'],
    3: ['aimed', 'slam', 'sweep', 'aimed'],
    4: ['orbs', 'slam', 'aimed'],
    5: ['orbs', 'blocks', 'slam', 'sweep', 'aimed'],
    6: ['orbs', 'slam', 'sweep', 'aimed', 'blocks', 'orbs'],
  };
  const CDS = [0, 130, 120, 110, 120, 85, 80];
  function canAttack(g) {
    return !(J.trans || J.final || J.cine || J.close || J.outro || g.phase !== 'play');
  }
  function attackStep(g) {
    if (J.atk) {
      const A = J.atk, D = ATK[A.kind]; A.t++;
      if (D.step(g, A) === false) { if (D.done) D.done(A); J.atk = null; J.cdMax = J.cd = Math.round(CDS[J.phase] * (J.phase === 4 && J.clones.some(c => !c.out) ? 2.2 : 1)); }
      return;
    }
    if (!canAttack(g)) return;
    if (J.cd > 0) { J.cd--; return; }
    let pool = POOLS[J.phase];
    if (J.slowmo) pool = ['rain'];
    let k = pick(pool); if (k === J.lastAtk && pool.length > 1) k = pick(pool);
    J.lastAtk = k; J.atk = { kind: k, t: 0 }; ATK[k].start(g, J.atk);
  }
  function stopAttack() { if (J.atk) { const D = ATK[J.atk.kind]; if (D.done) D.done(J.atk); } J.atk = null; for (const h of J.hands) { h.direct = false; h.ctl = 0; } }

  // ============================================================
  //  FASE 1: EL ARQUITECTO (mueve, borra y crea plataformas)
  // ============================================================
  function platsOK(p, x1, y) {
    const M = STAGE.main, w = p.x2 - p.x1;
    if (x1 < M.x1 + 4 || x1 + w > M.x2 - 4 || y < 96 || y > 160) return false;
    return STAGE.plats.every(o => o === p || Math.abs((o.x1 + o.x2) / 2 - (x1 + w / 2)) > 74 || Math.abs(o.y - y) > 36);
  }
  function freeSpot(p) {
    const M = STAGE.main, w = p.x2 - p.x1;
    for (let i = 0; i < 40; i++) { const x1 = Math.round(M.x1 + 6 + Math.random() * (M.x2 - M.x1 - w - 12)), y = Math.round(100 + Math.random() * 56); if (platsOK(p, x1, y)) return { x1, y }; }
    return null;
  }
  function standingOn(p) { return J.p.grounded && J.p.plat === p; }
  function archStep(g) {
    const O = J.obra;
    if (!O) {
      if (--J.obraCd > 0) return;
      const P = STAGE.plats, low = J.hp < HP_SEG * 0.6;
      let kind;
      if (P.length <= 1) kind = 'build';
      else { const r = Math.random(); kind = r < 0.4 ? 'move' : r < 0.7 ? 'delete' : r < 0.85 && P.length < 4 ? 'build' : low && !J.floorCut ? 'floor' : 'move'; }
      J.obra = { kind, t: 0 };
      if (kind === 'move') { const p = pick(P), to = freeSpot(p); if (!to) { J.obra = null; J.obraCd = 30; return; } Object.assign(J.obra, { p, fx: p.x1, fy: p.y, to }); }
      if (kind === 'delete') { const p = P.find(standingOn) || pick(P); p.warn = 80; Object.assign(J.obra, { p }); Sfx.alarm(); }
      if (kind === 'build') { const p = { x1: 0, x2: 64, y: 0, id: 100 + J.tt, prevY: 0 }, to = freeSpot(p); if (!to) { J.obra = null; J.obraCd = 30; return; } p.x1 = to.x1; p.x2 = to.x1 + 64; p.y = p.prevY = to.y; Object.assign(J.obra, { p }); }
      if (kind === 'floor') { const side = J.p.x < (STAGE.main.x1 + STAGE.main.x2) / 2 ? -1 : 1; J.floorCut = { side, w: 48, warn: 80, t: 0 }; J.obra = null; J.obraCd = 200; Sfx.alarm(); say(pick(['Este trozo sobra.', 'Borrando…'])); }
      return;
    }
    O.t++;
    const p = O.p, cx = (p.x1 + p.x2) / 2, hi = nearHand(cx);
    if (O.kind === 'move') {
      useHand(hi, cx, p.y - 14, 'open', 2, 0.25);
      if (O.t > 20) {
        const k = Math.min(1, (O.t - 20) / 60), e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2, w = p.x2 - p.x1;
        const nx = lerp(O.fx, O.to.x1, e), ny = lerp(O.fy, O.to.y, e), dx = nx - p.x1;
        for (const f of g.fighters) if (f.grounded && f.plat === p) f.x += dx;          // quien está encima viaja con ella
        p.x1 = nx; p.x2 = nx + w; p.y = ny;
        if (k >= 1) { J.obra = null; J.obraCd = 150 + Math.random() * 80 | 0; }
      }
    } else if (O.kind === 'delete') {
      useHand(hi, cx, p.y - 26, 'point', 2, 0.25); J.hands[hi].charge = 1 - p.warn / 80;
      if (--p.warn <= 0) {
        killPlat(g, p);
        J.obra = null; J.obraCd = 140 + Math.random() * 80 | 0;
      }
    } else if (O.kind === 'build') {
      useHand(hi, cx, p.y - 20, 'point', 2, 0.25);
      if (O.t === 10) { p.born = g.frame; STAGE.plats.push(p); Sfx.appear(); }
      if (O.t > 40) { J.obra = null; J.obraCd = 150 + Math.random() * 80 | 0; }
    }
  }
  function killPlat(g, p) {
    const i = STAGE.plats.indexOf(p); if (i < 0) return;
    STAGE.plats.splice(i, 1);
    for (const f of g.fighters) if (f.plat === p) { f.grounded = false; f.plat = null; if (f.st === 'ground') f.setSt('air'); }
    for (let x = p.x1; x < p.x2; x += 8) g.fx.push({ kind: 'part', ptype: 'spark', x: x + 4, y: p.y + 2, vx: (Math.random() - 0.5) * 1.5, vy: -0.5 - Math.random() * 1.5, t: 0, life: 24, size: 2, col: Math.random() < 0.5 ? COL.hot : COL.o });
    Sfx.crack();
  }
  function floorStep(g) {
    const C = J.floorCut; if (!C) return;
    const M = STAGE.main;
    if (C.warn > 0) {
      if (--C.warn === 0) {
        if (C.side < 0) M.x1 += C.w; else M.x2 -= C.w;
        for (const f of g.fighters) if (f.grounded && f.plat === M && (f.x < M.x1 - 1 || f.x > M.x2 + 1)) { f.grounded = false; f.plat = null; if (f.st === 'ground') f.setSt('air'); }
        const x0 = C.side < 0 ? M.x1 - C.w : M.x2;
        for (let x = x0; x < x0 + C.w; x += 6) g.burst(x, M.y + 4, 1, 'spark', COL.hot);
        g.shake = Math.max(g.shake, 5); Sfx.crack();
      }
      return;
    }
    if (++C.t >= 360) { if (C.side < 0) M.x1 -= C.w; else M.x2 += C.w; Sfx.appear(); J.floorCut = null; }
  }

  // ============================================================
  //  FASE 2: LAS REGLAS (física)
  // ============================================================
  const PHYS = {
    low:    { name: 'GRAVEDAD BAJA', sub: '¡Saltos enormes!', line: 'Menos gravedad. Más vuelo.' },
    heavy:  { name: 'GRAVEDAD DOBLE', sub: '¡Pesas una tonelada!', line: 'Ahora pesas el doble.' },
    ice:    { name: 'SUELO DE HIELO', sub: '¡Casi no hay frenos!', line: 'Le quité la fricción al suelo.' },
    wind:   { name: 'VENDAVAL', sub: '¡Te empuja hacia un lado!', line: 'Un poco de viento.' },
    slow:   { name: 'CÁMARA LENTA', sub: '¡Esquiva la lluvia de luz!', line: 'Más despacio. Mira bien.' },
    invert: { name: 'MOVIMIENTO INVERTIDO', sub: '¡Izquierda es derecha!', line: 'Izquierda, derecha… da igual.' },
  };
  function physOff(g) {
    J.ice = false; J.wind = 0; J.slowmo = false; J.invert = false; if (g) g.evGrav = 1;
    if (J.phys) J.phys.on = false;
  }
  function physStep(g, list) {
    const P = J.phys;
    if (!P) {
      if (!J.physQ || !J.physQ.length) J.physQ = shuffle(list.slice());
      const kind = J.physQ.shift();
      J.phys = { kind, t: 0, on: false };
      banner(PHYS[kind].name, PHYS[kind].sub, COL.hot, 90); say(PHYS[kind].line, 150); Sfx.alarm();
      return;
    }
    P.t++;
    if (!P.on && P.t >= 90) {
      P.on = true; Sfx.eventGo();
      if (P.kind === 'ice') J.ice = true;
      if (P.kind === 'wind') J.wind = Math.random() < 0.5 ? -1 : 1;
      if (P.kind === 'slow') { J.slowmo = true; stopAttack(); J.cd = 10; }
      if (P.kind === 'invert') J.invert = true;
    }
    if (P.on) {
      if (P.kind === 'low') g.evGrav = (g.evGrav || 1) + (0.55 - (g.evGrav || 1)) * 0.06;
      if (P.kind === 'heavy') g.evGrav = (g.evGrav || 1) + (1.65 - (g.evGrav || 1)) * 0.06;
      if (P.kind === 'wind' && (P.t - 90) % 200 === 199) { J.wind = -J.wind; Sfx.gust(); }
      if (P.t >= 90 + (P.kind === 'slow' ? 300 : 560)) { physOff(g); Sfx.eventEnd(); J.phys = null; J.physGap = 50; if (P.kind === 'slow') stopAttack(); }
    }
  }
  function shuffle(a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; }
  function windStep(g) {
    if (!J.wind) return;
    for (const f of g.fighters) {
      if (f === J.b || !f.alive() || ['respawn', 'grabbed', 'ledge', 'dead', 'portal', 'gone'].includes(f.st)) continue;
      f.x += J.wind * (f.grounded ? 0.75 : 1.15);
    }
    if (g.frame % 3 === 0) g.fx.push({ kind: 'part', ptype: 'smoke', x: J.wind > 0 ? -4 : W + 4, y: 20 + Math.random() * 190, vx: J.wind * (4 + Math.random() * 2), vy: 0, t: 0, life: 120, size: 1, col: '#ffe3c0' });
  }
  function iceStep() {
    const S = [STAGE.main, ...STAGE.plats];
    for (const s of S) {
      if (J.ice) { s.fric = 0.08; s.acc = 0.3; s._iced = true; }
      else if (s._iced) { delete s.fric; delete s.acc; s._iced = false; }
    }
  }

  // ============================================================
  //  FASE 3: TE LEO (inmune a lo que más repites)
  // ============================================================
  function readStep(g) {
    if (--J.readT > 0) return;
    J.readT = 420;
    let best = null, bn = 2;
    for (const k in J.hitUses) if (GNAME[k] && J.hitUses[k] > bn && !J.immune.includes(k)) { best = k; bn = J.hitUses[k]; }
    if (!best) { if (J.immune.length) say(pick(['Bien. Variando.', 'Así me gusta: sin patrones.'])); return; }
    J.immune.push(best); if (J.immune.length > 2) J.immune.shift();
    J.hitUses[best] = 0; J.chipT = 0;
    say(`Ya leí tu ${GNAME[best]}.`, 180); J.eyeSet = 'focus'; J.eyeT = 60;
    Sfx.lunarChime ? Sfx.lunarChime() : Sfx.powerup();
  }

  // ============================================================
  //  FASE 4: COPIAS
  // ============================================================
  // letras que faltan en la mini fuente de las etiquetas (ESPEJO, COPIA)
  for (const [k, v] of Object.entries({ E: [7, 4, 6, 4, 7], S: [7, 4, 7, 1, 7], O: [7, 5, 5, 5, 7], A: [7, 5, 7, 5, 5], I: [7, 2, 2, 2, 7] })) if (!MINI[k]) MINI[k] = v;
  function spawnClones(g) {
    g.fighters = g.fighters.filter(f => !J.clones.includes(f));
    J.clones = [];
    const M = STAGE.main, p = J.p, lvl = J.copy.wave ? 'hard' : 'normal';
    [[0.25, 1, true], [0.75, -1, false]].forEach(([k, dir, mirror], i) => {
      const cf = new Fighter(2 + i, { device: 'cpu', pal: 4, team: 1, char: p.ch.id, level: lvl, outfit: p.cfg.outfit, num: 3 + i }, 1);
      const x = Math.round(M.x1 + (M.x2 - M.x1) * k);
      cf.spawn(x, M.y, dir); cf.setSt('portal'); cf.invuln = 9999; cf._portalT = 50;
      cf.label = mirror ? 'ESPEJO' : 'COPIA'; cf._mirror = mirror; cf._clone = true; cf.dmg = 35;
      cf.pal = { main: '#f0782e', dark: '#8a3a1c', light: '#ffd27a', glow: '#fff1cf' };
      g.fighters.push(cf); J.clones.push(cf);
    });
    Sfx.appear();
  }
  function copyStep(g) {
    for (const c of J.clones) if (c.st === 'portal' && --c._portalT <= 0) { c.setSt('air'); c.invuln = 40; g.burst(c.x, c.y - 14, 12, 'star', COL.hot); }
    const alive = J.clones.filter(c => !c.out);
    if (!alive.length && J.copy.exposeT === 0) { J.copy.exposeT = 540; say(pick(['…Nada mal.', 'Te ganaste a ti mismo.']), 150); J.cd = 40; J.cdMax = 40; }
    if (J.copy.exposeT > 0 && --J.copy.exposeT === 0) { J.copy.wave++; spawnClones(g); say('Otra vez. Mejores.', 140); }
  }
  // el ESPEJO usa tus golpes favoritos
  function mirrorPost(f, g, I) {
    const p = J.p;
    if (!p.alive() || !(f.st === 'ground' || f.st === 'air')) return I;
    const dx = p.x - f.x, dy = p.y - f.y;
    if (Math.abs(dx) > 44 || Math.abs(dy) > 34 || Math.random() > 0.12) return I;
    let fav = null, n = 0;
    for (const k in J.uses) if (J.uses[k] > n && k !== 'proj') { fav = k; n = J.uses[k]; }
    if (!fav) return I;
    const d = sgn(dx) || f.dir, O = blankInput();
    O.mx = 0; O.my = 0;
    const atk = () => { O.atk = !f.prev.atk; }, spc = () => { O.spc = !f.prev.spc; };
    switch (fav) {
      case 'jab': atk(); break;
      case 'ftilt': case 'dash': O.mx = d; atk(); break;
      case 'utilt': O.my = -1; atk(); break;
      case 'dtilt': O.my = 1; atk(); break;
      case 'smash': O.cx = d; break;
      case 'nair': case 'fair': case 'bair': case 'uair': case 'dair':
        if (f.grounded) O.jump = !f.prev.jump; else { if (fav === 'uair') O.my = -1; if (fav === 'dair') O.my = 1; if (fav === 'fair') O.mx = f.dir; if (fav === 'bair') O.mx = -f.dir; atk(); }
        break;
      case 'nspc': spc(); break;
      case 'sspc': O.mx = d; spc(); break;
      case 'uspc': O.my = -1; spc(); break;
      case 'dspc': O.my = 1; spc(); break;
      default: return I;
    }
    return O;
  }

  // ============================================================
  //  FASE 5: TODO A LA VEZ (salta de arena en arena con sus eventos)
  // ============================================================
  function switchArena(g, id) {
    EventSys.clear(g); physOff(g); J.phys = null; J.floorCut = null;
    const prev = g.stage.main;
    g.stage = buildStage(id); STAGE = g.stage; STAGE.tplats = [];
    g.zones = []; g.projectiles = []; J.haz = []; stopAttack(); J.cd = 60; J.cdMax = 60;
    const M = STAGE.main;
    for (const f of g.fighters) {
      if (f === J.b || !f.alive() || f.st === 'respawn' || f.st === 'dead' || f.st === 'gone') continue;
      const rel = clamp((f.x - prev.x1) / (prev.x2 - prev.x1), 0.12, 0.88);
      f.x = Math.round(M.x1 + rel * (M.x2 - M.x1)); f.y = M.y; f.vx = f.vy = f.lvx = f.lvy = 0;
      f.grounded = true; f.plat = M; f.dropT = 0;
      if (f.st !== 'attack' && f.st !== 'shield') f.setSt('ground');
      f.scarf = null; if (f.updateScarf) f.updateScarf();
      f.invuln = Math.max(f.invuln, 40);
    }
    J.bx = (M.x1 + M.x2) / 2; J.tx = J.bx;
    J.glitch = 34; Sfx.crack(); Sfx.whoosh(); g.shake = Math.max(g.shake, 6);
    g.evNext = 99999;
    const L = STAGE_EVENTS[id];
    if (L && L.length) {                                                     // trae el evento de esa arena (con medio aviso)
      const pool = L.filter(d => d.id !== 'espiritus'), D = pick(pool.length ? pool : L);
      g.ev = { id: D.id, phase: 'warn', t: 0 }; g.evLast = D.id; Sfx.alarm();
    }
  }
  function allStep(g) {
    const A = J.arena;
    if (++A.t >= 660 || A.first) {
      A.first = false; A.t = 0;
      if (!A.q.length) A.q = shuffle(STAGE_ORDER.slice()).concat(['claude']);
      const id = A.q.shift();
      switchArena(g, id);
      say(id === 'claude' ? 'De vuelta a casa.' : pick(['Cambio de escenario.', 'Otra arena. Mismas reglas: las mías.', '¿Te gusta esta?']), 120);
    }
    if (g.stage.id === 'claude' && !J.phys && --J.physGap <= 0) physStep(g, ['low', 'heavy', 'ice', 'wind', 'invert']);
    else if (J.phys) physStep(g, ['low', 'heavy', 'ice', 'wind', 'invert']);
  }

  // ============================================================
  //  FASE 6: ÚLTIMA LÍNEA (suelo que se encoge + rayo que hay que PARAR)
  // ============================================================
  function lastStep(g) {
    const L = J.last, M = STAGE.main;
    // el suelo se encoge hasta 128 px; las plataformas se borran una a una
    L.k = Math.min(72, L.k + 0.05);
    const nx1 = ARENA.main.x1 + L.k, nx2 = ARENA.main.x2 - L.k;
    if (M.x1 < nx1 || M.x2 > nx2) { M.x1 = nx1; M.x2 = nx2; }
    for (const f of g.fighters) if (f.grounded && f.plat === M && (f.x < M.x1 - 1 || f.x > M.x2 + 1)) { f.grounded = false; f.plat = null; if (f.st === 'ground') f.setSt('air'); }
    if (STAGE.plats.length && J.t % 150 === 60) { const p = STAGE.plats[0]; p.warn = 60; L.dying = p; }
    if (L.dying && --L.dying.warn <= 0) { killPlat(g, L.dying); L.dying = null; }
    if (J.final) return finalStep(g);
  }

  // ============================================================
  //  RAYO DE CIERRE: cada fase se cierra PARANDO su rayo
  //  (el primero es suave para aprender; el sexto, el golpe de gracia, con toda su furia)
  // ============================================================
  function startClose(g) {
    stopAttack(); J.haz = []; physOff(g); J.phys = null; J.physQ = null; J.immune = [];
    if (J.floorCut) { const C = J.floorCut, M = STAGE.main; if (C.warn <= 0) { if (C.side < 0) M.x1 -= C.w; else M.x2 += C.w; } J.floorCut = null; }
    EventSys.clear(g);
    for (const c of J.clones) if (!c.out) { g.burst(c.x, c.y - 14, 14, 'spark', COL.hot); c.out = true; c.st = 'dead'; c.x = c.y = -999; }
    J.close = { lvl: J.phase, beam: null, cd: 80, tries: 0 };
    J.b.flash = 6; J.hitT = 12; g.shake = Math.max(g.shake, 8); Sfx.bigImpact(); Sfx.alarm();
    duoRadial(g, J.bx, J.by, 24, [COL.hot, COL.m, '#ffffff'], 2.8);
    const last = J.phase === 6;
    banner(last ? '¡GOLPE DE GRACIA!' : '¡PARA EL RAYO!', 'ESCUDO justo cuando te toque', last ? RUBY_COL.l : COL.hot, 120);
    say(CLOSE_LINES[J.phase], 170);
  }
  function closeStep(g) {
    const K = J.close, M = STAGE.main, p = J.p, lv = K.lvl, mid = (M.x1 + M.x2) / 2;
    let B = K.beam;
    if (!B) {
      J.tx = mid; J.ty = M.y - 112; J.mk = 0.05;
      if (--K.cd > 0) return;
      B = K.beam = { t: 0, side: p.x < mid ? 1 : -1, st: 'move', done: new Set(), yc: p.y - 28, half: CLOSE.half[lv], len: CLOSE.chg[lv] };
    }
    B.t++;
    const sx = B.side < 0 ? 30 : W - 30;
    if (B.st === 'move' || B.st === 'charge') {                                         // el rayo apunta a tu altura
      const ty = clamp(p.alive() && p.st !== 'respawn' ? p.y - 28 : M.y - 28, 40, M.y - 20);
      B.yc += (ty - B.yc) * 0.12;
    }
    B.y1 = B.yc - B.half; B.y2 = B.yc + B.half;
    if (B.st === 'move') { J.tx = sx; J.ty = B.yc - 6; J.mk = 0.08; if (B.t >= 50) { B.st = 'charge'; B.t = 0; } }
    else if (B.st === 'charge') {
      J.tx = sx; J.ty = B.yc - 6; J.mk = 0.1; J.eyeSet = lv >= 3 ? 'angry' : 'focus'; J.eyeT = 4;
      useHand(0, J.bx - B.side * 8, J.by - 36, 'open'); useHand(1, J.bx - B.side * 8, J.by + 36, 'open');
      J.hands[0].charge = J.hands[1].charge = B.t / B.len;
      if (B.t % 3 === 0) { const a = Math.random() * Math.PI * 2, r = 40 + lv * 3; g.fx.push({ kind: 'part', ptype: 'spark', x: J.bx + Math.cos(a) * r, y: J.by + Math.sin(a) * r, vx: -Math.cos(a) * 2.4, vy: -Math.sin(a) * 2.4, t: 0, life: 16, size: 2, col: B.t % 6 ? COL.hot : COL.white }); }
      if (B.t % 20 === 0) Sfx.charge(B.t / B.len);
      if (lv >= 4) g.shake = Math.max(g.shake, (lv - 3) * B.t / B.len * 2);
      if (B.t >= B.len) { B.st = 'fire'; B.t = 0; B.front = J.bx; Sfx.laser(); Sfx.bigImpact(); if (lv >= 5) Sfx.boom(); g.shake = Math.max(g.shake, 5 + lv); }
    } else if (B.st === 'fire') {
      const dir = -B.side;
      B.front += dir * CLOSE.sp[lv];
      for (const f of players(g)) {
        if (B.done.has(f) || !f.alive() || f.st === 'respawn') continue;
        const hb = f.hurtbox();
        if (hb.y > B.y2 || hb.y + hb.h < B.y1) continue;
        const reach = dir > 0 ? B.front >= hb.x : B.front <= hb.x + hb.w;
        if (!reach) continue;
        B.done.add(f);
        if (f.st === 'shield' && f.t <= PARRY_WIN) {                                       // ¡PARADA!
          if (typeof Logros !== 'undefined' && Logros.isMine(f)) Logros.parry(K.lvl, K.tries);
          B.st = 'back'; B.t = 0; B.back = B.front; B.ok = true;
          f.hitlag = 18; g.slow = Math.max(g.slow, 30); g.shake = 10;
          pop('¡PARADA!', f.x, f.y - f.S.hh - 10, '#ffffff'); Sfx.remate(); Sfx.clank();
          duoRadial(g, f.x + dir * 8, f.y - 14, 18, [COL.hot, '#ffffff', RUBY_COL.l], 2.6);
          break;
        } else if (f.st === 'shield') {                                                   // tarde: rompe el escudo
          f.breakShield(g); f.lvx = dir * 3; pop('¡TARDE!', f.x, f.y - f.S.hh - 10, '#ff8a6a'); B.why = 'late';
        } else if (f.invuln > 0) {
          pop('ESQUIVADO', f.x, f.y - f.S.hh - 10, '#ffe3c0'); B.why = 'dodge';
        } else {
          g.applyHit(J.b, f, { d: CLOSE.d[lv], b: CLOSE.b[lv], g: 1.4, ang: 32 }, dir, 1, f.x, f.y - 14); B.why = 'hit';
        }
      }
      if (B.st === 'fire' && (B.front < -40 || B.front > W + 40)) { B.st = 'after'; B.t = 0; }
    } else if (B.st === 'back') {                                                          // el rayo vuelve contra Claude
      const dir = B.side;
      B.back += dir * (14 + lv);
      if ((dir < 0 && B.back <= J.bx) || (dir > 0 && B.back >= J.bx)) return closeWin(g);
    } else if (B.st === 'after') {
      J.tx = mid; J.ty = M.y - 112; J.mk = 0.05;
      if (B.t === 8) {                                                                       // no lo paró: otra vez
        if (B.why === 'dodge') say('¡No lo esquives! Páralo.', 120);
        else if (B.why === 'late') say(pick(['Tarde.', 'Un poco antes, {n}.']), 110);
        else if (!B.why) say(pick(['¿Saltarlo? No. Páralo.', 'No te escondas.']), 110);
        else say(lv >= 5 ? pick(['¡JA!', '¡Otra vez!', '¡Te dije que no!']) : pick(['Otra vez.', 'No. Así no.', 'Justo a tiempo. Ni antes ni después.']), 120);
      }
      if (B.t > 60) { K.beam = null; K.cd = 50; if (++K.tries === 2 && lv <= 2) banner('¡PARA EL RAYO!', 'pon el ESCUDO justo antes de que te toque', COL.hot, 110); }
    }
  }
  function closeWin(g) {
    const lv = J.close.lvl;
    J.close = null;
    J.hitT = 24; J.b.flash = 10; g.shake = 12 + lv * 2; g.slow = Math.max(g.slow, 36);
    Sfx.bigImpact(); Sfx.boom(); Sfx.crack();
    duoRadial(g, J.bx, J.by, 26 + lv * 4, [COL.hot, COL.m, '#ffffff', RUBY_COL.l], 3 + lv * 0.2);
    for (let i = 0; i < 6 + lv * 2; i++) debris(J.bx, J.by, 2 + Math.random() * 2.5, true);
    J.anger = lv; J.crack = Math.min(0.92, lv / 6 * 0.95); J.glitch = 10 + lv * 4;
    if (lv >= 6) { J.final = { st: 'down', t: 0 }; say('…No. No puede ser.', 140); return; }
    beginTrans(g, lv + 1, AFTER_LINES[lv]);
  }
  // pedazos de Claude (y de su arena) que salen volando
  function debris(x, y, sp, fromCore) {
    const a = Math.random() * Math.PI * 2;
    J.debris.push({ x: x + Math.cos(a) * (fromCore ? 18 : 0), y: y + Math.sin(a) * (fromCore ? 18 : 0), vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - (fromCore ? 1 : 0), t: 0, life: 60 + Math.random() * 40 | 0, s: Math.random() < 0.4 ? 6 : 4, col: pick([COL.hot, COL.m, COL.o, COL.core]), grav: 0.12 });
  }
  function stepDebris() { J.debris = J.debris.filter(d => { d.t++; d.x += d.vx; d.y += d.vy; d.vy += d.grav; d.vx *= 0.99; return d.t < d.life; }); }
  function drawDebris(c) {
    for (const d of J.debris) {
      const a = d.t > d.life - 15 ? (d.life - d.t) / 15 : 1, x = Math.round(d.x), y = Math.round(d.y);
      withAlpha(c, a, () => { rect(c, x - 1, y - 1, d.s + 2, d.s + 2, OUTLINE); rect(c, x, y, d.s, d.s, d.col); rect(c, x, y, d.s >> 1, 2, COL.white); });
    }
  }
  function finalStep(g) {
    const F = J.final, M = STAGE.main, p = J.p; F.t++;
    J.tx = (M.x1 + M.x2) / 2; J.ty = M.y - 30; J.mk = 0.05; J.restK += (0.3 - J.restK) * 0.1;
    if (F.st === 'down') {
      if (F.t === 60) say('Ngh… El rubí… es tuyo.', 150);
      if (F.t === 90) { F.gift = { t: 0, x: J.bx, y: J.by }; Sfx.powerup(); }
      if (F.gift) {
        const G = F.gift; G.t++;
        const k = Math.min(1, G.t / 50);
        G.x = lerp(J.bx, p.x, k); G.y = lerp(J.by, p.y - p.S.hh - 20, k) - Math.sin(k * Math.PI) * 30;
        if (k >= 1) { F.gift = null; giveRuby(g); F.st = 'wait'; F.t = 0; say('…Hazlo. (ATAQUE + ESPECIAL)', 400); }
      }
      return;
    }
    if (F.st === 'wait') {
      // si lo falló (o cayó), se lo vuelve a dar
      if (!p.ultReady && p.st !== 'attack' && p.st !== 'rubyCharge' && p.alive() && p.st !== 'respawn') {
        if ((F.again = (F.again || 0) + 1) > 6) { F.again = 0; F.gift = null; giveRuby(g); if (!F.missed) { F.missed = true; say('Fallaste. Acércate… y hazlo.', 150); } }
      } else F.again = 0;
    }
  }
  function giveRuby(g) {
    const p = J.p;
    p.ultReady = true; p.ultUsed = false; p.cbOff = true; p.rubyTxt = '¡ULTIMATE LISTO!'; p.rubyTxtT = 70;
    Sfx.rubyReady(); duoRadial(g, p.x, p.y - p.S.hh * 0.55, 20, [RUBY_COL.l, RUBY_COL.m, '#ffffff'], 2.2);
  }

  // ============================================================
  //  CAMBIO DE FASE
  // ============================================================
  function beginTrans(g, to, line) {
    stopAttack(); J.haz = [];
    J.trans = { t: 0, to };
    say(line || pick(['Interesante.', 'No está mal.', 'Bien. Sigamos.', 'Eso no lo vi venir.', 'Vas en serio.']), 110);
    g.shake = Math.max(g.shake, 8); J.b.flash = 6; Sfx.bigImpact();
    duoRadial(g, J.bx, J.by, 24, [COL.hot, COL.m, '#ffffff'], 2.8);
  }
  function transStep(g) {
    const T = J.trans; T.t++;
    J.tx = 240; J.ty = 70; J.mk = 0.05;
    if (T.t === 60) {
      cleanupPhase(g, J.phase);
      J.glitch = 26; Sfx.crack();
    }
    if (T.t >= 120) { J.trans = null; enterPhase(g, T.to); }
  }
  function cleanupPhase(g, ph) {
    physOff(g); J.phys = null; J.physQ = null; J.immune = []; J.floorCut = null; J.obra = null;
    if (ph === 4 || J.clones.length) {
      for (const c of J.clones) if (!c.out) { g.burst(c.x, c.y - 14, 14, 'spark', COL.hot); c.out = true; c.st = 'dead'; c.x = c.y = -999; }
      g.fighters = g.fighters.filter(f => !J.clones.includes(f)); J.clones = [];
    }
    if (g.stage.id !== 'claude') switchArena(g, 'claude');
    else resetArena(g);
  }
  function resetArena(g) {
    const M = STAGE.main;
    M.x1 = ARENA.main.x1; M.x2 = ARENA.main.x2;
    STAGE.plats = ARENA.plats.map((p, i) => Object.assign({ id: i, prevY: p.y, born: g.frame }, p));
    for (const f of g.fighters) if (f.plat && f.plat !== M) { f.grounded = false; f.plat = null; if (f.st === 'ground') f.setSt('air'); }
  }
  const PHASE_LINES = ['', 'Esta era tu isla. Ahora es mía.', 'Ahora, las reglas de la física.', 'Ya sé cómo peleas. Déjame leerte.', '¿Y si peleas contra ti mismo?', '¡Todo a la vez! ¡Sin pausas!', '¡¡ÚLTIMA LÍNEA!! ¡No queda suelo para ti!'];
  function enterPhase(g, n) {
    J.phase = n; J.hp = HP_SEG; J.t = 0; J.cd = 90; J.cdMax = 90;
    J.obraCd = 90; J.readT = 40; J.physGap = 30;
    banner('FASE ' + n, PH_NAMES[n], COL.hot, 100);
    say(PHASE_LINES[n], 190);
    if (n === 4) { J.copy = { wave: 0, exposeT: 0 }; spawnClones(g); }
    if (n === 5) J.arena = { t: 0, q: [], first: true };
    if (n === 6) {
      if (g.stage.id !== 'claude') switchArena(g, 'claude');
      J.last = { k: 0 };
    }
  }
  function phaseStep(g) {
    switch (J.phase) {
      case 1: archStep(g); floorStep(g); break;
      case 2: if (J.phys || --J.physGap <= 0) physStep(g, ['low', 'ice', 'wind', 'slow', 'invert', 'heavy']); break;
      case 3: readStep(g); break;
      case 4: copyStep(g); break;
      case 5: allStep(g); break;
      case 6: lastStep(g); break;
    }
  }

  // ============================================================
  //  CINEMÁTICA FINAL (tu Ultimate contra Claude)
  // ============================================================
  // tiempos (fotogramas): rubí → grita → grito final → explota → onda que devuelve la Isla Celeste
  const CP = RUBY_PRE, KB = 46, CF = CP + KB, CK = { fire: CF, scream: CF + 64, big: CF + 236, boom: CF + 290, end: CF + 420 };   // KB: el estallido del rubí te lanza hacia atrás
  function startCine(g, a) {
    stopAttack(); J.haz = [];
    a.move = null; a.moveName = null; a.vx = a.vy = a.lvx = a.lvy = 0; a.setSt(a.grounded ? 'ground' : 'air'); a.rubyTxtT = 0;
    J.cine = { t: 0, a, flash: 0, eye: 'hurt', D: { t: 0, a, flash: 0, focusMain: { x: (a.x + J.bx) / 2, y: (a.y - 30 + J.by) / 2, z: 2 } } };
    J.camFocus = { x: (a.x + J.bx) / 2, y: a.y - a.S.hh - 6, z: 2.3 };
    Sfx.freeze(); g.shake = 4;
  }
  // el grito de Claude: sierras desafinadas que caen, con formantes y temblor (sintetizado)
  function scream(vol, dur) {
    if (Sfx.muted) return;
    const out = Sfx.output(); if (!out) return;
    const a = out.context, t = a.currentTime, g = a.createGain();
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.2 * vol, t + 0.05);
    g.gain.setValueAtTime(0.2 * vol, t + dur * 0.65); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    const f1 = a.createBiquadFilter(), f2 = a.createBiquadFilter();
    f1.type = 'bandpass'; f1.frequency.setValueAtTime(800, t); f1.frequency.linearRampToValueAtTime(1100, t + dur); f1.Q.value = 2.5;
    f2.type = 'bandpass'; f2.frequency.value = 2400; f2.Q.value = 4;
    const lfo = a.createOscillator(), lg = a.createGain(); lfo.frequency.value = 11 + vol * 4; lg.gain.value = 26 * vol; lfo.connect(lg); lfo.start(t); lfo.stop(t + dur + 0.05);
    for (const det of [-16, 0, 13]) {
      const o = a.createOscillator(); o.type = 'sawtooth';
      o.frequency.setValueAtTime(300 + vol * 60, t); o.frequency.exponentialRampToValueAtTime(220 + vol * 40, t + dur * 0.3); o.frequency.exponentialRampToValueAtTime(90, t + dur);
      o.detune.value = det; lg.connect(o.frequency); o.connect(f1); o.connect(f2); o.start(t); o.stop(t + dur + 0.05);
    }
    const sq = a.createOscillator(); sq.type = 'square'; sq.frequency.setValueAtTime(75, t); sq.frequency.exponentialRampToValueAtTime(40, t + dur);
    const sg = a.createGain(); sg.gain.value = 0.35; sq.connect(sg).connect(f1); sq.start(t); sq.stop(t + dur + 0.05);
    f1.connect(g); f2.connect(g); g.connect(out);
  }
  // la arena rota se va y vuelve la Isla Celeste (de verdad: la arena de siempre)
  function toIsland(g) {
    const prev = g.stage.main;
    g.stage = buildStage('cielo'); STAGE = g.stage; STAGE.tplats = [];
    g.zones = []; g.projectiles = []; J.haz = []; EventSys.clear(g); physOff(g);
    const M = STAGE.main;
    for (const f of players(g)) {
      const rel = clamp((f.x - prev.x1) / Math.max(1, prev.x2 - prev.x1), 0.15, 0.85);
      f.x = Math.round(M.x1 + rel * (M.x2 - M.x1)); f.y = M.y; f.vx = f.vy = f.lvx = f.lvy = 0;
      f.grounded = true; f.plat = M; f.dropT = 0; f.setSt('ground');
      f.scarf = null; if (f.updateScarf) f.updateScarf();             // la bufanda viaja con él (si no, se estira hasta donde estaba)
    }
  }
  function cineFrame(g) {
    const C = J.cine; C.t++; J.tt++;
    g.frame++; g.cloudX += 0.12;
    const a = C.a, D = C.D, t = C.t;
    a.animT++;
    // 0) tu corazón de rubí
    if (t <= CP) { D.t = t; g.stepUltPre(D); if (D.flash > 0) D.flash--; }
    // 0b) el estallido te lanza hacia atrás (sin salirte de la plataforma) y caes mirándolo
    if (t === CP) {
      const M = STAGE.main, lo = M.x1 + 18, hi = M.x2 - 18, far = 110;
      const opt = [clamp(a.x - far, lo, hi), clamp(a.x + far, lo, hi)];
      const tx = Math.abs(opt[0] - J.bx) >= Math.abs(opt[1] - J.bx) ? opt[0] : opt[1];
      C.kb = { x0: a.x, y0: a.y, tx, ty: M.y };
      a.vx = a.vy = 0; a.grounded = false; a.setSt('hitstun'); a.dir = Math.sign(J.bx - tx) || 1;
      Sfx.bigImpact(); Sfx.whoosh(); g.shake = Math.max(g.shake, 6);
      duoRadial(g, a.x, a.y - a.S.hh * 0.55, 26, [RUBY_COL.l, RUBY_COL.m, '#ffffff'], 3);
      J.camFocus = { x: (tx + J.bx) / 2, y: (M.y - 30 + J.by) / 2, z: clamp(330 / (Math.abs(J.bx - tx) + 90), 1.25, 1.9) };
    }
    if (C.kb && t > CP && t <= CF - 14) {
      const K = C.kb, k = clamp((t - CP) / (KB - 14), 0, 1), e = 1 - (1 - k) * (1 - k);
      a.x = lerp(K.x0, K.tx, e); a.y = lerp(K.y0, K.ty, k) - Math.sin(k * Math.PI) * 30;
      if (a.updateScarf) a.updateScarf();                               // (la bufanda va con él, no se estira)
      if (t % 3 === 0) g.fx.push({ kind: 'part', ptype: 'spark', x: a.x, y: a.y - 10, vx: 0, vy: -0.4, t: 0, life: 12, size: 2, col: RUBY_COL.l });
      if (k >= 1) { a.x = K.tx; a.y = K.ty; a.grounded = true; a.setSt('ground'); a.dir = Math.sign(J.bx - a.x) || 1; g.burst(a.x, a.y, 10, 'dust'); Sfx.land(); g.shake = Math.max(g.shake, 3); }
    }
    // 1) el rayo de rubí le da en el núcleo (ya a distancia)
    if (t > CF && t < CK.scream) {
      const k = (t - CF) / (CK.scream - CF);
      J.crack = Math.max(J.crack || 0, 0.92 + 0.08 * k);
      if (t === CF + 1) { Sfx.laser(); Sfx.rubyCb(); }
      if (t % 8 === 0) Sfx.heartbeat(0.8 + k);
      g.shake = Math.max(g.shake, 2);
      if (t % 2 === 0) g.fx.push({ kind: 'part', ptype: 'spark', x: J.bx + (Math.random() * 2 - 1) * 20, y: J.by + (Math.random() * 2 - 1) * 20, vx: (Math.random() * 2 - 1) * 2, vy: (Math.random() * 2 - 1) * 2, t: 0, life: 14, size: 2, col: Math.random() < 0.5 ? RUBY_COL.l : COL.white });
    }
    // 2) grita: tiembla, se raja más, la luz se le escapa
    if (t === CK.scream) { C.eye = 'scream'; C.rubyOff = true; say('¡No… no, no, NO!', 110); scream(0.8, 0.9); J.camFocus = { x: (a.x + J.bx) / 2, y: (a.y - 20 + J.by) / 2 + 6, z: clamp(380 / (Math.abs(J.bx - a.x) + 100), 1.6, 2.4) }; Sfx.crack(); }
    if (t === CK.scream + 70) { say('¡¿Cómo… es posible?!', 100); scream(1, 1.1); Sfx.crack(); }
    if (t === CK.scream + 135) { say('¡Yo construí esta torre!', 90); scream(1.2, 1); Sfx.crack(); }
    if (t >= CK.scream && t < CK.boom) {
      const k = Math.min(1, (t - CK.scream) / (CK.big - CK.scream));
      J.trem = Math.round(1 + k * 4); J.leak = Math.max(J.leak, k * 0.85); J.flick = k;
      if (t < CK.big) { C.z0 = C.z0 || J.camFocus.z; J.camFocus.z = C.z0 + k * 0.4; }
      g.shake = Math.max(g.shake, 1 + k * 4);
      if (t % Math.max(2, Math.round(9 - k * 7)) === 0) debris(J.bx, J.by, 1.5 + Math.random() * 2.5 * (0.5 + k), true);
      if (t % 12 === 0) { const M = STAGE.main; debris(M.x1 + Math.random() * (M.x2 - M.x1), M.y + 6, 0.6, false); }   // su arena también se rompe
      if (t % 46 === 0) J.glitch = 8;
      if (t % 10 === 0) Sfx.heartbeat(1 + k);
      if (t % 40 === 20) Sfx.crack();
    }
    // 3) el último grito, desgarrador: se vuelve blanco
    if (t === CK.big) { say('¡¡NOOOOOOOOOO!!', 70); scream(1.7, 1.5); Sfx.bigImpact(); J.camFocus = { x: 240, y: 135, z: 1 }; J.glitch = 20; J.leak = 1; }
    if (t > CK.big && t < CK.boom) { const k = (t - CK.big) / (CK.boom - CK.big); J.b.flash = Math.round(k * 5); J.trem = 5; g.shake = Math.max(g.shake, 5); if (t % 6 === 0) Sfx.hit(4); }
    // 4) ¡EXPLOTA! (se guarda la imagen de su arena rota para que la onda la barra)
    if (t === CK.boom) {
      C.flash = 22; J.dead = true; J.leak = 0; J.trem = 0; J.snapNow = true; C.wave = { r: 0 };
      Sfx.rubyShatter(); Sfx.boom(); Sfx.bigImpact(); g.shake = 22;
      duoRadial(g, J.bx, J.by, 48, [COL.hot, COL.m, COL.o, '#ffffff'], 4, 'spark', 50);
      duoRadial(g, J.bx, J.by, 20, ['#ffffff', COL.core], 1.6, 'star', 64);
      for (let i = 0; i < 46; i++) debris(J.bx, J.by, 2 + Math.random() * 5, true);
    }
    if (t === CK.boom + 1) toIsland(g);
    if (C.wave) { C.wave.r += 3 + C.wave.r * 0.024; if (t === CK.boom + 8) Sfx.whoosh(); }
    if (t === CK.boom + 24) C.music = true;                              // música de final heroico
    if (C.flash > 0) C.flash--;
    stepDebris();
    if (t >= CK.end) {
      J.cine = null;
      const b = J.b; b.out = true; b.st = 'dead'; b.x = b.y = -999; g.placing.push(b);
      a.setSt(a.grounded ? 'ground' : 'air'); a.hitlag = 0;
      J.outro = { t: 0 }; J.camFocus = { x: 240, y: 135, z: 1 };
    }
    g.stepCam(); g.stepFx();
    if (g.shake > 0) g.shake *= 0.85; if (g.shake < 0.3) g.shake = 0;
    J.pops = J.pops.filter(p => ++p.t < 50);
    if (J.line && ++J.line.t > J.line.dur) J.line = null;
  }
  function drawCineWorld(c, g) {
    const C = J.cine; if (!C) return;
    const a = C.a, t = C.t;
    if (t <= CP + 10) g.renderUltPre(c, C.D);
    if (t > CF && t < CK.boom) {                                         // rayo de rubí del pecho de tu luchador al núcleo
      const k = Math.min(1, (t - CF) / 12), x0 = a.x, y0 = a.y - a.S.hh * 0.55, w = 2 + Math.round(k * 6 + Math.sin(t * 0.6) * 1.5) + (t > CK.scream ? 2 : 0);
      const x1 = lerp(x0, J.bx, k), y1 = lerp(y0, J.by, k);
      pline(c, x0, y0, x1, y1, w + 4, RUBY_COL.d); pline(c, x0, y0, x1, y1, w + 2, RUBY_COL.m); pline(c, x0, y0, x1, y1, Math.max(2, w - 2), RUBY_COL.l); pline(c, x0, y0, x1, y1, 2, '#ffffff');
      glow(c, x1, y1, 14 + k * 8, RUBY_COL.glow, 0.35, 3);
      glow(c, x0, y0, 10, RUBY_COL.glow, 0.3, 3);
    }
    if (J.dead && t < CK.boom + 90) {                                    // el estallido: disco blanco y anillos que se abren
      const k = (t - CK.boom) / 90;
      glow(c, J.bx, J.by, 40 + k * 120, '#ffffff', 0.6 * (1 - k), 4);
      withAlpha(c, Math.max(0, 1 - k), () => { ring(c, J.bx, J.by, 10 + k * 180, COL.hot); ring(c, J.bx, J.by, 6 + k * 130, '#ffffff'); ring(c, J.bx, J.by, 4 + k * 90, COL.m); });
      for (let i = 0; i < 16; i++) {
        const an = i / 16 * Math.PI * 2 + k, r = 8 + k * 160;
        rect(c, Math.round(J.bx + Math.cos(an) * r) - 2, Math.round(J.by + Math.sin(an) * r) - 2, 4, 4, i % 2 ? COL.hot : COL.white, Math.max(0, 1 - k));
      }
    }
  }
  // la onda expansiva: la arena rota (deformada) se borra en un círculo que crece y deja ver la Isla Celeste
  function drawWave(c, C) {
    const r = Math.round(C.wave.r), { x: sx, y: sy } = J.snapAt;
    if (!J.snapTmp) J.snapTmp = mkCanvas(W, H);
    const q = J.snapTmp.getContext('2d'); q.clearRect(0, 0, W, H);
    const def = Math.min(8, 2 + r * 0.04);
    for (let y = 0; y < H; y += 4) { const off = Math.round(Math.sin(y * 0.09 + C.t * 0.35) * def); q.drawImage(J.snap, 0, y, W, 4, off, y, W, 4); }
    q.globalCompositeOperation = 'destination-out'; disc(q, sx, sy, r, '#000'); q.globalCompositeOperation = 'source-over';
    c.drawImage(J.snapTmp, 0, 0);
    // el frente de la onda: luz blanca con borde naranja y pedazos de la arena
    glow(c, sx, sy, r + 14, COL.hot, 0.18, 2);
    for (let d = 0; d < 8; d++) ring(c, sx, sy, r - d, d < 2 || d > 5 ? COL.hot : '#ffffff');
    for (let i = 0; i < 28; i++) {
      const an = i / 28 * Math.PI * 2 + hsh(i * 7) % 100 * 0.01, rr = r + 4 + hsh(i * 13 + (C.t >> 2)) % 10;
      const x = Math.round(sx + Math.cos(an) * rr), y = Math.round(sy + Math.sin(an) * rr), s = 3 + hsh(i * 5) % 4;
      rect(c, x - 1, y - 1, s + 2, s + 2, OUTLINE); rect(c, x, y, s, s, i % 3 ? ST.s1 : COL.hot);
    }
  }

  // ---------- después: paz, zoom lento hacia ti mientras caminas al centro ----------
  function outroStep(g) {
    const O = J.outro, p = J.p, M = STAGE.main; O.t++;
    p.invuln = Math.max(p.invuln, 2);
    if (O.t > 50) { const k = Math.min(1, (O.t - 50) / 260), e = k * k * (3 - 2 * k); J.camFocus = { x: lerp(240, p.x, e), y: lerp(135, p.y - 30, e), z: 1 + 0.75 * e }; }
    const cx = (M.x1 + M.x2) / 2;
    if (O.t > 300 && Math.abs(p.x - cx) < 6 && p.grounded && !O.done) { O.done = true; g.beginEnd('jefe'); }
  }
  function outroInput() {
    const O = J.outro, p = J.p, M = STAGE.main, m = blankInput();
    if (O.done) return m;
    const dx = (M.x1 + M.x2) / 2 - p.x;
    if (O.t > 70 && Math.abs(dx) >= 4) m.mx = Math.sign(dx) * 0.5;
    return m;
  }

  // ---------- el festejo: fuegos artificiales y confeti ----------
  const FW_EVERY = 20, FW_COLS = [['#ff5a7a', '#ffd0dc'], ['#ffd34a', '#fff6c8'], ['#43c6f0', '#d0f4ff'], ['#5ee08a', '#d8ffe4'], ['#c48cff', '#f0e0ff'], ['#ff9a3a', '#ffe0c0']];
  function fireworks(c, T0, cx) {
    const n0 = Math.floor(T0 / FW_EVERY);
    for (let n = n0 - 5; n <= n0; n++) {
      if (n < 1) continue;
      const h = hsh(n * 7919 + 13), age = T0 - n * FW_EVERY, x = cx - 150 + h % 300, by = 62 + (h >>> 9) % 62, col = FW_COLS[(h >>> 4) % FW_COLS.length];
      const RISE = 26;
      if (age < RISE) {
        const k = age / RISE, ry = Math.round(250 - (250 - by) * (1 - (1 - k) * (1 - k))), rx = x + Math.round(Math.sin(k * 3 + n) * 2);
        for (let i = 1; i < 6; i++) rect(c, rx, ry + i * 3, 2, 2, i < 3 ? '#ffc23a' : '#7a3c10', 1 - i / 6);
        rect(c, rx - 1, ry - 1, 4, 4, OUTLINE); rect(c, rx, ry, 2, 2, '#ffffff');
        continue;
      }
      const tt = age - RISE; if (tt > 80) continue;
      if (tt < 10) glow(c, x, by, 26 + tt * 3, col[0], 0.6 * (1 - tt / 10), 3);
      const N = 28 + h % 10, sp = 1.8 + ((h >>> 6) % 5) * 0.16, al = clamp(1.25 - tt / 80, 0, 1), col2 = FW_COLS[((h >>> 4) + 2) % FW_COLS.length];
      for (let i = 0; i < N; i++) {
        const ang = i / N * Math.PI * 2 + (h % 100) * 0.01, d = sp * (tt - tt * tt / 170) * (i % 2 ? 0.55 : 1), inner = i % 2 === 1;
        const px0 = Math.round(x + Math.cos(ang) * d * 1.15), py0 = Math.round(by + Math.sin(ang) * d + tt * tt * 0.006);
        if (((tt >> 2) + i) % 5 === 0 && tt > 44) continue;
        const cc = inner ? col2 : col;
        if (tt < 36) rect(c, Math.round(x + Math.cos(ang) * d * 0.85 * 1.15), Math.round(by + Math.sin(ang) * d * 0.85), 2, 2, cc[0], al * 0.5);
        rect(c, px0 - 1, py0 - 1, 3, 3, tt < 16 ? cc[1] : cc[0], al);
      }
    }
  }
  const CONF = ['#ff5a7a', '#ffd34a', '#43c6f0', '#5ee08a', '#c48cff', '#ffffff', '#ff9a3a'];
  function stepConfetti() {
    if (J.conf.length < 140) for (let i = 0; i < 3; i++) J.conf.push({ x: Math.random() * W, y: -6 - Math.random() * 20, vy: 0.7 + Math.random() * 0.9, ph: Math.random() * 6, col: pick(CONF), w: Math.random() < 0.5 ? 2 : 3 });
    J.conf = J.conf.filter(q => { q.y += q.vy; q.ph += 0.12; q.x += Math.sin(q.ph) * 0.6; return q.y < H + 6; });
  }
  function drawConfetti(c) { for (const q of J.conf) { const flip = Math.sin(q.ph * 1.7) > 0; rect(c, Math.round(q.x), Math.round(q.y), flip ? q.w : 2, flip ? 2 : q.w + 1, q.col); } }

  // ============================================================
  //  DIBUJO EN PANTALLA (barra de vida, frases, avisos, final)
  // ============================================================
  const BAR = { x: 110, y: 15, w: 260, h: 8 };
  function drawScreen(c, g) {
    // glitch: la imagen se "rompe" en franjas
    if (J.glitch > 0) {
      const n = 4 + (J.glitch >> 2);
      for (let i = 0; i < n; i++) {
        const y = hsh(J.tt * 13 + i * 7) % H, h = 2 + hsh(J.tt * 7 + i) % 10, dx = (hsh(J.tt * 3 + i * 11) % 24) - 12;
        c.drawImage(c.canvas, 0, y, W, h, dx, y, W, h);
        if (i % 3 === 0) rect(c, 0, y, W, 1, i % 2 ? '#ff8a4a' : '#7ae8ff', 0.5);
      }
    }
    if (J.snapNow) {                                                     // foto de la arena rota, justo al explotar
      if (!J.snap) J.snap = mkCanvas(W, H);
      const q = J.snap.getContext('2d'); q.clearRect(0, 0, W, H); q.drawImage(c.canvas, 0, 0, W, H, 0, 0, W, H);
      J.snapAt = g.toScreen(J.bx, J.by); J.snapNow = false;
    }
    if (J.cine && J.cine.wave && J.snap && J.cine.wave.r < 720) drawWave(c, J.cine);
    if (J.cine || (J.outro && J.outro.t < 30)) {
      const C = J.cine || { t: 99, flash: 0, D: { flash: 0 } }, k = J.cine ? Math.min(1, C.t / 10) : 1 - J.outro.t / 30, h = Math.round(24 * k);
      rect(c, 0, 0, W, h, '#05030c'); rect(c, 0, H - h, W, h, '#05030c');
      if (C.flash > 0) rect(c, 0, 0, W, H, '#ffffff', Math.min(0.9, C.flash / 10));
      if (C.D.flash > 0) rect(c, 0, 0, W, H, '#ffffff', Math.min(0.85, C.D.flash / 9));
      drawLine(c);
      return;
    }
    if (J.result === 'win') { drawConfetti(c); drawEndPanel(c, g); return; }
    if (J.outro || g.duo || g.cam.z > 1.02) return;
    // barra de vida
    if (!J.result || J.result === 'lose') {
      const B = BAR, tot = 6 * HP_SEG, cur = hpTotal(), fw = Math.round(B.w * cur / tot), tw = Math.round(B.w * J.hpShow / tot);
      rect(c, B.x - 4, B.y - 13, B.w + 8, B.h + 17, '#0c0a1a', 0.75);
      rect(c, B.x - 2, B.y - 2, B.w + 4, B.h + 4, OUTLINE);
      rect(c, B.x, B.y, B.w, B.h, '#2a1018');
      rect(c, B.x, B.y, tw, B.h, '#fff1cf', 0.8);                           // lo que acabas de quitar (se va vaciando)
      rect(c, B.x, B.y, fw, B.h, COL.o); rect(c, B.x, B.y, fw, 2, COL.hot); rect(c, B.x, B.y + B.h - 2, fw, 2, COL.d);
      if (J.hitT > 0) rect(c, B.x, B.y, fw, B.h, '#ffffff', 0.35);
      for (let i = 1; i < 6; i++) rect(c, B.x + Math.round(B.w * i / 6) - 1, B.y - 1, 2, B.h + 2, OUTLINE);
      if (J.b.invuln > 0 && !J.result) for (let x = B.x; x < B.x + fw; x += 6) rect(c, x + ((J.tt >> 1) % 6), B.y + 3, 2, 2, '#ffffff', 0.5);   // escudo: la barra brilla
      // núcleo en miniatura a la izquierda de la barra
      glow(c, B.x - 14, B.y + 3, 8, COL.glow, 0.4, 3);
      disc(c, B.x - 14, B.y + 3, 6, OUTLINE); disc(c, B.x - 14, B.y + 3, 5, COL.o); disc(c, B.x - 15, B.y + 2, 3, COL.hot);
      // chips de inmunidad (fase 3)
      const st = status();
      if (st) {                                                            // franja de estado: inmunidades o física activa
        const w = st.txt.length * 8 + 26, x = Math.round((W - w) / 2), y = BAR.y + BAR.h + 6;
        rect(c, x - 1, y - 1, w + 2, 12, OUTLINE); rect(c, x, y, w, 10, '#1a0c16', 0.92); rect(c, x, y, w, 1, st.col);
        rect(c, x + 4, y + 2, 6, 6, st.col); rect(c, x + 6, y + 4, 2, 2, '#1a0c16');
      }
    }
    // banda del aviso (fases y física)
    const Bn = J.banner;
    if (Bn) {
      const k = Math.min(1, Bn.t / 10, (Bn.dur - Bn.t) / 10), h = Math.round(46 * k), y = 64;
      rect(c, 0, y, W, h, '#0c0a24', 0.65);
      for (let x = -20; x < W + 20; x += 16) { const o = (Bn.t * 2) % 16; rect(c, x + o, y, 8, 2, Bn.col, 0.9 * k); rect(c, x - o, y + h - 2, 8, 2, Bn.col, 0.9 * k); }
    }
    drawLine(c);
    drawEndPanel(c, g);
  }
  const WIN_PANEL = 400;                                                   // (el GANASTE sale después del festejo)
  function drawEndPanel(c, g) {
    const T0 = J.result === 'win' ? WIN_PANEL : 70;
    if (J.result && g.endSeq && g.endSeq.t > T0) {
      const win = J.result === 'win', k = Math.min(1, (g.endSeq.t - T0) / 20), w = 300, h = win ? 110 : 96, x = (W - w) / 2, y = (win ? 62 : 70) + (1 - k) * 20;
      withAlpha(c, k, () => {
        rect(c, x - 2, y - 2, w + 4, h + 4, OUTLINE); rect(c, x, y, w, h, '#120a1c', 0.92);
        rect(c, x, y, w, 2, win ? COL.hot : '#ff6a6a'); rect(c, x, y + h - 2, w, 2, win ? COL.hot : '#ff6a6a');
        if (win) for (let i = 0; i < 2; i++) { const sx = i ? x + w - 22 : x + 10; rect(c, sx, y + 12, 12, 12, OUTLINE); rect(c, sx + 2, y + 14, 8, 8, RUBY_COL.m); rect(c, sx + 2, y + 14, 4, 4, RUBY_COL.l); }
      });
    }
  }
  function status() {
    if (J.immune.length) return { txt: 'INMUNE: ' + J.immune.map(k => GNAME[k]).join(' · '), col: '#bfe8ff' };
    if (J.phys && J.phys.on) return { txt: PHYS[J.phys.kind].name, col: COL.hot, blink: true };
    return null;
  }
  // el cuadro de las frases: abajo a la derecha (arriba están la barra y Claude)
  function lineBox() { const L = J.line, w = L.txt.length * 8 + 22; return J.cine ? { x: Math.round((W - w) / 2), y: H - 22, w } : { x: Math.min(W - 6 - w, Math.max(122, Math.round((W - w) / 2 + 40))), y: H - 24, w }; }
  function drawLine(c) {
    const L = J.line; if (!L) return;
    const n = Math.min(L.txt.length, Math.floor(L.t / 1.6)), { x, y, w } = lineBox();
    const k = Math.min(1, L.t / 6, (L.dur - L.t) / 10);
    withAlpha(c, k, () => {
      rect(c, x - 2, y - 2, w + 4, 18, OUTLINE); rect(c, x, y, w, 14, '#1a0c16', 0.92);
      rect(c, x, y, w, 1, COL.hot); rect(c, x, y + 13, w, 1, COL.d);
      rect(c, x + 4, y + 5, 4, 4, COL.o); rect(c, x + 4, y + 5, 2, 2, COL.core);       // "chispa" de Claude
      if (n < L.txt.length && (L.t >> 2) % 2) rect(c, x + 14 + n * 8, y + 4, 6, 6, COL.hot, 0.7);
    });
  }
  function text(t, g) {
    if (J.cine) {
      const C = J.cine;
      if (C.t > 10 && C.t < CK.scream) { const kk = C.t - 10, pop = kk < 6 ? 1 + (6 - kk) * 0.15 : 1; t.text('¡ULTIMATE RUBY!', W / 2, Math.round(4 + Math.min(1, kk / 6) * 6), Math.round(24 * pop), (C.t >> 2) % 2 ? RUBY_COL.l : '#ffffff', 'center'); }
      if (C.t >= CK.big && C.t < CK.boom) { const j = 2 + ((C.t - CK.big) >> 3); t.text('¡¡NOOOOOOOO!!', W / 2 + (hsh(C.t * 3) % (j * 2 + 1)) - j, 34 + (hsh(C.t * 7) % (j * 2 + 1)) - j, 24, (C.t >> 1) % 2 ? '#ffffff' : COL.hot, 'center'); }
      lineText(t);
      return;
    }
    if (J.result === 'win') { endText(t, g); return; }
    if (J.outro || g.duo || g.cam.z > 1.02) return;
    if (!J.result || J.result === 'lose') {
      t.text('CLAUDE', BAR.x, BAR.y - 11, 8, COL.hot);
      t.text(J.close ? (J.phase === 6 ? '¡GOLPE DE GRACIA!' : '¡PARA EL RAYO!') : `FASE ${J.phase} · ${PH_NAMES[J.phase]}`, BAR.x + BAR.w, BAR.y - 11, 8, J.close && (J.tt >> 3) % 2 ? '#ffffff' : '#ffe3c0', 'right');
      const st = status();
      if (st) { const w = st.txt.length * 8 + 26, x = Math.round((W - w) / 2); t.text(st.txt, x + 16, BAR.y + BAR.h + 7, 8, st.blink && (J.tt >> 4) % 2 ? '#ffffff' : st.col); }
    }
    const Bn = J.banner;
    if (Bn && Bn.t > 4) { const pop = Bn.t < 12 ? 1 + (12 - Bn.t) * 0.08 : 1; t.text(Bn.txt, W / 2, 68, 24, (Bn.t >> 3) % 2 ? Bn.col : '#ffffff', 'center'); if (Bn.sub) t.text(Bn.sub, W / 2, 96, 8, '#ffe3c0', 'center'); }
    lineText(t);
    for (const p of J.pops) { const s = g.toScreen(p.x, p.y - p.t * 0.5); t.text(p.txt, clamp(s.x, 40, W - 40), s.y, p.t < 6 ? 16 : 8, (p.t >> 2) % 2 ? p.col : '#ffffff', 'center'); }
    if (J.final && J.final.st === 'wait' && !J.result && (J.tt >> 4) % 2) t.text('¡ATAQUE + ESPECIAL!', W / 2, 112, 16, RUBY_COL.l, 'center');
    if (g.phase === 'play' || g.phase === 'end') { const s = Math.floor(J.playF / 60); t.text(Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'), 6, 5, 8, '#ffe3c0'); }
    endText(t, g);
  }
  function endText(t, g) {
    const win = J.result === 'win', T0 = win ? WIN_PANEL : 70;
    if (J.result && g.endSeq && g.endSeq.t > T0 + 10) {
      const s = Math.floor(J.playF / 60), tm = `TIEMPO ${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}   ·   Caídas ${J.p.falls}`;
      if (win) {
        const y = 66, kk = g.endSeq.t - T0 - 10, pop = kk < 8 ? 1 + (8 - kk) * 0.12 : 1;
        t.text('¡GANASTE!', W / 2, y + 4, Math.round(24 * pop), (J.tt >> 3) % 2 ? COL.hot : '#ffffff', 'center');
        t.text('CLAUDE DERROTADO', W / 2, y + 34, 8, RUBY_COL.l, 'center');
        t.text(`${J.name} conquistó la torre`, W / 2, y + 48, 8, '#ffffff', 'center');
        t.text(tm, W / 2, y + 64, 8, '#ffe3c0', 'center');
        if (g.endSeq.t > T0 + 60 && (J.tt >> 4) % 2) t.text(opts.onEnd ? 'ATAQUE: continuar' : 'ATAQUE: pelear otra vez', W / 2, y + 86, 8, COL.hot, 'center');
      } else {
        const y = 74;
        t.text('DERROTA', W / 2, y + 6, 16, '#ff8a8a', 'center');
        t.text(`Llegaste a la fase ${J.phase} de 6`, W / 2, y + 30, 8, '#ffffff', 'center');
        t.text(tm, W / 2, y + 46, 8, '#ffe3c0', 'center');
        if (g.endSeq.t > 130 && (J.tt >> 4) % 2) t.text(opts.onEnd ? 'ATAQUE: continuar' : 'ATAQUE: pelear otra vez', W / 2, y + 70, 8, COL.hot, 'center');
      }
    }
  }
  function lineText(t) {
    const L = J.line; if (!L) return;
    const n = Math.min(L.txt.length, Math.floor(L.t / 1.6)), { x, y } = lineBox();
    if (L.t < 6 || L.t > L.dur - 4) return;
    t.text(L.txt.slice(0, n), x + 12, y + 3, 8, '#fff1cf');
  }

  function drawWorldBack(c, g) {
    if (J.result === 'win' && g.endSeq) fireworks(c, g.endSeq.t, J.p.x);
    drawBoss(c, g);
  }
  function drawWorldFront(c, g) {
    for (const h of J.haz) HAZ[h.kind].draw(c, g, h);
    // copias: velo de interferencia naranja
    for (const f of J.clones) if (f.alive() && f.st !== 'portal' && f.st !== 'gone') {
      const hb = f.hurtbox();
      for (let y = hb.y; y < hb.y + hb.h; y += 3) if (((y + J.tt) >> 1) % 3 === 0) rect(c, hb.x - 2, y, hb.w + 4, 1, COL.hot, 0.35);
    }
    // regalo del rubí
    if (J.final && J.final.gift) {
      const G = J.final.gift;
      glow(c, G.x, G.y, 12, RUBY_COL.glow, 0.4, 3);
      for (let r = 0; r < 6; r++) for (let k = 0; k < 7; k++) { const ch = RUBY[r][k]; if (ch !== '.') rect(c, Math.round(G.x) - 7 + k * 2, Math.round(G.y) - 6 + r * 2, 2, 2, ch === '1' ? RUBY_COL.l : ch === '2' ? RUBY_COL.m : RUBY_COL.d); }
    }
    drawBeam(c, g);
    drawDebris(c);
    drawCineWorld(c, g);
  }
  // el rayo de la última fase
  function drawBeam(c, g) {
    const B = J.close && J.close.beam; if (!B || B.y1 == null) return;
    const y1 = Math.round(B.y1), y2 = Math.round(B.y2), h = y2 - y1, T = J.tt;
    const body = (xa, xb, cols, a = 1) => {
      const l = Math.round(Math.min(xa, xb)), r = Math.round(Math.max(xa, xb)); if (r <= l) return;
      withAlpha(c, a, () => {
        rect(c, l, y1 - 6, r - l, h + 12, cols[0], 0.25);
        for (let x = l; x < r; x += 4) {                                    // bordes que ondulan
          const wob = Math.round(Math.sin(T * 0.5 + x * 0.2) * 2);
          rect(c, x, y1 + wob, 4, h - wob * 2, cols[1]);
          rect(c, x, y1 + 8 + wob, 4, h - 16 - wob * 2, cols[2]);
          rect(c, x, y1 + 20, 4, h - 40, cols[3]);
        }
      });
    };
    const ORANGE = [COL.glow, COL.o, COL.hot, COL.white], RUBYC = [RUBY_COL.glow, RUBY_COL.m, RUBY_COL.l, '#ffffff'];
    if (B.st === 'charge') {
      const k = Math.min(1, B.t / B.len), dir = -B.side;
      if ((T >> 1) % 2 || k > 0.7) for (let x = J.bx; dir > 0 ? x < W : x > 0; x += dir * 10) { rect(c, Math.round(x), y1, 5, 2, COL.hot, 0.3 + 0.5 * k); rect(c, Math.round(x), y2 - 2, 5, 2, COL.hot, 0.3 + 0.5 * k); }
      glow(c, J.bx, J.by, 10 + k * 26, COL.hot, 0.25 + 0.3 * k, 3);
    } else if (B.st === 'fire') {
      body(J.bx, B.front, ORANGE);
      glow(c, B.front, (y1 + y2) / 2, 30, COL.hot, 0.4, 3);
      disc(c, B.front, (y1 + y2) / 2, 12 + ((T >> 1) % 3), COL.white);
    } else if (B.st === 'back') {
      body(J.bx, B.back, ORANGE);
      body(B.back, B.front, RUBYC);                                              // tu parada: la luz vuelve, roja de rubí
      glow(c, B.back, (y1 + y2) / 2, 34, RUBY_COL.glow, 0.5, 3);
      disc(c, B.back, (y1 + y2) / 2, 14, '#ffffff');
    } else if (B.st === 'after' && B.t < 20) {
      body(0, W, ORANGE, (20 - B.t) / 40);
    }
  }

  // ============================================================
  //  BUCLE: antes y después de cada paso del juego
  // ============================================================
  function mergedInput(inputs) {
    const m = blankInput();
    for (const dev in inputs) {
      if (!(dev === 'kb1' || dev === 'kb2' || dev.startsWith('gp'))) continue;
      const I = inputs[dev]; if (!I) continue;
      for (const k of ['jump', 'atk', 'spc', 'shd', 'grab', 'str', 'start', 'tnt']) m[k] = m[k] || !!I[k];
      for (const k of ['mx', 'my', 'cx', 'cy']) if (Math.abs(I[k] || 0) > Math.abs(m[k])) m[k] = I[k];
    }
    return m;
  }
  function pre(g, inputs) {
    const m = mergedInput(inputs);
    if (J.invert) m.mx = -m.mx;
    inputs = Object.assign({}, inputs); inputs[J.p.device] = J.outro ? outroInput() : m;
    if (!g.ev) g.evNext = 99999;                                        // los eventos solo los trae Claude
    if (g.stage.id === 'claude') iceStep();
    if (J.cine) { cineFrame(g); return null; }
    if (J.slowmo && g.phase === 'play' && !g.duo && (J.slowTick = !J.slowTick)) { g.frame++; g.stepFx(); return null; }
    return inputs;
  }
  function post(g) {
    if (!(J.ticked || g.phase === 'end' || J.outro)) return;
    J.ticked = false;
    brain(g);
  }
  function brain(g) {
    J.t++; J.tt++;
    const p = J.p, b = J.b;
    if (g.phase === 'play' && !J.outro) J.playF++;
    if (J.line && ++J.line.t > J.line.dur) J.line = null;
    if (J.line && J.line.t % 5 === 0 && J.line.t / 1.6 < J.line.txt.length) Sfx.tick();
    if (J.banner && ++J.banner.t > J.banner.dur) J.banner = null;
    if (J.glitch > 0) J.glitch--;
    if (J.hitT > 0) J.hitT--;
    if (J.eyeT > 0) J.eyeT--;
    const tot = hpTotal(); if (J.hpShow > tot) J.hpShow = Math.max(tot, J.hpShow - Math.max(0.4, (J.hpShow - tot) * 0.05)); else J.hpShow = tot;
    J.pops = J.pops.filter(q => ++q.t < 50);
    if (opts.god && p.stocks < 3 && !p.out) p.stocks = 3;
    // reacciones: burlas y caídas
    if (p.st === 'burla' && J.prevSt !== 'burla' && !J.result) {
      say(pick(['¿Una burla? Anotado.', 'Qué valiente.', 'Yo también sé burlarme.', 'Ajá. Sigue así.']), 130);
      J.eyeSet = 'angry'; J.eyeT = 70; J.counter = 34;
    }
    J.prevSt = p.st;
    if (p.falls > J.falls) { J.falls = p.falls; if (!J.result && !J.line) say(pick(['Cuidado con el borde.', 'Uno menos.', 'Vuelve. Aún no termino.']), 110); }
    if (J.counter > 0 && --J.counter === 0 && p.alive() && g.phase === 'play' && !J.trans && !J.final) {
      const h = J.hands[nearHand(p.x)], a = Math.atan2(p.y - 14 - h.y, p.x - h.x);
      addHaz({ kind: 'shot', x: h.x, y: h.y, vx: Math.cos(a) * 6, vy: Math.sin(a) * 6 }); Sfx.laser();
    }
    // golpes contra el escudo: que se note
    if (b.invuln > 0 && !J.trans && g.phase === 'play' && !J.result) for (const f of players(g)) for (const hb of f.activeHits()) {
      if (hb.h0.grab || f.hitSet.has('jefe') || !boxHit(hb, b.hurtbox())) continue;
      f.hitSet.add('jefe'); f.hitlag = Math.max(f.hitlag, 4); g.spark(hb.x + hb.w / 2, hb.y + hb.h / 2, 8, '#bfe8ff'); Sfx.shield();
    }
    if (g.phase === 'count') {
      if (g.phaseT === 2) say(`Hola, {n}. Llegaste a la cima.`, 170);
      J.tx = 240; J.ty = 70; J.mk = 0.03; moveBoss(); stepHands(); return;
    }
    stepDebris();
    if (g.phase === 'end') { endStep(g); if (!J.dead) { moveBoss(); stepHands(); } stepHaz(g); return; }
    if (J.outro) { outroStep(g); return; }
    if (J.pendingIntro && g.phaseT > 45) { J.pendingIntro = false; banner('FASE ' + J.phase, PH_NAMES[J.phase], COL.hot, 100); say(PHASE_LINES[J.phase], 190); }
    if (J.trans) transStep(g);
    else if (J.close) closeStep(g);
    else { if (!J.final) hover(g); phaseStep(g); }
    attackStep(g);
    windStep(g);
    stepHaz(g);
    moveBoss(); stepHands();
  }
  function endStep(g) {
    const E = g.endSeq; if (!E) return;
    if (J.result === 'lose') { J.tx = 240; J.ty = 80; J.mk = 0.04; }
    if (J.result === 'win') {                                             // festejo: vítores, fuegos, confeti, y luego GANASTE
      stepConfetti();
      if (E.t === 1 || E.t % 200 === 0) Sfx.crowd();
      if (E.t > 26 && (E.t - 26) % (FW_EVERY * 2) === 0) Sfx.thunderFar();
      if (E.t === 250) J.camFocus = { x: 240, y: 128, z: 1.15 };
      if (E.t < WIN_PANEL + 60) return;
    }
    if (E.t > 130) for (const dev of Input.devices()) if (Input.pressed(dev, 'atk') || Input.pressed(dev, 'jump')) {
      if (opts.onEnd) { const f = opts.onEnd; opts.onEnd = null; f(J.result, { secs: J.playF / 60, falls: J.p.falls, stocks: J.p.stocks }); }   // LA TORRE: vuelve a la torre
      else start(opts);
      return;
    }
  }

  // ============================================================
  //  ENVOLTURAS DEL MOTOR (solo actúan en la pelea del jefe)
  // ============================================================
  const mine = g => J && J.g === g;
  function install() {
    if (installed) return; installed = true;
    const applyHit0 = Game.prototype.applyHit;
    Game.prototype.applyHit = function (a, d, h, dirSign, mult, hx, hy) {
      if (mine(this) && d === J.b) {
        const key = J.inProj ? 'proj' : a.move && a.move.item ? 'item' : GROUP[a.moveName] || null;
        if (J.final) {                                                   // al final solo vale el Ultimate
          this.spark(hx, hy, 5, '#ffe3c0'); a.hitlag = 3; a.landedHit = true; return;
        }
        if (key && J.immune.includes(key)) {                             // ¡te leyó!
          this.spark(hx, hy, 10, '#bfe8ff'); Sfx.shield(); a.hitlag = 6; a.landedHit = true; a.landedAt = a.t;
          pop('¡PREDECIBLE!', J.bx, J.by - 56, '#bfe8ff');
          if (++J.predN % 3 === 0) J.counter = 20;
          return;
        }
        if (a.team === 0 && key) J.hitUses[key] = (J.hitUses[key] || 0) + 1;
      }
      return applyHit0.call(this, a, d, h, dirSign, mult, hx, hy);
    };
    const stepProj0 = Game.prototype.stepProjectiles;
    Game.prototype.stepProjectiles = function () { if (mine(this)) J.inProj = true; try { return stepProj0.call(this); } finally { if (J) J.inProj = false; } };
    const startUlt0 = Game.prototype.startUlt;
    Game.prototype.startUlt = function (a, v) {
      if (mine(this) && v === J.b) {
        if (J.final && J.final.st === 'wait') return startCine(this, a);
        if (vulnerable(this) && !J.final) {                           // antes del final: un golpazo de vida
          this.shake = 12; this.slow = Math.max(this.slow, 30); J.b.flash = 8; Sfx.rubyShatter(); Sfx.bigImpact();
          duoRadial(this, J.bx, J.by, 30, [RUBY_COL.l, RUBY_COL.m, '#ffffff'], 3);
          say(pick(['¡Eso sí dolió!', '¿Un Ultimate? Bien guardado.']), 140);
          takeDmg(this, 45);
        }
        return;
      }
      return startUlt0.call(this, a, v);
    };
    const startMove0 = Fighter.prototype.startMove;
    Fighter.prototype.startMove = function (name, g, mv) {
      if (J && this === J.p && g === J.g) { const k = GROUP[name]; if (k) J.uses[k] = (J.uses[k] || 0) + 1; }
      return startMove0.call(this, name, g, mv);
    };
    const ai0 = aiInput;
    aiInput = function (f, g) { const I = ai0(f, g); return mine(g) && f._mirror ? mirrorPost(f, g, I) : I; };
    const tag0 = drawTag, off0 = drawOffscreen;
    drawTag = function (c, f, label) { if (J && f === J.b) return; return tag0(c, f, label); };
    drawOffscreen = function (c, f, label) { if (J && f === J.b) return; return off0(c, f, label); };
    const back0 = EventSys.drawBack, front0 = EventSys.drawFront, scr0 = EventSys.drawScreen;
    EventSys.drawBack = function (c, g) { back0.call(this, c, g); if (mine(g)) drawWorldBack(c, g); };
    EventSys.drawFront = function (c, g) { front0.call(this, c, g); if (mine(g)) drawWorldFront(c, g); };
    EventSys.drawScreen = function (c, g) { scr0.call(this, c, g); if (mine(g)) drawScreen(c, g); };
    const want0 = Music.want;
    Music.want = function (id, duck) { if (J && game === J.g && J.g.stage && id === J.g.stage.id) id = song(); return want0.call(this, id, duck); };
    addSongs();
  }
  function song() {
    if (J.result === 'win') return 'claudeVictoria';
    if (J.result === 'lose') return 'claude3';
    if (J.outro) return 'claudeCalma';
    if (J.cine) return J.cine.music ? 'claudeCalma' : null;
    return 'claude' + J.phase;
  }

  // ---------- música propia (una por fase) ----------
  function addSongs() {
    const NOTE = { C: 0, 'C#': 1, Db: 1, D: 2, 'D#': 3, Eb: 3, E: 4, F: 5, 'F#': 6, Gb: 6, G: 7, 'G#': 8, Ab: 8, A: 9, 'A#': 10, Bb: 10, B: 11 };
    const midi = s => { const m = /^([A-G][#b]?)(\d)$/.exec(s); return NOTE[m[1]] + (+m[2] + 1) * 12; };
    const lead = str => str ? str.split('|').map(b => { const ev = []; let t = 0; for (const tok of b.trim().split(/\s+/)) { const [n, l] = tok.split(':'); if (n !== 'r') ev.push([t, midi(n), +l]); t += +l; } if (t !== 16) console.warn('Jefe: compás de', t, b); return ev; }) : null;
    const chord = s => { const m = /^([A-G][#b]?\d)(m?)$/.exec(s); return { root: midi(m[1]), minor: !!m[2] }; };
    const S = {
      // 1 EL ARQUITECTO: mi menor, arpegios de construcción
      claude1: { bpm: 128, lead: 'square', loop: 1, order: ['I', 'A', 'A', 'B', 'B'], parts: {
        I: { chords: ['E2m', 'C2', 'A1m', 'B1'], drums: 'intro', bass: 'eighth', arp: 'square', pad: true },
        A: { chords: ['E2m', 'C2', 'A1m', 'B1'], drums: 'drive', bass: 'eighth', gtr: 'chug', arp: 'square', crash: true,
             lead: 'E5:2 G5:2 B5:4 A5:2 G5:2 F#5:4 | E5:2 G5:2 C6:4 B5:2 A5:2 G5:4 | A5:2 C6:2 E6:4 D6:2 C6:2 B5:4 | B5:4 D#6:4 F#6:4 D#6:4' },
        B: { chords: ['C2', 'D2', 'B1m', 'E2m'], drums: 'rock', bass: 'eighth', gtr: 'power', crash: true, fill: true,
             lead: 'G5:4 E5:2 G5:2 C6:4 B5:4 | A5:4 F#5:2 A5:2 D6:4 C6:4 | B5:4 F#5:2 B5:2 D6:4 F#6:4 | E6:12 r:4' } } },
      // 2 LAS REGLAS: fa# menor, rock que empuja
      claude2: { bpm: 140, lead: 'glead', loop: 0, order: ['A', 'A', 'B', 'B'], parts: {
        A: { chords: ['F#2m', 'D2', 'E2', 'C#2'], drums: 'rock', bass: 'eighth', gtr: 'power', arp: 'square', crash: true,
             lead: 'F#5:2 A5:2 C#6:2 A5:2 F#5:2 A5:2 C#6:4 | D6:2 C#6:2 A5:2 F#5:2 D5:4 F#5:4 | E5:2 G#5:2 B5:2 E6:2 D6:2 C#6:2 B5:4 | C#6:4 F5:4 G#5:4 C#6:4' },
        B: { chords: ['D2', 'E2', 'F#2m', 'F#2m'], drums: 'drive', bass: 'gallop', gtr: 'gallop', crash: true, fill: true,
             lead: 'A5:4 F#5:2 A5:2 B5:4 C#6:4 | B5:4 G#5:2 B5:2 C#6:4 E6:4 | F#6:6 E6:2 C#6:4 A5:4 | F#5:12 r:4' } } },
      // 3 TE LEO: re menor, tensa y con aire
      claude3: { bpm: 104, lead: 'bell', loop: 0, order: ['A', 'A', 'B', 'A'], parts: {
        A: { chords: ['D2m', 'Bb1', 'G1m', 'A1'], drums: 'half', bass: 'long', gtr: 'swell', pad: true, arp: 'bell',
             lead: 'D5:4 F5:4 A5:6 G5:2 | F5:4 D5:4 Bb4:8 | G4:4 Bb4:4 D5:4 G5:4 | E5:8 C#5:8' },
        B: { chords: ['Bb1', 'C2', 'A1', 'D2m'], drums: 'soft', bass: 'root', gtr: 'hits', pad: true, crash: true,
             lead: 'F5:6 E5:2 D5:4 Bb4:4 | C5:6 D5:2 E5:8 | C#5:4 E5:4 A5:4 G5:4 | F5:4 E5:4 D5:8' } } },
      // 4 COPIAS: si menor, galope metálico
      claude4: { bpm: 152, lead: 'glead', loop: 0, order: ['A', 'A', 'B', 'B'], parts: {
        A: { chords: ['B1m', 'G1', 'D2', 'A1'], drums: 'metal', bass: 'gallop', gtr: 'gallop', crash: true,
             lead: 'B4:2 D5:2 F#5:2 B5:2 A5:2 F#5:2 D5:2 F#5:2 | G5:4 B5:2 D6:2 C#6:4 B5:4 | A5:2 F#5:2 D5:2 F#5:2 A5:4 D6:4 | C#6:4 E6:4 A5:8' },
        B: { chords: ['G1', 'A1', 'F#1', 'B1m'], drums: 'drive', bass: 'eighth', gtr: 'power', crash: true, fill: true,
             lead: 'D6:4 B5:2 D6:2 E6:4 D6:4 | C#6:4 A5:2 C#6:2 E6:8 | F#6:4 E6:2 D6:2 C#6:4 A#5:4 | B5:12 r:4' } } },
      // 5 TODO A LA VEZ: la menor, a toda velocidad
      claude5: { bpm: 164, lead: 'glead', loop: 0, order: ['A', 'A', 'B', 'B'], parts: {
        A: { chords: ['A1m', 'F1', 'G1', 'E2'], drums: 'metal', bass: 'gallop', gtr: 'gallop', arp: 'square', crash: true,
             lead: 'A5:2 E5:2 A5:2 C6:2 B5:2 A5:2 G5:2 E5:2 | F5:2 A5:2 C6:2 F6:2 E6:2 C6:2 A5:4 | G5:2 B5:2 D6:2 G6:2 F6:2 D6:2 B5:4 | G#5:4 B5:4 E6:8' },
        B: { chords: ['F1', 'G1', 'A1m', 'A1m'], drums: 'drive', bass: 'eighth', gtr: 'power', crash: true, fill: true,
             lead: 'C6:4 A5:2 C6:2 F6:4 E6:4 | D6:4 B5:2 D6:2 G6:4 F6:4 | E6:4 C6:2 E6:2 A6:6 G6:2 | A6:12 r:4' } } },
      // 6 ÚLTIMA LÍNEA: do menor épica, tambores de templo y galope
      claude6: { bpm: 120, lead: 'glead', loop: 1, order: ['I', 'A', 'A', 'B', 'B'], parts: {
        I: { chords: ['C2m', 'Ab1', 'Eb2', 'G1'], drums: 'temple', bass: 'root', gtr: 'swell', pad: true },
        A: { chords: ['C2m', 'Ab1', 'Eb2', 'G1'], drums: 'drive', bass: 'eighth', gtr: 'power', pad: true, crash: true,
             lead: 'C5:4 Eb5:4 G5:6 F5:2 | Eb5:4 C5:4 Ab4:8 | Bb4:4 Eb5:4 G5:4 Bb5:4 | B5:8 D6:8' },
        B: { chords: ['Ab1', 'Bb1', 'G1', 'C2m'], drums: 'metal', bass: 'gallop', gtr: 'gallop', crash: true, fill: true,
             lead: 'C6:4 Bb5:2 Ab5:2 Eb5:4 Ab5:4 | D6:4 C6:2 Bb5:2 F5:4 Bb5:4 | B5:4 D6:4 G6:6 F6:2 | Eb6:4 D6:4 C6:8' } } },
      // FINAL: calma heroica (re mayor, trompetas) mientras vuelve la isla
      claudeCalma: { bpm: 84, lead: 'brass', loop: 1, order: ['I', 'A', 'A', 'B'], parts: {
        I: { chords: ['D2', 'A1', 'B1m', 'G1'], drums: 'soft', bass: 'long', gtr: 'swell', pad: true, arp: 'bell',
             lead: 'F#4:8 A4:4 D5:4 | E5:12 C#5:4 | D5:8 B4:4 F#4:4 | G4:12 r:4' },
        A: { chords: ['D2', 'A1', 'B1m', 'G1'], drums: 'half', bass: 'root', gtr: 'hits', pad: true, crash: true,
             lead: 'D5:4 F#5:4 A5:6 G5:2 | F#5:4 E5:4 C#5:8 | B4:4 D5:4 F#5:4 B5:4 | A5:12 r:4' },
        B: { chords: ['G1', 'A1', 'F#1m', 'B1m'], drums: 'half', bass: 'root', gtr: 'swell', pad: true, crash: true,
             lead: 'B5:4 A5:4 G5:4 F#5:4 | E5:4 F#5:4 G5:4 A5:4 | F#5:6 E5:2 D5:4 A5:4 | D6:12 r:4' } } },
      // VICTORIA: fanfarria de trompetas
      claudeVictoria: { bpm: 132, lead: 'brass', loop: 1, order: ['I', 'A', 'B', 'A'], parts: {
        I: { chords: ['D2', 'D2', 'A1', 'A1'], drums: 'half', bass: 'root', gtr: 'hits', pad: true, crash: true,
             lead: 'A4:2 A4:2 A4:2 D5:10 | r:4 A4:2 D5:2 F#5:8 | E5:2 E5:2 E5:2 A5:10 | G5:4 F#5:4 E5:8' },
        A: { chords: ['D2', 'G1', 'A1', 'D2'], drums: 'rock', bass: 'eighth', gtr: 'power', arp: 'square', crash: true,
             lead: 'F#5:4 A5:4 D6:6 C#6:2 | B5:4 G5:4 D6:4 B5:4 | C#6:4 A5:4 E6:4 C#6:4 | D6:12 r:4' },
        B: { chords: ['B1m', 'G1', 'E2m', 'A1'], drums: 'drive', bass: 'eighth', gtr: 'chug', crash: true, fill: true,
             lead: 'D6:4 C#6:2 B5:2 F#5:4 B5:4 | D6:4 B5:2 G5:2 D6:4 G6:4 | G6:4 F#6:2 E6:2 B5:4 E6:4 | E6:6 D6:2 C#6:4 A5:4' } } },
    };
    for (const id in S) { for (const p of Object.values(S[id].parts)) { p.ch = p.chords.map(chord); p.mel = lead(p.lead); } Music.SONGS[id] = S[id]; }
  }

  // ============================================================
  //  EMPEZAR
  // ============================================================
  function start(o = {}) {
    install();
    opts = Object.assign({ char: 'redstein', phase: 1, god: false, hpMul: 1 }, o);
    HP_SEG = Math.round(180 * (opts.hpMul || 1));
    Sfx.unlock();
    const ch = CHARACTERS[opts.char] ? opts.char : CHAR_ORDER[0];
    const pl = { device: 'kb1', pal: 0, team: 0, char: ch, num: 1 };
    if (opts.name) pl.name = opts.name;
    if (CHARACTERS[ch].tinyme) pl.outfit = opts.outfit || TinyMine.code() || TinyCode.encode(TINY_EMPTY());
    const cfg = { players: [pl], teams: true, stocks: 3, time: 0, items: false, ruby: true, events: true, stage: 'claude', boss: true, torre: opts.torre || 0 };
    const g = new Game(cfg); g.evGrav = 1;
    const b = new Fighter(1, { device: 'jefe', pal: 4, team: 1, char: 'maniqui', num: 2 }, 99);
    b.S = Object.assign({}, b.S, { hw: 24, hh: 56, giant: true, weight: 999 }); b.baseS = Object.assign({}, b.S);
    b._giant = true; b.isBoss = true; b.label = 'CLAUDE'; b.pal = PAL;
    b.update = function (gg) { bossUpdate(this, gg); };
    b.activeHits = () => [];
    g.fighters.push(b);
    const p = g.fighters[0];
    J = {
      g, b, p, name: CHARACTERS[ch].name, phase: 1, hp: HP_SEG, hpShow: 6 * HP_SEG, t: 0, tt: 0, playF: 0,
      bx: 240, by: -60, tx: 240, ty: 70, mk: 0.03, restK: 1, cd: 90, cdMax: 90, atk: null, lastAtk: null,
      haz: [], hands: [{ x: 200, y: -60 }, { x: 280, y: -60 }].map(h => Object.assign(h, { tx: h.x, ty: h.y, k: 0.14, pose: 'open', ctl: 0, charge: 0 })),
      line: null, banner: null, pops: [], glitch: 0, hitT: 0, eyeT: 0, eyeSet: null,
      uses: {}, hitUses: {}, immune: [], predN: 0, clones: [], copy: { wave: 0, exposeT: 0 },
      phys: null, physQ: null, physGap: 0, ice: false, wind: 0, slowmo: false, invert: false,
      obra: null, obraCd: 90, floorCut: null, readT: 40, arena: null, last: null, final: null, cine: null, camFocus: null,
      result: null, falls: 0, counter: 0, crack: 0, lostRays: 0, dead: false,
      close: null, anger: 0, trem: 0, leak: 0, flick: 0, debris: [], conf: [], outro: null, snap: null, snapNow: false,
    };
    restHands();
    // la pelea del jefe tiene su propio final y su propio marcador
    const step0 = Game.prototype.step, cam0 = Game.prototype.stepCam;
    g.step = function (inputs) { const I = pre(this, inputs); if (I === null) return; step0.call(this, I); post(this); };
    g.stepCam = function () {
      if (J.camFocus) { const c = this.cam, T = J.camFocus; c.z += (T.z - c.z) * 0.1; c.x += (T.x - c.x) * 0.1; c.y += (T.y - c.y) * 0.1; const hw = W / 2 / c.z, hh = H / 2 / c.z; c.x = clamp(c.x, hw, W - hw); c.y = clamp(c.y, hh, H - hh); return; }
      return cam0.call(this);
    };
    g.hudLayout = function () { return J.cine || J.outro || J.result === 'win' ? [] : [{ f: J.p, x: 6, y: 228, w: 108, h: 38 }]; };
    g.beginEnd = function (reason) {
      const win = J.b.out;
      if (win && J.outro && !J.outro.done) return;                        // primero la paz y el paseo al centro
      this.phase = 'end'; this.phaseT = 0; this.finalSlow = false;
      this.endSeq = { reason, winners: win ? [J.p] : [J.b], losers: [], step: 'jefe', t: 0, done: false, focus: null, portal: [] };
      J.result = win ? 'win' : 'lose'; stopAttack(); J.haz = []; physOff(this); EventSys.clear(this);
      if (!win) { say(pick(['Buen intento. Vuelve cuando quieras.', 'Casi. La próxima, quizá.']), 400); J.b.invuln = 9999; }
      for (const c of J.clones) if (!c.out) { c.out = true; c.st = 'dead'; c.x = c.y = -999; }
    };
    g.stepEnd = function () {
      const E = this.endSeq; if (!E) return; E.t++;
      const p = J.p;
      if (J.result === 'win' && E.t > 6 && this.standing(p) && p.st !== 'win') { p.move = null; this.calmForPose(p); p.setSt('win'); p.animT = 0; p.vx = 0; this.burst(p.x, p.y - p.S.hh, 10, 'star', '#ffd34a'); Sfx.vsSwing(); }
    };
    g.renderEndText = function () {};
    const rt0 = g.renderText;
    g.renderText = function (t) { rt0.call(this, t); text(t, this); };
    game = g; paused = false; resultsShown = true; lastCfg = null;
    go('game');
    if (opts.phase > 1) { J.phase = opts.phase; J.hpShow = hpTotal() + HP_SEG; enterPhase(g, opts.phase); }
    else enterPhase(g, 1);
    J.line = null; J.banner = null;                                        // (el saludo va primero, en la cuenta atrás)
    J.pendingIntro = true;
    return g;
  }

  function chars() { return CHAR_ORDER.map(id => ({ id, name: CHARACTERS[id].name })); }

  // Claude en miniatura (la cima de la torre): el núcleo con sus rayos, sin manos
  function drawIcon(c, x, y, T, o = {}) {
    glow(c, x, y, 66, COL.glow, 0.22, 4); glow(c, x, y, 34, COL.hot, 0.16, 3);
    drawCore(c, x, y, { T, eye: o.eye || 'calm', rayK: 1, crack: o.crack || 0, lost: 0, flash: 0, flick: 0 });
  }
  return {
    start, chars, drawIcon,
    get state() { return J; },
    _test: { enterPhase: n => { beginTrans(J.g, n); }, hp: v => { J.hp = v; }, set: (k, v) => { J[k] = v; }, closer: () => { if (!J.close && !J.trans && !J.final && !J.cine) { J.hp = 0; startClose(J.g); } } },
  };
})();
window.Jefe = Jefe;
