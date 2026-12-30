// 以 three.js 基本幾何體組成的簡化 3D 動物模型（不需要外部模型檔）
// 想換成真實模型：把 .glb 檔放進 models/ 資料夾，檔名用動物 id（例如 models/koala.glb），檢視器會優先載入。
(function () {
  const mat = c => new THREE.MeshStandardMaterial({ color: new THREE.Color(c).multiplyScalar(0.7), roughness: 0.85, flatShading: true, side: THREE.DoubleSide });
  const add = (g, geo, c, p, rot, s) => {
    const m = new THREE.Mesh(geo, mat(c));
    m.position.set(...p); if (rot) m.rotation.set(...rot); if (s) m.scale.set(...s);
    g.add(m); return m;
  };
  const S = (g, c, r, p, s, rot) => add(g, new THREE.SphereGeometry(r, 18, 14), c, p, rot, s);
  const C = (g, c, rt, rb, h, p, rot, s) => add(g, new THREE.CylinderGeometry(rt, rb, h, 14), c, p, rot, s);
  const K = (g, c, r, h, p, rot, s) => add(g, new THREE.ConeGeometry(r, h, 14), c, p, rot, s);
  const HALF = Math.PI / 2, BLACK = 0x111111;
  const both = fn => [1, -1].forEach(fn);
  const eyes = (g, x, y, z, r = 0.07, c = BLACK) => both(k => S(g, c, r, [x, y, z * k]));
  // 兩點之間的圓柱（四肢、尾巴、鹿角都用它）
  const rod = (g, c, a, b, ra, rb = ra) => {
    const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A);
    const m = add(g, new THREE.CylinderGeometry(rb, ra, d.length(), 10), c, A.clone().add(B).multiplyScalar(0.5).toArray());
    m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); return m;
  };
  const path = (g, c, pts, r0, r1) => pts.slice(1).forEach((p, i) => {
    const n = pts.length - 1, r = t => r0 + (r1 - r0) * t;
    rod(g, c, pts[i], p, r(i / n), r((i + 1) / n)); S(g, c, r((i + 1) / n), p);
  });
  const branch = (g, y = 0, len = 4.4) => rod(g, 0x4a3322, [-len / 2, y, 0], [len / 2, y + 0.1, 0], 0.13);
  const film = (g, c, pts, z = 1) => { // 三角膜（翅膀、滑翔膜）
    const geo = new THREE.BufferGeometry(), v = [];
    for (let i = 1; i < pts.length - 1; i++) v.push(...pts[0], ...pts[i], ...pts[i + 1]);
    geo.setAttribute('position', new THREE.Float32BufferAttribute(v.map((n, i) => (i % 3 === 2 ? n * z : n)), 3)); geo.computeVertexNormals();
    add(g, geo, c, [0, 0, 0]);
  };

  // 四足動物：body 顏色與比例、頭、耳、尾巴都用參數調整
  const quad = (g, o) => {
    const { c, u = c, l = 1.3, h = 0.6, w = 0.6, leg = 0.7, lr = 0.13, lc = c, head = 0.42, hx = l + 0.25, hy, sn = 0.35, sr = 0.18, sc = c, nose = BLACK, ear = 'round', es = 0.2, ec = c, tail, eye = 0.06, dy = 0 } = o;
    const y = leg + h * 0.75 + dy, HY = hy ?? y + h * 0.35;
    S(g, c, 1, [0, y, 0], [l, h, w]); S(g, u, 1, [0.05, y - h * 0.18, 0], [l * 0.88, h * 0.88, w * 0.9]);
    if (hx > l + 0.3 || HY > y + h) rod(g, c, [l * 0.65, y + h * 0.2, 0], [hx - head * 0.3, HY, 0], h * 0.55, head * 0.75);
    S(g, c, head, [hx, HY, 0], [1.1, 0.95, 0.95]);
    if (sn) { rod(g, sc, [hx + head * 0.5, HY - head * 0.18, 0], [hx + head * 0.75 + sn, HY - head * 0.42, 0], sr * 1.35, sr); S(g, nose, sr * 0.75, [hx + head * 0.8 + sn, HY - head * 0.38, 0]); }
    eyes(g, hx + head * 0.62, HY + head * 0.28, head * 0.62, eye);
    both(k => {
      const e = [hx - head * 0.15, HY + head * 0.8, head * 0.6 * k];
      if (ear === 'round') S(g, ec, es, e, [0.45, 1, 1]);
      if (ear === 'point') K(g, ec, es * 0.6, es * 2, [e[0], e[1] + es * 0.6, e[2]], [0.25 * k, 0, 0.1], [0.6, 1, 1]);
      if (ear === 'long') S(g, ec, es, [e[0] - 0.05, e[1] + es * 1.4, e[2]], [0.35, 1.9, 0.75], [0.25 * k, 0, 0.25]);
      if (ear === 'side') S(g, ec, es, [e[0], e[1] - 0.1, e[2] + 0.15 * k], [0.4, 0.6, 1.5]);
    });
    if (leg) [-l * 0.6, l * 0.6].forEach(x => both(k => { rod(g, lc, [x, y - h * 0.3, w * 0.62 * k], [x, dy, w * 0.68 * k], lr * 1.35, lr); S(g, lc, lr * 1.15, [x + lr * 0.6, dy + lr * 0.4, w * 0.68 * k], [1.4, 0.5, 1]); }));
    if (tail) path(g, tail.c ?? c, tail.p.map(([x, ty]) => [-l * 0.9 + x, y + ty, 0]), tail.r0, tail.r1);
    return { y, HY, hx, l, h, w, head };
  };
  const spots = (g, c, m, n, r) => { for (let i = 0; i < n; i++) { const a = i * 2.4, x = -m.l * 0.75 + (i / n) * m.l * 1.5, q = Math.sqrt(1 - (x / m.l) ** 2), t = Math.sin(a) * 1.1; S(g, c, r, [x, m.y + m.h * q * Math.cos(t) * 0.97, m.w * q * Math.sin(t) * 0.97], [1, 0.6, 1]); } };
  const bands = (g, c, m, xs, t = 0.035) => xs.forEach(x => { const q = Math.sqrt(1 - (x / m.l) ** 2) * 1.015; add(g, new THREE.TorusGeometry(1, t, 6, 24, Math.PI), c, [x, m.y, 0], [0, HALF, 0], [m.w * q, m.h * q, 1]); });
  const spines = (g, c, m, dens = 9) => { for (let i = 0; i < dens; i++) for (let j = -3; j <= 3; j++) {
    const x = -m.l * 0.85 + (i / (dens - 1)) * m.l * 1.45, t = j * 0.42 + (i % 2) * 0.2, q = Math.sqrt(Math.max(0.05, 1 - (x / m.l) ** 2));
    const n = new THREE.Vector3(-0.45, Math.cos(t), Math.sin(t)).normalize(), p = new THREE.Vector3(x, m.y + m.h * q * Math.cos(t) * 0.9, m.w * q * Math.sin(t) * 0.9);
    rod(g, c, p.toArray(), p.clone().addScaledVector(n, 0.42).toArray(), 0.045, 0.006); } };

  // 袋鼠：直立、大後腿、粗尾巴
  const roo = (g, o) => {
    const { c, u, face = c, ear = 'long', es = 0.2, k = 1 } = o;
    S(g, c, 1, [-0.35, 1.25, 0], [0.75, 0.85, 0.6]); S(g, c, 0.55, [0.1, 2.1 * k, 0], [0.75, 1.25, 0.75], [0, 0, -0.35]); S(g, u, 0.5, [0.25, 1.75 * k, 0], [0.7, 1.35, 0.7], [0, 0, -0.3]);
    rod(g, c, [0.3, 2.5 * k, 0], [0.55, 3 * k, 0], 0.28, 0.2);
    const y = 3.15 * k; S(g, c, 0.32, [0.62, y, 0]); rod(g, face, [0.75, y - 0.03, 0], [1.2, y - 0.2, 0], 0.22, 0.13); S(g, BLACK, 0.09, [1.24, y - 0.17, 0]); eyes(g, 0.84, y + 0.1, 0.22, 0.05);
    both(s => {
      if (ear === 'long') S(g, c, es, [0.5, y + 0.5, 0.17 * s], [0.4, 1.9, 0.75], [0.2 * s, 0, 0]); else S(g, c, es, [0.52, y + 0.28, 0.24 * s], [0.5, 1, 1]);
      S(g, c, 0.5, [-0.25, 0.95, 0.42 * s], [1.15, 1, 0.55]); rod(g, c, [-0.15, 0.75, 0.48 * s], [-0.55, 0.2, 0.48 * s], 0.2, 0.12); rod(g, face, [-0.6, 0.1, 0.48 * s], [0.55, 0.08, 0.48 * s], 0.12, 0.09);
      rod(g, c, [0.35, 2.15 * k, 0.32 * s], [0.8, 1.6 * k, 0.32 * s], 0.13, 0.08); S(g, BLACK, 0.09, [0.83, 1.55 * k, 0.32 * s]);
    });
    path(g, c, [[-0.8, 1, 0], [-1.5, 0.45, 0], [-2.4, 0.15, 0], [-3, 0.18, 0]], 0.34, 0.1);
  };
  // 樹棲袋貂類：四足加上樹枝
  const possum = (g, o) => { branch(g, 0, 4.6); return quad(g, { l: 1, h: 0.55, w: 0.5, leg: 0.35, lr: 0.11, head: 0.42, sn: 0.16, sr: 0.13, nose: 0xe59a9a, dy: 0.12, eye: 0.09, ...o }); };
  // 倒掛的蝙蝠
  const bat = (g, o) => {
    const { c, n = c, hd = c, wing = 0x2b2320, sn = 0.3, es = 0.16, leaf } = o;
    branch(g, 3.3, 3.6);
    S(g, c, 0.6, [0, 1.95, 0], [0.75, 1.25, 0.8]); S(g, n, 0.46, [0, 1.2, 0], [0.95, 0.65, 1]); S(g, hd, 0.36, [0.1, 0.78, 0]);
    rod(g, hd, [0.2, 0.7, 0], [0.32 + sn, 0.52, 0], 0.2, 0.12); S(g, BLACK, 0.08, [0.36 + sn, 0.5, 0]); eyes(g, 0.36, 0.86, 0.22, 0.06);
    if (leaf) { S(g, 0xd9a0a0, 0.17, [0.5, 0.75, 0], [0.25, 1.2, 1.2]); }
    both(k => {
      S(g, hd, es, [-0.05, 0.52, 0.26 * k], [0.5, 1.6, 0.8], [-0.35 * k, 0, 0]);
      rod(g, c, [0, 2.5, 0.2 * k], [0, 3.3, 0.22 * k], 0.12, 0.07);
      const A = [0, 1.6, 0.4], W = [0.1, 0.9, 1.45], T = [-0.1, 2.3, 2.3], E = [-0.15, 2.75, 1.3], F = [0, 2.9, 0.25];
      film(g, wing, [A, W, T, E, F], k);
      rod(g, wing, [A[0], A[1], A[2] * k], [W[0], W[1], W[2] * k], 0.09, 0.06); rod(g, wing, [W[0], W[1], W[2] * k], [T[0], T[1], T[2] * k], 0.05, 0.02); rod(g, wing, [W[0], W[1], W[2] * k], [E[0], E[1], E[2] * k], 0.04, 0.02);
    });
  };
  // 鯨豚
  const whale = (g, o) => {
    const { c, u, l = 2.4, h = 0.75, beak = 0, fin = 0.7, flip = 0.9, square } = o;
    S(g, c, 1, [0, 0, 0], [l, h, h * 0.92]); if (u) S(g, u, 1, [l * 0.12, -h * 0.2, 0], [l * 0.85, h * 0.85, h * 0.82]);
    if (square) { S(g, c, 1, [l * 0.62, 0.08, 0], [l * 0.52, h * 1.02, h * 0.85]); rod(g, 0x9a948d, [l * 0.4, -h * 0.85, 0], [l * 1.02, -h * 0.72, 0], 0.12, 0.07); }
    if (beak) rod(g, c, [l * 0.88, -0.06, 0], [l + beak, -0.14, 0], 0.24, 0.13);
    path(g, c, [[-l * 0.75, 0, 0], [-l * 1.05, 0.05, 0], [-l * 1.28, 0.1, 0]], h * 0.5, 0.14);
    both(k => { S(g, c, 0.55, [-l * 1.38, 0.1, 0.5 * k], [0.55, 0.1, 1], [0, 0.55 * k, 0]); S(g, c, flip, [l * 0.34, -h * 0.5, h * 0.72 * k + flip * 0.4 * k], [0.32, 0.1, 0.95], [0.45 * k, 0.55 * k, 0]); });
    if (fin) K(g, c, 0.3, fin, [-l * 0.12, h + fin * 0.36, 0], [0, 0, 0.35], [1, 1, 0.3]);
    eyes(g, l * (square ? 0.45 : 0.78), square ? -0.25 : 0.02, h * (square ? 0.86 : 0.6), 0.05);
  };
  // 海獅與海豹
  const seal = (g, o) => {
    const { c, u, up = 1, ears = true, head = 0.4, sp, sn = 0.22 } = o;
    path(g, c, [[-2, 0.3, 0], [-1, 0.55, 0], [0, 0.75, 0], [0.7, 0.9 + up * 0.15, 0]], 0.22, 0.72); S(g, c, 0.78, [0.35, 0.82, 0], [1.3, 1, 0.95]);
    S(g, u, 0.72, [0.55, 0.72 + up * 0.05, 0], [1.05, 0.9, 0.9]);
    const hx = 1.25 + (1 - up) * 0.55, hy = 1.05 + up * 0.95; rod(g, c, [0.7, 1, 0], [hx, hy, 0], 0.62, head * 0.9); S(g, c, head, [hx + 0.05, hy + 0.05, 0]);
    rod(g, c, [hx + 0.2, hy, 0], [hx + 0.35 + sn, hy - 0.05, 0], head * 0.62, head * 0.42); S(g, BLACK, 0.09, [hx + 0.42 + sn, hy + 0.02, 0]); eyes(g, hx + 0.3, hy + 0.18, head * 0.65, 0.065);
    both(k => { if (ears) S(g, c, 0.09, [hx - 0.08, hy + 0.08, head * 0.95 * k], [1.4, 0.5, 0.6]); S(g, c, 0.6, [0.75, 0.22, 0.85 * k], [0.45, 0.12, 1.1], [0.35 * k, 0.5 * k, 0]); S(g, c, 0.42, [-2.2, 0.16, 0.25 * k], [1, 0.14, 0.5], [0, -0.4 * k, 0]); });
    if (sp) for (let i = 0; i < 26; i++) { const x = -0.6 + (i % 9) * 0.24, t = -1.1 + ((i * 7) % 10) * 0.24; S(g, sp, 0.05, [x, 0.82 + 0.76 * Math.cos(t), 0.72 * Math.sin(t)]); }
  };
  const mole = (g, c) => {
    S(g, c, 1, [0, 0.55, 0], [1.35, 0.55, 0.62]); S(g, c, 0.42, [1.2, 0.5, 0], [1.1, 0.9, 1]); S(g, 0xd98f7a, 0.26, [1.55, 0.52, 0], [0.55, 0.8, 1]);
    both(k => { rod(g, c, [0.8, 0.4, 0.5 * k], [1.15, 0.15, 0.72 * k], 0.16, 0.13); [0, 0.13].forEach(z => K(g, 0xe9d9c4, 0.11, 0.5, [1.42, 0.1, (0.66 + z) * k], [0, 0, -HALF])); S(g, 0xd98f7a, 0.2, [-1, 0.12, 0.5 * k], [1.3, 0.4, 0.9]); });
    path(g, 0xd98f7a, [[-1.25, 0.45, 0], [-1.7, 0.35, 0]], 0.13, 0.09);
  };
  const rat = (g, c, u, o = {}) => quad(g, { c, u, l: 1.15, h: 0.55, w: 0.52, leg: 0.28, lr: 0.08, lc: 0xe0b0a0, head: 0.4, sn: 0.28, sr: 0.13, nose: 0xe59a9a, ear: 'round', es: 0.24, ec: 0xd9a898, eye: 0.08, tail: { c: 0xb58a7a, p: [[0, 0], [-0.8, -0.35], [-1.7, -0.45], [-2.4, -0.3]], r0: 0.09, r1: 0.03 }, ...o });

  const M = {
    platypus(g) {
      const b = 0x5a4030; S(g, b, 1, [0, 0.45, 0], [1.5, 0.45, 0.7]); S(g, 0xb08a62, 1, [0.05, 0.36, 0], [1.3, 0.38, 0.6]); S(g, b, 0.45, [1.45, 0.5, 0], [1.1, 0.8, 0.95]);
      S(g, 0x3c3a40, 0.5, [2.1, 0.4, 0], [1.1, 0.2, 0.85]); S(g, b, 0.75, [-1.9, 0.38, 0], [1.1, 0.22, 0.75]); eyes(g, 1.7, 0.78, 0.22, 0.05);
      both(k => { S(g, 0x3c3a40, 0.36, [0.95, 0.12, 0.85 * k], [1.1, 0.14, 1], [0, 0.4 * k, 0]); S(g, 0x3c3a40, 0.28, [-1.05, 0.12, 0.75 * k], [1.1, 0.16, 0.9]); });
    },
    echidna(g) { const m = quad(g, { c: 0x4d3626, l: 1.2, h: 0.72, w: 0.8, leg: 0.22, lr: 0.16, head: 0.35, hx: 1.25, hy: 0.62, sn: 0.4, sr: 0.07, sc: 0x33302f, ear: 0, eye: 0.045 }); spines(g, 0xe2c27a, m, 10); },
    'long-beaked-echidna'(g) { const m = quad(g, { c: 0x4a4038, l: 1.25, h: 0.75, w: 0.75, leg: 0.5, lr: 0.17, head: 0.36, hx: 1.35, hy: 1.05, sn: 0, ear: 0, eye: 0.045 }); path(g, 0x3a3634, [[1.55, 1, 0], [2.1, 0.8, 0], [2.7, 0.45, 0]], 0.17, 0.07); spines(g, 0xcfc4ae, m, 6); },
    'tasmanian-devil'(g) { const m = quad(g, { c: 0x201d1e, l: 1.15, h: 0.6, w: 0.58, leg: 0.5, lr: 0.14, head: 0.52, sn: 0.28, sr: 0.22, ec: 0xb5686a, es: 0.24, tail: { p: [[0, 0.1], [-0.6, 0], [-1.2, -0.1]], r0: 0.16, r1: 0.06 } }); both(k => rod(g, 0xf2efe8, [0.85, m.y - 0.35, 0.02], [0.72, m.y - 0.05, 0.5 * k], 0.09, 0.05)); },
    'tiger-quoll'(g) { const m = quad(g, { c: 0x7a4a2c, u: 0xc9a878, l: 1.3, h: 0.5, w: 0.48, leg: 0.45, head: 0.38, sn: 0.28, sr: 0.13, nose: 0xe59a9a, tail: { p: [[0, 0.1], [-0.8, -0.1], [-1.7, -0.25]], r0: 0.15, r1: 0.08 } }); spots(g, 0xf4efe4, m, 26, 0.08); [0.4, 0.9, 1.4].forEach(x => S(g, 0xf4efe4, 0.08, [-1.17 - x, m.y + 0.1 - x * 0.18, 0.08])); },
    antechinus(g) { quad(g, { c: 0xb27a3e, u: 0xd9a865, l: 1.1, h: 0.5, w: 0.46, leg: 0.28, lr: 0.08, head: 0.36, sc: 0x7d7a78, sn: 0.4, sr: 0.09, nose: 0xe59a9a, es: 0.22, ec: 0xd9a898, eye: 0.075, tail: { p: [[0, 0.05], [-0.8, -0.2], [-1.7, -0.25]], r0: 0.08, r1: 0.04 } }); },
    numbat(g) { const m = quad(g, { c: 0x9c5a35, u: 0xe6d2b0, l: 1.25, h: 0.45, w: 0.42, leg: 0.45, lr: 0.09, head: 0.3, sn: 0.5, sr: 0.08, ear: 'point', es: 0.2, tail: { c: 0xa98a68, p: [[0, 0.1], [-0.6, 0.35], [-1.2, 0.9], [-1.5, 1.4]], r0: 0.16, r1: 0.22 } }); bands(g, 0xf6efe0, m, [-0.95, -0.7, -0.45, -0.2, 0.05]); both(k => rod(g, 0x2a1c16, [m.hx - 0.1, m.HY + 0.05, 0.27 * k], [m.hx + 0.55, m.HY - 0.08, 0.12 * k], 0.045, 0.03)); },
    thylacine(g) { const m = quad(g, { c: 0xb0884f, u: 0xcfae78, l: 1.55, h: 0.55, w: 0.45, leg: 1, lr: 0.12, head: 0.4, hx: 1.95, sn: 0.5, sr: 0.15, es: 0.2, tail: { p: [[0, 0.1], [-0.8, -0.2], [-1.8, -0.55]], r0: 0.18, r1: 0.05 } }); bands(g, 0x3a2716, m, [-1.35, -1.15, -0.95, -0.72, -0.48, -0.22, 0.05], 0.04); },
    bilby(g) { quad(g, { c: 0x9aa0a8, u: 0xf0ece6, l: 1.05, h: 0.6, w: 0.52, leg: 0.4, lr: 0.1, head: 0.36, sn: 0.55, sr: 0.08, nose: 0xe59a9a, ear: 'long', es: 0.36, ec: 0xe0a9a4, tail: { c: 0x2a2a2c, p: [[0, 0.05], [-0.6, 0], [-1.1, 0.1]], r0: 0.1, r1: 0.08 } }); S(g, 0xffffff, 0.12, [-2.15, 1.0, 0], [2.4, 1, 1]); },
    'southern-brown-bandicoot'(g) { quad(g, { c: 0x7b6243, u: 0xd8c7a6, l: 1.15, h: 0.65, w: 0.56, leg: 0.3, lr: 0.09, head: 0.38, sn: 0.4, sr: 0.09, es: 0.16, tail: { p: [[0, 0], [-0.5, -0.2], [-0.9, -0.3]], r0: 0.08, r1: 0.03 } }); },
    'long-nosed-bandicoot'(g) { quad(g, { c: 0x86725a, u: 0xf0e9db, l: 1.15, h: 0.6, w: 0.52, leg: 0.35, lr: 0.09, head: 0.36, sn: 0.75, sr: 0.07, nose: 0xe59a9a, ear: 'point', es: 0.24, ec: 0xd9b0a4, tail: { p: [[0, 0], [-0.5, -0.2], [-1, -0.35]], r0: 0.08, r1: 0.03 } }); },
    'red-kangaroo'(g) { roo(g, { c: 0xb0623a, u: 0xecd9c4, face: 0xc9a58a }); },
    'eastern-grey-kangaroo'(g) { roo(g, { c: 0x8f8271, u: 0xd5cabb, face: 0x6a5f52 }); },
    'tree-kangaroo'(g) { branch(g, 0, 4.6); const h = new THREE.Group(); quad(h, { c: 0x6b5a48, u: 0xcdb48c, l: 1, h: 0.62, w: 0.55, leg: 0.5, lr: 0.16, lc: 0x2c2622, head: 0.4, sc: 0x241f1d, sn: 0.25, sr: 0.18, es: 0.15, dy: 0.12, tail: { p: [[0, 0], [-0.7, -0.5], [-1, -1.4], [-0.9, -2.3]], r0: 0.18, r1: 0.12 } }); g.add(h); },
    quokka(g) { roo(g, { c: 0x86705a, u: 0xc2ae93, ear: 'round', es: 0.19, k: 0.86 }); },
    koala(g) {
      const c = 0x94959b; rod(g, 0x8a755c, [0.95, -0.4, 0], [1.05, 4.2, 0], 0.4, 0.34); S(g, c, 0.95, [0, 1.35, 0], [0.8, 1.1, 0.85]); S(g, 0xf0ede6, 0.6, [0.32, 1.6, 0], [0.7, 1, 0.8]);
      S(g, c, 0.62, [0.05, 2.75, 0], [0.95, 0.92, 1.05]); S(g, 0x2b2829, 0.2, [0.62, 2.7, 0], [0.6, 1.25, 0.8]); eyes(g, 0.52, 2.92, 0.28, 0.06);
      both(k => { S(g, c, 0.33, [-0.05, 3.15, 0.62 * k], [0.55, 1, 1]); S(g, 0xf0ede6, 0.2, [0.1, 3.12, 0.64 * k], [0.5, 1, 1]); rod(g, c, [0.2, 2, 0.6 * k], [0.95, 2.35, 0.42 * k], 0.22, 0.17); rod(g, c, [0, 0.75, 0.6 * k], [0.95, 0.75, 0.45 * k], 0.3, 0.2); });
    },
    'common-wombat'(g) { quad(g, { c: 0x7d7063, l: 1.45, h: 0.85, w: 0.82, leg: 0.4, lr: 0.22, head: 0.6, sn: 0.22, sr: 0.27, es: 0.17, tail: null }); },
    'hairy-nosed-wombat'(g) { quad(g, { c: 0x9d9287, l: 1.45, h: 0.82, w: 0.8, leg: 0.4, lr: 0.22, head: 0.55, sn: 0.3, sr: 0.27, sc: 0xd8d0c4, nose: 0xf0ebe2, ear: 'point', es: 0.24, tail: null }); },
    'sugar-glider'(g) {
      const c = 0x9ba1a6; S(g, c, 0.5, [0, 0, 0], [1.7, 0.5, 0.75]); S(g, c, 0.34, [1, 0.08, 0]); S(g, 0xe59a9a, 0.06, [1.34, 0.05, 0]); eyes(g, 1.2, 0.2, 0.2, 0.1); rod(g, 0x33302f, [1.25, 0.3, 0], [-0.7, 0.26, 0], 0.06, 0.05);
      both(k => { S(g, 0xd9a898, 0.17, [0.85, 0.34, 0.24 * k], [0.4, 1, 0.8]); film(g, 0xb9bdbf, [[0.55, 0, 0.15], [0.95, 0, 1.45], [-0.9, 0, 1.35], [-0.75, 0, 0.15]], k); rod(g, c, [0.55, 0, 0.2 * k], [0.95, 0.02, 1.45 * k], 0.09, 0.06); rod(g, c, [-0.7, 0, 0.2 * k], [-0.9, 0.02, 1.35 * k], 0.1, 0.06); });
      path(g, 0x7f858a, [[-0.8, 0, 0], [-1.6, 0.1, 0], [-2.6, 0, 0]], 0.17, 0.13);
    },
    'brushtail-possum'(g) { possum(g, { c: 0x8d9096, u: 0xe8dfcf, ear: 'point', es: 0.27, ec: 0xcf9a86, tail: { c: 0x2f2d2e, p: [[0, 0], [-0.6, -0.5], [-0.7, -1.2], [-0.4, -1.7]], r0: 0.16, r1: 0.2 } }); },
    'ringtail-possum'(g) { possum(g, { c: 0x7c5b45, u: 0xe0c7a4, ear: 'round', es: 0.17, ec: 0xc98a78, tail: { c: 0xd9c3a5, p: [[0, 0], [-0.5, -0.5], [-0.5, -1.1], [-0.1, -1.3], [0.1, -1]], r0: 0.11, r1: 0.05 } }); },
    'musky-rat-kangaroo'(g) { quad(g, { c: 0x6b3f28, u: 0x8a5a3e, l: 1.1, h: 0.68, w: 0.55, leg: 0.35, lr: 0.11, head: 0.36, sc: 0x6d625c, sn: 0.38, sr: 0.1, es: 0.18, tail: { c: 0x4a3830, p: [[0, 0], [-0.6, -0.4], [-1.4, -0.65]], r0: 0.09, r1: 0.05 } }); },
    'southern-marsupial-mole'(g) { mole(g, 0xe8cf9c); }, 'northern-marsupial-mole'(g) { mole(g, 0xf0dcb4); },
    'grey-headed-flying-fox'(g) { bat(g, { c: 0x4a4547, n: 0xc06a2a, hd: 0xa7a39f }); },
    'black-flying-fox'(g) { bat(g, { c: 0x1f1b1c, n: 0x4a2a20, hd: 0x1f1b1c, wing: 0x18130f }); },
    'diadem-leaf-nosed-bat'(g) { bat(g, { c: 0x7a5236, n: 0xd8c09a, hd: 0x9a6c48, wing: 0x3a2a22, sn: 0.05, es: 0.24, leaf: true }); },
    'goulds-wattled-bat'(g) { bat(g, { c: 0x5a4334, n: 0x1e1a1a, hd: 0x1e1a1a, sn: 0.04, es: 0.15 }); },
    'hopping-mouse'(g) {
      const c = 0xc29a63; quad(g, { c, u: 0xf4eee2, l: 0.9, h: 0.58, w: 0.5, leg: 0, head: 0.42, hx: 0.95, hy: 1.35, sn: 0.22, sr: 0.12, nose: 0xe59a9a, ear: 'long', es: 0.24, ec: 0xe0b0a0, eye: 0.1, dy: 0.45 });
      both(k => { S(g, c, 0.36, [-0.45, 0.55, 0.35 * k], [1, 1, 0.55]); rod(g, 0xe8c9b4, [-0.6, 0.35, 0.4 * k], [-0.75, 0.08, 0.4 * k], 0.09, 0.06); rod(g, 0xe8c9b4, [-0.8, 0.06, 0.4 * k], [0.35, 0.05, 0.42 * k], 0.07, 0.05); rod(g, 0xe8c9b4, [0.6, 0.7, 0.2 * k], [0.85, 0.42, 0.18 * k], 0.06, 0.04); });
      path(g, 0xc9a07a, [[-0.75, 0.75, 0], [-1.5, 0.5, 0], [-2.3, 0.75, 0], [-3, 1.25, 0]], 0.06, 0.04); S(g, 0x3a302a, 0.1, [-3.05, 1.3, 0], [2, 1, 1]);
    },
    'plains-mouse'(g) { rat(g, 0x9a8c74, 0xf2ece0, { h: 0.62, l: 1.05 }); },
    'water-rat'(g) { const m = rat(g, 0x3b2f28, 0xc98f3e, { l: 1.4, h: 0.55, head: 0.42, es: 0.12, ec: 0x3b2f28, sr: 0.18, tail: { c: 0x2a2320, p: [[0, 0], [-0.8, -0.3], [-1.5, -0.4]], r0: 0.14, r1: 0.1 } }); path(g, 0xf4f1ea, [[-2.76, m.y - 0.4, 0], [-3.4, m.y - 0.35, 0]], 0.1, 0.05); },
    'brown-rat'(g) { rat(g, 0x7a6450, 0xb9a894, { h: 0.62, es: 0.17, tail: { c: 0xb58a7a, p: [[0, 0], [-0.7, -0.4], [-1.5, -0.5]], r0: 0.11, r1: 0.04 } }); },
    'black-rat'(g) { rat(g, 0x3b3a3e, 0x77747a, { h: 0.5, es: 0.27, tail: { c: 0x4a4446, p: [[0, 0], [-0.9, -0.3], [-1.9, -0.3], [-2.8, 0.1]], r0: 0.09, r1: 0.03 } }); },
    'house-mouse'(g) { rat(g, 0x9b8468, 0xcdbca2, { l: 0.95, h: 0.52, head: 0.42, es: 0.3, sn: 0.2 }); },
    'wild-boar'(g) { const m = quad(g, { c: 0x3f342d, l: 1.6, h: 0.82, w: 0.62, leg: 0.75, lr: 0.14, lc: 0x2a231f, head: 0.55, hy: 1.35, sn: 0.62, sr: 0.2, nose: 0x8a6a60, ear: 'point', es: 0.24, tail: { p: [[0, 0.1], [-0.4, -0.2], [-0.5, -0.6]], r0: 0.06, r1: 0.05 } }); both(k => K(g, 0xf4efe2, 0.06, 0.3, [m.hx + 0.75, m.HY - 0.12, 0.2 * k], [0.4 * k, 0, -0.3])); for (let i = 0; i < 9; i++) K(g, 0x241d19, 0.07, 0.35, [0.9 - i * 0.24, m.y + 0.86 * Math.sqrt(1 - ((0.9 - i * 0.24) / 1.6) ** 2) + 0.05, 0], [0, 0, 0.3]); },
    camel(g) { const c = 0xb98a56, y = 2.55; S(g, c, 1, [0, y, 0], [1.5, 0.75, 0.62]); S(g, 0x8f6439, 0.62, [-0.1, y + 0.75, 0], [1, 1.05, 0.75]); path(g, c, [[1.2, y + 0.05, 0], [1.9, y - 0.05, 0], [2.35, y + 0.75, 0], [2.45, y + 1.35, 0]], 0.42, 0.24); S(g, c, 0.33, [2.6, y + 1.45, 0], [1.2, 0.9, 0.85]); rod(g, c, [2.75, y + 1.4, 0], [3.2, y + 1.22, 0], 0.24, 0.18); eyes(g, 2.82, y + 1.58, 0.22, 0.05); both(k => { S(g, c, 0.11, [2.45, y + 1.75, 0.2 * k]); [-0.95, 0.95].forEach(x => { rod(g, c, [x, y - 0.35, 0.36 * k], [x + 0.05, 1.15, 0.38 * k], 0.22, 0.13); rod(g, c, [x + 0.05, 1.15, 0.38 * k], [x, 0.1, 0.38 * k], 0.13, 0.1); S(g, 0x8f6439, 0.2, [x + 0.05, 0.08, 0.38 * k], [1.2, 0.4, 1]); }); }); path(g, 0x8f6439, [[-1.45, y + 0.2, 0], [-1.7, y - 0.8, 0]], 0.07, 0.09); },
    brumby(g) { const c = 0x5b3521; quad(g, { c, l: 1.55, h: 0.72, w: 0.58, leg: 1.6, lr: 0.12, lc: 0x2c1d16, head: 0.36, hx: 2.35, hy: 3.35, sn: 0.7, sr: 0.17, ear: 'point', es: 0.16, tail: { c: 0x17110f, p: [[0, 0.3], [-0.35, -0.3], [-0.4, -1.3]], r0: 0.12, r1: 0.17 } }); path(g, 0x17110f, [[2.2, 3.72, 0], [1.75, 3.3, 0], [1.25, 2.8, 0], [0.85, 2.75, 0]], 0.1, 0.13); },
    'red-deer'(g) { const c = 0x8f4f2c; quad(g, { c, u: 0xb98660, l: 1.45, h: 0.62, w: 0.5, leg: 1.5, lr: 0.09, head: 0.33, hx: 2.1, hy: 3.05, sn: 0.45, sr: 0.13, ear: 'side', es: 0.17, tail: { c: 0xe6cfae, p: [[0, 0.3], [-0.25, 0.05]], r0: 0.1, r1: 0.07 } }); both(k => { path(g, 0xd8c3a0, [[2, 3.3, 0.14 * k], [1.75, 3.9, 0.55 * k], [1.95, 4.5, 0.8 * k], [2.25, 4.95, 0.7 * k]], 0.075, 0.03); [[[1.95, 3.45, 0.24 * k], [2.55, 3.75, 0.35 * k]], [[1.75, 3.9, 0.55 * k], [2.3, 4.15, 0.65 * k]], [[1.95, 4.5, 0.8 * k], [1.75, 5, 1 * k]]].forEach(([a, b]) => rod(g, 0xd8c3a0, a, b, 0.05, 0.02)); }); },
    'humpback-whale'(g) { whale(g, { c: 0x2b3238, u: 0xd9dcda, l: 2.5, h: 0.78, fin: 0.35, flip: 1.35 }); for (let i = 0; i < 9; i++) S(g, 0x49535a, 0.06, [1.7 + (i % 3) * 0.22, 0.52 - (i % 3) * 0.12, ((i / 3) | 0) * 0.2 - 0.2]); },
    'sperm-whale'(g) { whale(g, { c: 0x5a5e63, l: 2.4, h: 0.72, fin: 0.25, flip: 0.5, square: true }); },
    'bottlenose-dolphin'(g) { whale(g, { c: 0x7c8b98, u: 0xdfe4e6, l: 1.9, h: 0.62, beak: 0.45, fin: 0.75, flip: 0.65 }); },
    orca(g) { whale(g, { c: 0x14181c, u: 0xf4f4f0, l: 2.2, h: 0.78, fin: 1.4, flip: 0.85 }); both(k => S(g, 0xf4f4f0, 0.24, [1.55, 0.22, 0.52 * k], [1.5, 0.6, 0.3], [0, 0.35 * k, 0])); S(g, 0x9aa0a0, 0.35, [-0.85, 0.66, 0], [1.3, 0.25, 1]); },
    dugong(g) { whale(g, { c: 0xa09484, u: 0xc8bba8, l: 1.85, h: 0.82, fin: 0, flip: 0.65 }); S(g, 0xa09484, 0.55, [1.6, 0, 0], [1, 0.95, 1]); S(g, 0xb8a897, 0.42, [2, -0.28, 0], [0.75, 0.9, 1.1]); both(k => S(g, 0x4a423a, 0.05, [2.2, 0.08, 0.13 * k])); },
    'nz-fur-seal'(g) { seal(g, { c: 0x4b3f37, u: 0x7a6652, sn: 0.32, head: 0.36 }); },
    'australian-sea-lion'(g) { seal(g, { c: 0x8c8a88, u: 0xe9dcc0 }); },
    'leopard-seal'(g) { seal(g, { c: 0x626a72, u: 0xc9ced0, up: 0.2, ears: false, head: 0.46, sn: 0.45, sp: 0x2c3136 }); },
    'red-fox'(g) { quad(g, { c: 0xc4602a, u: 0xe9dccb, l: 1.3, h: 0.5, w: 0.42, leg: 0.85, lr: 0.08, lc: 0x2a1f1c, head: 0.38, sn: 0.42, sr: 0.1, ear: 'point', es: 0.25, ec: 0x3a2620, tail: { p: [[0, 0.1], [-0.7, -0.15], [-1.5, -0.35]], r0: 0.18, r1: 0.24 } }); S(g, 0xf6f2ea, 0.22, [-2.85, 0.92, 0], [1.4, 1, 1]); },
    'feral-cat'(g) { const m = quad(g, { c: 0x8c7a64, u: 0xb7a78f, l: 1.2, h: 0.5, w: 0.42, leg: 0.75, lr: 0.09, head: 0.42, sn: 0.1, sr: 0.15, nose: 0xd98f8a, ear: 'point', es: 0.22, eye: 0.075, tail: { p: [[0, 0.1], [-0.6, 0.1], [-1.1, 0.6], [-1.2, 1.2]], r0: 0.1, r1: 0.08 } }); bands(g, 0x3b3129, m, [-0.85, -0.55, -0.25, 0.05, 0.35], 0.03); }
  };
  window.buildModel = id => { const g = new THREE.Group(); (M[id] || M.quokka)(g); return g; };
  window.MODEL_IDS = Object.keys(M);
})();
