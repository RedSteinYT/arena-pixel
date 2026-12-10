'use strict';
// ============================================================
//  TinyME · ROPERO — ranuras, piezas, conjuntos y el código del disfraz
//  (diseño en docs/TINYME.md §5-§7 y §10)
// ------------------------------------------------------------
//  · Un disfraz es una lista fija de 9 ranuras: [id de pieza, variante de color].
//    id 0 = ranura vacía. Los id son PERMANENTES: nunca se reordenan ni se reutilizan.
//  · Cada pieza se dibuja con píxeles enteros (rect / px / pline / matrices) y una
//    paleta cerrada por variante: el mismo código dibuja exactamente lo mismo en
//    todas las pantallas.
//  · El estilo NO va en el código (se elige en cada pelea).
// ============================================================

const TINY_SLOTS = ['head', 'face', 'neck', 'torso', 'hands', 'legs', 'feet', 'back', 'pet'];
const TINY_SLOT_NAMES = { head: 'Cabeza', face: 'Cara', neck: 'Cuello', torso: 'Torso', hands: 'Manos', legs: 'Piernas', feet: 'Pies', back: 'Espalda', pet: 'Mascota' };
const TINY_ITEMS = {};                     // ranura → { id → pieza }
const TINY_ITEM_ORDER = {};                // ranura → [id…] en el orden del editor
for (const s of TINY_SLOTS) { TINY_ITEMS[s] = {}; TINY_ITEM_ORDER[s] = []; }
const TINY_SETS = [];                      // conjuntos (recetas)
const TINY_EMPTY = () => TINY_SLOTS.map(() => [0, 0]);

// colores fijos que cualquier pieza puede usar en sus matrices (además de su paleta)
const TINY_FIXED = {
  o: '#1a1030', w: '#ffffff', W: '#e6e8f3', g: '#9296b8', G: '#5d6080', x: '#2a2440',
  y: '#ffd34a', Y: '#c8901e', r: '#e8343c', R: '#9c1a30', b: '#3a7ad8', B: '#1e3c8c', n: '#8a5a32', N: '#5a3a20',
  s: '#c9d4ea', S: '#7e8aa8', k: '#3a3450', p: '#ff9ab8', t: '#ffe9c4', v: '#5ee08a', V: '#2a8a4a',
};
// paleta de 4 tonos (luz, base, sombra, sombra fuerte) + extras
const tpal = (l, m, d, k, extra) => Object.assign({ l, m, d, k }, extra || {});
// la versión "de atrás" (brazo y pierna lejanos): un tono más oscura
function tinyShade(C) {
  if (!C._sh) C._sh = Object.assign({}, C, { l: C.m, m: C.d, d: C.k, _sh: null, _back: true });
  return C._sh;
}

// Registra una pieza. def: { id, name, vars: [paleta…], draw/… según la ranura }
function tinyItem(slot, def) {
  if (TINY_ITEMS[slot][def.id]) console.warn('TinyME: id repetido', slot, def.id);
  def.slot = slot; def.vars = def.vars || [tpal('#fff', '#ccc', '#999', '#666')];
  TINY_ITEMS[slot][def.id] = def; TINY_ITEM_ORDER[slot].push(def.id);
  return def;
}
// Registra un conjunto: piezas por ranura → [id, variante]
function tinySet(def) { def.items = def.items || {}; TINY_SETS.push(def); return def; }

// matriz con letras → colores (paleta de la variante, luego los fijos). Mirando a la derecha.
function tinyStamp(c, rows, x0, y0, C) {
  for (let y = 0; y < rows.length; y++) {
    const r = rows[y];
    for (let x = 0; x < r.length; x++) {
      const ch = r[x]; if (ch === '.' || ch === ' ') continue;
      const col = C[ch] || TINY_FIXED[ch]; if (col) rect(c, x0 + x, y0 + y, 1, 1, col);
    }
  }
}

// ---------- disfraz ↔ piezas ----------
// devuelve { ranura: { def, C } } con las piezas que existen (o null si va desnudo)
function tinyResolve(o) {
  if (!o) return null;
  if (o._res) return o._res;
  const R = {};
  TINY_SLOTS.forEach((s, i) => {
    const [id, v] = o[i] || [0, 0]; if (!id) return;
    const def = TINY_ITEMS[s][id]; if (!def) return;
    R[s] = { def, C: def.vars[Math.min(v, def.vars.length - 1)] };
  });
  Object.defineProperty(o, '_res', { value: R, enumerable: false, writable: true });
  return R;
}
function tinyApplySet(o, set) {
  const n = o.map(x => x.slice());
  for (let i = 0; i < 8; i++) n[i] = [0, 0];                         // se vacía la ropa…
  for (const s in set.items) n[TINY_SLOTS.indexOf(s)] = set.items[s].slice();
  return n;                                                         // …la mascota se queda salvo que el conjunto traiga una
}

// ---------- paletas compartidas por todos los catálogos ----------
// ---------- paletas ----------
const TP = {
  red:    tpal('#ff7a6a', '#e8343c', '#a81c30', '#6a1028'),
  yellow: tpal('#fff08c', '#ffd34a', '#d8a020', '#9a6a14'),
  orange: tpal('#ffb070', '#ff7a2a', '#c8501c', '#8a3214'),
  black:  tpal('#5a5470', '#3a3450', '#24203a', '#141026'),
  white:  tpal('#ffffff', '#eef0f6', '#c9cce0', '#9aa0be'),
  whiteE: tpal('#ffffff', '#f2f3fa', '#bcc0d8', '#6e7494', { edge: 1 }),     // blanco con borde: se lee sobre el cuerpo blanco
  creamE: tpal('#fff8e4', '#f4e8c8', '#d8c49a', '#8a7450', { edge: 1 }),
  cream:  tpal('#fff8e4', '#f4e8c8', '#d8c49a', '#a89068'),
  tan:    tpal('#f0d890', '#d8b860', '#a8883a', '#6e5624'),
  khaki:  tpal('#e8d4a0', '#c8ac72', '#98804c', '#64522e'),
  brown:  tpal('#c88a5a', '#9a5e36', '#6e3e22', '#4a2816'),
  dbrown: tpal('#8a5a3a', '#6a3e26', '#4a2818', '#2e180e'),
  gray:   tpal('#b8bcd0', '#8a8ea8', '#5e627e', '#3e4058'),
  dgray:  tpal('#7a7e96', '#55586e', '#3a3c50', '#24263a'),
  navy:   tpal('#5a78c8', '#2e4a9a', '#1e3070', '#121c48'),
  blue:   tpal('#7ab8ff', '#3a7ad8', '#24509c', '#163266'),
  sky:    tpal('#c4e6ff', '#8ac8f4', '#5a96cc', '#3a6a9c'),
  denim:  tpal('#7a9ad8', '#4a6ab0', '#324a84', '#1e2e5a'),
  teal:   tpal('#8ae8d8', '#3ec0b0', '#24887e', '#165850'),
  mint:   tpal('#c8f4e0', '#8adcbc', '#56a888', '#367a60'),
  green:  tpal('#8ae07a', '#4ab04a', '#2e7a36', '#1a4e22'),
  olive:  tpal('#b8b870', '#8a8a48', '#5e602e', '#3c3e1c'),
  purple: tpal('#c8a0ff', '#8a5ae0', '#5e36a8', '#3a206e'),
  pink:   tpal('#ffc0d8', '#ff8ab0', '#d8507c', '#9a2e56'),
  straw:  tpal('#fff0a0', '#ecd070', '#c8a040', '#8a6a24'),
  steel:  tpal('#eef2fa', '#aab4ca', '#76809c', '#4a5270'),           // acero (armaduras: se distingue del cuerpo blanco)
  silver: tpal('#ffffff', '#d4daea', '#9aa4c0', '#68728e'),
  gold:   tpal('#fff4a8', '#ffd34a', '#d89a20', '#8a5a10'),
};
// una paleta con extras (colores de detalle propios de esa variante)
const TX = (base, extra) => Object.assign({}, base, extra);

// recorre una línea de píxeles (para estampados en mangas y perneras)
function tinyLineEach(a, b, fn) {
  let x0 = a[0], y0 = a[1]; const x1 = b[0], y1 = b[1];
  const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
  let err = dx + dy, i = 0;
  for (;;) { fn(x0, y0, i++); if (x0 === x1 && y0 === y1) break; const e2 = 2 * err; if (e2 >= dy) { err += dy; x0 += sx; } if (e2 <= dx) { err += dx; y0 += sy; } }
}


// ============================================================
//  Dibujo por capas (docs/TINYME.md §6). Lo llama tinyDraw.
//  P: anclajes ya en el lienzo del sprite (mirando a la derecha)
// ============================================================
function tinyDrawArm(c, P, back, R) {
  const B = TINY_BODY, h = back ? P.bh : P.fh, s0 = [P.sh[0] + (back ? -1 : 1), P.sh[1]];
  pline(c, s0[0], s0[1], h[0], h[1], 2, back ? B.d : B.m);
  const t = R && R.torso, g = R && R.hands;
  if (t && t.def.sleeve) {                                          // manga
    const C = back ? tinyShade(t.C) : t.C, k = t.def.sleeve;
    const ex = Math.round(s0[0] + (h[0] - s0[0]) * k), ey = Math.round(s0[1] + (h[1] - s0[1]) * k);
    pline(c, s0[0], s0[1], ex, ey, t.def.sleeveW || 2, C[t.def.sleeveCol || 'm']);
    if (t.def.cuff) pline(c, ex, ey, ex, ey, t.def.sleeveW || 2, C[t.def.cuff]);
  }
  if (g) g.def.draw(c, h, s0, back ? tinyShade(g.C) : g.C, back);
  else tinyHand(c, h[0], h[1], back ? B.d : B.l, back ? B.m : B.l);
}
function tinyLayer(c, P, R, slot, fn) {
  const o = R && R[slot]; if (o && o.def[fn]) o.def[fn](c, P, o.C, o.def);
}

// ============================================================
//  Generadores de piezas (para no repetir el mismo dibujo 40 veces)
// ============================================================
const TW = {
  // Cabeza / cara: una matriz pegada al centro de la cabeza (at: esquina sup. izq. relativa)
  hat(rows, at, extra) { return Object.assign({ draw(c, P, C) { tinyStamp(c, rows, P.hd[0] + at[0], P.hd[1] + at[1], C); } }, extra || {}); },
  // Cuello: matriz relativa al cuello
  neck(rows, at, extra) { return Object.assign({ draw(c, P, C) { tinyStamp(c, rows, P.neck[0] + at[0], P.neck[1] + at[1], C); } }, extra || {}); },
  // Espalda: matriz detrás (relativa al cuello) y, opcional, una parte delante (tirantes, broche)
  back(rows, at, front, fat, extra) {
    return Object.assign({
      behind(c, P, C) { tinyStamp(c, rows, P.neck[0] + at[0], P.neck[1] + at[1], C); },
      front: front ? (c, P, C) => tinyStamp(c, front, P.neck[0] + fat[0], P.neck[1] + fat[1], C) : null,
    }, extra || {});
  },
  // Torso: prenda fila por fila sobre el frijolito (1 px más ancha por lado).
  //  pat(i, r, w, n, C) → letra o null (base con luz/sombra) · sleeve: 0 sin mangas, 0.5 corta, 0.85 larga
  //  long: filas de falda/bata por debajo de la cadera · deco(c, P, C, rows): detalles encima
  shirt(o) {
    return Object.assign({
      draw(c, P, C) {
        const top = P.neck[1] + 1, bot = P.hip[1] + 1, n = Math.max(1, bot - top), rows = [];
        const longN = o.long || 0;
        for (let r = 0; r <= n + longN; r++) {
          const k = Math.min(1, r / n), y = top + r, cx = Math.round(P.neck[0] + (P.hip[0] - P.neck[0]) * k);
          let w = r > n ? 9 + Math.min(2, (r - n) >> 1) * 2 : (r === n ? 7 : k < 0.15 ? 7 : k < 0.35 ? 8 : 9);   // falda: se abre hacia abajo
          if (o.tight) w -= 2;
          const x0 = cx - (w >> 1); rows.push([x0, y, w]);
          for (let i = 0; i < w; i++) {
            let L = o.pat ? o.pat(i, r, w, n, C, longN) : null;
            if (L === '_') continue;                                            // hueco (se ve el cuerpo)
            if (!L) L = C.edge && (i === 0 || i === w - 1 || r === n + longN) ? 'k'
              : i === 0 ? 'l' : r === n + longN ? 'k' : i === w - 1 ? 'd' : (i === w - 2 && r > n * 0.55) ? 'd' : 'm';
            const col = C[L] || TINY_FIXED[L]; if (col) rect(c, x0 + i, y, 1, 1, col);
          }
        }
        if (o.deco) o.deco(c, P, C, rows);
      },
      sleeve: o.sleeve || 0, sleeveW: o.sleeveW, sleeveCol: o.sleeveCol, cuff: o.cuff, long: o.long || 0,
    }, o.extra || {});
  },
  // Piernas: pantalón / short / calzón. len: 1 largo · 0.55 short · 0 solo calzón
  pants(o) {
    return Object.assign({
      draw(c, P, C) {
        const leg = (foot, dx, CC) => {
          if (o.len <= 0) return;
          const a = [P.hip[0] + dx, P.hip[1]], b = [foot[0], foot[1] - 1];
          const ex = Math.round(a[0] + (b[0] - a[0]) * o.len), ey = Math.round(a[1] + (b[1] - a[1]) * o.len);
          pline(c, a[0], a[1], ex, ey, o.w || 2, CC[o.legCol || 'm']);
          if (CC.edge) pline(c, a[0] + 1, a[1], ex + 1, ey, 1, CC.k);                 // blanco: costura oscura para que se lea
          if (o.cuff) pline(c, ex, ey, ex, ey, o.w || 2, CC[o.cuff]);
          if (o.legDeco) o.legDeco(c, a, [ex, ey], CC);
        };
        leg(P.bf, -1, tinyShade(C));
        leg(P.ff, 1, C);
        // cintura / calzón: un bloque de 7 sobre la cadera
        const x0 = P.hip[0] - 3, y0 = P.hip[1] - (o.waistUp ?? 1), h = o.waistH || 3;
        for (let r = 0; r < h; r++) for (let i = 0; i < 7; i++) {
          let L = o.pat ? o.pat(i, r, h) : null;
          if (!L) L = C.edge && (i === 0 || i === 6 || r === h - 1) ? 'k' : i === 0 ? 'l' : i === 6 || r === h - 1 ? 'd' : 'm';
          rect(c, x0 + i, y0 + r, 1, 1, C[L] || TINY_FIXED[L]);
        }
        if (o.deco) o.deco(c, P, C, x0, y0);
      },
      len: o.len,
    }, o.extra || {});
  },
  // Pies: matriz pegada al pie (at relativo al punto del pie) + caña de bota opcional
  shoe(rows, at, boot, bootCol, deco) {
    const one = (c, foot, hip, C) => {
      if (boot) {
        const a = [foot[0], foot[1] - 2], dx = hip[0] - foot[0], dy = hip[1] - foot[1], L = Math.max(1, Math.hypot(dx, dy));
        pline(c, a[0], a[1], Math.round(a[0] + dx / L * boot), Math.round(a[1] + dy / L * boot), 2, C[bootCol || 'm']);
      }
      tinyStamp(c, rows, foot[0] + at[0], foot[1] + at[1], C);
      if (deco) deco(c, foot, C, hip);
    };
    return {
      draw(c, P, C) { one(c, P.bf, [P.hip[0] - 1, P.hip[1]], tinyShade(C)); one(c, P.ff, [P.hip[0] + 1, P.hip[1]], C); },
    };
  },
  // Manos: guante de 3×3 (o 4×4 si big) + puño en el antebrazo
  glove(o = {}) {
    return {
      draw(c, h, s0, C, back) {
        if (o.bare) {                                                   // brazaletes / vendas: se ve la mano blanca
          const B = TINY_BODY;
          if (o.cuff) { const dx = s0[0] - h[0], dy = s0[1] - h[1], L = Math.max(1, Math.hypot(dx, dy)), k0 = o.cuffFrom || 1;
            pline(c, Math.round(h[0] + dx / L * k0), Math.round(h[1] + dy / L * k0), Math.round(h[0] + dx / L * (k0 + o.cuff)), Math.round(h[1] + dy / L * (k0 + o.cuff)), 2, C[o.cuffCol || 'm']); }
          tinyHand(c, h[0], h[1], back ? B.d : B.l, back ? B.m : B.l);
          if (o.deco) o.deco(c, h, C, s0);
          return;
        }
        if (o.cuff) {
          const dx = s0[0] - h[0], dy = s0[1] - h[1], L = Math.max(1, Math.hypot(dx, dy));
          pline(c, h[0], h[1], Math.round(h[0] + dx / L * o.cuff), Math.round(h[1] + dy / L * o.cuff), 2, C[o.cuffCol || 'd']);
        }
        if (o.big) { rect(c, h[0] - 2, h[1] - 2, 4, 4, C.m); rect(c, h[0] - 2, h[1] - 2, 3, 1, C.l); px(c, h[0] + 1, h[1] + 1, C.d); }
        else { rect(c, h[0] - 1, h[1] - 1, 3, 3, C.m); px(c, h[0] - 1, h[1] - 1, C.l); px(c, h[0] + 1, h[1] + 1, C.d); }
        if (o.deco) o.deco(c, h, C, s0);
      },
    };
  },
  // Falda (ranura Piernas): trapecio que se abre desde la cadera; las piernas asoman por debajo
  //  len: filas · flare: cuánto se abre por lado · pat(i, r, w, h)
  skirt(o) {
    return {
      draw(c, P, C) {
        const h = o.len || 5;
        for (let r = 0; r < h; r++) {
          const w = 7 + 2 * Math.round((o.flare || 2) * r / Math.max(1, h - 1)), x0 = P.hip[0] - (w >> 1), y = P.hip[1] - 1 + r;
          for (let i = 0; i < w; i++) {
            let L = o.pat ? o.pat(i, r, w, h) : null;
            if (L === '_') continue;
            if (!L) L = (C.edge && (i === 0 || i === w - 1)) || r === h - 1 ? 'k' : i === 0 ? 'l' : i >= w - 2 ? 'd' : 'm';
            rect(c, x0 + i, y, 1, 1, C[L] || TINY_FIXED[L]);
          }
        }
      },
    };
  },
  // Capa: tela detrás del cuerpo que cuelga del cuello y vuela hacia atrás al correr o caer
  //  len: filas por debajo de la cadera · pat(i, r, w, n) · trim: letra del borde de abajo · clasp: broche
  cape(o = {}) {
    return {
      behind(c, P, C) {
        const f = P.f || {}, run = Math.min(6, Math.round(Math.abs(f.vx || 0) * 1.8)), fall = f.st === 'air' && (f.vy || 0) > 1 ? 2 : 0;
        const top = P.neck[1], n = Math.max(4, P.hip[1] + (o.len ?? 5) - top - (run >> 1) - fall);
        for (let r = 0; r <= n; r++) {
          const t = r / n;
          const xl = Math.round(P.neck[0] - 2 + (P.hip[0] - 5 - run - (P.neck[0] - 2)) * t);
          const xr = Math.round(P.neck[0] + 1 + (P.hip[0] + 1 - Math.round(run * 0.6) - (P.neck[0] + 1)) * t);
          const w = xr - xl + 1;
          for (let i = 0; i < w; i++) {
            let L = o.pat ? o.pat(i, r, w, n) : null;
            if (L === '_') continue;
            if (!L) L = r >= n - (o.trimH || 0) && o.trim ? o.trim : i === 0 ? 'l' : i === w - 1 ? 'k' : r === n ? 'd' : 'm';
            if (o.zig && r === n && (i & 1)) continue;                                   // borde en zigzag
            rect(c, xl + i, top + r, 1, 1, C[L] || TINY_FIXED[L]);
          }
        }
      },
      front(c, P, C) {
        if (o.collar) { rect(c, P.neck[0] - 3, P.neck[1], 2, 2, C[o.collar]); rect(c, P.neck[0] + 2, P.neck[1], 2, 2, C[o.collar]); }
        const cl = o.clasp || 'y'; px(c, P.neck[0] + 2, P.neck[1] + 1, C[cl] || TINY_FIXED[cl]);
      },
    };
  },
};

// ============================================================
//  Código del disfraz: TM-XXXXX-XXXXX-XXXXX-XXXXX-XXXXX
//  versión (4 bits) · 9 × (pieza 10 bits + variante 2 bits) · control (12 bits) = 124 bits
//  Base32 sin caracteres confusos (sin O/0 ni I/1).
// ============================================================
const TinyCode = (() => {
  const ALPHA = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', VER = 1;
  const push = (bits, v, n) => { for (let i = n - 1; i >= 0; i--) bits.push((v >> i) & 1); };
  const read = (bits, p, n) => { let v = 0; for (let i = 0; i < n; i++) v = v * 2 + (bits[p + i] | 0); return v; };
  const check = bits => { let h = 2166136261; for (let i = 0; i < bits.length; i++) { h ^= bits[i] + 1 + (i & 7); h = Math.imul(h, 16777619) >>> 0; } return h & 4095; };
  function encode(o) {
    const bits = []; push(bits, VER, 4);
    for (let i = 0; i < 9; i++) { const [id, v] = (o && o[i]) || [0, 0]; push(bits, Math.min(1023, id | 0), 10); push(bits, Math.min(3, v | 0), 2); }
    push(bits, check(bits), 12); bits.push(0);                          // 125 bits = 25 letras
    let s = '';
    for (let i = 0; i < bits.length; i += 5) s += ALPHA[read(bits, i, 5)];
    return 'TM-' + s.match(/.{1,5}/g).join('-');
  }
  // devuelve el disfraz o null si el código no es válido
  function decode(str) {
    if (!str) return null;
    const s = String(str).toUpperCase().replace(/^TM/, '').replace(/[^A-Z0-9]/g, '').replace(/O/g, '0');
    if (s.length !== 25) return null;
    const bits = [];
    for (const ch of s) { const v = ALPHA.indexOf(ch); if (v < 0) return null; push(bits, v, 5); }
    if (read(bits, 0, 4) !== VER) return null;
    if (read(bits, 112, 12) !== check(bits.slice(0, 112))) return null;
    const o = [];
    for (let i = 0; i < 9; i++) o.push([read(bits, 4 + i * 12, 10), read(bits, 14 + i * 12, 2)]);
    return o;
  }
  return { encode, decode };
})();

// ---------- tu TinyME (uno por navegador, como tu nombre) ----------
const TinyMine = (() => {
  const KEY = 'arenaPixel.tinyme';
  let code = null;
  try { code = localStorage.getItem(KEY); } catch (e) {}
  if (!TinyCode.decode(code)) code = TinyCode.encode(TINY_EMPTY());
  return {
    code: () => code,
    outfit: () => TinyCode.decode(code),
    set(o) { code = TinyCode.encode(o); try { localStorage.setItem(KEY, code); } catch (e) {} return code; },
  };
})();

// disfraz al azar (para CPUs en línea: con semilla compartida)
function tinyRandomOutfit(rand = Math.random) {
  const o = TINY_EMPTY();
  const SETS = TINY_SETS.filter(s => !s.reward && !s.code);         // (las recompensas de logros y códigos nunca salen al azar)
  if (SETS.length && rand() < 0.5) {
    const set = SETS[rand() * SETS.length | 0];
    return tinyApplySet(o, set);
  }
  TINY_SLOTS.forEach((s, i) => {
    const ids = TINY_ITEM_ORDER[s].filter(id => !TINY_ITEMS[s][id].reward && !TINY_ITEMS[s][id].code); if (!ids.length || rand() < 0.3) return;
    const def = TINY_ITEMS[s][ids[rand() * ids.length | 0]];
    o[i] = [def.id, rand() * def.vars.length | 0];
  });
  return o;
}

// Hash de los píxeles de un disfraz (en línea: el anfitrión lo manda con el código
// y cada pantalla comprueba que dibuja exactamente lo mismo)
const tinyHashCv = typeof document !== 'undefined' ? mkCanvas(SPR, SPR) : null;
function tinyPixelHash(o) {
  const ch = CHARACTERS.tinyme_pillo; if (!ch || !tinyHashCv) return 0;
  const tc = tinyHashCv.getContext('2d');
  let h = 2166136261;
  for (const [st, animT] of [['ground', 0], ['ground', 40], ['select', 120], ['win', 10]]) {
    tc.clearRect(0, 0, SPR, SPR);
    const f = { ch, S: Object.assign({}, BASE_STATS, ch.stats), pal: PLAYER_PALS[0], st, animT, vx: 0, vy: 0, inp: { my: 0 }, dir: 1, x: OX, y: OY,
      flash: 0, invuln: 0, scarf: null, jumps: 1, outfit: o, grounded: true };
    renderFighter(tc, f, 0);
    const d = tc.getImageData(0, 0, SPR, SPR).data;
    for (let i = 0; i < d.length; i += 4) { if (!d[i + 3]) continue; h ^= d[i] | d[i + 1] << 8 | d[i + 2] << 16; h = Math.imul(h, 16777619) >>> 0; h ^= i; h = Math.imul(h, 16777619) >>> 0; }
  }
  return h;
}
