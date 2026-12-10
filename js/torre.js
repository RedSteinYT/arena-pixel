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
      Logros.claudeWin({ char: T.p.char, falls: T.falls, time: T.time });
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
        T.floor++; T.reached = T.floor; Logros.torreFloor(T.floor); rollFoes(); setPhase('floor'); Sfx.land(); Sfx.bell(1);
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
  // ---------------- escultor de píxeles ----------------
  // piezas con volumen (elipses, cápsulas y polígonos) con luz desde arriba a la izquierda,
  // contorno de 1 píxel y una línea oscura donde una pieza tapa a otra (como una talla de piedra)
  const LIGHT = (() => { const v = [-0.52, -0.7, 0.5], m = Math.hypot(...v); return v.map(a => a / m); })();
  function inPoly(P, x, y) { let o = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [xi, yi] = P[i], [xj, yj] = P[j]; if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) o = !o; } return o; }
  function sculpt(w, h, parts, ramp, o = {}) {
    const N = w * h, dep = new Float32Array(N).fill(-1e9), val = new Float32Array(N), pid = new Int16Array(N).fill(-1), ny_ = new Float32Array(N);
    const lx = LIGHT[0] * (o.flip ? -1 : 1), ly = LIGHT[1], lz = LIGHT[2];
    parts.forEach((p, k) => {
      let x0, y0, x1, y1;
      if (p.e) { x0 = p.e[0] - p.e[2]; x1 = p.e[0] + p.e[2]; y0 = p.e[1] - p.e[3]; y1 = p.e[1] + p.e[3]; }
      else if (p.c) { const [ax, ay, bx, by, ra, rb] = p.c, r = Math.max(ra, rb); x0 = Math.min(ax, bx) - r; x1 = Math.max(ax, bx) + r; y0 = Math.min(ay, by) - r; y1 = Math.max(ay, by) + r; }
      else { const xs = p.poly.map(q => q[0]), ys = p.poly.map(q => q[1]); x0 = Math.min(...xs); x1 = Math.max(...xs); y0 = Math.min(...ys); y1 = Math.max(...ys); }
      for (let y = Math.max(0, Math.floor(y0)); y <= Math.min(h - 1, Math.ceil(y1)); y++) for (let x = Math.max(0, Math.floor(x0)); x <= Math.min(w - 1, Math.ceil(x1)); x++) {
        const px = x + 0.5, py = y + 0.5; let nx, ny, nz, d;
        if (p.e) { const [cx, cy, rx, ry] = p.e, u = (px - cx) / rx, v = (py - cy) / ry, q = u * u + v * v; if (q > 1) continue; nz = Math.sqrt(1 - q); nx = u; ny = v; d = nz * Math.min(rx, ry); }
        else if (p.c) {
          const [ax, ay, bx, by, ra, rb] = p.c, dx = bx - ax, dy = by - ay, L2 = dx * dx + dy * dy || 1;
          const t = clamp(((px - ax) * dx + (py - ay) * dy) / L2, 0, 1), r = lerp(ra, rb, t), ox = px - ax - dx * t, oy = py - ay - dy * t, q = (ox * ox + oy * oy) / (r * r);
          if (q > 1) continue; nz = Math.sqrt(1 - q); nx = ox / r; ny = oy / r; d = nz * r;
        } else { if (!inPoly(p.poly, px, py)) continue; [nx, ny, nz] = p.n || [0, 0, 1]; d = 0; }
        d += p.z || 0;
        const i = y * w + x; if (d <= dep[i]) continue;
        dep[i] = d; pid[i] = k; ny_[i] = ny;
        val[i] = clamp(0.1 + 0.95 * Math.max(0, nx * lx + ny * ly + nz * lz) + (p.t || 0), 0, 1);
      }
    });
    const cv = mkCanvas(w, h), c = cv.getContext('2d'), n = ramp.length, idx = new Int8Array(N).fill(-1);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const i = y * w + x; if (pid[i] < 0) continue;
      let k = Math.round(Math.pow(val[i], o.gamma || 1) * (n - 1));
      if (o.rim && (y === 0 || pid[i - w] < 0) && ny_[i] < -0.25) k = Math.min(n - 1, k + 1);   // canto de arriba con luz
      for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
        const xx = x + dx, yy = y + dy; if (xx < 0 || yy < 0 || xx >= w || yy >= h) continue;
        const j = yy * w + xx; if (pid[j] >= 0 && pid[j] !== pid[i] && dep[j] > dep[i] + (o.gap || 1.4)) { k = Math.max(0, k - 2); break; }
      }
      idx[i] = k; rect(c, x, y, 1, 1, ramp[k]);
    }
    return { cv, c, pid, idx, ny: ny_, w, h };
  }

  // ---------------- la gárgola (de perfil, mirando hacia afuera, agazapada sobre su viga) ----------------
  const GW = 34, GH = 28;
  const GARG_EYE = [25, 7];                          // ojo (coordenadas del lienzo de la gárgola)
  const STONE7 = ['#100c20', '#211a36', '#3a305a', '#4a4072', '#5c5290', '#786db4', '#9a90d8'];
  const BOSS7 = ['#0a050a', '#140a12', '#2a1626', '#3a2032', '#4a2c3e', '#5e3a4e', '#7e5066'];
  function gargoyle(flip, boss) {
    const o = 1;                                     // margen para el contorno
    const P = (x, y) => [x + o, y + o];
    const parts = [
      // ala plegada detrás del lomo: membrana con bordes festoneados y los dedos del ala
      { poly: [P(9, 0.8), P(1.2, 5.8), P(3.6, 7.6), P(1.2, 12), P(4.4, 12.6), P(4.6, 17), P(8.4, 14), P(15.5, 9.5)], z: 0.2, t: -0.02, n: [-0.25, -0.35, 0.9] },
      { c: [...P(9, 0.8), ...P(1.2, 5.8), 0.9, 0.5], z: 0.9 },
      { c: [...P(9, 0.8), ...P(1.2, 12), 0.9, 0.5], z: 0.9 },
      { c: [...P(9, 0.8), ...P(4.6, 17), 0.9, 0.5], z: 0.9 },
      { c: [...P(15.5, 9.5), ...P(9, 0.8), 1.8, 1.2], z: 1.0 },
      { c: [...P(9, 0.8), ...P(11.8, 0), 1.0, 0.4], z: 1.1 },
      // cresta de púas en el lomo
      { c: [...P(10.4, 9.6), ...P(9.6, 7.6), 0.9, 0.35], z: 1.8 }, { c: [...P(13.4, 9.0), ...P(12.8, 6.9), 0.9, 0.35], z: 1.8 }, { c: [...P(16.2, 8.6), ...P(15.8, 6.6), 0.85, 0.3], z: 2.1 },
      // cola que cuelga por delante de la viga
      { c: [...P(4, 17), ...P(1.6, 22), 1.4, 1.0], z: 2 }, { c: [...P(1.6, 22), ...P(2.6, 25.4), 1.0, 0.5], z: 2 },
      // cuerpo
      { c: [...P(7.5, 14), ...P(17, 11.5), 5, 4.6], z: 1.4 },
      { c: [...P(17.5, 16), ...P(18.6, 21), 1.6, 1.2], z: 0.6, t: -0.12 },          // pata delantera del otro lado
      { e: [...P(19.6, 13.6), 3.9, 4.7], z: 2.2 },                                   // pecho
      { e: [...P(9.6, 16.2), 5.2, 5], z: 3 },                                        // muslo
      { c: [...P(8, 21), ...P(13.6, 21.2), 1.35, 1.0], z: 3.6 },                     // pie trasero
      { c: [...P(20.6, 15), ...P(22.6, 20.6), 2.1, 1.5], z: 4 },                     // pata delantera
      { e: [...P(23.8, 21), 2.7, 1.35], z: 4.2 },                                    // garra
      // cuello y cabeza
      { c: [...P(18.6, 10.6), ...P(22.6, 8), 3.4, 2.8], z: 2 },
      { e: [...P(24.2, 7.2), 3.6, 3.3], z: 2.6 },
      { c: [...P(25.5, 7.6), ...P(30.4, 8.6), 2.4, 1.6], z: 2.6 },                   // hocico
      { c: [...P(24, 11.2), ...P(29.4, 12.8), 1.5, 1.0], z: 2.4 },                   // mandíbula
      { c: [...P(22.6, 5.0), ...P(27.4, 5.7), 1.25, 0.9], z: 3.5 },                  // ceja
      { c: [...P(23, 3.9), ...P(20.4, 1.3), 1.45, 1.0], z: 3.2 },                    // cuerno, hacia atrás
      { c: [...P(20.4, 1.3), ...P(17.4, 1.7), 1.0, 0.45], z: 3.2 },
      { c: [...P(21.6, 5.6), ...P(19.4, 4.6), 0.9, 0.5], z: 3.0 },                   // oreja puntiaguda
    ];
    const S = sculpt(GW, GH, parts, boss ? BOSS7 : STONE7, { flip, gamma: 1.25, rim: true });
    const { c, pid } = S, at = (x, y) => pid[(y + o) * GW + x + o] >= 0, put = (x, y, col) => rect(c, x + o, y + o, 1, 1, col);
    // fauces abiertas: el hueco entre el hocico y la mandíbula, con colmillos
    for (let x = 25; x <= 30; x++) { let top = -1, bot = -1; for (let y = 8; y <= 13; y++) { if (at(x, y) && top < 0 && !at(x, y + 1)) top = y; if (top >= 0 && y > top && at(x, y)) { bot = y; break; } } if (top >= 0 && bot > top + 1) for (let y = top + 1; y < bot; y++) put(x, y, boss ? '#3a0810' : '#2a0814'); }
    for (const [x, y] of [[27, 10], [29, 10], [28, 11]]) if (!at(x, y) || true) put(x, y, '#e8e0cc');
    // garras sobre el borde de la viga y en el pie trasero
    for (const [x, y] of [[26, 21], [26, 22], [25, 22], [14, 21], [14, 22]]) put(x, y, boss ? '#5e3a4e' : '#9a90d8');
    // cuenca del ojo
    put(GARG_EYE[0] - 1, GARG_EYE[1] - 1, boss ? '#0a050a' : '#100c20'); put(GARG_EYE[0], GARG_EYE[1] - 1, boss ? '#0a050a' : '#100c20');
    return { cv: outlined(S.cv) };
  }

  // ---------------- los balcones ----------------
  // losa con moldura, balaustrada, poste con farol (se enciende cuando llegas a ese piso) y la gárgola debajo
  const BW = 44, SY = 22, BH = 62, NX = BW - 7;      // SY: arriba de la losa (los pies) · NX: el poste del extremo
  const balX = s => TX + s * (TW / 2 + BW / 2);       // centro de cada balcón (s = -1 izquierda, 1 derecha)
  const LAN = { x: NX + 2, y: SY - 19 };              // cristal del farol (2×4)
  const balCache = {};
  function balcony(s, i, boss) {
    const key = s + ':' + (i === 1 ? 1 : 0) + ':' + (boss ? 1 : 0);
    if (balCache[key]) return balCache[key];
    const flip = s < 0, P = boss ? BOSS7 : STONE7, cv = mkCanvas(BW, BH), c = cv.getContext('2d');
    // (se dibuja mirando a la derecha, con el muro en x = 0; el izquierdo se espeja con la luz ya corregida)
    const litL = !flip;                                // ¿la luz llega por la izquierda del sprite?
    const put = (x, y, col) => rect(c, x, y, 1, 1, col);
    const hl = (x0, w) => litL ? x0 : x0 + w - 1, sh = (x0, w) => litL ? x0 + w - 1 : x0;
    // --- la gárgola sobre su viga
    if (i !== 1) {
      const G = gargoyle(flip, boss), gy = SY + 8;
      // viga de piedra que sale del muro
      const vy = gy + 23;
      for (let x = 0; x < 30; x++) {
        const end = x >= 28;
        put(x, vy, P[end ? 4 : 5]); put(x, vy + 1, P[4]); put(x, vy + 2, P[3]); put(x, vy + 3, P[3]); put(x, vy + 4, P[2]);
        if (!end) put(x, vy + 5, P[1]);
      }
      for (const jx of [9, 20]) for (let y = vy + 2; y < vy + 5; y++) { put(jx, y, P[1]); put(jx + (litL ? 1 : -1), y, P[4]); }
      if (!boss) for (let x = 1; x < 28; x++) { const hh = hsh(x * 29 + i * 3); if (hh % 4 === 0) { put(x, vy, '#5e9a4c'); if (hh % 8 === 0) put(x, vy + 1, '#3f7a44'); } }   // musgo en la viga
      c.drawImage(G.cv, 0, gy);
    }
    // --- balaustrada (detrás de los luchadores)
    const RY = SY - 10;
    for (let x = 0; x < NX; x++) { put(x, RY, P[6]); put(x, RY + 1, P[5]); put(x, RY + 2, P[3]); }
    const prof = [4, 2, 2, 3, 4, 4, 3];
    for (const bx of [5, 11, 17, 23, 29]) prof.forEach((wd, r) => {
      const x0 = bx - (wd >> 1), y = RY + 3 + r;
      for (let x = x0; x < x0 + wd; x++) put(x, y, x === hl(x0, wd) ? P[5] : x === sh(x0, wd) && wd > 2 ? P[2] : P[4]);
    });
    // la losa
    for (let x = 0; x < BW; x++) {
      const tip = x >= BW - 1;
      if (!tip) { put(x, SY, P[6]); put(x, SY + 1, P[5]); }
      put(x, SY + 2, P[2]); put(x, SY + 3, P[4]); put(x, SY + 4, P[3]); put(x, SY + 5, P[2]);
      put(x, SY + 6, tip ? P[3] : P[5]); if (!tip) put(x, SY + 7, P[2]);
    }
    for (const jx of [13, 27]) { put(jx, SY + 3, P[1]); put(jx, SY + 4, P[1]); put(jx + (litL ? 1 : -1), SY + 3, P[5]); }
    for (let x = 2; x < BW - 2; x++) if (hsh(x * 13 + i) % 11 === 0) put(x, SY + 4, P[2]);          // desgaste
    // poste del extremo con su remate
    for (let y = SY - 12; y < SY; y++) for (let x = NX; x < NX + 6; x++) put(x, y, x === hl(NX, 6) ? P[5] : x === sh(NX, 6) ? P[2] : P[4]);
    for (let y = SY - 9; y < SY - 3; y++) { put(NX + 2, y, P[2]); put(NX + 3, y, P[3]); }          // panel hundido
    for (let x = NX - 1; x < NX + 7; x++) { put(x, SY - 14, P[6]); put(x, SY - 13, P[4]); }
    // el farol (marco de hierro; el cristal se pinta al dibujar)
    const IRON = boss ? ['#0a0408', '#2a1420', '#4a2a38'] : ['#0c0a18', '#2a2440', '#4a4468'];
    for (let x = NX + 1; x < NX + 5; x++) { put(x, SY - 15, IRON[1]); put(x, SY - 20, IRON[1]); }
    for (let y = SY - 19; y < SY - 15; y++) { put(NX + 1, y, IRON[1]); put(NX + 4, y, IRON[1]); put(NX + 2, y, '#1e1a30'); put(NX + 3, y, '#1e1a30'); }
    put(NX + 2, SY - 21, IRON[2]); put(NX + 3, SY - 21, IRON[1]); put(NX + 2, SY - 22, IRON[1]); put(NX + 3, SY - 22, IRON[1]);
    put(hl(NX + 1, 4), SY - 20, IRON[2]);
    // en el piso 1 la losa descansa en el césped: matas por delante
    if (i === 1) for (let x = 1; x < BW - 1; x += 3 + hsh(x) % 3) for (let k = 0; k < 3; k++) { const hgt = 2 + hsh(x * 7 + k) % 3; for (let y = 0; y < hgt; y++) put(x + k - 1 + (y > 1 && k === 0 ? -1 : 0), SY + 7 - y, y === hgt - 1 ? '#aee66a' : '#5aac44'); }
    return (balCache[key] = outlined(cv));
  }
  function drawBalcony(c, s, i, boss, st, T0) {
    const cv = balcony(s, i, boss), y = standY(i) - SY, x = s > 0 ? TX + TW / 2 - 2 : TX - TW / 2 + 2 - BW;
    if (s > 0) c.drawImage(cv, x, y);
    else { c.save(); c.translate(x + cv.width, y); c.scale(-1, 1); c.drawImage(cv, 0, 0); c.restore(); }
    const X = (lx, w = 1) => s > 0 ? x + lx : x + BW - lx - w;
    // farol: encendido en los pisos a los que ya llegaste
    const on = st !== 'future';
    if (on) {
      const f = Math.sin(T0 * 0.21 + i * 1.7 + s) + Math.sin(T0 * 0.53 + i) * 0.5, gc = boss ? '#ff7a3a' : '#ffb347';
      glow(c, X(LAN.x, 2) + 1, y + LAN.y + 2, 11 + f, gc, 0.26, 3);
      rect(c, X(LAN.x, 2), y + LAN.y, 2, 4, boss ? '#ff9a4a' : '#ffc860');
      rect(c, X(LAN.x, 2), y + LAN.y + 1, 2, 2, f > 0.6 ? '#ffffff' : '#fff1c0');
      rect(c, X(LAN.x, 2), y + LAN.y + 3, 2, 1, boss ? '#e0502a' : '#ff9a3a');
    } else { rect(c, X(LAN.x + (s > 0 ? 0 : 1)), y + LAN.y + 1, 1, 1, '#4a4470'); }
    // ojos de la gárgola: brillan tenues y despiertan en el piso donde estás
    if (i !== 1) {
      const cur = st === 'current', k = cur ? 0.75 + 0.25 * Math.sin(T0 * 0.12 + s) : 0.4, ec = boss ? '#ff6a2a' : '#ffd34a';
      const ex = X(GARG_EYE[0]), ey = y + SY + 8 + GARG_EYE[1];
      if (cur || boss) glow(c, ex + 0.5, ey + 0.5, 4, ec, 0.3 * k, 2);
      rect(c, ex, ey, 1, 1, ec, 0.55 + 0.45 * k);
      rect(c, X(GARG_EYE[0] - 1), ey, 1, 1, ec, 0.3 * k);
    }
  }

  // ---------------- la isla flotante ----------------
  // no es una sola roca: varios peñascos de distinto largo, apretados bajo un manto de musgo que se derrama
  // por sus bordes y baja por las grietas; enredaderas colgando, un manantial con su cascada,
  // y pedazos que se desprendieron flotando alrededor (piedras y dos islitas)
  const ISW = 300, ISH = 132, IS_TOP = 8, ISY = -2 - IS_TOP;        // ISY: y del mundo donde se dibuja el lienzo
  const GRASS = ['#143426', '#1d4a30', '#2a6436', '#3c823c', '#57a244', '#7cc452', '#a6e068', '#d2fa8e'];
  const ROCKW = ['#110b1a', '#201628', '#312336', '#453444', '#5c4754', '#755e66', '#91787a', '#b0968e', '#d0b6a6'];   // sombras malva → luz cálida
  const CRY = ['#0a1c34', '#16507e', '#2486bc', '#46bde6', '#8ae8fc', '#e2fdff'];
  // peñascos: polígono (y desde el césped), arista entre la cara con luz y la de sombra (x e inclinación)
  const BLOCKS = [
    { p: [[22, 5], [284, 5], [270, 22], [240, 40], [204, 58], [160, 66], [118, 60], [80, 46], [50, 30], [30, 18]], back: true },
    { p: [[42, 4], [92, 4], [92, 20], [88, 22], [87, 38], [80, 52], [74, 54], [70, 62], [63, 58], [58, 44], [52, 40], [46, 24]], r: 70, s: 0.14 },
    { p: [[122, 4], [168, 4], [167, 22], [163, 36], [160, 52], [153, 58], [147, 70], [141, 62], [135, 50], [128, 42], [126, 26]], r: 149, s: 0.16 },
    { p: [[198, 4], [242, 4], [241, 18], [238, 30], [230, 34], [226, 48], [218, 52], [210, 46], [206, 32], [200, 16]], r: 224, s: 0.12 },
    { p: [[264, 2], [291, 2], [290, 12], [286, 20], [278, 26], [272, 24], [268, 14]], r: 281, s: 0.1 },
    { p: [[12, 2], [51, 3], [52, 18], [48, 24], [48, 30], [40, 34], [34, 32], [28, 36], [20, 28], [16, 14]], r: 34, s: 0.1 },
    { p: [[86, 4], [129, 4], [128, 24], [124, 28], [123, 46], [116, 64], [112, 66], [106, 84], [100, 72], [96, 54], [92, 50], [89, 30]], r: 110, s: 0.09 },
    { p: [[161, 4], [206, 4], [206, 28], [202, 32], [201, 50], [194, 64], [190, 80], [184, 92], [178, 80], [176, 66], [170, 58], [166, 40], [163, 28]], r: 187, s: 0.1 },
    { p: [[234, 3], [273, 4], [272, 20], [268, 30], [262, 32], [258, 42], [250, 44], [244, 36], [238, 24]], r: 258, s: 0.12 },
  ].map(B => { const ys = B.p.map(q => q[1]); B.top = Math.min(...ys); B.bot = Math.max(...ys); return B; });
  const ISL_CRYSTALS = [            // [x, y, ángulo, largo, ancho]: escondidos en las grietas entre peñascos
    [[125, 36, 1.9, 9, 4], [128, 38, 1.35, 6, 3]],
    [[202, 40, 1.25, 9, 4], [199, 42, 1.85, 6, 3]],
    [[44, 26, 2.3, 8, 4], [47, 29, 1.7, 5, 3]],
  ];
  // pedazos que se desprendieron: [x, y, ancho, alto, vaivén, velocidad, con musgo]
  const DEBRIS = [
    [36, 50, 7, 6, 1.2, 0.040, 1], [55, 76, 9, 7, 1.5, 0.031, 1], [42, 88, 4, 3, 1.0, 0.052, 0], [80, 74, 5, 4, 1.2, 0.046, 0],
    [94, 92, 8, 6, 1.6, 0.030, 0], [128, 64, 10, 8, 1.4, 0.035, 1], [143, 80, 5, 4, 1.0, 0.050, 0], [159, 62, 4, 3, 0.8, 0.060, 0],
    [163, 88, 7, 5, 1.4, 0.041, 0], [205, 70, 9, 7, 1.5, 0.033, 1], [222, 82, 4, 4, 1.0, 0.055, 0], [233, 60, 6, 5, 1.3, 0.043, 0],
    [252, 56, 5, 4, 1.0, 0.050, 0], [19, 82, 5, 4, 1.0, 0.045, 0], [118, 90, 3, 3, 0.8, 0.065, 0], [196, 92, 3, 3, 0.8, 0.07, 0],
    [104, 91, 3, 2, 0.6, 0.08, 0], [110, 97, 2, 2, 0.6, 0.09, 0], [182, 99, 4, 3, 0.7, 0.07, 0], [145, 77, 4, 3, 0.7, 0.075, 0], [151, 83, 3, 2, 0.6, 0.085, 0],
    [68, 70, 3, 3, 0.7, 0.07, 0], [220, 59, 3, 2, 0.6, 0.08, 0], [30, 44, 3, 3, 0.7, 0.07, 0], [262, 40, 4, 3, 0.8, 0.06, 0], [112, 76, 6, 5, 1.2, 0.038, 1],
  ];
  const ISLETS = [[20, 58, 20, 11, 1.6, 0.032], [240, 72, 24, 12, 1.8, 0.027]];   // islitas: [x, y, ancho, alto, vaivén, velocidad]
  const flatTop = x => x >= 10 && x <= 258;                          // donde se apoyan la torre, los balcones y el manantial
  const mossTop = x => flatTop(x) ? 0 : x < 10 ? Math.round((10 - x) * (10 - x) / 14) : Math.max(-3, Math.round(-2.2 * Math.abs(Math.sin(x * 0.21)) - 0.6 * Math.sin(x * 0.53))) + (x > 286 ? Math.round((x - 286) * (x - 286) / 10) : 0);
  function island() {
    if (islandCv) return islandCv;
    const w = ISW, h = ISH, cv = mkCanvas(w, h), c = cv.getContext('2d'), RH = h - IS_TOP;
    const put = (x, y, col) => rect(c, x, y + IS_TOP, 1, 1, col);
    const dq = (v, x, y, n) => { const f = clamp(v, 0, n - 1.001), i0 = Math.floor(f); return f - i0 > (BAYER[y & 3][x & 3] + 0.5) / 16 ? i0 + 1 : i0; };
    // de quién es cada píxel (el último peñasco de la lista va delante)
    const own = new Int8Array(w * RH).fill(-1);
    for (let y = 0; y < RH; y++) for (let x = 0; x < w; x++) for (let b = BLOCKS.length - 1; b >= 0; b--) if (inPoly(BLOCKS[b].p, x + 0.5, y + 0.5)) { own[y * w + x] = b; break; }
    const O = (x, y) => (x < 0 || x >= w || y < 0 || y >= RH) ? -1 : own[y * w + x];
    const lit = (b, x, y) => { const B = BLOCKS[b]; return !B.back && x < B.r + (y - B.top) * B.s; };
    // grietas: caminos que bajan torcidos dentro de cada peñasco
    const crack = new Uint8Array(w * RH);
    BLOCKS.forEach((B, b) => {
      if (B.back) return;
      const n = 2 + hsh(b * 17) % 2;
      for (let k = 0; k < n; k++) {
        let x = Math.round(B.p[0][0] + 5 + hsh(b * 31 + k * 7) % Math.max(4, B.p[1][0] - B.p[0][0] - 10)), y = B.top + 8 + hsh(b * 13 + k) % 14;
        const len = 7 + hsh(b * 5 + k * 3) % 14, lean = hsh(b + k) % 2 ? 1 : -1;
        for (let i = 0; i < len; i++) { if (O(x, y) !== b) break; crack[y * w + x] = 1; y++; if (hsh(x * 7 + y * 3 + k) % 3 === 0) x += lean; }
      }
      // fracturas casi horizontales (estratos)
      for (let k = 0; k < 2; k++) {
        const fy = Math.round(B.top + (B.bot - B.top) * (0.3 + k * 0.3)) + hsh(b * 7 + k) % 4;
        for (let x = B.p[0][0]; x < B.p[1][0]; x++) { const y = fy + Math.round(Math.sin(x * 0.2 + b) * 1.2 + (x - B.p[0][0]) * 0.06); if (O(x, y) === b && hsh(x * 3 + k + b) % 5) crack[y * w + x] = 2; }
      }
    });
    // la roca
    for (let y = 0; y < RH; y++) for (let x = 0; x < w; x++) {
      const b = O(x, y); if (b < 0) continue;
      const B = BLOCKS[b], t = (y - B.top) / Math.max(1, B.bot - B.top), L = lit(b, x, y);
      let v = B.back ? 2.6 - (y / 70) * 1.4 : L ? 7.2 - t * 3.2 : 4.0 - t * 2.0;
      v += 0.5 * Math.sin(x * 0.07 + y * 0.11 + b) + 0.3 * Math.sin(x * 0.19 - y * 0.05 + b * 2);
      let k = dq(v, x, y, ROCKW.length);
      if (L && !lit(b, x + 1, y) && O(x + 1, y) === b) k = Math.min(8, k + 1);                                      // arista que coge la luz
      const lf = O(x - 1, y), lf2 = O(x - 2, y), rt = O(x + 1, y), dn = O(x, y + 1);
      if ((lf >= 0 && lf > b) || (lf2 >= 0 && lf2 > b && lf !== b)) k = Math.max(0, k - 2);                          // sombra de un peñasco de delante
      if ((rt >= 0 && rt > b) || (dn >= 0 && dn > b)) k = Math.min(k, 1);                                            // hendidura entre peñascos
      if (crack[y * w + x]) k = Math.min(k, 1); else if ((x + 1 < w && crack[y * w + x + 1] === 1 && L) || (y + 1 < RH && crack[(y + 1) * w + x] === 2)) k = Math.min(8, k + 1);
      if (y > 3 && hsh(x * 131 + y * 71) % 29 === 0) k = Math.max(0, k - 1);                                         // poros
      if (y < 9) k = Math.max(0, k - (9 - y > 4 ? 2 : 1));                                                           // sombra bajo el musgo
      let col = ROCKW[k];
      if (dn < 0 && y > 12) col = L ? '#d0786a' : '#8a4a62';                                                         // luz de atardecer por debajo
      else if (lf < 0 && y > 8) col = ROCKW[Math.min(8, k + 2)];                                                     // luz por la orilla izquierda
      put(x, y, col);
    }
    // musgo en las caras: manchas arriba, tiras que bajan por las hendiduras y matas en los salientes
    for (let y = 6; y < RH; y++) for (let x = 0; x < w; x++) {
      const b = O(x, y); if (b < 0 || BLOCKS[b].back) continue;
      const L = lit(b, x, y), cl = hsh((x >> 1) * 53 + (y >> 1) * 97 + b);
      const seam = (O(x + 1, y) > b && O(x + 1, y) >= 0) || (O(x - 1, y) >= 0 && O(x - 1, y) !== b) || crack[y * w + x];
      const pTop = Math.max(0, 0.75 - (y - 6) / 20), pSeam = y < 40 ? 0.55 : 0.25;
      if ((cl % 100) / 100 < pTop * (L ? 0.9 : 0.5) || (seam && (cl % 100) / 100 < pSeam)) put(x, y, GRASS[L ? (cl % 3 ? 4 : 5) : (cl % 2 ? 2 : 3)]);
      else if (O(x, y - 1) < 0 && y > 10 && cl % 3 === 0) put(x, y, GRASS[L ? 5 : 3]);                                // musgo en salientes
    }
    // cristales en las grietas
    const prism = (bx, by, ang, l, wd) => {
      const dx = Math.cos(ang), dy = Math.sin(ang), qx = -dy, qy = dx, lt = qx * LIGHT[0] + qy * LIGHT[1] > 0 ? 1 : -1, R = Math.ceil(l + wd);
      for (let y = Math.floor(by - R); y <= by + R; y++) for (let x = Math.floor(bx - R); x <= bx + R; x++) {
        const px = x + 0.5 - bx, py = y + 0.5 - by, t = px * dx + py * dy, s = px * qx + py * qy;
        if (t < -1 || t > l + 1) continue;
        const hw = t < l * 0.62 ? wd / 2 : wd / 2 * (l - t) / (l * 0.38);
        if (Math.abs(s) <= hw && t >= 0 && t <= l) {
          const side = Math.sign(s) * lt;
          let col = Math.abs(s) < 0.6 ? CRY[5] : side > 0 ? CRY[4] : CRY[2];
          if (Math.abs(s) > hw - 0.8) col = side > 0 ? CRY[3] : CRY[1];
          if (t < 1.5) col = CRY[1]; if (t > l - 2) col = CRY[5];
          put(x, y, col);
        } else if (Math.abs(s) <= hw + 1 && t >= -1 && t <= l + 1) put(x, y, CRY[0]);
      }
    };
    for (const cl of ISL_CRYSTALS) for (const p of cl.slice().reverse()) prism(...p);
    // el manto de musgo: matas redondas con luz, que se derraman más por las hendiduras
    const seamsX = []; BLOCKS.forEach(B => { if (!B.back) seamsX.push(B.p[0][0], B.p[1][0]); });
    const clumps = []; for (let x = 8; x < w - 6; x += 5 + hsh(x * 7) % 5) clumps.push(x);
    for (let x = 6; x < w - 4; x++) {
      const top = mossTop(x), nearSeam = seamsX.some(sx => Math.abs(sx - x) < 3);
      let bot = 6 + Math.round(2 * Math.abs(Math.sin(x * 0.15)) + (hsh(x >> 2) % 3));
      if (nearSeam) bot += 4 + hsh(x * 3) % 6;
      if (x < 16 || x > 284) bot = Math.max(bot, top + 7);
      let ck = 0; for (let k = 0; k < clumps.length; k++) if (clumps[k] <= x) ck = k;
      const c0 = clumps[ck], c1 = clumps[ck + 1] || w, cx = (c0 + c1) / 2, half = Math.max(2, (c1 - c0) / 2), u = (x - cx) / half;
      for (let y = top; y < bot; y++) {
        if (y >= 3 && O(x, y) < 0 && O(x - 1, y) < 0 && O(x + 1, y) < 0 && y > top + 4) continue;   // por fuera de la roca solo cuelga un poco
        const wv = (y - top) / Math.max(1, bot - top);
        let k = dq(6.6 - wv * 4.6 - u * 0.9, x, y, GRASS.length);
        if (Math.abs(x - c0) < 0.5 && y > top + 1) k = Math.max(0, k - 2);                              // separación entre matas
        if (y === top && hsh(x * 17) % 6 === 0) k = 7;
        put(x, y, GRASS[k]);
      }
      // flecos de hierba que cuelgan
      const fr = hsh(x * 29) % 4; for (let y = bot; y < bot + fr; y++) put(x, y, GRASS[y === bot + fr - 1 ? 1 : 2]);
    }
    // enredaderas: bajan por la roca y siguen colgando en el aire
    for (const [vx, len, ph] of [[18, 34, 0], [47, 22, 1], [63, 40, 2], [97, 52, 3], [118, 30, 4], [141, 44, 5], [177, 58, 6], [196, 36, 7], [219, 46, 8], [247, 38, 9], [270, 30, 10], [288, 24, 11]]) {
      let x = vx; const y0 = 7 + hsh(vx) % 4;
      for (let y = y0; y < y0 + len; y++) {
        x = vx + Math.round(Math.sin(y * 0.24 + ph) * 1.5);
        put(x, y, GRASS[2]);
        if ((y + ph) % 3 === 0 && y > y0 + 1) { const sd = ((y >> 1) + ph) % 2 ? 1 : -1; put(x + sd, y, GRASS[4]); put(x + sd * 2, y, GRASS[5]); put(x + sd, y - 1, GRASS[5]); }
      }
      put(x, y0 + len, GRASS[4]); put(x + 1, y0 + len, GRASS[5]); put(x, y0 + len + 1, GRASS[3]);
    }
    // matas y florecitas encima (fuera de donde se paran la torre y los balcones)
    for (let x = 3; x < w - 3; x += 3 + hsh(x * 19) % 4) {
      if (x > 34 && x < 258) continue;
      const top = mossTop(x);
      for (let k = 0; k < 3; k++) { const hgt = 2 + hsh(x * 7 + k) % 3; for (let y = 1; y <= hgt; y++) put(x + k - 1 + (y > 2 ? (k - 1) : 0), top - y, y === hgt ? GRASS[7] : GRASS[5]); }
      if (hsh(x * 23) % 3 === 0) { const fc = ['#ff8ab0', '#ffffff', '#9ad0ff', '#ffd34a'][hsh(x) % 4], fx = x + 1, fy = top - 4; put(fx, fy - 1, fc); put(fx - 1, fy, fc); put(fx + 1, fy, fc); put(fx, fy + 1, fc); put(fx, fy, '#ffd34a'); put(fx, fy + 2, GRASS[3]); }
    }
    // el manantial: un charquito arriba a la izquierda que alimenta la cascada
    for (let x = 11; x < 30; x++) { put(x, 0, x < 13 ? '#9ae0ff' : '#5ab8e8'); put(x, 1, '#2f7ec0'); if (x % 5 === 2) put(x, 0, '#e8faff'); }
    for (const [x, hgt] of [[30, 6], [32, 4], [34, 5]]) for (let y = 1; y <= hgt; y++) put(x, -y, y === hgt ? '#c8a860' : GRASS[4]);
    islandCv = outlined(cv);
    return islandCv;
  }
  // un pedazo de roca suelto (facetas con luz, borde de atardecer y a veces musgo encima)
  const bitCache = {};
  function rockBit(w, h, seed, moss) {
    const key = w + ':' + h + ':' + seed + ':' + moss; if (bitCache[key]) return bitCache[key];
    const cv = mkCanvas(w + 2, h + 2), c = cv.getContext('2d'), cx = 1 + w / 2, cy = 1 + h / 2, pts = [];
    for (let k = 0; k < 6; k++) { const a = -Math.PI / 2 + k / 6 * Math.PI * 2 + ((hsh(seed * 7 + k) % 100) / 100 - 0.5) * 0.7, rr = 0.8 + (hsh(seed * 13 + k) % 100) / 500, s = Math.sin(a); pts.push([cx + Math.cos(a) * w / 2 * rr, cy + s * h / 2 * rr * (s < 0 ? 0.8 : 1.15)]); }
    const IN = (x, y) => inPoly(pts, x + 0.5, y + 0.5);
    for (let y = 0; y < h + 2; y++) for (let x = 0; x < w + 2; x++) {
      if (!IN(x, y)) continue;
      const L = (x - cx) * 0.8 + (y - cy) * 0.5 < 0;
      let col = ROCKW[L ? (y < cy ? 7 : 6) : (y < cy ? 4 : 3)];
      if (!IN(x, y + 1)) col = L ? '#d0786a' : '#8a4a62';
      else if (!IN(x, y - 1)) col = moss ? GRASS[L ? 5 : 3] : ROCKW[L ? 8 : 5];
      else if (moss && !IN(x, y - 2) && hsh(x * 5 + seed) % 2) col = GRASS[L ? 4 : 2];
      rect(c, x, y, 1, 1, col);
    }
    return (bitCache[key] = outlined(cv));
  }
  // islita: un manto de musgo con su roca colgando y una enredadera
  function islet(w, h, seed) {
    const key = 'i' + w + ':' + h + ':' + seed; if (bitCache[key]) return bitCache[key];
    const cv = mkCanvas(w + 2, h + 8), c = cv.getContext('2d'), Y = 4;
    const poly = [[1, Y + 2], [w + 1, Y + 2], [w - 1, Y + 5], [w * 0.72, Y + h * 0.7], [w * 0.55, Y + h], [w * 0.4, Y + h * 0.78], [w * 0.22, Y + h * 0.62], [3, Y + 5]];
    for (let y = 0; y < h + 8; y++) for (let x = 0; x < w + 2; x++) {
      if (!inPoly(poly, x + 0.5, y + 0.5)) continue;
      const L = x < w * 0.5 + (y - Y) * 0.15, t = (y - Y) / h;
      let col = ROCKW[clamp(Math.round((L ? 7 : 4) - t * 2.5), 1, 8)];
      if (!inPoly(poly, x + 0.5, y + 1.5)) col = L ? '#d0786a' : '#8a4a62';
      rect(c, x, y, 1, 1, col);
    }
    for (let x = 1; x < w + 1; x++) { const bot = Y + 3 + hsh(x * 3 + seed) % 3; for (let y = Y; y < bot; y++) rect(c, x, y, 1, 1, GRASS[y === Y ? 6 : y === bot - 1 ? 2 : 4]); }
    for (let x = 2; x < w; x += 3 + hsh(x + seed) % 3) { const hgt = 1 + hsh(x * 7 + seed) % 3; for (let y = 1; y <= hgt; y++) rect(c, x, Y - y, 1, 1, y === hgt ? GRASS[7] : GRASS[5]); }
    const fx = Math.round(w * 0.6); rect(c, fx, Y - 3, 1, 1, '#ff8ab0'); rect(c, fx - 1, Y - 2, 1, 1, '#ff8ab0'); rect(c, fx + 1, Y - 2, 1, 1, '#ff8ab0'); rect(c, fx, Y - 2, 1, 1, '#ffd34a');
    for (let y = Y + 3; y < Y + h + 2; y++) rect(c, Math.round(w * 0.3 + Math.sin(y * 0.4) * 1.2), y, 1, 1, y % 3 ? GRASS[2] : GRASS[4]);
    return (bitCache[key] = outlined(cv));
  }
  function drawDebris(c, T0) {
    const y0 = ISY + IS_TOP;
    DEBRIS.forEach(([x, y, w, h, amp, sp, moss], n) => c.drawImage(rockBit(w, h, n + 3, moss), x - 1, y0 + y - 1 + Math.round(Math.sin(T0 * sp + n * 1.9) * amp)));
    ISLETS.forEach(([x, y, w, h, amp, sp], n) => c.drawImage(islet(w, h, n + 11), x - 1, y0 + y - 5 + Math.round(Math.sin(T0 * sp + n * 2.4) * amp)));
  }
  // cascada que cae del manantial por la orilla izquierda (animada)
  function waterfall(c, T0) {
    const x0 = 7, y0 = ISY + IS_TOP;                 // borde izquierdo del chorro · y del mundo del césped
    // el agua se asoma por la orilla
    for (let k = 0; k < 6; k++) rect(c, x0 + 4 - k, y0 + (k > 3 ? 1 : 0), 1, 1, k % 2 ? '#9ae0ff' : '#e8faff');
    for (let y = 1; y < 130; y++) {
      const wd = 6 + Math.min(3, (y / 34) | 0), sway = y > 16 ? Math.round(Math.sin(y * 0.06 + T0 * 0.04) * 0.7) : 0;
      const a = y < 84 ? 1 : Math.max(0, 1 - (y - 84) / 46), xx = x0 + sway - ((wd - 6) >> 1);
      for (let k = 0; k < wd; k++) {
        const s = (((y - T0 * 2.4 + hsh(k * 31 + 7) % 19) % 15) + 15) % 15;
        let col = s < 2 ? '#e8faff' : s < 6 ? '#9ae0ff' : s < 11 ? '#5ab8e8' : '#3a8ad0';
        if (k === 0) col = s < 7 ? '#c8f2ff' : '#7ad0f4'; else if (k === wd - 1) col = '#2a64a8';
        rect(c, xx + k, y0 + y, 1, 1, col, a * 0.92);
      }
      if (a > 0.3) { rect(c, xx - 1, y0 + y, 1, 1, '#0c2a50', a * 0.6); rect(c, xx + wd, y0 + y, 1, 1, '#0c2a50', a * 0.6); }
    }
    // gotitas que salpican
    for (let i = 0; i < 7; i++) { const t = (T0 * 0.7 + i * 19) % 40, sx = x0 + 3 + (i % 2 ? 1 : -1) * (2 + t * 0.12 * (1 + i % 3)), sy = y0 + 2 + t * 0.6 + t * t * 0.01; rect(c, Math.round(sx), Math.round(sy), 1, 1, '#e8faff', 0.8 * (1 - t / 40)); }
  }
  // matas de hierba delante del pie de la torre
  let tuftCv = null;
  function baseTufts() {
    if (tuftCv) return tuftCv;
    const w = TW + LEDGE * 2, cv = mkCanvas(w, 8), c = cv.getContext('2d');
    for (let x = 2; x < w - 2; x += 3 + hsh(x * 41) % 4) for (let k = 0; k < 3; k++) {
      const hgt = 2 + hsh(x * 7 + k * 3) % 4;
      for (let y = 0; y < hgt; y++) rect(c, x + k - 1 + (y > 2 ? k - 1 : 0), 7 - y, 1, 1, y === hgt - 1 ? GRASS[7] : y > 1 ? GRASS[6] : GRASS[5]);
    }
    return (tuftCv = outlined(cv));
  }
  // brillo de los cristales (pulsa) y alguna estrellita
  function crystalGlow(c, T0) {
    ISL_CRYSTALS.forEach((cl, n) => {
      const [bx, by, ang, l] = cl[0], tx = bx + Math.cos(ang) * l * 0.6, ty = ISY + IS_TOP + by + Math.sin(ang) * l * 0.6;
      glow(c, tx, ty, 12 + Math.sin(T0 * 0.05 + n * 2) * 2, '#46bde6', 0.16, 3);
      const tw = (T0 + n * 47) % 140; if (tw < 16) { const k = tw < 8 ? tw / 8 : (16 - tw) / 8, sx = Math.round(bx + Math.cos(ang) * l), sy = Math.round(ISY + IS_TOP + by + Math.sin(ang) * l); rect(c, sx - 2, sy, 5, 1, '#e2fdff', k); rect(c, sx, sy - 2, 1, 5, '#e2fdff', k); rect(c, sx, sy, 1, 1, '#ffffff'); }
    });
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
    if (i !== 1) for (let x = 6; x < w - 6; x += 12) rect(c, x, FH - 2, 6, 6, OUTLINE), rect(c, x + 2, FH - 2, 2, 4, P[2]);   // ménsulas (el piso 1 se apoya en el césped)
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
    c.drawImage(island(), TX - ISW / 2, ISY);
    crystalGlow(c, T0);
    drawDebris(c, T0);
    waterfall(c, T0);
    for (let i = 1; i <= 7; i++) {
      const st = floorState(i), F = FLOORS[i], spr = floorSprite(i, st, F.kind), y = base(i) - FH;
      c.drawImage(spr, TX - TW / 2 - LEDGE, y);
      drawBalcony(c, -1, i, i === 7 && st !== 'cleared', st, T0); drawBalcony(c, 1, i, i === 7 && st !== 'cleared', st, T0);
      if (i === 1) c.drawImage(baseTufts(), TX - TW / 2 - LEDGE, ISY + IS_TOP - 5);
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
    c.drawImage(cl, -((cxo * 3) % (W * 2)), 78); c.drawImage(cl, W * 2 - ((cxo * 3) % (W * 2)), 78);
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
    _test: { art: () => ({ island, balcony, gargoyle, rockBit, islet }), tally, lose, setPhase, startFloor, claudeOver, fightCfg, set floor(n) { T.floor = n; T.reached = n; rollFoes(); } } };
})();
