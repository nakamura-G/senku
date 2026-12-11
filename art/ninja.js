// 閃駆 — デザインした忍者（案）。chars.js と同じ関節の名前・つながりで作り、関節ごとに1メッシュ（材質ごと）。
// ArtNinja.build('kage'|'tetsu') → Group（userData.J に関節）。前は +z、足元が y=0。
(() => {
  const K = window.ArtKit, { T, V, PI, rbox, lathe, tube, blob, arcPlate, ribbon } = K;

  const PAL = {
    kage: { gi: 0x2c3346, gi2: 0x1f2433, under: 0x48506a, pants: 0x262b3a, obi: 0x8a2c26, cord: 0xd0a650, scarf: 0xc8372e, scarf2: 0x8e2420, wrap: 0x3a4152, wrap2: 0xcfc4a8,
      leather: 0x5c3b26, metal: 0x9aa0aa, metal2: 0x5d636e, skin: 0xeac4a2, eye: 0x17151a, sole: 0x1a1a1e, tabi: 0x2a2e3a, saya: 0x1b1b22, tsuka: 0x2a1e1a, ito: 0xd8c9a0, B: 1, sode: 1 },
    tetsu: { gi: 0x3a3f3a, gi2: 0x262a27, under: 0x5a5e52, pants: 0x30332f, obi: 0x2c3a52, cord: 0xb08a48, scarf: 0x56606c, scarf2: 0x3a424c, wrap: 0x45493f, wrap2: 0xc2b89e,
      leather: 0x4a3222, metal: 0xa4aab2, metal2: 0x60666f, skin: 0xd9ab88, eye: 0x17151a, sole: 0x1a1a1e, tabi: 0x2a2c2a, saya: 0x2a2018, tsuka: 0x1e1e22, ito: 0x3a5a8a, B: 1.12, sode: 2 }
  };
  const frac = x => x - Math.floor(x);
  const shade = k => (c => c.multiplyScalar(k));
  const mat = (p, r, s) => new T.Matrix4().compose(new V(...p), new T.Quaternion().setFromEuler(new T.Euler(...(r || [0, 0, 0]))), new V(...(s ? (typeof s === 'number' ? [s, s, s] : s) : [1, 1, 1])));

  // 手足の筒：0 から下へ len（[半径, 0..1] の列）
  function limb(len, prof, seg = 14) { return lathe(prof.map(([r, t]) => [r, -t * len]).reverse(), seg); }

  function build(key = 'kage') {
    const C = PAL[key] || PAL.kage, B = C.B, heavy = key === 'tetsu';
    const root = new T.Group(), body = new T.Group(); body.position.y = 0; root.add(body);
    const J = { body }, BLD = {};
    const G = (name, parent, x, y, z) => { const g = new T.Group(); g.position.set(x, y, z); g.name = name; parent.add(g); J[name] = g; BLD[name] = K.builder({ toon: true }); return g; };
    G('pelvis', body, 0, .98, 0); G('spine', J.pelvis, 0, .08, 0); G('chest', J.spine, 0, .2, 0); G('neck', J.chest, 0, .27, 0); G('head', J.neck, 0, .07, 0);
    const sw = .19 * B, hw = .1 * B;
    for (const [s, sg] of [['L', 1], ['R', -1]]) {
      G('sh' + s, J.chest, sg * sw, .2, -.01); G('el' + s, J['sh' + s], 0, -.28, 0); G('ha' + s, J['el' + s], 0, -.25, 0);
      G('hip' + s, J.pelvis, sg * hw, -.06, 0); G('kn' + s, J['hip' + s], 0, -.43, 0); G('an' + s, J['kn' + s], 0, -.42, 0);
    }
    const P = BLD;

    // ---- 胴（骨盤：袴の腰、帯、袋）
    P.pelvis.add(lathe([[.001, -.16], [.15 * B, -.15], [.172 * B, -.07], [.165 * B, .02], [.15 * B, .09]], 18), C.pants, { s: [1, 1, .78] });
    // 帯（太い帯＋細い紐）
    P.pelvis.add(lathe([[.168 * B, -.015], [.176 * B, .0], [.176 * B, .085], [.163 * B, .1]], 20), C.obi, { s: [1, 1, .8], p: [0, .0, 0] });
    P.pelvis.add(K.tube([[-.17 * B, .04, 0], [0, .03, .143], [.17 * B, .04, 0], [0, .05, -.143], [-.17 * B, .04, 0]].map(([x, y, z]) => [x * 1.03, y, z * 1.03]), [.011, .011], 6, 24), C.cord);
    // 後ろの結び目と垂れ
    P.pelvis.add(blob(.05, { seed: 3, amp: .1, det: 1 }), C.obi, { p: [.04, .05, -.15], s: [1.3, .9, .7] });
    for (const [x, l, a] of [[.02, .3, .1], [.07, .24, .25]]) P.pelvis.add(ribbon([[x, .04, -.15], [x + .02, -.05, -.17], [x + a * .2, -l * .6, -.18], [x + a * .3, -l, -.16]], .075, .012, 8, 0, [0, 0, 1]), C.obi, { m: 'double' });
    // 房
    P.pelvis.add(tube([[-.13 * B, .03, .07], [-.135 * B, -.05, .085], [-.13 * B, -.12, .085]], [.006, .006], 5, 6), C.cord);
    P.pelvis.add(lathe([[.001, 0], [.018, -.01], [.022, -.05], [.012, -.07], [.001, -.07]], 8), C.cord, { p: [-.13 * B, -.12, .085] });
    // 腰の袋（左右）
    for (const sg of [1, -1]) {
      P.pelvis.add(rbox(.075, .085, .045, .014, 2), C.leather, { p: [sg * .155 * B, -.03, .05], r: [0, sg * .6, 0] });
      P.pelvis.add(rbox(.08, .035, .05, .01, 2), C.leather2 || 0x46301f, { p: [sg * .156 * B, .015, .053], r: [0, sg * .6, 0] });
      P.pelvis.add(lathe([[.001, 0], [.009, .002], [.009, -.008], [.001, -.01]], 8), C.metal, { m: 'metal', p: [sg * .162 * B, .0, .085], r: [PI / 2, 0, 0] });
    }
    // 前垂れ・後ろ垂れ（短い腰布）
    P.pelvis.add(K.arcPlate(.172 * B, .012, -PI * .72, -PI * .28, .19, 8), C.gi2, { p: [0, -.1, .0], s: [1, 1, .82] });

    // ---- 胴（腹・胸：重ね襟の着物）
    P.spine.add(lathe([[.001, -.02], [.142 * B, -.01], [.138 * B, .08], [.15 * B, .2], [.001, .21]], 18), C.gi, { s: [1, 1, .78] });
    P.chest.add(lathe([[.001, -.02], [.152 * B, -.01], [.176 * B, .09], [.186 * B, .18], [.16 * B, .245], [.07, .275], [.001, .28]], 20), C.gi, { s: [1.08, 1, .72] });
    // 襟（左前の上に右前 → 着物の合わせ）。中の色の襟＋外の襟
    const lap = (sg, w, ext) => ribbon([[sg * .07, .27, -.02], [sg * .085, .235, .085], [sg * .04, .14, .135], [0, .05, .14], ...(ext ? [[-sg * .08, -.06, .125], [-sg * .13, -.16, .095]] : [[-sg * .01, .02, .138]])], w, .016, 12, 0, [0, 0, 1]);
    P.chest.add(lap(-1, .06, false), C.under, { s: [B, 1, 1] }); P.chest.add(lap(1, .065, true), C.under, { s: [B, 1, 1], p: [0, 0, .004] });
    P.chest.add(lap(1, .03, true), C.gi2, { s: [B, 1, 1], p: [.018, -.004, .01] });
    // 斜めの負い紐（右肩→左腰）と金具
    P.chest.add(ribbon([[-.15 * B, .22, .07], [-.06, .12, .145], [.06, -.03, .14], [.15 * B, -.2, .1]], .04, .014, 10), C.leather);
    P.chest.add(rbox(.045, .045, .02, .006, 1), C.metal, { m: 'metal', p: [0, .045, .148], r: [0, 0, .85] });
    if (heavy) { // 胸の鎧（重なる板）
      for (let i = 0; i < 4; i++) P.chest.add(K.arcPlate(.165 * B + i * .006, .016, PI * .18, PI * .82, .055, 10, .004), i % 2 ? C.metal2 : C.metal, { m: 'metal', p: [0, .2 - i * .05, -.005], s: [1.06, 1, .78], r: [-.08, 0, 0] });
      for (const sg of [1, -1]) P.chest.add(ribbon([[sg * .09, .27, .07], [sg * .1, .24, .12]], .03, .01, 3), C.cord);
    }

    // ---- 首・頭（頭巾と口布、目元だけ肌）
    P.neck.add(lathe([[.068, -.02], [.07, .04], [.066, .09]], 14), C.gi2);
    // 襟巻き（首に巻いた輪＋後ろへ長く流れる2本）
    P.chest.add(K.lathe([[.085, .235], [.122, .25], [.112, .3], [.094, .345], [.075, .352], [.07, .3]], 18), C.scarf, { s: [1.05, 1, .95] });
    P.chest.add(K.arcPlate(.12, .01, -PI * .2, PI * .9, .012, 12), C.scarf2, { p: [0, .3, 0], s: [.95, 1, .9] });
    P.chest.add(blob(.045, { seed: 7, amp: .12, det: 1 }), C.scarf2, { p: [.06, .27, -.1], s: [1.2, 1, 1] });
    const tail = heavy ? .45 : .95;
    P.chest.add(ribbon([[.06, .27, -.11], [.09, .15, -.2], [.05, .0, -.25 - tail * .1], [.12, -.18 * tail, -.3 - tail * .3], [.08, -.3 * tail, -.36 - tail * .45], [.14, -.4 * tail, -.42 - tail * .6]], u => .1 - u * .02, .014, 18, .5, [1, 0, 0]), C.scarf, { m: 'double' });
    P.chest.add(ribbon([[.03, .27, -.11], [.0, .12, -.18], [-.04, -.04, -.22 - tail * .08], [.0, -.16 * tail, -.27 - tail * .22], [-.06, -.26 * tail, -.3 - tail * .35]], u => .085 - u * .02, .014, 14, -.4, [1, 0, 0]), C.scarf2, { m: 'double' });
    // 頭
    const H = P.head, hr = .118;
    const skin = K.lin(C.skin), sk2 = K.lin(C.skin).multiplyScalar(.8);
    const hp = []; for (let y = -.012; y <= .245; y += .006) { const t = (y - .115) / (y > .115 ? .13 : .127), r = hr * Math.sqrt(Math.max(0, 1 - t * t)) * (y < .08 ? .9 + (y - -.012) / .092 * .1 : 1); hp.push([r, y]); }
    H.add(lathe(hp, 30), C.gi, { s: [.96, 1, 1.08], paint: (c, x, y, z) => { const a = Math.atan2(x, z); if (z > 0 && Math.abs(a) < 1.05 && Math.abs(y - .128) < .024) c.copy(Math.abs(y - .128) > .019 ? sk2 : skin); } });
    for (const sg of [1, -1]) {
      H.add(blob(.0095, { det: 2, amp: 0 }), C.eye, { p: [sg * .041, .127, .124], s: [.85, 1.2, .45] });
      H.add(blob(.0035, { det: 1, amp: 0 }), 0xffffff, { m: 'glow', p: [sg * .043, .131, .128] });
      H.add(rbox(.042, .008, .008, .003, 1), C.eye, { p: [sg * .043, .142, .123], r: [0, sg * -.25, sg * (heavy ? -.28 : -.2)] });
    }
    // 口布の折り目・頭巾の結び目と垂れ
    H.add(K.arcPlate(hr * 1.02, .008, PI * .3, PI * .7, .008, 10, .002), C.gi2, { p: [0, .1, 0], s: [1, 1, 1.07] });
    H.add(blob(.032, { seed: 5, amp: .12, det: 1 }), C.gi2, { p: [0, .13, -.12] });
    for (const sg of [1, -1]) H.add(ribbon([[sg * .015, .13, -.135], [sg * .04, .07, -.17], [sg * .05, -.02, -.19], [sg * .07, -.08, -.2]], .045, .01, 8, 0, [1, 0, 0]), C.gi2, { m: 'double' });
    // 頭巾のしわ（額の重なり）
    if (heavy) { // 鉢金
      H.add(K.arcPlate(hr * 1.06, .012, -PI * .1, PI * 1.1, .026, 16), C.leather, { p: [0, .172, .0], s: [1, 1, 1.07] });
      H.add(K.extrude([[-.05, -.02], [.05, -.02], [.055, .02], [-.055, .02]], .01, .003), C.metal, { m: 'metal', p: [0, .172, .135], r: [-.12, 0, 0] });
      H.add(blob(.006, { det: 1, amp: 0 }), C.metal2, { m: 'metal', p: [-.04, .172, .143] }); H.add(blob(.006, { det: 1, amp: 0 }), C.metal2, { m: 'metal', p: [.04, .172, .143] });
    }

    // ---- 腕
    for (const [s, sg] of [['L', 1], ['R', -1]]) {
      const S = P['sh' + s], E = P['el' + s], Hd = P['ha' + s];
      S.add(blob(.07 * B, { det: 2, amp: 0 }), C.gi, { s: [1, .9, 1] });
      S.add(limb(.28, [[.068 * B, 0], [.074 * B, .3], [.066 * B, .75], [.056 * B, 1]]), C.gi);
      // 袖のくくり
      S.add(lathe([[.058 * B, -.24], [.062 * B, -.235], [.062 * B, -.215], [.058 * B, -.21]], 12), C.cord);
      // 肘から先：籠手
      E.add(blob(.05 * B, { det: 2, amp: 0 }), C.gi);
      E.add(limb(.24, [[.052 * B, 0], [.05 * B, .1], [.058 * B, .35], [.05 * B, .85], [.042 * B, 1]]), C.wrap, { paint: (c, x, y, z) => { if (frac(-y * 22 + Math.atan2(x, z) * .5) < .18) c.lerp(K.lin(C.wrap2), .55); } });
      E.add(K.arcPlate(.06 * B, .012, -PI * .5 + sg * PI * .5 - .9, -PI * .5 + sg * PI * .5 + .9, .16, 8), C.leather, { p: [0, -.13, 0] });
      for (let i = 0; i < 3; i++) E.add(rbox(.012, .045, .028, .004, 1), C.metal, { m: 'metal', p: [sg * .063 * B, -.07 - i * .055, 0] });
      E.add(lathe([[.058 * B, -.05], [.064 * B, -.045], [.064 * B, -.028], [.058 * B, -.024]], 12), C.leather);
      // 拳（手袋）
      Hd.add(rbox(.07, .085, .085, .025, 2), C.gi2, { p: [0, -.045, .008] });
      Hd.add(rbox(.03, .05, .03, .012, 2), C.gi2, { p: [-sg * -.035, -.04, .04], r: [0, 0, sg * .3] });
      Hd.add(rbox(.04, .05, .008, .004, 1), C.metal, { m: 'metal', p: [sg * .037, -.04, 0], r: [0, PI / 2, 0] });
      // 肩当て（左＝影鴉、両方＝鉄心）
      if (C.sode === 2 || s === 'L') {
        const n = heavy ? 4 : 3, rr = heavy ? .1 : .088;
        S.add(lathe([[.001, .06], [.05, .055], [.08, .03], [.092, -.0]], 14, -PI * .5 - sg * PI * .5 - 1.3, 2.6), heavy ? C.metal : C.leather, { m: heavy ? 'metal' : 'std', s: [B, 1, 1] });
        for (let i = 0; i < n; i++) S.add(K.arcPlate(rr + i * .006, .014, -1.25, 1.25, .055, 10, .004), i % 2 ? (heavy ? C.metal2 : C.gi2) : (heavy ? C.metal : C.leather), { m: heavy ? 'metal' : 'std', p: [0, -.0 - i * .05, 0], r: [0, sg > 0 ? 0 : PI, sg * .2], s: [B, 1, 1] });
        S.add(tube([[sg * .0, .05, .07], [sg * .06, .02, .08], [sg * .1, -.04, .06]], [.006, .006], 5, 6), C.cord);
      }
    }

    // ---- 脚（裁付袴 → 脚絆 → 足袋）
    for (const [s, sg] of [['L', 1], ['R', -1]]) {
      const Hp = P['hip' + s], Kn = P['kn' + s], An = P['an' + s];
      Hp.add(limb(.44, [[.09 * B, -.05], [.098 * B, .2], [.09 * B, .6], [.07 * B, .95], [.064 * B, 1.03]], 16), C.pants);
      // 袴のひだ（縦の線を少し暗く）
      Kn.add(blob(.062 * B, { det: 2, amp: 0 }), C.pants);
      Kn.add(limb(.4, [[.062 * B, 0], [.066 * B, .2], [.058 * B, .55], [.045 * B, .95], [.044 * B, 1]]), C.wrap, { paint: (c, x, y, z) => { const a = Math.atan2(x, z); if (frac(-y * 20 + a * .45 * sg) < .2) c.lerp(K.lin(C.wrap2), .5); } });
      // 膝当て
      Kn.add(K.arcPlate(.072 * B, .014, PI * .25, PI * .75, .09, 8), heavy ? C.metal : C.leather, { m: heavy ? 'metal' : 'std', p: [0, -.02, 0] });
      // 脚絆の紐
      for (const y of [-.08, -.36]) Kn.add(lathe([[.063 * B, y - .006], [.067 * B, y], [.063 * B, y + .006]], 12), C.cord);
      // 太ももの苦無入れ（右）
      if (s === 'R') {
        Hp.add(lathe([[.1 * B, -.2], [.104 * B, -.195], [.104 * B, -.17], [.1 * B, -.165]], 14), C.leather);
        Hp.add(rbox(.06, .1, .03, .01, 2), C.leather, { p: [-.095 * B, -.25, .02], r: [0, -PI / 2 + .3, 0] });
        for (let i = 0; i < 3; i++) { Hp.add(tube([[-.1 * B, -.2, -.01 + i * .02], [-.1 * B, -.13, -.01 + i * .02]], [.006, .006], 5, 2), C.wrap2); Hp.add(lathe([[.001, 0], [.012, -.004], [.001, -.01]], 8), C.metal, { m: 'metal', p: [-.1 * B, -.125, -.01 + i * .02] }); }
      }
      // 足袋（つま先が割れた形）
      An.add(blob(.045, { det: 2, amp: 0 }), C.tabi, { s: [1, .9, 1.1] });
      An.add(rbox(.085, .065, .17, .028, 2), C.tabi, { p: [0, -.03, .04] });
      An.add(rbox(.032, .045, .07, .016, 2), C.tabi, { p: [sg * .022, -.04, .14] });
      An.add(rbox(.048, .045, .065, .018, 2), C.tabi, { p: [-sg * .016, -.04, .135] });
      An.add(rbox(.092, .016, .25, .008, 1), C.sole, { p: [0, -.066, .055] });
      An.add(ribbon([[-.045, -.005, .06], [0, .015, .085], [.045, -.005, .06]], .012, .008, 6, 0, [0, 0, 1]), C.wrap2);
    }

    // ---- 背中の刀（影鴉＝忍刀1本、鉄心＝2本を交差）
    const sword = (m, len = .62) => {
      const C2 = P.chest, tsuka = (c, x, y, z) => { if (Math.abs(frac(y * 30 + Math.abs(x) * 30) - .5) < .22) c.copy(K.lin(C.ito)); };
      C2.add(rbox(.048, len, .03, .012, 2), C.saya, { mat: m.clone().multiply(mat([0, -len / 2, 0])), paint: (c, x, y) => { if (frac(y * 4) < .04) c.multiplyScalar(1.6); } });
      C2.add(lathe([[.001, -.006], [.026, -.006], [.028, -.0], [.026, .006], [.001, .006]], 14), C.metal2, { m: 'metal', mat: m.clone().multiply(mat([0, .008, 0], 0, [1, 1, .7])) });
      C2.add(rbox(.036, .2, .026, .01, 2), C.tsuka, { mat: m.clone().multiply(mat([0, .11, 0])), paint: tsuka });
      C2.add(lathe([[.001, 0], [.02, 0], [.016, .016], [.001, .018]], 10), C.metal2, { m: 'metal', mat: m.clone().multiply(mat([0, .21, 0], 0, [1, 1, .7])) });
      C2.add(rbox(.05, .02, .036, .006, 1), C.metal2, { m: 'metal', mat: m.clone().multiply(mat([0, -len, 0])) });
      // 下げ緒
      C2.add(ribbon([[0, -.12, .02], [.03, -.2, .03], [.0, -.28, .02]], .014, .006, 6), C.cord, { mat: m });
    };
    if (heavy) { sword(mat([.02, .05, -.17], [0, 0, -.62])); sword(mat([-.02, .05, -.19], [0, 0, .62])); }
    else sword(mat([.0, .05, -.17], [0, 0, -.5]), .64);

    for (const k in BLD) J[k].add(BLD[k].build(k));
    if (window.Gfx) Gfx.outline(root);
    root.userData.J = J;
    // 立ち姿（少し構えた形）
    pose(J, 'idle');
    return root;
  }

  function pose(J, k) {
    const r = (n, x, y, z) => J[n].rotation.set(x, y, z);
    if (k === 'idle') {
      r('shL', .1, 0, .2); r('elL', -.35, 0, 0); r('shR', .05, 0, -.18); r('elR', -.3, 0, 0);
      r('hipL', -.06, 0, .06); r('knL', .1, 0, 0); r('anL', -.04, 0, -.06);
      r('hipR', .1, 0, -.05); r('knR', .06, 0, 0); r('anR', -.16, 0, .05);
      r('spine', .04, 0, 0); r('chest', .02, .08, 0); r('head', -.04, -.08, 0);
    }
  }

  window.ArtNinja = { build, pose, PAL };
})();
