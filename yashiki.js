// 屋敷（やしき）— the mansion of the story's 密命 (stealth mission).
// A multi-floor maze of rooms on a 12m grid: 地下 (cellar/jail), 一階, 二階, 三階 (the lord's rooms), stairs between them,
// a three-floor-high 吹き抜け (atrium) with beams, sliding doors (襖), hidden rotating doors (どんでん返し) and hiding places
// (箪笥・押入れ・床下・掛け軸の裏・机の下・屏風の陰). Everything is built from boxes through ctx (see buildYashiki in index.html).
// YashikiMap.build(ctx, {seed, kind:'mitsu'|'ansatsu'|'kyushutsu', lv}) → info (spawn, guards, hides, doors, nav …)
(function () {
  'use strict';
  const C = 12, NX = 7, NZ = 5, Y = [0, 6, 14.5, 23], H = [5.5, 8, 8, 7], DW = 4, T = 0.36, TAU = Math.PI * 2;
  const DIRS = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  const cx = i => (i - (NX - 1) / 2) * C, cz = j => (j - (NZ - 1) / 2) * C;
  const K = (f, i, j) => f + ',' + i + ',' + j;
  const EK = (f, i, j, di, dj) => di + dj < 0 ? f + ':' + (i + di) + ',' + (j + dj) + ':' + (di ? 'x' : 'z') : f + ':' + i + ',' + j + ':' + (di ? 'x' : 'z');
  const DH = f => Math.min(H[f] - 1.4, 4.6);
  function foot(f, i, j) {
    if (i < 0 || j < 0 || i >= NX || j >= NZ) return false;
    return f === 0 ? i >= 2 && i <= 4 && j >= 1 && j <= 3 : f === 1 ? true : f === 2 ? i >= 1 && i <= 5 && j >= 1 && j <= 3 : f === 3 ? i >= 2 && i <= 4 && j === 1 : false;
  }
  const makeRng = s => { s |= 0; return () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };

  function build(ctx, opt) {
    const seed = opt.seed | 0, kind = opt.kind || 'mitsu', lv = opt.lv || 0;
    for (let tries = 0; tries < 200; tries++) {
      const L = plan(makeRng(seed + tries * 7919), kind, lv);
      if (L) return make(ctx, L, makeRng(seed + 77 + tries), kind, lv);
    }
    throw new Error('屋敷を作れなかった');
  }

  // ---- the plan: stairs, holes, special rooms, the maze of doors
  function plan(R, kind, lv) {
    const pick = a => a[Math.floor(R() * a.length)];
    const voids = [new Set(), new Set(), new Set(), new Set()], isVoid = (f, i, j) => voids[f].has(i + ',' + j);
    const ATR = [3, 2]; voids[2].add('3,2');                        // the atrium: a hole in the second floor
    const start = [pick([0, 1, 5, 6]), NZ - 1];                       // the back door (勝手口), on the south side
    const stairs = [], used = new Set([K(1, start[0], start[1])]);
    const stairOK = (f, i, j, di, dj) => {
      const ai = i - di, aj = j - dj, bi = i + di, bj = j + dj;
      return foot(f, i, j) && foot(f + 1, i, j) && foot(f, ai, aj) && foot(f + 1, bi, bj) && !isVoid(f, i, j) && !isVoid(f, ai, aj) && !isVoid(f + 1, i, j) && !isVoid(f + 1, bi, bj)
        && !used.has(K(f, i, j)) && !used.has(K(f, ai, aj)) && !used.has(K(f + 1, bi, bj)) && !(f === 1 && ai === start[0] && aj === start[1]);
    };
    const addStair = (f, filt) => {
      const c = [];
      for (let i = 0; i < NX; i++) for (let j = 0; j < NZ; j++) for (const [di, dj] of DIRS) if (stairOK(f, i, j, di, dj) && (!filt || filt(i, j, di, dj))) c.push([i, j, di, dj]);
      if (!c.length) return false;
      const [i, j, di, dj] = pick(c), s = { f, i, j, di, dj };
      stairs.push(s); voids[f + 1].add(i + ',' + j); used.add(K(f, i, j)); used.add(K(f, i - di, j - dj)); used.add(K(f + 1, i + di, j + dj));
      return true;
    };
    if (!addStair(0, (i, j) => !(i === ATR[0] && j === ATR[1]))) return null;
    if (!addStair(1, (i, j) => i === 1)) return null;
    if (!addStair(1, (i, j) => i === 5)) return null;
    if (!addStair(2, i => i !== 3)) return null;
    const stairAt = (f, i, j) => stairs.find(s => s.f === f && s.i === i && s.j === j);
    // special rooms
    const cells = f => { const o = []; for (let i = 0; i < NX; i++) for (let j = 0; j < NZ; j++) if (foot(f, i, j) && !isVoid(f, i, j)) o.push([i, j]); return o; };
    const free = (f, i, j) => !used.has(K(f, i, j)) && !stairAt(f, i, j) && !(f === 1 && i === ATR[0] && j === ATR[1]);
    const secret = [];
    // a secret room on the second floor (the 密書 lies there in 密書 missions) and one on the first floor (koban)
    const edgeCells = f => cells(f).filter(([i, j]) => free(f, i, j) && DIRS.some(([di, dj]) => !foot(f, i + di, j + dj)));
    const s2 = edgeCells(2).filter(([i, j]) => i === 1 || i === 5), s1 = edgeCells(1).filter(([i, j]) => Math.abs(i - start[0]) + Math.abs(j - start[1]) > 2);
    if (!s2.length || !s1.length) return null;
    const sec2 = pick(s2), sec1 = pick(s1); secret.push([2, ...sec2], [1, ...sec1]); used.add(K(2, ...sec2)); used.add(K(1, ...sec1));
    // the lord's room: the third-floor cell farthest from the stair hole
    const s3 = stairs.find(s => s.f === 2), f3 = cells(3).filter(([i, j]) => free(3, i, j)).sort((a, b) => Math.abs(b[0] - s3.i) - Math.abs(a[0] - s3.i));
    if (!f3.length) return null;
    const lord = f3[0]; used.add(K(3, ...lord));
    const s0 = stairs.find(s => s.f === 0), f0 = cells(0).filter(([i, j]) => free(0, i, j)).sort((a, b) => (Math.abs(b[0] - s0.i) + Math.abs(b[1] - s0.j)) - (Math.abs(a[0] - s0.i) + Math.abs(a[1] - s0.j)));
    if (!f0.length) return null;
    const jail = f0[0]; used.add(K(0, ...jail));
    const kr = cells(2).filter(([i, j]) => free(2, i, j) && !(i === sec2[0] && j === sec2[1]));
    if (!kr.length) return null;
    const kura = pick(kr); used.add(K(2, ...kura));
    // 大広間: a 2×2 hall without inner walls on the first floor; 坪庭: a small open-sky garden in a one-storey part
    const great = [];
    { const c = []; for (let i = 0; i < NX - 1; i++) for (let j = 0; j < NZ - 1; j++) { const q = [[i, j], [i + 1, j], [i, j + 1], [i + 1, j + 1]]; if (q.every(([a, b]) => foot(1, a, b) && !isVoid(1, a, b) && free(1, a, b) && !(a === start[0] && b === start[1]))) c.push(q); }
      if (c.length) { const q = pick(c); for (const [a, b] of q) { great.push([a, b]); used.add(K(1, a, b)); } } }
    const isGreat = (i, j) => great.some(c => c[0] === i && c[1] === j);
    let niwa = null;
    { const c = cells(1).filter(([i, j]) => free(1, i, j) && !foot(2, i, j) && !(i === start[0] && j === start[1]) && !isGreat(i, j)); if (c.length) { niwa = pick(c); used.add(K(1, ...niwa)); } }
    // the maze, floor by floor: a random spanning tree (doors) + a few loops; stairs hang on their A side
    const edges = new Map(), isSec = (f, i, j) => secret.some(s => s[0] === f && s[1] === i && s[2] === j);
    for (let f = 0; f < 4; f++) {
      const set = cells(f).filter(([i, j]) => !stairAt(f, i, j) && !isSec(f, i, j)), inSet = (i, j) => set.some(c => c[0] === i && c[1] === j);
      if (!set.length) continue;
      const seen = new Set(), st = [pick(set)]; seen.add(st[0] + '');
      while (st.length) {
        const [i, j] = st[st.length - 1], nb = DIRS.map(([di, dj]) => [i + di, j + dj, di, dj]).filter(([a, b]) => inSet(a, b) && !seen.has(a + ',' + b));
        if (!nb.length) { st.pop(); continue; }
        const [a, b, di, dj] = pick(nb); seen.add(a + ',' + b); st.push([a, b]);
        const u = R(); edges.set(EK(f, i, j, di, dj), f === 0 ? (u < .4 ? 'open' : 'door') : u < .38 ? 'open' : u < .78 ? 'fusuma' : 'door');
      }
      if (seen.size !== set.length) { if (typeof DEBUGY !== 'undefined') DEBUGY.push(f); return null; }
      for (const [i, j] of set) for (const [di, dj] of [[1, 0], [0, 1]]) {
        const k = EK(f, i, j, di, dj); if (edges.has(k) || !inSet(i + di, j + dj)) continue;
        const u = R(); if (u < .62) edges.set(k, f === 0 ? 'door' : u < .25 ? 'open' : u < .5 ? 'fusuma' : 'door');
      }
      for (const s of stairs) if (s.f === f) edges.set(EK(f, s.i, s.j, -s.di, -s.dj), 'door');
      if (f === 1) for (const [i, j] of set) for (const [di, dj] of DIRS) {
        if (isGreat(i, j) && isGreat(i + di, j + dj)) edges.set(EK(f, i, j, di, dj), 'hall');
        else if (niwa && i === niwa[0] && j === niwa[1] && inSet(i + di, j + dj)) edges.set(EK(f, i, j, di, dj), 'open');
      }
    }
    // the start room opens wide; secret rooms get a どんでん返し toward a maze cell
    const dons = [];
    for (const [f, i, j] of secret) {
      const c = DIRS.filter(([di, dj]) => foot(f, i + di, j + dj) && !isVoid(f, i + di, j + dj) && !stairAt(f, i + di, j + dj) && !isSec(f, i + di, j + dj));
      if (!c.length) return null;
      const [di, dj] = pick(c); edges.set(EK(f, i, j, di, dj), 'donden'); dons.push({ f, i, j, di, dj });
    }
    // and one more hidden door: a shortcut between two rooms of the first floor
    {
      const c = [];
      for (const [i, j] of cells(1)) for (const [di, dj] of [[1, 0], [0, 1]]) {
        const a = [i + di, j + dj]; if (!foot(1, ...a) || isVoid(1, ...a) || stairAt(1, i, j) || stairAt(1, ...a) || isSec(1, i, j) || isSec(1, ...a)) continue;
        if (!edges.has(EK(1, i, j, di, dj))) c.push([i, j, di, dj]);
      }
      if (c.length) { const [i, j, di, dj] = pick(c); edges.set(EK(1, i, j, di, dj), 'donden'); dons.push({ f: 1, i, j, di, dj, short: true }); }
    }
    const cageQ = [pick([-1, 1]), pick([-1, 1])];
    return { great, isGreat, niwa, cageQ, voids, isVoid, stairs, stairAt, edges, secret, isSec, start, lord, jail, kura, ATR, dons, sec2, sec1 };
  }

  // ---- building it
  function make(ctx, L, R, kind, lv) {
    const B = ctx.B, M = (x0, x1, y0, y1, z0, z1, m) => B(x0, x1, y0, y1, z0, z1, m, { nc: true });
    const pick = a => a[Math.floor(R() * a.length)];
    const info = { C, NX, NZ, Y, H, hides: [], dons: [], fusuma: [], lamps: [], coins: [], guards: [], rooms: [], kind, stairs: L.stairs, start: L.start };
    const type = new Map();   // room type per cell
    const isStairCell = (f, i, j) => !!L.stairAt(f, i, j);
    for (let f = 0; f < 4; f++) for (let i = 0; i < NX; i++) for (let j = 0; j < NZ; j++) {
      if (!foot(f, i, j)) continue; const k = K(f, i, j);
      let t = f === 0 ? 'cellar' : f === 3 ? 'wa' : R() < .42 ? 'roka' : 'wa';
      if (f === 1 && i === L.start[0] && j === L.start[1]) t = 'doma';
      if (f === 1 && i === L.ATR[0] && j === L.ATR[1]) t = 'hall';
      if (f === 1 && L.isGreat(i, j)) t = 'great';
      if (f === 1 && L.niwa && i === L.niwa[0] && j === L.niwa[1]) t = 'niwa';
      if (isStairCell(f, i, j)) t = f === 0 ? 'cellar' : 'roka';
      if (L.isSec(f, i, j)) t = 'secret';
      if (f === 3 && i === L.lord[0] && j === L.lord[1]) t = 'lord';
      if (f === 0 && i === L.jail[0] && j === L.jail[1]) t = 'jail';
      if (f === 2 && i === L.kura[0] && j === L.kura[1]) t = 'kura';
      if (L.isVoid(f, i, j)) t = 'void';
      type.set(k, t); if (t !== 'void') info.rooms.push({ f, i, j, t, x: cx(i), z: cz(j) });
    }
    const TY = (f, i, j) => type.get(K(f, i, j));
    const wallMat = f => f === 0 ? 'ystone' : 'yplaster';
    const floorMat = t => t === 'wa' || t === 'lord' || t === 'great' ? 'ytatami' : t === 'doma' || t === 'niwa' ? 'ydirt' : t === 'cellar' || t === 'jail' ? 'ystone' : 'yfloor';
    // floors and ceilings
    for (let f = 0; f < 4; f++) for (let i = 0; i < NX; i++) for (let j = 0; j < NZ; j++) {
      if (!foot(f, i, j)) continue; const t = TY(f, i, j), x0 = cx(i) - C / 2, x1 = cx(i) + C / 2, z0 = cz(j) - C / 2, z1 = cz(j) + C / 2;
      if (t !== 'void') {
        B(x0, x1, f === 0 ? -1 : Y[f] - .5, Y[f], z0, z1, floorMat(t));
        if (t === 'wa' || t === 'lord' || t === 'great') M(x0 + .2, x1 - .2, Y[f], Y[f] + .03, z0 + .2, z1 - .2, 'ytatami');
      }
      const top = Y[f] + H[f], up = foot(f + 1, i, j);
      if (t === 'niwa') continue;
      if (!up) B(x0, x1, top, top + .7, z0, z1, f === 0 ? 'ystone' : t === 'lord' ? 'ygoldc' : 'yceil');
      else if (!L.isVoid(f + 1, i, j)) M(x0, x1, top - .04, top, z0, z1, f === 0 ? 'ystone' : 'yceil');
      // ceiling joists (竿縁) for wooden ceilings
      if (f > 0 && (!up || !L.isVoid(f + 1, i, j))) for (let k = -2; k <= 2; k++) M(cx(i) + k * 2.4 - .06, cx(i) + k * 2.4 + .06, top - .16, top - .04, z0, z1, 'ydark');
    }
    // pillars at every grid corner that touches a room
    for (let f = 0; f < 4; f++) for (let i = 0; i <= NX; i++) for (let j = 0; j <= NZ; j++) {
      const touch = [[i - 1, j - 1], [i, j - 1], [i - 1, j], [i, j]].filter(([a, b]) => foot(f, a, b));
      if (!touch.length) continue;
      if (f === 1 && touch.length === 4 && touch.every(([a, b]) => L.isGreat(a, b))) continue;
      const x = cx(i) - C / 2, z = cz(j) - C / 2;
      B(x - .3, x + .3, Y[f], Y[f] + H[f], z - .3, z + .3, f === 0 ? 'ystone' : 'ydark');
    }
    // walls, doors, rails
    const seg = (f, ax, pos, a0, a1, y0, y1, m, nc) => {
      if (a1 - a0 < .01 || y1 - y0 < .01) return;
      if (ax === 'x') B(pos - T / 2, pos + T / 2, y0, y1, a0, a1, m, nc ? { nc: true } : undefined); else B(a0, a1, y0, y1, pos - T / 2, pos + T / 2, m, nc ? { nc: true } : undefined);
    };
    // decoration on the face of a wall that looks into a room of type t (side = +1/-1 along the wall's normal)
    const face = (f, ax, pos, a0, a1, side, t, y1) => {
      if (a1 - a0 < .3 || t === 'void') return;
      const o = pos + side * (T / 2 + .03), y = Y[f];
      const P = (u0, u1, v0, v1, m, d = .05) => ax === 'x' ? M(Math.min(o, o + side * d), Math.max(o, o + side * d), v0, v1, u0, u1, m) : M(u0, u1, v0, v1, Math.min(o, o + side * d), Math.max(o, o + side * d), m);
      if (t === 'cellar' || t === 'jail') { P(a0, a1, y, y + .6, 'ydark', .06); return; }
      const nh = Math.min(y1, y + 4.1);
      if (t === 'niwa') { P(a0, a1, y, y + .4, 'ystone', .1); return; }
      if (t === 'wa' || t === 'lord' || t === 'secret' || t === 'great') { P(a0 + .1, a1 - .1, y + .05, nh - .25, t === 'lord' || t === 'great' ? 'ygold' : t === 'secret' ? 'yfusuma2' : 'yfusuma');
        for (let u = a0 + 2; u < a1 - .5; u += 2) P(u - .04, u + .04, y + .05, nh - .25, 'ydark', .07); }
      else P(a0, a1, y, y + 1.1, 'yfloor', .06);                          // 腰板
      P(a0, a1, nh - .25, nh, 'ydark', .12);                               // 長押
      if (y1 > nh + 1.4 && f > 0) P(a0, a1, y1 - .35, y1 - .15, 'ydark', .08);   // 回り縁
    };
    const did = new Set();
    for (let f = 0; f < 4; f++) for (let i = 0; i < NX; i++) for (let j = 0; j < NZ; j++) {
      if (!foot(f, i, j)) continue;
      for (const [di, dj] of DIRS) {
        const ni = i + di, nj = j + dj, inner = foot(f, ni, nj), ek = EK(f, i, j, di, dj);
        if (did.has(ek)) continue; did.add(ek);
        const ax = di ? 'x' : 'z', pos = di ? cx(i) + di * C / 2 : cz(j) + dj * C / 2, mid = di ? cz(j) : cx(i), a0 = mid - C / 2 + .3, a1 = mid + C / 2 - .3;
        const y0 = Y[f], y1 = Y[f] + H[f], tA = TY(f, i, j), tB = inner ? TY(f, ni, nj) : null, vA = tA === 'void', vB = tB === 'void';
        // which side is (i,j): normal of the wall points from (i,j) toward the neighbour → (i,j) side = -(di+dj)
        const sA = -(di + dj), sB = di + dj;
        let et;
        if (!inner) et = vA ? 'outerv' : 'outer';
        else if (vA && vB) et = 'none';
        else if (vA || vB) {
          const hole = vA ? [i, j] : [ni, nj], other = vA ? [ni, nj] : [i, j], s = L.stairs.find(s => s.f === f - 1 && s.i === hole[0] && s.j === hole[1]);
          et = s && s.i + s.di === other[0] && s.j + s.dj === other[1] ? 'stairtop' : 'rail';
        } else et = L.edges.get(ek) || 'wall';
        const m = wallMat(f), dh = DH(f);
        if (et === 'none' || et === 'hall') continue;
        if (et === 'rail') {
          seg(f, ax, pos, a0, a1, y0, y0 + 1.05, 'ydark'); seg(f, ax, pos, a0, a1, y0 + 1.05, y0 + 1.2, 'ylacq', true);
          continue;
        }
        if (et === 'outer' || et === 'outerv' || et === 'wall') {
          seg(f, ax, pos, a0, a1, y0, y1, m);
          if (!vA) face(f, ax, pos, a0, a1, sA, tA, y1); if (inner && !vB) face(f, ax, pos, a0, a1, sB, tB, y1);
          if (et !== 'wall' && f > 0) {                                     // windows: glowing shoji with a lattice (moonlight outside)
            const side = sA, o = pos + side * (T / 2 + .05);
            for (const u of [mid - 3.6, mid + 3.6]) {
              const wy0 = y0 + (f === 3 ? 2.2 : 1.9), wy1 = wy0 + 1.7;
              if (ax === 'x') { M(Math.min(o, o + side * .04), Math.max(o, o + side * .04), wy0, wy1, u - 1.3, u + 1.3, 'yshoji'); for (let q = -1; q <= 1; q += .5) M(Math.min(o, o + side * .09), Math.max(o, o + side * .09), wy0, wy1, u + q * 1.25 - .03, u + q * 1.25 + .03, 'ydark'); M(Math.min(o, o + side * .09), Math.max(o, o + side * .09), (wy0 + wy1) / 2 - .03, (wy0 + wy1) / 2 + .03, u - 1.3, u + 1.3, 'ydark'); }
              else { M(u - 1.3, u + 1.3, wy0, wy1, Math.min(o, o + side * .04), Math.max(o, o + side * .04), 'yshoji'); for (let q = -1; q <= 1; q += .5) M(u + q * 1.25 - .03, u + q * 1.25 + .03, wy0, wy1, Math.min(o, o + side * .09), Math.max(o, o + side * .09), 'ydark'); M(u - 1.3, u + 1.3, (wy0 + wy1) / 2 - .03, (wy0 + wy1) / 2 + .03, Math.min(o, o + side * .09), Math.max(o, o + side * .09), 'ydark'); }
            }
          }
          continue;
        }
        if (et === 'open') continue;                                         // a wide opening: its beam is built below
        // door-like: walls on both sides of a 4m opening, a lintel with a 欄間 (transom)
        const dw = et === 'donden' ? 2.2 : DW, dhh = et === 'donden' ? 3.2 : dh;
        seg(f, ax, pos, a0, mid - dw / 2, y0, y1, m); seg(f, ax, pos, mid + dw / 2, a1, y0, y1, m);
        seg(f, ax, pos, mid - dw / 2, mid + dw / 2, y0 + dhh, y1, m);
        for (const [s, t] of [[sA, tA], [sB, tB]]) if (t && t !== 'void') { face(f, ax, pos, a0, mid - dw / 2, s, t, y1); face(f, ax, pos, mid + dw / 2, a1, s, t, y1); }
        if (et === 'donden') {
          const p = di ? [pos, y0, mid] : [mid, y0, pos], n = di ? [di, 0, 0] : [0, 0, dj];
          // the panel looks like the wall around it (the 長押 runs over it); a 掛け軸 hangs on the room side of secret rooms' doors
          info.dons.push({ p, ax, w: dw, h: dhh, f, a: [p[0] - n[0] * 1.6, y0, p[2] - n[2] * 1.6], b: [p[0] + n[0] * 1.6, y0, p[2] + n[2] * 1.6], tA, tB, short: !!L.dons.find(d => d.f === f && ((d.i === i && d.j === j) || (d.i === ni && d.j === nj)) && d.short) });
          continue;
        }
        // frame posts and the transom
        for (const s of [-1, 1]) { const u = mid + s * (dw / 2 + .1); if (ax === 'x') M(pos - T / 2 - .08, pos + T / 2 + .08, y0, y0 + dhh, u - .14, u + .14, 'ydark'); else M(u - .14, u + .14, y0, y0 + dhh, pos - T / 2 - .08, pos + T / 2 + .08, 'ydark'); }
        if (ax === 'x') M(pos - T / 2 - .1, pos + T / 2 + .1, y0 + dhh, y0 + dhh + .28, mid - dw / 2 - .2, mid + dw / 2 + .2, 'ydark'); else M(mid - dw / 2 - .2, mid + dw / 2 + .2, y0 + dhh, y0 + dhh + .28, pos - T / 2 - .1, pos + T / 2 + .1, 'ydark');
        if (f > 0 && y1 - y0 - dhh > 2) { const ry0 = y0 + dhh + .45, ry1 = Math.min(y1 - .5, ry0 + 1.1);
          if (ax === 'x') M(pos - .06, pos + .06, ry0, ry1, mid - dw / 2, mid + dw / 2, 'ylattice'); else M(mid - dw / 2, mid + dw / 2, ry0, ry1, pos - .06, pos + .06, 'ylattice'); }
        if (et === 'fusuma') info.fusuma.push({ p: di ? [pos, y0, mid] : [mid, y0, pos], ax, w: dw, h: dhh, f, lord: tA === 'lord' || tB === 'lord' });
      }
    }
    // the wide openings were deferred: a beam across the whole span
    for (const [ek, et] of L.edges) {
      if (et !== 'open') continue;
      const [fs, ij, a] = ek.split(':'), f = +fs, [i, j] = ij.split(',').map(Number), di = a === 'x' ? 1 : 0, dj = 1 - di;
      const pos = di ? cx(i) + C / 2 : cz(j) + C / 2, mid = di ? cz(j) : cx(i), y1 = Y[f] + H[f], by = Y[f] + DH(f) + .6;
      seg(f, di ? 'x' : 'z', pos, mid - C / 2 + .3, mid + C / 2 - .3, by, y1, wallMat(f));
      if (di) M(pos - .3, pos + .3, by - .3, by, mid - C / 2 + .3, mid + C / 2 - .3, 'ydark'); else M(mid - C / 2 + .3, mid + C / 2 - .3, by - .3, by, pos - .3, pos + .3, 'ydark');
    }
    // stairs: 0.5m steps along the cell, from the A edge up to the B edge
    for (const s of L.stairs) {
      const f = s.f, rise = Y[f + 1] - Y[f], n = Math.round(rise / .5), tr = C / n, x = cx(s.i), z = cz(s.j);
      for (let k = 0; k < n; k++) {
        const u0 = -C / 2 + k * tr, u1 = u0 + tr + (k === n - 1 ? .01 : 0), yt = Y[f] + (k + 1) * rise / n;
        if (s.di) { const a = x + s.di * u0, b = x + s.di * u1; B(Math.min(a, b), Math.max(a, b), Y[f], yt, z - DW / 2, z + DW / 2, 'yfloor'); }
        else { const a = z + s.dj * u0, b = z + s.dj * u1; B(x - DW / 2, x + DW / 2, Y[f], yt, Math.min(a, b), Math.max(a, b), 'yfloor'); }
      }
      // stringers and a handrail on both sides
      for (const sd of [-1, 1]) {
        for (let k = 0; k < n; k += 2) {
          const u = -C / 2 + (k + 1) * tr, yt = Y[f] + (k + 1) * rise / n;
          if (s.di) M(x + s.di * u - .08, x + s.di * u + .08, yt, yt + 1.1, z + sd * (DW / 2 + .1) - .06, z + sd * (DW / 2 + .1) + .06, 'ydark');
          else M(x + sd * (DW / 2 + .1) - .06, x + sd * (DW / 2 + .1) + .06, yt, yt + 1.1, z + s.dj * u - .08, z + s.dj * u + .08, 'ydark');
        }
      }
    }
    // ---- rooms: furniture, hiding places, lamps
    const occ = new Map();
    const quads = [[-1, -1], [1, -1], [-1, 1], [1, 1]];
    const wallOn = (f, i, j, di, dj) => { const k = EK(f, i, j, di, dj), ni = i + di, nj = j + dj; if (!foot(f, ni, nj)) return true; if (L.isVoid(f, ni, nj)) return false; const e = L.edges.get(k); return !e || e === 'wall'; };
    const hide = h => { info.hides.push(h); return h; };
    // put a thing against the wall of quadrant q: returns the spot {x,z,yaw} (yaw faces into the room) or null
    const slot = (f, i, j, q, dep) => {
      const x = cx(i), z = cz(j), opts = [];
      if (wallOn(f, i, j, q[0], 0)) opts.push({ x: x + q[0] * (C / 2 - .5 - dep / 2), z: z + q[1] * 3.8, yaw: Math.atan2(-q[0], 0), ax: 'x' });
      if (wallOn(f, i, j, 0, q[1])) opts.push({ x: x + q[0] * 3.8, z: z + q[1] * (C / 2 - .5 - dep / 2), yaw: Math.atan2(0, -q[1]), ax: 'z' });
      return opts.length ? pick(opts) : null;
    };
    const rot = (s, u, v) => { const fx = Math.sin(s.yaw), fz = Math.cos(s.yaw); return [s.x + fx * v + fz * u, s.z + fz * v - fx * u]; }; // u: sideways, v: forward (into the room)
    const boxAt = (s, y, w, h, d, m, nc) => { const hw = s.ax === 'x' ? d / 2 : w / 2, hd = s.ax === 'x' ? w / 2 : d / 2; B(s.x - hw, s.x + hw, y, y + h, s.z - hd, s.z + hd, m, nc ? { nc: true } : undefined); };
    const boxOff = (s, u, v, y, w, h, d, m) => { const [px, pz] = rot(s, u, v), hw = s.ax === 'x' ? d / 2 : w / 2, hd = s.ax === 'x' ? w / 2 : d / 2; M(px - hw, px + hw, y, y + h, pz - hd, pz + hd, m); };
    const ITEMS = {
      tansu(f, s) {   // 箪笥: hide inside, look out through the gap of the doors
        const y = Y[f]; boxAt(s, y, 1.9, 2.5, 1, 'ylacq');
        for (let r = 0; r < 4; r++) boxOff(s, 0, .52, y + .35 + r * .55, 1.7, .04, .02, 'ydark');
        for (let r = 0; r < 4; r++) for (const u of [-.45, .45]) boxOff(s, u, .55, y + .5 + r * .55, .16, .06, .04, 'ymetal');
        const [ox, oz] = rot(s, 0, 1.6), [ex, ez] = rot(s, 0, .3);
        hide({ k: 'tansu', name: '箪笥', p: [s.x, y, s.z], eye: [ex, y + 1.55, ez], yaw: s.yaw, out: [ox, y, oz], f });
      },
      oshiire(f, s) { // 押入れ: a deep closet with sliding doors
        const y = Y[f]; boxAt(s, y, 3.4, 2.7, 1.1, 'yplaster'); boxOff(s, 0, .57, y + .05, 3.3, 2.55, .02, 'yfusuma'); boxOff(s, 0, .6, y + 1.25, 3.3, .07, .03, 'ydark'); boxOff(s, -.1, .61, y + .8, .06, .9, .03, 'ydark');
        const [ox, oz] = rot(s, 0, 1.7), [ex, ez] = rot(s, -.05, .35);
        hide({ k: 'oshiire', name: '押入れ', p: [s.x, y, s.z], eye: [ex, y + 1.4, ez], yaw: s.yaw, out: [ox, y, oz], f });
      },
      jiku(f, s) {    // 床の間 with a 掛け軸: there is a niche behind the scroll
        const y = Y[f]; boxAt(s, y, 3.6, .22, 1.1, 'ylacq'); boxOff(s, 0, -.5, y + 1.0, 1.2, 2.6, .05, 'yscroll'); boxOff(s, 0, -.47, y + 3.55, 1.35, .1, .08, 'ydark'); boxOff(s, 0, -.47, y + .95, 1.3, .1, .08, 'ydark');
        boxOff(s, 1.2, 0, y + .22, .32, .55, .32, 'yvase');
        const [ox, oz] = rot(s, 0, 1.4), [ex, ez] = rot(s, .45, -.35);
        hide({ k: 'jiku', name: '掛け軸の裏', p: [s.x, y + .22, s.z], eye: [ex, y + 1.6, ez], yaw: s.yaw, out: [ox, y, oz], f });
      },
      tsukue(f, s) {  // a big table with a cloth: hide under it (they see you if they come close in front)
        const y = Y[f], [tx, tz] = rot(s, 0, .9), t = { x: tx, z: tz, yaw: s.yaw, ax: s.ax };
        boxAt(t, y + .95, 2.6, .12, 1.4, 'ylacq'); boxOff(t, 0, .72, y + .3, 2.6, .7, .03, 'ycloth'); boxOff(t, -1.32, 0, y + .3, .03, .7, 1.4, 'ycloth');
        boxOff(t, 1.32, 0, y + .3, .03, .7, 1.4, 'ycloth'); for (const u of [-1.2, 1.2]) for (const v of [-.6, .6]) boxOff(t, u, v, y, .1, .95, .1, 'ydark');
        boxOff(t, -.6, 0, y + 1.07, .5, .06, .35, 'ypaper'); boxOff(t, .7, .1, y + 1.07, .08, .25, .08, 'ydark');
        const [ox, oz] = rot(t, 0, 1.8), [ex, ez] = rot(t, 0, .55);
        hide({ k: 'tsukue', name: '机の下', p: [tx, y, tz], eye: [ex, y + .55, ez], yaw: s.yaw, out: [ox, y, oz], f, exp: 3.2 });
      },
      byobu(f, s) {   // 屏風: six gold panels standing out from the wall; you can crouch behind
        const y = Y[f], [bx, bz] = rot(s, 0, 1.3);
        const b = { x: bx, z: bz, yaw: s.yaw, ax: s.ax }; boxAt(b, y, 3.6, 1.9, .12, 'ygold');
        const [ox, oz] = rot(s, 2.6, 1.6), [ex, ez] = rot(s, 1.9, .6);
        hide({ k: 'byobu', name: '屏風の陰', p: [s.x, y, s.z], eye: [ex, y + .9, ez], yaw: s.yaw, out: [ox, y, oz], f, exp: 2.6 });
      },
      yuka(f, s) {    // 床下: a tatami lifts; crawl under the floor (some hatches are linked)
        const y = Y[f], [hx, hz] = rot(s, 0, 1.2); M(hx - .55, hx + .55, y + .03, y + .05, hz - .95, hz + .95, 'yhatch');
        const [ox, oz] = rot(s, 0, 2.6);
        return hide({ k: 'yuka', name: '床下', p: [hx, y - .2, hz], eye: [hx, y + .12, hz], yaw: s.yaw, out: [ox, y, oz], f });
      },
      armor(f, s) { const y = Y[f]; boxAt(s, y, 1.4, .5, 1, 'ylacq'); boxOff(s, 0, 0, y + .5, .9, 1.1, .6, 'yarmor'); boxOff(s, 0, 0, y + 1.6, .55, .45, .5, 'yarmor'); boxOff(s, 0, .1, y + 2.0, .9, .12, .2, 'ygoldt'); },
      katana(f, s) { const y = Y[f]; boxAt(s, y, 1.6, .9, .6, 'ylacq'); for (let k = 0; k < 3; k++) boxOff(s, 0, .05, y + 1 + k * .25, 1.5, .06, .06, k ? 'ydark' : 'ylacqr'); },
      chest(f, s) { const y = Y[f]; boxAt(s, y, 2.2, 1.1, 1.1, 'ylacq'); boxOff(s, 0, .56, y + .75, .3, .2, .04, 'ymetal'); },
      shelf(f, s) { const y = Y[f]; boxAt(s, y, 2.6, 2.6, .8, 'yfloor'); for (let r = 0; r < 3; r++) for (let k = 0; k < 3; k++) boxOff(s, -.85 + k * .85, .1, y + .3 + r * .85, .6, .45, .5, R() < .5 ? 'ypaper' : 'yvase'); },
      bales(f, s) { const y = Y[f]; for (let k = 0; k < 3; k++) { const [px, pz] = rot(s, -1.1 + k * 1.1, 0); B(px - .5, px + .5, y, y + .9, pz - .45, pz + .45, 'ystraw'); } const [px, pz] = rot(s, -.55, 0); B(px - .5, px + .5, y + .9, y + 1.8, pz - .45, pz + .45, 'ystraw'); },
      barrel(f, s) { const y = Y[f]; for (let k = 0; k < 2; k++) { const [px, pz] = rot(s, -.7 + k * 1.4, 0); B(px - .55, px + .55, y, y + 1.3, pz - .55, pz + .55, 'yfloor'); M(px - .58, px + .58, y + .25, y + .33, pz - .58, pz + .58, 'ydark'); M(px - .58, px + .58, y + .95, y + 1.03, pz - .58, pz + .58, 'ydark'); } },
      kamado(f, s) { const y = Y[f]; boxAt(s, y, 3, 1.1, 1.3, 'ydirtw'); boxOff(s, -.7, 0, y + 1.1, .8, .35, .8, 'ymetal'); boxOff(s, .7, 0, y + 1.1, .8, .35, .8, 'ymetal'); boxOff(s, -.7, .66, y + .2, .5, .5, .02, 'yfire'); const [lx, lz] = rot(s, 0, .9); info.lamps.push({ p: [lx, y + .6, lz], fire: true }); }
    };
    const lampAt = (f, x, z, big) => {
      const y = Y[f]; M(x - .28, x + .28, y, y + .14, z - .28, z + .28, 'ydark'); M(x - .25, x + .25, y + .14, y + 1.05, z - .25, z + .25, 'ypaperL');
      for (const u of [-.27, .27]) { M(x + u - .03, x + u + .03, y, y + 1.1, z - .27, z + .27, 'ydark'); }
      info.lamps.push({ p: [x, y + .7, z], andon: true, big: !!big });
    };
    const POOL = {
      wa: ['tansu', 'oshiire', 'jiku', 'tsukue', 'byobu', 'yuka', 'armor', 'katana', 'tansu', 'yuka'],
      roka: ['tansu', 'chest', 'yuka', 'katana', 'byobu', 'armor', 'shelf'],
      hall: ['byobu', 'armor', 'tsukue', 'yuka'], great: ['byobu', 'armor', 'jiku', 'tsukue', 'yuka', 'katana'], niwa: [], lord: ['jiku', 'byobu', 'armor', 'tsukue'],
      kura: ['shelf', 'chest', 'bales', 'barrel', 'tansu'], cellar: ['bales', 'barrel', 'chest', 'shelf'], jail: ['barrel'], doma: ['kamado', 'barrel', 'bales'], secret: ['jiku', 'chest']
    };
    const yukas = [];
    for (const r of info.rooms) {
      const { f, i, j, t } = r, stc = isStairCell(f, i, j);
      const used = new Set(), qs = quads.slice().sort(() => R() - .5), x = cx(i), z = cz(j);
      if (t === 'jail') used.add(L.cageQ + '');
      let nItems = t === 'jail' || t === 'niwa' || stc ? 0 : t === 'secret' ? 1 : 2 + (R() < .55 ? 1 : 0);
      for (const q of qs) {
        if (!nItems) break;
        if (used.has(q + '')) continue;
        const it = pick(POOL[t] || POOL.wa), dep = it === 'tsukue' || it === 'byobu' ? .3 : 1.1, s = slot(f, i, j, q, dep);
        if (!s) continue;
        const h = ITEMS[it](f, s); if (h && h.k === 'yuka') yukas.push(h);
        used.add(q + ''); nItems--;
      }
      // a lamp in a free corner (not every room: the dark rooms are where you hide)
      const fq = quads.find(q => !used.has(q + ''));
      if (fq && (t === 'lord' || t === 'hall' || t === 'doma' || t === 'secret' || t === 'jail' || t === 'great' || R() < .62) && !stc && t !== 'niwa') lampAt(f, x + fq[0] * 4.9, z + fq[1] * 4.9, t === 'lord');
      // irori (sunken hearth) in the middle of some tatami rooms: flat, so the walking lines stay free
      if ((t === 'wa' || t === 'doma') && R() < .3 && !stc) { const y = Y[f]; M(x - 1, x + 1, y, y + .08, z - 1, z + 1, 'ydark'); M(x - .8, x + .8, y + .02, y + .09, z - .8, z + .8, 'yash'); M(x - .25, x + .25, y + .09, y + .3, z - .25, z + .25, 'yfire'); M(x - .03, x + .03, y + .3, Y[f] + H[f], z - .03, z + .03, 'ydark'); M(x - .3, x + .3, y + 1.1, y + 1.55, z - .3, z + .3, 'ymetal'); info.lamps.push({ p: [x, y + .5, z], fire: true }); }
      occ.set(K(f, i, j), used);
    }
    // link 床下 hatches of the same floor in pairs (crawl from one to the other)
    for (let f = 1; f <= 3; f++) { const ys = yukas.filter(h => h.f === f).sort(() => R() - .5); for (let k = 0; k + 1 < ys.length; k += 2) { ys[k].link = ys[k + 1]; ys[k + 1].link = ys[k]; } }
    // the garden: gravel, a pine, rocks, a stone lantern (灯籠) under the night sky
    if (L.niwa) {
      const [i, j] = L.niwa, x = cx(i), z = cz(j), y = Y[1];
      M(x - 5.6, x + 5.6, y, y + .04, z - 5.6, z + 5.6, 'ygravel');
      const tx = x + 3.2, tz = z - 3.2; B(tx - .3, tx + .3, y, y + 4.2, tz - .3, tz + .3, 'ybark');
      for (const [ox, oy, oz, r] of [[0, 4.4, 0, 1.9], [1.1, 3.4, .6, 1.3], [-1, 3.7, -.5, 1.2], [.3, 5.4, .2, 1.1]]) M(tx + ox - r, tx + ox + r, y + oy - .45, y + oy + .45, tz + oz - r * .8, tz + oz + r * .8, 'ypine');
      for (const [ox, oz, w, h] of [[-3.5, 3, 1.6, .9], [-2.4, 3.8, .9, .6], [3.4, 3.6, 1.2, .7]]) B(x + ox - w / 2, x + ox + w / 2, y, y + h, z + oz - w * .4, z + oz + w * .4, 'yrock');
      const lx = x - 3.6, lz = z - 3.4; B(lx - .35, lx + .35, y, y + .9, lz - .35, lz + .35, 'yrock'); M(lx - .5, lx + .5, y + .9, y + 1.5, lz - .5, lz + .5, 'yrock'); M(lx - .3, lx + .3, y + 1.05, y + 1.35, lz - .3, lz + .3, 'ypaperL'); M(lx - .75, lx + .75, y + 1.5, y + 1.75, lz - .75, lz + .75, 'yrock');
      info.lamps.push({ p: [lx, y + 1.2, lz], andon: true }); info.niwa = [x, y, z];
    }
    // the atrium: beams across, a great hanging lantern
    {
      const [i, j] = L.ATR, x = cx(i), z = cz(j), y = Y[2] + .2;
      B(x - C / 2, x + C / 2, y, y + .6, z - .35, z + .35, 'ydark'); B(x - .35, x + .35, y + 3.6, y + 4.2, z - C / 2, z + C / 2, 'ydark');
      M(x - .05, x + .05, y + 4.2, Y[2] + H[2], z - .05, z + .05, 'ydark'); M(x - .8, x + .8, y - 2.6, y - .4, z - .8, z + .8, 'ypaperL'); M(x - .9, x + .9, y - .4, y - .2, z - .9, z + .9, 'ydark');
      info.lamps.push({ p: [x, y - 1.5, z], big: true, hang: true });
      info.coins.push([x + C / 2 - 1.5, y + .6 + 1, z]);
    }
    // jail (地下牢): wooden bars across half of the cell, the prisoner inside
    {
      const [i, j] = L.jail, q = L.cageQ, x = cx(i), z = cz(j), y = Y[0], e = C / 2 - .3, a = 2.2, X = x + q[0] * a, Z = z + q[1] * a;
      // bars along x = X (z from Z to the wall) and along z = Z (x from X to the wall); the barred door is in the z = Z line
      const z0 = Math.min(Z, z + q[1] * e), z1 = Math.max(Z, z + q[1] * e), x0 = Math.min(X, x + q[0] * e), x1 = Math.max(X, x + q[0] * e);
      for (let u = z0; u <= z1; u += .42) M(X - .07, X + .07, y, y + H[0], u - .07, u + .07, 'ydark');
      for (let u = x0; u <= x1; u += .42) M(u - .07, u + .07, y, y + H[0], Z - .07, Z + .07, 'ydark');
      B(X - .1, X + .1, y, y + H[0], z0, z1, 'none');
      const dc = (x0 + x1) / 2;
      B(x0, dc - .8, y, y + H[0], Z - .1, Z + .1, 'none'); B(dc + .8, x1, y, y + H[0], Z - .1, Z + .1, 'none'); B(dc - .8, dc + .8, y + 2.5, y + H[0], Z - .1, Z + .1, 'none');
      M(x0, x1, y + 2.5, y + 2.7, Z - .12, Z + .12, 'ydark'); M(X - .12, X + .12, y + 2.5, y + 2.7, z0, z1, 'ydark');
      info.cage = { p: [dc, y, (z0 + z1) / 2 + q[1] * .3], door: [dc, y, Z - q[1] * 1.2] };
      info.cageBox = [dc - .8, dc + .8, y, y + 2.5, Z - .1, Z + .1];
      M(dc - 1, dc + 1, y, y + .15, (z0 + z1) / 2 - .5, (z0 + z1) / 2 + .5, 'ystraw');
    }
    // secret rooms: the treasure / the 密書 on a lacquered stand, koban
    {
      const [i, j] = L.sec2, x = cx(i), z = cz(j), y = Y[2];
      B(x - 1, x + 1, y, y + .9, z - .6, z + .6, 'ylacqr'); info.scroll = [x, y + 1.25, z]; info.coins.push([x - 3, y + 1, z + 3]);
      const [i1, j1] = L.sec1, x1 = cx(i1), z1 = cz(j1); B(x1 - 1.1, x1 + 1.1, Y[1], Y[1] + 1, z1 - .7, z1 + .7, 'ylacq'); info.coins.push([x1, Y[1] + 1.6, z1]); info.coins.push([x1 + 3, Y[1] + 1, z1 - 3]);
    }
    // the key (救出): in the storehouse room
    { const [i, j] = L.kura, x = cx(i), z = cz(j); info.key = [x + 1.5, Y[2] + 1.1, z - 1.5]; B(x + .8, x + 2.2, Y[2], Y[2] + .8, z - 2.2, z - .8, 'ylacq'); }
    // the lord's room: a raised dais (上段) and a coffered gold ceiling
    { const [i, j] = L.lord, x = cx(i), z = cz(j), y = Y[3]; info.lordP = [x, y + .3, z - 2]; B(x - 4, x + 4, y, y + .3, z - 5.6, z - 1.4, 'ytatami'); M(x - 4.05, x + 4.05, y + .28, y + .32, z - 1.45, z - 1.35, 'ydark'); }
    // a koban on a high beam over the stairs, one in the cellar
    { const s = L.stairs.find(s => s.f === 1); const x = cx(s.i), z = cz(s.j); info.coins.push([x, Y[2] + 4.2, z]); if (s.di) B(x - .25, x + .25, Y[2] + 3.2, Y[2] + 3.6, z - C / 2, z + C / 2, 'ydark'); else B(x - C / 2, x + C / 2, Y[2] + 3.2, Y[2] + 3.6, z - .25, z + .25, 'ydark'); }
    { const c = info.rooms.filter(r => r.f === 0 && r.t === 'cellar'); if (c.length) { const r = pick(c); info.coins.push([r.x + 4.5, 1, r.z + 4.5]); } }
    // ---- nav graph: one node per room (the stair's node is at its foot), links through doors / openings / stairs
    const nodes = {};
    for (const r of info.rooms) {
      const st = L.stairAt(r.f, r.i, r.j);
      nodes[K(r.f, r.i, r.j)] = { p: st ? [cx(r.i) - st.di * (C / 2 - 1.2), Y[r.f], cz(r.j) - st.dj * (C / 2 - 1.2)] : [r.x, Y[r.f], r.z], n: [], f: r.f, t: r.t };
    }
    for (const [ek, et] of L.edges) {
      if (et === 'donden' || et === 'wall') continue;
      const [fs, ij, a] = ek.split(':'), [i, j] = ij.split(',').map(Number), A = K(+fs, i, j), Bk = a === 'x' ? K(+fs, i + 1, j) : K(+fs, i, j + 1);
      if (nodes[A] && nodes[Bk]) { nodes[A].n.push(Bk); nodes[Bk].n.push(A); }
    }
    for (const s of L.stairs) { const A = K(s.f, s.i, s.j), Bk = K(s.f + 1, s.i + s.di, s.j + s.dj); if (nodes[A] && nodes[Bk]) { nodes[A].n.push(Bk); nodes[Bk].n.push(A); } }
    const cellOf = (x, y, z) => {
      const i = Math.round(x / C + (NX - 1) / 2), j = Math.round(z / C + (NZ - 1) / 2);
      for (let f = 3; f >= 0; f--) {
        if (y < Y[f] - 1.6) continue;
        if (nodes[K(f, i, j)]) return K(f, i, j);
        if (L.isVoid(f, i, j) && f > 0 && L.stairAt(f - 1, i, j)) return K(f - 1, i, j);
      }
      return null;
    };
    const path = (a, b) => {
      if (a === b) return [a]; const prev = { [a]: null }, q = [a];
      while (q.length) { const u = q.shift(); for (const v of nodes[u].n) if (!(v in prev)) { prev[v] = u; if (v === b) { const o = [b]; let w = u; while (w) { o.unshift(w); w = prev[w]; } return o; } q.push(v); } }
      return null;
    };
    info.nav = { nodes, cellOf, path };
    const np = k => nodes[k].p.slice();
    // ---- start, exit
    const sk = K(1, ...L.start), sp = np(sk);
    info.spawn = [sp[0], Y[1] + .05, sp[2] + 3]; info.spawnYaw = Math.PI; info.exit = [sp[0], Y[1], sp[2] + 4.2];
    // the back door you came in by (a lit gap in the south wall)
    M(sp[0] - 1.6, sp[0] + 1.6, Y[1], Y[1] + 3.2, cz(L.start[1]) + C / 2 - .05, cz(L.start[1]) + C / 2 + .02, 'yexit');
    // ---- guards
    const far = (k, d) => { const p = path(sk, k); return !p || p.length > d; };
    const fl = f => Object.keys(nodes).filter(k => nodes[k].f === f && nodes[k].t !== 'secret');
    const TYP = f => { const u = R(); return lv >= 4 && u < .18 ? 'jonin' : lv >= 1 && u < .32 ? 'shino' : u < .55 + lv * .05 ? 'samu' : 'ashi'; };
    const patrol = (f, len) => {
      const ks = fl(f).filter(k => far(k, 2)); if (ks.length < 2) return null;
      let cur = pick(ks); const pts = [np(cur)];
      for (let s = 0; s < len; s++) { const nx = pick(ks); const p = path(cur, nx); if (!p) continue; for (const k of p.slice(1)) { if (nodes[k].f !== f) continue; const q = np(k); if (pts.length && pts[pts.length - 1][0] === q[0] && pts[pts.length - 1][2] === q[2]) continue; pts.push(q); } cur = nx; }
      return pts.length > 1 ? pts : null;
    };
    const nP = [1 + (lv >= 3 ? 1 : 0), 3 + Math.min(2, lv >> 1), 2 + (lv >= 2 ? 1 : 0), 1];
    for (let f = 0; f < 4; f++) for (let n = 0; n < nP[f]; n++) {
      const pts = patrol(f, 3 + Math.floor(R() * 3)); if (!pts) continue; const k0 = Math.floor(R() * pts.length);
      info.guards.push({ type: f === 3 ? 'samu' : TYP(f), x: pts[k0][0], y: pts[k0][1], z: pts[k0][2], path: pts, pi: k0 });
    }
    // posts: at the head of stairs, in front of the lord, the jailer
    for (const s of L.stairs) {
      if (s.f === 0 && R() < .5) continue;
      const tk = K(s.f + 1, s.i + s.di, s.j + s.dj), p = np(tk), yaw = Math.atan2(-s.di, -s.dj);
      if (!far(tk, 2)) continue;
      info.guards.push({ type: s.f === 2 ? 'samu' : TYP(s.f + 1), x: p[0] + s.di * 1.5 + (s.dj ? 2.5 : 0), y: p[1], z: p[2] + s.dj * 1.5 + (s.di ? 2.5 : 0), yaw, post: true });
    }
    { const [i, j] = L.jail, q = L.cageQ, x = cx(i), z = cz(j); info.guards.push({ type: 'ashi', x: x - q[0] * 3.5, y: Y[0], z: z - q[1] * 3.5, yaw: Math.atan2(q[0], q[1]), post: true }); }
    if (kind === 'ansatsu') {
      const [i, j] = L.lord, x = cx(i), z = cz(j);
      info.guards.push({ type: 'yaku', x, y: Y[3] + .3, z: z - 3, yaw: 0, post: true, target: true });
      info.guards.push({ type: lv >= 3 ? 'jonin' : 'samu', x: x - 3.5, y: Y[3], z: z + 1.5, yaw: 0, post: true });
      info.guards.push({ type: 'samu', x: x + 3.5, y: Y[3], z: z + 1.5, yaw: 0, post: true });
    }
    info.floorOf = y => y < Y[1] - 1.6 ? 0 : y < Y[2] - 1.6 ? 1 : y < Y[3] - 1.6 ? 2 : 3;
    info.foot = foot; info.isVoid = L.isVoid; info.typeAt = (f, i, j) => TY(f, i, j); info.edges = L.edges; info.cx = cx; info.cz = cz;
    return info;
  }

  window.YashikiMap = { build, C, NX, NZ, Y, H };
})();
