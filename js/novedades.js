'use strict';
// ============================================================
//  V1 UPDATE · la insignia de la portada y EL DIARIO PÍXEL (las novedades)
//  · La insignia es un cartucho de pixel art pegado al logo; con la Portada de rubí
//    (premio de DIOS DE RUBÍ) sale su versión de rubí y oro.
//  · El botón del pergamino, junto al regalo de los códigos (solo en la portada), abre el
//    diario: un resumen de TODO lo que trae el juego, en páginas. Tiene un puntito rojo
//    hasta que lo abres por primera vez.
//  · Los números (conjuntos, piezas, mascotas, logros…) se cuentan al abrirlo: nunca mienten.
// ============================================================
const Novedades = (() => {
  const $ = id => document.getElementById(id);
  const VER = 'v1-trailer', KEY = 'arenaPixel.novedades';
  const OUT = '#07061a';

  // ---------- la insignia: un cartucho ----------
  const BIG = { V: ['x...x', 'x...x', 'x...x', 'x...x', '.x.x.', '.x.x.', '..x..'], 1: ['..x..', '.xx..', 'x.x..', '..x..', '..x..', '..x..', 'xxxxx'] };
  const SMALL = { U: ['x.x', 'x.x', 'x.x', 'x.x', 'xxx'], P: ['xx.', 'x.x', 'xx.', 'x..', 'x..'], D: ['xx.', 'x.x', 'x.x', 'x.x', 'xx.'],
    A: ['.x.', 'x.x', 'xxx', 'x.x', 'x.x'], T: ['xxx', '.x.', '.x.', '.x.', '.x.'], E: ['xxx', 'x..', 'xx.', 'x..', 'xxx'] };
  function letters(c, font, s, x, y, k, col) {
    let cx = x;
    for (const ch of s) { const g = font[ch]; g.forEach((row, r) => [...row].forEach((v, i) => { if (v === 'x') { c.fillStyle = col; c.fillRect(cx + i * k, y + r * k, k, k); } })); cx += (g[0].length + 1) * k; }
  }
  const P = (c, x, y, col, w = 1, h = 1) => { c.fillStyle = col; c.fillRect(x, y, w, h); };
  // ruby: la versión de la Portada de rubí (carcasa oscura con oro y etiqueta de gema)
  function cartucho(ruby) {
    const cv = document.createElement('canvas'); cv.width = 36; cv.height = 40;
    const c = cv.getContext('2d');
    const K = ruby
      ? { body: '#4a1a32', hi: '#8a3a5a', sh: '#2a0a1a', ridge: '#2a0a1a', lab: ['#ffb8c8', '#ff5a7c', '#d81f48', '#8a0f2a'], txt: '#ffe066', txtSh: '#6a0a22', strip: '#ffd34a', stripTxt: '#8a0f2a', pins: '#ffd34a' }
      : { body: '#8a8ea8', hi: '#b8bcd0', sh: '#5e627e', ridge: '#5e627e', lab: ['#ff5a9a', '#e8347a', '#b8388a', '#7a2a8a'], txt: '#ffffff', txtSh: '#5a1a4a', strip: '#ffd34a', stripTxt: '#7a1a4a', pins: '#ffd34a' };
    P(c, 0, 0, OUT, 36, 40); P(c, 1, 1, K.body, 34, 38); P(c, 1, 1, K.hi, 34, 2); P(c, 33, 1, K.sh, 2, 38);
    for (let i = 0; i < 6; i++) P(c, 6 + i * 4, 3, K.ridge, 2, 3);                          // las ranuras de arriba
    P(c, 4, 8, OUT, 28, 24);
    for (let y = 0; y < 22; y++) P(c, 5, 9 + y, K.lab[Math.min(3, y / 6 | 0)], 26, 1);       // la etiqueta
    if (ruby) { for (let i = 0; i < 6; i++) P(c, 6 + i * 4, 9 + (i & 1) * 2, '#ffe0e8', 2, 1); P(c, 6, 10, '#fff', 1, 3); }   // facetas de gema
    for (const [ox, oy] of [[1, 0], [0, 1], [1, 1], [2, 2], [1, 2], [2, 1]]) letters(c, BIG, 'V1', 7 + ox, 10 + oy, 2, K.txtSh);
    letters(c, BIG, 'V1', 7, 10, 2, K.txt);
    P(c, 5, 26, K.strip, 26, 5); letters(c, SMALL, 'UPDATE', 7, 26, 1, K.stripTxt);
    for (let i = 0; i < 7; i++) P(c, 5 + i * 4, 35, K.pins, 2, 4);                           // los contactos
    return cv;
  }
  const badge = document.createElement('span'); badge.id = 'v1Badge'; badge.setAttribute('aria-hidden', 'true');
  const cvN = cartucho(false), cvR = cartucho(true); cvN.className = 'n'; cvR.className = 'r';
  const spark = document.createElement('i'); spark.className = 'bgl';
  badge.append(cvN, cvR, spark);
  document.querySelector('#title h1').appendChild(badge);

  // ---------- el botón (junto al regalo) ----------
  const item = document.createElement('div'); item.className = 'volItem diarioItem';
  item.innerHTML = '<div class="volPop"><small>NOVEDADES</small></div><button id="bDiario" class="sndBtn" aria-label="Novedades: El Diario Píxel" data-l="bLogros"><i class="ico" data-ico="diario"></i><i class="dot"></i></button>';
  $('volDock').prepend(item);
  Iconos.apply(item);
  if ($('bCode')) $('bCode').dataset.l = 'bDiario';
  const seen = () => { try { return localStorage.getItem(KEY) === VER; } catch (e) { return true; } };
  const refreshDot = () => item.classList.toggle('nuevo', !seen());
  refreshDot();

  // ---------- EL DIARIO PÍXEL ----------
  const ico = id => `<i class="ico" data-ico="${id}"></i>`;
  function counts() {
    const all = Object.entries(TINY_ITEMS).flatMap(([slot, o]) => Object.values(o).map(d => ({ slot, d })));
    const normal = all.filter(x => !x.d.reward && !x.d.code && x.d.id !== 0);
    return {
      sets: TINY_SETS.filter(s => !s.reward && !s.code).length,
      pieces: normal.filter(x => x.slot !== 'pet').length,
      pets: normal.filter(x => x.slot === 'pet').length,
      rewards: all.filter(x => x.d.reward).length,
      logros: Logros.LIST.length,
      codes: Codigos.list.length,
    };
  }
  function pages() {
    const n = counts();
    const story = (i, t, d) => `<div class="dStory"><b>${ico(i)}${t}</b><span>${d}</span></div>`;
    return [
      // 1 · portada
      `<div class="dHead"><canvas class="dCart"></canvas><div><h4>¡LLEGÓ LA V1 UPDATE!</h4><p>La primera versión oficial de Arena Píxel. Aquí está todo lo que trae el juego, de la primera piña al último logro.</p></div></div>
       <div class="dCols">
         ${story('espada', '6 LUCHADORES', 'RedStein, Brisa, Runa, Bloque, Maniquí y Coloso, cada uno con sus golpes, sus especiales y sus poses de victoria. Y el séptimo: <em>tu TinyME</em>.')}
         ${story('isla', '4 ARENAS', 'Fortaleza RedStein, Isla Celeste, Glaciar Boreal y Templo del Equilibrio, cada una con su música rock propia. Además, la Arena de entrenamiento.')}
         ${story('jugar', 'MODOS PARA TODOS', '1 contra 1, Equipos, Triple amenaza y Todos contra todos, con CPU fácil, media o difícil. Hasta 4 jugadores en la misma compu.')}
       </div>
       <figure class="dFoto"><canvas></canvas><figcaption>FOTO: los luchadores posan para El Diario Píxel antes de la gran pelea.</figcaption></figure>`,
      // 2 · en la arena
      `<h5 class="dSec">EN LA ARENA</h5>
       <div class="dCols">
         ${story('practica', 'COMBOS Y ¡REMATE!', 'Cadena 1-2-3, combos en el aire y un ¡REMATE! cuando cierras con un golpe fuerte.')}
         ${story('gema', 'ATAQUES RUBÍ', 'El Comeback para cuando vas perdiendo y el Ultimate Ruby, una escena de película para cada luchador.')}
         ${story('dupla', 'DUPLAS', 'En Equipos, si los dos agarran al mismo rival: ¡DUPLA! Y si es la pareja justa: ¡¡¡DUPLA!!! de cine.')}
         ${story('caja', '14 OBJETOS', 'Espada láser, bláster, bumerán, cosas para lanzar y poderes que caen en plena pelea.')}
         ${story('rayo', 'EVENTOS DE ARENA', '¡El piso es lava!, ¡papa caliente!, gravedad lunar, tormenta, ventisca, lluvia de hielo, balanza loca y espíritus guardianes.')}
         ${story('brillo', 'FINALES DE PELÍCULA', 'Cámara lenta en el golpe final, ¡muerte súbita! si hay empate y resultados con la pose de cada uno.')}
       </div>`,
      // 3 · modos grandes
      `<h5 class="dSec">GRANDES DESAFÍOS</h5>
       <div class="dCols">
         ${story('torre', 'LA TORRE', '7 pisos sin continuar: duelos, uno contra dos, en equipo y todos contra todos. Y en la cima…')}
         ${story('claude', 'CLAUDE, EL JEFE FINAL', 'Un ser de luz con 6 fases: mueve la arena, cambia la física, te lee, te copia y lanza un rayo gigante.')}
         ${story('logros', 'TORNEO', '8 luchadores, eliminación directa y una copa. Las peleas de CPU contra CPU se votan: ¿verlas o simularlas?')}
         ${story('online', 'EN LÍNEA', 'Hasta 4 amigos con un código de sala, espectadores, CPU del anfitrión y torneo en línea.')}
         ${story('tutorial', 'PRÁCTICA Y TUTORIAL', 'El Dummy para entrenar combos y 6 lecciones que te dicen qué botón pulsar en TU teclado o mando.')}
         ${story('controles', 'TECLADO Y MANDO', 'Todo se juega con mando, hasta los menús, el editor y el teclado en pantalla.')}
       </div>`,
      // 4 · tu TinyME y los extras
      `<h5 class="dSec">TU TINYME Y MÁS</h5>
       <div class="dCols">
         ${story('tinyme', 'TINYME', `Tu luchador a medida: ${n.sets} conjuntos, ${n.pieces} piezas y ${n.pets} mascotas, con un código para compartirlo. Pelea en 5 estilos: Pillo, Luchador, Pintor, Constructor y Rockero.`)}
         ${story('medalla', `${n.logros} LOGROS`, `Con ${n.rewards} premios para tu TinyME que no se consiguen de otra forma. Y para los más fuertes: DIOS DE RUBÍ.`)}
         ${story('regalo', 'CÓDIGOS SECRETOS', 'Canjéalos con el regalo de la portada y llévate disfraces especiales. Hay homenajes a grandes youtubers…')}
         ${story('burla', 'BURLAS', 'Una burla para cada luchador y cada estilo TinyME. ¡La CPU también se ríe de ti!')}
         ${story('tele', 'FILTRO CRT', 'Juega dentro de un televisor antiguo de madera, en la sala de la casa de los abuelos.')}
         ${story('jugar', 'Y MÁS', 'Volumen de música y efectos por separado, pantalla completa y pantalla VS con pullas.')}
       </div>
       <div class="dAds"><b>CLASIFICADOS</b>
         <span>SE BUSCA: alguien que le gane a Claude. Preguntar en el piso 7.</span>
         <span>SE VENDE: Dummy de práctica, algo golpeado. Precio: 0 %.</span>
         <span>SE REGALAN: códigos secretos. Dicen que hay uno escondido en GitHub…</span></div>`,
      // 5 · el tráiler
      `<h5 class="dSec">¡ESTRENO! EL TRÁILER</h5>
       <figure class="dVid"><video id="dVideo" src="docs/trailer-v1.mp4" poster="docs/img/trailer-v1.png" preload="none" playsinline></video>
         <figcaption>EN CARTELERA: 1:14 de gameplay real con música original. Palomitas no incluidas.</figcaption></figure>
       <div class="dVidBtns"><button id="dPlay">▶ VER EL TRÁILER</button><button id="dFull">PANTALLA COMPLETA</button></div>`,
    ];
  }

  // la foto de portada: los luchadores posando, impresa en tinta como en un periódico
  function foto() {
    const ORDER = ['redstein', 'brisa', 'runa', 'bloque', 'maniqui', 'coloso'].filter(id => CHAR_ORDER.includes(id)).concat(CHAR_ORDER.filter(id => isTinyId(id)).slice(0, 1));
    const tmp = mkCanvas(SPR, SPR), tc = tmp.getContext('2d'), shots = [];
    ORDER.forEach((id, i) => {
      let f; try { f = new Fighter(0, { device: 'cpu', pal: 0, team: 0, char: id, num: 1, outfit: TinyMine.code() }, 1); } catch (e) { return; }
      Object.assign(f, { x: OX, y: OY, dir: i < ORDER.length / 2 ? 1 : -1, st: 'idle', animT: 0 });
      tc.clearRect(0, 0, SPR, SPR); renderFighter(tc, f, 0);
      const d = tc.getImageData(0, 0, SPR, SPR).data; let x0 = SPR, x1 = -1, y0 = SPR, y1 = -1;
      for (let y = 0; y < SPR; y++) for (let x = 0; x < SPR; x++) if (d[(y * SPR + x) * 4 + 3] > 40) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
      if (x1 < 0) return;
      const cv = mkCanvas(x1 - x0 + 1, y1 - y0 + 1); cv.getContext('2d').drawImage(tmp, -x0, -y0); shots.push(cv);
    });
    const H = Math.max(...shots.map(s => s.height)) + 8, W = shots.reduce((a, s) => a + s.width + 6, 10);
    const out = mkCanvas(W, H), c = out.getContext('2d');
    c.fillStyle = '#d8c8a0'; c.fillRect(0, 0, W, H); c.fillStyle = '#c4b088'; c.fillRect(0, H - 5, W, 5);   // el estudio y el piso
    let x = 8; for (const s of shots) { c.drawImage(s, x, H - 4 - s.height); x += s.width + 6; }
    // a tinta: 4 tonos según la luz de cada píxel
    const img = c.getImageData(0, 0, W, H), D = img.data, INK = [[42, 36, 64], [96, 82, 96], [154, 136, 120], [216, 200, 160]];
    for (let i = 0; i < D.length; i += 4) { const l = (D[i] * 0.3 + D[i + 1] * 0.55 + D[i + 2] * 0.15) / 255; const k = l < 0.25 ? 0 : l < 0.5 ? 1 : l < 0.72 ? 2 : 3; D[i] = INK[k][0]; D[i + 1] = INK[k][1]; D[i + 2] = INK[k][2]; D[i + 3] = 255; }
    c.putImageData(img, 0, 0);
    return out;
  }
  let FOTO = null;

  let open = false, page = 0, PAGES = [];
  const win = document.createElement('div'); win.id = 'diarioWin'; win.className = 'padModal'; win.setAttribute('role', 'dialog'); win.setAttribute('aria-label', 'El Diario Píxel');
  win.innerHTML = `<div class="dPaper">
    <div class="dMast"><h3>EL DIARIO PÍXEL</h3><small><span>EDICIÓN V1 UPDATE</span><span>★ EXTRA ★</span><span>PRECIO: 0 MONEDAS</span></small></div>
    <div id="dBody"></div>
    <div class="dFoot"><button id="dPrev" data-r="dNext">◀</button><span id="dPage">PÁG. 1 / 4</span><button id="dNext" data-l="dPrev" data-r="dClose">▶</button><button id="dClose" class="go" data-l="dNext">CERRAR</button></div>
  </div>`;
  $('title').appendChild(win);
  // el reproductor de la página 5: mientras suena, la música del menú se calla (ver menu.js)
  const video = () => $('dVideo');
  const stopVideo = () => { const v = video(); if (v && !v.paused) v.pause(); };
  function wireVideo() {
    const v = video(); if (!v) return;
    const label = () => { const b = $('dPlay'); if (!b || !v.isConnected) return; b.textContent = v.paused ? (v.currentTime > 0 && !v.ended ? '▶ SEGUIR' : '▶ VER EL TRÁILER') : '❚❚ PAUSA'; };
    v.onplay = v.onpause = v.onended = label; label();
    v.addEventListener('play', () => { v.controls = true; });   // (antes, la portada del vídeo ya trae su botón de play)
    v.onclick = () => { if (!v.controls) v.play().catch(() => {}); };
    $('dPlay').onclick = () => { if (v.paused) v.play().catch(() => {}); else v.pause(); };
    $('dFull').onclick = () => { if (v.paused) v.play().catch(() => {}); const fs = v.requestFullscreen || v.webkitRequestFullscreen || v.webkitEnterFullscreen; if (fs) try { const r = fs.call(v); if (r && r.catch) r.catch(() => {}); } catch (e) {} };
  }
  function show(i) {
    stopVideo();
    page = Math.max(0, Math.min(PAGES.length - 1, i));
    $('dBody').innerHTML = PAGES[page];
    $('dBody').className = 'p' + page;
    $('dPage').textContent = `PÁG. ${page + 1} / ${PAGES.length}`;
    $('dPrev').disabled = page === 0; $('dNext').disabled = page === PAGES.length - 1;
    Iconos.apply($('dBody'));
    const cart = $('dBody').querySelector('.dCart');
    const fc = $('dBody').querySelector('.dFoto canvas');
    if (fc) { if (!FOTO) try { FOTO = foto(); } catch (e) { FOTO = mkCanvas(1, 1); } fc.width = FOTO.width; fc.height = FOTO.height; fc.getContext('2d').drawImage(FOTO, 0, 0); }
    if (cart) { const src = document.body.classList.contains('rubyGod') ? cvR : cvN; cart.width = src.width; cart.height = src.height; cart.getContext('2d').drawImage(src, 0, 0); }
    wireVideo();
    if (Nav.el && Nav.el.disabled) Nav.set(page === 0 ? $('dNext') : $('dClose'));
  }
  function openWin() {
    if (screen !== 'title' || open) return;
    PAGES = pages(); open = true; win.classList.add('on');
    try { localStorage.setItem(KEY, VER); } catch (e) {}
    refreshDot();
    // todas las páginas del mismo alto (la más alta): así el diario no cambia de tamaño al pasarlas
    const body = $('dBody'); body.style.minHeight = '';
    let hMax = 0; for (let i = 0; i < PAGES.length; i++) { show(i); hMax = Math.max(hMax, body.offsetHeight); }
    body.style.minHeight = hMax + 'px';
    show(0); Sfx.blip();
    Nav.set($('dNext'));
  }
  function close() {
    if (!open) return;
    stopVideo(); open = false; win.classList.remove('on'); Sfx.blip();
    Nav.set($('bDiario'));
  }
  function turn(d) { if (!open) return; const before = page; show(page + d); if (page !== before) { Sfx.blip(); const p = win.querySelector('.dPaper'); p.classList.remove('flip'); void p.offsetWidth; p.classList.add('flip'); } }
  $('bDiario').onclick = e => { e.stopPropagation(); Sfx.unlock && Sfx.unlock(); openWin(); };
  $('dPrev').onclick = () => turn(-1);
  $('dNext').onclick = () => turn(1);
  $('dClose').onclick = close;
  win.addEventListener('click', e => { if (e.target === win) close(); });
  addEventListener('keydown', e => { if (open && e.code === 'Escape') close(); });

  return { isOpen: () => open, open: openWin, close, turn, watching: () => { const v = open && video(); return !!(v && !v.paused); } };
})();
