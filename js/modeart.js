'use strict';
// ============================================================
//  Ilustraciones animadas de los modos de batalla
//  Cuatro carteles verticales (1v1, equipos, triple, todos) y la franja del torneo.
//  Cada lienzo se dibuja EXACTAMENTE con la proporción de su tarjeta (nada se recorta):
//  alto fijo en píxeles de escena y el ancho sale de la tarjeta.
//  Cada cartel: cielo tramado del color del modo, rayos detrás del choque, siluetas lejanas,
//  un emblema de pixel art arriba, una isla flotante y los luchadores del juego en plena pelea.
// ============================================================
const ModeArt = (() => {
  const PH = 120, GY = 86, TH = 48;          // alto de los carteles, suelo de la isla, alto de la franja del torneo
  const tmp = mkCanvas(SPR, SPR), tc = tmp.getContext('2d');
  const games = {}, bgCache = {};
  const hsh = n => { n = Math.imul(n ^ (n >>> 15), 0x2c1b3c6d); n = Math.imul(n ^ (n >>> 12), 0x297a2d39); return (n ^ (n >>> 15)) >>> 0; };

  // ---------------- temas de cada cartel ----------------
  const THEME = {
    '1v1': { a: ['#12040c', '#3a0a1c', '#7a1a2a', '#c8323a', '#ff6a52'], b: ['#040818', '#0a1a44', '#1e3a8a', '#3d7ef2', '#8ac4ff'], split: true, ray: '#ffe0a0', far: '#1a0a24' },
    '2v2': { a: ['#12040c', '#40101e', '#8a1a2a', '#e04a3a', '#ff9a6a'], b: ['#040818', '#0c2050', '#20408a', '#4a9aff', '#a8e0ff'], split: true, ray: '#ffffff', far: '#140a26' },
    '3ffa': { a: ['#0c0420', '#2a0e4a', '#5a2a8a', '#b0508a', '#f0a12e', '#ffd88a'], split: false, ray: '#ffd88a', far: '#1a0a30' },
    '4ffa': { a: ['#02100f', '#06282c', '#0e4a48', '#17645e', '#2fb59a', '#9af0d8'], split: false, ray: '#c8fff0', far: '#041a1e' },
  };

  // ---------------- fondo (se pinta una vez por tamaño) ----------------
  function backdrop(id, W) {
    const key = id + W;
    if (bgCache[key]) return bgCache[key];
    const th = THEME[id], cv = mkCanvas(W, PH), c = cv.getContext('2d'), cx = W / 2;
    for (let y = 0; y < PH; y++) for (let x = 0; x < W; x++) {
      const diag = x - cx + (y - PH / 2) * 0.42;
      const pal = th.split ? (diag < 0 ? th.a : th.b) : th.a;
      const glowK = 1 - Math.min(1, Math.hypot((x - cx) * 1.1, (y - (GY - 26)) * 0.9) / (PH * 0.75));
      c.fillStyle = sceneDither(pal, clamp(0.12 + (y / PH) * 0.35 + glowK * 0.55, 0, 0.999), x, y); c.fillRect(x, y, 1, 1);
    }
    // estrellas arriba
    for (let i = 0; i < W / 4; i++) {
      const x = hsh(i * 7 + W) % W, y = hsh(i * 13 + 3) % 40;
      if (hsh(i * 5) % 3) rect(c, x & ~1, y & ~1, 2, 2, '#ffffff', 0.35 + (hsh(i) % 4) * 0.12);
    }
    // siluetas lejanas: torres y picos de arenas, a contraluz
    const far = th.far;
    for (let x = 0; x < W; x += 2) {
      const h = 10 + Math.round(8 * Math.sin(x * 0.07 + id.length) + 6 * Math.sin(x * 0.19 + W));
      rect(c, x, GY + 8 - h, 2, h + 40, far);
    }
    for (const [tx, tw, tt] of [[0.14, 8, 34], [0.82, 10, 40], [0.3, 6, 22], [0.68, 6, 26]]) {
      const x = Math.round(W * tx);
      rect(c, x - tw / 2, GY + 6 - tt, tw, tt + 10, far);
      for (let k = 0; k < tw; k += 4) rect(c, x - tw / 2 + k, GY + 2 - tt, 2, 4, far);                 // almenas
      rect(c, x - 1, GY + 12 - tt, 2, 4, withAlphaHex(th.ray, '66'));                                     // ventanita encendida
    }
    // la isla flotante (los luchadores pisan en GY)
    island(c, 4, W - 4, GY);
    return (bgCache[key] = cv);
  }
  const withAlphaHex = (hex, a) => hex.length === 7 ? hex + a : hex;
  function island(c, x0, x1, gy) {
    const w = x1 - x0, ROCK = ['#1c1636', '#2a2250', '#3a3070', '#4c4290'];
    for (let y = 0; y < 30; y++) {
      const k = y / 30, hw = Math.round((w / 2) * Math.pow(1 - k, 1.35) + (hsh(y * 31) % 3) - 1), cx = (x0 + x1) / 2;
      if (hw <= 1) continue;
      for (let x = -hw; x < hw; x += 2) {
        const sh = (x + hw) / (hw * 2), band = (Math.floor((y + 3) / 6) + (hsh(Math.floor((x + 400) / 10) * 7 + y) % 2)) % 2;
        c.fillStyle = sceneDither(ROCK, clamp(0.9 - sh * 0.6 - k * 0.3 + band * 0.08, 0, 0.999), x + 500, y); c.fillRect(Math.round(cx + x), gy + 4 + y, 2, 1);
      }
      rect(c, Math.round(cx - hw - 2), gy + 4 + y, 2, 1, OUTLINE); rect(c, Math.round(cx + hw), gy + 4 + y, 2, 1, OUTLINE);
    }
    // césped
    rect(c, x0 - 2, gy - 2, w + 4, 8, OUTLINE);
    rect(c, x0, gy, w, 4, '#3f9a4a'); rect(c, x0, gy, w, 2, '#7ee070');
    for (let x = x0 + 2; x < x1 - 2; x += 6) rect(c, x, gy + 4, 2, 2 + hsh(x) % 3, '#2f7a3c');
    for (let x = x0 + 4; x < x1 - 4; x += 9 + hsh(x) % 7) rect(c, x, gy - 2, 2, 2, '#b6ff9a');
    // cristales colgando
    for (let i = 0; i < 4; i++) {
      const cx = x0 + w * (0.2 + i * 0.2), yb = gy + 12 + (hsh(i + w) % 8), l = 6 + hsh(i * 3 + w) % 6;
      for (let y = 0; y < l; y += 2) { const ww = Math.max(2, Math.round((1 - y / l) * 4)); rect(c, cx - ww / 2 - 1, yb + y, ww + 2, 2, OUTLINE); rect(c, cx - ww / 2, yb + y, ww, 2, y < l / 2 ? '#7ae8ff' : '#3ab0d8'); }
    }
  }

  // ---------------- capa viva: rayos, chispas que suben ----------------
  function rays(c, cx, cy, T, col, n = 12, len = 140, a0 = 0.14) {
    for (let i = 0; i < n; i++) {
      const a = i / n * Math.PI * 2 + T * 0.006, a2 = a + Math.PI / n * 0.55;
      c.save(); c.globalAlpha = a0 * (i % 2 ? 0.6 : 1); c.fillStyle = col;
      c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + Math.cos(a) * len, cy + Math.sin(a) * len); c.lineTo(cx + Math.cos(a2) * len, cy + Math.sin(a2) * len); c.closePath(); c.fill(); c.restore();
    }
  }
  function embers(c, W, H, T, cols, n = 14) {
    for (let i = 0; i < n; i++) {
      const sp = 0.25 + (hsh(i * 11) % 10) / 20, x = (hsh(i * 7) % W) + Math.round(Math.sin(T * 0.03 + i) * 3), y = H - ((T * sp + hsh(i * 3) % H) % (H + 10));
      rect(c, Math.round(x) & ~1, Math.round(y) & ~1, 2, 2, cols[i % cols.length], 0.85);
    }
  }
  function burstAt(c, x, y, T, col, big = 1) {
    const k = (T % 24) / 24;
    glow(c, x, y, 14 * big, col, 0.5 * (1 - k * 0.5), 4);
    for (let i = 0; i < 8; i++) {
      const a = i / 8 * Math.PI * 2 + 0.3, L = (i % 2 ? 6 : 11) * big * (0.7 + 0.3 * Math.sin(T * 0.3));
      pline(c, x, y, x + Math.cos(a) * L, y + Math.sin(a) * L, 2, i % 2 ? col : '#ffffff');
    }
    disc(c, x, y, Math.round(2.5 * big), '#ffffff');
  }

  // ---------------- emblemas (pixel art a celdas de 2 px, con contorno) ----------------
  const EMB = {
    // espadas cruzadas
    '1v1': { cols: { s: '#e8f0ff', S: '#9aa8c8', g: '#ffd34a', G: '#b07a2a', r: '#e8443f', b: '#3d7ef2' }, rows: [
      's...........s',
      'Ss.........sS',
      '.Ss.......sS.',
      '..Ss.....sS..',
      '...Ss...sS...',
      '....Ss.sS....',
      '.....SsS.....',
      '....sS.Ss....',
      '.gGgS...SgGg.',
      '..gG.....Gg..',
      '.rG.......Gb.',
      'rr.........bb',
    ] },
    // dos escudos, rojo y azul
    '2v2': { cols: { r: '#e8443f', R: '#9c1f2c', b: '#3d7ef2', B: '#1e3a8a', w: '#ffffff', g: '#ffd34a' }, rows: [
      'ggggggg.ggggggg',
      'grrrrrg.gbbbbbg',
      'grrwrRg.gbbwbBg',
      'grwwwRg.gbwwwBg',
      'grrwrRg.gbbwbBg',
      'grrrrRg.gbbbbBg',
      '.grrRg...gbbBg.',
      '.grrRg...gbbBg.',
      '..grg.....gbg..',
      '...g.......g...',
    ] },
    // tres estrellas en triángulo
    '3ffa': { cols: { r: '#ff6a5a', b: '#5aa0ff', y: '#ffd34a', w: '#ffffff' }, rows: [
      '.....y.....',
      '....yyy....',
      '...yywyy...',
      '....yyy....',
      '....y.y....',
      '...........',
      '.r.......b.',
      'rrr.....bbb',
      'rwrr...bbwb',
      '.rr.....bb.',
      '.r.r...b.b.',
    ] },
    // estallido de cuatro colores
    '4ffa': { cols: { r: '#ff6a5a', b: '#5aa0ff', y: '#ffd34a', g: '#5ee08a', w: '#ffffff' }, rows: [
      'r.....y.....b',
      '.rr...y...bb.',
      '.rrr..y..bbb.',
      '..rrr.w.bbb..',
      '...rrwwwbb...',
      '.....www.....',
      'yyywwwwwwwggg',
      '.....www.....',
      '...ggwwwrr...',
      '..ggg.w.rrr..',
      '.ggg..g..rrr.',
      '.gg...g...rr.',
      'g.....g.....r',
    ] },
  };
  const embCache = {};
  function emblem(id) {
    if (embCache[id]) return embCache[id];
    const E = EMB[id], h = E.rows.length, w = E.rows[0].length, cv = mkCanvas(w * 2 + 4, h * 2 + 4), c = cv.getContext('2d');
    const on = (x, y) => y >= 0 && y < h && x >= 0 && x < w && E.rows[y][x] !== '.';
    for (let y = -1; y <= h; y++) for (let x = -1; x <= w; x++) if (!on(x, y) && (on(x - 1, y) || on(x + 1, y) || on(x, y - 1) || on(x, y + 1))) rect(c, x * 2 + 2, y * 2 + 2, 2, 2, OUTLINE);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (on(x, y)) rect(c, x * 2 + 2, y * 2 + 2, 2, 2, E.cols[E.rows[y][x]]);
    return (embCache[id] = cv);
  }
  function drawEmblem(c, id, cx, cy, T, hov) {
    const e = emblem(id), bob = Math.round(Math.sin(T * 0.06) * 2);
    glow(c, cx, cy + bob, 20 + (hov ? 4 : 0), '#ffffff', hov ? 0.32 : 0.2, 4);
    c.drawImage(e, Math.round(cx - e.width / 2), Math.round(cy - e.height / 2) + bob);
    // destello que cruza el emblema
    const k = (T % 150) / 150;
    if (k < 0.2) { const sx = Math.round(cx - e.width / 2 + k / 0.2 * e.width); rect(c, sx, cy - e.height / 2 + bob, 2, e.height, '#ffffff', 0.5); }
  }

  // ---------------- luchadores ----------------
  function fighter(c, g, i, x, y, dir, move, T, speed = 3, extra) {
    const f = g.fighters[i];
    f.x = OX; f.y = OY; f.dir = 1; f.flash = 0; f.invuln = 0; f.hitlag = 0;
    if (move) {
      const m = f.ch.moves[move];
      if (f.moveName !== move || f.st !== 'attack') f.startMove(move, g);
      const total = m.s + m.a + m.e;
      f.t = Math.floor(T / speed) % total; f.st = 'attack'; f.move = m;
      f.charge = m.chargeSpc ? 40 : 0;
    }
    if (extra) extra(f);
    f.animT = T;
    tc.clearRect(0, 0, SPR, SPR);
    renderFighter(tc, f, T);
    if (f.ch.overlay) f.ch.overlay(tc, f, T);
    const dy = Math.round(y - OY);
    if (dir > 0) c.drawImage(tmp, Math.round(x - OX), dy);
    else { c.save(); c.translate(Math.round(x + OX), dy); c.scale(-1, 1); c.drawImage(tmp, 0, 0); c.restore(); }
  }
  function shadow(c, x, w) { rect(c, Math.round(x - w / 2), GY, w, 2, '#000000', 0.3); }
  function game(key, chars) {
    if (games[key]) return games[key];
    const g = new Game({ teams: false, stocks: 3, stage: 'cielo', players: chars.map(([ch, pal], i) => ({ device: 'cpu', pal, team: i, char: ch })) });
    g.phase = 'play';
    return (games[key] = g);
  }

  // ---------------- escenas ----------------
  const SCENES = {
    '1v1'(c, W, T, hov) {
      const cx = W / 2;
      c.drawImage(backdrop('1v1', W), 0, 0);
      rays(c, cx, GY - 20, T, THEME['1v1'].ray);
      drawEmblem(c, '1v1', cx, 26, T, hov);
      const g = game('1v1', [['maniqui', 0], ['redstein', 1]]);
      shadow(c, cx - 20, 14); shadow(c, cx + 20, 14);
      fighter(c, g, 0, cx - 20, GY, 1, 'fsmash', T);
      fighter(c, g, 1, cx + 20, GY, -1, 'ftilt', T + 9);
      burstAt(c, cx, GY - 16, T, '#ffd34a', 1.1);
      embers(c, W, PH, T, ['#ffb347', '#8ac4ff']);
    },
    '2v2'(c, W, T, hov) {
      const cx = W / 2;
      c.drawImage(backdrop('2v2', W), 0, 0);
      rays(c, cx, GY - 24, T, THEME['2v2'].ray, 14, 140, 0.1);
      drawEmblem(c, '2v2', cx, 24, T, hov);
      const g = game('2v2', [['bloque', 0], ['brisa', 4], ['runa', 1], ['redstein', 5]]);
      shadow(c, cx - 28, 18); shadow(c, cx + 28, 16); shadow(c, cx + 8, 14);
      fighter(c, g, 0, cx - 28, GY, 1, 'fsmash', T + 6);                  // equipo rojo: Bloque abajo, Brisa por el aire
      fighter(c, g, 2, cx + 28, GY, -1, 'nspc', T);                       // equipo azul: Runa y RedStein
      fighter(c, g, 3, cx + 8, GY, -1, 'ftilt', T + 4);
      fighter(c, g, 1, cx - 8, GY - 22, 1, 'fair', T);
      burstAt(c, cx, GY - 18, T, '#ffffff', 0.9);
      embers(c, W, PH, T, ['#ff9a6a', '#a8e0ff']);
    },
    '3ffa'(c, W, T, hov) {
      const cx = W / 2;
      c.drawImage(backdrop('3ffa', W), 0, 0);
      rays(c, cx, GY - 22, T, THEME['3ffa'].ray, 12, 140, 0.16);
      drawEmblem(c, '3ffa', cx, 22, T, hov);
      const g = game('3ffa', [['brisa', 0], ['runa', 1], ['maniqui', 2]]);
      shadow(c, cx - 28, 14); shadow(c, cx + 28, 16);
      fighter(c, g, 0, cx - 28, GY, 1, 'ftilt', T);
      fighter(c, g, 1, cx + 28, GY, -1, 'fsmash', T + 5);
      fighter(c, g, 2, cx, GY - 14, 1, 'uair', T);
      burstAt(c, cx - 14, GY - 14, T, '#ffd34a', 0.7); burstAt(c, cx + 14, GY - 14, T + 12, '#c48cff', 0.7);
      embers(c, W, PH, T, ['#ffd88a', '#c48cff']);
    },
    '4ffa'(c, W, T, hov) {
      const cx = W / 2;
      c.drawImage(backdrop('4ffa', W), 0, 0);
      rays(c, cx, GY - 26, T, THEME['4ffa'].ray, 16, 140, 0.12);
      drawEmblem(c, '4ffa', cx, 26, T, hov);
      const g = game('4ffa', [['coloso', 3], ['redstein', 0], ['brisa', 2], ['runa', 1]]);
      fighter(c, g, 0, cx + 34, GY + 4, -1, 'dsmash', T);                 // el gigante entra por la derecha
      shadow(c, cx - 30, 14); shadow(c, cx - 2, 16);
      fighter(c, g, 1, cx - 30, GY, 1, 'dash', T);
      fighter(c, g, 3, cx - 2, GY, 1, 'usmash', T + 4);
      fighter(c, g, 2, cx - 18, GY - 28, 1, null, T, 3, f => { f.st = 'hitstun'; f.grounded = false; });
      burstAt(c, cx - 8, GY - 26, T, '#ffffff', 0.8);
      embers(c, W, PH, T, ['#9af0d8', '#ffd34a', '#ff6a5a']);
    },
    // TORNEO (franja ancha): el trofeo, el cuadro de llaves encendiéndose hacia él y dos duelos
    torneo(c, W, T) {
      const TX = Math.round(W * 0.63), G2 = 40, key = 'torneo' + W;
      if (!bgCache[key]) {
        const cv = mkCanvas(W, TH), x2 = cv.getContext('2d');
        for (let y = 0; y < TH; y++) for (let x = 0; x < W; x++) {
          const d = Math.abs(x - TX) / (W / 2), v = 0.78 - d * 0.6 - (y / TH) * 0.2;
          x2.fillStyle = sceneDither(['#0c0726', '#24104a', '#4a2380', '#8a4a1a', '#e0901e', '#ffd34a'], clamp(v, 0, 0.999), x, y); x2.fillRect(x, y, 1, 1);
        }
        for (let i = 0; i < W / 5; i++) { const x = hsh(i * 9) % W, y = hsh(i * 17) % 30; if (hsh(i) % 3) rect(x2, x & ~1, y & ~1, 2, 2, '#fff3b0', 0.4); }
        bgCache[key] = cv;
      }
      c.drawImage(bgCache[key], 0, 0);
      rays(c, TX, 20, T, '#ffe27a', 16, W, 0.1);
      // el cuadro: se enciende de afuera hacia el trofeo, en bucle
      const k = (T % 180) / 180, span = Math.min(120, TX - 40);
      for (const sd of [-1, 1]) for (let r = 0; r < 3; r++) {
        const n = 4 >> r, x0 = TX + sd * (span - r * span / 4), x1 = TX + sd * (span - (r + 1) * span / 4 + 6);
        for (let j = 0; j < n; j++) {
          const y = 4 + (j + 0.5) * (30 / n), col = k > r * 0.25 ? '#ffd34a' : '#4a3480';
          pline(c, x0, Math.round(y), x1, Math.round(y), 2, col);
          if (j % 2 === 0 && n > 1) { const y2 = 4 + (j + 1.5) * (30 / n); pline(c, x1, Math.round(y), x1, Math.round(y2), 2, col); }
        }
      }
      rect(c, 0, G2, W, TH - G2, '#0b0a24', 0.65); rect(c, 0, G2, W, 2, '#ffd34a', 0.55);
      Torneo.drawTrophy(c, TX, G2 + 1, 1, T, 0.5);
      const g = game('torneo', [['redstein', 0], ['runa', 1], ['brisa', 2], ['maniqui', 3]]);
      fighter(c, g, 0, TX - 76, G2, 1, 'fsmash', T);
      fighter(c, g, 1, TX - 44, G2 + 3, -1, 'ftilt', T + 7);
      fighter(c, g, 2, TX + 44, G2, 1, 'ftilt', T + 3);
      fighter(c, g, 3, TX + 84, G2, -1, 'fsmash', T + 11);
      burstAt(c, TX - 60, G2 - 14, T, '#ffd34a', 0.7); burstAt(c, TX + 64, G2 - 14, T + 12, '#ffffff', 0.7);
      embers(c, W, TH, T, ['#ffd34a', '#fff3b0'], 10);
    },
  };

  // ajusta el lienzo a la proporción real de su tarjeta (alto fijo en píxeles de escena)
  function fit(id, canvas) {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return false;
    const ph = id === 'torneo' ? TH : PH, pw = Math.max(40, Math.round(w / h * ph / 2) * 2);
    if (canvas.width !== pw || canvas.height !== ph) { canvas.width = pw; canvas.height = ph; }
    return true;
  }

  return {
    size: id => id === 'torneo' ? [400, TH] : [96, PH],
    draw(id, canvas, T) {
      if (!fit(id, canvas)) return;
      const c = canvas.getContext('2d'); c.imageSmoothingEnabled = false;
      c.clearRect(0, 0, canvas.width, canvas.height);
      const hov = !!(canvas.parentNode && canvas.parentNode.classList.contains('hov'));
      const m = Sfx.muted; Sfx.muted = true;           // los menús no deben sonar a golpes
      SCENES[id](c, canvas.width, T, hov);
      Sfx.muted = m;
    },
  };
})();
