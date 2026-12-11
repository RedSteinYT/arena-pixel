'use strict';
// ============================================================
//  Iconos de pixel art para los botones de la portada.
//  Cada icono es una cuadrícula de 10×10 que se muestra a 1.25em: así cada píxel del
//  icono mide lo mismo que un píxel de las letras (la fuente es de 8 píxeles por em).
//  Uso en el HTML: <i class="ico" data-ico="torre"></i>
// ============================================================
const Iconos = (() => {
  const PAL = {
    X: '#07061a',                       // contorno
    w: '#ffffff', s: '#ffd8d0',         // blanco y su sombra cálida
    r: '#e8443f', R: '#9c1f2c',         // rojo
    o: '#ffb347', O: '#ff8a1e',         // naranja / luz de ventana
    y: '#ffd34a',                       // amarillo
    g: '#a8a0c8', G: '#6a6290',         // piedra
    b: '#3d7ef2', B: '#1e3a8a', l: '#9ac4ff',   // azules
    e: '#5ee08a', E: '#2f9a54',         // verdes
    c: '#46e6d4',                       // cian
    p: '#c48cff',                       // violeta
    k: '#ff3a5e', K: '#6a0a22',         // rubí
    m: '#ff7ac8', M: '#b8388a',         // rosa de regalo
  };
  const ICONS = {
    // ▶ jugar
    jugar: [
      '.XX.......',
      '.XwXX.....',
      '.XwwwXX...',
      '.XwwwwwXX.',
      '.XwwwwwwwX',
      '.XssssssX.',
      '.XsssssX..',
      '.XsssXX...',
      '.XsXX.....',
      '.XX.......',
    ],
    // una torre con almenas, ventana encendida y su banderita
    torre: [
      '....Xrr...',
      '....XrrR..',
      '.XX.XX.XX.',
      '.XgXggXgX.',
      '.XggggggX.',
      '.XgXXXXGX.',
      '.XgXooXGX.',
      '.XgXOOXGX.',
      '.XggggGGX.',
      '.XXXXXXXX.',
    ],
    // el mundo, con continentes y un brillo
    online: [
      '...XXXX...',
      '..XlbbeX..',
      '.XlbeebbX.',
      'XbbeeebbeX',
      'XbbbeebeeX',
      'XebbbbbeeX',
      'XeebbbbbbX',
      '.XeebbeeX.',
      '..XBbbBX..',
      '...XXXX...',
    ],
    // una diana con su flecha clavada
    practica: [
      '..XXXXXXyy',
      '.XrrrrrrOy',
      'XrrwwwwOrX',
      'XrwwrrOwrX',
      'XrwrrXrwrX',
      'XrwrrrrwrX',
      'XrwwrrwwrX',
      'XrrwwwwrrX',
      '.XRRRRRRX.',
      '..XXXXXX..',
    ],
    // un libro abierto
    tutorial: [
      'XX......XX',
      'XwXX..XXwX',
      'XwwwXXwwwX',
      'XwllXXllwX',
      'XwwwXXwwwX',
      'XwllXXllwX',
      'XwwwXXwwwX',
      'XXwwXXwwXX',
      'XbXXXXXXbX',
      '.XXX..XXX.',
    ],
    // la camiseta del TinyME
    tinyme: [
      '..XX..XX..',
      '.XeeXXeeX.',
      'XeeeeeeeeX',
      'XeeeyyeeEX',
      '.XXeyyeXX.',
      '..XeeeeX..',
      '..XeeeEX..',
      '..XeeeEX..',
      '..XEEEEX..',
      '..XXXXXX..',
    ],
    // un mando
    controles: [
      '..........',
      '.XXXXXXXX.',
      'XggggggggX',
      'XgwggggrgX',
      'XwwwggbgyX',
      'XgwggggegX',
      'XggGXXGggX',
      'XggX..XggX',
      '.XX....XX.',
      '..........',
    ],
    // copa de logros: oro con brillo, asas y una gema de rubí
    logros: [
      'XXXXXXXXXX',
      'XwyyyyyyOX',
      'XXwyrryOXX',
      'XyXyrrOXOX',
      '.XXyyyOXX.',
      '..XXyOXX..',
      '...XyOX...',
      '...XyOX...',
      '..XyyyOX..',
      '.XXXXXXXX.',
    ],
    // gema de rubí tallada (portada de DIOS DE RUBÍ)
    gema: [
      '..XXXXXX..',
      '.XswskkrX.',
      'XswkkkkrRX',
      'XkkkkkrrRX',
      '.XkkkrrRX.',
      '..XkrrRX..',
      '...XrRX...',
      '....XX....',
    ],
    // destello de gema
    brillo: [
      '...w...',
      '...w...',
      '..sws..',
      'wwwwwww',
      '..sws..',
      '...w...',
      '...w...',
    ],
    // regalo de los códigos secretos: caja rosa con cinta y moño dorados
    regalo: [
      '..XX..XX..',
      '.XyyXXyyX.',
      '.XXyyyyXX.',
      'XXXXyyXXXX',
      'XmmmyymmmX',
      'XMMMyyMMMX',
      '.XmmyymmX.',
      '.XmmyymmX.',
      '.XMMyyMMX.',
      '.XXXXXXXX.',
    ],
    // iconos de El Diario Píxel (las novedades)
    diario: [
      '.XXXXXXXX.',
      'XssXwwwwwX',
      'XsX.XwwwwX',
      '.XXwwwwwwX',
      '..XwXXXXwX',
      '..XwwwwwwX',
      '..XwXXXwwX',
      '..XwwwwwwX',
      '..XwwwwwsX',
      '..XXXXXXX.',
    ],
    espada: [
      '........XX',
      '.......XwX',
      '......XwsX',
      '.....XwsX.',
      '.XX.XwsX..',
      '.XyXwsX...',
      '..XyyX....',
      '.XyXXyX...',
      'XGX..XyX..',
      'XX....X...',
    ],
    isla: [
      '...XXX....',
      '..XeeEX...',
      '...XGX....',
      'XXXXGXXXX.',
      'XeeeeeeeeX',
      'XEEEEEEEEX',
      '.XggGgggX.',
      '..XgGggX..',
      '...XGgX...',
      '....XX....',
    ],
    rayo: [
      '....XXXX..',
      '...XyyyX..',
      '...XyyX...',
      '..XyyX....',
      '.XyyyyXX..',
      '.XXXyyyX..',
      '...XyyX...',
      '...XyX....',
      '..XyX.....',
      '..XX......',
    ],
    caja: [
      'XXXXXXXXXX',
      'XooooooooX',
      'XoOOOOOOoX',
      'XXXXXXXXXX',
      'XoooyyoooX',
      'XoooyyoooX',
      'XXXXXXXXXX',
      'XoOOOOOOoX',
      'XooooooooX',
      'XXXXXXXXXX',
    ],
    dupla: [
      '....w.....',
      '..w.w.w...',
      '...www....',
      'XXXX.XXXXX',
      'XrrRXXBbbX',
      'XrrRXXBbbX',
      'XrrRXXBbbX',
      'XrRRXXBBbX',
      'XXXX..XXXX',
      '..........',
    ],
    claude: [
      '....X.....',
      '.X..Xo..X.',
      '..XoyoXX..',
      '..XyyyoX..',
      'XXoywyyoXX',
      '..XoyyyX..',
      '..XXoyoX..',
      '.X..oX..X.',
      '.....X....',
      '..........',
    ],
    medalla: [
      'XXX..XXX..',
      'XrrX.XbbX.',
      '.XrrXbbX..',
      '..XrbbX...',
      '..XXXXX...',
      '.XyyyyyX..',
      'XyywyyyOX.',
      'XyyyyyyOX.',
      '.XyyyyOX..',
      '..XXXXX...',
    ],
    burla: [
      '..XXXXX...',
      '.XyyyyyX..',
      'XyXyyyXyX.',
      'XyyyyyyyX.',
      'XyXXXXXyX.',
      'XyyXmmXyX.',
      '.XyyXmXX..',
      '..XXXXX...',
      '..........',
      '..........',
    ],
    tele: [
      '..X...X...',
      '...X.X....',
      'XXXXXXXXXX',
      'XooooooooX',
      'XoXXXXXXOX',
      'XoXccccXOX',
      'XoXcwccXOX',
      'XoXXXXXXOX',
      'XOOOOOOOOX',
      'XXXXXXXXXX',
    ],
    // candado de lo que aún no tienes: arco de metal y cuerpo dorado con su cerradura
    candado: [
      '..XXXXXX..',
      '.XggggGGX.',
      '.XgXXXXGX.',
      '.XgX..XGX.',
      'XXXXXXXXXX',
      'XwyyyyyyoX',
      'XyyyXXyyoX',
      'XyyyyXyyoX',
      'XooooooOOX',
      'XXXXXXXXXX',
    ],
  };
  const urls = {};
  function url(id) {
    if (urls[id]) return urls[id];
    const rows = ICONS[id], h = rows.length, w = rows[0].length, cv = document.createElement('canvas');
    cv.width = w; cv.height = h;
    const c = cv.getContext('2d');
    rows.forEach((row, y) => [...row].forEach((ch, x) => { if (ch !== '.' && PAL[ch]) { c.fillStyle = PAL[ch]; c.fillRect(x, y, 1, 1); } }));
    return (urls[id] = cv.toDataURL());
  }
  function apply(root = document) {
    for (const el of root.querySelectorAll('.ico[data-ico]')) if (ICONS[el.dataset.ico]) el.style.backgroundImage = `url(${url(el.dataset.ico)})`;
  }
  apply();
  for (const id of ['candado', 'gema', 'brillo', 'regalo']) document.documentElement.style.setProperty('--ico-' + id, `url(${url(id)})`);   // para el CSS   // para el CSS (.icoLock y los candados grandes)
  return { apply, url };
})();
