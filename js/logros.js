'use strict';
// ============================================================
//  LOGROS — 40 logros en 5 niveles (bronce, plata, oro, rubí y DIOS DE RUBÍ)
// ------------------------------------------------------------
//  · Se guardan en este navegador (como tu TinyME y tu nombre).
//  · Cadena siempre igual: hazaña → se desbloquea su logro → el logro da su recompensa.
//    Las recompensas son piezas de TinyME (js/characters/tinyme_premios.js, con def.reward = id
//    del logro). El código del disfraz viaja por la red, así que en línea todos las ven.
//  · En la pelea no se toca la simulación: Logros.frame(g) solo MIRA el estado de los
//    luchadores (que también llega a los invitados en línea) y Logros.fightEnd(g) lo cuenta
//    al terminar. Los "míos" son los jugadores humanos de este navegador.
//  · Al entrar al juego se revisa lo que ya estaba hecho antes de que existieran los logros
//    (tutorial completo, tu TinyME, el récord de la torre).
// ============================================================
const Logros = (() => {
  const KEY = 'arenaPixel.logros';
  const TIERS = [
    { id: 'bronce', name: 'BRONCE', sub: 'Se consiguen jugando y descubriendo',
      l: '#ffd0a0', m: '#e0905a', d: '#a85a30', k: '#5e2a14', rib: ['#5a8cff', '#2e4ab0'] },
    { id: 'plata', name: 'PLATA', sub: 'Piden tiempo o práctica',
      l: '#ffffff', m: '#cfd6ea', d: '#8a94b4', k: '#4a5272', rib: ['#ff5a5a', '#a81c30'] },
    { id: 'oro', name: 'ORO', sub: 'Hazañas',
      l: '#fff6b0', m: '#ffd34a', d: '#d0901c', k: '#7a4a0c', rib: ['#a46cff', '#5a2ab0'] },
    { id: 'rubi', name: 'RUBÍ', sub: 'Muy difíciles o muy largos',
      l: '#ffb8c8', m: '#ff4a6a', d: '#c0183a', k: '#5e0820', rib: ['#ffd34a', '#c8901e'] },
    { id: 'dios', name: 'DIOS DE RUBÍ', sub: 'El logro definitivo',
      l: '#ffd0da', m: '#ff3a5e', d: '#b0102e', k: '#4a0418', rib: ['#24203a', '#100c20'] },
  ];

  // ---------- emblemas (9×9) grabados en el centro de cada medalla ----------
  const G = {
    espada: ['.......##', '......###', '.....###.', '#...###..', '.#.###...', '..###....', '.###.#...', '###...#..', '##.......'],
    ko: ['.#...#..#', '..#.#..#.', '#..###...', '..#####.#', '.#######.', '..#####..', '#..###.#.', '..#..#...', '.#.....#.'],
    lengua: ['..#####..', '.#.....#.', '#.#...#.#', '#.......#', '#.#####.#', '#..#.#..#', '.#..#..#.', '..#####..', '.........'],
    birrete: ['....#....', '..#####..', '#########', '..#####.#', '..#...#.#', '..#####.#', '........#', '.......##', '.........'],
    puno: ['.........', '..####...', '.#.#.#.#.', '.#######.', '.#######.', '.######..', '..#####..', '..####...', '.........'],
    pin: ['...###...', '..#####..', '.###.###.', '.##...##.', '.###.###.', '..#####..', '...###...', '....#....', '..#####..'],
    gente: ['....#....', '...###...', '.#..#..#.', '###...###', '.#.###.#.', '##.###.##', '#..###..#', '...#.#...', '.........'],
    mascara: ['.#######.', '#########', '##.###.##', '#########', '###...###', '.##...##.', '..#####..', '...###...', '.........'],
    camiseta: ['.##...##.', '####.####', '#########', '.#######.', '..#####..', '..#####..', '..#####..', '..#####..', '.........'],
    caja: ['.#.....#.', '..#.#.#..', '#########', '#...#...#', '#########', '#...#...#', '#...#...#', '#########', '.........'],
    nube: ['...###...', '.#######.', '#########', '.#######.', '....##...', '...##....', '..####...', '....#....', '...#.....'],
    corazon: ['.#..#..#.', '.##.#.##.', '##.###.##', '#########', '#########', '.#######.', '..#####..', '...###...', '....#....'],
    gema: ['..#####..', '.##.#.##.', '#########', '.#######.', '..#####..', '...###...', '....#....', '.........', '.........'],
    cruz: ['.........', '##.....##', '###...###', '.###.###.', '..#####..', '.###.###.', '###...###', '##.....##', '.........'],
    globo: ['..#####..', '.#.#.#.#.', '#..#.#..#', '#########', '#..#.#..#', '#########', '#..#.#..#', '.#.#.#.#.', '..#####..'],
    arena: ['#########', '.#.....#.', '..#...#..', '...#.#...', '....#....', '...#.#...', '..#.#.#..', '.#.###.#.', '#########'],
    estrella: ['....#....', '...###...', '#########', '.#######.', '..#####..', '..##.##..', '.##...##.', '.#.....#.', '.........'],
    espadas: ['#.......#', '.#.....#.', '..#...#..', '...#.#...', '....#....', '...#.#...', '.##...##.', '.##...##.', '.........'],
    escudo: ['#########', '#.......#', '#.##.##.#', '#.##.##.#', '#.......#', '.#.....#.', '..#...#..', '...###...', '.........'],
    remolino: ['..#####..', '.#.....#.', '#..###..#', '#.#...#.#', '#.#.#.#.#', '#.#..#..#', '#..##...#', '.#.....#.', '..#####..'],
    gemas: ['#..###..#', '..##.##..', '.#######.', '..#####..', '...###...', '....#....', '#.......#', '.........', '.........'],
    torre: ['.#.#.#.#.', '.#######.', '..#####..', '..##.##..', '..#####..', '..##.##..', '..#####..', '.#######.', '.........'],
    puerta: ['..#####..', '.#.....#.', '#..###..#', '#.#...#.#', '#.#...#.#', '#.#..##.#', '#.#...#.#', '#.#...#.#', '#########'],
    trofeo: ['#########', '##.###.##', '#.#####.#', '.#######.', '..#####..', '...###...', '....#....', '..#####..', '.#######.'],
    antena: ['.#######.', '#.......#', '..#####..', '.#.....#.', '...###...', '..#...#..', '....#....', '....#....', '...###...'],
    sol: ['....#....', '.#..#..#.', '..#.#.#..', '...###...', '####.####', '...###...', '..#.#.#..', '.#..#..#.', '....#....'],
    rayoEsc: ['#########', '#...#...#', '#..##...#', '#.####..#', '#...###.#', '.#..##.#.', '..#.#.#..', '...###...', '....#....'],
    nubeSuave: ['.........', '...###...', '..#####..', '.########', '#########', '#########', '.#######.', '.........', '.........'],
    llama: ['....#....', '...##....', '...###.#.', '..#####..', '.###.###.', '.##...##.', '.##...##.', '..##.##..', '...###...'],
    corona: ['.........', '#...#...#', '##.###.##', '#########', '#.#.#.#.#', '#########', '#########', '.........', '.........'],
    rayo: ['.....###.', '....###..', '...###...', '..######.', '.....##..', '....##...', '...##....', '..##.....', '.#.......'],
    alas: ['.........', '#.......#', '##.....##', '###.#.###', '.#######.', '..#####..', '...#.#...', '.........', '.........'],
    reloj: ['...###...', '..#####..', '.#.....#.', '#...#...#', '#...#...#', '#....##.#', '#.......#', '.#.....#.', '..#####..'],
    casco: ['...###...', '..#####..', '.###.###.', '.##...##.', '.##.#.##.', '.##.#.##.', '.##.#.##.', '.##...##.', '.........'],
    arcoiris: ['.........', '..#####..', '.#.....#.', '#..###..#', '#.#...#.#', '#.#...#.#', '.........', '.........', '.........'],
    torreCorona: ['....#....', '...###...', '.#.#.#.#.', '.#######.', '..##.##..', '..#####..', '..##.##..', '.#######.', '.........'],
    estrellas: ['.#.....#.', '###...###', '.#..#..#.', '...###...', '....#....', '.#.....#.', '###...###', '.#.....#.', '.........'],
    satelite: ['#.......#', '##..#..##', '###.#.###', '##.###.##', '#.#####.#', '...###...', '....#....', '...#.#...', '.........'],
    ave: ['#.......#', '##.....##', '.##.#.##.', '..#####..', '...###...', '..#####..', '...#.#...', '..#...#..', '.........'],
    dios: ['#.#.#.#.#', '#########', '.........', '.#######.', '#########', '.#######.', '..#####..', '...###...', '....#....'],
  };

  // ---------- la lista ----------
  //  st: estado guardado (contadores y colecciones). goal: [actual, meta] para la barra de progreso.
  const n = (o) => Object.keys(o || {}).length;
  const FIGHTERS = () => CHAR_ORDER.filter(id => !CHARACTERS[id].tinyme).concat(TINY_STYLES.map(s => 'tinyme_' + s));
  const BASES = () => CHAR_ORDER.map(id => (CHARACTERS[id].tinyme ? 'tinyme' : id));
  const STAGES = () => STAGE_ORDER.filter(id => id !== 'entrenamiento');
  const EVENTS = () => { const L = []; for (const k in STAGE_EVENTS) for (const d of STAGE_EVENTS[k]) L.push(d.id); return L; };
  const ITEM_IDS = () => Object.keys(ITEMS);
  const LESSON_IDS = () => (typeof Tutorial !== 'undefined' ? Tutorial.LESSONS.map(l => l.id) : []);
  const cnt = (o, ids) => ids.filter(id => o && o[id]).length;
  const LIST = [
    // ---------------- BRONCE ----------------
    { id: 'arena', t: 0, g: 'espada', name: '¡A la arena!', desc: 'Termina tu primera pelea.' },
    { id: 'ko', t: 0, g: 'ko', name: 'Primer KO', desc: 'Saca a un rival de la arena.' },
    { id: 'mirame', t: 0, g: 'lengua', name: 'Mírame bien', desc: 'Completa una burla sin que te la interrumpan con un golpe.' },
    { id: 'graduado', t: 0, g: 'birrete', name: 'Graduado', desc: 'Completa las 6 lecciones del Tutorial.', goal: s => [cnt(s.lessons, LESSON_IDS()), LESSON_IDS().length || 6] },
    { id: 'saco', t: 0, g: 'puno', name: 'Saco de boxeo', desc: 'Haz un combo de 10 golpes en Práctica.', goal: s => [Math.min(10, s.bestPrac || 0), 10] },
    { id: 'turista', t: 0, g: 'pin', name: 'Turista', desc: 'Pelea en las 4 arenas de batalla.', goal: s => [cnt(s.stages, STAGES()), STAGES().length] },
    { id: 'todos', t: 0, g: 'gente', name: 'Conoce a todos', desc: 'Pelea con cada uno de los luchadores.', goal: s => [cnt(s.chars, [...new Set(BASES())]), new Set(BASES()).size] },
    { id: 'caras', t: 0, g: 'mascara', name: 'Mil caras', desc: 'Pelea con los 5 estilos de TinyME.', goal: s => [cnt(s.styles, TINY_STYLES), TINY_STYLES.length] },
    { id: 'estilo', t: 0, g: 'camiseta', name: 'Mi propio estilo', desc: 'Guarda un TinyME con 5 piezas o más.' },
    { id: 'manos', t: 0, g: 'caja', name: 'Manos llenas', desc: 'Usa los 14 objetos: recoge cada arma y cada lanzable, y toca cada poder.', goal: s => [cnt(s.items, ITEM_IDS()), ITEM_IDS().length] },
    { id: 'clima', t: 0, g: 'nube', name: '¡Qué clima!', desc: 'Vive los 8 eventos de arena hasta el final.', goal: s => [cnt(s.events, EVENTS()), EVENTS().length] },
    { id: 'corazon', t: 0, g: 'corazon', name: 'Corazón ardiente', desc: 'Saca a un rival con el Comeback de Rubí.' },
    { id: 'ultimate', t: 0, g: 'gema', name: '¡ULTIMATE!', desc: 'Acierta tu primer Ultimate Ruby.' },
    { id: 'dupla', t: 0, g: 'cruz', name: '¡¡¡DUPLA!!!', desc: 'Haz una técnica en dupla con tu compañero de equipo.' },
    { id: 'hola', t: 0, g: 'globo', name: 'Hola, mundo', desc: 'Juega tu primera pelea en línea.' },
    // ---------------- PLATA ----------------
    { id: 'filo', t: 1, g: 'arena', name: 'Al filo', desc: 'Gana una Muerte súbita.' },
    { id: 'veterano', t: 1, g: 'estrella', name: 'Veterano', desc: 'Gana 50 peleas.', goal: s => [s.wins || 0, 50] },
    { id: 'duelista', t: 1, g: 'espadas', name: 'Duelista', desc: 'Gana 10 peleas 1 VS 1 contra CPU en difícil.', goal: s => [s.duel || 0, 10] },
    { id: 'una', t: 1, g: 'escudo', name: 'Uña y mugre', desc: 'Gana 10 peleas en EQUIPOS contra CPU en difícil.', goal: s => [s.team || 0, 10] },
    { id: 'caos', t: 1, g: 'remolino', name: 'Caos controlado', desc: 'Gana 10 de TODOS CONTRA TODOS contra 3 CPU en difícil.', goal: s => [s.ffa || 0, 10] },
    { id: 'ults', t: 1, g: 'gemas', name: 'Coleccionista de Ultimates', desc: 'Acierta el Ultimate Ruby de cada luchador y de cada estilo de TinyME.', goal: s => [cnt(s.ults, FIGHTERS()), FIGHTERS().length] },
    { id: 'escalador', t: 1, g: 'torre', name: 'Escalador', desc: 'Llega al piso 4 de la Torre.' },
    { id: 'puertas', t: 1, g: 'puerta', name: 'A las puertas', desc: 'Supera los 6 pisos de la Torre y llega a Claude.' },
    { id: 'campeon', t: 1, g: 'trofeo', name: '¡Campeón!', desc: 'Gana un Torneo.' },
    { id: 'sociable', t: 1, g: 'antena', name: 'Sociable', desc: 'Gana 25 peleas en línea.', goal: s => [s.wOnline || 0, 25] },
    // ---------------- ORO ----------------
    { id: 'claude', t: 2, g: 'sol', name: 'Claude vencido', desc: 'Derrota a Claude, el jefe final de la Torre.' },
    { id: 'parada', t: 2, g: 'rayoEsc', name: 'Parada perfecta', desc: 'Para el rayo gigante del golpe de gracia de Claude al primer intento.' },
    { id: 'intocable', t: 2, g: 'nubeSuave', name: 'Intocable', desc: 'Gana un 1 VS 1 a 3 vidas contra CPU en difícil sin perder ninguna vida.' },
    { id: 'racha', t: 2, g: 'llama', name: 'Racha imparable', desc: 'Gana 10 peleas seguidas contra CPU en difícil.', goal: s => [Math.max(s.streakHard || 0, s.bestHard || 0), 10] },
    { id: 'indiscutible', t: 2, g: 'corona', name: 'Campeón indiscutible', desc: 'Gana un Torneo con CPU en difícil sin perder ninguna vida en todo el torneo.' },
    { id: 'leyenda', t: 2, g: 'rayo', name: 'Leyenda en línea', desc: 'Gana 100 peleas en línea.', goal: s => [s.wOnline || 0, 100] },
    { id: 'perfecta', t: 2, g: 'alas', name: 'Torre perfecta', desc: 'Supera la Torre entera, Claude incluido, sin perder ninguna vida.' },
    { id: 'reloj', t: 2, g: 'reloj', name: 'Contrarreloj', desc: 'Supera la Torre entera en menos de 20 minutos.' },
    { id: 'gladiador', t: 2, g: 'casco', name: 'Gladiador', desc: 'Gana 200 peleas.', goal: s => [s.wins || 0, 200] },
    { id: 'todoterreno', t: 2, g: 'arcoiris', name: 'Todoterreno', desc: 'Gana contra CPU en difícil con cada luchador y cada estilo de TinyME.', goal: s => [cnt(s.hardWins, FIGHTERS()), FIGHTERS().length] },
    // ---------------- RUBÍ ----------------
    { id: 'senor', t: 3, g: 'torreCorona', name: 'Señor de la Torre', desc: 'Derrota a Claude con cada luchador y cada estilo de TinyME.', goal: s => [cnt(s.claudeWins, FIGHTERS()), FIGHTERS().length] },
    { id: 'penta', t: 3, g: 'estrellas', name: 'Pentacampeón', desc: 'Gana 5 Torneos con CPU en difícil.', goal: s => [s.toursHard || 0, 5] },
    { id: 'imparable', t: 3, g: 'satelite', name: 'Imparable en línea', desc: 'Gana 10 peleas seguidas en línea.', goal: s => [Math.max(s.streakOnline || 0, s.bestOnline || 0), 10] },
    { id: 'viviente', t: 3, g: 'ave', name: 'Leyenda viviente', desc: 'Gana 1000 peleas.', goal: s => [s.wins || 0, 1000] },
    // ---------------- DIOS DE RUBÍ ----------------
    { id: 'dios', t: 4, g: 'dios', name: 'DIOS DE RUBÍ', desc: 'Consigue todos los demás logros del juego.', goal: () => [LIST.filter(a => a.id !== 'dios' && D.got[a.id]).length, LIST.length - 1] },
  ];
  const BY = {}; for (const a of LIST) BY[a.id] = a;

  // ---------- guardado ----------
  let D = { got: {}, seen: {}, st: {} };
  try { const r = JSON.parse(localStorage.getItem(KEY)); if (r && r.got) D = Object.assign(D, r); } catch (e) {}
  D.st = D.st || {}; D.seen = D.seen || {};
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(D)); } catch (e) {} };
  const has = id => !!D.got[id];
  const st = () => D.st;
  const add = (k, v = 1) => { D.st[k] = (D.st[k] || 0) + v; };
  const mark = (k, id) => { (D.st[k] = D.st[k] || {})[id] = 1; };

  function unlock(id) {
    if (!BY[id] || D.got[id]) return false;
    D.got[id] = Date.now(); save();
    queue.push(id); pump();
    if (id !== 'dios' && LIST.every(a => a.id === 'dios' || D.got[a.id])) unlock('dios');
    refreshBadge();
    return true;
  }
  // revisa los logros con meta (contadores y colecciones)
  function checkGoals() {
    for (const a of LIST) if (a.goal && !D.got[a.id]) { const [c, m] = a.goal(D.st); if (m > 0 && c >= m) unlock(a.id); }
    save();
  }

  // ---------- recompensas ----------
  function rewardsOf(id) {
    const out = [];
    for (const s of TINY_SLOTS) for (const iid of TINY_ITEM_ORDER[s]) { const d = TINY_ITEMS[s][iid]; if (d.reward === id) out.push({ slot: s, id: iid, def: d }); }
    return out;
  }
  function setOf(id) { return TINY_SETS.find(s => s.reward === id) || null; }
  // (también las de los códigos secretos: js/characters/tinyme_codigos.js; esas no tienen nada que ver con los logros)
  const itemLocked = (slot, id) => { const d = TINY_ITEMS[slot] && TINY_ITEMS[slot][id]; return !!(d && ((d.reward && !has(d.reward)) || (d.code && !Codigos.has(d.code)))); };
  // piezas bloqueadas de un disfraz: [{ slot, def }]
  function lockedIn(o) {
    const L = []; if (!o) return L;
    TINY_SLOTS.forEach((s, i) => { const [id] = o[i] || [0, 0]; if (id && itemLocked(s, id)) L.push({ slot: s, def: TINY_ITEMS[s][id] }); });
    return L;
  }

  // ============================================================
  //  ¿QUIÉN SOY? (los humanos de este navegador)
  // ============================================================
  function isMineDev(dev) {
    if (!dev || dev === 'cpu') return false;
    dev = String(dev);
    if (Net.isClient) return dev === Net.myDev();
    return !dev.startsWith('net:');
  }
  const isMine = f => !!f && !f.cpu && isMineDev(f.device);
  const fighterKey = f => f.ch.id;                                      // 'redstein', 'tinyme_pillo'…
  const online = () => !!(Net.isHost || Net.isClient);

  // ============================================================
  //  DURANTE LA PELEA: solo se mira el estado (vale igual para el anfitrión y los invitados)
  // ============================================================
  let W = null;
  function frame(g) {
    if (!g || g === demo || !g.fighters) return;
    if (!W || W.g !== g) W = { g, kos: g.fighters.map(f => f.kos || 0), falls: g.fighters.map(f => f.falls || 0), hitT: g.fighters.map(f => f.lastHitT),
      cb: g.fighters.map(() => false), gotN: g.fighters.map(f => f.gotN || 0), burlas: g.fighters.map(f => f.burlasOk || 0), duo: false, evPh: null, ended: false };
    const F = g.fighters, me = F.filter(isMine);
    if (!me.length) return;
    F.forEach((f, i) => {
      if ((f.kos || 0) > W.kos[i]) { W.kos[i] = f.kos; if (isMine(f) && !g.cfg.tutorial) { unlock('ko'); } }
      // ¿el último golpe que recibió fue un Comeback de Rubí de uno de los míos?
      if (f.lastHitT !== W.hitT[i]) { W.hitT[i] = f.lastHitT; const a = f.lastHitBy; W.cb[i] = !!(a && a !== f && isMine(a) && a.moveName === 'rubyCb'); }
      if ((f.falls || 0) > W.falls[i]) {
        W.falls[i] = f.falls;
        if (W.cb[i] && !isMine(f) && f.lastHitBy && isMine(f.lastHitBy) && !g.cfg.tutorial) unlock('corazon');
        W.cb[i] = false;
      }
      // objetos (recoger un arma o un lanzable, tocar un poder)
      if ((f.gotN || 0) !== W.gotN[i]) { W.gotN[i] = f.gotN || 0; if (isMine(f) && f.gotItem && !g.cfg.tutorial) { mark('items', f.gotItem); checkGoals(); } }
    });
    // una burla completa, sin que te la corten con un golpe
    F.forEach((f, i) => { if ((f.burlasOk || 0) > W.burlas[i]) { W.burlas[i] = f.burlasOk; if (isMine(f) && !g.cfg.tutorial) unlock('mirame'); } });
    // Ultimate Ruby que acierta / ¡¡¡DUPLA!!!
    const d = g.duo;
    if (!!d !== W.duo) {
      W.duo = !!d;
      if (d && d.ult && isMine(d.a)) { unlock('ultimate'); mark('ults', fighterKey(d.a)); checkGoals(); }
      else if (d && !d.ult && d.big && (isMine(d.a) || isMine(d.b))) unlock('dupla');
    }
    // eventos de arena vividos hasta el final
    const ev = g.ev, ph = ev ? ev.id + ':' + ev.phase : null;
    if (ph !== W.evPh) { W.evPh = ph; if (ev && ev.phase === 'end' && !ev.abort && me.some(m => !m.out)) { mark('events', ev.id); checkGoals(); } }
    // combo en Práctica
    if (g.cfg.practice) for (const m of me) if ((m.bestCombo || 0) > (D.st.bestPrac || 0)) { D.st.bestPrac = m.bestCombo; if (m.bestCombo >= 10) unlock('saco'); }
  }

  // ============================================================
  //  AL TERMINAR UNA PELEA (una vez; anfitrión, invitado o local)
  // ============================================================
  function fightEnd(g) {
    if (!g || g === demo || g.cfg.practice || g.cfg.tutorial || g.cfg.boss) return;
    if (W && W.g === g) { if (W.ended) return; W.ended = true; }
    const F = g.fighters, me = F.filter(isMine);
    if (!me.length) return;                                           // espectador
    unlock('arena');
    if (online()) unlock('hola');
    for (const m of me) { mark('chars', m.ch.tinyme ? 'tinyme' : m.ch.id); if (m.ch.tinyme) mark('styles', m.ch.tinyme); }
    if (g.stage && STAGES().includes(g.stage.id)) mark('stages', g.stage.id);
    const winners = (g.endSeq && g.endSeq.winners && g.endSeq.winners.length) ? g.endSeq.winners : [g.result().order[0]];
    const myW = me.filter(m => winners.includes(m)), win = myW.length > 0;
    const side = myW[0] || me[0];
    const rivals = F.filter(f => !isMine(f) && !(g.teams && f.team === side.team));
    const allHard = rivals.length > 0 && rivals.every(f => f.cpu && f.level === 'hard');
    const vsHumans = online() && F.some(f => !f.cpu && !isMine(f) && rivals.includes(f));
    if (g.cfg.tourney) D.st.tourFalls = (D.st.tourFalls || 0) + me.reduce((a, m) => a + (m.falls || 0), 0);
    if (win) {
      add('wins');
      if (g.sd) unlock('filo');
      if (vsHumans) { add('wOnline'); add('streakOnline'); D.st.bestOnline = Math.max(D.st.bestOnline || 0, D.st.streakOnline); }
      if (allHard) {
        add('streakHard'); D.st.bestHard = Math.max(D.st.bestHard || 0, D.st.streakHard);
        for (const m of myW) mark('hardWins', fighterKey(m));
        const n4 = F.length;
        if (!g.teams && n4 === 2) {
          add('duel');
          if (myW[0].maxStocks >= 3 && (myW[0].falls || 0) === 0) unlock('intocable');
        }
        if (g.teams && n4 === 4 && rivals.length === 2) add('team');
        if (!g.teams && n4 === 4 && rivals.length === 3) add('ffa');
      }
    } else {
      if (vsHumans) D.st.streakOnline = 0;
      if (allHard) D.st.streakHard = 0;
    }
    checkGoals();
  }

  // ============================================================
  //  TORRE, CLAUDE Y TORNEO
  // ============================================================
  function torreFloor(floor) { if (floor >= 4) unlock('escalador'); if (floor >= 7) unlock('puertas'); }
  function claudeWin(info) {
    unlock('claude');
    if (info.char) { mark('claudeWins', info.char); }
    if ((info.falls || 0) === 0) unlock('perfecta');
    if ((info.time || 1e9) < 20 * 60) unlock('reloj');
    checkGoals();
  }
  function parry(lvl, tries) { if (lvl === 6 && tries === 0) unlock('parada'); }
  // el torneo (cada fotograma, con su vista: vale para el anfitrión y para los invitados)
  let tourPh = null;
  function tourView(V) {
    const ph = V ? V.phase : null;
    if (ph === tourPh) return;
    const prev = tourPh; tourPh = ph;
    if (ph === 'intro') { D.st.tourFalls = 0; save(); }
    if (ph === 'champ' && prev !== 'champ' && V.E && V.champ >= 0) {
      const E = V.E[V.champ];
      if (E && (E.kind === 'human' || E.h) && isMineDev(E.dev || E.d)) {
        unlock('campeon');
        if (V.level === 'hard') { add('toursHard'); if (!(D.st.tourFalls > 0)) unlock('indiscutible'); }
        add('tours'); checkGoals();
      }
    }
  }

  // ============================================================
  //  LO QUE YA ESTABA HECHO (al entrar al juego y cuando cambia)
  // ============================================================
  function refresh() {
    // tutorial (aunque se haya completado antes de que existieran los logros)
    let tut = {}; try { tut = JSON.parse(localStorage.getItem('arenaPixel.tutorial') || '{}') || {}; } catch (e) {}
    D.st.lessons = {}; for (const id of LESSON_IDS()) if (tut[id]) D.st.lessons[id] = 1;
    // tu TinyME
    const o = TinyMine.outfit();
    if (o && o.filter((x, i) => x && x[0] && !(TINY_ITEMS[TINY_SLOTS[i]][x[0]] || {}).code).length >= 5) unlock('estilo');   // (las piezas de códigos no cuentan)
    // récord de la torre
    let r = null; try { r = JSON.parse(localStorage.getItem('arenaPixel.torre')); } catch (e) {}
    if (r && r.floor) torreFloor(r.floor);
    checkGoals();
  }

  // ============================================================
  //  DIBUJO: medallas
  // ============================================================
  const medalCache = {};
  function medal(id, locked) {
    const k = id + (locked ? ':x' : ''); if (medalCache[k]) return medalCache[k];
    const a = BY[id], T = TIERS[a.t], god = a.t === 4;
    const cv = mkCanvas(30, 34), c = cv.getContext('2d');
    const gray = { l: '#8e88aa', m: '#5e587a', d: '#423c5c', k: '#262038', rib: ['#4a4466', '#2e2846'] };
    const P = locked ? gray : T;
    const cx = 15, cy = 21;
    // rayos detrás (solo DIOS DE RUBÍ)
    if (god && !locked) for (let i = 0; i < 12; i++) {
      const an = i / 12 * Math.PI * 2, L = i % 2 ? 13 : 15;
      for (let r = 8; r < L; r++) { const x = Math.round(cx + Math.cos(an) * r), y = Math.round(cy + Math.sin(an) * r); if (y >= 0 && y < 34) px(c, x, y, r > L - 3 ? '#fff6b0' : '#ffd34a'); }
    }
    // cinta en V
    const [r1, r2] = P.rib;
    for (let y = 0; y < 12; y++) {
      const off = Math.round(y * 0.45);
      for (let w = 0; w < 4; w++) { px(c, 7 + off + w, y, w === 0 ? OUTLINE : w === 3 ? r2 : r1); px(c, 22 - off - w, y, w === 0 ? OUTLINE : w === 3 ? r2 : r1); }
      if (!locked && y % 4 === 1) { px(c, 9 + off, y, '#ffffff'); px(c, 20 - off, y, '#ffffff'); }
    }
    // disco (o gema facetada para el dios)
    const L = [-0.6, -0.75], R0 = 10.5;
    for (let y = -11; y <= 11; y++) for (let x = -11; x <= 11; x++) {
      const d = god ? Math.max(Math.abs(x) * 0.92 + Math.abs(y) * 0.42, Math.abs(y) * 0.98, Math.abs(x)) : Math.hypot(x + 0.5, y + 0.5);
      if (d > R0) continue;
      let col;
      if (d > R0 - 1.2) col = OUTLINE;
      else if (d > R0 - 2.6) {                                            // borde (para el dios, de oro)
        const sh = (x * L[0] + y * L[1]) / R0;
        col = god && !locked ? (sh > 0.25 ? '#fff6b0' : sh > -0.2 ? '#ffd34a' : '#c8901e') : (sh > 0.3 ? P.l : sh > -0.25 ? P.m : P.d);
      } else if (d > R0 - 3.3) col = P.k;
      else {
        const sh = (x * L[0] + y * L[1]) / R0 + 0.15;
        const b = BAYER[(y + 16) & 3][(x + 16) & 3] / 16 - 0.5;
        col = sh + b * 0.25 > 0.45 ? P.l : sh + b * 0.25 > -0.15 ? P.m : P.d;
        if (god && !locked && (x === y || x === -y || x === 0) && d < 6) col = sh > 0 ? P.l : P.d;   // facetas
      }
      px(c, cx + x, cy + y, col);
    }
    // emblema grabado (con su filo de luz abajo a la derecha)
    const gl = G[a.g] || G.estrella;
    for (let y = 0; y < 9; y++) for (let x = 0; x < 9; x++) if (gl[y][x] === '#') {
      const ex = cx - 4 + x, ey = cy - 4 + y;
      if (!(gl[y + 1] && gl[y + 1][x + 1] === '#')) px(c, ex + 1, ey + 1, locked ? '#7a7496' : P.l);
    }
    for (let y = 0; y < 9; y++) for (let x = 0; x < 9; x++) if (gl[y][x] === '#') px(c, cx - 4 + x, cy - 4 + y, P.k);
    // destello
    if (!locked) { px(c, cx - 6, cy - 6, '#ffffff'); px(c, cx - 5, cy - 7, '#ffffff'); px(c, cx - 7, cy - 5, '#ffffff'); }
    return (medalCache[k] = cv);
  }
  // miniatura de una recompensa (pieza o mascota puesta sobre un TinyME)
  function rewardThumb(r, big) {
    if (typeof TinyEdit === 'undefined' || !TinyEdit.thumbOf) return null;
    return TinyEdit.thumbOf(r.slot, r.id, 0, big);
  }
  const EXTRA = { dios: 'KO de rubí + Portada de rubí' };          // recompensas que no son piezas del TinyME
  // sus miniaturas de pixel art (40×46, como las del TinyME)
  const EXTRA_ART = {
    dios: [
      { name: 'KO de rubí', draw(c) {                                   // la gema reventando en cristales
        const R = RUBY_KO;
        pline(c, 2, 40, 38, 8, 3, R[4]); pline(c, 2, 40, 38, 8, 1, R[1]);
        rubyGem(c, 20, 23, 8, 1);
        pline(c, 16, 16, 21, 23, 1, R[0]); pline(c, 21, 23, 18, 30, 1, R[0]); pline(c, 21, 23, 27, 20, 1, R[0]);
        for (const [x, y, z] of [[6, 10, 2], [33, 31, 2], [8, 33, 1], [32, 12, 1], [12, 41, 1], [36, 22, 1], [4, 22, 1]]) rubyGem(c, x, y, z, 1);
        for (const [x, y] of [[29, 6], [9, 25]]) { px(c, x, y, R[0]); px(c, x - 1, y, R[1]); px(c, x + 1, y, R[1]); px(c, x, y - 1, R[1]); px(c, x, y + 1, R[1]); }
      } },
      { name: 'Portada de rubí', draw(c) {                              // la portada: ARENA PÍXEL de gema y su sello
        rect(c, 0, 3, 40, 39, '#07061a'); rect(c, 1, 4, 38, 37, '#231a52'); rect(c, 1, 30, 38, 11, '#2f2366');
        for (const [x, y] of [[4, 7], [33, 6], [36, 16], [3, 24], [30, 27]]) px(c, x, y, '#8a80c8');
        const F = { A: ['111', '101', '111', '101', '101'], R: ['110', '101', '110', '101', '101'], E: ['111', '100', '110', '100', '111'], N: ['110', '101', '101', '101', '101'],
                    P: ['110', '101', '110', '100', '100'], I: ['111', '010', '010', '010', '111'], X: ['101', '101', '010', '101', '101'], L: ['100', '100', '100', '100', '111'] };
        const ROW = ['#ffe0e8', '#ff8aa8', '#ff3a5e', '#d81f48', '#8a0f2a'];
        const word = (w, y) => {
          const x0 = 20 - (w.length * 7 - 1) / 2 | 0;
          for (const pass of [0, 1]) [...w].forEach((ch, i) => F[ch].forEach((row, r) => [...row].forEach((b, k) => {
            if (b !== '1') return;
            const x = x0 + i * 7 + k * 2, yy = y + r * 2;
            if (pass === 0) rect(c, x + 1, yy + 1, 2, 2, '#07061a'); else rect(c, x, yy, 2, 2, ROW[r]);
          })));
        };
        word('ARENA', 7); word('PIXEL', 19);
        rect(c, 3, 31, 34, 7, '#ffd34a'); rect(c, 4, 32, 32, 5, '#c0183a'); rect(c, 4, 32, 32, 1, '#ff5a7c');
        for (let i = 0; i < 8; i++) rect(c, 9 + i * 3, 34, 2, 1, '#ffe066');
        rubyGem(c, 6, 34, 2, 1); rubyGem(c, 33, 34, 2, 1);
        for (const [x, y] of [[34, 9], [6, 20]]) { px(c, x, y, '#fff'); px(c, x - 1, y, '#ffc0d0'); px(c, x + 1, y, '#ffc0d0'); px(c, x, y - 1, '#ffc0d0'); px(c, x, y + 1, '#ffc0d0'); }
      } },
    ],
  };
  function extraThumb(x) { const cv = mkCanvas(40, 46), c = cv.getContext('2d'); x.draw(c); return cv; }
  function rewardName(id) {
    const set = setOf(id); if (set) return 'Conjunto «' + set.name + '»' + (EXTRA[id] ? ' + ' + EXTRA[id] : '');
    const R = rewardsOf(id); if (!R.length) return '';
    return R.map(r => (r.slot === 'pet' ? 'Mascota «' + r.def.name + '»' : r.def.name)).join(' + ');
  }

  // ============================================================
  //  AVISO EN PANTALLA
  // ============================================================
  const queue = []; let showing = false;
  function pump() {
    if (showing || !queue.length || !document.getElementById('lgToast')) return;
    const id = queue.shift(), a = BY[id], el = $('lgToast'), god = a.t === 4;
    showing = true;
    el.className = 'lgT t' + a.t;
    const md = medal(id), mc = el.querySelector('.ltMedal');
    mc.getContext('2d').clearRect(0, 0, 30, 34); mc.getContext('2d').drawImage(md, 0, 0);
    el.querySelector('.ltKind').textContent = god ? '★ ¡¡¡LOGRO DEFINITIVO!!! ★' : '¡LOGRO DESBLOQUEADO! · ' + TIERS[a.t].name;
    el.querySelector('.ltName').textContent = a.name;
    const rn = rewardName(id), rw = el.querySelector('.ltRew');
    rw.innerHTML = rn ? '<span>RECOMPENSA</span> ' + esc(rn) : '<span>' + esc(a.desc) + '</span>';
    const th = el.querySelector('.ltThumb'); th.innerHTML = '';
    const R = rewardsOf(id); if (R.length) { const cv = rewardThumb(R.find(r => r.slot !== 'pet') || R[0], true); if (cv) th.appendChild(cv); }
    th.style.display = R.length ? '' : 'none';
    void el.offsetWidth; el.classList.add('on');
    try { god ? Sfx.logroDios() : Sfx.logro(a.t); } catch (e) {}
    setTimeout(() => { el.classList.remove('on'); setTimeout(() => { showing = false; pump(); }, 450); }, god ? 6500 : 4200);
  }
  const esc = s => String(s).replace(/[&<>"]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));

  // ============================================================
  //  PANTALLA DE LOGROS
  // ============================================================
  function refreshBadge() {
    document.body.classList.toggle('rubyGod', !!D.got.dios);           // Portada de rubí (recompensa de DIOS DE RUBÍ)
    const b = document.getElementById('bLogros'); if (!b) return;
    const nuevos = LIST.filter(a => D.got[a.id] && !D.seen[a.id]).length;
    b.classList.toggle('hasNew', nuevos > 0);
    const s = document.querySelector('#title .lgCount'); if (s) s.textContent = nuevos > 0 ? (nuevos > 99 ? '99+' : nuevos) : '';
    const got = LIST.filter(a => D.got[a.id]).length, t = document.getElementById('lgTitleTxt'), bar = document.getElementById('lgTitleBar');
    if (t) t.textContent = got + ' / ' + LIST.length;
    if (bar) bar.style.width = (got / LIST.length * 100).toFixed(1) + '%';
  }
  function open() {
    go('logrosScr');
    build();
    // lo nuevo se marca como visto al salir (así se ve el «¡NUEVO!» mientras estás aquí)
  }
  function close() { for (const a of LIST) if (D.got[a.id]) D.seen[a.id] = 1; save(); refreshBadge(); Sfx.blip(); go('title'); }
  function build() {
    const got = LIST.filter(a => D.got[a.id]).length;
    $('lgCountTxt').textContent = got + ' / ' + LIST.length;
    $('lgBarFill').style.width = Math.round(got / LIST.length * 100) + '%';
    $('lgPct').textContent = Math.round(got / LIST.length * 100) + '%';
    let html = '';
    TIERS.forEach((T, ti) => {
      const L = LIST.filter(a => a.t === ti), g = L.filter(a => D.got[a.id]).length;
      html += `<div class="lgSec t${ti}"><b>${T.name}</b><small>${T.sub}</small><em>${g} / ${L.length}</em></div><div class="lgGrid t${ti}">`;
      for (const a of L) {
        const ok = has(a.id), nuevo = ok && !D.seen[a.id];
        let prog = '';
        if (a.goal && !ok) { const [c, m] = a.goal(D.st); prog = `<div class="lgProg"><i style="width:${Math.min(100, Math.round(c / Math.max(1, m) * 100))}%"></i><span>${Math.min(c, m)} / ${m}</span></div>`; }
        const rn = rewardName(a.id);
        html += `<button class="lgCard t${ti}${ok ? ' got' : ''}${nuevo ? ' nuevo' : ''}" data-lg="${a.id}">
          <span class="lgMed" data-med="${a.id}"></span>
          <span class="lgTxt"><b>${esc(a.name)}</b><small>${esc(a.desc)}</small>${prog}</span>
          ${EXTRA_ART[a.id] ? `<span class="lgRews">${[{ name: setOf(a.id) ? 'Conjunto «' + setOf(a.id).name + '»' : rewardName(a.id), main: 1 }].concat(EXTRA_ART[a.id]).map((x, k) =>
              `<span class="lgRew"><span class="lgRewCv" ${x.main ? `data-rew="${a.id}"` : `data-ext="${a.id}:${k - 1}"`}></span><small>${ok ? '' : '<i class="icoLock"></i>'}${esc(x.name)}</small></span>`).join('')}</span>`
            : rn ? `<span class="lgRew"><span class="lgRewCv" data-rew="${a.id}"></span><small>${ok ? '' : '<i class="icoLock"></i>'}${esc(rn)}</small></span>` : '<span class="lgRew none"><small>Sin recompensa</small></span>'}
          ${nuevo ? '<em class="lgNuevo">¡NUEVO!</em>' : ''}
        </button>`;
      }
      html += '</div>';
    });
    $('lgList').innerHTML = html;
    $('lgList').querySelectorAll('[data-med]').forEach(sp => { const id = sp.dataset.med, cv = medal(id, !has(id)), c2 = mkCanvas(30, 34); c2.getContext('2d').drawImage(cv, 0, 0); sp.appendChild(c2); });
    $('lgList').querySelectorAll('[data-rew]').forEach(sp => {
      const id = sp.dataset.rew, R = rewardsOf(id); if (!R.length) return;
      const set = setOf(id);
      const cv = set && TinyEdit.thumbOfSet ? TinyEdit.thumbOfSet(set) : rewardThumb(R[0], false);
      if (cv) { sp.appendChild(cv); if (!has(id)) sp.classList.add('lock'); }
    });
    $('lgList').querySelectorAll('[data-ext]').forEach(sp => {
      const [id, k] = sp.dataset.ext.split(':'), x = EXTRA_ART[id] && EXTRA_ART[id][+k]; if (!x) return;
      sp.appendChild(extraThumb(x)); if (!has(id)) sp.classList.add('lock');
    });
    // las fichas de los niveles, arriba
    $('lgTiers').innerHTML = TIERS.map((T, ti) => { const L = LIST.filter(a => a.t === ti); return `<span class="t${ti}"><i></i>${L.filter(a => D.got[a.id]).length}/${L.length}</span>`; }).join('');
    $('lgList').scrollTop = 0;
  }
  function init() {
    const b = $('bLogros'); if (b) b.onclick = () => { Sfx.unlock(); Sfx.blip(); open(); };
    const bb = $('bLgBack'); if (bb) bb.onclick = close;
    refresh(); refreshBadge();
    setTimeout(pump, 1500);
  }

  return {
    LIST, TIERS, BY, has, unlock, frame, fightEnd, torreFloor, claudeWin, parry, tourView, refresh, init, open, close, checkGoals,
    itemLocked, lockedIn, rewardsOf, setOf, medal, isMine, st,
    nameOf: id => (BY[id] ? BY[id].name : id),
    _test: { data: () => D, reset() { D = { got: {}, seen: {}, st: {} }; save(); refreshBadge(); }, give(id) { D.got[id] = Date.now(); save(); }, pump },
  };
})();

// los logros arrancan con la página (y revisan lo que ya habías hecho antes de que existieran)
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => Logros.init()); else Logros.init();
