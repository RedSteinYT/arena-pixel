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
  const randCode = n => { seed(n); const c = TinyCode.encode(tinyRandomOutfit()); unseed(); return c; };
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
  return { run, list: () => T.map(t => t.name), STYLES, quant, sleep, seed, unseed, randCode, nakedCode, cfgOf, semRender, semHash, pixHash, sig, moveScript, runScript, newGame, put };
})();
