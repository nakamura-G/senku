// 浮島の山（天梯の試作）: 雲海から突き出た崖・浮島・櫓・吊り橋の山。継ぎ目なしで登り、頂上の城へ。
// SoraMap.build(ctx, {seed}) → info. ctx:
//   B(x0,x1,y0,y1,z0,z1,matKey,{hide})  当たり判定つきの箱（hide＝見えない）
//   geo(geometry, matKey)               見た目だけの形（世界座標で作って渡す）
//   art(object3D, x,y,z, ry, s)         art/*.js の形を置く
(function () {
  const T = window.THREE, TAU = Math.PI * 2;
  const rngOf = s => { s |= 0; return () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
  const L = 300, CLOUD = 0;

  // the rock under a floating island: an uneven cone pointing down (local: top at y=0)
  function underGeo(rx, rz, h, seed) {
    const R = rngOf(seed), seg = 14, rings = 6, P = [], U = [], I = [], wob = [];
    for (let i = 0; i < seg; i++) wob.push(.82 + R() * .3);
    for (let k = 0; k <= rings; k++) {
      const u = k / rings, f = Math.pow(1 - u, .75) * (k ? 1 : 1.02), y = -h * Math.pow(u, 1.05) - (k ? R() * h * .04 : 0);
      for (let i = 0; i <= seg; i++) {
        const a = i / seg * TAU, w = wob[i % seg] * (1 + (R() - .5) * .18 * (k ? 1 : 0));
        P.push(Math.cos(a) * rx * f * w, y, Math.sin(a) * rz * f * w); U.push(i / seg * (rx + rz) * 1.6 / 4, y / 4);
      }
    }
    for (let k = 0; k < rings; k++) for (let i = 0; i < seg; i++) { const a = k * (seg + 1) + i, b = a + seg + 1; I.push(a, a + 1, b, a + 1, b + 1, b); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals(); return g;
  }
  // a plank between two points (world), tilted along the line
  function plankGeo(a, b, w, th) {
    const d = new T.Vector3().subVectors(b, a), l = d.length(), g = new T.BoxGeometry(l + .05, th, w);
    const m = new T.Matrix4(), q = new T.Quaternion().setFromUnitVectors(new T.Vector3(1, 0, 0), d.clone().normalize());
    m.compose(a.clone().add(b).multiplyScalar(.5), q, new T.Vector3(1, 1, 1)); g.applyMatrix4(m); return g;
  }
  function ropeGeo(a, b, r) {
    const d = new T.Vector3().subVectors(b, a), l = d.length(), g = new T.CylinderGeometry(r, r, l, 5, 1, true);
    const q = new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), d.clone().normalize()), m = new T.Matrix4();
    m.compose(a.clone().add(b).multiplyScalar(.5), q, new T.Vector3(1, 1, 1)); g.applyMatrix4(m); return g;
  }

  function build(ctx, o = {}) {
    const R = rngOf((o.seed || 1) * 7919 + 13), A = window.ArtArch, N = window.ArtNature, K = window.ArtKit, ART = !!(A && N && K);
    const info = { L, cloudY: CLOUD, islands: [], camps: [], air: [], coins: [], fuda: [], falls: [], spawn: null, spawnYaw: Math.PI, castle: null, home: null };
    const B = ctx.B, put = (ob, x, y, z, ry = 0, s = 1) => ctx.art(ob, x, y, z, ry, s);
    const clear = []; // footprints already used on island tops (no trees there)
    const used = (x, z, r) => clear.some(c => Math.hypot(c[0] - x, c[1] - z) < c[2] + r);

    // an island: a top of 1–3 overlapping slabs (grass over rock) and a rock cone under it
    function island(x, y, z, s, opt = {}) {
      const th = opt.th || 3 + R() * 3, parts = opt.square ? [[0, 0, s, s]] : [[0, 0, s, s * (.75 + R() * .4)]];
      if (!opt.square) for (let i = 0, n = 1 + (R() * 2 | 0); i < n; i++) { const a = R() * TAU, d = s * (.25 + R() * .2); parts.push([Math.cos(a) * d, Math.sin(a) * d, s * (.5 + R() * .3), s * (.5 + R() * .3)]); }
      for (const [dx, dz, w, d] of parts) {
        const x0 = x + dx - w / 2, x1 = x + dx + w / 2, z0 = z + dz - d / 2, z1 = z + dz + d / 2;
        B(x0, x1, y - .7, y, z0, z1, 'grass'); B(x0 + .15, x1 - .15, y - th, y - .7, z0 + .15, z1 - .15, 'rock');
      }
      if (!opt.pillar) ctx.geo(underGeo(s * .62, s * .55, s * (1 + R() * .7) + th, R() * 1e6 | 0).translate(x, y - th + .4, z), 'rock');
      const isl = { x, y, z, s, parts: parts.map(p => [x + p[0], z + p[1], p[2], p[3]]) }; info.islands.push(isl);
      // a few rocks on the edges and trees in the middle
      if (ART && !opt.bare) {
        const nr = 1 + (R() * 3 | 0); for (let i = 0; i < nr; i++) { const a = R() * TAU; put(N.rock(R() * 999 | 0), x + Math.cos(a) * s * .42, y - .2, z + Math.sin(a) * s * .38, R() * TAU, .8 + R() * 1.2); }
        const nt = opt.trees != null ? opt.trees : (s > 12 ? 2 + (R() * 3 | 0) : R() < .6 ? 1 : 0);
        for (let i = 0; i < nt; i++) { const a = R() * TAU, d = s * (.15 + R() * .28), tx = x + Math.cos(a) * d, tz = z + Math.sin(a) * d; if (used(tx, tz, 2)) continue;
          const k = R(); put(k < .45 ? N.pine(R() * 999 | 0, { lod: 1 }) : N.broad(R() * 999 | 0, k < .8 ? 'maple' : 'green', { lod: 1 }), tx, y, tz, R() * TAU, k < .45 ? 1 + R() * .4 : .85 + R() * .35);
          ctx.B(tx - .35, tx + .35, y, y + 4, tz - .35, tz + .35, 'wood', { hide: true }); }
      }
      return isl;
    }
    // a tall cliff rising out of the clouds (a wall you can cling to all the way up)
    function cliff(x, z, w, d, top) {
      B(x - w / 2, x + w / 2, top - .7, top, z - d / 2, z + d / 2, 'grass'); B(x - w / 2 + .15, x + w / 2 - .15, CLOUD - 40, top - .7, z - d / 2 + .15, z + d / 2 - .15, 'rock');
      // steps of rock around it so the silhouette is not one box
      for (let i = 0; i < 4; i++) { const sx = (R() - .5) * w * .9, sz = (R() - .5) * d * .9, sw = w * (.35 + R() * .3), sd = d * (.35 + R() * .3), sy = top * (.25 + R() * .5);
        const side = R() < .5 ? [sx, (d / 2 + sd / 2 - 1) * (R() < .5 ? 1 : -1)] : [(w / 2 + sw / 2 - 1) * (R() < .5 ? 1 : -1), sz];
        B(x + side[0] - sw / 2, x + side[0] + sw / 2, CLOUD - 40, sy, z + side[1] - sd / 2, z + side[1] + sd / 2, 'rock'); B(x + side[0] - sw / 2, x + side[0] + sw / 2, sy, sy + .5, z + side[1] - sd / 2, z + side[1] + sd / 2, 'grass'); }
      const isl = { x, y: top, z, s: Math.min(w, d), parts: [[x, z, w, d]], cliff: true }; info.islands.push(isl);
      if (ART) { put(N.pine(R() * 999 | 0, { lod: 1 }), x + (R() - .5) * w * .4, top, z + (R() - .5) * d * .4, R() * TAU, 1.3); if (R() < .6) put(N.rock(R() * 999 | 0), x + (R() - .5) * w * .5, top - .2, z + (R() - .5) * d * .5, R() * TAU, 1.5); }
      if (R() < .55) info.falls.push({ x: x + (R() < .5 ? w / 2 + .2 : -w / 2 - .2), z, y: top - .4, h: top + 30, w: 3 + R() * 3, ax: 'x' });
      return isl;
    }
    // watchtower (櫓): four legs, a floor at h, a little roof. Returns the floor height.
    function yagura(x, y, z, h = 8) {
      for (const sx of [-1.6, 1.6]) for (const sz of [-1.6, 1.6]) B(x + sx - .2, x + sx + .2, y, y + h + 2.6, z + sz - .2, z + sz + .2, 'wood');
      B(x - 2.2, x + 2.2, y + h - .3, y + h, z - 2.2, z + 2.2, 'wood');
      for (const s of [-1, 1]) { B(x - 2.2, x + 2.2, y + h, y + h + 1, z + s * 2.1 - .08, z + s * 2.1 + .08, 'wood'); B(x + s * 2.1 - .08, x + s * 2.1 + .08, y + h, y + h + 1, z - 2.2, z + 2.2, 'wood'); }
      B(x - 2.8, x + 2.8, y + h + 2.6, y + h + 3, z - 2.8, z + 2.8, 'roof');
      for (let k = 1; k < 4; k++) B(x - 1.85, x - 1.35, y + k * h / 4 - .12, y + k * h / 4 + .12, z - 1.6, z + 1.6, 'wood'); // rungs to climb
      clear.push([x, z, 3]); return y + h;
    }
    function hut(x, y, z, ry) {
      const W = 9, D = 7, H = 4.2; clear.push([x, z, 7]);
      if (ART) put(A.house({ w: W, d: D, h: H, rh: 2.6, seed: R() * 99 | 0, wall: R() < .5 ? 'wood' : undefined }), x, y, z, ry);
      const sw = (ry % Math.PI) > .1, w = sw ? D : W, d = sw ? W : D;
      B(x - w / 2, x + w / 2, y, y + H + .3, z - d / 2, z + d / 2, 'plaster', { hide: ART });
      B(x - w / 2 - 1.4, x + w / 2 + 1.4, y + H + .35, y + H + .85, z - d / 2 - 1.4, z + d / 2 + 1.4, 'roof', { hide: ART });
      B(x - w / 4, x + w / 4, y + H + .85, y + H + 2.4, z - d / 4, z + d / 4, 'roof', { hide: ART });
    }
    // suspension bridge: small collision squares along the line (they step), planks and ropes for the look
    function bridge(a, b) {
      const d = new T.Vector3().subVectors(b, a), l = Math.hypot(d.x, d.z), n = Math.max(3, Math.ceil(l / 1.6)), sag = Math.min(3, l * .06), pts = [];
      for (let i = 0; i <= n; i++) { const u = i / n; pts.push(new T.Vector3(a.x + d.x * u, a.y + d.y * u - Math.sin(Math.PI * u) * sag, a.z + d.z * u)); }
      for (let i = 0; i < n; i++) { const p = pts[i], q = pts[i + 1], m = p.clone().add(q).multiplyScalar(.5); B(m.x - 1.1, m.x + 1.1, m.y - .35, m.y, m.z - 1.1, m.z + 1.1, 'wood', { hide: true });
        ctx.geo(plankGeo(p, q, 2.3, .18), 'wood'); }
      for (const s of [-1, 1]) { const nx = -d.z / l * 1.2 * s, nz = d.x / l * 1.2 * s;
        for (let i = 0; i < n; i++) { const p = pts[i].clone().add(new T.Vector3(nx, 1.05, nz)), q = pts[i + 1].clone().add(new T.Vector3(nx, 1.05, nz)); ctx.geo(ropeGeo(p, q, .05), 'rope'); if (i % 2 === 0) ctx.geo(ropeGeo(pts[i].clone().add(new T.Vector3(nx, 0, nz)), p, .04), 'rope'); } }
    }

    // ---- the route: from the shrine island in the south up to the castle in the north
    const S = { x: 0, y: 14, z: 232 }, C = { x: 0, y: 168, z: -214 };
    const n = 20, nodes = [], ph = R() * TAU, amp = 82 + R() * 25;
    for (let i = 0; i <= n; i++) { const u = i / n; nodes.push({ x: S.x + Math.sin(u * Math.PI * 2.6 + ph) * amp * Math.sin(Math.PI * u), y: S.y + (C.y - 22 - S.y) * Math.pow(u, 1.05) + (i && i < n ? (R() - .5) * 5 : 0), z: S.z + (C.z + 62 - S.z) * u }); }
    const campAt = [4, 8, 12, 16]; info.route = nodes;
    // start: the shrine island
    island(S.x, S.y, S.z, 34, { trees: 3 });
    info.spawn = [S.x, S.y + .05, S.z + 6]; info.home = [S.x, S.y, S.z - 4];
    if (ART) { put(A.torii(3, { H: 5, Wd: 5 }), S.x, S.y, S.z - 9, 0); for (const sx of [-6, 6]) put(A.nobori('clothR', 3), S.x + sx, S.y, S.z - 5, 0); }
    clear.push([S.x, S.z - 6, 8]);
    let prev = { x: S.x, y: S.y, z: S.z, s: 34 };
    for (let i = 1; i <= n; i++) {
      const p = nodes[i], camp = campAt.includes(i), top = i === n;
      const s = camp ? 30 + R() * 8 : top ? 26 : 11 + R() * 7;
      const isl = island(p.x, p.y, p.z, s, { trees: camp ? 3 : undefined });
      // a bridge where the next island is near and about level; otherwise you jump, glide or warp
      const dh = Math.abs(p.y - prev.y), gap = Math.hypot(p.x - prev.x, p.z - prev.z) - (s + prev.s) * .42;
      if (dh < 4.5 && gap > 4 && gap < 34 && R() < .75) {
        const dir = new T.Vector3(p.x - prev.x, 0, p.z - prev.z).normalize();
        const a = new T.Vector3(prev.x + dir.x * prev.s * .42, prev.y, prev.z + dir.z * prev.s * .42), b = new T.Vector3(p.x - dir.x * s * .42, p.y, p.z - dir.z * s * .42); bridge(a, b);
      }
      if (camp) {
        const k = campAt.indexOf(i), names = ['苔の砦', '紅葉の関', '滝見の陣', '雲隠れの砦'], ry = Math.atan2(S.x - p.x, S.z - p.z);
        hut(p.x - s * .18, p.y, p.z - s * .12, Math.round(ry / (Math.PI / 2)) * Math.PI / 2);
        const ty = yagura(p.x + s * .3, p.y, p.z + s * .25, 7 + k);
        if (ART) for (const sx of [-1, 1]) put(A.nobori('clothR', k + sx), p.x + sx * 3, p.y, p.z + s * .35, ry);
        const g = [], type = j => j === 0 && k >= 2 ? 'samu' : k >= 3 && j === 1 ? 'shino' : k >= 1 && j % 3 === 2 ? 'samu' : 'ashi';
        for (let j = 0; j < 3 + k; j++) { const a = j / (3 + k) * TAU + R(), d = s * (.15 + R() * .2); g.push({ type: type(j), x: p.x + Math.cos(a) * d, y: p.y, z: p.z + Math.sin(a) * d, yaw: R() * TAU, post: j % 2 === 0 }); }
        g.push({ type: 'yumi', x: p.x + s * .3, y: ty, z: p.z + s * .25, yaw: ry, post: true });
        if (k >= 2) g.push({ type: 'mihari', x: p.x - s * .3, y: p.y, z: p.z + s * .3, yaw: ry, post: true });
        info.camps.push({ name: names[k], x: p.x, y: p.y, z: p.z, r: s * .6, guards: g, k });
        info.fuda.push([p.x - s * .3, p.y + .1, p.z - s * .3]);
      } else if (!top && R() < .45) {
        // a small patrol on a plain island
        info.camps.push({ name: null, x: p.x, y: p.y, z: p.z, r: s * .5, guards: [{ type: R() < .3 && i > 6 ? 'shino' : 'ashi', x: p.x + 2, y: p.y, z: p.z, yaw: R() * TAU }], k: -1 });
      }
      // side islands: off the route, with coins (and something worth the trip)
      if (!top && R() < .6) {
        const side = R() < .5 ? -1 : 1, d2 = 38 + R() * 26, sx = p.x + side * d2, sy = p.y + (R() - .3) * 16, sz = p.z + (R() - .5) * 20, ss = 7 + R() * 5;
        if (Math.abs(sx) < L - 20) { island(sx, sy, sz, ss); info.coins.push([sx, sy + 1.2, sz]); if (R() < .3) info.fuda.push([sx + 1.5, sy + .1, sz + 1]); }
      }
      // tall cliffs rising beside the route
      if (i % 3 === 1 && !top) { const side = (i % 2 ? 1 : -1), cx = p.x + side * (44 + R() * 20), cz = p.z + (R() - .5) * 30, w = 14 + R() * 12, d = 14 + R() * 12, ct = p.y + 6 + R() * 22;
        if (Math.abs(cx) < L - 20) { cliff(cx, cz, w, d, ct); if (R() < .5) { const ty = yagura(cx, ct, cz, 6); info.camps.push({ name: null, x: cx, y: ct, z: cz, r: 6, guards: [{ type: 'yumi', x: cx, y: ty, z: cz, yaw: Math.atan2(p.x - cx, p.z - cz), post: true }], k: -1 }); } else info.coins.push([cx, ct + 1.2, cz]); } }
      // kite ninja and paper spirits in the air between the islands
      if (i > 2 && i % 3 === 0 && !top) info.air.push({ type: i > 12 ? 'shiki' : 'tako', x: (p.x + prev.x) / 2, y: Math.max(p.y, prev.y) + 9, z: (p.z + prev.z) / 2, R: 12, n: i > 12 ? 3 : 1 });
      prev = { x: p.x, y: p.y, z: p.z, s };
    }
    // distant islands and cliffs for the view (you can still go there)
    for (let i = 0; i < 14; i++) { const a = R() * TAU, d = 150 + R() * 120, x = Math.cos(a) * d * 1.1, z = Math.sin(a) * d; if (Math.abs(x) > L - 25 || Math.abs(z) > L - 25) continue;
      if (info.islands.some(q => Math.hypot(q.x - x, q.z - z) < q.s + 30)) continue;
      if (R() < .5) cliff(x, z, 18 + R() * 20, 18 + R() * 20, 20 + R() * 90); else { island(x, 25 + R() * 110, z, 10 + R() * 14); if (R() < .5) info.coins.push([x, info.islands[info.islands.length - 1].y + 1.2, z]); } }

    // ---- the castle on the summit
    const last = nodes[n], cz = C.z, cy = C.y;
    island(C.x, cy, cz, 86, { square: true, th: 10, bare: true });
    ctx.geo(underGeo(52, 48, 120, 77).translate(C.x, cy - 9.6, cz), 'rock');
    // from the last route island, steps of rock up to the castle plateau
    { const steps = 4; for (let k = 1; k <= steps; k++) { const u = k / (steps + 1), x = last.x + (C.x - last.x) * u, z = last.z + (cz + 40 - last.z) * u, y = last.y + (cy - last.y) * u; island(x, y, z, 8, { bare: true, th: 2.5 }); } }
    // stone base (石垣) and the keep: four tiers with roofs. Each roof ledge can be stood on.
    const bw = 40, bd = 34, bh = 12, bz = cz - 8;
    B(C.x - bw / 2, C.x + bw / 2, cy, cy + bh, bz - bd / 2, bz + bd / 2, 'stone');
    let y = cy + bh; const tiers = [[28, 28, 7], [22, 22, 6], [16, 16, 5.5], [11, 11, 5]];
    tiers.forEach(([w, d, h], ti) => {
      B(C.x - w / 2, C.x + w / 2, y, y + h, bz - d / 2, bz + d / 2, 'plaster', { hide: ART });
      if (ART) { const b = K.builder(); A.tier(b, w, h, 0); put(b.build('tier'), C.x, y, bz, 0, 1); }
      const rw = w + 5, rd = d + 5, rh = ti === 3 ? 4.5 : 2.6;
      if (ART) { const b = K.builder(); A.hipRoof(b, rw, rd, rh, 0, { sori: .2, lift: .6 }); put(b.build('roof'), C.x, y + h, bz, 0, 1); }
      B(C.x - rw / 2, C.x + rw / 2, y + h, y + h + .6, bz - rd / 2, bz + rd / 2, 'roof', { hide: ART });
      y += h + (ti === 3 ? rh : 1.6);
    });
    if (ART) { // golden shachi on the ridge
      const b = K.builder(); for (const s of [-1, 1]) b.add(K.blob(.7, { seed: 3 + s, amp: .2, det: 1 }), 0xd8aa3a, { p: [s * 3.6, 0, 0], s: [.6, 1.4, .5], m: 'metal' }); put(b.build('shachi'), C.x, y - .6, bz, 0, 1); }
    // the gate in the middle of the south face of the stone base
    const gz = bz + bd / 2;
    if (ART) put(A.gate({ X: 3.2, H: 6.5 }), C.x, cy, gz + 1.6, 0, 1);
    B(C.x - 4.3, C.x - 2.1, cy, cy + 6.5, gz + .25, gz + 2.95, 'wood', { hide: ART }); B(C.x + 2.1, C.x + 4.3, cy, cy + 6.5, gz + .25, gz + 2.95, 'wood', { hide: ART });
    info.castle = { x: C.x, y: cy, z: bz, gate: [C.x, cy, gz + 2.5], top: y };
    clear.push([C.x, bz, 30]);
    // the courtyard: guards, two towers, pines on the plateau edge
    const cg = [];
    for (const sx of [-1, 1]) { const ty = yagura(C.x + sx * 30, cy, cz + 30, 9); cg.push({ type: 'yumi', x: C.x + sx * 30, y: ty, z: cz + 30, yaw: 0, post: true }); }
    [['samu', -8, 26], ['samu', 8, 26], ['yaku', 0, 34], ['ashi', -20, 12], ['ashi', 20, 12], ['shino', 0, 18], ['mihari', -26, -4]].forEach(([t, dx, dz]) => cg.push({ type: t, x: C.x + dx, y: cy, z: cz + dz, yaw: 0, post: t !== 'ashi' }));
    info.camps.push({ name: '天守の前庭', x: C.x, y: cy, z: cz + 20, r: 40, guards: cg, k: 4, castle: true });
    info.air.push({ type: 'shiki', x: C.x, y: cy + 18, z: cz + 10, R: 24, n: 4 });
    if (ART) for (let i = 0; i < 10; i++) { const a = i / 10 * TAU + .3, x = C.x + Math.cos(a) * 38, z = cz + Math.sin(a) * 38; if (Math.hypot(x - C.x, z - (cz + 30)) < 12 && z > cz) continue; put(i % 3 ? N.pine(i + 50, { lod: 1 }) : N.broad(i + 60, 'maple', { lod: 1 }), x, cy, z, a, 1.3); }
    info.coins.push([C.x, y + 1, bz]); // on the very top of the keep
    // waterfalls off the castle plateau
    info.falls.push({ x: C.x - 43.2, z: cz + 10, y: cy - .5, h: cy + 30, w: 6, ax: 'x' }, { x: C.x + 43.2, z: cz - 14, y: cy - .5, h: cy + 30, w: 5, ax: 'x' });
    return info;
  }
  window.SoraMap = { build, L, CLOUD };
})();
