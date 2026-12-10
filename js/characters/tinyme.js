'use strict';
// ============================================================
//  TinyME — base común de la raza (diseño completo en docs/TINYME.md)
// ------------------------------------------------------------
//  Todos los TinyME son iguales: cuerpo blanco, SIN CARA, tamaño estándar.
//  Lo que cambia es el ESTILO (cada uno es un luchador propio: tinyme_<estilo>)
//  y el DISFRAZ (ranuras de ropa; llegará en la fase del editor).
//
//  Reglas de dibujo (para que todas las pantallas vean el mismo TinyME):
//   · solo píxeles enteros (rect / px / pline propios), nada de curvas ni escalado suave
//   · la cabeza y las piezas son matrices fijas con índices de color
//   · sin azar: si algo varía, sale de una semilla
// ============================================================

const TINY_STYLES = [];                                  // estilos registrados, en orden
const TINY_BODY = { l: '#ffffff', m: '#e6e8f3', d: '#bfc2da', k: '#9296b8' };

// Cabeza (11×10), mirando a la derecha. L luz · M base · D sombra · K sombra fuerte
const TINY_HEAD = [
  '...LLMMM...',
  '..LLLMMMD..',
  '.LLLMMMMDD.',
  'LLMMMMMMMDD',
  'LMMMMMMMMMD',
  'MMMMMMMMMDD',
  'MMMMMMMMDDK',
  '.DMMMMMDDK.',
  '..DDDDDKK..',
  '...KKKKK...',
];
const TINY_HEAD_COL = { L: TINY_BODY.l, M: TINY_BODY.m, D: TINY_BODY.d, K: TINY_BODY.k };

// matriz de píxeles → lienzo (cada píxel k×k). cols: letra → color
function tinyMatrix(c, rows, x0, y0, cols, k = 1) {
  for (let y = 0; y < rows.length; y++) {
    const r = rows[y];
    for (let x = 0; x < r.length; x++) { const col = cols[r[x]]; if (col) rect(c, x0 + x * k, y0 + y * k, k, k, col); }
  }
}
function tinyHead(c, hx, hy, k = 1) { tinyMatrix(c, TINY_HEAD, hx - 5 * k, hy - 5 * k, TINY_HEAD_COL, k); }

const isTinyId = id => !!(CHARACTERS[id] && CHARACTERS[id].tinyme);
// luchadores que pueden salir en las vistas previas con bots (menú, selección de arena): sin TinyME
const previewChars = () => CHAR_ORDER.filter(id => !isTinyId(id));

// ---------- cuerpo ----------
function tinyHand(c, x, y, col, hi) { rect(c, x - 1, y - 1, 3, 3, col); px(c, x - 1, y - 1, hi); }
function tinyFoot(c, x, y, col, hi) { rect(c, x - 1, y - 2, 4, 2, col); rect(c, x - 1, y - 2, 3, 1, hi); }
// Torso: un frijolito (estrecho en el cuello, panzón abajo) fila por fila, para que el sombreado
// quede limpio aunque se incline: luz a la izquierda, sombra a la derecha y en la base.
function tinyTorso(c, hip, neck) {
  const B = TINY_BODY, top = neck[1] + 1, bot = hip[1] + 1, n = Math.max(1, bot - top);
  for (let i = 0; i <= n; i++) {
    const k = i / n, y = top + i, cx = Math.round(neck[0] + (hip[0] - neck[0]) * k);
    const w = i === n ? 5 : k < 0.15 ? 5 : k < 0.35 ? 6 : 7, x0 = cx - (w >> 1);
    if (i === n) { rect(c, x0, y, w, 1, B.d); px(c, x0 + w - 1, y, B.k); continue; }
    rect(c, x0, y, w, 1, B.m);
    px(c, x0, y, B.l); if (k < 0.5) px(c, x0 + 1, y, B.l);
    px(c, x0 + w - 1, y, B.d); if (k > 0.55) px(c, x0 + w - 2, y, B.d);
  }
}

// Dibuja el TinyME en su pose (lienzo del sprite, mirando a la derecha).
// Orden de capas (docs/TINYME.md §6): espalda · brazo trasero · cuerpo · ropa · cara · cabeza · brazo delantero
// Las ranuras de ropa se enchufarán aquí cuando exista el catálogo.
const TINY_CUR = { f: null };                                                  // el TinyME que se está dibujando (los guantes animados lo miran)
function tinyDraw(c, f, p, A, mid) {                                          // mid: utilería entre el cuerpo y el brazo delantero
  const B = TINY_BODY;
  TINY_CUR.f = f;
  const hip = A(p.hip), neck = A(p.neck), hd = A(p.head);
  const fh = A(p.fh), bh = A(p.bh), ff = A(p.ff), bf = A(p.bf);
  const sh = [neck[0], neck[1] + 1];
  const R = typeof tinyResolve === 'function' ? tinyResolve(f && f.outfit) : null;
  const P = { hip, neck, hd, fh, bh, ff, bf, sh, f };
  const hide = (f && f._tinyHide) || 0;                                         // 1: sin cabeza ni cara (Ultimate del Luchador)
  tinyLayer(c, P, R, 'back', 'behind');                                        // espalda (parte trasera)
  tinyDrawArm(c, P, true, R);                                                  // brazo de atrás (más oscuro)
  pline(c, hip[0] - 1, hip[1], bf[0], bf[1] - 1, 2, B.d); tinyFoot(c, bf[0], bf[1], B.d, B.m);
  pline(c, hip[0] + 1, hip[1], ff[0], ff[1] - 1, 2, B.m); tinyFoot(c, ff[0], ff[1], B.m, B.l);
  rect(c, neck[0] - 1, neck[1] - 1, 3, 2, B.d);                                // cuellito
  tinyTorso(c, hip, neck);
  tinyLayer(c, P, R, 'legs', 'draw');
  tinyLayer(c, P, R, 'feet', 'draw');
  tinyLayer(c, P, R, 'torso', 'draw');
  tinyLayer(c, P, R, 'neck', 'draw');
  if (!hide) tinyLayer(c, P, R, 'head', 'behind');                            // pelo que asoma por detrás de la cabeza
  tinyHead(c, hd[0], hd[1]);
  tinyLayer(c, P, R, 'back', 'front');                                         // tirantes, broche…
  const headDef = R && R.head && R.head.def;
  if (!hide && !(headDef && headDef.tapaCara)) tinyLayer(c, P, R, 'face', 'draw');
  if (!hide) tinyLayer(c, P, R, 'head', 'draw');
  if (typeof mid === 'function') mid();                                         // (el dibujo por defecto recibe el frame aquí)
  tinyDrawArm(c, P, false, R);                                                 // brazo delantero
}

const tinyPortraitCv = mkCanvas(24, 24);
// Retrato para el HUD: la cabeza (con sus accesorios, cuando existan) + el emblema del estilo
function tinyPortrait(def) {
  return (c, x, y, pal, k, f) => {
    const R = f && typeof tinyResolve === 'function' ? tinyResolve(f.outfit) : null;
    if (R && (R.head || R.face)) {                                           // cabeza con sus accesorios de Cabeza y Cara
      const tc = tinyPortraitCv.getContext('2d'); tc.clearRect(0, 0, 24, 24);
      const P = { hd: [12, 13], neck: [12, 19], hip: [12, 25], sh: [12, 20] };
      if (R.head && R.head.def.behind) R.head.def.behind(tc, P, R.head.C, R.head.def);
      tinyHead(tc, 12, 13);
      if (R.face && !(R.head && R.head.def.tapaCara)) R.face.def.draw(tc, P, R.face.C, R.face.def);
      if (R.head) R.head.def.draw(tc, P, R.head.C, R.head.def);
      c.save(); c.imageSmoothingEnabled = false;
      c.drawImage(tinyPortraitCv, 0, 0, 24, 24, x - 12 * k, y + 1 - 13 * k, 24 * k, 24 * k);
      c.restore();
    } else tinyHead(c, x, y + 1, k);
    if (k >= 2 && def.emblem) def.emblem(c, x + 5, y + 3);
  };
}

// Registra un estilo de TinyME como luchador propio (id: tinyme_<estilo>).
// Solo el primero sale en la cuadrícula de selección: representa a todos los TinyME.
function defineTinyStyle(style, def) {
  def.id = 'tinyme_' + style;
  def.tinyme = style;
  def.name = 'TinyME';
  def.hidden = TINY_STYLES.length > 0;
  def.draw = def.draw || tinyDraw;
  def.portrait = def.portrait || tinyPortrait(def);
  TINY_STYLES.push(style);
  defineCharacter(def);
}
