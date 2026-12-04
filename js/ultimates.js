'use strict';
// ============================================================
//  ULTIMATE RUBY de cada luchador (cinemáticas)
//  Usan el motor de las ¡¡¡DUPLA!!! (duo.js). Antes de cada una, ruby.js hace explotar el
//  corazón de rubí: aquí el tiempo "t" empieza justo después (t = D.t - D.pre).
//  setup(g, D) · step(g, D, t) · draw(c, g, D, capa) · launch(D) → { lead, dir, h: golpe final }
// ============================================================

// ======================= RedStein: LLUVIA CARMESÍ =======================
//  Lanza al rival al cielo de un tajo, tensa el arco hacia arriba y llueven flechas de rubí en
//  llamas; remata con una flecha gigante.
DUO_ANIMS['ult:redstein'] = {
  name: 'LLUVIA CARMESÍ', len: 152,
  setup(g, D) {
    const a = D.a, v = D.v, P = a.plat || STAGE.main;
    D.side = sgn(v.x - a.x) || a.dir;
    D.rx = a.x; D.vx = clamp(a.x + D.side * 46, P.x1 + 16, P.x2 - 16);
    if (Math.abs(D.vx - D.rx) < 34) D.rx = clamp(D.vx - D.side * 46, P.x1 + 10, P.x2 - 10);   // junto al borde: él se aparta
    D.vy0 = v.y; D.vtop = D.gy - 72; D.vx0 = v.x;
    D.focus = { x: (D.rx + D.vx) / 2, y: D.gy - 62, z: 1.55 };
  },
  // la flecha i de la lluvia: cuándo sale, por dónde cae y cuándo impacta
  arrow(D, i) {
    const t0 = 68 + Math.floor(i * 1.5), miss = i % 4 === 3;
    const x = Math.round(D.vx + (miss ? (i % 2 ? 1 : -1) * (20 + (i * 7) % 22) : ((i * 37) % 27) - 13));
    const yTop = D.gy - 154, yEnd = miss ? D.gy : D.vtop - D.v.S.hh * 0.5 + ((i * 13) % 11) - 5;
    return { t0, x, yTop, yEnd, ti: t0 + Math.ceil((yEnd - yTop) / 10), miss };
  },
  N: 30,
  giantY(D, t) {                                                     // la flecha gigante (cae desde arriba)
    const top = D.gy - 154, end = D.vtop - D.v.S.hh * 0.5;
    return t < 126 ? null : dLerp(top, end, (t - 126) / 10);
  },
  step(g, D, t) {
    const red = D.a, v = D.v, gy = D.gy, side = D.side;
    // el rival sube y queda suspendido en el cielo
    const vy = t < 24 ? dLerp(D.vy0, D.vtop, dEase(t / 24)) : t < 136 ? D.vtop + Math.sin(t * 0.15) * 2 : D.vtop - (t - 136) * 0.6;
    duoPlace(v, t < 24 ? dLerp(D.vx0, D.vx, dEase(t / 24)) : D.vx, vy, -side); duoStand(v, 'hitstun');
    // RedStein: termina el tajo, tensa el arco hacia el cielo, dispara; vuelve a tensar para la flecha gigante
    duoPlace(red, D.rx, gy, side);
    if (t < 16) duoPose(red, 'rubyUlt', 'rec', t / 16);
    else if (t < 56) duoPose(red, 'dspc', 'wind', Math.min(1, (t - 16) / 14));
    else if (t < 62) duoPose(red, 'dspc', 'act');
    else if (t < 92) duoStand(red);
    else if (t < 120) duoPose(red, 'dspc', 'wind', Math.min(1, (t - 92) / 12));
    else if (t < 126) duoPose(red, 'dspc', 'act');
    else duoStand(red);
    // efectos
    const h = duoHand(red), tip = { x: h.x, y: h.y - 9 };
    if ((t >= 30 && t < 56) || (t >= 98 && t < 120)) if (t % 2 === 0) {     // el rubí se concentra en la flecha
      const a = Math.random() * Math.PI * 2, r = t >= 98 ? 22 : 14;
      g.fx.push({ kind: 'part', ptype: 'spark', x: tip.x + Math.cos(a) * r, y: tip.y + Math.sin(a) * r, vx: -Math.cos(a) * r / 7, vy: -Math.sin(a) * r / 7, t: 0, life: 7, size: 1, col: t % 4 ? RUBY_COL.l : '#ffffff' });
    }
    if (t === 30 || t === 98) Sfx.freeze();
    if (t === 56) Sfx.swing();
    if (t === 64) { Sfx.brk(); duoRadial(g, D.vx, gy - 142, 18, [RUBY_COL.l, RUBY_COL.m, '#ffd34a'], 1.8, 'spark', 18); }   // la flecha estalla en el cielo
    for (let i = 0; i < this.N; i++) {                                         // impactos de la lluvia
      const A = this.arrow(D, i); if (t !== A.ti) continue;
      if (A.miss) { g.burst(A.x, gy, 3, 'fire'); g.spark(A.x, gy - 2, 6, RUBY_COL.l); }
      else { v.flash = 2; g.spark(A.x, A.yEnd, 9, RUBY_COL.glow); g.burst(A.x, A.yEnd, 2, 'fire'); g.shake = Math.max(g.shake, 3); if (i % 2 === 0) Sfx.hit(7); }
    }
    if (t === 120) Sfx.swing();
    if (t === 136) {                                                          // ¡la flecha gigante!
      D.flash = 10; g.shake = 16; Sfx.hit(22); Sfx.brk(); v.flash = 6;
      const y = D.vtop - v.S.hh * 0.5;
      duoRadial(g, D.vx, y, 42, [RUBY_COL.l, RUBY_COL.m, '#ffd34a', '#ff7a20', '#ffffff'], 3.2);
      g.burst(D.vx, y, 12, 'fire');
    }
  },
  draw(c, g, D, layer) {
    const t = D.t - D.pre, red = D.a, gy = D.gy;
    if (layer === 'back') {
      if (t >= 60 && t < 146) rect(c, -W, -H, W * 3, H * 3, RUBY_COL.glow, 0.07 * Math.min(1, (t - 60) / 8, (146 - t) / 10));   // el cielo se tiñe de rubí
      return;
    }
    const h = duoHand(red), tip = { x: Math.round(h.x), y: Math.round(h.y - 9) };
    // la flecha de rubí cargándose en el arco
    if ((t >= 24 && t < 56) || (t >= 96 && t < 120)) {
      const big = t >= 96, k = big ? (t - 96) / 24 : (t - 24) / 32;
      glow(c, tip.x, tip.y, (big ? 7 : 4) + k * (big ? 8 : 5), RUBY_COL.glow, 0.3 + 0.3 * k, 3);
      pline(c, tip.x, tip.y + 8, tip.x, tip.y - (big ? 4 : 1), big ? 2 : 1, '#ffd0da'); rect(c, tip.x - 1, tip.y - (big ? 7 : 3), 3, big ? 3 : 2, RUBY_COL.m); px(c, tip.x, tip.y - (big ? 8 : 4), '#ffffff');
    }
    // la flecha que sube
    if (t >= 56 && t < 64) {
      const y = tip.y - (t - 56) * 16;
      pline(c, tip.x, y + 10, tip.x, y, 2, '#ffd0da'); rect(c, tip.x - 1, y - 3, 3, 3, RUBY_COL.m); px(c, tip.x, y - 4, '#ffffff');
      for (let i = 0; i < 4; i++) px(c, tip.x + ((i + t) % 3) - 1, y + 12 + i * 3, i % 2 ? '#ff7a20' : '#ffd040');
    }
    // la lluvia de flechas de rubí en llamas
    for (let i = 0; i < this.N; i++) {
      const A = this.arrow(D, i); if (t < A.t0 || t >= A.ti) continue;
      const y = Math.round(A.yTop + (t - A.t0) * 10), x = A.x, fl = (t + i) % 3;
      glow(c, x, y - 4, 5, RUBY_COL.glow, 0.25, 2);
      rect(c, x - 1, y - 15, 2, 12, '#ffd0da'); rect(c, x - 1, y - 15, 1, 12, '#ffffff');      // astil
      rect(c, x - 2, y - 4, 4, 2, RUBY_COL.m); rect(c, x - 1, y - 2, 2, 2, RUBY_COL.l); px(c, x, y, '#ffffff');   // punta de rubí
      rect(c, x - 2, y - 17, 4, 2, RUBY_COL.d);                                                // plumas
      px(c, x, y - 19 - fl, '#ffd040'); px(c, x + (fl ? 1 : -1), y - 21 - fl, '#ff7a20'); px(c, x - 1, y - 23, '#ff7a20', 0.6);
    }
    // la flecha gigante: sube y vuelve cayendo sobre el rival
    if (t >= 120 && t < 126) {
      const y = tip.y - (t - 120) * 22;
      pline(c, tip.x, y + 18, tip.x, y, 3, '#ffd0da'); glow(c, tip.x, y, 8, RUBY_COL.glow, 0.4, 3);
    }
    const gyA = this.giantY(D, t);
    if (gyA != null && t < 136) {
      const x = Math.round(D.vx), y = Math.round(gyA);
      glow(c, x, y - 8, 14, RUBY_COL.glow, 0.45, 3);
      pline(c, x, y - 30, x, y - 6, 3, '#ffd0da'); pline(c, x - 1, y - 30, x - 1, y - 6, 1, '#ffffff');
      for (let r = 0; r < 7; r++) rect(c, x - r, y - 7 + r, r * 2 + 1, 1, r < 2 ? '#ffffff' : RUBY_COL.m);   // punta de rubí
      rect(c, x - 4, y - 32, 9, 2, RUBY_COL.d);                                // plumas
      for (let i = 0; i < 6; i++) px(c, x + ((t + i) % 5) - 2, y - 34 - i * 3, i % 2 ? '#ff7a20' : '#ffd040');
    }
    if (t >= 136 && t < 152) {                                                 // onda del impacto
      const k = (t - 136) / 16, y = Math.round(D.vtop - D.v.S.hh * 0.5);
      withAlpha(c, 1 - k, () => { ring(c, Math.round(D.vx), y, 6 + (t - 136) * 5, RUBY_COL.l); ring(c, Math.round(D.vx), y, 3 + (t - 136) * 3, '#ffffff'); });
    }
  },
  launch(D) { return { lead: D.a, dir: D.side, h: { d: 36, b: 7.2, g: 2.4, ang: 72 } }; },
};

// ======================= Brisa: OJO DEL HURACÁN =======================
//  Atrapa al rival en un huracán, gira a su alrededor a toda velocidad golpeándolo desde todos los
//  lados (dejando imágenes de sí misma), sube a lo más alto y cae en picada atravesándolo.
DUO_ANIMS['ult:brisa'] = {
  name: 'OJO DEL HURACÁN', len: 150,
  setup(g, D) {
    const a = D.a, v = D.v, P = a.plat || STAGE.main;
    D.side = sgn(v.x - a.x) || a.dir;
    D.hx = clamp(v.x, P.x1 + 40, P.x2 - 40);
    D.cy = D.gy - 46;                                                // centro del huracán (donde flota el rival)
    D.vx0 = v.x; D.vy0 = v.y;
    D.focus = { x: D.hx, y: D.gy - 52, z: 1.7 };
  },
  // dónde está Brisa y qué postura tiene en cada momento (lo usan también sus imágenes fantasma)
  pos(D, t) {
    const { hx, cy, gy, side } = D, a0 = Math.PI * (side > 0 ? 1 : 0);
    if (t < 8) return { x: dLerp(D.a.x, hx - side * 40, t / 8), y: gy, dir: side, st: 'ground' };
    if (t < 20) return { x: hx - side * 40, y: gy, dir: side, st: 'jumpsquat' };
    if (t < 92) {                                                    // órbita: una vuelta cada ~18 fotogramas
      const ang = a0 + (t - 20) * 0.35, r = 30, x = hx + Math.cos(ang) * r, y = cy + Math.sin(ang) * 10 + 12;
      const dir = Math.cos(ang) > 0 ? -1 : 1;                        // siempre mirando al rival
      return { x, y: t < 26 ? dLerp(gy, y, (t - 20) / 6) : y, dir, mv: ((t >> 2) % 2) ? 'fair' : 'nair', ph: 'act' };
    }
    if (t < 110) {                                                   // sube en espiral a lo más alto
      const k = (t - 92) / 18, ang = a0 + 72 * 0.35 + (t - 92) * 0.45, r = 30 * (1 - k);
      return { x: hx + Math.cos(ang) * r, y: dLerp(cy + 12, cy - 72, dEase(k)), dir: side, mv: 'uair', ph: 'act' };
    }
    if (t < 118) return { x: hx, y: cy - 72 - Math.sin((t - 110) / 8 * Math.PI) * 3, dir: side, mv: 'dair', ph: 'wind', k: (t - 110) / 8 };
    if (t < 126) { const k = (t - 118) / 8; return { x: hx, y: dLerp(cy - 72, cy + 14, k * k), dir: side, mv: 'dair', ph: 'act' }; }
    if (t < 134) { const k = (t - 126) / 8; return { x: hx + side * k * 10, y: dLerp(cy + 14, gy, k), dir: side, mv: 'dair', ph: 'act' }; }
    return { x: hx + side * 10, y: gy, dir: side, st: 'landing' };
  },
  apply(f, P) {
    duoPlace(f, P.x, P.y, P.dir);
    if (P.mv) { duoPose(f, P.mv, P.ph, P.k ?? 1); if (P.ph === 'act') { const m = f.ch.moves[P.mv]; f.t = m.s + (f.animT % Math.max(1, m.a)); } }
    else duoStand(f, P.st);
  },
  step(g, D, t) {
    const bri = D.a, v = D.v, { hx, cy, gy, side } = D;
    // el rival, atrapado en el centro del huracán (y luego atravesado por la picada)
    let vy = t < 20 ? dLerp(D.vy0, cy + v.S.hh * 0.5, dEase(t / 20)) : cy + v.S.hh * 0.5 + Math.sin(t * 0.25) * 2;
    if (t >= 126) vy = cy + v.S.hh * 0.5 + (t - 126) * 0.8;
    duoPlace(v, t < 20 ? dLerp(D.vx0, hx, dEase(t / 20)) : hx + (t >= 20 && t < 92 ? Math.sin(t * 0.7) * 2 : 0), vy, -side);
    duoStand(v, 'hitstun'); if (t >= 20 && t < 110) v.dir = (t >> 3) % 2 ? 1 : -1;   // da vueltas en el viento
    this.apply(bri, this.pos(D, t));
    bri.vy = t >= 92 && t < 110 ? -2 : 1;
    if (t >= 92 && t < 110) D.focus = { x: hx, y: dLerp(gy - 52, cy - 50, (t - 92) / 18), z: 1.7 };
    if (t >= 118) D.focus = { x: hx, y: dLerp(cy - 50, gy - 52, Math.min(1, (t - 118) / 10)), z: 1.7 };
    // efectos
    if (t === 2) Sfx.freeze();
    if (t === 20) { Sfx.jump(); g.burst(hx - side * 40, gy, 8, 'dust'); }
    if (t >= 24 && t < 92 && t % 6 === 0) {                                  // golpes desde todos los lados
      const P = this.pos(D, t), hx2 = (P.x + v.x) / 2, hy2 = (P.y - 10 + v.y - v.S.hh * 0.5) / 2;
      v.flash = 2; g.spark(hx2, hy2, 8, t % 12 ? '#ffffff' : RUBY_COL.l); g.shake = Math.max(g.shake, 2); if (t % 12 === 0) Sfx.hit(6); else Sfx.swing();
    }
    if (t >= 10 && t < 118 && t % 2 === 0) {                                  // polvo y hojas girando en el huracán
      const k = Math.random(), a = Math.random() * Math.PI * 2, r = 14 + k * 34;
      g.fx.push({ kind: 'part', ptype: k > 0.85 ? 'star' : 'spark', x: hx + Math.cos(a) * r, y: gy - k * 100, vx: -Math.sin(a) * 2, vy: -0.6, t: 0, life: 14, size: 1, col: k > 0.85 ? '#bff2ff' : k > 0.5 ? '#ffffff' : '#9fd8c8' });
    }
    if (t === 110) Sfx.freeze();
    if (t === 118) Sfx.swing();
    if (t === 126) {                                                          // ¡la picada lo atraviesa!
      D.flash = 10; g.shake = 16; Sfx.hit(22); Sfx.brk(); v.flash = 6;
      const y = v.y - v.S.hh * 0.5;
      duoRadial(g, hx, y, 40, ['#ffffff', '#bff2ff', RUBY_COL.l, RUBY_COL.m], 3.2);
    }
    if (t === 134) { g.burst(hx + side * 10, gy, 14, 'dust'); g.shake = Math.max(g.shake, 6); Sfx.land(); }
  },
  draw(c, g, D, layer) {
    const t = D.t - D.pre, { hx, cy, gy } = D;
    // el huracán: anillos girando (mitad de atrás detrás de los luchadores, la de delante encima)
    if (t >= 6 && t < 130) {
      const grow = dEase((t - 6) / 16), fade = t >= 118 ? Math.max(0, 1 - (t - 118) / 12) : 1, Ht = 112 * grow;
      for (let i = 0; i < 16; i++) {
        const k = i / 15, y = gy - k * Ht, r = 16 + k * 34 + Math.sin(t * 0.1 + i) * 2, ph = t * 0.32 + i * 0.6, n = Math.ceil(r * 2.4);
        if (layer === 'back') rect(c, Math.round(hx - r), Math.round(y), Math.round(r * 2), 2, '#dff6ff', 0.06 * fade);
        for (let j = 0; j < n; j++) {
          if (j % 5 >= 3) continue;
          const a = j / n * Math.PI * 2 + ph, s = Math.sin(a);
          if ((layer === 'front') !== (s > 0)) continue;
          rect(c, Math.round(hx + Math.cos(a) * r), Math.round(y + s * r * 0.2), 2, 1, j % 2 ? '#ffffff' : '#bff2ff', (layer === 'front' ? 0.75 : 0.45) * fade);
        }
      }
    }
    if (layer === 'back') {
      // imágenes fantasma de Brisa (velocidad)
      if (t >= 22 && t < 126) {
        const sv = { x: D.a.x, y: D.a.y, dir: D.a.dir, st: D.a.st, move: D.a.move, moveName: D.a.moveName, t: D.a.t, vx: D.a.vx, vy: D.a.vy, lvx: D.a.lvx, lvy: D.a.lvy };
        for (const [lag, al] of [[6, 0.18], [4, 0.28], [2, 0.4]]) {
          this.apply(D.a, this.pos(D, t - lag));
          c.globalAlpha = al; renderFighter(c, D.a, g.frame); c.globalAlpha = 1;
        }
        Object.assign(D.a, sv);
      }
      return;
    }
    // estela de la picada
    if (t >= 118 && t < 132) {
      const y0 = cy - 72, y1 = Math.min(D.a.y, cy + 14);
      withAlpha(c, Math.max(0, 1 - (t - 124) / 8), () => { rect(c, Math.round(hx) - 3, Math.round(y0), 6, Math.round(y1 - y0), '#bff2ff'); rect(c, Math.round(hx) - 1, Math.round(y0), 2, Math.round(y1 - y0), '#ffffff'); });
    }
    if (t >= 126 && t < 142) {                                                 // onda del impacto
      const k = (t - 126) / 16, y = Math.round(cy);
      withAlpha(c, 1 - k, () => { ring(c, Math.round(hx), y, 6 + (t - 126) * 5, '#ffffff'); ring(c, Math.round(hx), y, 3 + (t - 126) * 3, RUBY_COL.l); });
    }
  },
  launch(D) { return { lead: D.a, dir: D.side, h: { d: 36, b: 7.2, g: 2.4, ang: 58 } }; },
};

// ======================= Runa: GRIMORIO PROHIBIDO =======================
//  Sella al rival, abre un grimorio antiguo, dibuja un círculo rúnico gigante en el cielo y de él baja
//  despacio un meteoro de runas que estalla en una columna de luz.
DUO_ANIMS['ult:runa'] = {
  name: 'GRIMORIO PROHIBIDO', len: 156,
  setup(g, D) {
    const a = D.a, v = D.v, P = a.plat || STAGE.main;
    D.side = sgn(v.x - a.x) || a.dir;
    D.vx = clamp(a.x + D.side * 58, P.x1 + 18, P.x2 - 18);
    D.rx = Math.abs(D.vx - a.x) < 40 ? clamp(D.vx - D.side * 58, P.x1 + 10, P.x2 - 10) : a.x;
    D.vx0 = v.x; D.vy0 = v.y; D.sky = D.gy - 128;
    D.focus = { x: (D.rx + D.vx) / 2, y: D.gy - 72, z: 1.5 };
  },
  meteorY(D, t) { return t < 60 ? null : dLerp(D.sky, D.gy - D.v.S.hh * 0.5, Math.pow((t - 60) / 50, 2.2)); },
  step(g, D, t) {
    const runa = D.a, v = D.v, gy = D.gy, side = D.side;
    // el rival, sellado en el sitio (flota un poco, quieto)
    duoPlace(v, t < 12 ? dLerp(D.vx0, D.vx, dEase(t / 12)) : D.vx, t < 12 ? dLerp(D.vy0, gy - 4, dEase(t / 12)) : gy - 4 + (t >= 110 ? -(t - 110) * 0.5 : 0), -side);
    duoStand(v, 'hitstun');
    // Runa: invoca el grimorio, alza el bastón hacia el círculo y lo hace caer
    duoPlace(runa, D.rx, gy, side);
    if (t < 14) duoPose(runa, 'rubyUlt', 'rec', t / 14);
    else if (t < 104) duoPose(runa, 'uspc', 'act');
    else if (t < 112) duoPose(runa, 'dspc', 'act');
    else duoStand(runa);
    // efectos
    if (t === 14) Sfx.join();
    if (t >= 20 && t < 60 && t % 8 === 0) Sfx.blip();
    if (t === 60) { Sfx.freeze(); g.shake = Math.max(g.shake, 3); }
    const my = this.meteorY(D, t);
    if (my != null && t < 110 && t % 2 === 0) {                                  // estela de runas del meteoro
      g.fx.push({ kind: 'part', ptype: t % 4 ? 'star' : 'spark', x: D.vx + (Math.random() * 14 - 7), y: my - 8 - Math.random() * 6, vx: (Math.random() - 0.5) * 0.6, vy: -0.8, t: 0, life: 16, size: 1, col: t % 4 ? runa.pal.light : RUBY_COL.l });
    }
    if (t === 110) {                                                             // ¡impacto!
      D.flash = 10; g.shake = 16; Sfx.hit(22); Sfx.brk(); v.flash = 6;
      duoRadial(g, D.vx, gy - v.S.hh * 0.5, 40, [runa.pal.light, '#ffffff', RUBY_COL.l, RUBY_COL.m], 3.2);
      g.burst(D.vx - 14, gy, 10, 'dust'); g.burst(D.vx + 14, gy, 10, 'dust');
    }
  },
  draw(c, g, D, layer) {
    const t = D.t - D.pre, runa = D.a, v = D.v, gy = D.gy, col = runa.pal.light, vx = Math.round(D.vx), sky = Math.round(D.sky);
    if (layer === 'back') {
      // el cielo se oscurece y el círculo rúnico gigante se va dibujando
      if (t >= 16 && t < 150) rect(c, -W, -H, W * 3, H * 3, '#1a0f3a', 0.22 * Math.min(1, (t - 16) / 12, (150 - t) / 12));
      if (t >= 20 && t < 140) {
        const k = Math.min(1, (t - 20) / 40), fade = Math.min(1, (140 - t) / 14), R = 52, sq = 0.32;
        const n = Math.ceil(R * 7 * k);
        for (let i = 0; i < n; i++) {                                            // anillo exterior trazándose
          const a = i / (R * 7) * Math.PI * 2 + t * 0.01;
          px(c, Math.round(vx + Math.cos(a) * R), Math.round(sky + Math.sin(a) * R * sq), '#ffffff', 0.9 * fade);
          px(c, Math.round(vx + Math.cos(a) * (R - 6)), Math.round(sky + Math.sin(a) * (R - 6) * sq), col, 0.8 * fade);
        }
        if (k > 0.5) {                                                           // estrella de seis puntas
          const kk = Math.min(1, (k - 0.5) * 2);
          withAlpha(c, 0.8 * fade * kk, () => {
            for (let i = 0; i < 6; i++) {
              const a1 = i / 6 * Math.PI * 2 + t * 0.01, a2 = a1 + Math.PI * 2 / 3;
              pline(c, vx + Math.cos(a1) * (R - 6), sky + Math.sin(a1) * (R - 6) * sq, vx + Math.cos(a2) * (R - 6), sky + Math.sin(a2) * (R - 6) * sq, 1, '#ff8aa0');
            }
          });
          for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2 - t * 0.02; drawGlyph(c, vx + Math.cos(a) * (R + 6), sky + Math.sin(a) * (R + 6) * sq, i, i % 2 ? '#ffffff' : col, fade * kk); }
        }
        glow(c, vx, sky, 26 * k, col, 0.18 * fade, 3);
      }
      return;
    }
    // el sello alrededor del rival: dos anillos de runas girando
    if (t >= 4 && t < 110) {
      const cy = Math.round(v.y - v.S.hh * 0.5), a = Math.min(1, (t - 4) / 8);
      for (const [r, sp, n] of [[v.S.hw + 10, 0.08, 8], [v.S.hw + 16, -0.05, 10]]) {
        withAlpha(c, 0.5 * a, () => ring(c, Math.round(v.x), cy, r, col));
        for (let i = 0; i < n; i++) { const an = i / n * Math.PI * 2 + t * sp; drawGlyph(c, v.x + Math.cos(an) * r, cy + Math.sin(an) * r, i, '#ffffff', a); }
      }
    }
    // el grimorio flotando delante de Runa
    if (t >= 6 && t < 118) {
      const bx = Math.round(runa.x + runa.dir * 15), by = Math.round(gy - 30 + Math.sin(t * 0.12) * 2), open = t >= 16, a = Math.min(1, (t - 6) / 6, (118 - t) / 8);
      withAlpha(c, a, () => {
        if (open) {
          glow(c, bx, by - 2, 10, col, 0.35, 3);
          rect(c, bx - 9, by - 4, 18, 9, OUTLINE); rect(c, bx - 8, by - 3, 7, 7, '#efe3c6'); rect(c, bx + 1, by - 3, 7, 7, '#efe3c6');
          rect(c, bx - 1, by - 4, 2, 9, '#5a2a7a');
          for (let i = 0; i < 3; i++) { rect(c, bx - 7, by - 2 + i * 2, 5, 1, '#8a6ab8'); rect(c, bx + 2, by - 2 + i * 2, 5, 1, '#8a6ab8'); }
          if ((t >> 2) % 2) drawGlyph(c, bx - 4, by - 8 - ((t >> 1) % 6), t, '#ffffff');
        } else {
          rect(c, bx - 5, by - 6, 10, 12, OUTLINE); rect(c, bx - 4, by - 5, 8, 10, '#5a2a7a'); rect(c, bx - 4, by - 5, 8, 1, ROBE_GOLD); drawGlyph(c, bx, by, 2, ROBE_GOLD);
        }
      });
    }
    // el meteoro de runas
    const my = this.meteorY(D, t);
    if (my != null && t < 110) {
      const k = (t - 60) / 50, r = Math.round(5 + k * 8), y = Math.round(my);
      glow(c, vx, y, r * 2.2, col, 0.4, 3);
      disc(c, vx, y, r + 1, OUTLINE); disc(c, vx, y, r, '#c48cff'); disc(c, vx - 1, y - 1, Math.max(1, r - 3), '#ffffff', 0.7);
      for (let i = 0; i < 5; i++) { const an = i / 5 * Math.PI * 2 + t * 0.25; drawGlyph(c, vx + Math.cos(an) * (r + 5), y + Math.sin(an) * (r + 5), i, i % 2 ? '#ffffff' : RUBY_COL.l); }
      withAlpha(c, 0.35, () => pline(c, vx, sky, vx, y - r, 2, col));               // rastro desde el círculo
    }
    // la columna de luz
    if (t >= 110 && t < 140) {
      const k = (t - 110) / 30, w = Math.max(2, Math.round(20 * (1 - k)));
      rect(c, vx - w, sky, w * 2, gy - sky, col, 0.6 * (1 - k)); rect(c, vx - (w >> 1), sky, w, gy - sky, '#ffffff', 0.85 * (1 - k));
      withAlpha(c, 1 - k, () => { ring(c, vx, gy - 12, 6 + (t - 110) * 5, '#ffffff'); });
    }
  },
  launch(D) { return { lead: D.a, dir: D.side, h: { d: 36, b: 7.2, g: 2.4, ang: 84 } }; },
};
const ROBE_GOLD = '#ffd34a';

// ======================= Bloque: MONTAÑA VIVIENTE =======================
//  Absorbe rocas del escenario hasta convertirse en una montaña gigante (la cámara se aleja), el rival
//  diminuto levanta la vista y el puño gigante cae sobre él. Luego la montaña se desmorona.
DUO_ANIMS['ult:bloque'] = {
  name: 'MONTAÑA VIVIENTE', len: 168, BIG: 4,
  setup(g, D) {
    const a = D.a, v = D.v, P = a.plat || STAGE.main, reach = 25 * this.BIG - 4;   // dónde cae el puño gigante
    D.side = sgn(v.x - a.x) || a.dir;
    D.bx = a.x; D.vx = D.bx + D.side * reach;
    if (D.vx < P.x1 + 10 || D.vx > P.x2 - 10) { D.vx = clamp(D.vx, P.x1 + 10, P.x2 - 10); D.bx = D.vx - D.side * reach; }
    D.vx0 = v.x; D.vy0 = v.y;
    D.rocks = Array.from({ length: 16 }, (_, i) => ({ a: i / 16 * Math.PI * 2 + (i % 3) * 0.4, r: 90 + (i * 37) % 70, t0: (i * 5) % 30, s: 4 + (i % 3) * 2 }));
    D.focus = { x: (D.bx + D.vx) / 2, y: D.gy - 40, z: 1.8 };
  },
  scale(t) { return t < 24 ? 1 : t < 58 ? dLerp(1, this.BIG, dEase((t - 24) / 34)) : t < 132 ? this.BIG : t < 156 ? dLerp(this.BIG, 1, dEase((t - 132) / 24)) : 1; },
  // postura del gigante en cada momento
  pose(t) {
    if (t < 58) return ['stand'];
    if (t < 70) return ['stand'];
    if (t < 92) return ['fsmash', 'wind', (t - 70) / 22];
    if (t < 124) return ['fsmash', 'act'];
    return ['fsmash', 'rec', (t - 124) / 30];
  },
  step(g, D, t) {
    const blo = D.a, v = D.v, gy = D.gy, side = D.side, k = this.scale(t);
    // el rival, diminuto, mira hacia arriba… y el puño cae
    duoPlace(v, t < 14 ? dLerp(D.vx0, D.vx, dEase(t / 14)) : D.vx, t < 14 ? dLerp(D.vy0, gy, dEase(t / 14)) : gy, -side);
    if (t >= 92 && t < 128) duoStand(v, 'landing'); else if (t >= 128) duoStand(v, 'hitstun'); else duoStand(v, 'ground');
    // Bloque (mientras es gigante, el luchador normal no se dibuja: lo dibuja la técnica)
    duoPlace(blo, D.bx, gy, side);
    const P = this.pose(t);
    if (P[0] === 'stand') duoStand(blo); else duoPose(blo, P[0], P[1], P[2]);
    blo._giant = k > 1.02 ? k : 0;
    // cámara: se aleja para que quepa la montaña
    const zk = Math.min(1, Math.max(0, (t - 24) / 34)) * (t < 140 ? 1 : Math.max(0, 1 - (t - 140) / 16));
    D.focus = { x: dLerp((D.bx + D.vx) / 2, W / 2, zk), y: dLerp(gy - 40, H / 2, zk), z: dLerp(1.8, 1, zk) };
    // efectos
    if (t === 4) Sfx.freeze();
    if (t >= 24 && t < 58 && t % 6 === 0) { g.shake = Math.max(g.shake, 3); Sfx.hit(5); g.burst(D.bx + (Math.random() * 2 - 1) * 9 * k, gy, 3, 'dust'); }
    if (t === 58) { Sfx.remate(); g.shake = 8; }
    if (t === 92) {                                                        // ¡PUM!
      D.flash = 10; g.shake = 18; Sfx.hit(24); Sfx.brk(); v.flash = 6;
      for (const s of [-1, 1]) for (let i = 0; i < 3; i++) g.burst(D.vx + s * (10 + i * 22), gy, 8, 'dust');
      duoRadial(g, D.vx, gy - 10, 30, ['#b9b6e0', '#8f8dc0', '#ffffff', RUBY_COL.l], 3);
    }
    if (t >= 132 && t < 156 && t % 2 === 0) {                              // la montaña se desmorona
      const h = 30 * k;
      g.fx.push({ kind: 'part', ptype: 'dust', x: D.bx + (Math.random() * 2 - 1) * 9 * k, y: gy - Math.random() * h, vx: (Math.random() - 0.5) * 2, vy: 0.8, t: 0, life: 20, size: 2 + (Math.random() * 2 | 0) });
    }
  },
  draw(c, g, D, layer) {
    const t = D.t - D.pre, blo = D.a, gy = D.gy, k = this.scale(t);
    if (layer === 'back') {
      // rocas del escenario volando hacia él
      if (t < 56) for (const R of D.rocks) {
        const u = (t - R.t0) / 22; if (u < 0 || u > 1) continue;
        const e = u * u, x = Math.round(D.bx + Math.cos(R.a) * R.r * (1 - e)), y = Math.round(gy - 20 + Math.sin(R.a) * R.r * 0.6 * (1 - e) - Math.sin(u * Math.PI) * 14);
        rect(c, x - 1, y - 1, R.s + 2, R.s + 2, OUTLINE); blo.ch.boulder(c, x, y, R.s, R.s, R.t0);
      }
      // sombra del puño sobre el rival
      if (t >= 70 && t < 92) { const s = (t - 70) / 22; shadow(c, D.vx, gy, 6 + s * 22, 0.25 + s * 0.4); }
      // el gigante (por detrás del rival diminuto)
      if (blo._giant) {
        glow(c, D.bx, gy - 15 * k, 16 * k, RUBY_COL.glow, t < 60 ? 0.2 : 0.1, 3);
        c.save(); c.translate(D.bx, gy); c.scale(k, k); c.translate(-D.bx, -gy);
        renderFighter(c, blo, g.frame);
        c.restore();
      }
      return;
    }
    // grietas de rubí brillando mientras crece
    if (blo._giant && t < 70) {
      const a = 0.5 + 0.5 * Math.sin(t * 0.5), h = 30 * k, w = 9 * k;
      withAlpha(c, a, () => { pline(c, D.bx - w * 0.4, gy - h * 0.8, D.bx - w * 0.1, gy - h * 0.45, 2, RUBY_COL.l); pline(c, D.bx + w * 0.3, gy - h * 0.6, D.bx, gy - h * 0.2, 2, RUBY_COL.l); });
    }
    if (t >= 92 && t < 112) {                                              // onda del impacto
      const q = (t - 92) / 20;
      for (const s of [-1, 1]) for (let i = 0; i < 4; i++) rect(c, Math.round(D.vx + s * (16 + q * 90 + i * 8)) - 2, gy - 2 - i, 5, 1, '#ffe9b0', 0.8 * (1 - q));
    }
  },
  launch(D) { return { lead: D.a, dir: D.side, h: { d: 36, b: 7.2, g: 2.4, ang: 80 } }; },
};

// ======================= Maniquí: PROTOCOLO FINAL =======================
//  Interfaz de laboratorio: OBJETIVO FIJADO. Abre el panel del pecho y manda la señal; un satélite se
//  alinea en el cielo y dispara un láser orbital que acaba en una explosión enorme.
DUO_ANIMS['ult:maniqui'] = {
  name: 'PROTOCOLO FINAL', len: 156,
  setup(g, D) {
    const a = D.a, v = D.v, P = a.plat || STAGE.main;
    D.side = sgn(v.x - a.x) || a.dir;
    D.vx = clamp(a.x + D.side * 70, P.x1 + 16, P.x2 - 16);
    D.mx = Math.abs(D.vx - a.x) < 46 ? clamp(D.vx - D.side * 70, P.x1 + 10, P.x2 - 10) : a.x;
    D.vx0 = v.x; D.vy0 = v.y; D.sky = D.gy - 122;
    D.focus = { x: (D.mx + D.vx) / 2, y: D.gy - 64, z: 1.5 };
  },
  satX(D, t) { return t < 40 ? null : t < 70 ? dLerp(D.vx - D.side * 160, D.vx, dEase((t - 40) / 30)) : D.vx; },
  step(g, D, t) {
    const man = D.a, v = D.v, gy = D.gy, side = D.side;
    duoPlace(v, t < 12 ? dLerp(D.vx0, D.vx, dEase(t / 12)) : D.vx, t < 12 ? dLerp(D.vy0, gy, dEase(t / 12)) : gy, -side);
    duoStand(v, 'hitstun');
    duoPlace(man, D.mx, gy, side);
    if (t < 14) duoPose(man, 'rubyUlt', 'rec', t / 14);
    else if (t < 30) duoStand(man);
    else if (t < 96) duoPose(man, 'usmash', 'act');                          // abre el pecho y manda la señal hacia arriba
    else duoStand(man);
    // efectos
    if (t >= 6 && t < 30 && t % 5 === 0) Sfx.blip();
    if (t === 30) Sfx.join();                                                  // OBJETIVO FIJADO
    if (t >= 34 && t < 70 && t % 8 === 0) Sfx.blip();
    if (t === 80) Sfx.freeze();
    if (t >= 96 && t < 126) {                                                  // el láser orbital
      g.shake = Math.max(g.shake, 5); if (t % 3 === 0) v.flash = 2;
      if (t % 6 === 0) Sfx.hit(8);
      g.fx.push({ kind: 'part', ptype: 'spark', x: D.vx + (Math.random() * 2 - 1) * 14, y: gy - 2, vx: (Math.random() * 2 - 1) * 2.4, vy: -1.6 - Math.random() * 1.4, t: 0, life: 16, size: 1 + (t % 2), col: t % 3 ? '#9fe8ff' : '#ffffff' });
      g.burst(D.vx + (Math.random() * 2 - 1) * 12, gy, 1, 'smoke');
    }
    if (t === 126) {                                                          // ¡explosión!
      D.flash = 12; g.shake = 18; Sfx.hit(24); Sfx.brk(); v.flash = 6;
      duoRadial(g, D.vx, gy - v.S.hh * 0.5, 44, ['#9fe8ff', '#ffffff', '#ffd34a', '#ff7a20', RUBY_COL.l], 3.4);
      g.burst(D.vx, gy - 10, 14, 'fire'); g.burst(D.vx - 16, gy, 10, 'dust'); g.burst(D.vx + 16, gy, 10, 'dust');
    }
  },
  draw(c, g, D, layer) {
    const t = D.t - D.pre, man = D.a, v = D.v, gy = D.gy, vx = Math.round(D.vx), sky = Math.round(D.sky);
    if (layer === 'back') {
      if (t >= 80 && t < 140) rect(c, -W, -H, W * 3, H * 3, '#0a1830', 0.28 * Math.min(1, (t - 80) / 10, (140 - t) / 10));   // todo se oscurece
      return;
    }
    // interfaz de laboratorio sobre el rival
    if (t < 64) {
      const a = Math.min(1, t / 4, (64 - t) / 8), top = gy - v.S.hh - 3, k = Math.min(1, t / 24), locked = t >= 30;
      const col = locked ? '#5ee08a' : '#ff5a6a', pad = Math.round(dLerp(40, 6, k));
      const x0 = vx - v.S.hw - pad, x1 = vx + v.S.hw + pad, y0 = top - pad, y1 = gy + pad;
      withAlpha(c, a, () => {
        for (const [x, y, sx, sy] of [[x0, y0, 1, 1], [x1, y0, -1, 1], [x0, y1, 1, -1], [x1, y1, -1, -1]]) {
          rect(c, sx > 0 ? x : x - 6, y - (sy > 0 ? 0 : 1), 7, 2, col); rect(c, x - (sx > 0 ? 0 : 1), sy > 0 ? y : y - 6, 2, 7, col);
        }
        if (!locked) for (let yy = top; yy < gy; yy += 3) rect(c, vx - v.S.hw - 3, yy, v.S.hw * 2 + 6, 1, '#ff3a4a', 0.25);
        else { ring(c, vx, Math.round(gy - v.S.hh * 0.5), v.S.hh * 0.6 + ((t >> 2) % 2), col); pline(c, vx - 12, gy - v.S.hh * 0.5, vx + 12, gy - v.S.hh * 0.5, 1, col); pline(c, vx, top - 4, vx, gy + 3, 1, col); }
        for (let i = 0; i < 4; i++) rect(c, x1 + 4, y0 + 2 + i * 4, 6 + ((t + i * 3) % 9), 2, col, 0.7);   // datos
      });
    }
    // el pecho abierto y la señal hacia el cielo
    if (t >= 30 && t < 100) {
      const cx = Math.round(man.x + man.dir * 1), cy = Math.round(gy - man.S.hh * 0.6), a = Math.min(1, (t - 30) / 6);
      withAlpha(c, a, () => { rect(c, cx - 3, cy - 3, 6, 6, OUTLINE); rect(c, cx - 2, cy - 2, 4, 4, '#9fe8ff'); px(c, cx - 1, cy - 1, '#ffffff'); });
      glow(c, cx, cy, 6 + (t % 4), '#9fe8ff', 0.4 * a, 3);
      for (let i = 0; i < 5; i++) { const y = cy - 8 - ((t * 4 + i * 26) % 130); if (y > sky) { const r = 3 + ((cy - y) / 26 | 0); withAlpha(c, 0.6, () => pline(c, cx - r, y, cx + r, y, 1, '#9fe8ff')); } }   // ondas de la señal
    }
    // el satélite
    const sx = this.satX(D, t);
    if (sx != null && t < 140) {
      const x = Math.round(sx), y = sky + Math.round(Math.sin(t * 0.08) * 2), open = Math.min(1, Math.max(0, (t - 60) / 12));
      const pw = Math.round(4 + 10 * open);
      c.save(); c.translate(x, y); c.scale(1.6, 1.6); c.translate(-x, -y);             // un poco más grande: que se vea bien
      rect(c, x - 5, y - 4, 10, 8, OUTLINE); rect(c, x - 4, y - 3, 8, 6, '#bcc0da'); rect(c, x - 4, y - 3, 8, 1, '#f1f2fb'); rect(c, x - 2, y - 1, 4, 2, man.pal.main);
      for (const s of [-1, 1]) {                                                 // paneles solares
        const px0 = s > 0 ? x + 6 : x - 6 - pw;
        rect(c, px0 - 1, y - 3, pw + 2, 6, OUTLINE); rect(c, px0, y - 2, pw, 4, '#2d4a9a');
        for (let i = 2; i < pw; i += 3) rect(c, px0 + i, y - 2, 1, 4, '#5a7ae0');
      }
      rect(c, x - 2, y + 4, 4, 2, '#8084aa'); rect(c, x - 3, y + 6, 6, 1, '#4f5180');   // antena hacia abajo
      if (t >= 70 && t < 126) glow(c, x, y + 7, 4 + ((t - 70) / 56) * 6, '#9fe8ff', 0.5, 3);
      c.restore();
    }
    // láser de puntería (rojo, parpadea)
    if (t >= 80 && t < 96 && (t >> 1) % 2) withAlpha(c, 0.8, () => pline(c, vx, sky + 12, vx, gy, 1, '#ff3a4a'));
    // ¡el láser orbital!
    if (t >= 96 && t < 132) {
      const k = (t - 96) / 30, w = t < 126 ? Math.round(10 + Math.sin(t * 0.9) * 2 + Math.min(1, k * 3) * 6) : Math.round(16 * (1 - (t - 126) / 6));
      if (w > 0) {
        rect(c, vx - w - 4, sky + 12, (w + 4) * 2, gy - sky - 12, '#9fe8ff', 0.25);
        rect(c, vx - w, sky + 12, w * 2, gy - sky - 12, '#9fe8ff', 0.7);
        rect(c, vx - (w >> 1), sky + 12, w, gy - sky - 12, '#ffffff', 0.95);
        groundEllipse(c, vx, gy, w + 8, '#ffffff', 0.9); groundEllipse(c, vx, gy, w + 14, '#9fe8ff', 0.6);
      }
    }
    if (t >= 126 && t < 146) {                                                   // onda de la explosión
      const q = (t - 126) / 20;
      withAlpha(c, 1 - q, () => { ring(c, vx, Math.round(gy - 14), 8 + (t - 126) * 6, '#ffffff'); ring(c, vx, Math.round(gy - 14), 4 + (t - 126) * 4, '#ffd34a'); });
    }
  },
  // "OBJETIVO FIJADO" sobre el rival (texto de pantalla)
  text(tx, g, D, t) {
    if (t < 30 || t >= 64) return;
    const p = g.toScreen(D.vx, D.gy - D.v.S.hh - 14);
    tx.text('OBJETIVO FIJADO', clamp(p.x, 70, W - 70), Math.round(p.y) - 8, 8, (t >> 2) % 2 ? '#5ee08a' : '#ffffff', 'center');
  },
  launch(D) { return { lead: D.a, dir: D.side, h: { d: 36, b: 7.2, g: 2.4, ang: 74 } }; },
};

// ======================= Coloso: FURIA DE LA MONTAÑA =======================
//  Hunde las manos en la tierra y arranca una roca gigantesca con vetas de rubí, la levanta sobre la
//  cabeza mientras todo tiembla y la lanza contra el rival, que acaba hecha mil pedazos.
// roca grande en pixel art (centro x,y; ancho w, alto h)
function drawBoulder(c, x, y, w, h, T, glowK = 1) {
  x = Math.round(x); y = Math.round(y);
  const x0 = x - (w >> 1), y0 = y - (h >> 1);
  for (let r = -1; r <= h; r++) {                                           // contorno + cuerpo, fila a fila
    const k = (r + 0.5) / h * 2 - 1, half = Math.round((w / 2) * Math.sqrt(Math.max(0, 1 - k * k * 0.9)) + (r % 5 === 2 ? 1 : 0));
    if (half <= 0) continue;
    rect(c, x - half - 1, y0 + r, half * 2 + 2, 1, OUTLINE);
  }
  for (let r = 0; r < h; r++) {
    const k = (r + 0.5) / h * 2 - 1, half = Math.round((w / 2) * Math.sqrt(Math.max(0, 1 - k * k * 0.9)) + (r % 5 === 2 ? 1 : 0));
    if (half <= 0) continue;
    for (let s = -half; s < half; s++) {
      const v = 1.4 - (s / half) * 0.5 - k * 0.6 + (BAYER[r & 3][(s + 64) & 3] / 16 - 0.5) * 0.5;
      px(c, x + s, y0 + r, v > 1.6 ? '#b3a089' : v > 1.1 ? '#8a7663' : v > 0.6 ? '#6b5a4a' : '#4a3d31');
    }
  }
  // vetas de rubí que brillan
  const pulse = (0.6 + 0.4 * Math.sin(T * 0.3)) * glowK;
  withAlpha(c, pulse, () => {
    pline(c, x - w * 0.3, y - h * 0.2, x - w * 0.05, y + h * 0.1, 1, RUBY_COL.l);
    pline(c, x - w * 0.05, y + h * 0.1, x + w * 0.2, y - h * 0.05, 1, RUBY_COL.l);
    pline(c, x + w * 0.1, y + h * 0.25, x + w * 0.3, y + h * 0.35, 1, RUBY_COL.m);
  });
  glow(c, x, y, w * 0.4, RUBY_COL.glow, 0.12 * glowK, 2);
}
DUO_ANIMS['ult:coloso'] = {
  name: 'FURIA DE LA MONTAÑA', len: 150,
  setup(g, D) {
    const a = D.a, v = D.v, P = a.plat || STAGE.main;
    D.side = sgn(v.x - a.x) || a.dir;
    D.vx = clamp(a.x + D.side * 112, P.x1 + 14, P.x2 - 14);
    D.cx0 = Math.abs(D.vx - a.x) < 80 ? clamp(D.vx - D.side * 112, P.x1 + 16, P.x2 - 16) : a.x;
    D.vx0 = v.x; D.vy0 = v.y; D.bw = 46; D.bh = 38;
    D.focus = { x: (D.cx0 + D.vx) / 2, y: D.gy - 78, z: 1.35 };
  },
  // dónde está la roca (centro) en cada momento
  rock(D, t) {
    const col = D.a, gy = D.gy, side = D.side, dig = { x: D.cx0 + side * 34, y: gy - D.bh / 2 + 4 };
    const over = { x: D.cx0 + side * 4, y: gy - 112 - D.bh / 2 }, back = { x: D.cx0 - side * 14, y: gy - 106 - D.bh / 2 };
    if (t < 16) return null;
    if (t < 44) return { x: dig.x, y: dLerp(gy + D.bh / 2, dig.y, dEase((t - 16) / 28)), clip: true };     // sale de la tierra
    if (t < 68) { const k = dEase((t - 44) / 24); return { x: dLerp(dig.x, over.x, k), y: dLerp(dig.y, over.y, k) }; }
    if (t < 82) { const k = dEase((t - 68) / 14); return { x: dLerp(over.x, back.x, k), y: dLerp(over.y, back.y, k) + Math.sin(t * 0.9) }; }
    if (t < 88) return back;
    if (t < 104) { const k = (t - 88) / 16; return { x: dLerp(back.x, D.vx, k), y: dLerp(back.y, gy - D.bh / 2 + 4, k) - Math.sin(k * Math.PI) * 40 }; }   // ¡la lanza!
    return null;
  },
  step(g, D, t) {
    const col = D.a, v = D.v, gy = D.gy, side = D.side;
    duoPlace(v, t < 14 ? dLerp(D.vx0, D.vx, dEase(t / 14)) : D.vx, t < 14 ? dLerp(D.vy0, gy, dEase(t / 14)) : gy, -side);
    duoStand(v, t >= 104 ? 'hitstun' : t >= 60 ? 'ground' : 'hitstun');    // levanta la vista y ve venir la roca
    duoPlace(col, D.cx0, gy, side);
    if (t < 14) duoPose(col, 'rubyUlt', 'rec', t / 14);
    else if (t < 44) duoPose(col, 'ulDig', 'act');
    else if (t < 68) duoPose(col, 'ulLift', 'act');
    else if (t < 88) duoPose(col, 'ulBack', 'act');
    else if (t < 112) duoPose(col, 'ulThrow', 'act');
    else duoStand(col);
    // efectos
    if (t === 16) { Sfx.hit(14); g.shake = 8; }
    if (t >= 16 && t < 70 && t % 4 === 0) { g.shake = Math.max(g.shake, 4); g.burst(D.cx0 + side * (20 + Math.random() * 30), gy, 3, 'dust'); if (t % 12 === 0) Sfx.hit(6); }
    if (t === 44) { Sfx.brk(); g.burst(D.cx0 + side * 34, gy, 14, 'dust'); }
    const R = this.rock(D, t);
    if (R && t >= 44 && t < 88 && t % 3 === 0) g.fx.push({ kind: 'part', ptype: 'dust', x: R.x + (Math.random() * 2 - 1) * D.bw * 0.4, y: R.y + D.bh * 0.4, vx: (Math.random() - 0.5), vy: 1.2, t: 0, life: 18, size: 2 });   // se le desmorona tierra
    if (t === 88) Sfx.swing();
    if (t === 104) {                                                         // ¡mil pedazos!
      D.flash = 10; g.shake = 18; Sfx.hit(24); Sfx.brk(); v.flash = 6;
      duoRadial(g, D.vx, gy - 20, 36, ['#b3a089', '#8a7663', '#ffffff', RUBY_COL.l], 3.2);
      g.burst(D.vx - 18, gy, 12, 'dust'); g.burst(D.vx + 18, gy, 12, 'dust');
    }
  },
  draw(c, g, D, layer) {
    const t = D.t - D.pre, gy = D.gy, R = this.rock(D, t);
    if (layer === 'back') {
      if (t >= 16 && t < 60) {                                               // grietas alrededor de donde sale la roca
        const x = D.cx0 + D.side * 34, k = Math.min(1, (t - 16) / 20);
        for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI, len = (14 + (i * 7) % 12) * k; withAlpha(c, 0.9, () => pline(c, x, gy, x + Math.cos(a) * len * 1.8, gy + 1, 1, '#2a1a10')); }
        glow(c, x, gy - 4, 14 * k, RUBY_COL.glow, 0.25, 3);
      }
      if (R && R.clip) {                                                     // saliendo de la tierra: solo se ve lo que asoma
        c.save(); c.beginPath(); c.rect(R.x - D.bw, gy - D.bh * 2, D.bw * 2, D.bh * 2); c.clip();
        drawBoulder(c, R.x, R.y, D.bw, D.bh, g.frame); c.restore();
      }
      return;
    }
    if (R && !R.clip) {
      if (t >= 88) shadow(c, R.x, gy, D.bw * 0.5 * Math.min(1, (t - 88) / 12), 0.35);
      drawBoulder(c, R.x, R.y, D.bw, D.bh, g.frame);
    }
    if (t >= 104 && t < 136) {                                               // la roca hecha pedazos
      const k = (t - 104) / 32, tt = t - 104;
      for (let i = 0; i < 16; i++) {
        const a = -Math.PI / 2 + (i / 15 - 0.5) * 2.8, s = 1.6 + (i % 4) * 0.8, sz = 3 + (i % 3) * 2;
        const x = D.vx + Math.cos(a) * s * tt, y = gy - 20 + Math.sin(a) * s * tt + 0.14 * tt * tt;
        rect(c, Math.round(x) - 1, Math.round(y) - 1, sz + 2, sz + 2, OUTLINE, 1 - k);
        rect(c, Math.round(x), Math.round(y), sz, sz, i % 3 ? '#8a7663' : i % 2 ? '#6b5a4a' : RUBY_COL.m, 1 - k);
      }
      for (const s of [-1, 1]) for (let i = 0; i < 4; i++) rect(c, Math.round(D.vx + s * (20 + k * 100 + i * 8)) - 2, gy - 2 - i, 5, 1, '#ffe9b0', 0.8 * (1 - k));
    }
  },
  launch(D) { return { lead: D.a, dir: D.side, h: { d: 36, b: 7.2, g: 2.4, ang: 66 } }; },
};

// ======================= TinyME · Pillo: ¡TODOS SON PILLO! =======================
//  La sábana a cuadros envuelve al rival (un bulto a su medida). Aparecen 6 Pillos de cartón pintados
//  con su disfraz que lo golpean por turnos mientras el real se "esconde" tapándose. Los de cartón caen
//  como fichas de dominó, el real hace una reverencia, un "¡ta-dá!"… y remata con una patada.
DUO_ANIMS['ult:tinyme_pillo'] = {
  name: '¡TODOS SON PILLO!', len: 176,
  setup(g, D) {
    const a = D.a, v = D.v, P = a.plat || STAGE.main, span = P.x2 - P.x1;
    D.side = sgn(v.x - a.x) || a.dir;
    D.hwv = v.S.hw;
    const need = D.hwv + 10 + 3 * 19 + 14;                          // sitio para los muñecos a los dos lados
    D.vx = span > need * 2 ? clamp(v.x, P.x1 + need, P.x2 - need) : (P.x1 + P.x2) / 2;
    // en una plataforma estrecha los muñecos se apretujan (nadie se queda flotando fuera del borde)
    D.gap = span > need * 2 ? 19 : clamp((span / 2 - D.hwv - 18) / 2.6, 4, 19);
    D.px1 = P.x1 + 5; D.px2 = P.x2 - 5;
    D.vx0 = v.x; D.vy0 = v.y; D.ax0 = a.x;
    D.rx = clamp(D.vx - D.side * (D.hwv + 10 + 3 * D.gap + 6), D.px1, D.px2);   // donde se "esconde" el real (a su lado, el más lejano)
    D.bx = clamp(D.vx - D.side * (D.hwv + 26), D.px1, D.px2);       // donde hace la reverencia
    D.hideV = false;
    D.focus = { x: D.vx, y: D.gy - 34, z: 1.55 };
  },
  // los 6 muñecos: lado, posición en casa y turno de golpe (se alternan, empezando por el lado del Pillo)
  card(D, j) {
    const s = j % 2 ? D.side : -D.side, r = (j >> 1) + 1;
    return { s, home: D.vx + s * (D.hwv + 10 + (r - 1) * (D.gap ?? 19)), touch: D.vx + s * (D.hwv + 7), t0: 26 + j * 2, hit: 44 + j * 11,
      pose: ['fsmash', 'ftilt', 'jab', 'fsmash', 'ftilt', 'fsmash'][j] };
  },
  cardX(D, C, t) {
    const p = t - C.hit;
    if (p < 0 || p >= 10) return C.home;
    if (p < 4) return dLerp(C.home, C.touch, dEase(p / 4));
    if (p < 6) return C.touch;
    return dLerp(C.touch, C.home, dEase((p - 6) / 4));
  },
  fallOrder(D, j) {                                                  // dominó: de izquierda a derecha
    const xs = [0, 1, 2, 3, 4, 5].map(i => this.card(D, i).home).sort((a, b) => a - b);
    return xs.indexOf(this.card(D, j).home);
  },
  step(g, D, t) {
    const a = D.a, v = D.v, gy = D.gy, side = D.side;
    // el rival: lo llevan al centro y queda envuelto
    duoPlace(v, t < 10 ? dLerp(D.vx0, D.vx, dEase(t / 10)) : D.vx, t < 10 ? dLerp(D.vy0, gy, dEase(t / 10)) : gy, -side); duoStand(v, 'hitstun');
    D.hideV = t >= 18 && t < 158;
    if (t === 18) { Sfx.grab(); Sfx.whoosh(); g.burst(D.vx, gy - v.S.hh * 0.6, 10, 'smoke'); g.shake = Math.max(g.shake, 4); }
    // los muñecos de cartón aparecen (¡puf!) y golpean por turnos
    for (let j = 0; j < 6; j++) {
      const C = this.card(D, j);
      if (t === C.t0) { g.burst(C.home, gy - 12, 6, 'smoke'); if (j % 2 === 0) Sfx.swap(); }
      if (t === C.hit + 4) {
        v.flash = 2; g.shake = Math.max(g.shake, 3); Sfx.hit(8);
        g.spark(C.touch - C.s * 3, gy - v.S.hh * 0.55, 10, '#ffd34a');
      }
    }
    if (t >= 112 && t < 132 && (t - 112) % 3 === 0) Sfx.peel();           // clac, clac, clac… (caen como fichas)
    // el real
    if (t < 12) { duoPlace(a, D.ax0, gy, side); duoPose(a, 'rubyUlt', 'rec', t / 12); }
    else if (t < 30) { duoPlace(a, dLerp(D.ax0, D.rx, dEase((t - 12) / 18)), gy, side); duoStand(a); }
    else if (t < 112) { duoPlace(a, D.rx, gy, side); duoStand(a); a.animT = 230 + ((t >> 4) % 2) * 22; }   // "¡no me ven!"
    else if (t < 124) { duoPlace(a, dLerp(D.rx, D.bx, dEase((t - 112) / 12)), gy, side); duoStand(a); }
    else if (t < 142) { duoPlace(a, D.bx, gy, side); duoStand(a, 'win'); a.animT = 80; if (t === 124) Sfx.blip(); }   // reverencia
    else if (t < 152) { duoPlace(a, D.bx, gy, side); duoStand(a, 'win'); a.animT = 22 + ((t >> 2) % 2) * 8; if (t === 142) Sfx.join(); }   // ¡ta-dá!
    else if (t < 158) { duoPlace(a, dLerp(D.bx, D.vx - side * (D.hwv + 9), (t - 152) / 6), gy, side); duoPose(a, 'nspcHit', 'act'); }
    else { duoPlace(a, D.vx - side * (D.hwv + 9), gy, side); duoPose(a, 'nspcHit', 'rec', (t - 158) / 18); }
    if (t === 158) {                                                   // ¡patada! la sábana sale volando con confeti
      D.flash = 8; g.shake = 14; Sfx.hit(20); Sfx.boing(); v.flash = 6;
      const y = gy - v.S.hh * 0.55;
      duoRadial(g, D.vx, y, 30, [RUBY_COL.l, '#ffd34a', '#ffffff', '#e8443f'], 3);
      for (let i = 0; i < 26; i++) g.fx.push({ kind: 'part', ptype: 'spark', x: D.vx, y: gy - v.S.hh, vx: (((i * 7) % 13) - 6) * 0.4, vy: -2 - (i % 5) * 0.5, t: 0, life: 40, size: 1, col: ['#ff5f5f', '#ffd34a', '#3ec96b', '#3d7ef2', '#c07aff'][i % 5] });
    }
  },
  draw(c, g, D, layer) {
    if (layer !== 'front') return;
    const t = D.t - D.pre, a = D.a, v = D.v, gy = D.gy, art = CHARACTERS.tinyme_pillo.art;
    // la sábana vuela de su mano al rival
    if (t >= 6 && t < 18) {
      const k = dEase((t - 6) / 12), sx = dLerp(D.ax0 + D.side * 12, D.vx - 8, k), sy = dLerp(gy - 20, gy - v.S.hh - 14, k) - Math.sin(k * Math.PI) * 18;
      art.drawSheet(c, sx, sy, D.side, t, Math.round(11 + k * 8), Math.round(15 + k * 6));
    }
    // los muñecos de cartón
    for (let j = 0; j < 6; j++) {
      const C = this.card(D, j); if (t < C.t0) continue;
      const m = a.ch.moves[C.pose], o = this.fallOrder(D, j), f0 = 112 + o * 3;
      const k = t < f0 ? Math.min(1, (t - C.t0 + 1) / 3) : Math.max(0.1, Math.cos(Math.min(1, (t - f0) / 8) * Math.PI / 2));
      const al = t > 150 ? Math.max(0, 1 - (t - 150) / 12) : 1;
      if (al <= 0) continue;
      const p = t - C.hit, wob = p >= 4 && p < 6 ? -C.s : 0;
      art.drawCard(c, a, this.cardX(D, C, t), gy, -C.s, k, al, { st: 'attack', move: m, moveName: C.pose, t: m.s + 1 }, wob);
    }
    // el bulto (a la medida del rival)
    if (D.hideV) {
      let sh = 0;
      for (let j = 0; j < 6; j++) { const p = t - this.card(D, j).hit; if (p >= 4 && p < 7) sh = ((p & 1) ? 1 : -1) * this.card(D, j).s * -1; }
      art.drawBundle(c, D.vx, gy, v.S.hw, v.S.hh, t, sh);
    }
  },
  text(tx, g, D, t) { if (t >= 34 && t < 110) tx.text('¿CUÁL ES EL REAL?', W / 2, 36, 12, (t >> 3) % 2 ? '#ffd34a' : '#ffffff', 'center'); },
  launch(D) { return { lead: D.a, dir: D.side, h: { d: 32, b: 7.0, g: 2.3, ang: 42 } }; },
};

// ======================= TinyME · Luchador: SÚPER SUPLEX ESTELAR =======================
//  Lo agarra en carrera. Se le esconden la Cabeza y la Cara y se pone su máscara de lucha; suena la
//  campana y aparecen las cuerdas del ring. Lo levanta, corre, rebota en las cuerdas, salta con él
//  fuera de la pantalla… y cae en un suplex que hace temblar la arena. Cuenta de tres y se quita la máscara.
DUO_ANIMS['ult:tinyme_luchador'] = {
  name: 'SÚPER SUPLEX ESTELAR', len: 200,
  setup(g, D) {
    const a = D.a, v = D.v, P = a.plat || STAGE.main;
    D.side = sgn(v.x - a.x) || a.dir;
    const half = Math.min(96, Math.floor((P.x2 - P.x1) / 2) - 6);       // el ring siempre cabe sobre la plataforma
    D.cx = clamp((a.x + v.x) / 2, P.x1 + half + 6, P.x2 - half - 6);
    D.x1 = D.cx - half; D.x2 = D.cx + half;
    D.ax0 = a.x; D.vx0 = v.x; D.vy0 = v.y;
    D.mask = 0; D.bend = 0;
    D.focus = { x: D.cx, y: D.gy - 40, z: 1.5 };
  },
  // dónde está el Luchador en cada momento (y hacia dónde mira)
  pos(D, t) {
    const s = D.side, gy = D.gy, start = D.cx - s * 10, rope = D.cx + s * (D.x2 - D.cx - 16), jx = D.cx - s * 22;
    if (t < 12) return { x: dLerp(D.ax0, start, dEase(t / 12)), y: gy, dir: s };
    if (t < 30) return { x: start, y: gy, dir: s };
    if (t < 52) return { x: dLerp(start, rope, dEase((t - 30) / 22)), y: gy, dir: s, run: true };
    if (t < 62) return { x: rope + s * Math.round(Math.sin((t - 52) / 10 * Math.PI) * 9), y: gy, dir: s };
    if (t < 84) return { x: dLerp(rope, jx, dEase((t - 62) / 22)), y: gy, dir: -s, run: true };
    if (t < 92) return { x: jx, y: gy, dir: -s, crouch: true };
    if (t < 112) return { x: jx, y: gy - 260 * dEase((t - 92) / 20), dir: -s };
    if (t < 130) return { x: jx, y: gy - 260, dir: -s };
    if (t < 140) { const k = (t - 130) / 10; return { x: jx, y: gy - 260 * (1 - k * k), dir: -s }; }
    return { x: jx, y: gy, dir: -s };
  },
  step(g, D, t) {
    const a = D.a, v = D.v, gy = D.gy, s = D.side, P = this.pos(D, t);
    duoPlace(a, P.x, P.y, P.dir);
    a._ultRun = !!P.run; a._ultCrouch = !!P.crouch;
    // el Luchador
    if (t < 12) duoPose(a, 'rubyUlt', 'act');
    else if (t < 140) duoPose(a, 'ultLift', 'act');
    else if (t < 178) duoPose(a, 'ultBridge', 'act');
    else { duoStand(a, 'win'); a.animT = 40 + (t - 178); }
    // el rival: delante, luego en alto sobre su cabeza, y al final de cabeza contra la lona (detrás)
    if (t < 12) { duoPlace(v, P.x + s * 13, gy, -s); }
    else if (t < 24) { const k = dEase((t - 12) / 12); duoPlace(v, dLerp(P.x + s * 13, P.x, k), dLerp(gy, gy - 25, k), -s); }
    else if (t < 130) duoPlace(v, P.x, P.y - 25, -P.dir);
    else if (t < 140) { const k = (t - 130) / 10; duoPlace(v, P.x + s * 14 * k, P.y - 25 * (1 - k), -P.dir); }
    else duoPlace(v, P.x + s * 15, gy, -s);
    duoStand(v, 'hitstun');
    D.hideV = t >= 140 && t < 186;                                     // de cabeza contra la lona (se dibuja aparte, al revés)
    // ¡se pone la máscara! (se esconden sus piezas de Cabeza y Cara)
    if (t === 12) { a._tinyHide = 1; D.mask = 1; Sfx.smokePuff(); g.burst(a.x, a.y - 22, 8, 'smoke'); }
    if (t === 18) Sfx.bell(2);
    if (t === 24) Sfx.grab();
    if (t === 52) { Sfx.boing(); g.shake = Math.max(g.shake, 3); }
    D.bend = t >= 52 && t < 62 ? s * Math.round(Math.sin((t - 52) / 10 * Math.PI) * 9) : 0;
    if (t === 62) Sfx.whoosh();
    if (t === 92) { Sfx.whoosh(); g.burst(P.x, gy, 10, 'dust'); g.shake = Math.max(g.shake, 5); }
    if (t === 118) Sfx.lunarChime();
    if (t === 130) Sfx.whoosh();
    if (t === 140) {                                                   // ¡SUPLEX!
      D.flash = 9; g.shake = 18; v.flash = 6;
      Sfx.slam(); Sfx.hit(21); Sfx.brk(); Sfx.crowd();
      for (const d of [-1, 1]) for (let i = 0; i < 4; i++) g.burst(P.x + s * 15 + d * (10 + i * 14), gy, 4, 'dust');
      duoRadial(g, P.x + s * 15, gy - 6, 26, [RUBY_COL.l, '#ffd34a', '#ffffff'], 3);
    }
    if (t === 152 || t === 164) Sfx.blip();
    if (t === 176) { Sfx.bell(3); Sfx.crowd(); }
    if (t === 182) { a._tinyHide = 0; D.mask = 0; Sfx.smokePuff(); g.burst(a.x, a.y - 22, 8, 'smoke'); }   // se quita la máscara
  },
  draw(c, g, D, layer) {
    const t = D.t - D.pre, a = D.a, art = CHARACTERS.tinyme_luchador.art;
    if (layer === 'back') {                                            // las cuerdas del ring
      if (t < 18) return;
      const al = Math.min(1, (t - 18) / 8, (196 - t) / 10);
      if (al > 0) art.drawRing(c, Math.round(D.x1), Math.round(D.x2), D.gy, al, D.bend, a.x);
      return;
    }
    if (layer !== 'front') return;
    // el rival, clavado de cabeza en la lona con las piernas al aire (su propio sprite, al revés)
    if (D.hideV) {
      const v = D.v, tc = this.tmpC || (this.tmpC = mkCanvas(SPR, SPR)), tx = tc.getContext('2d');
      const ox = v.x, oy = v.y; tx.clearRect(0, 0, SPR, SPR);
      const sc = v.scarf; if (sc) v.scarf = sc.map(q => [q[0] - ox + OX, q[1] - oy + OY]);   // la bufanda viaja con él
      v.x = OX; v.y = OY; renderFighter(tx, v, t); v.x = ox; v.y = oy; v.scarf = sc;
      const top = Math.round(v.S.hh + 4), sink = t < 140 ? 0 : Math.min(5, t - 139);
      c.save(); c.beginPath(); c.rect(Math.round(v.x) - 100, D.gy - 200, 200, 200); c.clip();       // lo que se hunde no se ve
      c.translate(Math.round(v.x), D.gy + sink - top); c.scale(1, -1); c.drawImage(tc, -OX, -OY); c.restore();
      for (const d of [-1, 1]) { rect(c, Math.round(v.x) + d * 5 - 2, D.gy - 2, 5, 3, OUTLINE); rect(c, Math.round(v.x) + d * 5 - 1, D.gy - 1, 3, 1, '#d8dcef'); }   // la lona agrietada
    }
    // la máscara de lucha (utilería, encima de la cabeza)
    if (D.mask && a._pose) art.drawMask(c, Math.round(a.x) + a.dir * Math.round(a._pose.head[0]), Math.round(a.y) + Math.round(a._pose.head[1]), a.dir);
    // allá arriba, fuera de la pantalla: un destello de estrella
    if (t >= 108 && t < 130) {
      const k = (t - 108) / 22, r = Math.round(2 + Math.sin(k * Math.PI) * 9), x = Math.round(D.cx - D.side * 22), y = Math.round(D.gy - 118);
      withAlpha(c, Math.sin(k * Math.PI), () => {
        rect(c, x - r, y, r * 2 + 1, 1, '#ffffff'); rect(c, x, y - r, 1, r * 2 + 1, '#ffffff');
        rect(c, x - 1, y - 1, 3, 3, '#fff08c'); rect(c, x - (r >> 1), y - 1, r + 1, 3, '#ffd34a', 0.5); rect(c, x - 1, y - (r >> 1), 3, r + 1, '#ffd34a', 0.5);
      });
    }
  },
  text(tx, g, D, t) {
    if (t >= 94 && t < 132) tx.text('¡¡SÚPER SUPLEX ESTELAR!!', W / 2, 36, 12, (t >> 3) % 2 ? '#ffd34a' : '#ffffff', 'center');
    const n = t >= 176 ? '¡3!' : t >= 164 ? '2…' : t >= 152 ? '1…' : null;
    if (n && t < 192) tx.text(n, W / 2, 46, 16, t >= 176 ? '#ffd34a' : '#ffffff', 'center');
  },
  launch(D) { D.a._tinyHide = 0; D.a._ultRun = D.a._ultCrouch = false; return { lead: D.a, dir: D.side, h: { d: 34, b: 7.2, g: 2.4, ang: 62 } }; },
};

// ======================= TinyME · Pintor: GALERÍA DE ARTE =======================
//  Le lanza un tarro de pintura. Cae un lienzo con caballete sobre el rival, el Pintor lo pinta
//  a brochazos con una brocha gigante (cada uno de un color del arcoíris), lo enmarca en dorado…
//  y el cuadro estalla en una lluvia de colores.
DUO_ANIMS['ult:tinyme_pintor'] = {
  name: 'GALERÍA DE ARTE', len: 174,
  // el rival en su pose de la selección, dibujado aparte; devuelve dónde están de verdad sus píxeles
  // (así cabe todo: sombreros altos, alas, capas, el tamaño de Coloso…)
  sprite(D) {
    const v = D.v, tmp = this._tc || (this._tc = mkCanvas(SPR, SPR)), tx = tmp.getContext('2d');
    const keep = { x: v.x, y: v.y, st: v.st, animT: v.animT, dir: v.dir, move: v.move, moveName: v.moveName, flash: v.flash, scarf: v.scarf };
    // la bufanda/capa colgando tranquila detrás (sus puntos están en coordenadas del mundo)
    if (v.scarf) v.scarf = v.scarf.map((q, i) => [OX + D.side * (3 + i * 2), OY - v.S.hh * 0.62 + i * 1.5]);
    tx.clearRect(0, 0, SPR, SPR); v.x = OX; v.y = OY; v.st = 'select'; v.animT = 0; v.dir = -D.side; v.move = null; v.moveName = null; v.flash = 0;
    renderFighter(tx, v, 0);
    Object.assign(v, keep);
    const d = tx.getImageData(0, 0, SPR, SPR).data;
    let x0 = SPR, y0 = SPR, x1 = -1, y1 = -1;
    for (let y = 0; y < SPR; y++) for (let x = 0; x < SPR; x++) if (d[(y * SPR + x) * 4 + 3] > 0) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    if (x1 < 0) { x0 = OX - 10; x1 = OX + 10; y0 = OY - 30; y1 = OY; }
    return { tmp, x0, y0, w: x1 - x0 + 1, h: y1 - y0 + 1 };
  },
  setup(g, D) {
    const a = D.a, v = D.v, P = D.plat || STAGE.main;
    D.side = sgn(v.x - a.x) || a.dir;
    // el lienzo se hace a la medida del rival (dibujado 1:1, sin estirar los píxeles)
    const S = this.sprite(D);
    D.CW = Math.max(36, S.w + 12 + (S.w % 2)); D.CH = Math.max(46, S.h + 18);
    const half = D.CW / 2 + 30;
    D.vx = P.x2 - P.x1 > half * 2 ? clamp(v.x, P.x1 + half, P.x2 - half) : (P.x1 + P.x2) / 2;
    D.px1 = P.x1 + 5; D.px2 = P.x2 - 5;
    D.vx0 = v.x; D.vy0 = v.y; D.ax0 = a.x;
    D.seed = g.frame;                                                  // colores: iguales en todas las pantallas
    D.cols = [0, 1, 2, 3, 4, 5, 6].map(i => (i * 3 + (Math.imul(g.frame + 11, 2654435761) >>> 16)) % 7);
    D.hideV = false; D.drops = [];
    const z = Math.min(1.7, 150 / (D.CH + 54));                        // con un rival enorme, la cámara se aleja un poco
    D.focus = { x: D.vx - D.side * 12, y: D.gy - 8 - D.CH / 2 - 6, z };
  },
  // dónde se pone el Pintor
  pos(D, t) {
    const s = D.side, cl = x => D.px1 != null ? clamp(x, D.px1, D.px2) : x;   // (en una plataforma estrecha no se sale del borde)
    const paint = cl(D.vx - s * (D.CW / 2 + 8)), back = cl(D.vx - s * (D.CW / 2 + 22));
    if (t < 16) return D.ax0;
    if (t < 22) return dLerp(D.ax0, paint, dEase((t - 16) / 6));
    if (t < 106) return paint - s * (((t - 22) % 12) < 3 ? 2 : 0);
    if (t < 114) return dLerp(paint, back, dEase((t - 106) / 8));
    return back;
  },
  // altura de la escalera de tijera (solo con lienzos altos): sube para llegar a la franja que pinta
  liftFor(D, i) {
    const bandY = D.gy - 8 - D.CH + (i + 0.5) * D.CH / 7, k = i / 6;
    return Math.max(0, Math.round(D.gy - (bandY + 30 - 22 * k) - 22));
  },
  lift(D, t) {
    if (t < 22 || t >= 114) return 0;
    if (t >= 106) return dLerp(this.liftFor(D, 6), 0, dEase((t - 106) / 8));
    const i = Math.floor((t - 22) / 12), p = (t - 22) % 12;
    return p < 4 && i > 0 ? dLerp(this.liftFor(D, i - 1), this.liftFor(D, i), dEase(p / 4)) : this.liftFor(D, i);
  },
  // el cuadro: un retrato del rival sobre un fondo de arcoíris (se hace una vez y se guarda)
  painting(D) {
    const v = D.v, key = [D.seed, v.slot, v.ch.id, v.outfit || '', v.pal && v.pal.main, D.CW, D.CH].join(':');
    if (this._pk === key && this._pc) return this._pc;
    const CW = D.CW, CH = D.CH;
    if (!this._pc || this._pc.width !== CW || this._pc.height !== CH) this._pc = mkCanvas(CW, CH);
    const pc = this._pc, c = pc.getContext('2d');
    const R = CHARACTERS.tinyme_pintor.art.RAIN, C = i => R[D.cols[i % 7]];
    c.clearRect(0, 0, CW, CH);
    sceneGrad(c, 0, 0, CW, CH, [C(0).l, C(0).m, C(1).l, C(1).m]);                       // cielo de dos colores
    for (let r = 4; r > 0; r--) { const h = Math.round(Math.sqrt(16 - (r - 0.5) * (r - 0.5))); rect(c, CW - 11 - r, 7 - h, r * 2, h * 2, C(2).m); }   // sol
    rect(c, 0, CH - 13, CW, 13, C(3).m); rect(c, 0, CH - 13, CW, 2, C(3).l); rect(c, 0, CH - 3, CW, 3, C(3).d);   // suelo
    for (let y = 2; y < CH - 14; y += 3) for (let x = (y * 7) % 5; x < CW; x += 9) rect(c, x, y, 4, 1, (y >> 1) % 2 ? C(0).l : C(1).l, 0.5);   // pinceladas
    // el retrato, a tamaño real y centrado, con los pies en el suelo del cuadro
    const S = this.sprite(D);
    c.drawImage(S.tmp, S.x0, S.y0, S.w, S.h, Math.round(CW / 2 - S.w / 2), CH - 5 - S.h, S.w, S.h);
    for (let i = 0; i < 4; i++) rect(c, CW - 9 + i * 2, CH - 6 + (i % 2), 2, 1, OUTLINE);   // la firma
    this._pk = key; return pc;
  },
  step(g, D, t) {
    const a = D.a, v = D.v, gy = D.gy, s = D.side, R = CHARACTERS.tinyme_pintor.art.RAIN;
    // el rival: lo lleva al sitio y queda tapado por el lienzo
    if (t < 16) { duoPlace(v, dLerp(D.vx0, D.vx, dEase(t / 12)), dLerp(D.vy0, gy, dEase(t / 12)), -s); duoStand(v, 'hitstun'); }
    else duoPlace(v, D.vx, gy, -s);
    if (t < 150) duoStand(v, 'hitstun');
    D.hideV = t >= 16 && t < 150;
    if (t === 4) Sfx.whoosh();
    if (t === 16) { Sfx.hit(7); Sfx.land(); g.shake = Math.max(g.shake, 4); g.burst(D.vx - 12, gy, 4, 'dust'); g.burst(D.vx + 12, gy, 4, 'dust'); }
    // el Pintor
    duoPlace(a, this.pos(D, t), gy - Math.round(this.lift(D, t)), s);
    a._ultBrush = t >= 16 && t < 106 ? 1 : 0;
    if (t < 16) duoPose(a, 'rubyUlt', 'rec', t / 16);
    else if (t < 22) { duoStand(a); a.animT = t * 4; }
    else if (t < 106) {
      const i = Math.floor((t - 22) / 12), k = ((t - 22) % 12) / 11;
      a._ultK = Math.min(1, i / 6 + (i % 2 ? 1 - k : k) * 0.1); a._ultStep = ((t - 22) % 12) < 3 ? 1 : 0;
      duoPose(a, 'ultPaint', 'act');
      if ((t - 22) % 12 === 0) { Sfx.brush(); if (i % 2) Sfx.splat(0.4); }
      if ((t - 22) % 3 === 0) {                                          // gotitas que saltan del lienzo
        const y = gy - 8 - D.CH + 3 + i * D.CH / 7;
        g.fx.push({ kind: 'part', ptype: 'spark', x: D.vx + (i % 2 ? 1 : -1) * (D.CW / 2 - k * D.CW), y, vx: -s * 0.6, vy: -0.6, t: 0, life: 16, size: 1, col: R[D.cols[i % 7]].m });
      }
    }
    else if (t < 150) { duoPose(a, 'ultFrame', 'act'); }
    else { duoPose(a, 'ultBow', 'act'); }
    if (t === 106) { Sfx.frame(); g.shake = Math.max(g.shake, 2); }
    if (t === 124) Sfx.lunarChime();
    if (t >= 136 && t < 150 && t % 4 === 0) Sfx.crack();
    if (t === 150) {                                                     // ¡el cuadro estalla en una lluvia de colores!
      D.flash = 9; g.shake = 16; v.flash = 6;
      Sfx.splat(1.6); Sfx.boom(); Sfx.hit(18);
      const cy = gy - 8 - D.CH / 2;
      duoRadial(g, D.vx, cy, 28, R.map(r => r.m), 3.2);
      for (let i = 0; i < 46; i++) {
        const ang = -Math.PI * (0.05 + 0.9 * ((i * 29) % 46) / 45), sp = 1.6 + ((i * 17) % 9) * 0.35;
        D.drops.push({ x: D.vx + (((i * 13) % 31) - 15) * D.CW / 36, y: cy + (((i * 7) % 21) - 10) * D.CH / 46, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp - 1, c: D.cols[i % 7] });
      }
    }
    for (const d of D.drops) { d.x += d.vx; d.y += d.vy; d.vy = Math.min(4, d.vy + 0.14); d.vx *= 0.99; }
    D.drops = D.drops.filter(d => d.y < gy + 2);
  },
  draw(c, g, D, layer) {
    const t = D.t - D.pre, gy = D.gy, CW = D.CW, CH = D.CH, R = CHARACTERS.tinyme_pintor.art.RAIN;
    if (layer === 'back') {
      if (t < 4 || t >= 150) return;
      const drop = t < 16 ? Math.round((1 - dEase((t - 4) / 12)) * 220) : 0;
      const x0 = Math.round(D.vx - CW / 2), y0 = Math.round(gy - 8 - CH) - drop, shake = t >= 136 ? ((t >> 1) % 2 ? 1 : -1) : 0;
      // caballete
      const W0 = '#8a5a2e', W1 = '#c8904e';
      pline(c, x0 + 4, y0 + CH, x0 - 2, y0 + CH + 8, 2, W0); pline(c, x0 + CW - 4, y0 + CH, x0 + CW + 2, y0 + CH + 8, 2, W0);   // (cae entero, con el lienzo)
      pline(c, Math.round(D.vx), y0 - 6, Math.round(D.vx), y0 + CH + 8, 1, W0);
      rect(c, x0 - 3, y0 + CH, CW + 6, 2, W1); rect(c, x0 - 3, y0 + CH + 2, CW + 6, 1, W0);
      // el lienzo: en blanco, y se va descubriendo el cuadro brochazo a brochazo
      const X = x0 + shake;
      rect(c, X - 1, y0 - 1, CW + 2, CH + 2, OUTLINE); rect(c, X, y0, CW, CH, '#f4eedc');
      for (let y = 1; y < CH; y += 4) rect(c, X, y0 + y, CW, 1, '#e8e0cc');
      if (t >= 22) {
        const pc = this.painting(D), n = Math.min(7, Math.floor((t - 22) / 12) + 1);
        for (let i = 0; i < n; i++) {
          const k = i < n - 1 || t >= 106 ? 1 : dEase(((t - 22) % 12 + 1) / 11), r0 = Math.floor(i * CH / 7) - 1, r1 = Math.ceil((i + 1) * CH / 7) + 1;
          for (let y = Math.max(0, r0); y < Math.min(CH, r1); y++) {
            const wob = ((y * 5 + i * 3) % 4) - 1, w = Math.max(0, Math.min(CW, Math.round(k * (CW + 4)) + wob));
            if (!w) continue;
            const sx = i % 2 ? CW - w : 0;
            c.drawImage(pc, sx, y, w, 1, X + sx, y0 + y, w, 1);
            if (k < 1) px(c, X + (i % 2 ? CW - w : w - 1), y0 + y, R[D.cols[i % 7]].m);   // borde de pintura fresca
          }
        }
      }
      // el marco dorado que crece alrededor
      if (t >= 106) {
        const m = Math.min(4, Math.floor((t - 106) / 2) + 1), G = ['#c8901e', '#ffd34a', '#fff08c', '#ffd34a'];
        for (let i = 0; i < m; i++) { c.strokeStyle = i === m - 1 ? OUTLINE : G[i]; c.lineWidth = 1; c.strokeRect(X - 1.5 - i, y0 - 1.5 - i, CW + 3 + i * 2, CH + 3 + i * 2); }
        if (m >= 4) for (const [cx, cy] of [[X - 4, y0 - 4], [X + CW + 3, y0 - 4], [X - 4, y0 + CH + 3], [X + CW + 3, y0 + CH + 3]]) {
          rect(c, cx - 2, cy - 2, 5, 5, OUTLINE); rect(c, cx - 1, cy - 1, 3, 3, '#ffd34a'); px(c, cx, cy, '#fff8c8');
        }
        const sp = (t >> 2) % 4;                                          // destellos en el marco
        px(c, X - 3 + sp * Math.round(CW / 3), y0 - 4, '#ffffff'); px(c, X + CW + 2, y0 + 4 + sp * 9, '#ffffff');
      }
      // la escalera de tijera del pintor (si el lienzo es alto)
      const L = Math.round(this.lift(D, t));
      if (L > 2) {
        const lx = Math.round(D.a.x), top = gy - L, W0 = '#8a5a2e', W1 = '#c8904e';
        pline(c, lx - 7, gy, lx - 3, top, 2, W0); pline(c, lx + 7, gy, lx + 3, top, 2, W0);
        for (let y = gy - 6; y > top + 2; y -= 7) { const k = (gy - y) / L, hw = Math.round(7 - k * 4); rect(c, lx - hw, y, hw * 2 + 1, 1, W1); }
        rect(c, lx - 5, top - 1, 11, 2, W1); rect(c, lx - 5, top + 1, 11, 1, W0);
      }
      // grietas antes de estallar
      if (t >= 136) {
        const k = Math.min(1, (t - 136) / 12), cx = X + CW / 2, cy = y0 + CH / 2;
        for (let i = 0; i < 5; i++) {
          const ang = i * 1.3 + 0.4, L = k * (10 + i * 3);
          pline(c, Math.round(cx), Math.round(cy), Math.round(cx + Math.cos(ang) * L), Math.round(cy + Math.sin(ang) * L), 1, OUTLINE);
        }
      }
      return;
    }
    if (layer !== 'front') return;
    // foco sobre la obra mientras la enmarca
    if (t >= 112 && t < 150) {
      const al = Math.min(1, (t - 112) / 8) * 0.16, cx = Math.round(D.vx);
      withAlpha(c, al, () => { for (let y = gy - 140; y < gy; y++) { const k = (y - (gy - 140)) / 140, hw = Math.round(6 + k * 28); rect(c, cx - hw, y, hw * 2, 1, '#fff3c8'); } });
    }
    // la lluvia de colores
    for (const d of D.drops) {
      const r = R[d.c % 7], x = Math.round(d.x), y = Math.round(d.y);
      rect(c, x - 1, y - 1, 3, 4, OUTLINE); rect(c, x, y, 1, 2, r.m); px(c, x, y - 1, r.l);
    }
  },
  text(tx, g, D, t) {
    if (t >= 108 && t < 152) tx.text('¡¡GALERÍA DE ARTE!!', W / 2, 36, 12, (t >> 3) % 2 ? '#ffd34a' : '#ffffff', 'center');
  },
  launch(D) { const a = D.a; a._ultBrush = 0; a._ultK = 0; a._ultStep = 0; return { lead: a, dir: D.side, h: { d: 32, b: 7.0, g: 2.4, ang: 58 } }; },
};

// ======================= TinyME · Constructor: OBRA EXPRÉS =======================
//  Martillazo. Si acierta: una grúa se alza y el Constructor levanta a toda velocidad un edificio
//  de bloques encima del rival (a su medida: cabe Coloso y cabe cualquier disfraz). Sube a la cima,
//  clava la bandera, baja, aprieta el detonador… y el edificio se le derrumba encima en una nube de polvo.
DUO_ANIMS['ult:tinyme_constructor'] = {
  name: 'OBRA EXPRÉS', len: 222,
  setup(g, D) {
    const a = D.a, v = D.v, P = D.plat || STAGE.main;
    D.side = sgn(v.x - a.x) || a.dir;
    const S = DUO_ANIMS['ult:tinyme_pintor'].sprite(D);                // lo que ocupa el rival de verdad (sombreros, alas, tamaño…)
    D.cols = Math.max(3, Math.ceil((Math.max(S.w, v.S.hw * 2) + 8) / 10));
    D.rows = Math.max(4, Math.ceil((Math.max(S.h, v.S.hh) + 6) / 8) + 1);
    D.BW = D.cols * 10; D.BH = D.rows * 8; D.N = D.cols * D.rows;
    const half = D.BW / 2 + 46;
    D.vx = Math.round(P.x2 - P.x1 > half * 2 ? clamp(v.x, P.x1 + half, P.x2 - half) : (P.x1 + P.x2) / 2);
    D.vx0 = v.x; D.vy0 = v.y; D.ax0 = a.x;
    D.debris = []; D.det = null; D.flag = 0; D.boom = 0; D.px1 = P.x1; D.px2 = P.x2;
    const z = Math.min(2, H * 0.78 / (D.BH + 56));                    // que quepan el edificio, la bandera y la grúa
    D.focus = { x: D.vx - D.side * 10, y: D.gy - (D.BH + 40) / 2 + 4, z };
  },
  // bloque i: fila, columna y cuándo se coloca (de abajo arriba, fila a fila, en zigzag)
  block(D, i) {
    const r = Math.floor(i / D.cols), k = i % D.cols, c = r % 2 ? D.cols - 1 - k : k;
    const kind = r === 0 && c === (D.cols >> 1) ? 2 : r > 0 && r < D.rows - 1 && r % 2 === 1 && c % 2 === 1 && c < D.cols - 1 ? 1 : 0;   // puerta abajo, ventanas en fila
    return { r, c, kind, x: D.vx - D.BW / 2 + c * 10, y: D.gy - (r + 1) * 8, at: 28 + Math.floor(i * 78 / D.N) };
  },
  // dónde está el Constructor
  pos(D, t) {
    const s = D.side, gy = D.gy, inP = x => clamp(x, D.px1 + 5, D.px2 - 5);       // siempre con los pies en la plataforma
    const bx = inP(D.vx - s * (D.BW / 2 + 12)), top = gy - D.BH, fx = D.vx - s * Math.max(4, D.BW / 2 - 9), far = inP(D.vx - s * (D.BW / 2 + 40));
    const arc = (x0, y0, x1, y1, k, h) => ({ x: dLerp(x0, x1, k), y: dLerp(y0, y1, k) - Math.sin(k * Math.PI) * h });
    if (t < 14) return { x: dLerp(D.ax0, bx, dEase(t / 14)), y: gy };
    if (t < 108) return { x: bx, y: gy };
    if (t < 124) return Object.assign(arc(bx, gy, fx, top, (t - 108) / 16, 22), { air: 1 });
    if (t < 142) return { x: fx, y: top };
    if (t < 160) return Object.assign(arc(fx, top, far, gy, (t - 142) / 18, 16), { air: 1 });
    return { x: far, y: gy };
  },
  step(g, D, t) {
    const a = D.a, v = D.v, gy = D.gy, s = D.side, P = this.pos(D, t);
    // el rival: aturdido en su sitio; el edificio lo va tapando
    if (t < 14) duoPlace(v, dLerp(D.vx0, D.vx, dEase(t / 12)), dLerp(D.vy0, gy, dEase(t / 12)), -s);
    else duoPlace(v, D.vx, gy, -s);
    duoStand(v, 'hitstun');
    D.hideV = t >= 106 && t < 190;
    // el Constructor
    duoPlace(a, P.x, P.y, s);
    if (t < 14) duoPose(a, 'rubyUlt', 'rec', t / 14);
    else if (t < 108) { a._ultK = ((t - 14) >> 3) % 2; duoPose(a, 'ultHammer', 'act'); if ((t - 14) % 8 === 4 && t < 104) { Sfx.clank(); const hx = a.x + s * 13; for (let i = 0; i < 3; i++) g.fx.push({ kind: 'part', ptype: 'spark', x: hx, y: gy - 8, vx: s * (0.3 + i * 0.4), vy: -1.2 + i * 0.5, t: 0, life: 12, size: 1, col: i % 2 ? '#ffffff' : '#fff08c' }); } }
    else if (t < 124 || (t >= 142 && t < 160)) duoPose(a, 'ultJump', 'act');
    else if (t < 142) { a._ultK = t >= 128 ? 1 : 0; duoPose(a, 'ultFlag', 'act'); }
    else if (t < 166) { duoStand(a); a.animT = 0; }
    else if (t < 196) { a._ultK = t >= 172 ? 1 : 0; duoPose(a, 'ultPush', 'act'); }
    else { duoStand(a, 'win'); a.animT = t - 196; }
    // sonidos de la obra
    if (t === 14) { Sfx.creak(1); g.shake = Math.max(g.shake, 2); }
    for (let i = 0; i < D.N; i++) { const B = this.block(D, i); if (B.at + 3 === t && i % 2 === 0) Sfx.brick(); }
    if (t === 106) { Sfx.frame(); g.shake = Math.max(g.shake, 3); }
    if (t === 108 || t === 142) Sfx.whoosh();
    if (t === 124 || t === 160) { Sfx.land(); g.burst(a.x, a.y, 4, 'dust'); }
    if (t === 128) { D.flag = 1; Sfx.clank(); Sfx.lunarChime(); }
    if (t === 166) { D.det = { x: clamp(a.x + s * 9, D.px1 + 4, D.px2 - 4) }; Sfx.pickup(); }
    if (t === 172 || t === 178 || t === 184) Sfx.beep();
    if (t === 190) {                                                     // ¡se derrumba!
      D.boom = 1; D.flash = 9; g.shake = 18; v.flash = 6;
      Sfx.boom(); Sfx.smashStone(); Sfx.brk(); Sfx.hit(18);
      for (let i = 0; i < D.N; i++) {
        const B = this.block(D, i), h = Math.imul(i + 7, 2654435761) >>> 0, cx = B.x + 5 - D.vx;
        D.debris.push({ x: B.x, y: B.y, vx: cx * 0.07 + ((h % 21) - 10) * 0.06, vy: -1.2 - (h >> 8) % 30 * 0.06 - B.r * 0.12, kind: B.kind, rest: 0 });
      }
      for (let i = 0; i < 4; i++) g.burst(D.vx + (i - 1.5) * D.BW / 3, gy, 6, 'smoke');
      duoRadial(g, D.vx, gy - D.BH / 2, 22, ['#c8553a', '#9a9cb0', '#ffd34a', '#ffffff'], 3);
    }
    for (const d of D.debris) {
      if (d.rest) continue;
      d.x += d.vx; d.y += d.vy; d.vy += 0.28;
      if (d.y > gy - 8 && d.x + 5 > D.px1 && d.x + 5 < D.px2 && d.y < gy) { d.y = gy - 8; if (Math.abs(d.vy) > 1.2) { d.vy *= -0.3; d.vx *= 0.6; } else { d.vy = 0; d.vx = 0; d.rest = 1; } }
    }
  },
  draw(c, g, D, layer) {
    const t = D.t - D.pre, gy = D.gy, s = D.side, art = CHARACTERS.tinyme_constructor.art, Y = art.YEL;
    const blockOff = (B) => t < B.at ? -1 : Math.max(0, B.at + 4 - t) * 4;
    if (layer === 'back') {
      // la grúa: se alza detrás del edificio, y el gancho trae cada bloque
      if (t < 12 || t >= 206) return;
      const al = t >= 190 ? Math.max(0, 1 - (t - 190) / 16) : 1;
      withAlpha(c, al, () => {
        const cx = Math.round(D.vx + s * (D.BW / 2 + 20)), topY = Math.round(gy - D.BH - 28), grow = Math.min(1, (t - 12) / 12), ty = Math.round(dLerp(gy, topY, dEase(grow)));
        const bot = cx > D.px1 + 3 && cx < D.px2 - 3 ? gy : H + 60;       // fuera de la plataforma: baja hasta el suelo de abajo
        for (let y = ty; y < bot; y++) {                                  // la torre de celosía
          rect(c, cx - 4, y, 1, 1, OUTLINE); rect(c, cx + 4, y, 1, 1, OUTLINE); px(c, cx - 3, y, Y.d); px(c, cx + 3, y, Y.d);
          const k = (y - ty) % 8; if (k === 0) rect(c, cx - 3, y, 7, 1, Y.m); else px(c, cx - 3 + Math.round(k * 6 / 8), y, Y.m);
        }
        if (grow < 1) return;
        const jx = Math.round(D.vx - s * (D.BW / 2 + 4));                // la pluma, por encima del edificio
        const x0 = Math.min(jx, cx + s * 18), x1 = Math.max(jx, cx + s * 18);
        rect(c, x0, topY - 1, x1 - x0 + 1, 4, OUTLINE); rect(c, x0, topY, x1 - x0 + 1, 2, Y.m); rect(c, x0, topY, x1 - x0 + 1, 1, Y.l);
        for (let x = x0 + 2; x < x1; x += 4) px(c, x, topY + 2, Y.d);
        rect(c, cx + s * 12 - 4, topY + 2, 9, 7, OUTLINE); rect(c, cx + s * 12 - 3, topY + 3, 7, 5, '#5d6080');   // contrapeso
        rect(c, cx - 5, topY - 8, 11, 8, OUTLINE); rect(c, cx - 4, topY - 7, 9, 6, Y.d); rect(c, cx - 3, topY - 6, 4, 3, '#7ac0f0');   // cabina
        if ((t >> 3) % 2) px(c, cx, topY - 10, '#ff4a4a');
        // el gancho, sobre el bloque que toca
        let hx = D.vx, hy = topY + 14;
        for (let i = 0; i < D.N; i++) { const B = this.block(D, i); if (t >= B.at - 3 && t < B.at + 4) { hx = B.x + 5; hy = B.y - 2 + Math.round(blockOff(B) > 0 ? -blockOff(B) : 0); break; } }
        if (t >= 106) hy = topY + 8;
        hx = Math.round(hx); hy = Math.round(Math.max(topY + 5, hy));
        rect(c, hx - 2, topY + 2, 5, 2, OUTLINE); rect(c, hx, topY + 3, 1, hy - topY - 3, '#3a3a52');
        rect(c, hx - 1, hy - 1, 3, 3, STEEL_D); px(c, hx + 1, hy + 2, STEEL_D);
      });
      return;
    }
    if (layer !== 'front') return;
    // el edificio (los bloques que ya están puestos)
    if (!D.boom) {
      for (let i = 0; i < D.N; i++) {
        const B = this.block(D, i), off = blockOff(B); if (off < 0) continue;
        art.drawBlock(c, B.x, B.y - off, 10, 8, B.kind);
      }
      // andamio a los lados del edificio
      if (t >= 30) {
        const h = Math.min(D.BH, Math.round((t - 30) * D.BH / 70)), x0 = Math.round(D.vx - D.BW / 2) - 4, x1 = Math.round(D.vx + D.BW / 2) + 2;
        for (const x of [x0, x1]) { rect(c, x, gy - h, 2, h, '#5d6080'); rect(c, x, gy - h, 1, h, '#a8aec8'); }
        for (let y = gy - 16; y > gy - h; y -= 16) for (const x of [x0 - 3, x1 - 2]) { rect(c, x, y, 7, 2, '#8a5a2e'); rect(c, x, y, 7, 1, '#c8904e'); }
      }
      // remate: losa de hormigón en la cima
      if (t >= 106) { const x0 = Math.round(D.vx - D.BW / 2) - 2; rect(c, x0, gy - D.BH - 3, D.BW + 4, 4, OUTLINE); rect(c, x0 + 1, gy - D.BH - 2, D.BW + 2, 2, '#c8ccd8'); rect(c, x0 + 1, gy - D.BH - 2, D.BW + 2, 1, '#eef0f8'); }
      if (D.flag) art.drawFlag(c, D.vx + s * 3, gy - D.BH - 3, t, -s);
      // el cable del detonador hasta la base del edificio
      if (D.det) {
        const x0 = Math.round(D.det.x), x1 = Math.round(D.vx - s * D.BW / 2);
        for (let x = Math.min(x0, x1); x <= Math.max(x0, x1); x++) px(c, x, gy - 1 - (((x >> 2) % 2) ? 1 : 0), '#e8343c');
        for (let i = 0; i < 3; i++) { const bx = Math.round(D.vx - s * (D.BW / 2 - 2 - i * Math.max(6, D.BW / 3))); rect(c, bx - 1, gy - 5, 3, 5, OUTLINE); px(c, bx, gy - 4, '#e8343c'); if (t >= 172 && (t >> 2) % 2) px(c, bx, gy - 6, '#ffd34a'); }   // cargas (dinamita)
      }
    }
    if (D.det) art.drawDetonator(c, D.det.x, gy, t >= 172);
    // en una plataforma estrecha no hay sitio al lado del edificio: el Constructor se ve delante
    const a = D.a; if (!D.boom && Math.abs(a.x - D.vx) < D.BW / 2 + 5 && Math.abs(a.y - gy) < 2) renderFighter(c, a, t);
    // escombros y la nube de polvo
    if (D.boom) {
      const k = t - 190, al = k < 24 ? 1 : Math.max(0, 1 - (k - 24) / 8);
      withAlpha(c, al, () => { for (const d of D.debris) art.drawBlock(c, d.x, d.y, 10, 8, d.kind); });
      if (k < 44) {                                                    // nube de polvo: bocanadas redondas con luz y sombra
        const fade = k < 18 ? 1 : Math.max(0, 1 - (k - 18) / 26);
        withAlpha(c, fade, () => {
          for (let i = 0; i < 20; i++) {
            const h = Math.imul(i + 3, 2654435761) >>> 0, side = i % 2 ? 1 : -1, row = (i >> 1) % 4;
            const r = Math.round(2 + Math.min(5, k * 0.32) + (h % 3) - (row >> 1));
            const x = Math.round(D.vx + side * ((h >> 4) % (D.BW / 2 + 4) + k * 0.6 * (1 + row * 0.3)));
            const y = Math.round(gy - 4 - row * D.BH / 4 - k * 0.35 * (row + 1) + ((h >> 9) % 5));
            dustPuff(c, x, y, r);
          }
        });
      }
    }
  },
  text(tx, g, D, t) {
    if (t >= 128 && t < 172) tx.text('¡¡OBRA EXPRÉS!!', W / 2, 36, 12, (t >> 3) % 2 ? '#ffd34a' : '#ffffff', 'center');
    const n = t >= 190 ? '¡BUM!' : t >= 184 ? '1…' : t >= 178 ? '2…' : t >= 172 ? '3…' : null;
    if (n && t < 204) tx.text(n, W / 2, 46, 16, t >= 190 ? '#ffd34a' : '#ffffff', 'center');
  },
  launch(D) { const a = D.a; a._ultK = 0; return { lead: a, dir: D.side, h: { d: 33, b: 7.0, g: 2.4, ang: 72 } }; },
};
const STEEL_D = '#5d6080';
// una bocanada de polvo (pixel art: contorno suave, luz arriba a la izquierda, sombra abajo)
function dustPuff(c, x, y, r) {
  for (let dy = -r; dy <= r; dy++) { const w = Math.round(Math.sqrt(r * r - dy * dy)); rect(c, x - w - 1, y + dy, w * 2 + 3, 1, '#7a6e62'); }
  for (let dy = -r + 1; dy <= r - 1; dy++) {
    const w = Math.round(Math.sqrt((r - 1) * (r - 1) - dy * dy));
    rect(c, x - w, y + dy, w * 2 + 1, 1, dy > r * 0.35 ? '#a89c8c' : '#cfc4b4');
    if (dy < -r * 0.2) rect(c, x - w, y + dy, Math.max(1, w), 1, '#ece4d6');
  }
}

// ======================= TinyME · Rockero: CONCIERTO FINAL =======================
//  Guitarrazo. Si acierta: la música de la arena se calla de golpe, se apaga todo, se encienden
//  reflectores, suben dos torres de altavoces y el Rockero toca un solo que lanza ondas contra el rival;
//  remata con un salto y el último acorde, y termina de rodillas con la guitarra en alto.
//  (El solo son efectos de sonido: respetan el volumen de efectos y llegan a los invitados en línea.)
DUO_ANIMS['ult:tinyme_rockero'] = {
  name: 'CONCIERTO FINAL', len: 236,
  MEL: [0, 2, 3, 4, 5, 4, 3, 5, 6, 7, 8, 7, 6, 8, 9, 10, 9, 8, 9, 10],       // el solo (grados de la pentatónica de mi menor)
  PENTA: [0, 3, 5, 7, 10, 12, 15, 17, 19, 22, 24],
  setup(g, D) {
    const a = D.a, v = D.v, P = D.plat || STAGE.main;
    D.side = sgn(v.x - a.x) || a.dir;
    const s = D.side, wide = P.x2 - P.x1 > 120;
    D.vx = Math.round(wide ? clamp(v.x, P.x1 + 50, P.x2 - 50) : (P.x1 + P.x2) / 2 + s * 18);
    D.ax = Math.round(clamp(D.vx - s * 38, P.x1 + 5, P.x2 - 5));
    D.vx0 = v.x; D.vy0 = v.y; D.ax0 = a.x; D.px1 = P.x1; D.px2 = P.x2;
    D.sp = [Math.round(D.ax - s * 30), Math.round(D.vx + s * 34)];            // las dos torres de altavoces
    D.waves = []; D.notes = []; D.dark = 0; D.hush = 1;
    D.focus = { x: (D.ax + D.vx) / 2, y: D.gy - 44, z: 1.75 };
  },
  step(g, D, t) {
    const a = D.a, v = D.v, gy = D.gy, s = D.side, art = CHARACTERS.tinyme_rockero.art;
    D.dark = t < 6 ? t / 6 : t >= 196 ? Math.max(0, 1 - (t - 196) / 20) : 1;
    D.hush = t < 200 ? 1 : 0;                                                  // la arena calla… y vuelve
    // el rival: aturdido; el solo lo va empujando y el último acorde lo echa atrás
    let vx = D.vx;
    if (t < 10) vx = dLerp(D.vx0, D.vx, dEase(t / 10));
    else if (t < 166) vx = D.vx + s * Math.min(8, Math.max(0, t - 50) * 0.08) + (D.jolt && t - D.jolt < 3 ? s * 2 : 0);
    else vx = D.vx + s * (8 + 20 * dEase(Math.min(1, (t - 166) / 14)));
    vx = clamp(vx, D.px1 + 4, D.px2 - 4);
    duoPlace(v, vx, t < 10 ? dLerp(D.vy0, gy, dEase(t / 10)) : gy, -s); duoStand(v, 'hitstun');
    // el Rockero
    if (t < 10) { duoPlace(a, dLerp(D.ax0, D.ax, dEase(t / 10)), gy, s); duoPose(a, 'rubyUlt', 'rec', t / 10); }
    else if (t < 50) { duoPlace(a, D.ax, gy, s); duoStand(a); a.animT = t; }
    else if (t < 150) { duoPlace(a, D.ax, gy, s); a._ultK = t < 84 ? 0 : t < 118 ? 1 : 2; a._ultS = (t >> 1) % 2; duoPose(a, 'ultSolo', 'act'); }
    else if (t < 166) { const k = (t - 150) / 16; duoPlace(a, D.ax + s * 10 * k, gy - Math.sin(k * Math.PI) * 36, s); duoPose(a, 'ultJump', 'act'); }
    else { duoPlace(a, D.ax + s * 10, gy, s); a._ultK = (t >> 4) % 2; duoPose(a, 'ultKneel', 'act'); }
    // luces y altavoces
    if (t === 0) Sfx.powerDown();
    if (t === 10 || t === 18) Sfx.spotOn();
    if (t === 26) { Sfx.slam(); g.shake = Math.max(g.shake, 3); }
    if (t === 44) Sfx.feedback();
    // EL SOLO: una nota cada 5 frames; ondas desde la guitarra y desde los altavoces
    if (t >= 50 && t < 150) {
      if ((t - 50) % 5 === 0) {
        const i = (t - 50) / 5, m = this.PENTA[this.MEL[i]], last = i === this.MEL.length - 1;
        Sfx.gtrNote(329.6 * Math.pow(2, m / 12), last ? 0.45 : i % 4 === 3 ? 0.22 : 0.13);
      }
      const gx = a.x + s * 8, gyy = gy - 16;
      if ((t - 50) % 10 === 0) D.waves.push({ x: gx, y: gyy, s, t0: t, col: (t >> 3) % 2 ? art.NEON.c : art.NEON.p, to: v.x });
      if ((t - 50) % 15 === 0) for (const [k, x] of D.sp.entries()) { const ss = sgn(v.x - x) || s; D.waves.push({ x: x + ss * 8, y: gy - 26, s: ss, t0: t, col: art.NEON.y, to: v.x, big: 1 }); }
      if ((t - 50) % 6 === 0) D.notes.push({ x: gx, y: gyy - 8, vx: s * (0.2 + ((t * 7) % 5) * 0.08), vy: -0.7 - ((t * 3) % 4) * 0.12, t0: t, col: [art.NEON.c, art.NEON.p, art.NEON.y][(t / 6 | 0) % 3] });
    }
    for (const w of D.waves) if (!w.hit && Math.abs(w.x + w.s * (t - w.t0) * 4 - w.to) < 4) {   // la onda llega: ¡zas!
      w.hit = 1; D.jolt = t;
      if (w.big) { Sfx.hit(5); g.shake = Math.max(g.shake, 2); v.flash = 2; }
      duoRadial(g, v.x, v.y - v.S.hh * 0.5, 5, [w.col, '#ffffff'], 1.6, 'spark', 14);
    }
    D.waves = D.waves.filter(w => t - w.t0 < 40);
    for (const n of D.notes) { n.x += n.vx; n.y += n.vy; n.vy *= 0.985; }
    D.notes = D.notes.filter(n => t - n.t0 < 46);
    if (t === 150) Sfx.whoosh();
    if (t === 166) {                                                          // ¡EL ÚLTIMO ACORDE!
      D.flash = 9; g.shake = 16; v.flash = 6; D.chordT = t;
      Sfx.powerChord(2, 73.4); Sfx.boom(); Sfx.crowd();
      duoRadial(g, a.x + s * 10, gy - 18, 28, [art.NEON.y, art.NEON.c, art.NEON.p, '#ffffff'], 3.2);
      for (let i = 0; i < 4; i++) g.burst(a.x + s * (10 + i * 8), gy, 3, 'dust');
    }
    if (t === 182 || t === 206) Sfx.crowd();
  },
  draw(c, g, D, layer) {
    const t = D.t - D.pre, gy = D.gy, s = D.side, art = CHARACTERS.tinyme_rockero.art, N = art.NEON;
    if (layer === 'back') {
      // se apaga todo
      if (D.dark > 0) rect(c, -W, -H, W * 3, H * 3, '#04030a', 0.84 * D.dark);
      // reflectores
      const spot = (x, col, a) => withAlpha(c, a, () => {
        const top = gy - 170, x0 = Math.round(x + s * 30);
        for (let y = top; y < gy; y += 1) { const k = (y - top) / (gy - top), w = 2 + k * 15, xx = dLerp(x0, x, k); rect(c, Math.round(xx - w), y, Math.round(w * 2), 1, col, 0.16); }
        for (let dy = -3; dy <= 3; dy++) { const w = Math.round(18 * Math.sqrt(1 - (dy / 3.5) ** 2)); rect(c, Math.round(x - w), gy + dy - 1, w * 2, 1, col, 0.22); }
      });
      const cols = [N.p, N.c, N.y, '#ff6a9a'], party = t >= 166 && t < 200;
      if (t >= 10 && t < 214) spot(D.a.x, party ? cols[(t >> 3) % 4] : '#fff4d0', Math.min(1, (t - 10) / 3) * (t >= 196 ? 1 - (t - 196) / 18 : 1));
      if (t >= 18 && t < 214) spot(D.v.x, party ? cols[((t >> 3) + 2) % 4] : '#d0f0ff', Math.min(1, (t - 18) / 3) * (t >= 196 ? 1 - (t - 196) / 18 : 1));
      // las torres de altavoces suben del suelo
      if (t >= 26 && t < 216) {
        const up = dEase(Math.min(1, (t - 26) / 18)), al = t >= 196 ? Math.max(0, 1 - (t - 196) / 18) : 1;
        const pump = t >= 50 && t < 170 && (t - 50) % 15 < 4 ? 1 : t >= 166 && t < 172 ? 1 : 0;
        for (const x of D.sp) withAlpha(c, al, () => {
          c.save(); c.beginPath(); c.rect(x - 30, gy - 200, 60, 200); c.clip();
          const off = Math.round((1 - up) * 64), onP = x > D.px1 + 2 && x < D.px2 - 2;
          if (!onP) { rect(c, x - 2, gy, 4, H, '#1a1a26'); }
          art.drawAmp(c, x, gy + off, pump, t, 2); art.drawAmp(c, x, gy - 29 + off, pump, t + 7, 2);
          c.restore();
        });
      }
      return;
    }
    if (layer !== 'front') return;
    // las ondas del solo
    for (const w of D.waves) {
      const k = t - w.t0, r = k * 4, maxR = Math.abs(w.to - w.x) + 6; if (r > maxR || r < 2) continue;
      art.soundArc(c, w.x, w.y, r, w.s, OUTLINE, 0.5, w.big ? 0.6 : 0.45);
      art.soundArc(c, w.x, w.y, r - 0.6, w.s, w.col, 1 - r / (maxR + 10), w.big ? 0.6 : 0.45);
    }
    for (const n of D.notes) art.drawNote(c, n.x, n.y, n.col, Math.min(1, (46 - (t - n.t0)) / 12));
    // el último acorde: anillos enormes
    if (D.chordT && t - D.chordT < 24) {
      const k = t - D.chordT;
      for (let i = 0; i < 3; i++) { const r = 6 + k * 5 - i * 8; if (r > 2) for (const ss of [-1, 1]) art.soundArc(c, D.a.x + s * 10, gy - 16, r, ss, [N.y, N.c, N.p][i], 1 - k / 24, 1.2); }
      if (k < 6) art.drawBolt(c, D.a.x + s * 10 - 3, gy - 64, 3);
    }
  },
  text(tx, g, D, t) {
    if (t >= 50 && t < 150) tx.text('¡¡CONCIERTO FINAL!!', W / 2, 36, 12, (t >> 3) % 2 ? '#ffd34a' : '#ffffff', 'center');
    if (t >= 170 && t < 206) tx.text('¡GRACIAS, ARENA!', W / 2, 46, 14, (t >> 2) % 2 ? '#5af0ff' : '#ffffff', 'center');
  },
  launch(D) { const a = D.a; a._ultK = a._ultS = 0; D.hush = 0; return { lead: a, dir: D.side, h: { d: 32, b: 7.2, g: 2.4, ang: 48 } }; },
};
