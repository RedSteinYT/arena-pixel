'use strict';
// ============================================================
//  LA TORRE: 1 jugador sube 7 pisos sin continuar.
//   1-3 duelos (cada vez más difíciles) · 4 tú solo contra dos · 5 en equipo con un aliado
//   6 todos contra todos (3 CPU difíciles) · 7 CLAUDE, el jefe final (js/jefe.js)
//  Arenas al azar. Puntos por piso, por vidas que te quedan y por rapidez. Récord guardado.
//  Todo se dibuja en el lienzo (como el torneo): la torre, cada piso, la cuenta y los finales.
// ============================================================
const Torre = (() => {
  const FLOORS = [null,
    { kind: 'duel', name: 'DUELO', sub: 'Uno contra uno. Para calentar.', foes: ['easy'] },
    { kind: 'duel', name: 'DUELO', sub: 'La CPU ya no se deja.', foes: ['normal'] },
    { kind: 'duel', name: 'DUELO', sub: 'Un rival difícil de verdad.', foes: ['hard'] },
    { kind: 'handicap', name: '1 CONTRA 2', sub: 'Tú solo contra dos. Tienes 3 vidas.', foes: ['normal', 'normal'], me: 3 },
    { kind: 'team', name: 'EN EQUIPO', sub: 'Con un aliado, contra dos difíciles.', ally: 'normal', foes: ['hard', 'hard'] },
    { kind: 'ffa', name: 'TODOS CONTRA TODOS', sub: 'Tres CPU difíciles. Tienes 3 vidas.', foes: ['hard', 'hard', 'hard'], me: 3 },
    { kind: 'boss', name: 'JEFE FINAL', sub: 'Claude te espera en la cima.' },
  ];
  const KIND_COL = { duel: '#e8443f', handicap: '#ff9a3a', team: '#3d7ef2', ffa: '#f4c03a', boss: '#ffd27a' };
  const LEVEL_COL = { easy: '#5ee08a', normal: '#f4c03a', hard: '#ff6a5a' };
  const FOE_PALS = { duel: [1], handicap: [1, 5], team: [1, 5], ffa: [1, 2, 3] };
  const REC_KEY = 'arenaPixel.torre';

  // ---------------- geometría (mundo: el piso 1 apoya en y = 0, hacia arriba es negativo) ----------------
  const FH = 72, TW = 128, TX = 150, LEDGE = 12;
  const base = i => -(i - 1) * FH;                    // y del suelo del piso i
  const standY = i => base(i) - 8;                    // donde se paran los luchadores (encima de la cornisa)
  const SPIRE_H = 64, CORE_Y = base(7) - FH - SPIRE_H - 40;
  const camFor = i => base(i) - 44, CAM_TOP = CORE_Y + 30, CAM_BOT = camFor(1);

  let T = null, uiT = 0;
  const hsh = n => { n = Math.imul(n ^ (n >>> 15), 0x2c1b3c6d); n = Math.imul(n ^ (n >>> 12), 0x297a2d39); return (n ^ (n >>> 15)) >>> 0; };
  const ease = k => { k = clamp(k, 0, 1); return k * k * (3 - 2 * k); };

  // ============================================================
  //  ESTADO
  // ============================================================
  function record() { try { return JSON.parse(localStorage.getItem(REC_KEY)) || null; } catch (e) { return null; } }
  function saveRecord() {
    const r = record();
    if (!r || T.score > r.score) { try { localStorage.setItem(REC_KEY, JSON.stringify({ score: T.score, floor: T.reached, time: Math.round(T.time), char: T.p.char })); } catch (e) {} T.newRec = true; }
  }
  // p: { dev, char, name, outfit?, tinyHash? }
  function begin(p) {
    T = { p, floor: 1, reached: 1, phase: 'intro', pt: 0, score: 0, shown: 0, time: 0, falls: 0, foes: [], ally: null,
      camY: CAM_TOP, tally: null, ask: false, newRec: false, dust: [], lostAt: 0 };
    rollFoes();
    enter();
  }
  function enter() { Pointer.detach(); screen = 'torre'; show(null); acc = 0; uiLock = 12; }
  function setPhase(ph) { T.phase = ph; T.pt = 0; }
  function cpuEntry(level, pal) {
    const ids = CHAR_ORDER.filter(id => !CHARACTERS[id].hidden && id !== 'dummy');
    let char = Select.randomChar(), n = 0;
    const used = [T.p.char, ...T.foes.map(f => f.char), T.ally && T.ally.char];
    while (used.includes(char) && n++ < 12) char = Select.randomChar();
    const e = { char, level, pal, outfit: null, tinyHash: null };
    if (CHARACTERS[char] && CHARACTERS[char].tinyme) { e.outfit = TinyMine.code(); e.tinyHash = tinyPixelHash(TinyCode.decode(e.outfit)); }
    void ids;
    return e;
  }
  function rollFoes() {
    const F = FLOORS[T.floor]; T.foes = []; T.ally = null;
    if (F.kind === 'boss') return;
    if (F.ally) T.ally = cpuEntry(F.ally, 4);
    F.foes.forEach((lv, i) => T.foes.push(cpuEntry(lv, FOE_PALS[F.kind][i])));
  }

  // ---------------- la pelea ----------------
  function fightCfg() {
    const F = FLOORS[T.floor], P = T.p;
    const me = { device: P.dev, pal: 0, team: 0, char: P.char, num: 1, stocks: F.me || 2 };
    if (P.name) me.name = P.name;
    if (P.outfit) { me.outfit = P.outfit; me.tinyHash = P.tinyHash; }
    const cpu = (e, team) => { const o = { device: 'cpu', pal: e.pal, team, char: e.char, level: e.level, num: 0 }; if (e.outfit) { o.outfit = e.outfit; o.tinyHash = e.tinyHash; } return o; };
    const players = [me];
    if (T.ally) players.push(cpu(T.ally, 0));
    T.foes.forEach((e, i) => players.push(cpu(e, F.kind === 'ffa' ? i + 1 : 1)));
    return { teams: F.kind === 'handicap' || F.kind === 'team', stocks: 2, time: 0, mode: 'torre', torre: T.floor,
      stage: STAGE_ORDER[Math.random() * STAGE_ORDER.length | 0], items: true, ruby: true, events: true, players };
  }
  function startFloor() {
    setPhase('fight'); Sfx.vsSwing();
    if (FLOORS[T.floor].kind === 'boss') {
      Jefe.start({ char: T.p.char, outfit: T.p.outfit, name: T.p.name, torre: 7, onEnd: (res, info) => claudeOver(res, info) });
      return;
    }
    startFight(fightCfg());
  }
  // se acabó la pelea de un piso (1-6)
  function fightOver(g) {
    if (!T || T.phase !== 'fight') return;
    const me = g.fighters[0], W8 = g.endSeq && g.endSeq.winners;
    let win = W8 && W8.length ? W8.some(f => f.team === 0) : false;
    if (!W8 || !W8.length) { const r = g.result(); win = !!(r.order[0] && r.order[0].team === 0); }
    const secs = Math.max(1, (g.frame - 180 - (g.endSeq ? g.endSeq.t : 0)) / 60);
    T.time += secs; T.falls += me.falls || 0;
    game = null; paused = false;
    if (win) {
      const lives = Math.max(0, me.stocks || 0), fast = Math.max(0, Math.round((150 - secs) * 0.8) * 10);
      tally([[`¡PISO ${T.floor} SUPERADO!`, 1000 * T.floor], [`VIDAS ×${lives}`, 500 * lives], ['RAPIDEZ', fast]]);
    } else lose();
    enter();
  }
  function claudeOver(res, info) {
    if (!T) return;
    T.time += info.secs || 0; T.falls += info.falls || 0;
    game = null; paused = false;
    if (res === 'win') {
      const lives = Math.max(0, info.stocks || 0), fast = Math.max(0, Math.round((480 - (info.secs || 0)) * 1) * 10);
      tally([['¡JEFE FINAL!', 10000], [`VIDAS ×${lives}`, 1000 * lives], ['RAPIDEZ', fast]]);
    } else lose();
    enter();
  }
  function tally(lines) {
    T.tally = { lines, total: lines.reduce((a, l) => a + l[1], 0) };
    T.score += T.tally.total;
    setPhase('clear'); Sfx.remate();
  }
  function lose() { T.lostAt = T.floor; saveRecord(); setPhase('lost'); Sfx.ko(); }

  // ---------------- entrada ----------------
  let clicked = null;
  function confirmPressed() {
    if (uiLock > 0) return false;
    for (const d of Input.devices()) if (Input.pressed(d, 'atk') || Input.pressed(d, 'start') || Input.pressed(d, 'jump')) return true;
    if (clicked === 'go') { clicked = null; return true; }
    return false;
  }
  function backPressed() {
    if (uiLock > 0) return false;
    for (const d of Input.devices()) if (Input.pressed(d, 'spc')) return true;
    if (clicked === 'back') { clicked = null; return true; }
    return false;
  }
  addEventListener('pointerdown', e => { if (screen === 'torre') clicked = e.button === 2 ? 'back' : 'go'; });

  // ============================================================
  //  UN PASO
  // ============================================================
  const TALLY_STEP = 34;
  function step() {
    if (!T) return;
    T.pt++; uiT++;
    const P = T.phase;
    // la cámara: arriba (Claude) en la intro, en tu piso el resto, y la cima al final
    let ty = camFor(T.floor);
    if (P === 'intro') ty = lerp(CAM_TOP, camFor(1), ease((T.pt - 50) / 170));
    if (P === 'climb') ty = lerp(camFor(T.floor), camFor(T.floor + 1), ease(T.pt / 60));
    if (P === 'done') ty = base(7) - 104;
    T.camY += (ty - T.camY) * (P === 'intro' || P === 'climb' ? 1 : 0.08);
    let goal = T.score;
    if (P === 'clear') { const L = T.tally.lines, n = Math.min(L.length, Math.floor(T.pt / TALLY_STEP)); goal = T.score - T.tally.total + L.slice(0, n).reduce((a, l) => a + l[1], 0); }
    if (T.shown < goal) T.shown = Math.min(goal, T.shown + Math.max(10, Math.round((goal - T.shown) * 0.08)));
    T.dust = T.dust.filter(d => { d.t++; d.x += d.vx; d.y += d.vy; d.vy += 0.05; return d.t < 26; });

    if (P === 'intro') {
      if (T.pt === 60) Sfx.whoosh();
      if (T.pt >= 230 || (T.pt > 30 && confirmPressed())) { T.camY = camFor(1); setPhase('floor'); Sfx.bell(1); }
    } else if (P === 'floor') {
      if (T.ask) {
        if (confirmPressed()) { exit(); return; }
        if (backPressed()) { T.ask = false; Sfx.blip(); }
        return;
      }
      if (T.pt > 30 && backPressed()) { T.ask = true; Sfx.blip(); return; }
      if ((T.pt > 30 && confirmPressed()) || T.pt >= 1200) startFloor();
    } else if (P === 'clear') {
      const n = T.tally.lines.length, end = TALLY_STEP * (n + 1) + 50;
      if (T.pt % TALLY_STEP === 0 && T.pt / TALLY_STEP <= n) Sfx.pickup();
      if (T.pt === TALLY_STEP * (n + 1)) Sfx.bell(1);
      if (T.pt >= end + 60 || (T.pt > 40 && confirmPressed())) {
        T.shown = T.score;
        if (T.floor >= 7) { T.reached = 7; saveRecord(); setPhase('done'); Sfx.crowd(); }
        else { setPhase('climb'); Sfx.jump(); }
      }
    } else if (P === 'climb') {
      if (T.pt === 60) {
        T.floor++; T.reached = T.floor; rollFoes(); setPhase('floor'); Sfx.land(); Sfx.bell(1);
        const x = balX(-1) - 4; for (let i = 0; i < 10; i++) T.dust.push({ x, y: standY(T.floor), vx: (Math.random() * 2 - 1) * 1.4, vy: -Math.random() * 1.2, t: 0 });
      }
    } else if (P === 'lost') {
      if (T.pt > 60 && confirmPressed()) { const p = T.p; begin(p); Sfx.join(); }
      else if (T.pt > 60 && backPressed()) exit();
    } else if (P === 'done') {
      if (T.pt === 1 || T.pt % 220 === 0) Sfx.crowd();
      if (T.pt > 26 && (T.pt - 26) % 40 === 0) Sfx.thunderFar();
      if (T.pt > 120 && (confirmPressed() || backPressed())) exit();
    }
    clicked = null;
  }
  function exit() { T = null; Sfx.blip(); go('title'); }
  function abort() { T = null; game = null; paused = false; go('title'); }   // (pausa → salir: abandonas la torre)
  function song() {
    if (!T) return 'menu';
    if (T.phase === 'lost') return 'torreFin';
    if (T.phase === 'done') return 'campeon';
    return 'torre';
  }

  // ============================================================
  //  DIBUJO: cielo, nubes, isla, la torre piso a piso, la aguja de Claude
  // ============================================================
  const SKY_H = 720;
  let skyCv = null, cloudCv = null, islandCv = null, spireCv = null;
  const floorCache = {};
  function dith(c, cols, k, x, y) {                      // tono de una rampa con trama de 2×2 (sin ruido de 1 píxel)
    const v = clamp(k, 0, 0.999) * (cols.length - 1), i = Math.floor(v), f = v - i;
    const b = ((x >> 1) & 1) * 2 + ((y >> 1) & 1), th = [0.2, 0.7, 0.95, 0.45][b];
    return cols[Math.min(cols.length - 1, i + (f > th ? 1 : 0))];
  }
  function sky() {
    if (skyCv) return skyCv;
    skyCv = mkCanvas(W, SKY_H); const c = skyCv.getContext('2d');
    const RAMP = ['#05040f', '#0a0820', '#120c30', '#1d1240', '#2c1650', '#3f1c5c', '#5a2466', '#7c2e6a', '#a8406a', '#d0626a', '#f08a5a', '#ffb070'];
    for (let y = 0; y < SKY_H; y += 2) for (let x = 0; x < W; x += 2) { c.fillStyle = dith(c, RAMP, Math.pow(y / SKY_H, 1.25), x, y); c.fillRect(x, y, 2, 2); }
    // estrellas (más arriba, más estrellas)
    for (let i = 0; i < 220; i++) {
      const x = hsh(i * 7 + 1) % W, y = hsh(i * 13 + 5) % Math.round(SKY_H * 0.72), k = 1 - y / (SKY_H * 0.72);
      if ((hsh(i * 3) % 100) / 100 > k + 0.15) continue;
      const big = hsh(i * 17) % 9 === 0;
      if (big) { rect(c, x - 2, y, 6, 2, '#bfb0ff'); rect(c, x, y - 2, 2, 6, '#bfb0ff'); rect(c, x, y, 2, 2, '#ffffff'); }
      else rect(c, x, y, 2, 2, hsh(i) % 3 ? '#8a7ad0' : '#d8d0ff');
    }
    // luna grande y pálida, con cráteres
    const mx = 400, my = 250;
    glow(c, mx, my, 54, '#c8b8ff', 0.18, 4);
    disc(c, mx, my, 30, '#2a1f4a'); disc(c, mx, my, 29, '#b8aee0'); disc(c, mx - 3, my - 3, 25, '#d8d0f4'); disc(c, mx - 7, my - 7, 14, '#ece8ff');
    for (const [dx, dy, r] of [[8, 6, 5], [-10, 10, 4], [12, -10, 3], [-4, -14, 3], [2, 16, 3]]) { disc(c, mx + dx, my + dy, r, '#a69cd4'); disc(c, mx + dx - 1, my + dy - 1, r - 1, '#bcb2e4'); }
    // islas lejanas flotando
    for (const [ix, iy, s] of [[60, 470, 1], [330, 560, 0.7], [440, 420, 0.5], [210, 380, 0.4]]) {
      const w = Math.round(46 * s), h = Math.round(22 * s);
      for (let y = 0; y < h; y++) { const hw = Math.round(w * (1 - Math.pow(y / h, 1.4))); rect(c, ix - hw, iy + y, hw * 2, 1, y < 3 ? '#4a3878' : '#2c2050'); }
      rect(c, ix - w, iy - 2, w * 2, 3, '#5a4890');
    }
    return skyCv;
  }
  function clouds() {
    if (cloudCv) return cloudCv;
    cloudCv = mkCanvas(W * 2, 60); const c = cloudCv.getContext('2d');
    const COLS = ['#3a2c6a', '#5d4c9e', '#8a74c4', '#c2adea'];
    for (let layer = 0; layer < 4; layer++) for (let i = 0; i < 26; i++) {
      const x = (hsh(i * 31 + layer * 7) % (W * 2)), r = 10 + hsh(i * 11 + layer) % 14, y = 34 + layer * 5 - (hsh(i * 5 + layer) % 8);
      for (const dx of [0, W * 2, -W * 2]) disc(c, x + dx, y + 8 - layer * 2, r, COLS[layer]);
    }
    return cloudCv;
  }
  // la isla flotante: silueta irregular, capas de roca, raíces bajo el césped y cristales que NACEN de la roca
  const ISW = 300, ISH = 132;
  function isHW(y) {                                     // medio ancho de la roca en la fila y (0 = arriba)
    const d = y / ISH;
    const lobe = 1 + 0.07 * Math.sin(y * 0.21) + 0.05 * Math.sin(y * 0.53 + 1.3);
    return Math.max(0, Math.round((ISW / 2 - 4) * Math.pow(1 - d, 0.85) * lobe));
  }
  function island() {
    if (islandCv) return islandCv;
    const w = ISW, h = ISH + 24; islandCv = mkCanvas(w, h); const c = islandCv.getContext('2d'), cx = w / 2;
    const ROCK = ['#6a5c9c', '#584a88', '#463a72', '#352b5a', '#271f44', '#1a1430'];
    // roca, fila a fila (de 2 en 2), con capas onduladas y luz desde la izquierda
    for (let y = 6; y < ISH; y += 2) {
      const hw = isHW(y); if (hw < 2) continue;
      for (let x = -hw; x < hw; x += 2) {
        const sh = (x + hw) / (hw * 2), layer = Math.floor((y + Math.round(Math.sin(x * 0.045 + 2) * 5)) / 12) % 2;
        const k = 0.12 + sh * 0.5 + (y / ISH) * 0.32 + layer * 0.1;
        c.fillStyle = dith(c, ROCK, k, x + 300, y); c.fillRect(cx + x, y, 2, 2);
      }
      // grietas de las capas
      if (y % 12 === 4) for (let x = -hw + 6; x < hw - 6; x += 2) if (hsh(x * 3 + y) % 7 === 0) rect(c, cx + x, y + Math.round(Math.sin(x * 0.045 + 2) * 5) % 2, 6, 2, '#1a1430');
      rect(c, cx - hw - 2, y, 2, 2, OUTLINE); rect(c, cx + hw, y, 2, 2, OUTLINE);
    }
    // contorno de abajo de cada escalón de la silueta
    for (let y = 8; y < ISH; y += 2) { const a = isHW(y - 2), b = isHW(y); if (a > b) { rect(c, cx - a - 2, y, a - b + 2, 2, OUTLINE); rect(c, cx + b, y, a - b + 2, 2, OUTLINE); } }
    // cristales que crecen DE la roca (siempre dentro de la silueta y colgando hacia abajo)
    const crystal = (x, y, l, big) => {
      for (let i = 0; i < l; i += 2) {
        const ww = Math.max(2, Math.round((1 - i / l) * (big ? 8 : 6) / 2) * 2);
        rect(c, x - ww / 2 - 2, y + i, ww + 4, 2, OUTLINE);
        rect(c, x - ww / 2, y + i, ww, 2, i < l * 0.35 ? '#b8f6ff' : i < l * 0.7 ? '#62d6f4' : '#2a9cc8');
        if (ww > 2) rect(c, x - ww / 2, y + i, 2, 2, '#e8feff');
      }
      rect(c, x - (big ? 6 : 4), y - 2, big ? 12 : 8, 4, OUTLINE); rect(c, x - (big ? 4 : 2), y - 2, big ? 8 : 4, 2, '#3a3070');   // la base, metida en la roca
    };
    for (const [dy, side, l] of [[46, -0.7, 14], [60, 0.62, 16], [82, -0.42, 12], [98, 0.34, 14], [30, 0.84, 10]]) {
      const hw = isHW(dy + 6), x = Math.round(cx + side * hw);
      crystal(x & ~1, dy + 6 + 4, l, false);
    }
    // raíces que asoman bajo el césped
    for (let x = cx - ISW / 2 + 18; x < cx + ISW / 2 - 18; x += 14 + hsh(x) % 10) {
      const l = 6 + hsh(x * 7) % 14; let rx = x;
      for (let y = 8; y < 8 + l; y += 2) { rx += (hsh(x + y) % 3) - 1 ? 0 : (hsh(y) % 2 ? 2 : -2); if (Math.abs(rx - cx) >= isHW(y) - 2) break; rect(c, rx, y, 2, 2, '#2a1e1a'); rect(c, rx, y, 2, 1, '#4a3428'); }
    }
    // césped con borde que sobresale y hierba que cuelga
    const gx0 = cx - ISW / 2, gw = ISW;
    rect(c, gx0, 0, gw, 10, OUTLINE);
    rect(c, gx0 + 2, 2, gw - 4, 6, '#3f9a4a'); rect(c, gx0 + 2, 2, gw - 4, 2, '#7ee070');
    for (let x = gx0 + 2; x < gx0 + gw - 2; x += 4) { const l = 2 + hsh(x) % 6; rect(c, x, 8, 2, l, '#2f7a3c'); rect(c, x, 8 + l, 2, 2, OUTLINE); }
    for (let x = gx0 + 6; x < gx0 + gw - 6; x += 7 + hsh(x) % 9) rect(c, x, 0, 2, 2, '#b6ff9a');
    // florecitas
    for (let x = gx0 + 20; x < gx0 + gw - 20; x += 26 + hsh(x * 5) % 30) { const col = ['#ff8ab0', '#ffd34a', '#ffffff'][hsh(x) % 3]; rect(c, x, -0, 2, 2, col); }
    return islandCv;
  }
  // cascadita que cae por el borde derecho de la isla (animada)
  function waterfall(c, T0) {
    const x = TX - 118, y0 = 4, len = 150;
    for (let y = 0; y < len; y += 2) {
      const a = y < 10 ? 1 : Math.max(0, 1 - (y - 10) / (len - 10)), wob = y > 20 ? Math.round(Math.sin(y * 0.08 + T0 * 0.05)) * 2 : 0;
      const band = ((y - T0 * 2) >> 2) & 3;
      rect(c, x - 4 + wob, y0 + y, 8, 2, OUTLINE, a);
      rect(c, x - 2 + wob, y0 + y, 4, 2, band === 0 ? '#ffffff' : band === 1 ? '#bff2ff' : '#7ad8f4', a);
    }
    for (let i = 0; i < 5; i++) { const t = (T0 * 0.6 + i * 23) % 50; rect(c, x - 6 + (hsh(i) % 12), y0 + len - 30 + t * 0.4, 2, 2, '#e8feff', 0.5 * (1 - t / 50)); }
    rect(c, x - 6, y0 - 2, 12, 4, OUTLINE); rect(c, x - 4, y0 - 2, 8, 2, '#bff2ff');
  }
  // los balcones de cada piso: losa de piedra con barandal y una gárgola que la sostiene
  const BAL = 36;                                       // cuánto sale el balcón desde el muro
  const balX = s => TX + s * (TW / 2 + BAL / 2 + 2);    // centro de cada balcón (s = -1 izquierda, 1 derecha)
  const balCache = {};
  function balcony(s, i, boss) {
    const key = s + ':' + (i === 1 ? 1 : 0) + ':' + (boss ? 1 : 0);
    if (balCache[key]) return balCache[key];
    const P = boss ? CLAUDE_ST : STONE, w = BAL + 8, h = 40, cv = mkCanvas(w, h), c = cv.getContext('2d');
    // (dibujado mirando a la derecha; el izquierdo se espeja)
    const sy = 8;                                       // arriba de la losa (los pies)
    // barandal detrás (balaustres)
    rect(c, 2, 0, w - 4, 4, OUTLINE); rect(c, 4, 0, w - 8, 2, P[4]);
    for (let x = 6; x < w - 6; x += 8) { rect(c, x, 2, 6, sy - 2, OUTLINE); rect(c, x + 2, 2, 2, sy - 2, P[3]); }
    // la losa
    rect(c, 0, sy - 2, w, 10, OUTLINE); rect(c, 2, sy, w - 4, 6, P[2]); rect(c, 2, sy, w - 4, 2, P[5]); rect(c, 2, sy + 4, w - 4, 2, P[1]);
    for (let x = 8; x < w - 4; x += 10) rect(c, x, sy + 2, 2, 2, P[1]);
    if (i !== 1) {
      // ménsula en triángulo hacia el muro
      for (let y = 0; y < 18; y += 2) { const ww = Math.round((1 - y / 18) * (w - 10)); rect(c, 0, sy + 8 + y, ww + 2, 2, OUTLINE); rect(c, 0, sy + 8 + y, ww, 2, y < 4 ? P[3] : P[2]); }
      // la gárgola: cabeza con cuernos y fauces, mirando hacia afuera
      const gx = w - 16, gy = sy + 10, G = boss ? ['#2a1626', '#4a2c3e', '#ff9a3a'] : ['#2e2650', '#5c5290', '#ffd34a'];
      // de perfil, mirando hacia afuera: cuerno, ceja, ojo que brilla, hocico y fauces abiertas
      const head = [
        '..XX..........',
        '.XhhX.........',
        '.XhhhXXXX.....',
        'XhhhhhhhhXX...',
        'XhhhSSEhhhhXX.',
        'XhhhhhhhhhhhhX',
        'XhhhhhhhXXXXX.',
        'XhhhhhhXtt.t..',
        'XhhhhhhhXXXXX.',
        '.XhhhhhhhhhX..',
        '..XXXXXXXXX...',
      ];
      head.forEach((row, r) => [...row].forEach((ch, k) => {
        if (ch === '.') return;
        rect(c, gx - 12 + k * 2, gy + r * 2, 2, 2, ch === 'X' ? OUTLINE : ch === 'h' ? (r < 4 ? P[4] : r > 7 ? G[0] : G[1]) : ch === 'E' ? G[2] : ch === 'S' ? G[0] : '#e8e0d0');
      }));
      rect(c, gx - 10, gy + 8, 2, 2, P[5]);                                    // brillo en la frente
    }
    return (balCache[key] = cv);
  }
  function drawBalcony(c, s, i, boss) {
    const cv = balcony(s, i, boss), y = standY(i) - 8, x = s > 0 ? TX + TW / 2 - 2 : TX - TW / 2 + 2 - cv.width;
    if (s > 0) c.drawImage(cv, x, y);
    else { c.save(); c.translate(x + cv.width, y); c.scale(-1, 1); c.drawImage(cv, 0, 0); c.restore(); }
  }
  // un piso: muro de piedra, pilastras, cornisa, ventana en arco, estandartes (st: future / current / cleared / lost)
  const STONE = ['#211a36', '#3a305a', '#4a4072', '#5c5290', '#786db4', '#9a90d8'];
  const CLAUDE_ST = ['#140a12', '#2a1626', '#3a2032', '#4a2c3e', '#5a3448'];
  function floorSprite(i, st, kind) {
    const key = i + st + kind;
    if (floorCache[key]) return floorCache[key];
    const w = TW + LEDGE * 2, cv = mkCanvas(w, FH + 6), c = cv.getContext('2d');
    const x0 = LEDGE, x1 = LEDGE + TW, boss = i === 7 && st !== 'cleared';
    const P = boss ? CLAUDE_ST : STONE;
    // muro de ladrillos (16×8 con juntas de 2 px)
    rect(c, x0, 0, TW, FH - 8, P[0]);
    for (let r = 0; r * 8 < FH - 8; r++) for (let b = -1; b * 16 < TW; b++) {
      const bx = x0 + b * 16 + (r % 2 ? 8 : 0), by = r * 8, h = hsh(i * 977 + r * 31 + b * 7);
      const lx = Math.max(x0, bx), rx = Math.min(x1, bx + 14); if (rx <= lx) continue;
      let corrupt = boss || (i === 6 && st !== 'cleared' && (h % 100) < Math.max(0, 70 - r * 16));
      const PP = corrupt ? CLAUDE_ST : P;
      const shade = 2 + (h % 3 === 0 ? 1 : 0) - (h % 5 === 0 ? 1 : 0);
      rect(c, lx, by, rx - lx, 6, PP[shade]);
      rect(c, lx, by, rx - lx, 2, PP[Math.min(PP.length - 1, shade + 1)]);
      if (corrupt && h % 3 === 0) rect(c, lx, by + 6, rx - lx, 2, '#ff8a3a');            // juntas que brillan (Claude)
    }
    // volumen: luz a la izquierda, sombra a la derecha
    withAlpha(c, 0.18, () => rect(c, x0, 0, 14, FH - 8, '#ffffff'));
    withAlpha(c, 0.3, () => rect(c, x1 - 18, 0, 18, FH - 8, '#000000'));
    // pilastras
    for (const px0 of [x0, x1 - 10]) {
      rect(c, px0, 0, 10, FH - 8, OUTLINE); rect(c, px0 + 2, 0, 6, FH - 8, P[3]); rect(c, px0 + 2, 0, 2, FH - 8, P[4]); rect(c, px0 + 6, 0, 2, FH - 8, P[2]);
      rect(c, px0 - 2, 0, 14, 6, OUTLINE); rect(c, px0, 0, 10, 4, P[4]); rect(c, px0, 0, 10, 2, P[5]);
    }
    // cornisa (balcón) abajo
    const ly = FH - 8;
    rect(c, 0, ly - 2, w, 10, OUTLINE);
    rect(c, 2, ly, w - 4, 6, P[2]); rect(c, 2, ly, w - 4, 2, P[5]); rect(c, 2, ly + 4, w - 4, 2, P[1]);
    for (let x = 6; x < w - 6; x += 12) rect(c, x, FH - 2, 6, 6, OUTLINE), rect(c, x + 2, FH - 2, 2, 4, P[2]);   // ménsulas
    // ventana en arco
    const cx = x0 + TW / 2, wy = 12, ww = 30, wh = 36;
    const glass = st === 'current' ? ['#ffe7a0', '#ffc860', '#ff9f45'] : st === 'cleared' ? ['#ffd27a', '#f0a050', '#c8601c'] : st === 'lost' ? ['#5a1020', '#3a0a14', '#22060c'] : boss ? ['#ffd27a', '#ff9f45', '#c4502a'] : ['#2a2050', '#1a1436', '#120c26'];
    const archR = ww / 2;
    const inArch = (x, y) => y >= archR ? (x >= 0 && x < ww) : ((x - archR + 0.5) ** 2 + (y - archR) ** 2 <= archR * archR);
    for (let y = -4; y < wh + 4; y++) for (let x = -4; x < ww + 4; x++) {
      const inner = inArch(x, y) && y < wh, frame = !inner && (inArch(x - 4, y) || inArch(x + 4, y) || inArch(x, y + 4) || inArch(x, y - 4)) && y < wh + 4;
      if (inner) c.fillStyle = glass[Math.min(2, Math.floor(y / wh * 3))];
      else if (frame) c.fillStyle = y >= wh ? P[4] : P[3];
      else continue;
      c.fillRect(cx - archR + x, wy + y, 1, 1);
    }
    rect(c, cx - 1, wy + 2, 2, wh - 2, OUTLINE); rect(c, cx - archR, wy + 20, ww, 2, OUTLINE);        // parteluz
    if (st === 'future') { rect(c, cx - 10, wy + 24, 4, 2, '#3a3070'); rect(c, cx - 8, wy + 22, 4, 2, '#3a3070'); }
    else if (st !== 'lost') { rect(c, cx - 11, wy + 8, 4, 4, '#ffffff'); rect(c, cx - 11, wy + 12, 2, 6, '#fff6d8'); }
    // repisa de la ventana
    rect(c, cx - archR - 6, wy + wh + 2, ww + 12, 4, OUTLINE); rect(c, cx - archR - 4, wy + wh + 2, ww + 8, 2, P[5]);
    // estandartes del tipo de piso
    if (!boss) for (const s of [-1, 1]) {
      const bx = cx + s * 40 - 6, col = KIND_COL[kind] || '#e8443f', dark = shadeHex(col, -0.4), light = shadeHex(col, 0.35);
      rect(c, bx - 3, 8, 18, 4, OUTLINE); rect(c, bx - 2, 9, 16, 2, '#d8b070');
      for (let y = 12; y < 40; y++) {
        const notch = y >= 34 ? (y - 33) : 0;
        rect(c, bx - 1, y, 14, 1, OUTLINE);
        if (notch < 6) { rect(c, bx, y, 12, 1, col); rect(c, bx, y, 2, 1, light); rect(c, bx + 10, y, 2, 1, dark); }
        if (notch) rect(c, bx + 6 - notch, y, notch * 2, 1, 'rgba(0,0,0,0)'), c.clearRect(bx + 6 - notch, y, notch * 2, 1);
      }
      emblem(c, kind, bx + 6, 22, light);
    }
    return (floorCache[key] = cv);
  }
  function shadeHex(h, k) { const [r, g, b] = hexRgb(h); const f = v => clamp(Math.round(k < 0 ? v * (1 + k) : v + (255 - v) * k), 0, 255); return '#' + [f(r), f(g), f(b)].map(v => v.toString(16).padStart(2, '0')).join(''); }
  function emblem(c, kind, x, y, col) {
    const P = { duel: ['..X..', '..X..', '..X..', 'XXXXX', '..X..'], handicap: ['X...X', 'XX.XX', '.....', '..X..', '.XXX.'],
      team: ['XXXXX', 'XX.XX', 'XXXXX', '.XXX.', '..X..'], ffa: ['X.X.X', '.XXX.', 'XXXXX', '.XXX.', 'X.X.X'], boss: ['..X..', '.XXX.', 'XXXXX', '.XXX.', 'X...X'] }[kind] || ['.....', '.....', '.....', '.....', '.....'];
    for (let r = 0; r < 5; r++) for (let k = 0; k < 5; k++) if (P[r][k] === 'X') rect(c, x - 5 + k * 2, y + r * 2, 2, 2, col);
  }
  // la aguja de cristal de Claude sobre el piso 7
  function spire() {
    if (spireCv) return spireCv;
    const w = TW, h = SPIRE_H; spireCv = mkCanvas(w + 4, h + 4); const c = spireCv.getContext('2d'), cx = w / 2 + 2;
    for (let y = 0; y < h; y++) {
      const hw = Math.round((w / 2 - 10) * Math.pow(y / h, 1.3)) + 2;
      rect(c, cx - hw - 2, y + 2, hw * 2 + 4, 1, OUTLINE);
      for (let x = -hw; x < hw; x += 2) {
        const facet = Math.floor((x + hw) / Math.max(4, hw / 3)) % 3, side = x < 0;
        const col = side ? ['#ffb35a', '#ff9f45', '#ffd27a'][facet] : ['#c4502a', '#a83c24', '#e0702e'][facet];
        c.fillStyle = col; c.fillRect(cx + x, y + 2, 2, 1);
      }
      if (y % 12 === 6) rect(c, cx - hw + 2, y + 2, hw * 2 - 4, 1, '#fff1cf');
    }
    return spireCv;
  }

  // ---------------- luchadores (de verdad, con su sprite y su disfraz) ----------------
  const figCache = {};
  const tmp = mkCanvas(SPR, SPR), tc = tmp.getContext('2d');
  function fighterOf(char, pal, outfit) {
    const key = char + ':' + pal + ':' + (outfit || '');
    if (figCache[key]) return figCache[key];
    const p = { device: 'cpu', pal, team: 0, char };
    if (outfit) { p.outfit = outfit; p.tinyHash = tinyPixelHash(TinyCode.decode(outfit)); }
    let f = null;
    try { const g = new Game({ teams: false, stocks: 1, stage: 'cielo', players: [p, { device: 'cpu', pal: 1, team: 1, char: 'maniqui' }] }); f = g.fighters[0]; } catch (e) { return null; }
    Object.assign(f, { st: 'ground', animT: 0, dir: 1, flash: 0, invuln: 0, hidden: false, move: null, item: null, vx: 0, vy: 0, grounded: true });
    f.inp = blankInput();
    return (figCache[key] = f);
  }
  function drawFig(c, f, x, y, dir, st, T0, grey) {
    if (!f) return;
    f.dir = dir; f.st = st; f.animT = T0; f.x = OX; f.y = OY; f.grounded = st !== 'air'; f.vy = st === 'air' ? -2 : 0;
    tc.clearRect(0, 0, SPR, SPR);
    try { renderFighter(tc, f, T0); if (f.ch.overlay) f.ch.overlay(tc, f, T0); } catch (e) {}
    if (grey) { tc.globalCompositeOperation = 'source-atop'; tc.fillStyle = 'rgba(30,20,50,0.6)'; tc.fillRect(0, 0, SPR, SPR); tc.globalCompositeOperation = 'source-over'; }
    c.drawImage(tmp, Math.round(x - OX), Math.round(y - OY));
  }
  const bustCache = {};
  function bustOf(char, pal, outfit) {
    const key = char + ':' + pal + ':' + (outfit || '');
    if (bustCache[key]) return bustCache[key];
    const f = fighterOf(char, pal, outfit); if (!f) return null;
    const B = f.ch.bust || { k: 2, y: -30, h: 18, dx: 0 };
    f.dir = 1; f.st = 'ground'; f.animT = 30; f.x = OX; f.y = OY;
    tc.clearRect(0, 0, SPR, SPR);
    try { renderFighter(tc, f, 0); } catch (e) {}
    const h = B.h, w = Math.round(h * 4 / 3), out = mkCanvas(w * B.k, h * B.k), oc = out.getContext('2d');
    oc.imageSmoothingEnabled = false;
    oc.drawImage(tmp, OX - w / 2 + (B.dx || 0), OY + B.y, w, h, 0, 0, w * B.k, h * B.k);
    return (bustCache[key] = out);
  }
  function drawBust(c, e, x, y, s = 24) {
    const b = bustOf(e.char, e.pal, e.outfit); if (!b) return;
    rect(c, x - 2, y - 2, s + 4, s * 0.75 + 4, OUTLINE); rect(c, x, y, s, s * 0.75, '#2a1f4a');
    c.drawImage(b, 0, 0, b.width, b.height, x, y, s, Math.round(s * 0.75));
  }

  // ---------------- fuegos artificiales (final) ----------------
  const FW_EVERY = 20, FW_COLS = [['#ff5a7a', '#ffd0dc'], ['#ffd34a', '#fff6c8'], ['#43c6f0', '#d0f4ff'], ['#5ee08a', '#d8ffe4'], ['#c48cff', '#f0e0ff'], ['#ff9a3a', '#ffe0c0']];
  function fireworks(c, T0) {
    const n0 = Math.floor(T0 / FW_EVERY);
    for (let n = n0 - 5; n <= n0; n++) {
      if (n < 1) continue;
      const h = hsh(n * 7919 + 13), age = T0 - n * FW_EVERY, x = 20 + h % 240, by = 26 + (h >>> 9) % 90, col = FW_COLS[(h >>> 4) % FW_COLS.length];
      if (age < 26) { const k = age / 26, ry = Math.round(H - (H - by) * (1 - (1 - k) * (1 - k))); rect(c, x - 1, ry - 1, 4, 4, OUTLINE); rect(c, x, ry, 2, 2, '#ffffff'); for (let i = 1; i < 5; i++) rect(c, x, ry + i * 3, 2, 2, '#ffc23a', 1 - i / 5); continue; }
      const tt = age - 26; if (tt > 80) continue;
      if (tt < 10) glow(c, x, by, 26 + tt * 3, col[0], 0.6 * (1 - tt / 10), 3);
      const N = 28 + h % 10, sp = 1.8 + ((h >>> 6) % 5) * 0.16, al = clamp(1.25 - tt / 80, 0, 1), col2 = FW_COLS[((h >>> 4) + 2) % FW_COLS.length];
      for (let i = 0; i < N; i++) {
        const ang = i / N * Math.PI * 2 + (h % 100) * 0.01, d = sp * (tt - tt * tt / 170) * (i % 2 ? 0.55 : 1), cc = i % 2 ? col2 : col;
        if (((tt >> 2) + i) % 5 === 0 && tt > 44) continue;
        rect(c, Math.round(x + Math.cos(ang) * d * 1.15) - 1, Math.round(by + Math.sin(ang) * d + tt * tt * 0.006) - 1, 3, 3, tt < 16 ? cc[1] : cc[0], al);
      }
    }
  }

  // ============================================================
  //  RENDER
  // ============================================================
  const PANEL = { x: 272, y: 9, w: 198, h: 252 };
  const toScr = wy => Math.round(wy - T.camY + H / 2);
  function floorState(i) {
    if (T.phase === 'lost' && i === T.lostAt) return 'lost';
    if (i < T.floor || (T.phase === 'done' && i === 7) || ((T.phase === 'clear' || T.phase === 'climb') && i === T.floor)) return 'cleared';
    if (i === T.floor) return 'current';
    return 'future';
  }
  function render(c) {
    if (!T) return;
    const T0 = uiT, P = T.phase;
    // cielo con paralaje (abajo atardecer, arriba el espacio)
    const prog = clamp((T.camY - CAM_BOT) / (CAM_TOP - CAM_BOT), 0, 1);
    c.drawImage(sky(), 0, Math.round(-(1 - prog) * (SKY_H - H)));
    c.save(); c.translate(0, Math.round(H / 2 - T.camY));
    // nubes de atrás (a media altura de la torre)
    const cl = clouds(), cxo = Math.round(T0 * 0.15) % (W * 2);
    withAlpha(c, 0.55, () => { c.drawImage(cl, -cxo, base(4) - 40); c.drawImage(cl, W * 2 - cxo, base(4) - 40); });
    withAlpha(c, 0.35, () => { c.drawImage(cl, -((cxo * 2 + 300) % (W * 2)), base(6) - 70); c.drawImage(cl, W * 2 - ((cxo * 2 + 300) % (W * 2)), base(6) - 70); });
    // la isla y la torre
    c.drawImage(island(), TX - ISW / 2, -2);
    waterfall(c, T0);
    for (let i = 1; i <= 7; i++) {
      const st = floorState(i), F = FLOORS[i], spr = floorSprite(i, st, F.kind), y = base(i) - FH;
      c.drawImage(spr, TX - TW / 2 - LEDGE, y);
      drawBalcony(c, -1, i, i === 7 && st !== 'cleared'); drawBalcony(c, 1, i, i === 7 && st !== 'cleared');
      // antorchas a los lados de la ventana (encendidas si ya llegaste)
      if (st !== 'future' && st !== 'lost') for (const s of [-1, 1]) {
        const fx = TX + s * 24, fy = y + 30, fl = ((T0 >> 3) + i + (s > 0 ? 1 : 0)) % 2;
        rect(c, fx - 3, fy, 6, 6, OUTLINE); rect(c, fx - 2, fy + 1, 4, 4, '#5a4060');
        glow(c, fx, fy - 4, 10, '#ffb347', 0.35, 3);
        rect(c, fx - 2, fy - 6 - fl, 4, 6 + fl, '#ff9f45'); rect(c, fx - 1, fy - 8 - fl, 2, 4, '#ffd27a'); rect(c, fx - 1, fy - 3, 2, 2, '#fff1cf');
      }
      if (st === 'current') glow(c, TX, y + 28, 26 + Math.sin(T0 * 0.08) * 3, '#ffd27a', 0.22, 3);
    }
    // aguja y Claude (o tu bandera, si ya ganaste)
    const sp = spire(), spY = base(7) - FH - SPIRE_H;
    c.drawImage(sp, TX - TW / 2 - 2, spY - 2);
    const beaten = P === 'done' || (T.floor === 7 && (P === 'clear'));
    if (!beaten) {
      const bob = Math.sin(T0 * 0.05) * 3;
      for (let k = 0; k < 6; k++) { const a = T0 * 0.02 + k * Math.PI / 3, r = 64; rect(c, Math.round(TX + Math.cos(a) * r) - 2, Math.round(CORE_Y + Math.sin(a) * r * 0.35 + 20) - 2, 4, 4, k % 2 ? '#ffd27a' : '#f0782e'); }
      Jefe.drawIcon(c, TX, CORE_Y + bob, T0, { eye: T.floor >= 6 ? 'angry' : T.floor >= 4 ? 'focus' : 'calm' });
    } else {
      // la bandera de tu color ondea en la cima
      const fx = TX, fy = spY - 2;
      rect(c, fx - 2, fy - 54, 4, 56, OUTLINE); rect(c, fx - 1, fy - 52, 2, 54, '#e0d0a0');
      for (let x = 0; x < 34; x += 2) { const wv = Math.round(Math.sin(T0 * 0.15 - x * 0.25) * 3); rect(c, fx + 2 + x, fy - 52 + wv, 2, 20, x % 6 < 2 ? '#ff8a76' : '#e8443f'); rect(c, fx + 2 + x, fy - 34 + wv, 2, 2, '#9c1f3c'); }
    }
    // rivales en su balcón (de cara a ti) y tu luchador a la izquierda
    const fl = P === 'climb' ? T.floor + 1 : T.floor, showFoes = (P === 'floor' || P === 'intro') && FLOORS[T.floor].kind !== 'boss';
    if (showFoes) T.foes.forEach((e, k) => drawFig(c, fighterOf(e.char, e.pal, e.outfit), balX(1) + 6 - k * 18, standY(T.floor), -1, 'ground', T0 + k * 7));
    if (showFoes && T.ally) drawFig(c, fighterOf(T.ally.char, T.ally.pal, T.ally.outfit), TX - TW / 2 + 16, standY(T.floor), 1, 'ground', T0 + 3);
    const me = fighterOf(T.p.char, 0, T.p.outfit), mx = balX(-1) - 4;
    if (P === 'climb') {
      const k = clamp(T.pt / 60, 0, 1), y = lerp(standY(T.floor), standY(T.floor + 1), 1 - (1 - k) * (1 - k)) - Math.sin(k * Math.PI) * 16;
      drawFig(c, me, mx, y, 1, k < 0.95 ? 'air' : 'ground', T0);
    } else if (P === 'done') drawFig(c, me, TX - 30, standY(7), 1, 'win', T.pt);
    else drawFig(c, me, mx, standY(fl), 1, P === 'clear' ? 'win' : P === 'lost' ? 'lose' : 'ground', P === 'clear' || P === 'lost' ? T.pt : T0, P === 'lost');
    for (const d of T.dust) rect(c, Math.round(d.x) - 1, Math.round(d.y) - 1, 3, 3, '#e8dcc8', 1 - d.t / 26);
    // nubes de abajo (mar de nubes bajo la isla)
    c.drawImage(cl, -((cxo * 3) % (W * 2)), 70); c.drawImage(cl, W * 2 - ((cxo * 3) % (W * 2)), 70);
    c.restore();
    if (P === 'done') fireworks(c, T.pt);
    // el panel de la derecha
    if (P !== 'intro') drawPanel(c, T0);
    if (P === 'intro') {
      const k = Math.min(1, T.pt / 20);
      rect(c, 0, 20, W, Math.round(56 * k), '#0c0a24', 0.6);
      for (let x = -20; x < W + 20; x += 16) { const o = (T.pt * 2) % 16; rect(c, x + o, 20, 8, 2, '#ffb347', 0.9 * k); rect(c, x - o, 20 + Math.round(56 * k) - 2, 8, 2, '#ffb347', 0.9 * k); }
    }
    if (T.ask) {
      rect(c, 0, 0, W, H, '#05030c', 0.55);
      const w = 260, h = 64, x = (W - w) / 2, y = (H - h) / 2;
      rect(c, x - 2, y - 2, w + 4, h + 4, OUTLINE); rect(c, x, y, w, h, '#1a0c16', 0.95); rect(c, x, y, w, 2, '#ffb347'); rect(c, x, y + h - 2, w, 2, '#ffb347');
    }
  }
  function drawPanel(c, T0) {
    const { x, y, w, h } = PANEL, P = T.phase, F = FLOORS[Math.min(7, T.floor)];
    const accent = P === 'lost' ? '#ff6a6a' : P === 'done' || P === 'clear' ? '#ffd34a' : KIND_COL[F.kind];
    rect(c, x - 2, y - 2, w + 4, h + 4, OUTLINE); rect(c, x, y, w, h, '#120a1c', 0.9);
    rect(c, x, y, w, 2, accent); rect(c, x, y + h - 2, w, 2, accent);
    // los 7 pisos en rombos
    for (let i = 1; i <= 7; i++) {
      const dx = x + w - 10 - (7 - i) * 11, dy = y + 10, st = floorState(i);
      const col = st === 'cleared' ? '#ffd34a' : st === 'current' ? ((T0 >> 3) % 2 ? '#ffffff' : accent) : st === 'lost' ? '#ff6a6a' : '#3a2f5a';
      rect(c, dx - 3, dy - 1, 8, 4, OUTLINE); rect(c, dx - 1, dy - 3, 4, 8, OUTLINE);
      rect(c, dx - 2, dy, 6, 2, i === 7 && st === 'future' ? '#f0782e' : col); rect(c, dx, dy - 2, 2, 6, i === 7 && st === 'future' ? '#f0782e' : col);
    }
    rect(c, x + 8, y + 86, w - 16, 2, '#2a2040');
    if (P === 'floor') {
      // rivales
      let ry = y + 100;
      if (F.kind === 'boss') {
        rect(c, x + 8, ry - 2, 28, 22, OUTLINE); rect(c, x + 10, ry, 24, 18, '#2a1018');
        glow(c, x + 22, ry + 9, 9, '#ff9a4a', 0.5, 3); disc(c, x + 22, ry + 9, 6, '#f0782e'); disc(c, x + 21, ry + 8, 4, '#ffd27a');
      } else {
        for (const e of T.foes) { drawBust(c, e, x + 10, ry, 24); chip(c, x + w - 70, ry + 4, LEVEL_COL[e.level]); ry += 22; }
        if (T.ally) { drawBust(c, T.ally, x + 10, ry + 6, 24); chip(c, x + w - 70, ry + 10, '#5aa0ff'); }
      }
    }
    if (P === 'clear') {
      const L = T.tally.lines, n = Math.min(L.length, Math.floor(T.pt / TALLY_STEP));
      for (let i = 0; i < n; i++) rect(c, x + 8, y + 96 + i * 22, w - 16, 18, '#2a1a3a', 0.8);
    }
    rect(c, x + 8, y + 176, w - 16, 2, '#2a2040');
  }
  function chip(c, x, y, col) { rect(c, x - 2, y - 2, 64, 14, OUTLINE); rect(c, x, y, 60, 10, shadeHex(col, -0.55)); rect(c, x, y, 60, 2, col); }

  function renderText(X) {
    if (!T) return;
    const P = T.phase, { x, y, w } = PANEL, F = FLOORS[Math.min(7, T.floor)], blink = (uiT >> 4) % 2;
    if (P === 'intro') {
      const k = Math.min(1, T.pt / 16), pop = T.pt < 16 ? 1 + (16 - T.pt) * 0.04 : 1;
      if (k > 0.5) {
        X.text('LA TORRE', W / 2, 26, Math.round(24 * pop), (T.pt >> 3) % 2 ? '#ffd34a' : '#ffffff', 'center');
        X.text('7 pisos · sin continuar · Claude te espera en la cima', W / 2, 58, 8, '#ffe3c0', 'center');
      }
      if (T.pt > 40 && blink) X.text('ATACAR: empezar', W / 2, H - 16, 8, '#ffb347', 'center');
      return;
    }
    // números de piso en la pilastra izquierda
    for (let i = 1; i <= 7; i++) { const sy = toScr(base(i) - FH + 2); if (sy > -10 && sy < H + 10) X.text(String(i), TX, sy, 8, floorState(i) === 'future' ? '#8a80b8' : '#fff1cf', 'center'); }
    X.text('LA TORRE', x + 8, y + 7, 8, '#c9a88a');
    const tm = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
    const R = record();
    const foot = () => {
      X.text('PUNTOS', x + 8, y + 182, 8, '#c9a88a'); X.text(T.shown.toLocaleString('es'), x + w - 8, y + 182, 8, '#ffffff', 'right');
      X.text('TIEMPO', x + 8, y + 193, 8, '#c9a88a'); X.text(tm(T.time), x + w - 8, y + 193, 8, '#ffffff', 'right');
      X.text('RÉCORD', x + 8, y + 204, 8, '#c9a88a'); X.text(R ? R.score.toLocaleString('es') : '—', x + w - 8, y + 204, 8, T.newRec && blink ? '#ffd34a' : '#ffe3c0', 'right');
    };
    if (P === 'floor' || P === 'climb') {
      const fl = P === 'climb' ? T.floor + 1 : T.floor, FF = FLOORS[fl];
      X.text('PISO ' + fl, x + 8, y + 20, 24, '#ffffff');
      X.text(FF.name, x + 8, y + 46, FF.name.length > 11 ? 8 : 16, KIND_COL[FF.kind]);
      wrap(FF.sub, 22).forEach((l, k) => X.text(l, x + 8, y + 64 + k * 10, 8, '#ffe3c0'));
      if (P === 'floor') {
        X.text('RIVALES', x + 8, y + 91, 8, '#c9a88a');
        let ry = y + 100;
        if (FF.kind === 'boss') { X.text('CLAUDE', x + 42, ry + 1, 8, '#ffd27a'); X.text('6 fases · su rayo', x + 42, ry + 11, 8, '#ffe3c0'); }
        else {
          for (const e of T.foes) { X.text(CHARACTERS[e.char].name.slice(0, 9), x + 40, ry + 6, 8, '#ffffff'); X.text(LEVEL_NAMES[e.level], x + w - 32, ry + 5, 8, '#ffffff', 'center'); ry += 22; }
          if (T.ally) { X.text(CHARACTERS[T.ally.char].name.slice(0, 9), x + 40, ry + 12, 8, '#bfe0ff'); X.text('ALIADO', x + w - 32, ry + 11, 8, '#ffffff', 'center'); }
        }
        if (blink && !T.ask) X.text(FF.kind === 'boss' ? 'ATACAR: ¡A LA CIMA!' : 'ATACAR: ¡A PELEAR!', x + w / 2, y + 220, 8, '#ffb347', 'center');
      }
      foot();
      if (T.ask) {
        X.text('¿SALIR DE LA TORRE?', W / 2, H / 2 - 20, 16, '#ffb347', 'center');
        X.text('se pierde la subida', W / 2, H / 2 + 2, 8, '#ffe3c0', 'center');
        X.text('ATACAR: sí, salir   ·   ESPECIAL: no', W / 2, H / 2 + 16, 8, '#ffffff', 'center');
      } else if (P === 'floor') X.text('ESPECIAL: salir', x + w / 2, y + 234, 8, '#8a80b8', 'center');
    } else if (P === 'clear') {
      const L = T.tally.lines, n = Math.min(L.length, Math.floor(T.pt / TALLY_STEP));
      X.text(T.floor === 7 ? '¡CIMA!' : '¡PISO ' + T.floor + '!', x + 8, y + 22, 24, blink ? '#ffd34a' : '#ffffff');
      X.text(T.floor === 7 ? 'Claude cayó' : 'Superado', x + 8, y + 50, 16, '#ffd34a');
      for (let i = 0; i < n; i++) {
        const num = '+' + L[i][1].toLocaleString('es'), lab = L[i][0].replace(/[¡!]/g, '').slice(0, 20 - num.length);
        X.text(lab, x + 12, y + 101 + i * 22, 8, '#ffe3c0');
        X.text(num, x + w - 12, y + 101 + i * 22, 8, L[i][1] ? '#5ee08a' : '#8a80b8', 'right');
      }
      if (T.pt >= TALLY_STEP * (L.length + 1)) X.text('TOTAL +' + T.tally.total.toLocaleString('es'), x + w / 2, y + 220, 8, '#ffd34a', 'center');
      foot();
    } else if (P === 'lost') {
      X.text('FIN DE', x + 8, y + 22, 16, '#ff8a8a'); X.text('LA TORRE', x + 8, y + 42, 16, '#ff8a8a');
      X.text(`Caíste en el piso ${T.lostAt} de 7`, x + 8, y + 64, 8, '#ffe3c0');
      X.text('PISOS SUPERADOS', x + 8, y + 100, 8, '#c9a88a'); X.text(`${T.lostAt - 1} / 7`, x + w - 8, y + 100, 8, '#ffffff', 'right');
      X.text('CAÍDAS', x + 8, y + 114, 8, '#c9a88a'); X.text(String(T.falls), x + w - 8, y + 114, 8, '#ffffff', 'right');
      if (T.newRec) { X.text('¡NUEVO', x + w / 2, y + 134, 16, blink ? '#ffd34a' : '#ffffff', 'center'); X.text('RÉCORD!', x + w / 2, y + 152, 16, blink ? '#ffd34a' : '#ffffff', 'center'); }
      else if (R) X.text(`Récord: piso ${R.floor} · ${R.score.toLocaleString('es')}`, x + w / 2, y + 148, 8, '#8a80b8', 'center');
      if (T.pt > 60) { X.text('ATACAR: otra vez', x + w / 2, y + 220, 8, blink ? '#ffb347' : '#ffffff', 'center'); X.text('ESPECIAL: salir', x + w / 2, y + 234, 8, '#c9a88a', 'center'); }
      foot();
    } else if (P === 'done') {
      X.text('¡TORRE', x + 8, y + 22, 24, blink ? '#ffd34a' : '#ffffff'); X.text('CONQUISTADA!', x + 8, y + 48, 16, '#ffd34a');
      wrap(`${T.p.name || CHARACTERS[T.p.char].name} llegó a la cima`, 22).forEach((l, k) => X.text(l, x + 8, y + 70 + k * 10, 8, '#ffe3c0'));
      X.text('PISOS SUPERADOS', x + 8, y + 100, 8, '#c9a88a'); X.text('7 / 7', x + w - 8, y + 100, 8, '#ffffff', 'right');
      X.text('CAÍDAS', x + 8, y + 114, 8, '#c9a88a'); X.text(String(T.falls), x + w - 8, y + 114, 8, '#ffffff', 'right');
      if (T.newRec) { X.text('¡NUEVO', x + w / 2, y + 134, 16, blink ? '#ffd34a' : '#ffffff', 'center'); X.text('RÉCORD!', x + w / 2, y + 152, 16, blink ? '#ffd34a' : '#ffffff', 'center'); }
      if (T.pt > 120) X.text('ATACAR: salir', x + w / 2, y + 226, 8, blink ? '#ffb347' : '#ffffff', 'center');
      foot();
    }
  }
  const h0 = () => PANEL.h - 12;
  function wrap(str, n) { const out = []; let cur = ''; for (const w of str.split(' ')) { if ((cur + ' ' + w).trim().length > n) { out.push(cur); cur = w; } else cur = (cur + ' ' + w).trim(); } if (cur) out.push(cur); return out; }

  return { begin, step, render, renderText, fightOver, abort, song, get active() { return !!T; }, get state() { return T; },
    _test: { tally, lose, setPhase, startFloor, claudeOver, fightCfg, set floor(n) { T.floor = n; T.reached = n; rollFoes(); } } };
})();
