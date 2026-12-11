// 閃駆 — 建物と小物の造形（ArtArch）。正面は +z。
//   machiya(seed,{sign,noren,lit}) 城下町の町家（2階建ての商家）／ shrine(seed) 社 ／ torii(seed) 鳥居
//   props.barrel / crates / lantern（提灯の柱）/ toro（石灯籠）/ bench（縁台と野点傘）
(function () {
  const K = ArtKit, { T, V, PI, TAU, lin, rng, fbm } = K;
  const cl = (v, a, b) => Math.max(a, Math.min(b, v));
  // 色の決まり（世界全体で同じ素材は同じ色）
  const C = {
    wood: 0x4a2e1e, woodD: 0x2a1a12, woodL: 0x7a5236, plaster: 0xefe6d4, plasterS: 0xc9bca4, stone: 0x8a857a, stoneD: 0x5e5a52,
    tile: 0x3c4756, tileD: 0x1e252e, shu: 0xc23a22, shuD: 0x7e1e14, gold: 0xd8aa3a, indigo: 0x24365e, paper: 0xf4e6c8, ink: 0x15110e
  };
  // 木目：縦の筋と少しのむら
  const grain = (c0, c1, axis = 'y', f = 9) => { const a = lin(c0), b = lin(c1); return (t, x, y, z) => { const u = axis === 'y' ? x + z * .7 : axis === 'x' ? y + z * .5 : x + y * .5; const n = Math.abs(fbm(u * f, (axis === 'y' ? y : axis === 'x' ? x : z) * 1.2, 3.3)); t.copy(a).lerp(b, cl(n * 2.4, 0, 1)); }; };
  const plaster = (c0 = C.plaster, c1 = C.plasterS) => { const a = lin(c0), b = lin(c1); return (t, x, y, z) => { const n = fbm(x * 1.3, y * 1.3, z * 1.3) * .5 + .5; t.copy(a).lerp(b, n * .35); }; };
  const stones = (c0 = C.stone, c1 = C.stoneD, sz = .55) => { const a = lin(c0), b = lin(c1); return (t, x, y, z) => { const u = (x + z) / sz, row = Math.floor(y / (sz * .6)), j = (u + row * .5) % 1, n = fbm(Math.floor(u + row * .5) * 3.1, row * 7.7, 0) * .5 + .5; t.copy(a).lerp(b, n * .6); if (j < .06 || (y / (sz * .6)) % 1 < .08) t.copy(b).multiplyScalar(.7); }; };
  function textTex(txt, o = {}) {
    const W = 128, H = o.h || 384, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d');
    g.fillStyle = o.bg || '#2a1a10'; g.fillRect(0, 0, W, H); g.strokeStyle = o.edge || '#c8a050'; g.lineWidth = 6; g.strokeRect(8, 8, W - 16, H - 16);
    g.fillStyle = o.fg || '#f0dca0'; g.font = `900 ${o.size || 96}px "Hiragino Mincho ProN","Yu Mincho",serif`; g.textAlign = 'center'; g.textBaseline = 'middle';
    const ch = [...txt]; ch.forEach((s, i) => g.fillText(s, W / 2, H / 2 + (i - (ch.length - 1) / 2) * (o.size || 96) * 1.05));
    const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.anisotropy = 4; return t;
  }

  // ---- 町家
  function machiya(seed = 1, o = {}) {
    const R = rng(seed * 131 + 17), b = K.builder(), W = o.w || 6.4 + (R() - .5) * .8, D = o.d || 7, F1 = 2.9, base = .35, y1 = base + F1, F2 = 1.75, y2 = y1 + F2;
    const lit = o.lit, wood = grain(C.wood, C.woodD), woodV = grain(C.wood, C.woodD, 'y', 14);
    // 石の基礎
    b.add(K.rbox(W + .3, base, D + .3, .05, 1, .12), 0xffffff, { p: [0, base / 2, 0], paint: stones() });
    // 側面と背面の壁：下は腰板、上は漆喰
    // 腰板（縦の板）＋漆喰の上半分＋見切りの横木
    const koshi = (t, x, y, z) => { grain(C.woodL, C.wood, 'y', 6)(t, x, y, z); if ((((x + z) * 4.5) % 1 + 1) % 1 < .1) t.multiplyScalar(.6); };
    const KH = 1.35;
    for (const s of [1, -1]) {
      b.add(K.rbox(.16, KH, D - .2, .02, 1, .2), 0xffffff, { p: [s * (W / 2 - .1), base + KH / 2, -.1], paint: koshi });
      b.add(K.rbox(.14, y2 - base - KH, D - .3, .02, 1, .5), 0xffffff, { p: [s * (W / 2 - .1), base + KH + (y2 - base - KH) / 2, -.1], paint: plaster() });
      b.add(K.rbox(.2, .1, D - .1, .02, 1), C.woodD, { p: [s * (W / 2 - .1), base + KH, -.1] });
      for (const z of [-D / 2 + .15, -.1, D / 2 - .4]) b.add(K.rbox(.2, y2 - base, .2, .02), 0xffffff, { p: [s * (W / 2 - .1), (y2 + base) / 2, z], paint: woodV });
    }
    b.add(K.rbox(W - .2, y2 - base, .16, .02, 1, .5), 0xffffff, { p: [0, (y2 + base) / 2, -D / 2 + .1], paint: plaster() });
    // 正面1階：柱・差鴨居・敷居
    const px = [-W / 2 + .12, -1.05, 1.05, W / 2 - .12];
    for (const x of px) b.add(K.rbox(.22, F1 + .1, .22, .025), 0xffffff, { p: [x, base + F1 / 2, D / 2 - .15], paint: woodV });
    b.add(K.rbox(W + .1, .26, .26, .03), 0xffffff, { p: [0, y1 - .05, D / 2 - .14], paint: grain(C.wood, C.woodD, 'x') });
    b.add(K.rbox(W, .1, .24, .02), 0xffffff, { p: [0, base + .05, D / 2 - .14], paint: grain(C.wood, C.woodD, 'x') });
    // 千本格子（長い桟と短い桟を交互に）＋奥の部屋（夜は灯り）
    for (const [x0, x1] of [[px[0] + .12, px[1] - .12], [px[2] + .12, px[3] - .12]]) {
      const n = Math.round((x1 - x0) / .075);
      for (let i = 0; i <= n; i++) { const x = x0 + (x1 - x0) * i / n, long = i % 3 === 0, h = long ? F1 - .25 : F1 - .75; b.add(K.rbox(.04, h, .06, .008, 1), i % 3 ? C.woodL : C.wood, { p: [x, base + .12 + h / 2, D / 2 - .12] }); }
      b.add(K.rbox(x1 - x0 + .05, .07, .08, .01, 1), C.wood, { p: [(x0 + x1) / 2, base + 1.0, D / 2 - .12] });
      b.add(K.rbox(x1 - x0, F1 - .15, .04, .005, 1), lit ? 0xffb35a : 0x1c140e, { p: [(x0 + x1) / 2, base + F1 / 2, D / 2 - .45], m: lit ? 'glow' : 'std', ao: 0, grad: lit ? [0xff9a3a, 0xffd28a, base, y1] : undefined });
    }
    // 入口：格子戸（少し奥）
    const dx = px[2] - px[1] - .24;
    b.add(K.rbox(dx, F1 - .2, .05, .01, 1), lit ? 0xffa64a : 0x22180f, { p: [0, base + F1 / 2 - .05, D / 2 - .55], m: lit ? 'glow' : 'std', ao: 0 });
    for (let i = 0; i <= 6; i++) b.add(K.rbox(.035, F1 - .3, .05, .006, 1), C.woodL, { p: [-dx / 2 + dx * i / 6, base + F1 / 2 - .1, D / 2 - .5] });
    for (let j = 1; j < 5; j++) b.add(K.rbox(dx, .035, .05, .006, 1), C.woodL, { p: [0, base + .2 + j * .55, D / 2 - .5] });
    // のれん（3枚、白い家紋）
    const nc = lin(o.noren || C.indigo), wc = lin(0xf2ead8);
    for (let i = 0; i < 3; i++) {
      const w = dx / 3 - .03, xm = -dx / 3 + i * dx / 3;
      const mon = (t, x, y) => { t.copy(nc); const dd = Math.hypot(x, y + .25); if (i === 1 && dd < .17 && dd > .1) t.copy(wc); if (i === 1 && dd < .05) t.copy(wc); if (y > .38) t.multiplyScalar(.8); };
      b.add(K.rbox(w, 1.0, .02, .008, 1, .04), 0xffffff, { p: [xm, y1 - .65, D / 2 - .05], r: [.04 + (R() - .5) * .04, 0, (R() - .5) * .03], paint: mon, m: 'double' });
    }
    b.add(K.rbox(dx + .2, .05, .05, .02, 1), C.woodD, { p: [0, y1 - .14, D / 2 - .04] });
    // 庇（1階の上の小さな屋根）と垂木
    const pent = K.roof(W + .7, 2.6, .55, { sides: 1, lift: .1, sori: .18, th: .1, nv: 6 });
    b.add(pent, 0xffffff, { vc: true, p: [0, y1 + .05, D / 2 - .2], ao: .3 });
    eave(b, pent, W + .7, 1, [0, y1 + .05, D / 2 - .2]);
    for (let x = -W / 2; x <= W / 2 + .01; x += .5) b.add(K.rbox(.07, .07, 1.2, .01, 1), C.woodL, { p: [x, y1 - .02, D / 2 + .45], r: [.33, 0, 0] });
    b.add(K.rbox(W + .7, .08, .12, .02, 1), C.woodD, { p: [0, y1 - .38, D / 2 + 1.14] });
    // 2階正面：漆喰の壁＋虫籠窓
    b.add(K.rbox(W - .1, F2, .2, .02, 1, .4), 0xffffff, { p: [0, y1 + F2 / 2, D / 2 - .35], paint: plaster() });
    for (const sx of [-1, 1]) {
      const wx = sx * W * .22, ww = W * .28, wh = .62;
      const wy = y1 + F2 * .5, zf = D / 2 - .25; // 壁の表
      for (const sy of [1, -1]) b.add(K.rbox(ww + .2, .1, .08, .04, 2), C.plasterS, { p: [wx, wy + sy * (wh / 2 + .05), zf + .03] });
      for (const sx2 of [1, -1]) b.add(K.rbox(.1, wh + .2, .08, .04, 2), C.plasterS, { p: [wx + sx2 * (ww / 2 + .05), wy, zf + .03] });
      b.add(K.rbox(ww, wh, .04, .01, 1), lit ? 0xffa040 : 0x1a1410, { p: [wx, wy, zf - .03], m: lit ? 'glow' : 'std', ao: 0 });
      const n = Math.round(ww / .13); for (let i = 1; i < n; i++) b.add(K.rbox(.06, wh, .07, .025, 1), C.plaster, { p: [wx - ww / 2 + ww * i / n, wy, zf + .01] });
    }
    // 大屋根（棟は通りと平行）・妻壁・破風・棟と鬼瓦
    const RW = W + 1.1, RD = D + 2.0, RH = 1.75, rf = K.roof(RW, RD, RH, { lift: .22, sori: .24 });
    b.add(rf, 0xffffff, { vc: true, p: [0, y2, -.1], ao: .25 }); eave(b, rf, RW, 1, [0, y2, -.1]); eave(b, rf, RW, -1, [0, y2, -.1]);
    const gable = [[-D / 2 + .05, 0], [D / 2 - .05, 0], [0, RH * .92]];
    for (const s of [1, -1]) {
      b.add(K.extrude(gable, .14, .01), 0xffffff, { p: [s * (W / 2 - .09), y2, -.1], r: [0, PI / 2, 0], paint: plaster() });
      for (const side of [1, -1]) { // 破風板：屋根の端に沿う板
        const pts = []; for (let i = 0; i <= 6; i++) { const [x, y, z] = rf.userData.surf(s, i / 6, side); pts.push([x + s * .02, y + y2 - .06, z - .1]); }
        b.add(K.ribbon(pts, .24, .07, 8, 0, [1, 0, 0]), C.woodD, { ao: 0 });
      }
    }
    b.add(K.rbox(RW + .1, .3, .36, .1, 2), C.tileD, { p: [0, y2 + RH + .14, -.1] });
    b.add(K.rbox(RW - .2, .12, .44, .04, 1), C.tile, { p: [0, y2 + RH + .02, -.1] });
    const oni = [[-.3, 0], [.3, 0], [.28, .35], [.16, .5], [0, .58], [-.16, .5], [-.28, .35]];
    for (const s of [1, -1]) b.add(K.extrude(oni, .16, .03), C.tileD, { p: [s * (RW / 2 + .05), y2 + RH - .05, -.1], r: [0, PI / 2, 0] });
    // 卯建（隣との境の防火壁、小さな屋根つき）
    const ux = (W / 2 + .12) * (R() < .5 ? 1 : -1);
    b.add(K.rbox(.26, F2 + .2, 1.6, .03), 0xffffff, { p: [ux, y1 + F2 / 2, D / 2 - 1.0], paint: plaster() });
    b.add(K.roof(2.0, .9, .25, { th: .08, lift: .05, nv: 4 }), 0xffffff, { vc: true, p: [ux, y2 + .05, D / 2 - 1.0], r: [0, PI / 2, 0] });
    // 看板（縦）と提灯
    const props = new T.Group();
    if (o.sign) {
      const sg = new T.Mesh(new T.PlaneGeometry(.42, 1.26), new T.MeshStandardMaterial({ map: textTex(o.sign), roughness: .7 })); sg.position.set(px[1] - .24, base + 1.95, D / 2 + .02); sg.userData.noLine = true;
      b.add(K.rbox(.5, 1.36, .06, .02, 1), C.woodD, { p: [px[1] - .24, base + 1.95, D / 2 - .03] }); props.add(sg);
    }
    for (const x of [px[1] - .1, px[2] + .1]) props.add(chochin(x, y1 - .5, D / 2 + .35, lit, R));
    if (o.bench) { const bn = bench(seed); bn.position.set(px[3] - .9, 0, D / 2 + 1.1); props.add(bn); }
    const g = b.build('machiya'); g.add(props); return g;
  }
  // 軒先：瓦の端の列（丸い軒瓦）と鼻隠しの板
  function eave(b, rf, W, side, at) {
    const S = rf.userData.surf, pts = []; for (let i = 0; i <= 16; i++) { const [x, y, z] = S(i / 8 - 1, 1, side); pts.push([x + at[0], y + at[1] - .02, z + at[2] + side * .02]); }
    b.add(K.ribbon(pts, .16, .1, 24, 0, [0, 0, 1]), C.tileD, { ao: 0 });
    const n = Math.round(W / .26); for (let i = 0; i <= n; i++) { const [x, y, z] = S(i / n * 2 - 1, 1, side); b.add(K.lathe([[.075, 0], [.075, .05], [0, .06]], 8), C.tile, { p: [x + at[0], y + at[1] + .03, z + at[2] + side * .06], r: [side * PI / 2, 0, 0] }); }
  }
  // 提灯（あばら骨の帯・上下の黒い輪）。lit で光る
  function chochin(x, y, z, lit, R) {
    const b = K.builder(), body = lit ? 0xffb050 : 0xe8d6b0, red = 0xc23a22;
    const paint = (t, px, py) => { const band = (py * 18) % 1 < .14; t.copy(lin(lit ? 0xffc070 : C.paper)); if (Math.abs(py) < .12) t.copy(lin(red)).multiplyScalar(lit ? 1.6 : 1); if (band) t.multiplyScalar(.8); };
    b.add(K.lathe([[.01, -.3], [.12, -.27], [.19, -.14], [.21, 0], [.19, .14], [.12, .27], [.01, .3]], 14), body, { paint, m: lit ? 'glow' : 'std', ao: 0 });
    b.add(K.lathe([[.1, -.34], [.11, -.34], [.11, -.26], [.1, -.26]], 12), C.ink, {}); b.add(K.lathe([[.1, .26], [.11, .26], [.11, .34], [.1, .34]], 12), C.ink, {});
    b.add(K.rbox(.02, .3, .02, .005, 1), C.ink, { p: [0, .48, 0] });
    const g = b.build('chochin'); g.position.set(x, y, z); return g;
  }
  // 縁台と野点傘（茶屋の前）
  function bench(seed = 1) {
    const b = K.builder();
    b.add(K.rbox(1.6, .08, .6, .02), C.shu, { p: [0, .48, 0] }); b.add(K.rbox(1.64, .06, .64, .02), C.woodL, { p: [0, .42, 0] });
    for (const x of [-.7, .7]) for (const z of [-.24, .24]) b.add(K.rbox(.07, .42, .07, .01, 1), C.wood, { p: [x, .21, z] });
    b.add(K.tube([[0, 0, -.45], [0, 1.4, -.45], [0, 2.4, -.45]], [.025, .02], 6, 4), C.woodL, {});
    const um = (t, x, y, z) => { t.copy(lin(C.shu)); const a = Math.atan2(z, x); if (((a / TAU * 24) % 1 + 1) % 1 < .06) t.multiplyScalar(.75); };
    b.add(K.lathe([[0, .36], [.5, .3], [1.0, .14], [1.3, 0], [1.32, -.03], [0, .02]], 24), 0xffffff, { p: [0, 2.2, -.45], paint: um, m: 'double' });
    return b.build('bench');
  }

  // ---- 社と鳥居
  function shrine(seed = 1) {
    const b = K.builder(), W = 5.2, D = 4.2, base = .7, H = 2.8;
    b.add(K.rbox(W + 1.6, base, D + 1.6, .06), 0xffffff, { p: [0, base / 2, 0], paint: stones() });
    for (let i = 0; i < 3; i++) b.add(K.rbox(2.2, .2, .4, .03), 0xffffff, { p: [0, base - .1 - i * .22, D / 2 + 1 + i * .38], paint: stones(C.stone, C.stoneD, .8) });
    b.add(K.rbox(W + .6, .14, D + .6, .02), 0xffffff, { p: [0, base + .5, 0], paint: grain(C.woodL, C.wood, 'x') }); // 縁
    for (const x of [-W / 2, -W / 6, W / 6, W / 2]) for (const z of [-D / 2, D / 2]) b.add(K.lathe([[.15, 0], [.14, H], [.17, H + .08], [0, H + .1]], 10), 0xffffff, { p: [x, base, z], grad: [C.shuD, C.shu, 0, 1.2] });
    for (const z of [-D / 2 + .05, D / 2 - .05]) for (let i = 0; i < 3; i++) { const x0 = [-W / 2, -W / 6, W / 6][i], x1 = [-W / 6, W / 6, W / 2][i]; if (z > 0 && i === 1) continue; b.add(K.rbox(x1 - x0 - .3, H - .8, .08, .01), 0xffffff, { p: [(x0 + x1) / 2, base + .6 + (H - .8) / 2, z], paint: plaster() }); }
    b.add(K.rbox(W / 3 - .3, H - .8, .06, .01), 0x2a1810, { p: [0, base + .6 + (H - .8) / 2, D / 2 - .2] });
    for (const z of [-D / 2, D / 2]) { b.add(K.rbox(W + .4, .22, .26, .03), C.shu, { p: [0, base + H - .05, z] }); b.add(K.rbox(W + .2, .14, .2, .03), C.shu, { p: [0, base + .6, z] }); }
    // 組物（柱の上の金の飾り）
    for (const x of [-W / 2, -W / 6, W / 6, W / 2]) b.add(K.rbox(.36, .18, .36, .04), C.gold, { p: [x, base + H + .15, D / 2], m: 'metal' });
    const rf = K.roof(W + 2.4, D + 3.2, 2.0, { lift: .45, sori: .32, color: 0x46525e, color2: 0x232a32 });
    b.add(rf, 0xffffff, { vc: true, p: [0, base + H + .25, 0] });
    b.add(K.rbox(W + 2.5, .34, .4, .12, 2), 0x1e252e, { p: [0, base + H + 2.4, 0] });
    for (const s of [1, -1]) { b.add(K.extrude([[-D / 2, 0], [D / 2, 0], [0, 1.85]], .12, .01), 0xffffff, { p: [s * W / 2, base + H + .2, 0], r: [0, PI / 2, 0], paint: plaster() }); }
    // 千木（棟の端で交差する板）
    for (const s of [1, -1]) for (const r of [.5, -.5]) b.add(K.rbox(.08, 1.1, .2, .02, 1), C.gold, { p: [s * (W / 2 + 1.2), base + H + 2.7, 0], r: [r, 0, 0], m: 'metal' });
    // 賽銭箱と鈴の緒
    b.add(K.rbox(1.0, .55, .55, .03), 0xffffff, { p: [0, base + .85, D / 2 + .7], paint: grain(C.wood, C.woodD, 'x') });
    b.add(K.tube([[0, base + H - .1, D / 2 + .3], [0, base + 1.6, D / 2 + .35], [0, base + 1.1, D / 2 + .38]], [.05, .04], 6, 6), 0xffffff, { paint: (t, x, y) => { t.copy(lin(((y * 4) % 1) < .5 ? C.shu : 0xf0ead8)); } });
    b.add(K.lathe([[0, -.12], [.13, -.06], [.12, .06], [0, .13]], 12), C.gold, { p: [0, base + H - .2, D / 2 + .3], m: 'metal' });
    return b.build('shrine');
  }
  function torii(seed = 1) {
    const b = K.builder(), H = 4.6, Wd = 4.6;
    for (const s of [1, -1]) {
      b.add(K.lathe([[.2, 0], [.18, H], [0, H]], 14), 0xffffff, { p: [s * Wd / 2, 0, 0], r: [0, 0, -s * .04], grad: [C.shuD, C.shu, 0, 1.5] });
      b.add(K.lathe([[.28, 0], [.27, .45], [.2, .55], [0, .55]], 14), 0x1a1a1a, { p: [s * Wd / 2, 0, 0] }); // 根巻
    }
    // 笠木（両端が反り上がる）と島木・貫・額束
    const kas = []; for (let i = 0; i <= 12; i++) { const u = i / 12 * 2 - 1; kas.push([u * (Wd / 2 + 1.1), H + .35 + Math.pow(Math.abs(u), 3) * .45, 0]); }
    b.add(K.ribbon(kas, .34, .5, 16), 0x1c1c1c, { ao: .1 });
    const shm = kas.map(([x, y, z]) => [x * .93, y - .3, z]); b.add(K.ribbon(shm, .26, .4, 16), C.shu, {});
    b.add(K.rbox(Wd + 1.2, .3, .22, .05), C.shu, { p: [0, H - .55, 0] });
    b.add(K.rbox(.4, .7, .14, .03), 0x1c1c1c, { p: [0, H - .05, .03] });
    return b.build('torii');
  }

  // ---- 小物
  const props = {
    barrel(seed = 1) {
      const b = K.builder(), R = rng(seed), h = .9 + R() * .15, staves = (t, x, y, z) => { const a = Math.atan2(z, x); t.copy(lin(C.woodL)).lerp(lin(C.wood), Math.abs(fbm(Math.floor(a / TAU * 18) * 3.1, y * 2, seed)) * 2); if (((a / TAU * 18) % 1 + 1) % 1 < .07) t.multiplyScalar(.65); };
      b.add(K.lathe([[.3, 0], [.36, h * .3], [.38, h * .5], [.36, h * .7], [.3, h], [.0, h]], 18), 0xffffff, { paint: staves });
      for (const y of [.12, .38, .62, .88]) { const r = .3 + Math.sin(PI * y) * .08; b.add(K.lathe([[r + .012, -.03], [r + .016, 0], [r + .012, .03]], 18), 0x2a2420, { p: [0, y * h, 0], m: 'metal' }); }
      if (R() < .6) { b.add(K.rbox(.5, .03, .5, .01, 1), 0xf0e6d0, { p: [0, h + .02, 0], r: [0, R(), 0] }); }
      return b.build('barrel');
    },
    crates(seed = 1) {
      const b = K.builder(), R = rng(seed * 7), plank = (t, x, y, z) => { t.copy(lin(0x9a7046)).lerp(lin(0x6a4a2e), Math.abs(fbm(x * 6, y * 6, z * 6))); if (((y + 5) * 4.2) % 1 < .06) t.multiplyScalar(.6); };
      const put = (x, y, z, s, r) => { b.add(K.rbox(s, s * .8, s, .02), 0xffffff, { p: [x, y + s * .4, z], r: [0, r, 0], paint: plank }); for (const sx of [-1, 1]) b.add(K.rbox(.05, s * .82, s * 1.02, .01, 1), 0x4a3220, { p: [x + sx * (s / 2 - .04) * Math.cos(r), y + s * .4, z - sx * (s / 2 - .04) * Math.sin(r)], r: [0, r, 0] }); };
      put(0, 0, 0, .7, .1); put(.75, 0, .1, .6, -.2); put(.3, .56, .05, .55, .5);
      b.add(K.lathe([[.2, 0], [.25, .1], [.2, .45], [.12, .5], [0, .5]], 12), 0xe0d0a8, { p: [-.6, 0, .4] }); // 米俵ふうの袋
      return b.build('crates');
    },
    lantern(seed = 1, lit) { // 柱に下げた提灯
      const g = new T.Group(), b = K.builder();
      b.add(K.rbox(.14, 2.6, .14, .02), 0xffffff, { p: [0, 1.3, 0], paint: grain(C.wood, C.woodD) }); b.add(K.rbox(.7, .1, .1, .02, 1), C.wood, { p: [.3, 2.5, 0] });
      g.add(b.build('post')); g.add(chochin(.55, 1.95, 0, lit)); return g;
    },
    toro(seed = 1, lit) { // 石灯籠
      const b = K.builder(), st = stones(0x9a958a, 0x6a665e, .4);
      b.add(K.lathe([[.42, 0], [.42, .16], [.3, .2], [.3, .26], [0, .26]], 8), 0xffffff, { paint: st, flat: true });
      b.add(K.lathe([[.13, 0], [.12, .9], [0, .9]], 8), 0xffffff, { p: [0, .26, 0], paint: st });
      b.add(K.lathe([[.32, 0], [.36, .12], [0, .12]], 6), 0xffffff, { p: [0, 1.14, 0], paint: st, flat: true });
      b.add(K.rbox(.46, .42, .46, .04), 0xffffff, { p: [0, 1.48, 0], paint: st });
      for (const r of [0, PI / 2]) b.add(K.rbox(.26, .24, .5, .02, 1), lit ? 0xffb050 : 0x24201a, { p: [0, 1.48, 0], r: [0, r, 0], m: lit ? 'glow' : 'std', ao: 0 });
      b.add(K.lathe([[.6, 0], [.58, .06], [.3, .3], [.1, .42], [0, .44]], 6), 0xffffff, { p: [0, 1.69, 0], paint: st, flat: true });
      b.add(K.lathe([[0, 0], [.1, .05], [.08, .16], [0, .24]], 8), 0xffffff, { p: [0, 2.12, 0], paint: st });
      return b.build('toro');
    },
    bench
  };
  window.ArtArch = { machiya, shrine, torii, props, chochin, C, textTex, grain, plaster, stones };
})();
