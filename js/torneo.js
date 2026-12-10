'use strict';
// ============================================================
//  TORNEO: 8 luchadores, eliminación directa (cuartos, semifinales y final).
//   · Los jugadores de verdad (hasta 4) eligen su luchador una vez; el resto hasta 8
//     son CPU al azar, todas con la misma dificultad. El cuadro se sortea.
//   · Cada pelea, en una arena al azar, con las opciones de combate de siempre.
//   · CPU contra CPU: todos votan si la ven o la simulan (empate = se simula).
//   · Abandona alguien: una CPU sigue con su luchador.
//  El anfitrión (o el único ordenador) manda; los invitados ven lo mismo (netState / remote).
// ============================================================
const Torneo = (() => {
  // ---------------- estado ----------------
  let T = null;            // el torneo de verdad (anfitrión o local)
  let R = null;            // invitado: lo último que mandó el anfitrión
  let t = 0, lastPh = -1;  // reloj de la fase en este ordenador (para las animaciones)
  const ROUND_NAMES = ['CUARTOS DE FINAL', 'SEMIFINALES', '¡LA GRAN FINAL!'];
  const DUR = { intro: 250, nextCpu: 80, vote: 600, voteRes: 80, sim: 330, advance: 110, auto: 600 };
  const PCOL = ['#ff6b5e', '#5aa0ff', '#ffd34a', '#5ee08a'];

  function shuffle(a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; }

  // humans: [{ dev, char, num, name, col, outfit?, tinyHash? }]
  function begin(humans, opts) {
    const E = humans.slice(0, 4).map((h, i) => ({ kind: 'human', dev: h.dev, num: h.num || i + 1, name: h.name || null, char: h.char,
      outfit: h.outfit || null, tinyHash: h.tinyHash || null, ruby: h.ruby, pal: i, col: PCOL[i] }));
    let k = 0;
    while (E.length < 8) {
      const char = Select.randomChar(), e = { kind: 'cpu', dev: 'cpu', num: 0, name: null, char, pal: 4 + (k++ % 2), col: null, outfit: null, tinyHash: null };
      if (CHARACTERS[char].tinyme) { e.outfit = TinyMine.code(); e.tinyHash = tinyPixelHash(TinyCode.decode(e.outfit)); }   // (la CPU TinyME lleva el del anfitrión)
      E.push(e);
    }
    shuffle(E);                                            // el cuadro, al azar
    const M = [[0, 1, 2, 3].map(i => ({ a: 2 * i, b: 2 * i + 1, w: -1 })), [0, 1].map(() => ({ a: -1, b: -1, w: -1 })), [{ a: -1, b: -1, w: -1 }]];
    T = { opts, E, M, round: 0, idx: 0, phase: 'intro', pt: 0, ph: 0, votes: {}, res: null, simW: 0, adv: null, champ: -1 };
    R = null;
    setPhase('intro');
    enter();
  }
  // la pantalla del torneo se dibuja en el lienzo (sin capas HTML encima)
  function enter() { Pointer.detach(); screen = 'torneo'; show(null); acc = 0; }
  function setPhase(p) { T.phase = p; T.pt = 0; T.ph++; }
  const cur = () => T.round < 3 ? T.M[T.round][T.idx] : null;
  const isCpu = i => T.E[i] && T.E[i].kind === 'cpu';

  // ---------------- quién vota ----------------
  function voters() {
    if (Net.isHost) return Net.roster().map(p => ({ key: p.key, label: 'J' + p.n, col: PCOL[(p.n - 1) % 4] }));
    const seen = new Set(), out = [];
    for (const e of T.E) if (e.kind === 'human' && !seen.has(e.dev)) { seen.add(e.dev); out.push({ key: e.dev, label: 'J' + e.num, col: e.col }); }
    return out;
  }
  function vote(key, v) {
    if (!T || T.phase !== 'vote' || (v !== 'watch' && v !== 'sim')) return;
    if (T.votes[key] === v) return;
    T.votes[key] = v; Sfx.join();
  }

  // ---------------- la pelea ----------------
  function fightCfg(m) {
    const ea = T.E[m.a], eb = T.E[m.b];
    let pa = ea.pal, pb = eb.pal; if (pb === pa) pb = pa === 1 ? 0 : 1;
    const pl = (e, pal, team) => {
      const p = { device: e.kind === 'cpu' ? 'cpu' : e.dev, pal, team, char: e.char, level: T.opts.level, num: e.kind === 'cpu' ? 0 : e.num };
      if (e.name) p.name = e.name;
      if (e.outfit) { p.outfit = e.outfit; p.tinyHash = e.tinyHash; }
      if (e.ruby !== undefined) p.ruby = e.ruby;                       // KO de rubí (en línea)
      return p;
    };
    const O = T.opts;
    return { teams: false, stocks: O.stocks, time: O.time || 0, mode: '1v1', tourney: true, stage: STAGE_ORDER[Math.random() * STAGE_ORDER.length | 0],
      items: O.items, ruby: O.ruby, events: O.events, players: [pl(ea, pa, 0), pl(eb, pb, 1)] };
  }
  function startMatch() { setPhase('fight'); startFight(fightCfg(cur())); }
  // se acabó la pelea (anfitrión / local): gana el lado de endSeq
  function fightOver(g) {
    if (!T || T.phase !== 'fight') return;
    const w = g.endSeq && g.endSeq.winners && g.endSeq.winners[0];
    let side = w ? g.fighters.indexOf(w) : -1;
    if (side < 0) { const r = g.result(); side = g.fighters.indexOf(r.order[0]); }
    game = null;
    resolve(side === 1 ? 1 : 0);
    enter();
  }
  // gana el lado s (0 = a, 1 = b) del combate actual
  function resolve(s) {
    const m = cur(); m.w = s;
    const win = s ? m.b : m.a;
    T.adv = { r: T.round, i: T.idx };
    if (T.round < 2) { const n = T.M[T.round + 1][T.idx >> 1]; if (T.idx & 1) n.b = win; else n.a = win; }
    else T.champ = win;
    T.idx++;
    if (T.idx >= T.M[T.round].length) { T.round++; T.idx = 0; }
    setPhase('advance');
    Sfx.remate();
  }

  // ---------------- un paso (anfitrión / local) ----------------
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
  function localVotes() {
    // cada teclado/mando de este ordenador vota por su jugador (en línea, todos los del anfitrión cuentan como él)
    for (const d of Input.devices()) {
      const v = Input.pressed(d, 'atk') ? 'watch' : Input.pressed(d, 'spc') ? 'sim' : null; if (!v) continue;
      if (Net.isHost) vote('host', v);
      else { const e = T.E.find(x => x.kind === 'human' && x.dev === d); vote(e ? e.dev : (voters()[0] || {}).key, v); }
    }
    if (clicked === 'watch' || clicked === 'sim') { const v = clicked; clicked = null; vote(Net.isHost ? 'host' : (voters()[0] || {}).key, v); }
  }
  function step() {
    Logros.tourView(Net.isClient ? R : T && { phase: T.phase, E: T.E, champ: T.champ, level: T.opts.level });   // ¡Campeón! y compañía
    if (Net.isClient) { t++; if (R && R.phase === 'champ') champSounds(t); clientInput(); return; }
    if (!T) return;
    T.pt++; t = T.pt; lastPh = T.ph;
    const P = T.phase, m = cur();
    if (P === 'intro') {
      if (T.pt >= DUR.intro || (T.pt > 30 && confirmPressed())) setPhase('next');
    } else if (P === 'next') {
      if (!m) { setPhase('champ'); return; }
      if (isCpu(m.a) && isCpu(m.b)) { if (T.pt >= DUR.nextCpu) { T.votes = {}; setPhase('vote'); Sfx.vsSwing(); } }
      else if (T.pt >= DUR.auto || (T.pt > 20 && confirmPressed())) startMatch();
    } else if (P === 'vote') {
      localVotes();
      const V = voters(); for (const k in T.votes) if (!V.some(v => v.key === k)) delete T.votes[k];
      const all = V.length && V.every(v => T.votes[v.key]);
      if (all && !T.allAt) T.allAt = T.pt;
      if (T.pt >= DUR.vote || (all && T.pt - T.allAt >= 25)) {
        let w = 0, s = 0; for (const k in T.votes) T.votes[k] === 'watch' ? w++ : s++;
        T.res = w > s ? 'watch' : 'sim'; T.allAt = 0;          // empate (o nadie votó): se simula
        setPhase('voteRes'); Sfx.bell(1);
      }
    } else if (P === 'voteRes') {
      if (T.pt >= DUR.voteRes) { if (T.res === 'watch') startMatch(); else { T.simW = Math.random() < 0.5 ? 0 : 1; setPhase('sim'); } }
    } else if (P === 'sim') {
      simSounds(T.pt);
      if (T.pt >= DUR.sim) resolve(T.simW);
    } else if (P === 'advance') {
      if (T.pt >= DUR.advance) setPhase(T.round >= 3 ? 'champ' : 'next');
    } else if (P === 'champ') {
      champSounds(T.pt);
      if (T.pt > 90 && confirmPressed()) again();
      else if (T.pt > 90 && backPressed()) exit();
    }
  }
  // sonidos de la simulación (cada ordenador con su reloj)
  function simSounds(k) {
    if (k > 20 && k < 180 && (k - 20) % 28 === 14) Sfx.clank();
    if (k === 186) Sfx.vsSwing();
    if (k === 200) Sfx.ko();
    if (k === 214) Sfx.remate();
  }
  let lastBoom = -1;
  function champSounds(k) {
    if (k === 1 || k % 240 === 120) Sfx.crowd();
    const n = Math.floor((uiFrame - 26) / FW_EVERY);        // cada fuego que explota (uno sí, uno no, para no saturar)
    if (n >= 1 && n !== lastBoom) { lastBoom = n; if (n % 2 === 0) Sfx.thunderFar(); }
  }
  // invitado: solo vota
  let myVote = null;
  function clientInput() {
    if (!R || R.phase !== 'vote' || uiLock > 0) { if (R && R.phase !== 'vote') myVote = null; return; }
    let v = null;
    for (const d of Input.devices()) { if (Input.pressed(d, 'atk')) v = 'watch'; else if (Input.pressed(d, 'spc')) v = 'sim'; }
    if (clicked === 'watch' || clicked === 'sim') { v = clicked; clicked = null; }
    if (v && v !== myVote) { myVote = v; Net.sendTVote(v); Sfx.join(); }
  }
  function again() { T = null; Sfx.join(); Select.openChars(true); }
  function exit() {
    T = null; Sfx.blip(); Pointer.detach(); Select.state.screen = null;
    if (Net.isHost) Net.showLobby(); else go('title');
  }
  // salir a mitad (pausa → SALIR): vuelta a la elección de luchadores
  function abort() { T = null; game = null; paused = false; Select.openChars(true); }
  // alguien se fue de la sala: una CPU sigue con su luchador
  function left(dev) {
    if (!T) return;
    for (const e of T.E) if (e.kind === 'human' && e.dev === dev) { e.kind = 'cpu'; e.dev = 'cpu'; e.name = null; e.left = true; }
    delete T.votes[dev];
  }

  // ---------------- lo que ven todos ----------------
  function netState() {
    if (!T) return null;
    return { E: T.E.map(e => ({ c: e.char, o: e.outfit, p: e.pal, l: e.kind === 'cpu' ? 'CPU' : 'J' + e.num, n: e.name, h: e.kind === 'human', d: e.kind === 'human' ? e.dev : null, col: e.col })),
      M: T.M.map(r => r.map(m => [m.a, m.b, m.w])), round: T.round, idx: T.idx, phase: T.phase, ph: T.ph,
      sec: T.phase === 'next' ? Math.ceil((DUR.auto - T.pt) / 60) : T.phase === 'vote' ? Math.ceil((DUR.vote - T.pt) / 60) : 0,
      votes: T.phase === 'vote' || T.phase === 'voteRes' ? T.votes : null, voters: T.phase === 'vote' || T.phase === 'voteRes' ? voters() : null,
      res: T.res, simW: T.phase === 'sim' ? T.simW : -1, adv: T.adv, champ: T.champ, level: T.opts.level };
  }
  function view() { return Net.isClient ? R : netState(); }
  // invitado: llega el estado del anfitrión
  function remote(sel) {
    if (!sel) return;
    R = sel;
    if (sel.ph !== lastPh) { lastPh = sel.ph; t = 0; }
    if (screen !== 'torneo') { Select.leaveRemote(); game = null; resultsShown = true; enter(); }
  }
  function song() { const V = view(); return V && V.phase === 'champ' ? 'campeon' : 'torneo'; }

  // ============================================================
  //  DIBUJO
  // ============================================================
  const CW = 52, CH = 40;                                  // tarjeta: marco + retrato 48×36
  const QX = [8, 420], SX = [72, 356], FX = [136, 292];
  const QY = k => 56 + k * 48;
  const SY = [80, 176], FY = 128;
  const TROPHY = { x: 240, y: 198 };
  // tarjeta (x, y) de la plaza: ronda r, combate i, lado s (0 = a, 1 = b)
  function slotRect(r, i, s) {
    if (r === 0) { const e = 2 * i + s, side = e >= 4 ? 1 : 0; return { x: QX[side], y: QY(e % 4), side }; }
    if (r === 1) { const side = i; return { x: SX[side], y: SY[s], side }; }
    return { x: FX[s], y: FY, side: s };
  }
  // punto de unión de un combate (donde se cruzan las líneas): ahí van las espadas cruzadas
  function junction(r, i) {
    if (r === 2) return { x: TROPHY.x, y: FY + CH / 2 };
    const A = slotRect(r, i, 0), B = slotRect(r, i, 1), N = r === 0 ? slotRect(1, i >> 1, i & 1) : slotRect(2, 0, i);
    const side = A.side, ex = side ? A.x : A.x + CW, nx = side ? N.x + CW : N.x;
    return { x: Math.round((ex + nx) / 2), y: Math.round((A.y + B.y) / 2 + CH / 2), ex, nx, ny: N.y + CH / 2, ay: A.y + CH / 2, by: B.y + CH / 2, side };
  }

  // ---------- retratos ----------
  const bustCache = {}, outfitCache = {};
  const tmp = mkCanvas(SPR, SPR), tc = tmp.getContext('2d');
  function outfitOf(code) { if (!code) return null; return outfitCache[code] || (outfitCache[code] = TinyCode.decode(code)); }
  function bustOf(char, pal, code) {
    const key = char + ':' + pal + ':' + (code || '');
    if (bustCache[key]) return bustCache[key];
    const ch = CHARACTERS[char]; if (!ch) return null;
    const B = ch.bust || { k: 2, y: -30, h: 18, dx: 0 };
    const f = { ch, S: Object.assign({}, BASE_STATS, ch.stats), pal: PLAYER_PALS[pal % PLAYER_PALS.length], st: 'ground', animT: 30, vx: 0, vy: 0,
      inp: { my: 0 }, dir: 1, x: OX, y: OY, flash: 0, invuln: 0, scarf: null, jumps: 1, outfit: outfitOf(code) };
    tc.clearRect(0, 0, SPR, SPR);
    try { renderFighter(tc, f, 0); } catch (e) {}
    const h = B.h, w = Math.round(h * 4 / 3), out = mkCanvas(w * B.k, h * B.k), oc = out.getContext('2d');
    oc.imageSmoothingEnabled = false;
    oc.drawImage(tmp, OX - w / 2 + (B.dx || 0), OY + B.y, w, h, 0, 0, w * B.k, h * B.k);
    return (bustCache[key] = out);
  }
  // en gris (eliminado)
  const greyCache = {};
  function greyOf(src, key) {
    if (greyCache[key]) return greyCache[key];
    const o = mkCanvas(src.width, src.height), x = o.getContext('2d'); x.drawImage(src, 0, 0);
    const d = x.getImageData(0, 0, o.width, o.height), D = d.data;
    for (let i = 0; i < D.length; i += 4) { const v = (D[i] * 0.3 + D[i + 1] * 0.59 + D[i + 2] * 0.11) * 0.55 + 18; D[i] = v * 0.9; D[i + 1] = v * 0.85; D[i + 2] = v * 1.15; }
    x.putImageData(d, 0, 0);
    return (greyCache[key] = o);
  }

  // ---------- el trofeo (procedural, píxel a píxel, con contorno) ----------
  const trophyCache = {};
  const GOLD = ['#7a3c10', '#b0601a', '#e0901e', '#ffc23a', '#ffe27a', '#fffbe0'];
  function trophySprite(s) {
    if (trophyCache[s]) return trophyCache[s];
    const Wd = 34 * s, Hd = 34 * s, cv = mkCanvas(Wd + 2, Hd + 2), c = cv.getContext('2d');
    const cx = Wd / 2 + 1, top = 2;
    const shade = (u, v, x, y) => sceneDither(GOLD, clamp(0.62 - u * 0.42 + v, 0, 0.999), x, y);
    // copa
    const rb = 10 * s, hb = 13 * s;
    for (let yy = 0; yy <= hb; yy++) {
      const k = yy / hb, hw = Math.max(2 * s, Math.round(rb * Math.sqrt(Math.max(0, 1 - k * k * 0.92))));
      for (let x = -hw; x <= hw; x++) {
        const u = x / hw, hi = Math.abs(u + 0.5) < 0.12 ? 0.3 : 0;
        c.fillStyle = shade(u, hi + (1 - k) * 0.12, cx + x, top + yy); c.fillRect(cx + x, top + 2 * s + yy, 1, 1);
      }
    }
    // borde de arriba (la boca de la copa, más oscura dentro)
    for (let x = -rb - 1; x <= rb + 1; x++) { c.fillStyle = GOLD[5]; c.fillRect(cx + x, top + 2 * s - 1, 1, 1); }
    for (let yy = 0; yy < 2 * s; yy++) for (let x = -rb + 1; x <= rb - 1; x++) {
      const u = x / rb, inside = yy < 2 * s - 1;
      c.fillStyle = inside ? sceneDither(['#3a1a06', '#6a3410', '#9a5216'], 0.5 + u * 0.4, cx + x, yy) : GOLD[4];
      c.fillRect(cx + x, top + yy + 1, 1, 1);
    }
    // asas
    for (const sd of [-1, 1]) {
      const hx = cx + sd * (rb + 2 * s), hy = top + 2 * s + 5 * s, r = 4 * s;
      for (let a = -Math.PI / 2; a <= Math.PI / 2; a += 0.03) {
        for (let th = 0; th < Math.max(2, 2 * s); th++) {
          const x = Math.round(hx + sd * Math.cos(a) * (r - th) - sd * 2 * s), y = Math.round(hy + Math.sin(a) * (r - th));
          c.fillStyle = th === 0 ? GOLD[sd < 0 ? 4 : 2] : GOLD[3]; c.fillRect(x, y, 1, 1);
        }
      }
    }
    // rubí en el centro (el rubí del juego)
    const gy = top + 2 * s + Math.round(hb * 0.42), gr = 2 * s + 1;
    for (let y = -gr; y <= gr; y++) for (let x = -gr; x <= gr; x++) {
      if (Math.abs(x) + Math.abs(y) > gr) continue;
      const col = Math.abs(x) + Math.abs(y) === gr ? '#7a0a26' : (x < 0 && y < 0) ? '#ffc0d0' : (x + y < 1) ? '#ff4a6a' : '#c41a44';
      c.fillStyle = col; c.fillRect(cx + x, gy + y, 1, 1);
    }
    // tallo con nudo
    const st0 = top + 2 * s + hb, stH = 6 * s;
    for (let yy = 0; yy < stH; yy++) {
      const hw = yy > stH * 0.35 && yy < stH * 0.65 ? 2 * s : Math.max(1, s);
      for (let x = -hw; x <= hw; x++) { c.fillStyle = shade(x / (hw + 0.5), 0, cx + x, yy); c.fillRect(cx + x, st0 + yy, 1, 1); }
    }
    // base: placa dorada y pedestal oscuro con filo de oro
    const b0 = st0 + stH, pw = 7 * s, bh = 2 * s;
    for (let yy = 0; yy < bh; yy++) for (let x = -pw; x <= pw; x++) { c.fillStyle = shade(x / pw, yy === 0 ? 0.25 : 0, cx + x, yy); c.fillRect(cx + x, b0 + yy, 1, 1); }
    const qw = 9 * s, qh = 5 * s;
    for (let yy = 0; yy < qh; yy++) for (let x = -qw; x <= qw; x++) {
      const edge = yy === 0 || yy === qh - 1;
      c.fillStyle = edge ? GOLD[3] : sceneDither(['#1a1030', '#2e1f52', '#4a3480'], 0.6 - x / qw * 0.35, cx + x, yy); c.fillRect(cx + x, b0 + bh + yy, 1, 1);
    }
    const out = outlined(cv);
    out.base = b0 + bh + qh;                               // y de la base (desde arriba del sprite)
    return (trophyCache[s] = out);
  }
  // dibuja el trofeo con la base en (x, baseY), con destello que lo recorre
  function drawTrophy(c, x, baseY, s, T0, glowA = 0.35) {
    const sp = trophySprite(s), x0 = Math.round(x - sp.width / 2), y0 = Math.round(baseY - sp.base);
    if (glowA > 0) glow(c, x, y0 + 12 * s, 22 * s, '#ffd34a', glowA * (0.8 + 0.2 * Math.sin(T0 * 0.06)), 5);
    c.drawImage(sp, x0, y0);
    // destello: una estrella de 4 puntas que pasa por la copa
    const k = (T0 % 150) / 150;
    if (k < 0.35) {
      const gx = Math.round(x - 8 * s + k / 0.35 * 14 * s), gy = Math.round(y0 + 6 * s + k / 0.35 * 6 * s), L = Math.round(2 + 2 * s * Math.sin(k / 0.35 * Math.PI));
      rect(c, gx - L, gy, L * 2 + 1, 1, '#ffffff'); rect(c, gx, gy - L, 1, L * 2 + 1, '#ffffff');
    }
  }

  // ---------- fondo: noche de gala, focos, gradas ----------
  let bgC = null;
  function background() {
    if (bgC) return bgC;
    bgC = mkCanvas(W, H); const c = bgC.getContext('2d');
    const sky = ['#05031a', '#0c0726', '#160b36', '#22104a', '#2e1458'];
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const v = clamp(0.15 + (1 - Math.abs(x - W / 2) / (W / 2)) * 0.55 - Math.abs(y - 140) / 260, 0, 0.999);
      c.fillStyle = sceneDither(sky, v, x, y); c.fillRect(x, y, 1, 1);
    }
    // estrellas
    const r = rng(77);
    for (let i = 0; i < 90; i++) px(c, r() * W | 0, r() * 120 | 0, r() < 0.2 ? '#fff6c8' : '#8a7ac8');
    // estandartes colgando a los lados (rojo y oro)
    for (const bx of [24, W - 40]) {
      for (let y = 0; y < 44; y++) for (let x = 0; x < 16; x++) {
        const tip = y > 36 && Math.abs(x - 7.5) < (y - 36); if (tip) continue;
        const edge = x === 0 || x === 15;
        c.fillStyle = edge ? '#ffc23a' : sceneDither(['#5a0a1e', '#8a1430', '#c42040'], 0.75 - x / 30, bx + x, y); c.fillRect(bx + x, y, 1, 1);
      }
      // estrella dorada del estandarte
      for (const [dx, dy] of [[7, 14], [8, 14], [6, 15], [7, 15], [8, 15], [9, 15], [7, 16], [8, 16], [7, 13], [8, 13], [5, 15], [10, 15]]) px(c, bx + dx, dy, '#ffd34a');
      rect(c, bx - 2, 0, 20, 2, '#ffc23a'); rect(c, bx - 2, 2, 20, 1, '#7a3c10');
    }
    // gradas: tres filas de cabezas
    for (let row = 0; row < 3; row++) {
      const y0 = 236 + row * 10, cols = ['#160a2e', '#1d0e3a', '#251248'][row];
      rect(c, 0, y0 + 4, W, H - y0, cols);
      for (let x = (row % 2) * 4; x < W; x += 8) { disc(c, x + 3, y0 + 3, 3, cols); rect(c, x, y0 + 5, 7, 6, cols); }
    }
    rect(c, 0, 234, W, 1, '#3a1c66');
    return bgC;
  }
  function drawStage(c, T0) {
    c.drawImage(background(), 0, 0);
    // rayos dorados girando detrás del trofeo
    c.save(); c.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 14; i++) {
      const a = i / 14 * Math.PI * 2 + T0 * 0.004, a2 = a + 0.1, L = 260;
      c.fillStyle = 'rgba(255,190,60,0.045)';
      c.beginPath(); c.moveTo(TROPHY.x, 150); c.lineTo(TROPHY.x + Math.cos(a) * L, 150 + Math.sin(a) * L); c.lineTo(TROPHY.x + Math.cos(a2) * L, 150 + Math.sin(a2) * L); c.closePath(); c.fill();
    }
    // focos desde las gradas, barriendo
    for (const sd of [-1, 1]) {
      const ox = sd < 0 ? 30 : W - 30, ang = -Math.PI / 2 + sd * (0.35 + 0.25 * Math.sin(T0 * 0.013 + (sd > 0 ? 1.7 : 0)));
      c.fillStyle = 'rgba(200,180,255,0.06)';
      c.beginPath(); c.moveTo(ox, 250); c.lineTo(ox + Math.cos(ang - 0.09) * 320, 250 + Math.sin(ang - 0.09) * 320); c.lineTo(ox + Math.cos(ang + 0.09) * 320, 250 + Math.sin(ang + 0.09) * 320); c.closePath(); c.fill();
    }
    c.restore();
    // brasas doradas subiendo desde las gradas
    for (let i = 0; i < 26; i++) {
      const sp = 0.25 + (i % 5) * 0.08, yy = H - ((T0 * sp + i * 53) % (H + 20)), xx = (i * 89 + Math.sin((T0 + i * 40) * 0.02) * 10 + W) % W;
      const a = clamp(yy / H, 0, 1) * 0.8;
      if (a > 0.05) { px(c, Math.round(xx), Math.round(yy), i % 3 ? '#ffc23a' : '#fff3b0', a); if (i % 4 === 0) glow(c, xx, yy, 3, '#ffb03a', a * 0.4, 2); }
    }
    // flashes de cámara en las gradas
    for (let i = 0; i < 5; i++) {
      const s = (Math.floor(T0 / 7) * 31 + i * 97) % 997, x = (s * 13) % W, y = 238 + (s % 26);
      if ((s + T0) % 5 === 0) { px(c, x, y, '#ffffff'); px(c, x + 1, y, '#fff6c8', 0.6); px(c, x, y - 1, '#fff6c8', 0.6); }
    }
  }

  // ---------- líneas del cuadro ----------
  const DIM = '#3a2a6a', LIT = '#ffd34a';
  // las líneas se juntan y se dibujan en dos pasadas (primero todos los contornos, después todos los
  // colores) para que en las esquinas y uniones el contorno de un tramo no corte al otro
  let segs = [];
  function hl(c, x0, x1, y, col) { const a = Math.min(x0, x1), b = Math.max(x0, x1); segs.push([a, y, b - a + 2, 2, col]); }
  function vl(c, x, y0, y1, col) { const a = Math.min(y0, y1), b = Math.max(y0, y1); segs.push([x, a, 2, b - a + 2, col]); }
  function flushLines(c) {
    for (const [x, y, w, h] of segs) rect(c, x - 1, y - 1, w + 2, h + 2, OUTLINE);
    for (const [x, y, w, h, col] of segs) if (col === DIM) rect(c, x, y, w, h, col);
    for (const [x, y, w, h, col] of segs) if (col !== DIM) { rect(c, x, y, w, h, col); if (w > h) rect(c, x, y, w, 1, '#fff3b0'); else rect(c, x, y, 1, h, '#fff3b0'); }
    segs = [];
  }
  // un tramo encendido a medias (la chispa que avanza): de (x0,y0) a (x1,y1) en "L" (primero horizontal)
  function drawLines(c, V, T0) {
    const M = V.M, adv = V.phase === 'advance' ? V.adv : null, k = adv ? clamp(t / 40, 0, 1) : 1;
    segs = []; let spark = null;
    for (let r = 0; r < 3; r++) for (let i = 0; i < M[r].length; i++) {
      const [a, b, w] = M[r][i], J = junction(r, i), isAdv = adv && adv.r === r && adv.i === i;
      const lit = s => w === s && (!isAdv || k > 0);
      if (r === 2) {                                         // final: de cada finalista al trofeo
        for (const s of [0, 1]) {
          const R0 = slotRect(2, 0, s), x0 = s ? R0.x : R0.x + CW, x1 = s ? TROPHY.x + 18 : TROPHY.x - 18;
          hl(c, x0, x1, J.y, DIM);
          if (lit(s)) { const xe = Math.round(x0 + (x1 - x0) * (isAdv ? k : 1)); hl(c, x0, xe, J.y, LIT); }
        }
        continue;
      }
      // de cada tarjeta a la unión, y de la unión a la siguiente ronda
      for (const s of [0, 1]) {
        const y = s ? J.by : J.ay;
        hl(c, J.ex, J.x, y, DIM); vl(c, J.x, y, J.y + 0, DIM);
      }
      hl(c, J.x, J.nx, J.ny, DIM); vl(c, J.x, J.y, J.ny, DIM);
      if (w >= 0) {
        const y = w ? J.by : J.ay;
        // tramo 1: tarjeta → unión (0..0.5), tramo 2: unión → siguiente (0.5..1)
        const k1 = isAdv ? clamp(k * 2, 0, 1) : 1, k2 = isAdv ? clamp(k * 2 - 1, 0, 1) : 1;
        const xm = Math.round(J.ex + (J.x - J.ex) * k1); hl(c, J.ex, xm, y, LIT);
        if (k1 >= 1) vl(c, J.x, y, Math.round(y + (J.ny - y) * k2), LIT);
        if (k2 >= 1) hl(c, J.x, J.nx, J.ny, LIT);
        if (isAdv && k < 1) {                                  // chispa en la punta
          const sx = k1 < 1 ? xm : J.x, sy = k1 < 1 ? y : Math.round(y + (J.ny - y) * k2);
          spark = [sx, sy];
        }
      }
    }
    flushLines(c);
    if (spark) { const [sx, sy] = spark; glow(c, sx + 1, sy + 1, 8, '#fff3b0', 0.6, 3); rect(c, sx - 1, sy - 1, 4, 4, '#ffffff'); }
  }

  // ---------- tarjetas ----------
  function lostAt(V, e) {                                    // ¿perdió algún combate?
    for (const r of V.M) for (const [a, b, w] of r) if (w >= 0 && (w ? a : b) === e) return true;
    return false;
  }
  function card(c, x, y, e, V, T0, opt = {}) {
    const E = e >= 0 ? V.E[e] : null;
    const out = E && lostAt(V, e) && !(opt.adv);
    const pc = E ? (E.col || PLAYER_PALS[E.p % PLAYER_PALS.length].main) : '#4a3a7a';
    // marco
    rect(c, x - 1, y - 1, CW + 2, CH + 2, OUTLINE);
    if (opt.hot) glow(c, x + CW / 2, y + CH / 2, 34, '#ffb03a', 0.28 + 0.12 * Math.sin(T0 * 0.15), 4);
    const fr = out ? '#3a3450' : opt.hot ? (((T0 >> 3) & 1) ? '#fff3b0' : '#ffd34a') : E ? '#c9a24a' : '#3a2a6a';
    rect(c, x, y, CW, CH, fr);
    if (!out && E) { rect(c, x, y, CW, 1, '#fff3b0'); rect(c, x, y, 1, CH, '#ffe27a'); rect(c, x, y + CH - 1, CW, 1, '#7a3c10'); rect(c, x + CW - 1, y, 1, CH, '#9a5216'); }
    for (let yy = 0; yy < CH - 4; yy++) for (let xx = 0; xx < CW - 4; xx++) {
      const v = 0.25 + (1 - yy / CH) * 0.45;
      c.fillStyle = sceneDither(out ? ['#141020', '#1e1830', '#2a2440'] : E ? ['#0e0820', shadeHex(pc, -0.55), shadeHex(pc, -0.3)] : ['#0b0820', '#160f30', '#20163f'], v, x + 2 + xx, y + 2 + yy);
      c.fillRect(x + 2 + xx, y + 2 + yy, 1, 1);
    }
    if (!E) {                                                // plaza por decidir
      const bob = Math.round(Math.sin(T0 * 0.08 + x) * 1.5);
      c.font = '16px "Press Start 2P"'; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillStyle = OUTLINE; c.fillText('?', x + CW / 2 + 1, y + CH / 2 + 2 + bob);
      c.fillStyle = '#6c4fd0'; c.fillText('?', x + CW / 2, y + CH / 2 + 1 + bob);
      c.textAlign = 'left'; c.textBaseline = 'alphabetic';
      return;
    }
    let char = E.c, flash = 0;
    if (opt.spin != null) { if (opt.spin > 0) { const L = CHAR_ORDER; char = L[(Math.floor(T0 / 4) + e * 3) % L.length]; if (CHARACTERS[char].tinyme) char = 'tinyme_pillo'; } flash = opt.flash || 0; }
    const b = bustOf(char, E.p, opt.spin > 0 ? null : E.o);
    if (b) {
      const src = out ? greyOf(b, char + E.p + (E.o || '')) : b;
      const bx = x + 2 + Math.round((CW - 4 - b.width) / 2), by = y + 2 + (CH - 4 - b.height);
      c.save(); c.beginPath(); c.rect(x + 2, y + 2, CW - 4, CH - 4); c.clip();
      if (E && opt.mirror) { c.translate(bx * 2 + b.width, 0); c.scale(-1, 1); }
      c.drawImage(src, bx, by);
      c.restore();
    }
    if (!out) {                                              // destello que cruza la tarjeta de vez en cuando
      const sw = ((T0 + x * 3 + y * 5) % 240) - 40;
      if (sw >= 0 && sw < 60) { c.save(); c.beginPath(); c.rect(x + 2, y + 2, CW - 4, CH - 4); c.clip();
        for (let i = 0; i < 3; i++) withAlpha(c, 0.22 - i * 0.06, () => pline(c, x + sw - 10 + i * 2, y + CH, x + sw + 4 + i * 2, y, 1, '#ffffff')); c.restore(); }
    }
    for (const [rx, ry] of [[x + 1, y + 1], [x + CW - 2, y + 1], [x + 1, y + CH - 2], [x + CW - 2, y + CH - 2]]) px(c, rx, ry, out ? '#5a5470' : '#fff6c8');
    if (flash > 0) rect(c, x, y, CW, CH, '#ffffff', flash);
    if (out) {                                               // eliminado: una X roja
      for (let i = 0; i < CH - 8; i++) {
        const u = i / (CH - 8), xa = Math.round(x + 6 + u * (CW - 12)), xb = Math.round(x + CW - 6 - u * (CW - 12)), yy = y + 4 + i;
        rect(c, xa - 1, yy, 3, 1, '#5a0a1e'); rect(c, xb - 1, yy, 3, 1, '#5a0a1e');
        rect(c, xa, yy, 1, 1, '#ff4a6a'); rect(c, xb, yy, 1, 1, '#ff4a6a');
      }
    }
  }
  function shadeHex(h, k) { const [r, g, b] = hexRgb(h); const f = v => clamp(Math.round(k < 0 ? v * (1 + k) : v + (255 - v) * k), 0, 255); return '#' + [f(r), f(g), f(b)].map(v => v.toString(16).padStart(2, '0')).join(''); }
  // espadas cruzadas (combate siguiente)
  function swords(c, x, y, T0) {
    const p = (T0 >> 4) & 1;
    glow(c, x, y, 12 + p * 2, '#ff5a3a', 0.5, 3);
    // dos espadas cruzadas (cada píxel = 2×2), la de atrás primero
    for (const dir of [1, -1]) {
      const P = (xx, yy, col) => rect(c, x + (xx - x) * 2, y + (yy - y) * 2, 2, 2, col);
      swordPx(P, x - dir * 3, y + 3, dir, 1, 6);
    }
  }


  // ---------- pantalla del cuadro ----------
  function render(c) {
    const V = view(); c.imageSmoothingEnabled = false;
    rect(c, 0, 0, W, H, OUTLINE);
    if (!V) return;
    if (V.phase === 'champ') return renderChamp(c, V);
    const T0 = uiFrame;
    drawStage(c, T0);
    const intro = V.phase === 'intro';
    // el trofeo en el centro (sube al principio)
    const ty = intro ? Math.round(TROPHY.y + (1 - clamp((t - 10) / 40, 0, 1)) ** 3 * 120) : TROPHY.y;
    drawTrophy(c, TROPHY.x, ty, 2, T0, 0.3);
    // líneas (en la intro se van dibujando al final)
    if (!intro || t > 190) withAlpha(c, intro ? clamp((t - 190) / 30, 0, 1) : 1, () => drawLines(c, V, T0));
    // tarjetas
    const curM = V.round < 3 ? V.M[V.round][V.idx] : null, hotIdx = (V.phase === 'next' || V.phase === 'vote' || V.phase === 'voteRes') && curM;
    const adv = V.phase === 'advance' ? V.adv : null;
    for (let r = 0; r < 3; r++) for (let i = 0; i < V.M[r].length; i++) for (const s of [0, 1]) {
      const m = V.M[r][i], e = s ? m[1] : m[0], P = slotRect(r, i, s);
      let opt = {};
      if (intro) {
        if (r > 0) { if (t < 200) continue; }
        else {
          const ent = 2 * i + s, lockAt = 70 + ent * 14, inAt = 8 + ent * 6;
          if (t < inAt) continue;
          const slide = clamp((t - inAt) / 16, 0, 1), dx = Math.round((1 - (1 - (1 - slide) ** 3)) * (P.side ? 80 : -80));
          opt = { spin: t < lockAt ? 1 : 0, flash: t >= lockAt ? clamp(1 - (t - lockAt) / 10, 0, 1) : 0 };
          card(c, P.x + dx, P.y, e, V, T0, Object.assign(opt, { mirror: P.side === 1 }));
          continue;
        }
      }
      // en el avance: la plaza nueva aparece cuando llega la chispa
      if (adv && r === adv.r + 1 && i === adv.i >> 1 && s === (adv.i & 1) && t < 40) { card(c, P.x, P.y, -1, V, T0); continue; }
      if (adv && adv.r === 2 && r === 2) opt.adv = true;
      opt.hot = hotIdx && r === V.round && i === V.idx;
      if (adv && r === adv.r + 1 && i === adv.i >> 1 && s === (adv.i & 1)) opt.flash = clamp(1 - (t - 40) / 14, 0, 1), opt.spin = 0;
      opt.mirror = P.side === 1;
      card(c, P.x, P.y, e, V, T0, opt);
    }
    if (hotIdx && V.phase === 'next') { const J = junction(V.round, V.idx); swords(c, J.x, J.y, T0); }
    // franja de abajo
    rect(c, 0, 244, W, 26, '#0a0620', 0.82); rect(c, 0, 244, W, 1, '#ffc23a'); rect(c, 0, 245, W, 1, '#7a3c10');
    // ventanas
    if (V.phase === 'vote' || V.phase === 'voteRes') renderVote(c, V, T0);
    if (V.phase === 'sim') renderSim(c, V, T0);
    if (intro && t < 18) rect(c, 0, 0, W, H, '#ffffff', 1 - t / 18);
  }

  // ---------- votación ----------
  const VB = { x: 116, y: 66, w: 248, h: 130 };
  function renderVote(c, V, T0) {
    const m = V.M[V.round][V.idx];
    panel(c, VB.x, VB.y, VB.w, VB.h);
    const bA = bustOf(V.E[m[0]].c, V.E[m[0]].p, V.E[m[0]].o), bB = bustOf(V.E[m[1]].c, V.E[m[1]].p, V.E[m[1]].o);
    if (bA) c.drawImage(bA, VB.x + 12, VB.y + 20);
    if (bB) { c.save(); c.translate(VB.x + VB.w - 12, VB.y + 20); c.scale(-1, 1); c.drawImage(bB, 0, 0); c.restore(); }
    // botones
    for (const [k, bx] of [['watch', VB.x + 12], ['sim', VB.x + VB.w / 2 + 4]]) {
      const win = V.phase === 'voteRes' && V.res === k, lose = V.phase === 'voteRes' && V.res !== k;
      const col = k === 'watch' ? '#ff5a3a' : '#43c6f0';
      rect(c, bx - 1, VB.y + 63, VB.w / 2 - 15, 26, OUTLINE);
      rect(c, bx, VB.y + 64, VB.w / 2 - 17, 24, lose ? '#2a2440' : win && (T0 >> 3) & 1 ? '#ffffff' : col);
      rect(c, bx + 1, VB.y + 65, VB.w / 2 - 19, 22, lose ? '#1a1530' : shadeHex(col, -0.45));
      // sellos de voto
      let n = 0;
      for (const v of V.voters || []) if (V.votes && V.votes[v.key] === k) {
        const sx = bx + 4 + n * 26, sy = VB.y + 91; n++;
        rect(c, sx - 1, sy - 1, 24, 13, OUTLINE); rect(c, sx, sy, 22, 11, v.col); rect(c, sx, sy, 22, 1, '#ffffff', 0.5); rect(c, sx, sy + 10, 22, 1, OUTLINE, 0.4);
      }
    }
    // cuenta atrás
    if (V.phase === 'vote') { const k = clamp(1 - t / DUR.vote, 0, 1); rect(c, VB.x + 8, VB.y + VB.h - 7, VB.w - 16, 3, '#2a1458'); rect(c, VB.x + 8, VB.y + VB.h - 7, Math.round((VB.w - 16) * k), 3, k < 0.3 && (T0 >> 3) & 1 ? '#ff5a3a' : '#ffd34a'); }
  }
  function panel(c, x, y, w, h) {
    rect(c, x - 2, y - 2, w + 4, h + 4, OUTLINE);
    rect(c, x - 1, y - 1, w + 2, h + 2, '#ffc23a');
    for (let yy = 0; yy < h; yy++) { c.fillStyle = sceneDither(['#0a0620', '#140c34', '#1e1248'], 0.2 + (1 - yy / h) * 0.6, x, y + yy); c.fillRect(x, y + yy, w, 1); }
    rect(c, x, y, w, 14, '#2a1458'); rect(c, x, y + 14, w, 1, '#ffc23a');
  }

  // ---------- simulación: dos cabezas chocando espadas ----------
  const SB = { x: 130, y: 72, w: 220, h: 112 };
  function sword(c, x, y, dir, ang) {                       // ang 0 = horizontal, 1 = diagonal hacia arriba (cada píxel = 2×2)
    const z = 2, P = (xx, yy, col) => rect(c, x + (xx - x) * z, y + (yy - y) * z, z, z, col);
    swordPx(P, x, y, dir, ang);
  }
  function swordPx(P, x, y, dir, ang, len = 12) {
    // contorno, hoja (con filo claro y lomo azulado) y punta
    for (let i = 0; i < len; i++) {
      const xx = x + dir * i, yy = ang ? y - i : y;
      if (ang) { P(xx, yy - 1, OUTLINE); P(xx + dir, yy, OUTLINE); P(xx - dir, yy, OUTLINE); P(xx, yy + 1, OUTLINE); }
      else { P(xx, yy - 1, OUTLINE); P(xx, yy + 1, OUTLINE); }
    }
    P(x + dir * len, ang ? y - len : y, OUTLINE);
    for (let i = 0; i < len; i++) {
      const xx = x + dir * i, yy = ang ? y - i : y;
      P(xx, yy, i > len - 3 ? '#ffffff' : i % 4 === 1 ? '#ffffff' : '#c8d8f0');
    }
    // guarda dorada y empuñadura
    if (ang) { for (let k = -2; k <= 2; k++) P(x + k * dir, y + k, k ? '#ffc23a' : '#fff3b0'); P(x - dir, y + 1, '#ffc23a'); P(x - dir * 2, y + 2, '#7a3c10'); P(x - dir * 3, y + 3, '#7a3c10'); P(x - dir * 4, y + 4, '#ffd34a'); }
    else { for (let k = -2; k <= 2; k++) P(x, y + k, k ? '#ffc23a' : '#fff3b0'); P(x - dir, y, '#7a3c10'); P(x - dir * 2, y, '#7a3c10'); P(x - dir * 3, y, '#ffd34a'); }
  }
  function renderSim(c, V, T0) {
    const m = V.M[V.round][V.idx], k = t;
    panel(c, SB.x, SB.y, SB.w, SB.h);
    const inner = { x: SB.x + 4, y: SB.y + 18, w: SB.w - 8, h: SB.h - 22 };
    c.save(); c.beginPath(); c.rect(inner.x, inner.y, inner.w, inner.h); c.clip();
    for (let yy = 0; yy < inner.h; yy++) { c.fillStyle = sceneDither(['#05031a', '#120a30', '#2a1458'], yy / inner.h, inner.x, inner.y + yy); c.fillRect(inner.x, inner.y + yy, inner.w, 1); }
    // público en sombra al fondo
    for (let x = inner.x; x < inner.x + inner.w; x += 6) { const hb = Math.round(Math.sin(x * 0.7 + (k >> 2)) * 0.8); disc(c, x + 3, inner.y + inner.h - 26 + hb, 3, '#1a0f38'); rect(c, x, inner.y + inner.h - 24 + hb, 6, 14, '#1a0f38'); }
    // dos focos que se cruzan sobre el duelo
    c.save(); c.globalCompositeOperation = 'lighter';
    for (const sd of [-1, 1]) {
      const ox = inner.x + inner.w / 2 + sd * 90, tx = inner.x + inner.w / 2 + sd * -6 + Math.sin(k * 0.05) * 6;
      c.fillStyle = 'rgba(255,230,160,0.07)';
      c.beginPath(); c.moveTo(ox - 3, inner.y); c.lineTo(ox + 3, inner.y); c.lineTo(tx + 30, inner.y + inner.h - 10); c.lineTo(tx - 30, inner.y + inner.h - 10); c.closePath(); c.fill();
    }
    c.restore();
    // suelo de la arena: baldosas
    const fy = inner.y + inner.h - 10;
    for (let yy = 0; yy < 10; yy++) for (let x = 0; x < inner.w; x++) {
      const tile = ((x + yy * 2) >> 3) + (yy >> 2) & 1;
      c.fillStyle = sceneDither(tile ? ['#2a1a50', '#3a2668', '#4a3480'] : ['#1e1240', '#2a1a50', '#3a2668'], 0.8 - yy / 14, inner.x + x, fy + yy); c.fillRect(inner.x + x, fy + yy, 1, 1);
    }
    rect(c, inner.x, fy, inner.w, 1, '#ffc23a', 0.6);
    const W2 = V.simW, cx = inner.x + inner.w / 2, gy = inner.y + inner.h - 10;
    const heads = [0, 1].map(s => { const E = V.E[s ? m[1] : m[0]]; return bustOf(E.c, E.p, E.o); });
    // posición de cada cabeza: se acercan y chocan; al final el ganador se lanza
    const clash = k < 180, swing = clash ? Math.max(0, Math.sin(((k - 20) % 28) / 28 * Math.PI)) : 0;
    for (const s of [0, 1]) {
      const b = heads[s]; if (!b) continue;
      const dir = s ? -1 : 1;
      let x = s ? cx + 18 : cx - 18 - b.width, y = gy - b.height - (clash && k > 20 ? Math.round(Math.abs(Math.sin((k + s * 9) * 0.22)) * 3) : 0);
      if (k < 20) x += dir * -Math.round((1 - k / 20) * 60);
      else if (clash) x += dir * Math.round(swing * 6);
      else if (s === W2) x += dir * Math.round(clamp((k - 180) / 14, 0, 1) * 30);
      if (!clash && s !== W2 && k >= 200) continue;          // el perdedor explotó
      if (s) { c.save(); c.translate(x + b.width, y); c.scale(-1, 1); c.drawImage(b, 0, 0); c.restore(); }
      else c.drawImage(b, x, y);
      // espada en la mano (delante de la cara)
      const hx = s ? x - 2 : x + b.width + 1, hy = y + b.height - 12;
      if (clash || s !== W2) sword(c, hx, hy, dir, 1);
      else sword(c, hx, hy, dir, 0);
    }
    if (clash && k > 20 && swing > 0.8) {
      const sy = gy - 34;
      glow(c, cx, sy, 16, '#fff3b0', 0.7, 3);
      for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2 + (k >> 2), L = i % 2 ? 7 : 12; for (let q = 2; q < L; q += 2) rect(c, Math.round(cx + Math.cos(a) * q) - 1, Math.round(sy + Math.sin(a) * q) - 1, 2, 2, q > L - 4 ? '#ffd34a' : '#ffffff'); }
      rect(c, cx - 2, sy - 2, 4, 4, '#ffffff');
    }
    // explosión del perdedor
    if (k >= 200 && k < 240) {
      const ex = W2 ? cx - 40 : cx + 40, ey = gy - 18, q = (k - 200) / 40;
      glow(c, ex, ey, 10 + q * 26, '#ff9a3a', 0.7 * (1 - q), 4);
      for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2, r = 4 + q * 34; rect(c, ex + Math.cos(a) * r - 1, ey + Math.sin(a) * r - 1, 3, 3, i % 3 ? '#ffd34a' : '#ff4a2a', 1 - q); }
      if (k < 204) rect(c, inner.x, inner.y, inner.w, inner.h, '#ffffff', 0.7);
    }
    c.restore();
  }

  // ---------- campeón ----------
  let champF = null, champKey = '';
  function champFighter(E) {
    const key = E.c + ':' + E.p + ':' + (E.o || '');
    if (champKey === key && champF) return champF;
    const p = { device: 'cpu', pal: E.p, team: 0, char: E.c };
    if (E.o) { p.outfit = E.o; p.tinyHash = tinyPixelHash(TinyCode.decode(E.o)); }
    const g = new Game({ teams: false, stocks: 1, stage: 'cielo', players: [p, { device: 'cpu', pal: 1, team: 1, char: 'maniqui' }] });
    champF = g.fighters[0]; champKey = key;
    Object.assign(champF, { st: 'win', animT: 0, dir: 1, flash: 0, invuln: 0, hidden: false, move: null, item: null, vx: 0, vy: 0, grounded: true });
    champF.inp = blankInput();
    return champF;
  }
  const confetti = [];
  const hsh = n => { n = Math.imul(n ^ (n >>> 15), 0x2c1b3c6d); n = Math.imul(n ^ (n >>> 12), 0x297a2d39); return (n ^ (n >>> 15)) >>> 0; };
  // ---------- fuegos artificiales (sin estado: todo sale del reloj) ----------
  const FW_EVERY = 26, FW_COLS = [['#ff5a7a', '#ffd0dc'], ['#ffd34a', '#fff6c8'], ['#43c6f0', '#d0f4ff'], ['#5ee08a', '#d8ffe4'], ['#c48cff', '#f0e0ff'], ['#ff9a3a', '#ffe0c0']];
  function fireworks(c, T0) {
    const n0 = Math.floor(T0 / FW_EVERY);
    for (let n = n0 - 4; n <= n0; n++) {
      if (n < 1) continue;
      const h = hsh(n * 7919 + 13), age = T0 - n * FW_EVERY, x = 30 + h % (W - 60), by = 34 + (h >>> 9) % 80, col = FW_COLS[(h >>> 4) % FW_COLS.length];
      const RISE = 26;
      if (age < RISE) {                                         // el cohete subiendo, con su estela
        const k = age / RISE, ry = Math.round(236 - (236 - by) * (1 - (1 - k) * (1 - k))), rx = x + Math.round(Math.sin(k * 3 + n) * 2);
        for (let i = 1; i < 6; i++) rect(c, rx, ry + i * 3, 2, 2, i < 3 ? '#ffc23a' : '#7a3c10', 1 - i / 6);
        rect(c, rx - 1, ry - 1, 4, 4, OUTLINE); rect(c, rx, ry, 2, 2, '#ffffff');
        continue;
      }
      const tt = age - RISE; if (tt > 70) continue;
      if (tt < 10) glow(c, x, by, 26 + tt * 3, col[0], 0.6 * (1 - tt / 10), 3);
      const N = 28 + h % 8, sp = 1.7 + ((h >>> 6) % 5) * 0.15, a = clamp(1.2 - tt / 70, 0, 1), col2 = FW_COLS[((h >>> 4) + 2) % FW_COLS.length];
      for (let i = 0; i < N; i++) {
        const ang = i / N * Math.PI * 2 + (h % 100) * 0.01, d = sp * (tt - tt * tt / 150) * (i % 2 ? 0.55 : 1), inner = i % 2 === 1;
        const px0 = Math.round(x + Math.cos(ang) * d * 1.15), py0 = Math.round(by + Math.sin(ang) * d + tt * tt * 0.006);
        if (((tt >> 2) + i) % 5 === 0 && tt > 40) continue;            // chisporroteo al apagarse
        const cc = inner ? col2 : col;
        if (tt < 34) rect(c, Math.round(x + Math.cos(ang) * d * 0.85 * 1.15), Math.round(by + Math.sin(ang) * d * 0.85), 2, 2, cc[0], a * 0.5);   // estela
        rect(c, px0 - 1, py0 - 1, 3, 3, tt < 16 ? cc[1] : cc[0], a); if (tt < 22) rect(c, px0, py0, 1, 1, '#ffffff', a);
      }
    }
  }

  // ---------- el público: vitorea, salta y agita banderas ----------
  const SHIRTS = ['#e8443f', '#3d7ef2', '#ffd34a', '#5ee08a', '#c48cff', '#ff9a3a', '#f0f0ff', '#2fb59a'];
  const SKIN = ['#ffd0a8', '#e8a878', '#c07848', '#8a5030'], HAIR = ['#2a1a10', '#6a3a1a', '#f0c060', '#1a1020', '#a02818'];
  function fan(c, x, yb, s, T0, front) {
    const jumpy = s % 3 === 0, ph = (T0 * (jumpy ? 0.2 : 0.12) + s) % (Math.PI * 2);
    const j = Math.round(Math.max(0, Math.sin(ph)) * (jumpy ? 5 : 2));
    const shirt = front ? shadeHex(SHIRTS[s % SHIRTS.length], -0.62) : SHIRTS[s % SHIRTS.length];
    const skin = front ? shadeHex(SKIN[(s >>> 3) % 4], -0.6) : SKIN[(s >>> 3) % 4], hair = HAIR[(s >>> 5) % HAIR.length];
    const y = yb - j, up = ((T0 >> 3) + s) & 1;
    // brazos (arriba, celebrando; unos los agitan)
    const arm = (ax, dir) => { const wave = up ? 0 : dir; rect(c, ax - 1 + wave, y - 22, 4, 9, OUTLINE); rect(c, ax + wave, y - 21, 2, 8, shirt); rect(c, ax + wave, y - 23, 2, 2, skin); };
    arm(x - 1, -1); arm(x + 7, 1);
    // cuerpo y cabeza (con contorno)
    rect(c, x - 1, y - 14, 10, 15, OUTLINE); rect(c, x, y - 13, 8, 14, shirt); rect(c, x, y - 13, 8, 2, shadeHex(shirt, 0.25));
    rect(c, x, y - 21, 8, 8, OUTLINE); rect(c, x + 1, y - 20, 6, 6, skin); rect(c, x + 1, y - 21, 6, 2, hair);
    if (!front) { rect(c, x + 2, y - 18, 1, 1, OUTLINE); rect(c, x + 5, y - 18, 1, 1, OUTLINE); rect(c, x + 3, y - 16, 2, 1, (T0 >> 4) & 1 ? '#7a1a1a' : OUTLINE); }
    // bandera con los colores de los jugadores
    if (s % 5 === 1) {
      const fx = x + 8 + (up ? 0 : 1), fy = y - 34, fc = PCOL[(s >>> 2) % 4], wv = (T0 >> 3) & 1;
      rect(c, fx, fy, 2, 14, '#7a3c10');
      rect(c, fx + 2, fy + wv, 9, 6, OUTLINE); rect(c, fx + 2, fy + 1 + wv, 8, 4, front ? shadeHex(fc, -0.4) : fc); rect(c, fx + 2, fy + 1 + wv, 8, 1, '#ffffff', 0.4);
    }
  }
  function crowd(c, T0) {
    // fila de atrás (iluminada) y fila de delante (a contraluz)
    for (let i = 0; i < 40; i++) fan(c, i * 13 - 6, 256, hsh(i * 31 + 7), T0, false);
    for (let i = 0; i < 37; i++) fan(c, i * 14 - 2, 272, hsh(i * 57 + 101), T0 + 7, true);
  }

  // ---------- el pedestal del trofeo: columna de mármol con filos de oro ----------
  let pedC = null;
  function pedestal() {
    if (pedC) return pedC;
    const Wp = 40, Hp = 58, cv = mkCanvas(Wp + 2, Hp + 2), c = cv.getContext('2d'), cx = Wp / 2 + 1;
    const MARB = ['#2e2450', '#4a3c78', '#7a6aa8', '#b8acd8', '#e8e0ff'];
    const marble = (x0, y0, w, h, cut) => {
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        const u = x / (w - 1), vein = Math.sin((x * 0.9 + y * 0.35) + Math.sin(y * 0.5) * 2) > 0.93 ? -0.25 : 0;
        c.fillStyle = sceneDither(MARB, clamp(0.85 - Math.abs(u - 0.3) * 1.1 + vein - (cut ? 0.1 : 0), 0, 0.999), x0 + x, y0 + y); c.fillRect(x0 + x, y0 + y, 1, 1);
      }
    };
    const gold = (x0, y0, w, h) => { for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { c.fillStyle = sceneDither(GOLD, clamp(0.85 - x / w * 0.6 + (y === 0 ? 0.15 : 0), 0, 0.999), x0 + x, y0 + y); c.fillRect(x0 + x, y0 + y, 1, 1); } };
    // tapa con filo de oro
    gold(cx - 18, 1, 36, 3); marble(cx - 16, 4, 32, 4); gold(cx - 16, 8, 32, 2);
    // capitel: curvas a los lados
    marble(cx - 13, 10, 26, 3);
    // fuste con estrías
    marble(cx - 10, 13, 20, 32);
    for (const sx of [-6, -2, 2, 6]) for (let y = 14; y < 44; y++) { c.fillStyle = sx < 0 ? '#e8e0ff' : '#2e2450'; c.globalAlpha = 0.35; c.fillRect(cx + sx, y, 1, 1); c.globalAlpha = 1; }
    // anillo dorado con rubí en el centro del fuste
    gold(cx - 11, 26, 22, 3);
    for (let y = -2; y <= 2; y++) for (let x = -2; x <= 2; x++) if (Math.abs(x) + Math.abs(y) <= 2) { c.fillStyle = Math.abs(x) + Math.abs(y) === 2 ? '#7a0a26' : x + y < 0 ? '#ff8aa0' : '#c41a44'; c.fillRect(cx + x, 27 + y, 1, 1); }
    // base escalonada
    gold(cx - 13, 45, 26, 2); marble(cx - 15, 47, 30, 5); gold(cx - 18, 52, 36, 2); marble(cx - 19, 54, 38, 4);
    pedC = outlined(cv);
    return pedC;
  }

  function renderChamp(c, V) {
    const T0 = uiFrame, E = V.E[V.champ];
    drawStage(c, T0);
    c.save(); c.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 18; i++) {
      const a = i / 18 * Math.PI * 2 + T0 * 0.006, a2 = a + 0.09;
      c.fillStyle = i % 2 ? 'rgba(255,200,70,0.10)' : 'rgba(255,120,60,0.07)';
      c.beginPath(); c.moveTo(W / 2, 150); c.lineTo(W / 2 + Math.cos(a) * 400, 150 + Math.sin(a) * 400); c.lineTo(W / 2 + Math.cos(a2) * 400, 150 + Math.sin(a2) * 400); c.closePath(); c.fill();
    }
    c.restore();
    fireworks(c, T0);
    // podio
    const py = 198;
    for (let yy = 0; yy < 50; yy++) for (let xx = -46; xx <= 46; xx++) {
      const edge = yy === 0 || Math.abs(xx) === 46;
      c.fillStyle = edge ? '#ffc23a' : sceneDither(['#1a1030', '#2e1f52', '#4a3480'], 0.7 - xx / 92 - yy / 120, xx + 400, yy); c.fillRect(W / 2 + xx, py + yy, 1, 1);
    }
    rect(c, W / 2 - 48, py - 2, 97, 2, '#fff3b0'); rect(c, W / 2 - 47, py - 3, 95, 1, OUTLINE);
    // "1" de oro en el podio
    for (const [x, y] of [[0, 0], [1, 0], [-1, 1], [0, 1], [1, 1], [0, 2], [1, 2], [0, 3], [1, 3], [0, 4], [1, 4], [0, 5], [1, 5], [0, 6], [1, 6], [-1, 7], [0, 7], [1, 7], [2, 7]]) rect(c, W / 2 + x * 2 - 1, py + 12 + y * 2, 2, 2, '#ffd34a');
    // el campeón, grande (como en la pantalla VS), con su pose de victoria
    if (E) {
      const f = champFighter(E), k = 3;
      f.animT = t; f.x = OX; f.y = OY;
      tc.clearRect(0, 0, SPR, SPR);
      try { renderFighter(tc, f, t); if (f.ch.overlay) f.ch.overlay(tc, f, t); } catch (e) {}
      const hop = t < 30 ? Math.round((1 - t / 30) ** 2 * -60) : 0;
      glow(c, W / 2, py - 26, 46, '#ffd34a', 0.25, 4);
      c.drawImage(tmp, 0, 0, SPR, SPR, Math.round(W / 2 - OX * k - 10), py - OY * k + hop, SPR * k, SPR * k);
    }
    // el trofeo, sobre su pedestal de mármol
    const pd = pedestal(), pxl = W / 2 + 88, pTop = 248 - pd.height + 1;
    glow(c, pxl, pTop - 30, 40, '#ffd34a', 0.18, 4);
    c.drawImage(pd, Math.round(pxl - pd.width / 2), pTop);
    drawTrophy(c, pxl, pTop + 2, 2, T0, 0.4);
    // el público
    crowd(c, T0);
    // confeti
    if (confetti.length < 110 && T0 % 2 === 0) confetti.push({ x: (T0 * 37) % W, y: -4, vx: ((T0 * 13) % 7 - 3) * 0.15, vy: 0.6 + (T0 % 5) * 0.15, col: ['#ff5a7a', '#ffd34a', '#43c6f0', '#5ee08a', '#c48cff', '#ffffff'][T0 % 6], w: 2 + (T0 % 3 === 0) });
    for (const p of confetti) { p.x += p.vx + Math.sin((p.y + p.x) * 0.05) * 0.3; p.y += p.vy; const fl = Math.abs(Math.sin((p.y + p.x) * 0.15)) > 0.5; rect(c, Math.round(p.x), Math.round(p.y), fl ? p.w + 1 : 1, fl ? 2 : p.w + 1, p.col); }
    for (let i = confetti.length - 1; i >= 0; i--) if (confetti[i].y > H) confetti.splice(i, 1);
    if (t > 90) { rect(c, 0, 253, W, 15, '#0a0620', 0.78); rect(c, 0, 253, W, 1, '#ffc23a', 0.7); }
    if (t < 16) rect(c, 0, 0, W, H, '#ffffff', 1 - t / 16);
  }

  // ---------- texto (a la resolución de la pantalla, nítido) ----------
  const nameOf = E => (E.h ? String(E.n || E.l).toUpperCase() : 'CPU') + ' ' + (CHARACTERS[E.c] ? CHARACTERS[E.c].name.toUpperCase() : '?');
  function renderText(X) {
    const V = view(); if (!V) return;
    if (V.phase === 'champ') {
      const E = V.E[V.champ];
      const s = t < 20 ? 24 : 16;
      X.text('¡CAMPEÓN DEL TORNEO!', W / 2, 14, s === 24 && t < 8 ? 24 : 16, (uiFrame >> 3) & 1 ? '#ffd34a' : '#fff3b0', 'center');
      if (E) X.text(nameOf(E), W / 2, 40, 12, E.h ? E.col : '#e8e2ff', 'center');
      if (t > 90) {
        if (Net.isClient) X.text('Esperando al anfitrión…', W / 2, 257, 8, '#cfc8f0', 'center');
        else X.text('ATAQUE: OTRO TORNEO  ·  ESPECIAL: SALIR', W / 2, 257, 8, '#ffffff', 'center');
      }
      return;
    }
    // cinta con la ronda
    const intro = V.phase === 'intro';
    const rd = V.phase === 'advance' && V.adv ? V.adv.r : Math.min(2, V.round);
    const title = intro ? '¡TORNEO!' : ROUND_NAMES[rd];
    const drop = intro ? Math.round((1 - clamp((t - 4) / 14, 0, 1)) * -40) : 0;
    ribbon(X, title, drop);
    // etiquetas de las tarjetas (J1, CPU…)
    if (!intro || t > 200) for (let r = 0; r < 3; r++) for (let i = 0; i < V.M[r].length; i++) for (const s of [0, 1]) {
      const e = V.M[r][i][s]; if (e < 0) continue;
      if (V.phase === 'advance' && r === V.adv.r + 1 && i === V.adv.i >> 1 && s === (V.adv.i & 1) && t < 40) continue;
      const E = V.E[e], P = slotRect(r, i, s), out = lostAt(V, e) && !(V.phase === 'advance' && V.adv.r === 2 && r === 2);
      const lab = E.h ? E.l : 'CPU';
      X.text(lab, P.x + (P.side ? CW - 3 : 3), P.y + 3, 8, out ? '#6a6488' : E.h ? E.col : '#cfc8f0', P.side ? 'right' : 'left');
    }
    const m = V.round < 3 ? V.M[V.round][V.idx] : null;
    // franja de abajo
    if (intro) X.text('SORTEANDO EL CUADRO…', W / 2, 252, 8, '#ffd34a', 'center');
    else if (V.phase === 'next' && m) {
      versusLine(X, V, m, 249);
      const cpuOnly = !V.E[m[0]].h && !V.E[m[1]].h;
      if (cpuOnly) X.text('CPU CONTRA CPU: ¡A VOTAR!', W / 2, 260, 8, '#43c6f0', 'center');
      else if (Net.isClient) X.text(`El anfitrión empieza la pelea · ${V.sec}`, W / 2, 260, 8, '#cfc8f0', 'center');
      else X.text(`PULSA ATAQUE PARA PELEAR · ${V.sec}`, W / 2, 260, 8, (uiFrame >> 4) & 1 ? '#ffffff' : '#ffd34a', 'center');
    } else if (V.phase === 'advance' && V.adv) {
      const am = V.M[V.adv.r][V.adv.i], E = V.E[am[2] ? am[1] : am[0]];
      X.text(`¡${nameOf(E)} PASA DE RONDA!`.replace('PASA DE RONDA', V.adv.r === 2 ? 'GANA EL TORNEO' : 'PASA DE RONDA'), W / 2, 254, 8, '#ffd34a', 'center');
    } else if ((V.phase === 'vote' || V.phase === 'voteRes') && m) versusLine(X, V, m, 254);
    else if (V.phase === 'sim' && m) versusLine(X, V, m, 254);
    if (V.phase === 'vote' || V.phase === 'voteRes') voteText(X, V);
    if (V.phase === 'sim') simText(X, V);
  }
  function versusLine(X, V, m, y) {
    const a = nameOf(V.E[m[0]]), b = nameOf(V.E[m[1]]), mid = '  VS  ', n = a.length + mid.length + b.length, x0 = W / 2 - n * 4;
    X.text(a, x0, y, 8, V.E[m[0]].h ? V.E[m[0]].col : '#e8e2ff');
    X.text(mid, x0 + a.length * 8, y, 8, '#ff5a3a');
    X.text(b, x0 + (a.length + mid.length) * 8, y, 8, V.E[m[1]].h ? V.E[m[1]].col : '#e8e2ff');
  }
  function ribbon(X, txt, dy) {
    const n = txt.length, w = n * 12 + 36, x = W / 2 - w / 2, y = 8 + dy;
    // la cinta se dibuja con rectángulos a la resolución del juego (con TXT no se puede): por eso va en dctx
    dctx.setTransform(S, 0, 0, S, 0, 0);
    const R = (xx, yy, ww, hh, col) => { dctx.fillStyle = col; dctx.fillRect(xx, yy, ww, hh); };
    R(x - 14, y + 6, 16, 18, OUTLINE); R(x + w - 2, y + 6, 16, 18, OUTLINE);             // puntas de la cinta
    R(x - 13, y + 7, 14, 16, '#8a1430'); R(x + w - 1, y + 7, 14, 16, '#8a1430');
    R(x - 13, y + 7, 4, 16, OUTLINE); R(x + w + 9, y + 7, 4, 16, OUTLINE);
    R(x - 1, y - 1, w + 2, 26, OUTLINE); R(x, y, w, 24, '#ffc23a'); R(x + 1, y + 1, w - 2, 22, '#c42040'); R(x + 1, y + 1, w - 2, 3, '#e8445a'); R(x + 1, y + 19, w - 2, 4, '#7a0a26');
    dctx.setTransform(1, 0, 0, 1, 0, 0);
    X.text(txt, W / 2, y + 6, 12, '#fff3b0', 'center');
  }
  function voteText(X, V) {
    X.text('¡CPU CONTRA CPU!', W / 2, VB.y + 3, 8, '#ffd34a', 'center');
    X.text('¿LA VEMOS?', W / 2, VB.y + 30, 8, '#ffffff', 'center');
    X.text(V.phase === 'vote' ? `${V.sec}` : (V.res === 'watch' ? '¡A VERLA!' : 'SE SIMULA'), W / 2, VB.y + 44, 8, V.phase === 'vote' ? '#cfc8f0' : '#ffd34a', 'center');
    const bw = VB.w / 2 - 17;
    X.text('VERLA', VB.x + 12 + bw / 2, VB.y + 68, 8, '#ffffff', 'center');
    X.text('ATAQUE', VB.x + 12 + bw / 2, VB.y + 78, 8, '#ffb0a0', 'center');
    X.text('SIMULAR', VB.x + VB.w / 2 + 4 + bw / 2, VB.y + 68, 8, '#ffffff', 'center');
    X.text('ESPECIAL', VB.x + VB.w / 2 + 4 + bw / 2, VB.y + 78, 8, '#b0e8ff', 'center');
    for (const [k, bx] of [['watch', VB.x + 12], ['sim', VB.x + VB.w / 2 + 4]]) {
      let n = 0;
      for (const v of V.voters || []) if (V.votes && V.votes[v.key] === k) { X.text(v.label, bx + 4 + n * 26 + 11, VB.y + 93, 8, '#120d24', 'center'); n++; }
    }
    if (V.phase === 'vote') X.text('Empate o sin votos: se simula', W / 2, VB.y + 106, 8, '#9a90c8', 'center');
  }
  function simText(X, V) {
    const m = V.M[V.round][V.idx], k = t;
    const dots = '.'.repeat(1 + ((k >> 4) % 3));
    X.text(k < 180 ? 'SIMULANDO' + dots : '¡ZAS!', SB.x + 6, SB.y + 3, 8, '#ffd34a');
    if (k >= 210) { const E = V.E[V.simW ? m[1] : m[0]]; X.text('¡GANÓ ' + nameOf(E) + '!', W / 2, SB.y + 24, 8, E.h ? E.col : '#ffffff', 'center'); }
  }

  // ---------- ratón: clic en la pantalla del torneo ----------
  let clicked = null;
  addEventListener('pointerdown', e => {
    if (screen !== 'torneo') return;
    const r = disp.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * W, y = (e.clientY - r.top) / r.height * H;
    const V = view(); if (!V) return;
    if (V.phase === 'vote') {
      if (y > VB.y + 60 && y < VB.y + 92) clicked = x < VB.x + VB.w / 2 ? 'watch' : 'sim';
    } else clicked = e.button === 2 ? 'back' : 'go';
  });

  function roundName() { const V = view(); return V ? ROUND_NAMES[Math.min(2, V.round)].replace(/[¡!]/g, '') : ''; }
  return { begin, step, render, roundName, renderText, fightOver, left, abort, netState, remote, vote, song, drawTrophy,
    get active() { return !!T; }, get state() { return T; },
    _test: { resolve: s => resolve(s), setPhase: p => setPhase(p), cur, voters, fightCfg: () => fightCfg(cur()), DUR, startMatch, view, reset() { T = R = null; } } };
})();
