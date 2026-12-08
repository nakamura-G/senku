// 閃駆 — 閃の里 (the hub village). Hand-made layout, built through the helpers index.html passes in.
// Coordinates: y up, ground y=0, +z = north. The village is about 340m across (walls at ±170).
// B(x0,x1,y0,y1,z0,z1,mat,opt) = solid box (collision), D(geo,mat,x,y,z,ry,sx,sy,sz) = scenery only.
(function () {
  function build(c) {
    const { B, D, G, M, rng, setPool } = c;
    const HB = 170, info = { spawn: [0, 0, -36], spawnYaw: 0, spots: [], coins: [], walkers: [], deco: {} };

    // ---- ground, pond, mountains
    setPool(-130, -62, -40, 75);
    const ring = (x0, x1, z0, z1, h0, h1) => { // rocky mountains along the edge
      for (let x = x0; x < x1; x += 14) { const h = h0 + rng() * (h1 - h0); B(x, x + 14 + rng() * 6, 0, h, z0, z1, 'rock'); }
    };
    ring(-HB, HB, HB - 8, HB + 6, 42, 70); ring(-HB, HB, -HB - 6, -HB + 6, 30, 55);
    for (let z = -HB; z < HB; z += 14) { B(-HB - 6, -HB + 6 + rng() * 4, 0, 32 + rng() * 30, z, z + 14 + rng() * 6, 'rock'); B(HB - 6 - rng() * 4, HB + 6, 0, 32 + rng() * 30, z, z + 14 + rng() * 6, 'rock'); }
    B(-26, -14, 40, 41, 156, 166, 'wood'); info.coins.push([-20, 42.4, 160]);             // ledge on the north mountain

    // ---- the high terrace (高台), with a cave behind the waterfall
    const terr = (x0, x1, z0, z1, top) => { B(x0, x1, 0, top - .4, z0, z1, 'rock'); B(x0, x1, top - .4, top, z0, z1, 'grass'); };
    terr(-HB, -100, 75, HB, 16); terr(-86, HB, 75, HB, 16);
    B(-100, -86, 5, 15.6, 75, HB, 'rock'); B(-100, -86, 15.6, 16, 75, HB, 'grass'); B(-100, -86, 0, 5, 86, HB, 'rock');
    info.coins.push([-93, 1.3, 81]); info.deco.fall = { x0: -100, x1: -86, z: 74.6, y0: -1, y1: 16 };
    for (let k = 1; k <= 32; k++) B(18, 28, 0, k * .5, 43 + k - 1, 43 + k, 'stone');      // stone steps up to the terrace
    lantern(15.5, 0, 41); lantern(30.5, 0, 41); lantern(15.5, 16, 78); lantern(30.5, 16, 78);

    // ---- helpers for buildings
    function roof(x, y, z, w, d, rh, mat) { // hip roof: eaves slab + sloped top (stepped collision so you can stand on it)
      B(x - w / 2 - 1.4, x + w / 2 + 1.4, y, y + .5, z - d / 2 - 1.4, z + d / 2 + 1.4, mat || 'roof');
      D(G.roof, M[mat || 'roof'], x, y + .5 + rh / 2, z, 0, w + 2.6, rh, d + 2.6);
      for (let k = 1; k <= 3; k++) { const f = 1 - .7 * k / 4, W = (w + 2.6) * f, Dd = (d + 2.6) * f; B(x - W / 2, x + W / 2, y + .5, y + .5 + rh * k / 4, z - Dd / 2, z + Dd / 2, 'roof', { hide: true }); }
      return y + .5 + rh;
    }
    function house(x, z, w, d, h, face, opt = {}) {
      B(x - w / 2, x + w / 2, 0, h, z - d / 2, z + d / 2, opt.wall || 'plaster');
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) D(G.box, M.wood, x + sx * (w / 2 + .05), h / 2, z + sz * (d / 2 + .05), 0, .5, h, .5);
      D(G.box, M.wood, x, .5, z, 0, w + .2, 1, d + .2);                                   // dark base band
      const f = { n: [0, 1], s: [0, -1], e: [1, 0], w: [-1, 0] }[face], fx = x + f[0] * (w / 2 + .06), fz = z + f[1] * (d / 2 + .06), along = f[0] ? 0 : 1;
      D(G.box, M.paper, fx, h * .45, fz, 0, along ? Math.min(w * .5, 8) : .1, h * .45, along ? .1 : Math.min(d * .5, 8));   // lit shoji
      if (opt.noren) D(G.box, M[opt.noren], fx + f[0] * .3, h * .62, fz + f[1] * .3, 0, along ? 5 : .08, 1.6, along ? .08 : 5);
      let top = roof(x, h, z, w, d, opt.rh || Math.min(w, d) * .28, opt.roof);
      if (opt.second) { B(x - w * .3, x + w * .3, h + .5, h + 5, z - d * .3, z + d * .3, opt.wall || 'plaster'); top = roof(x, h + 5, z, w * .6, d * .6, Math.min(w, d) * .2, opt.roof); }
      return top;
    }
    function lantern(x, y, z) { // stone lantern (low: you can step over the base)
      B(x - .5, x + .5, y, y + 1.6, z - .5, z + .5, 'stone'); D(G.box, M.stone, x, y + 1.9, z, 0, 1.3, .3, 1.3); D(G.box, M.paper, x, y + 2.35, z, 0, .7, .6, .7); D(G.roof, M.stone, x, y + 2.95, z, 0, 1.5, .6, 1.5);
    }
    function sakura(x, z, s = 1, y = 0) {
      B(x - .5 * s, x + .5 * s, y, y + 5 * s, z - .5 * s, z + .5 * s, 'bark', { hide: true }); D(G.cyl, M.bark, x, y + 3 * s, z, 0, .9 * s, 6 * s, .9 * s);
      for (let i = 0; i < 5; i++) { const a = i * 1.3 + rng(), r = (1.2 + rng() * 1.5) * s; D(G.ball, M.sakura, x + Math.cos(a) * r, y + (6 + rng() * 2) * s, z + Math.sin(a) * r, 0, (2 + rng()) * s, (1.6 + rng() * .6) * s, (2 + rng()) * s); }
    }
    function pine(x, z, s = 1, y = 0) {
      B(x - .4 * s, x + .4 * s, y, y + 6 * s, z - .4 * s, z + .4 * s, 'bark', { hide: true }); D(G.cyl, M.bark, x, y + 3 * s, z, 0, .7 * s, 6 * s, .7 * s);
      for (let i = 0; i < 3; i++) D(G.cone, M.leaf, x, y + (5 + i * 2.2) * s, z, 0, (5 - i * 1.3) * s, 3 * s, (5 - i * 1.3) * s);
    }
    function spot(x, y, z, kind, label, face) { info.spots.push({ x, y, z, kind, label, face }); }
    function path(x0, x1, z0, z1, y = 0) { D(G.plane, M.dirt, (x0 + x1) / 2, y + .03, (z0 + z1) / 2, 0, x1 - x0, 1, z1 - z0, false); }

    // ---- roads
    path(-5, 5, -160, -28); path(28, 150, -6, 6); path(-60, -28, 6, 14); path(-75, -5, -94, -88); path(-5, 5, 28, 43);
    D(G.disc, M.stone, 0, .04, 0, 0, 30, 1, 30, false);                                    // central plaza

    // ---- the great sakura in the plaza (climb the branches; a coin on top)
    B(-1.4, 1.4, 0, 13, -1.4, 1.4, 'bark'); D(G.cyl, M.bark, 0, 7, 0, 0, 3.4, 14, 3.4);
    for (const [x0, x1, y, z0, z1] of [[1, 9, 9, -1, 1], [-9, -1, 11, -1, 1], [-1, 1, 13, 1, 8], [-1, 1, 15, -8, -1]]) B(x0, x1, y, y + .9, z0, z1, 'bark');
    for (let i = 0; i < 9; i++) { const a = i * .7, r = 4 + rng() * 4; D(G.ball, M.sakura, Math.cos(a) * r, 15 + rng() * 4, Math.sin(a) * r, 0, 5 + rng() * 2, 3.4, 5 + rng() * 2); }
    info.coins.push([0, 20.5, 0]);
    for (const [x, z] of [[-14, -14], [14, -14], [-14, 14], [14, 14]]) lantern(x, 0, z);

    // ---- mission hall (任務所) north of the plaza, with the notice board
    const hallTop = house(0, 46, 24, 12, 7, 's', { noren: 'noren', rh: 4, second: true });
    D(G.box, M.wood, 0, 3.2, 39.6, 0, 7, 4, .4); for (let i = 0; i < 6; i++) D(G.box, M.paper, -2.6 + (i % 3) * 2.6, 4.2 - Math.floor(i / 3) * 1.8, 39.3, 0, 1.6, 1.3, .1, false);
    spot(0, 0, 35, 'board', '任務所', 's'); info.coins.push([0, hallTop + 1.4, 46]);

    // ---- shopping street (east)
    house(48, 17, 16, 12, 6, 's', { noren: 'red' }); spot(48, 0, 9, 'tea', '茶屋', 's');
    for (const x of [44, 52]) { D(G.cyl, M.wood, x, 1.6, 8.5, 0, .15, 3.2, .15); D(G.cone, M.red, x, 3.4, 8.5, 0, 4, .8, 4); D(G.box, M.red, x, .5, 8.5, 0, 3, .4, 1, false); }
    house(68, 17, 14, 12, 6, 's'); house(86, 18, 16, 12, 7, 's', { second: true }); house(104, 17, 14, 12, 6, 's');
    house(49, -17, 18, 12, 6, 'n', { noren: 'noren' }); spot(49, 0, -9, 'shop', '道具屋', 'n');
    house(70, -17, 16, 12, 6, 'n', { noren: 'purple' }); spot(70, 0, -9, 'cloth', '呉服屋', 'n');
    house(90, -18, 16, 12, 7, 'n'); house(108, -17, 14, 12, 6, 'n');
    // blacksmith at the end of the street: open forge, tall chimney (coin on top)
    house(132, 12, 20, 14, 7, 's', { wall: 'wood' });
    B(138, 142, 0, 19, 10, 14, 'stone'); info.coins.push([140, 20.4, 12]);
    D(G.box, M.stone, 128, .8, 1.5, 0, 4, 1.6, 3); D(G.box, M.glow, 128, 1.7, 1.5, 0, 2.4, .3, 1.8, false); D(G.box, M.metal, 123.5, .6, 1, 0, 1.6, 1.2, .8);
    spot(124, 0, 3, 'smith', '鍛冶屋', 's'); info.deco.forge = [128, 2, 1.5];
    for (const x of [36, 60, 80, 100, 118]) { lantern(x, 0, 7.5); lantern(x, 0, -7.5); }

    // ---- homes west of the plaza and around the south road
    house(-42, 26, 14, 12, 6, 'e'); house(-42, 2, 14, 12, 6, 'e', { second: true }); house(-42, -24, 14, 12, 6, 'e');
    house(-26, -60, 14, 12, 6, 'e'); house(26, -60, 14, 12, 6, 'w'); house(-26, -86, 14, 12, 6, 'e', { second: true }); house(26, -88, 16, 12, 6, 'w');
    house(50, -50, 12, 10, 5, 'w'); house(40, 50, 14, 12, 6, 's'); house(64, 56, 12, 10, 5, 's');
    for (const [x, z] of [[-20, -40], [20, -40], [-20, -110], [20, -112], [32, 32], [-30, 40], [-55, -60], [60, -75]]) sakura(x, z, 1 + rng() * .3);

    // ---- arched red bridge over the pond (and a coin under it, under water)
    const seg = [0.5, 1, 1.5, 2, 2.5, 2.5, 2, 1.5, 1, .5];
    seg.forEach((t, i) => { const x0 = -60 - i * 7.2, x1 = x0 - 7.2; B(x1, x0, t - .5, t, 8, 12, 'red'); D(G.box, M.red, (x0 + x1) / 2, t + .6, 7.8, 0, 7.2, .2, .2, false); D(G.box, M.red, (x0 + x1) / 2, t + .6, 12.2, 0, 7.2, .2, .2, false); });
    for (const x of [-60, -132]) for (const z of [7.8, 12.2]) D(G.cyl, M.red, x, 1, z, 0, .3, 2.2, .3);
    info.coins.push([-96, -5.6, 10]); info.coins.push([-104, 14, 40]);               // under the bridge / high over the pond
    for (let i = 0; i < 6; i++) B(-124 + i * 9, -121 + i * 9, -8, -1.3 + (i % 2) * 2.3, 50 + (i % 3) * 6, 53 + (i % 3) * 6, 'rock');   // stepping rocks
    // west bank: a small shrine in the bamboo
    for (let i = 0; i < 26; i++) { const x = -165 + rng() * 32, z = -60 + rng() * 120; if (Math.abs(z - 10) < 6) continue; B(x - .6, x + .6, 0, 18 + rng() * 22, z - .6, z + .6, 'bamboo', { look: 'bamboo' }); }
    house(-150, 10, 8, 6, 4, 'e', { roof: 'red' });

    // ---- dojo (south-west) with a training yard
    house(-80, -122, 28, 18, 8, 'n', { rh: 5, noren: 'noren' }); spot(-80, 0, -108, 'dojo', '道場', 'n');
    for (let i = 0; i < 5; i++) { const x = -94 + i * 7; B(x - .45, x + .45, 0, 2.2, -98 - .45, -98 + .45, 'straw', { hide: true }); D(G.cyl, M.straw, x, 1.1, -98, 0, .9, 2.2, .9); }

    // ---- main gate and watchtower (south)
    B(-10, -7.5, 0, 12, -156.5, -153.5, 'red'); B(7.5, 10, 0, 12, -156.5, -153.5, 'red'); B(-12, 12, 12, 13.2, -157, -153, 'red'); B(-13.5, 13.5, 13.2, 13.8, -157.5, -152.5, 'roof');
    info.coins.push([0, 15.2, -155]);
    for (const [x, z] of [[-33, -143], [-27, -143], [-33, -137], [-27, -137]]) B(x - .3, x + .3, 0, 18, z - .3, z + .3, 'wood');
    B(-34, -26, 18, 18.8, -144, -136, 'wood'); roof(-30, 23, -140, 6, 6, 2.2); info.coins.push([-30, 20.2, -140]);
    for (let z = -150; z < -60; z += 18) { pine(-15, z + rng() * 6); pine(15, z + 9 + rng() * 6); }

    // ---- bamboo grove and hot spring (south-east)
    for (let i = 0; i < 70; i++) { const x = 92 + rng() * 70, z = -162 + rng() * 105; if (x > 104 && x < 142 && z > -132 && z < -98) continue; B(x - .6, x + .6, 0, 16 + rng() * 26, z - .6, z + .6, 'bamboo', { look: 'bamboo' }); }
    info.coins.push([126, 23, -64]);
    for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2, x = 122 + Math.cos(a) * 14, z = -115 + Math.sin(a) * 9.5; B(x - 1.2, x + 1.2, 0, .55, z - 1.2, z + 1.2, 'rock'); }
    info.deco.onsen = { x: 122, z: -115, rx: 12.5, rz: 8 };
    house(146, -112, 10, 12, 5, 'w', { wall: 'wood' });

    // ---- on the terrace: five-storey pagoda, chief's house, shrine with torii
    let y = 16; for (let i = 0; i < 5; i++) { const s = 11 - i * 1.6; B(60 - s / 2, 60 + s / 2, y, y + 5.5, 120 - s / 2, 120 + s / 2, i % 2 ? 'wood' : 'plaster'); y = roof(60, y + 5.5, 120, s, s, 1.6) - .2; }
    B(59.6, 60.4, y, y + 8, 119.6, 120.4, 'metal', { hide: true }); D(G.cyl, M.metal, 60, y + 4, 120, 0, .5, 8, .5); for (let i = 0; i < 5; i++) D(G.cyl, M.metal, 60, y + 1.5 + i * 1.2, 120, 0, 1.4, .2, 1.4);
    info.coins.push([60, y + 8.8, 120]);
    const chiefTop = house(-40, 126, 26, 16, 7, 's', { rh: 4.5, second: true, noren: 'noren' }); spot(-40, 16, 113, 'chief', '頭領の屋敷', 's');
    D(G.box, M.wood, -40, 16.4, 116.4, 0, 26, .8, 3);
    info.coins.push([-40, chiefTop + 1.2, 126]);
    for (let i = 0; i < 6; i++) { const z = 92 + i * 8; B(117, 118, 16, 22, z - .5, z + .5, 'red', { hide: true }); B(126, 127, 16, 22, z - .5, z + .5, 'red', { hide: true });
      D(G.cyl, M.red, 117.5, 19, z, 0, .9, 6, .9); D(G.cyl, M.red, 126.5, 19, z, 0, .9, 6, .9); D(G.box, M.red, 122, 22.2, z, 0, 13, .7, 1); D(G.box, M.wood, 122, 23, z, 0, 14, .5, 1.2); }
    const shrineTop = house(122, 148, 12, 10, 6, 's', { roof: 'red', rh: 3 }) ; spot(122, 16, 140, 'omikuji', '社（おみくじ）', 's');
    void shrineTop;
    for (const [x, z] of [[20, 100], [95, 100], [-75, 100], [140, 150], [-10, 150]]) sakura(x, z, 1.2, 16);
    for (const [x, z] of [[0, 90], [-20, 160], [90, 160], [150, 95]]) pine(x, z, 1.1, 16);

    // ---- people walking around (paths are loops of points)
    info.walkers = [
      [[-18, -18], [18, -18], [18, 18], [-18, 18]], [[30, 0], [120, 0]], [[0, -140], [0, -30]], [[-55, -40], [-55, 30]],
      [[12, -40], [12, -130], [-12, -130], [-12, -40]], [[100, -40], [40, -40]], [[-60, 90, 16], [40, 90, 16], [40, 150, 16]], [[-90, -90], [-60, -90]]
    ];
    info.targets = [[0, 22, 0], [60, 62, 128], [-30, 26, -140], [0, 18, -150], [-96, 7, 10], [-93, 2.5, 80], [140, 24, 12], [122, 27, 112],
      [-40, 30, 126], [48, 12, 17], [126, 6, -115], [-80, 18, -122]];
    return info;
  }
  window.SatoMap = { build };
})();
