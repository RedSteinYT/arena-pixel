'use strict';
// ============================================================
//  Pruebas de integración de los TinyME (se cargan DENTRO del juego, en un iframe:
//  ven las mismas funciones y constantes que el juego de verdad).
//  Las usan pruebas/test_tinyme.html (local + en línea simulada) y pruebas/test_online.html (en línea real).
// ============================================================
window.TT = (() => {
  const STYLES = ['pillo', 'luchador', 'pintor', 'constructor', 'rockero'];
  const tid = s => 'tinyme_' + s;
  const sleep = ms => ms > 0 ? new Promise(r => setTimeout(r, ms)) : new Promise(r => { const m = new MessageChannel(); m.port1.onmessage = () => r(); m.port2.postMessage(0); });   // (sin esperar 1 s si la pestaña está oculta)

  // ---------- azar con semilla (las pruebas tienen que dar siempre lo mismo) ----------
  const realRandom = Math.random;
  function seed(n) {
    let a = n >>> 0;
    Math.random = () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  }
  const unseed = () => { Math.random = realRandom; };
  const randCode = n => { const prev = Math.random; seed(n); const c = TinyCode.encode(tinyRandomOutfit()); Math.random = prev; return c; };   // (sin tocar el azar de la prueba en curso)
  const nakedCode = () => TinyCode.encode(TINY_EMPTY());

  // ---------- configuración de una pelea de prueba ----------
  function cfgOf(stage, p1, p2, o1, o2) {
    const pl = (char, outfit, i) => {
      const p = { device: 'test' + (i + 1), pal: i, team: i, char, level: 'hard', num: i + 1 };
      if (CHARACTERS[char].tinyme) { p.outfit = outfit || nakedCode(); p.tinyHash = tinyPixelHash(TinyCode.decode(p.outfit)); }
      return p;
    };
    return { teams: false, stocks: 99, time: 0, mode: 'versus', stage, items: false, ruby: true, events: false, players: [pl(p1, o1, 0), pl(p2, o2, 1)] };
  }
  function newGame(cfg) { const g = new Game(cfg); g.phase = 'play'; g.phaseT = 300; for (const f of g.fighters) { f.invuln = 0; } return g; }
  function put(f, x, y, plat) {
    f.x = x; f.y = y; f.vx = f.vy = f.lvx = f.lvy = 0; f.move = null; f.moveName = null; f.stun = 0; f.hitlag = 0; f.buryT = 0;
    f.holding = null; f.heldBy = null; f.invuln = 0;
    if (plat) { f.grounded = true; f.plat = plat; f.setSt('ground'); } else { f.grounded = false; f.plat = null; f.setSt('air'); }
  }
  const AIR = new Set(['nair', 'fair', 'bair', 'uair', 'dair']);
  const MOVES = ['jab', 'ftilt', 'utilt', 'dtilt', 'dash', 'fsmash', 'usmash', 'dsmash', 'nair', 'fair', 'bair', 'uair', 'dair',
    'nspc', 'sspc', 'uspc', 'dspc', 'grab', 'rubyCb'];

  // Guion: cada luchador hace todos sus golpes contra el otro (con el rival cerca), y al final su Ultimate.
  // Devuelve una lista de pasos { at, fn } que se aplican ANTES de simular ese frame.
  function moveScript(g, who, opt = {}) {
    const steps = [], a = g.fighters[who], v = g.fighters[1 - who], M = g.stage.main, cx = (M.x1 + M.x2) / 2;
    let t = opt.start || 0;
    const per = opt.per || 46;
    for (const n of (opt.moves || MOVES)) {
      steps.push({ at: t, fn: () => {
        const air = AIR.has(n);
        put(a, cx - 14, air ? M.y - 30 : M.y, air ? null : M); put(v, cx + 10, M.y, M);
        a.dir = 1; v.dir = -1; v.dmg = 40; a.charge = 0; v.shieldHP = v.S.shield || 50;
        a.startMove(n, g); a.__last = n;
      } });
      t += per;
    }
    if (opt.ult !== false) {
      steps.push({ at: t, fn: () => { put(a, cx - 14, M.y, M); put(v, cx + 8, M.y, M); a.dir = 1; v.dir = -1; v.dmg = 0; a.startMove('rubyUlt', g); a.__last = 'rubyUlt'; } });
      t += 340;
    }
    return { steps, end: t };
  }
  function runScript(g, steps, end, each) {
    let i = 0;
    for (let f = 0; f < end; f++) {
      while (i < steps.length && steps[i].at === f) { if (!g.duo) steps[i].fn(); else steps[i].at++; if (steps[i].at === f) i++; else break; }
      game = g; g.step({});
      if (each) each(g, f);
    }
  }

  // ---------- firma de la simulación (para comparar dos partidas) ----------
  const r1 = v => Math.round(v * 10) / 10;
  function sig(g) {
    // Galería de Arte (Pintor): el lienzo se hace a la medida del rival, con su sombrero y todo; durante esa
    // cinemática el pintor sube más o menos la escalera. Es solo la película: al terminar todo queda igual.
    if (g.duo && g.duo.kind === 'ult:tinyme_pintor') return 'galeria ' + g.frame;
    const s = [g.frame];
    for (const f of g.fighters) s.push(r1(f.x), r1(f.y), r1(f.vx), r1(f.vy), r1(f.lvx), r1(f.lvy), f.dmg, f.st, f.moveName || '', f.t || 0, f.stocks);
    for (const p of g.projectiles) s.push(p.kind, r1(p.x), r1(p.y), p.life);
    for (const z of g.zones) s.push(z.kind, r1(z.x1), r1(z.x2), z.life);
    for (const p of g.stage.tplats || []) s.push(p.kind, r1(p.x1), r1(p.y), p.life);
    if (g.duo) s.push(g.duo.kind, g.duo.t);
    return s.join(',');
  }

  // ---------- lo que se VE de los TinyME y sus cosas (sin el fondo ni las partículas, que son cosméticas) ----------
  const semCv = document.createElement('canvas'); semCv.width = W; semCv.height = H;
  const semC = semCv.getContext('2d', { willReadFrequently: true }); semC.imageSmoothingEnabled = false;   // (siempre en CPU: así dos ventanas redondean igual la transparencia)
  function semRender(g) {
    STAGE = g.stage; const prev = game; game = g;
    const c = semC; c.clearRect(0, 0, W, H);
    for (const z of g.zones) if (ZONE_DRAW[z.kind]) ZONE_DRAW[z.kind](c, z, g.frame);
    for (const p of g.stage.tplats || []) if (PLAT_DRAW[p.kind]) PLAT_DRAW[p.kind](c, p, g.frame);
    g.renderDuo(c, 'back');
    PetSys.draw(c, g);
    for (const f of g.fighters) {
      if (!f.alive() || f.st === 'gone' || f.st === 'respawn' || f._giant) continue;
      if (g.duo && g.duo.hideV && f === g.duo.v) continue;
      renderFighter(c, f, g.frame);
      if (f.ch.overlay) f.ch.overlay(c, f, g.frame);
      if (f.st === 'attack' && f.move && f.move.draw) f.move.draw(c, f, f.t, g);
    }
    g.renderDuo(c, 'front');
    for (const p of g.projectiles) if (!(p.delay > 0)) drawProjectile(c, p, g.frame);
    game = prev;
    return semCv;
  }
  function pixHash(cv) {
    const d = cv.getContext('2d').getImageData(0, 0, cv.width, cv.height).data; let h = 2166136261;
    for (let i = 0; i < d.length; i += 4) { if (!d[i + 3]) continue; h ^= d[i] | d[i + 1] << 8 | d[i + 2] << 16 | d[i + 3] << 24; h = Math.imul(h, 16777619) >>> 0; h ^= i; h = Math.imul(h, 16777619) >>> 0; }
    return h;
  }
  const semHash = g => pixHash(semRender(g));

  // ---------- en línea simulada: anfitrión -> mensajes JSON -> invitado ----------
  // Igual que net.js: el anfitrión manda solo lo que cambió; el invitado lo junta con lo que ya tenía.
  // La red manda los números con 2 decimales, y eso solo ya mueve algún dibujo 1 píxel (normal y no se nota).
  // Para que la prueba vea SOLO lo que de verdad falta o sobra, el anfitrión de prueba también redondea igual.
  const r2 = v => Math.round(v * 100) / 100;
  function quantObj(o, g, d) {
    if (!o || typeof o !== 'object' || d > 5 || o instanceof HTMLCanvasElement || o instanceof Fighter || o === g.stage.main || g.stage.plats.includes(o)) return;
    if (Object.getPrototypeOf(o) !== Object.prototype && !Array.isArray(o) && !(o instanceof Set)) return;
    if (o instanceof Set) return;
    for (const k in o) { const v = o[k]; if (typeof v === 'number' && !Number.isInteger(v)) o[k] = r2(v); else if (v && typeof v === 'object') quantObj(v, g, d + 1); }
  }
  function quant(g) {
    const FSK = new Set(['cfg', 'ch', 'S', 'baseS', 'pal', 'ai', 'prev', 'buf', 'outfit', 'move']);
    for (const f of g.fighters) for (const k in f) { if (FSK.has(k)) continue; const v = f[k]; if (typeof v === 'number' && !Number.isInteger(v)) f[k] = r2(v); else if (v && typeof v === 'object') quantObj(v, g, 1); }
    for (const p of g.projectiles) quantObj(p, g, 0);
    for (const z of g.zones) quantObj(z, g, 0);
    if (g.duo) quantObj(g.duo, g, 0);
    for (const p of g.stage.tplats || []) quantObj(p, g, 0);
  }
  function makeClient(cfg) {
    const C = new Game(cfg); let have = {}, prevS = null;
    return {
      C,
      receive(H) {
        quant(H);
        const snap = Net._test.snapshot(H), d = {};
        for (const k in snap.v) if (!prevS || prevS[k] !== snap.s[k]) d[k] = snap.v[k];
        prevS = snap.s;
        const wire = JSON.parse(JSON.stringify({ d }));            // como viaja por la red
        have = Object.assign({}, have, wire.d);
        Net._test.applyState(C, have);
        return JSON.stringify(wire).length;
      },
    };
  }

  // ============================================================
  //  LAS PRUEBAS
  // ============================================================
  const T = [];
  const test = (name, fn) => T.push({ name, fn });
  const fail = (msg) => { throw new Error(msg); };
  const expect = (ok, msg) => { if (!ok) fail(msg); };

  // 1. Registro: los 5 estilos completos
  test('Los 5 estilos existen y están completos', () => {
    expect(JSON.stringify(TINY_STYLES) === JSON.stringify(STYLES), 'estilos: ' + TINY_STYLES.join(','));
    const errs = [];
    for (const s of STYLES) {
      const ch = CHARACTERS[tid(s)];
      if (!ch || !ch.tinyme) { errs.push(s + ': no existe'); continue; }
      for (const m of MOVE_SLOTS) if (!ch.moves[m]) errs.push(s + ': falta ' + m);
      for (const m of ['rubyCb', 'rubyUlt']) if (!ch.moves[m] || !ch.moves[m].rubyName) errs.push(s + ': falta ' + m + ' con nombre');
      if (!(ch.moves.rubyUlt && ch.moves.rubyUlt.hit.some(h => h.ult))) errs.push(s + ': el Ultimate no empieza con un golpe ult');
      const A = DUO_ANIMS['ult:' + tid(s)];
      if (!A || !A.setup || !A.step || !A.draw || !A.launch || !A.len || !A.name) errs.push(s + ': cinemática incompleta');
      if (typeof ch.emblem !== 'function') errs.push(s + ': sin emblema');
      if (!ch.scene || !ch.scene.base || !ch.scene.platform) errs.push(s + ': sin fondo de selección');
      for (const p of ['idle', 'run', 'select', 'taunt', 'win', 'lose']) if (!ch.poses || !ch.poses[p]) errs.push(s + ': sin pose ' + p);
      if (!ch.role || !ch.desc) errs.push(s + ': sin rol/descripción');
    }
    expect(!errs.length, errs.join(' · '));
  });

  // 2. En la rejilla de personajes solo hay UN TinyME (el estilo se elige por pelea)
  test('Solo un TinyME en la rejilla de personajes', () => {
    const vis = Object.keys(CHARACTERS).filter(id => CHARACTERS[id].tinyme && !CHARACTERS[id].hidden);
    expect(vis.length === 1, 'TinyME visibles: ' + vis.join(','));
  });

  // 3. Los estilos y sus Ultimates no usan Math.random (en línea todos tienen que ver lo mismo)
  test('Sin Math.random en los estilos ni en sus Ultimates', async () => {
    const bad = [];
    for (const s of STYLES) {
      const src = await (await fetch('js/characters/tinyme_' + s + '.js')).text();
      if (/Math\.random/.test(src.replace(/\/\/.*$/gm, ''))) bad.push('tinyme_' + s + '.js');
    }
    const u = await (await fetch('js/ultimates.js')).text();
    for (const part of u.split("DUO_ANIMS['ult:").slice(1)) if (part.startsWith('tinyme_') && /Math\.random/.test(part.split("\nDUO_ANIMS[")[0].replace(/\/\/.*$/gm, ''))) bad.push('ultimates.js: ' + part.slice(0, part.indexOf("'")));
    expect(!bad.length, 'usan Math.random: ' + bad.join(', '));
  });

  // 4. Los códigos de disfraz van y vuelven iguales (así viajan en línea)
  test('Códigos de disfraz: ida y vuelta (200 al azar)', () => {
    for (let i = 0; i < 200; i++) {
      const c = randCode(1000 + i), o = TinyCode.decode(c);
      expect(o && TinyCode.encode(o) === c, 'el código no vuelve igual: ' + c);
      expect(tinyPixelHash(o) === tinyPixelHash(TinyCode.decode(TinyCode.encode(o))), 'hash distinto: ' + c);
    }
  });

  // 5. NADA DEPENDE DE LA ROPA: la misma pelea con el TinyME desnudo o con 3 disfraces da exactamente lo mismo
  for (const s of STYLES) test(`Nada depende de la ropa · ${s}`, () => {
    const sigs = [];
    for (const o of [nakedCode(), randCode(11), randCode(22), randCode(33)]) {
      seed(7); const g = newGame(cfgOf('hielo', tid(s), 'redstein', o));
      const { steps, end } = moveScript(g, 0);
      const out = []; runScript(g, steps, end, (g2, f) => { if (f % 3 === 0) out.push(sig(g2)); });
      unseed(); sigs.push(out);
    }
    for (let k = 1; k < sigs.length; k++) {
      const i = sigs[0].findIndex((x, j) => x !== sigs[k][j]);
      expect(i < 0, `con el disfraz ${k} la pelea cambia en el frame ${i * 3}: ${sigs[0][i]} ≠ ${sigs[k][i]}`);
    }
  });

  // 6. Todos los golpes, en todas las arenas y contra varios rivales, sin errores
  const RIVALS = () => ['redstein', 'coloso', 'runa', 'brisa', 'bloque', 'maniqui', 'tinyme_pillo'].filter(id => CHARACTERS[id]);
  for (const s of STYLES) test(`Todos los golpes sin errores (todas las arenas) · ${s}`, () => {
    const stages = STAGE_ORDER.slice(), riv = RIVALS(); let k = 0;
    for (const st of stages) {
      const r = riv[k++ % riv.length];
      seed(3); const g = newGame(cfgOf(st, tid(s), r, randCode(k), randCode(k + 50)));
      const { steps, end } = moveScript(g, 0, { ult: false, per: 40 });
      try { runScript(g, steps, end, (g2, f) => { if (f % 4 === 0) semRender(g2); }); }
      catch (e) { unseed(); fail(`${st} contra ${r}, golpe ${g.fighters[0].__last}: ${e.message} ${(e.stack || '').split('\n')[1] || ''}`); }
      unseed();
    }
  });

  // 7. Ultimates: contra todos los rivales, en plataforma ancha y estrecha
  for (const s of STYLES) test(`Ultimate · ${s} (todos los rivales, arena ancha y estrecha)`, () => {
    const probs = [];
    for (const st of ['hielo', 'balanza']) for (const r of RIVALS()) {
      seed(5); const g = newGame(cfgOf(st, tid(s), r, randCode(77), randCode(78)));
      const a = g.fighters[0], v = g.fighters[1], M = g.stage.main, cx = (M.x1 + M.x2) / 2;
      put(a, cx - 12, M.y, M); put(v, cx + 8, M.y, M); a.dir = 1; v.dir = -1; v.dmg = 0;
      const stocks = v.stocks; let koWhere = '', started = false, ended = false, hushSeen = false, petBad = false, offPlat = '';
      try {
        game = g; g.startUlt(a, v); started = !!g.duo;
        const P = g.duo ? (g.duo.plat || M) : M;
        for (let f = 0; f < 600 && !ended; f++) {
          game = g; g.step({});
          if (v.stocks !== stocks && !koWhere) koWhere = `durante la técnica (x ${v.x | 0}, y ${v.y | 0})`;
          if (f % 3 === 0) semRender(g);
          const D = g.duo;
          if (D) {
            if (D.hush) hushSeen = true;
            const t = D.t - D.pre;
            for (const q of [a, v]) if (t > 2 && (q.x < P.x1 - 4 || q.x > P.x2 + 4) && !offPlat) offPlat = `${q === a ? 'TinyME' : 'rival'} fuera de la plataforma (x ${q.x | 0}, plataforma ${P.x1 | 0}–${P.x2 | 0}) en t${t}`;
            if (t > 30) for (const q of [a, v]) if (q._pet && !q._pet.gone) petBad = true;
          } else if (started) ended = true;
        }
        v.cpu = true; v.level = 'hard';                                   // (después se defiende solo: caerse por no volver no es culpa del Ultimate)
        for (let f = 0; f < 240; f++) { game = g; g.step({}); if (f < 90 && v.stocks !== stocks && !koWhere) koWhere = `x ${v.x | 0}, y ${v.y | 0}, ${f} frames después`; }
      } catch (e) { probs.push(`${st}/${r}: ERROR ${e.message} ${(e.stack || '').split('\n')[1] || ''}`); unseed(); continue; }
      unseed();
      if (!started) probs.push(`${st}/${r}: no empezó`);
      if (!ended) probs.push(`${st}/${r}: no terminó`);
      if (offPlat) probs.push(`${st}/${r}: ${offPlat}`);
      if (petBad) probs.push(`${st}/${r}: la mascota no se esfumó`);
      if (v.dmg < 25 && !koWhere && v.stocks === stocks) probs.push(`${st}/${r}: poco daño (${v.dmg})`);
      if (koWhere) probs.push(`${st}/${r}: KO directo a 0 % (${koWhere})`);
      if (a._tinyHide) probs.push(`${st}/${r}: la cabeza sigue oculta`);
      if (s === 'rockero' && !hushSeen) probs.push(`${st}/${r}: la música no se calló`);
      if (g.duo && g.duo.hush) probs.push(`${st}/${r}: la música sigue callada`);
    }
    expect(!probs.length, probs.slice(0, 6).join(' · ') + (probs.length > 6 ? ` (+${probs.length - 6})` : ''));
  });

  // 8. EN LÍNEA (simulada): lo que ve el invitado es píxel a píxel lo que ve el anfitrión
  const PAIRS = [['pillo', 'luchador'], ['luchador', 'pintor'], ['pintor', 'constructor'], ['constructor', 'rockero'], ['rockero', 'pillo']];
  for (const [s1, s2] of PAIRS) test(`En línea: el invitado ve lo mismo · ${s1} contra ${s2}`, async () => {
    seed(9);
    const cfg = cfgOf('hielo', tid(s1), tid(s2), randCode(101), randCode(202));
    const H = newGame(cfg), cl = makeClient(cfg);
    const A = moveScript(H, 0, { per: 44 }), B = moveScript(H, 1, { per: 44, start: A.end });
    const steps = A.steps.concat(B.steps); let bad = null, bytes = 0, frames = 0, hushH = 0, hushC = 0;
    runScript(H, steps, B.end, (g, f) => {
      bytes += cl.receive(g); frames++;
      if (g.duo && g.duo.hush) hushH++; if (cl.C.duo && cl.C.duo.hush) hushC++;
      if (bad || f % 2) return;
      const h1 = semHash(g), h2 = semHash(cl.C);
      if (h1 !== h2) {
        const who = g.fighters.map(x => `${x.ch.id}:${x.st}/${x.moveName || '-'}@${x.t}`).join(' ');
        bad = `frame ${f}: distinto (${who}${g.duo ? ' · técnica t' + (g.duo.t - g.duo.pre) : ''})`;
        TT.lastDiff = [semRender(g).toDataURL(), semRender(cl.C).toDataURL()];
      }
      if (f % 300 === 0) return sleep(0);
    });
    unseed();
    expect(!bad, bad);
    expect(hushH === hushC, `silencio de la música: anfitrión ${hushH} frames, invitado ${hushC}`);
    TT.note = `${frames} frames, ${(bytes / frames | 0)} bytes/frame`;
  });

  // 8b. MÁS DE DOS JUGADORES (todos contra todos y equipos)
  function cfgMulti(stage, chars, outfits, teams) {
    const c = cfgOf(stage, chars[0], chars[1], outfits[0], outfits[1]);
    c.players = chars.map((char, i) => {
      const p = { device: 'test' + (i + 1), pal: i, team: teams ? teams[i] : i, char, level: 'hard', num: i + 1 };
      if (CHARACTERS[char].tinyme) { p.outfit = outfits[i] || nakedCode(); p.tinyHash = tinyPixelHash(TinyCode.decode(p.outfit)); }
      return p;
    });
    c.teams = !!teams; c.mode = teams ? '2v2' : chars.length === 3 ? '3ffa' : '4ffa';
    return c;
  }
  // cada uno hace unos golpes contra el siguiente rival y luego TODOS hacen su Ultimate, uno tras otro
  const MULTI_MOVES = ['jab', 'fsmash', 'nspc', 'sspc', 'dspc', 'uspc', 'nair', 'rubyCb'];
  function multiScript(g) {
    const steps = [], F = g.fighters, n = F.length, M = g.stage.main, cx = (M.x1 + M.x2) / 2;
    const foe = i => F.find(f => f !== F[i] && !g.allies(f, F[i]));
    const spread = (a, v) => { let k = 0; for (const f of F) if (f !== a && f !== v) { put(f, k++ % 2 ? M.x2 - 16 : M.x1 + 16, M.y, M); f.dir = k % 2 ? 1 : -1; } };
    let t = 0;
    for (let i = 0; i < n; i++) for (const m of MULTI_MOVES) {
      steps.push({ at: t, fn: () => { const a = F[i], v = foe(i), air = AIR.has(m); spread(a, v);
        put(a, cx - 14, air ? M.y - 30 : M.y, air ? null : M); put(v, cx + 10, M.y, M); a.dir = 1; v.dir = -1; v.dmg = 40; a.startMove(m, g); } });
      t += 40;
    }
    const ults = [];
    for (let i = 0; i < n; i++) {
      const go = retry => () => {
        const a = F[i], v = foe(i);
        if (retry && v.lastHitBy === a && v.dmg >= 20) return;          // ya salió (si algo lo interrumpió, p. ej. un géiser, se repite)
        g.projectiles.length = 0; g.zones.length = 0;                     // (campo limpio: que nada lo interrumpa)
        spread(a, v); put(a, cx - 14, M.y, M); put(v, cx + 8, M.y, M); a.dir = 1; v.dir = -1; v.dmg = 0; v.lastHitBy = null;
        if (!retry) ults.push({ a, v, others: [] });
        const u = ults.find(u => u.a === a); u.others = F.filter(f => f !== a && f !== v).map(f => [f, f.x, f.y]);
        a.startMove('rubyUlt', g);
      };
      steps.push({ at: t, fn: go(false) }, { at: t + 60, fn: go(true) });
      t += 330;
    }
    return { steps, end: t + 60, ults };
  }
  const MULTI = [
    { name: '4 TinyME, todos contra todos', stage: 'hielo', chars: ['tinyme_pillo', 'tinyme_rockero', 'tinyme_pintor', 'tinyme_luchador'] },
    { name: '3 jugadores (2 TinyME + Coloso)', stage: 'balanza', chars: ['tinyme_constructor', 'coloso', 'tinyme_pillo'] },
    { name: 'equipos 2 contra 2 (TinyME + Redstein contra TinyME + Runa)', stage: 'hielo', chars: ['tinyme_pintor', 'redstein', 'tinyme_constructor', 'runa'], teams: [0, 0, 1, 1] },
    { name: 'equipos 2 contra 2 (dos TinyME por equipo)', stage: 'fortaleza', chars: ['tinyme_rockero', 'tinyme_luchador', 'tinyme_pillo', 'tinyme_constructor'], teams: [0, 0, 1, 1] },
  ].filter(m => STAGE_ORDER.includes(m.stage));
  for (const m of MULTI) test(`Varios jugadores · ${m.name}: golpes y Ultimates`, () => {
    const probs = [];
    seed(21); const g = newGame(cfgMulti(m.stage, m.chars, m.chars.map((_, i) => randCode(300 + i)), m.teams));
    const S = multiScript(g); let cur = null, petBad = 0, moved = '';
    try {
      runScript(g, S.steps, S.end, (g2, f) => {
        if (f % 4 === 0) semRender(g2);
        const D = g2.duo;
        if (D && D.ult) {
          const u = S.ults.find(u => u.a === D.a); if (u && cur !== u) { cur = u; u.started = true; u.d0 = u.v.dmg; u.st0 = u.v.stocks; }
          if (D.t - D.pre > 30) for (const q of g2.fighters) if (q._pet && !q._pet.gone) petBad++;
          for (const [q, x, y] of cur ? cur.others : []) if ((Math.abs(q.x - x) > 0.5 || Math.abs(q.y - y) > 0.5) && !moved) moved = `${q.ch.id} se movió durante el Ultimate de ${D.a.ch.id}`;
        } else if (cur) { cur.dmg = cur.v.dmg - cur.d0; cur.ko = cur.v.stocks !== cur.st0; cur = null; }
      });
    } catch (e) { unseed(); fail(`ERROR: ${e.message} ${(e.stack || '').split('\n')[1] || ''}`); }
    unseed();
    for (const u of S.ults) {
      if (!u.started) probs.push(`el Ultimate de ${u.a.ch.id} no empezó`);
      else if (u.ko) probs.push(`el Ultimate de ${u.a.ch.id} hizo KO directo`);
      else if (!(u.dmg >= 20)) probs.push(`el Ultimate de ${u.a.ch.id} hizo poco daño (${u.dmg})`);
    }
    if (moved) probs.push(moved + ' (los demás tienen que quedarse quietos)');
    if (petBad) probs.push('alguna mascota no se esfumó durante un Ultimate');
    if (m.teams) for (const u of S.ults) if (g.allies(u.a, u.v)) probs.push(`${u.a.ch.id} usó el Ultimate contra un compañero`);
    expect(!probs.length, probs.join(' · '));
  });
  for (const m of MULTI) test(`Varios jugadores · ${m.name}: nada depende de la ropa`, () => {
    const sigs = [];
    for (const k of [0, 1]) {
      seed(23); const g = newGame(cfgMulti(m.stage, m.chars, m.chars.map((_, i) => k ? randCode(500 + i) : nakedCode()), m.teams));
      const S = multiScript(g), out = []; runScript(g, S.steps, S.end, (g2, f) => { if (f % 3 === 0) out.push(sig(g2)); }); unseed(); sigs.push(out);
    }
    const i = sigs[0].findIndex((x, j) => x !== sigs[1][j]);
    expect(i < 0, `con ropa la pelea cambia en el frame ${i * 3}`);
  });
  for (const m of MULTI) test(`Varios jugadores · ${m.name}: en línea el invitado ve lo mismo`, async () => {
    seed(25); const cfg = cfgMulti(m.stage, m.chars, m.chars.map((_, i) => randCode(700 + i)), m.teams);
    const H = newGame(cfg), cl = makeClient(cfg), S = multiScript(H); let bad = null, bytes = 0, frames = 0;
    runScript(H, S.steps, S.end, (g, f) => {
      bytes += cl.receive(g); frames++;
      if (bad || f % 2) return;
      if (semHash(g) !== semHash(cl.C)) { bad = `frame ${f}: distinto (${g.fighters.map(x => `${x.ch.id}:${x.st}/${x.moveName || '-'}`).join(' ')})`; TT.lastDiff = [semRender(g).toDataURL(), semRender(cl.C).toDataURL()]; }
    });
    unseed();
    expect(!bad, bad);
    TT.note = `${frames} frames, ${(bytes / frames | 0)} bytes/frame`;
  });
  // ¡DUPLA! en equipos: un TinyME agarra y su compañero golpea (y al revés: un TinyME como víctima de una dupla grande)
  test('Equipos: ¡DUPLA! con un TinyME (agarra él, lo ayuda a agarrar, o es la víctima)', () => {
    const probs = [];
    const tryDuo = (chars, holder, hitter, victim, dmg) => {
      seed(31); const g = newGame(cfgMulti('hielo', chars, chars.map((_, i) => randCode(900 + i)), [0, 0, 1, 1]));
      const F = g.fighters, M = g.stage.main, cx = (M.x1 + M.x2) / 2, a = F[holder], b = F[hitter], v = F[victim];
      for (const f of F) put(f, f === a || f === b || f === v ? cx : M.x1 + 20, M.y, M);
      put(a, cx - 12, M.y, M); put(v, cx, M.y, M); put(b, cx + 16, M.y, M); a.dir = 1; b.dir = -1; v.dmg = dmg;
      a.startMove('grab', g); let held = false, duo = null, simple = false, err = '';
      try {
        for (let i = 0; i < 160; i++) {
          game = g; g.step({});
          if (!held && a.st === 'hold' && a.holding === v) { held = true; put(b, v.x + 12, M.y, M); b.dir = -1; b.startMove('grab', g); }   // (la dupla: el compañero también lo agarra)
          if (g.duo && !duo) duo = g.duo.kind;
          if (v.duoA) simple = true;
          if (i % 4 === 0) semRender(g);
        }
      } catch (e) { err = e.message; }
      unseed(); game = null;
      const who = `${a.ch.id} agarra, ${b.ch.id} golpea, ${v.ch.id} recibe`;
      if (err) probs.push(`${who}: ERROR ${err}`);
      else if (!held) probs.push(`${who}: el agarre no entró`);
      else if (!duo && !simple) probs.push(`${who}: no hubo ¡DUPLA!`);
      return duo || (simple ? 'simple' : '-');
    };
    const kinds = [];
    kinds.push(tryDuo(['tinyme_pillo', 'redstein', 'bloque', 'runa'], 0, 1, 2, 20));          // el TinyME agarra
    kinds.push(tryDuo(['redstein', 'tinyme_rockero', 'bloque', 'runa'], 0, 1, 2, 20));         // el TinyME agarra al que ya sujeta su compañero
    kinds.push(tryDuo(['redstein', 'runa', 'tinyme_luchador', 'coloso'], 0, 1, 2, 90));        // el TinyME es la víctima de una dupla grande
    expect(!probs.length, probs.join(' · '));
    expect(kinds[2] === 'redstein+runa', 'con un TinyME de víctima no salió la dupla grande de Redstein y Runa (' + kinds[2] + ')');
    TT.note = 'duplas: ' + kinds.join(', ');
  });

  // 9. Reglas propias de cada estilo
  test('Pintor: el charco no se sale de la plataforma y los pies se pegan', () => {
    seed(4); const g = newGame(cfgOf('balanza', 'tinyme_pintor', 'redstein'));
    const a = g.fighters[0], v = g.fighters[1], M = g.stage.main;
    put(a, M.x2 - 6, M.y, M); a.dir = 1; put(v, M.x1 + 10, M.y, M);
    a.startMove('dspc', g); for (let i = 0; i < 80; i++) { game = g; g.step({}); }
    const z = g.zones.find(z => z.owner === a); unseed();
    expect(z, 'no hay charco');
    expect(z.x1 >= M.x1 - 0.5 && z.x2 <= M.x2 + 0.5, `charco ${z.x1 | 0}–${z.x2 | 0} fuera de la plataforma ${M.x1}–${M.x2}`);
    // un rival dentro del charco salta muy poquito
    seed(4); const g2 = newGame(cfgOf('hielo', 'tinyme_pintor', 'redstein')); const a2 = g2.fighters[0], v2 = g2.fighters[1], M2 = g2.stage.main, cx = (M2.x1 + M2.x2) / 2;
    put(a2, cx - 30, M2.y, M2); a2.dir = 1; put(v2, cx + 60, M2.y, M2);
    a2.startMove('dspc', g2); for (let i = 0; i < 70; i++) { game = g2; g2.step({}); }
    const z2 = g2.zones.find(z => z.owner === a2); put(v2, (z2.x1 + z2.x2) / 2, M2.y, M2);
    let minY = v2.y; for (let i = 0; i < 40; i++) { game = g2; g2.step({ test2: Object.assign(blankInput(), { jump: i < 12 }) }); minY = Math.min(minY, v2.y); }
    unseed();
    expect(M2.y - minY < 10, `en el charco saltó ${Math.round(M2.y - minY)} px (deberían ser saltitos)`);
  });
  test('Constructor: el bloque atraviesa plataformas finas y el martillazo entierra', () => {
    seed(4); const g = newGame(cfgOf('hielo', 'tinyme_constructor', 'redstein')); const a = g.fighters[0], v = g.fighters[1], M = g.stage.main, cx = (M.x1 + M.x2) / 2;
    put(a, cx - 40, M.y, M); put(v, cx + 4, M.y, M); a.dir = 1; v.dmg = 30; const d0 = v.dmg;
    a.startMove('nspc', g); for (let i = 0; i < 70; i++) { game = g; g.step({}); }
    expect(v.dmg > d0, 'el bloque no golpeó');
    put(v, cx, M.y, M); a.x = cx - 4; a.y = M.y - 40; a.grounded = false; a.plat = null; a.setSt('air'); a.dir = 1;
    a.startMove('dspc', g); let buried = 0; for (let i = 0; i < 60; i++) { game = g; g.step({}); if (v.buryT > 0) buried++; }
    unseed();
    expect(buried > 0, 'no enterró al rival');                         // (luego la onda del aterrizaje lo desentierra: es el combo)
  });
  test('Rockero: pega más en el pulso y el amplificador va de uno en uno', () => {
    const ch = CHARACTERS.tinyme_rockero, B = ch.art.BEAT;
    seed(4); const g = newGame(cfgOf('hielo', 'tinyme_rockero', 'redstein')); const a = g.fighters[0];
    a.startMove('jab', g);
    g.frame = B * 10; const on = ch.hitMul(a, g, { d: 3 }); g.frame = B * 10 + 15; const off = ch.hitMul(a, g, { d: 3 });
    expect(on > 1 && off === 1, `pulso ${on}, fuera ${off}`);
    expect(ch.hitMul(a, g, { d: 3, noBeat: true }) === 1, 'noBeat no se respeta');
    const M = g.stage.main, cx = (M.x1 + M.x2) / 2;
    for (let k = 0; k < 2; k++) { put(a, cx - 30 + k * 40, M.y, M); a.startMove('dspc', g); for (let i = 0; i < 30; i++) { game = g; g.step({}); } }
    unseed();
    expect(g.zones.filter(z => z.kind === 'amp').length === 1, 'hay más de un amplificador');
  });
  test('Pillo: una sola cáscara a la vez', () => {
    seed(4); const g = newGame(cfgOf('hielo', 'tinyme_pillo', 'redstein')); const a = g.fighters[0], M = g.stage.main, cx = (M.x1 + M.x2) / 2;
    for (let k = 0; k < 3; k++) { put(a, cx - 40 + k * 30, M.y, M); g.fighters[1].x = cx + 120; a.startMove('dspc', g); for (let i = 0; i < 40; i++) { game = g; g.step({}); } }
    unseed();
    const n = g.projectiles.filter(p => p.owner === a).length + g.zones.filter(z => z.owner === a).length;
    expect(n <= 1, `${n} cáscaras a la vez`);
  });

  // ---------- burlas ----------
  const BURLA_IDS = () => Object.keys(CHARACTERS).filter(id => CHARACTERS[id].burla);
  const tntIn = on => Object.assign(blankInput(), { tnt: on });
  test('Burlas: cada luchador y estilo tiene la suya, entra y vuelve al suelo (y se dibuja)', () => {
    const ids = BURLA_IDS(), errs = [];
    for (const id of ['redstein', 'brisa', 'runa', 'bloque', 'maniqui', 'coloso', ...STYLES.map(tid)]) if (!ids.includes(id)) errs.push(id + ': sin burla');
    for (const id of ids) {
      seed(7); const g = newGame(cfgOf('hielo', id, 'redstein')); const a = g.fighters[0], v = g.fighters[1], M = g.stage.main, cx = (M.x1 + M.x2) / 2;
      put(a, cx - 30, M.y, M); put(v, cx + 90, M.y, M);
      let seen = false, back = false;
      const dur = a.ch.burla.dur;
      try {
        for (let i = 0; i < dur + 20; i++) {
          game = g; g.step({ test1: tntIn(i === 0) });
          if (a.st === 'burla') { seen = true; if (i % 4 === 0) semRender(g); }
          else if (seen && a.st === 'ground') { back = true; break; }
        }
      } catch (e) { errs.push(id + ': ' + e.message); }
      unseed();
      if (!seen) errs.push(id + ': no entró en la burla');
      else if (!back) errs.push(id + ': no volvió al suelo');
    }
    expect(!errs.length, errs.join(' · '));
    TT.note = ids.length + ' burlas';
  });
  test('Burlas: no en el aire, ni corriendo, ni con objeto; un golpe la corta', () => {
    seed(7); const g = newGame(cfgOf('hielo', 'redstein', 'bloque')); const a = g.fighters[0], v = g.fighters[1], M = g.stage.main, cx = (M.x1 + M.x2) / 2;
    put(a, cx, M.y - 40, null); put(v, cx + 90, M.y, M);
    for (let i = 0; i < 3; i++) { game = g; g.step({ test1: tntIn(i === 0) }); }
    expect(a.st !== 'burla', 'se burló en el aire');
    put(a, cx, M.y, M);
    for (let i = 0; i < 3; i++) { game = g; g.step({ test1: Object.assign(tntIn(i === 0), { mx: 1 }) }); }
    expect(a.st !== 'burla', 'se burló corriendo');
    put(a, cx, M.y, M); a.item = { id: Object.keys(ITEMS)[0], uses: 3 };
    for (let i = 0; i < 3; i++) { game = g; g.step({ test1: tntIn(i === 0) }); }
    expect(a.st !== 'burla', 'se burló con un objeto en la mano');
    a.item = null;
    for (let i = 0; i < 10; i++) { game = g; g.step({}); }
    put(a, cx, M.y, M); put(v, cx + 14, M.y, M); a.dir = 1; v.dir = -1; const d0 = a.dmg;
    game = g; g.step({ test1: tntIn(true) });
    expect(a.st === 'burla', 'no empezó la burla (' + a.st + ')');
    for (let i = 0; i < 6; i++) { game = g; g.step({}); }
    v.startMove('jab', g);
    for (let i = 0; i < 20; i++) { game = g; g.step({}); }
    unseed();
    expect(a.dmg > d0, 'el golpe no conectó');
    expect(a.st !== 'burla', 'el golpe no cortó la burla');
  });
  test('Burlas: la CPU que te saca se ríe de ti (si tiene tiempo)', () => {
    seed(7); const cfg = cfgOf('hielo', 'maniqui', 'redstein'); cfg.players[0].device = 'cpu'; cfg.players[0].level = 'hard';
    const g = newGame(cfg); const k = g.fighters[0], v = g.fighters[1], M = g.stage.main, cx = (M.x1 + M.x2) / 2;
    put(k, cx, M.y, M);
    v.lastHitBy = k; v.lastHitT = g.frame;
    const r = Math.random; Math.random = () => 0; g.ko(v); Math.random = r;
    expect(k.tauntWant > 0, 'tras el KO no quiso burlarse');
    let seen = false;
    for (let i = 0; i < 300 && !seen; i++) { game = g; g.step({}); if (k.st === 'burla') seen = true; }
    unseed();
    expect(seen, 'la CPU nunca se burló');
  });

  test('Burlas: si la pelea se acaba en plena burla, la pose de victoria sale bien (CPU incluida)', () => {
    const errs = [];
    for (const [who, cpu] of [['tinyme_pillo', true], ['maniqui', true], ['coloso', false]]) {
      seed(5); const cfg = cfgOf('hielo', who, 'redstein'); cfg.stocks = 1; if (cpu) cfg.players[0].device = 'cpu';
      const g = newGame(cfg); const a = g.fighters[0], v = g.fighters[1], M = g.stage.main, cx = (M.x1 + M.x2) / 2;
      put(a, cx, M.y, M); put(v, cx + 100, M.y, M); a.dir = 1;
      a.startBurla(g); for (let i = 0; i < 20; i++) { game = g; g.step({}); }          // (el Pillo ya se ha dado la vuelta)
      a.tauntWant = 300;
      v.lastHitBy = a; v.lastHitT = g.frame; g.ko(v);                                     // la última vida: se acaba
      for (let i = 0; i < 260 && a.st !== 'win'; i++) { game = g; g.step({}); if (a.st === 'burla') { errs.push(who + ': se burló en la victoria'); break; } }
      unseed();
      if (a.st !== 'win') errs.push(`${who}: sin pose de victoria (${a.st})`);
      else if (a.dir !== 1) errs.push(who + ': gana mirando al revés');
      if (a.tauntWant > 0) errs.push(who + ': la CPU aún quiere burlarse');
    }
    expect(!errs.length, errs.join(' · '));
  });
  test('En línea: el invitado ve cada burla igual que el anfitrión (incluido el giro del Pillo)', async () => {
    const errs = []; let n = 0;
    for (const id of BURLA_IDS()) {
      seed(11); const cfg = cfgOf('hielo', id, 'tinyme_rockero', randCode(303), randCode(404));
      const H = newGame(cfg), cl = makeClient(cfg); const a = H.fighters[0], v = H.fighters[1], M = H.stage.main, cx = (M.x1 + M.x2) / 2;
      put(a, cx - 30, M.y, M); put(v, cx + 90, M.y, M);
      for (let i = 0; i < a.ch.burla.dur + 10; i++) {
        game = H; H.step({ test1: tntIn(i === 2) }); cl.receive(H); n++;
        if (i % 2) continue;
        if (semHash(H) !== semHash(cl.C)) { errs.push(`${id}: distinto en t=${a.t} (${a.st})`); TT.lastDiff = [semRender(H).toDataURL(), semRender(cl.C).toDataURL()]; break; }
      }
      unseed(); await sleep(0);
    }
    expect(!errs.length, errs.join(' · '));
    TT.note = n + ' frames';
  });

  // ---------- TORNEO ----------
  const TOPTS = { stocks: 1, time: 0, items: false, ruby: true, events: false, level: 'hard' };
  const tHumans = n => [['redstein', 'k1'], ['brisa', 'k2'], ['tinyme_pillo', 'k3'], ['coloso', 'k4']].slice(0, n)
    .map(([char, dev], i) => Object.assign({ dev, char, num: i + 1, col: '#ffffff' }, CHARACTERS[char].tinyme ? { outfit: randCode(70 + i) } : {}));
  // deja el combate actual como lo pida (CPU contra CPU, o con un jugador)
  function tSetMatch(wantCpu) {
    const S = Torneo.state, m = Torneo._test.cur(), isC = i => S.E[i].kind === 'cpu';
    const pool = S.E.map((e, i) => i).filter(i => i !== m.a && i !== m.b);
    const swap = (slot, cond) => { if (cond(S.E[m[slot]])) return; const j = pool.find(i => cond(S.E[i])); if (j == null) return; [S.E[m[slot]], S.E[j]] = [S.E[j], S.E[m[slot]]]; pool.splice(pool.indexOf(j), 1); };
    if (wantCpu) { swap('a', e => e.kind === 'cpu'); swap('b', e => e.kind === 'cpu'); }
    else swap('a', e => e.kind === 'human');
    return isC(m.a) && isC(m.b);
  }
  function tDone() { Torneo._test.reset(); game = null; go('title'); }
  test('Torneo: siempre 8, las CPU al azar con la misma dificultad, cuadro sorteado y arenas al azar', () => {
    const errs = [], seats = new Set(), stages = new Set();
    for (let run = 0; run < 24; run++) {
      const nh = 1 + run % 4;
      Torneo.begin(tHumans(nh), Object.assign({}, TOPTS));
      const S = Torneo.state, E = S.E;
      if (E.length !== 8) errs.push('son ' + E.length);
      if (E.filter(e => e.kind === 'human').length !== nh) errs.push('jugadores: ' + E.filter(e => e.kind === 'human').length);
      for (const e of E) if (!CHARACTERS[e.char]) errs.push('luchador raro: ' + e.char);
      for (const e of E) if (e.kind === 'cpu' && CHARACTERS[e.char].tinyme && !e.outfit) errs.push('CPU TinyME sin disfraz');
      seats.add(E.findIndex(e => e.dev === 'k1'));
      for (let i = 0; i < 4; i++) {
        const cfg = Torneo._test.fightCfg(); stages.add(cfg.stage);
        if (!cfg.tourney || cfg.players.length !== 2) errs.push('pelea mal armada');
        for (const p of cfg.players) if (p.device === 'cpu' && p.level !== 'hard') errs.push('CPU en ' + p.level);
        if (cfg.players[0].pal === cfg.players[1].pal) errs.push('mismo color en los dos lados');
        if (!STAGE_ORDER.includes(cfg.stage)) errs.push('arena rara ' + cfg.stage);
      }
    }
    if (seats.size < 4) errs.push('el cuadro casi no cambia (J1 solo en ' + [...seats] + ')');
    if (stages.size < 3) errs.push('casi siempre la misma arena');
    tDone();
    expect(!errs.length, errs.join(' · '));
  });
  test('Torneo: CPU contra CPU se vota — gana la mayoría; empate o nadie vota = se simula', () => {
    const errs = [], D = Torneo._test.DUR;
    const cases = [[{ k1: 'watch', k2: 'watch' }, 'watch'], [{ k1: 'watch', k2: 'sim' }, 'sim'], [{ k1: 'watch' }, 'watch'], [{}, 'sim'], [{ k1: 'sim', k2: 'sim' }, 'sim']];
    for (const [votes, want] of cases) {
      Torneo.begin(tHumans(2), Object.assign({}, TOPTS));
      if (!tSetMatch(true)) { errs.push('no se pudo armar CPU contra CPU'); continue; }
      Torneo._test.setPhase('next');
      for (let i = 0; i < D.nextCpu + 2; i++) Torneo.step();
      if (Torneo.state.phase !== 'vote') { errs.push('no se votó (' + Torneo.state.phase + ')'); continue; }
      const V = Torneo._test.voters().map(v => v.key).sort().join();
      if (V !== 'k1,k2') errs.push('votan: ' + V);
      for (const k in votes) Torneo.vote(k, votes[k]);
      Torneo.vote('intruso', 'watch');                                    // quien no está en la sala no cuenta
      let n = 0; while (Torneo.state.phase === 'vote' && n++ < D.vote + 5) Torneo.step();
      const S = Torneo.state;
      if (S.res !== want) errs.push(`${JSON.stringify(votes)} → ${S.res} (tocaba ${want})`);
      const all = Object.keys(votes).length === 2;
      if (all && n > 40) errs.push('todos votaron y aún así esperó ' + n + ' frames');
      if (!all && n < D.vote - 2) errs.push('cerró la votación antes de tiempo');
      for (let i = 0; i < D.voteRes + 2; i++) Torneo.step();
      if (want === 'sim' && S.phase !== 'sim') errs.push('no simuló (' + S.phase + ')');
      if (want === 'watch' && screen !== 'vs' && screen !== 'game') errs.push('no empezó la pelea (' + screen + ')');
      if (want === 'sim') {
        const m = Torneo._test.cur(), r0 = S.round;
        for (let i = 0; i < D.sim + 2; i++) Torneo.step();
        if (m.w !== S.simW) errs.push('la simulación no dio el ganador que mostró');
        const nx = S.M[r0 + 1][0]; if (nx.a !== (m.w ? m.b : m.a)) errs.push('el ganador simulado no pasó de ronda');
      }
      game = null;
    }
    tDone();
    expect(!errs.length, errs.join(' · '));
  });
  test('Torneo: el cuadro avanza bien hasta el campeón (cuartos → semis → final)', () => {
    const errs = [];
    for (let run = 0; run < 12; run++) {
      seed(900 + run);
      Torneo.begin(tHumans(1 + run % 4), Object.assign({}, TOPTS));
      const S = Torneo.state; let guard = 0;
      while (S.phase !== 'champ' && guard++ < 40) {
        if (S.phase !== 'next') { Torneo._test.setPhase('next'); continue; }
        const m = Torneo._test.cur(); if (!m) { Torneo.step(); continue; }
        Torneo._test.resolve(Math.random() < 0.5 ? 0 : 1);
      }
      unseed();
      if (S.phase !== 'champ' && S.phase !== 'advance') errs.push('no llegó al campeón: ' + S.phase);
      // cada ganador está en la ronda siguiente, y el campeón ganó la final
      for (let r = 0; r < 2; r++) S.M[r].forEach((m, i) => { const w = m.w ? m.b : m.a, n = S.M[r + 1][i >> 1]; if ((i & 1 ? n.b : n.a) !== w) errs.push(`r${r} c${i}: el ganador no pasó`); });
      const F = S.M[2][0]; if (S.champ !== (F.w ? F.b : F.a)) errs.push('el campeón no es el ganador de la final');
      const seen = new Set(); for (const m of S.M[0]) { seen.add(m.a); seen.add(m.b); } if (seen.size !== 8) errs.push('en cuartos no están los 8');
    }
    tDone();
    expect(!errs.length, errs.join(' · '));
  });
  test('Torneo: tras una pelea de verdad se vuelve al cuadro con el ganador; quien se va queda como CPU', () => {
    const errs = [];
    seed(321);
    Torneo.begin(tHumans(2), Object.assign({}, TOPTS));
    tSetMatch(false);
    const S = Torneo.state, m = Torneo._test.cur(), hum = S.E[m.a];
    Torneo._test.setPhase('next');
    for (let i = 0; i < Torneo._test.DUR.auto + 2 && S.phase === 'next'; i++) Torneo.step();
    for (let i = 0; i < 3000 && screen === 'vs'; i++) VS.step(false);       // la pantalla VS
    if (S.phase !== 'fight' || !game) errs.push('no empezó la pelea');
    else {
      if (!game.cfg.tourney) errs.push('la pelea no sabe que es del torneo');
      if (game.fighters[0].device !== hum.dev) errs.push('el jugador no está en su pelea');
      game.phase = 'play'; game.phaseT = 300;
      const f = game.fighters[0]; f.stocks = 1; game.ko(f);            // pierde el jugador
      let n = 0; while (!(game.endSeq && game.endSeq.done) && n++ < 3000) game.step({});
      Torneo.fightOver(game);
      if (screen !== 'torneo') errs.push('no volvió al cuadro (' + screen + ')');
      if (m.w !== 1) errs.push('ganador mal: ' + m.w);
      if (!lostAt(S, m.a)) errs.push('el que perdió no figura eliminado');
    }
    // se va el otro jugador: una CPU sigue con su luchador
    const other = S.E.find(e => e.kind === 'human' && e.dev !== hum.dev), ch = other.char;
    Torneo.left(other.dev);
    if (other.kind !== 'cpu' || other.char !== ch) errs.push('al irse no quedó una CPU con su luchador');
    unseed(); tDone();
    expect(!errs.length, errs.join(' · '));
    function lostAt(S, e) { for (const r of S.M) for (const x of r) if (x.w >= 0 && (x.w ? x.a : x.b) === e) return true; return false; }
  });
  test('Torneo: el estado que viaja por la red es pequeño y el invitado dibuja lo mismo', () => {
    const errs = [];
    Torneo.begin(tHumans(3), Object.assign({}, TOPTS));
    const st = Torneo.netState(), js = JSON.stringify(st);
    if (js.length > 3000) errs.push('estado de ' + js.length + ' bytes');
    if (JSON.parse(js).E.length !== 8) errs.push('no viajan los 8');
    // se dibuja cada fase sin errores
    const c = mkCanvas(W, H).getContext('2d');
    for (const p of ['intro', 'next', 'vote', 'voteRes', 'sim', 'advance', 'champ']) {
      Torneo._test.setPhase(p); if (p === 'advance') Torneo.state.adv = { r: 0, i: 0 }; if (p === 'champ') Torneo.state.champ = 0;
      try { for (let i = 0; i < 3; i++) Torneo.render(c); } catch (e) { errs.push(p + ': ' + e.message); }
    }
    tDone();
    expect(!errs.length, errs.join(' · '));
  });

  // ---------- correr todo ----------
  async function run(log, filter) {
    let ok = 0, bad = 0; const t0 = performance.now();
    for (const t of T) {
      if (filter && !filter(t.name)) continue;
      TT.note = '';
      const t1 = performance.now();
      try { await t.fn(); ok++; log('✓ ' + t.name + (TT.note ? ' — ' + TT.note : '') + `  (${((performance.now() - t1) / 1000).toFixed(1)} s)`, 'ok'); }
      catch (e) { bad++; log('✗ ' + t.name + ': ' + e.message, 'bad'); }
      unseed(); game = null;
      await sleep(0);
    }
    log(`${bad ? '✗' : '✓'} ${ok} pruebas bien, ${bad} mal · ${((performance.now() - t0) / 1000).toFixed(0)} s`, bad ? 'bad' : 'ok');
    return { ok, bad };
  }
  return { run, list: () => T.map(t => t.name), STYLES, quant, sleep, multiScript, cfgMulti, seed, unseed, randCode, nakedCode, cfgOf, semRender, semHash, pixHash, sig, moveScript, runScript, newGame, put };
})();
