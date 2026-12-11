// ============================================================
//  Aviso para celulares y tablets
//  Arena Píxel se juega con teclado o mando en el navegador de una PC o laptop.
//  En un celular o tablet sale este aviso (con su escena en pixel art) y un enlace
//  discreto para "continuar de todos modos" (por si la detección se equivoca, o
//  alguien tiene una tablet con teclado y mando). Se recuerda en este navegador.
//  ?movil en la dirección lo muestra siempre (para probarlo en la PC).
// ============================================================
(function () {
  const KEY = 'arenaPixel.movilOk';
  const force = /[?&]movil/.test(location.search);
  let ok = false; try { ok = localStorage.getItem(KEY) === '1'; } catch (e) {}
  if (ok && !force) return;

  // ¿celular o tablet? (varias pistas: ninguna sola es perfecta)
  const ua = navigator.userAgent || '';
  const mq = q => { try { return matchMedia(q).matches; } catch (e) { return false; } };
  const mobile =
    (navigator.userAgentData && navigator.userAgentData.mobile) ||                   // el navegador lo dice
    /Android|iPhone|iPad|iPod|Mobile|Silk|Kindle|Opera Mini|IEMobile/i.test(ua) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1) ||           // un iPad que se hace pasar por Mac
    (mq('(pointer: coarse)') && !mq('(any-pointer: fine)'));                         // solo pantalla táctil, sin ratón ni touchpad
  if (!mobile && !force) return;

  const css = `
  #ambient { display: none; }   /* (el marco difuminado es más ancho que la pantalla: en un celular la haría desbordar) */
  #pcOnly { position: fixed; inset: 0; z-index: 9999; display: flex; align-items: center; justify-content: center; padding: 4vmin;
    background: radial-gradient(ellipse 80% 60% at 50% 35%, rgba(255,58,106,.22), transparent 70%), #0b0a24;
    font-family: "Press Start 2P", ui-monospace, monospace; color: #f1eeff; overflow: auto; }
  #pcOnly .card { position: relative; width: min(560px, 100%); text-align: center; padding: 22px 20px 18px;
    background: linear-gradient(160deg, #2a1d5a, #120d24); box-shadow: inset 0 0 0 4px #ff3a6a, 0 8px 0 rgba(0,0,0,.5), 0 0 40px rgba(255,58,106,.3);
    clip-path: polygon(16px 0, 100% 0, 100% calc(100% - 16px), calc(100% - 16px) 100%, 0 100%, 0 16px); }
  #pcOnly canvas { display: block; width: 100%; max-width: 420px; margin: 0 auto 14px; image-rendering: pixelated; aspect-ratio: 96 / 56; }
  #pcOnly h1 { margin: 0 0 14px; font-size: clamp(15px, 4.6vw, 22px); line-height: 1.4; color: #ffd34a;
    text-shadow: 2px 2px 0 #ff3a6a, 4px 4px 0 #07061a; }
  #pcOnly p { margin: 0 0 12px; font-size: clamp(8px, 2.6vw, 11px); line-height: 1.9; color: #d8d2f4; }
  #pcOnly p b { color: #46e6d4; font-weight: normal; }
  #pcOnly .tt { margin: 16px 0 8px; color: #ffd34a; }
  #pcOnly .tt b { color: #ffd34a; }
  #pcOnly video { display: block; width: 100%; aspect-ratio: 16 / 9; height: auto; background: #07061a; image-rendering: pixelated;
    box-shadow: 0 0 0 3px #07061a, 0 0 0 5px #3a3470; margin: 0 0 6px; }
  #pcOnly .url { margin: 16px 0 18px; padding: 10px 8px; background: #07061a; box-shadow: inset 0 0 0 2px #3a3470; color: #a49cc8; }
  #pcOnly .url span { display: block; margin-top: 6px; color: #fff; word-break: break-all; }
  #pcOnly .anyway { background: none; border: 0; box-shadow: none; clip-path: none; padding: 6px; font: inherit; font-size: clamp(7px, 2.2vw, 9px); color: #7a72a8;
    text-decoration: underline; cursor: pointer; }
  #pcOnly .anyway:hover { color: #c9c3e8; }`;

  const where = (location.host + location.pathname).replace(/index\.html$/, '').replace(/\/$/, '');
  function show() {
    const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
    const box = document.createElement('div'); box.id = 'pcOnly';
    box.innerHTML = `<div class="card">
      <canvas width="96" height="56" aria-hidden="true"></canvas>
      <h1>¡HOLA, LUCHADOR!</h1>
      <p>Arena Píxel está pensado para el navegador de una <b>PC o laptop</b>, con <b>teclado</b> o con <b>mando</b> (Xbox, PlayStation o Nintendo).</p>
      <p>En celulares y tablets no hay teclas ni botones para pelear, así que aquí no se puede jugar bien.</p>
      <p class="tt">Pero mientras tanto, <b>mira el tráiler</b>:</p>
      <video src="docs/trailer-v1.mp4" poster="docs/img/trailer-v1.png" preload="none" playsinline></video>
      <p class="url">Ábrelo en tu computadora:<span>${where.replace(/[<>&"]/g, '')}</span></p>
      <button class="anyway">continuar de todos modos</button>
    </div>`;
    document.body.appendChild(box);
    const c = box.querySelector('canvas').getContext('2d');
    const vid = box.querySelector('video');
    vid.onclick = () => { if (!vid.controls) vid.play().catch(() => {}); };
    vid.addEventListener('play', () => { vid.controls = true; });
    let t = 0; draw(c, 0);
    const timer = setInterval(() => draw(c, ++t), 260);
    box.querySelector('.anyway').onclick = () => {
      try { localStorage.setItem(KEY, '1'); } catch (e) {}
      const v = box.querySelector('video'); if (v) v.pause();
      clearInterval(timer); box.remove(); st.remove();
    };
  }
  if (document.body) show(); else addEventListener('DOMContentLoaded', show);

  // ---------- la escena: un celular "prohibido", y la PC con su teclado, ratón y mando ----------
  function draw(c, t) {
    const r = (x, y, w, h, col) => { c.fillStyle = col; c.fillRect(x, y, w, h); };
    const spr = (rows, x, y, pal, flip) => rows.forEach((row, j) => [...row].forEach((ch, i) => {
      if (ch !== '.') r(flip ? x + row.length - 1 - i : x + i, y + j, 1, 1, pal[ch]);
    }));
    c.clearRect(0, 0, 96, 56);

    // mesa
    r(0, 53, 96, 1, '#3a3470'); r(0, 54, 96, 2, '#241f4a');

    // --- monitor ---
    r(22, 3, 52, 35, '#120d24'); r(23, 4, 50, 33, '#3a3470'); r(23, 4, 50, 1, '#5a52a0'); r(23, 36, 50, 1, '#241f4a');
    const sky = ['#1a1446', '#221858', '#2e1e6a', '#40267c', '#582e88', '#763890', '#9a4290'];
    for (let y = 7; y < 33; y++) r(26, y, 44, 1, sky[Math.min(sky.length - 1, (y - 7) / 3.6 | 0)]);
    for (const [x, y] of [[30, 9], [37, 11], [45, 8], [52, 12], [33, 15], [66, 9]]) r(x, y, 1, 1, (x + t) % 3 ? '#c9c3e8' : '#ffffff');
    r(60, 11, 4, 4, '#ffd34a'); r(59, 12, 6, 2, '#ffd34a'); r(61, 11, 2, 1, '#fff2a8');           // luna
    const hills = [3, 4, 5, 5, 6, 7, 7, 6, 5, 4, 4, 5, 6, 8, 9, 9, 8, 7, 6, 5, 5, 6, 7, 7, 6, 5, 4, 4, 5, 6, 7, 8, 8, 7, 6, 5, 4, 4, 3, 3, 4, 5, 5, 4];
    hills.forEach((h, i) => r(26 + i, 33 - h, 1, h, '#2a1d52'));
    r(31, 27, 34, 1, '#7aea8a'); r(31, 28, 34, 1, '#4ad06a'); r(31, 29, 34, 2, '#7a4a2a'); r(33, 31, 30, 1, '#5a3420');   // plataforma
    // dos luchadores frente a frente (saltitos por turnos)
    const fig = ['..HHH.', '.HHHHH', '.HFFEF', '..FFF.', '.BBBBF', '.BBBB.', '.L..L.', '.L..L.'];
    const red = { H: '#c01c30', F: '#f2c49a', E: '#120d24', B: '#e8443f', L: '#241f4a' };
    const blue = { H: '#1f3e9a', F: '#f2c49a', E: '#120d24', B: '#3d7ef2', L: '#241f4a' };
    spr(fig, 37, 19 - (t % 2), red, false);
    spr(fig, 53, 19 - ((t + 1) % 2), blue, true);
    if (t % 2) { r(47, 20, 1, 3, '#ffd34a'); r(46, 21, 3, 1, '#ffd34a'); r(47, 21, 1, 1, '#ffffff'); }       // chispa del choque
    else { r(46, 21, 1, 1, '#ffd34a'); r(48, 21, 1, 1, '#ffd34a'); }
    c.globalAlpha = .28; r(28, 9, 1, 5, '#ffffff'); r(29, 9, 4, 1, '#ffffff'); r(30, 11, 1, 1, '#ffffff'); c.globalAlpha = 1;   // brillo del cristal
    r(66, 34, 2, 1, t % 4 ? '#4ad06a' : '#9affaa');                                                     // luz de encendido
    r(44, 37, 8, 4, '#2a2450'); r(45, 37, 6, 1, '#3a3470');                                             // pie
    r(37, 41, 22, 3, '#120d24'); r(38, 41, 20, 2, '#3a3470'); r(38, 41, 20, 1, '#5a52a0');

    // --- teclado ---
    r(16, 45, 38, 7, '#120d24'); r(17, 46, 36, 5, '#c9c3e8'); r(17, 46, 36, 1, '#ece8ff');
    for (let i = 0; i < 12; i++) r(18 + i * 3, 47, 2, 1, '#8a82b8');
    for (const i of [0, 1, 2, 9, 10, 11]) r(18 + i * 3, 49, 2, 1, '#8a82b8');
    r(27, 49, 17, 1, '#8a82b8');
    r(21, 47, 2, 1, '#ff3a6a'); r(18, 49, 2, 1, '#ff3a6a'); r(21, 49, 2, 1, '#ff3a6a'); r(24, 49, 2, 1, '#ff3a6a');  // las teclas de moverse
    // --- ratón ---
    r(57, 45, 5, 7, '#120d24'); r(58, 46, 3, 5, '#c9c3e8'); r(58, 46, 3, 1, '#ece8ff'); r(59, 46, 1, 2, '#8a82b8');

    // --- mando ---
    r(68, 42, 22, 9, '#120d24'); r(65, 45, 8, 8, '#120d24'); r(85, 45, 8, 8, '#120d24');
    r(69, 43, 20, 7, '#3a3852'); r(66, 46, 6, 6, '#3a3852'); r(86, 46, 6, 6, '#3a3852');
    r(69, 43, 20, 1, '#5e5c7e'); r(66, 46, 3, 1, '#5e5c7e'); r(89, 46, 3, 1, '#5e5c7e');
    r(70, 46, 3, 1, '#ece8ff'); r(71, 45, 1, 3, '#ece8ff');                                             // cruceta
    r(86, 44, 1, 1, '#ffd34a'); r(85, 45, 1, 1, '#3d7ef2'); r(87, 45, 1, 1, '#e8443f'); r(86, 46, 1, 1, t % 2 ? '#4ad06a' : '#9affaa');  // botones
    r(74, 47, 2, 2, '#120d24'); r(82, 47, 2, 2, '#120d24'); r(74, 47, 1, 1, '#5e5c7e'); r(82, 47, 1, 1, '#5e5c7e');   // palancas
    r(77, 44, 1, 1, '#8a82b8'); r(80, 44, 1, 1, '#8a82b8');

    // --- celular, con la señal de "aquí no" ---
    r(3, 24, 13, 26, '#120d24'); r(4, 25, 11, 24, '#2a2450'); r(4, 25, 11, 1, '#4a4290');
    r(5, 28, 9, 17, '#1b3a5a'); r(5, 28, 9, 1, '#2a5a7a'); r(7, 26, 5, 1, '#120d24'); r(8, 46, 3, 1, '#4a4290');
    r(7, 31, 5, 3, '#46e6d4'); r(6, 36, 7, 1, '#2a5a7a'); r(6, 38, 5, 1, '#2a5a7a'); r(6, 40, 6, 1, '#2a5a7a');   // la pantallita
    const cx = 14, cy = 44;
    for (let dy = -6; dy <= 6; dy++) for (let dx = -6; dx <= 6; dx++) {
      const d = Math.hypot(dx, dy);
      if (d <= 6.6 && d > 5.9) r(cx + dx, cy + dy, 1, 1, '#120d24');
      else if (d <= 5.9 && d > 4.3) r(cx + dx, cy + dy, 1, 1, '#ff3a4a');
      else if (d <= 4.3 && Math.abs(dx - dy) <= 1) r(cx + dx, cy + dy, 1, 1, '#ff3a4a');
    }
    r(cx - 4, cy - 5, 2, 1, '#ff8a8a');                                                                 // brillo del círculo
  }
})();
