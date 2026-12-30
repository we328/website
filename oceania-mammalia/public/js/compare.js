// 跨物種對比尺：把兩種動物的實拍去背照，依真實體長比例合成到同一個場景
(function () {
  const selA = document.getElementById('selA'), selB = document.getElementById('selB'), out = document.getElementById('cmp');
  const opts = Object.entries(CATEGORIES).map(([k, v]) => `<optgroup label="${v}">${ANIMALS.filter(a => a.cat === k).map(a => `<option value="${a.id}">${a.name}</option>`).join('')}</optgroup>`).join('');
  selA.innerHTML = selB.innerHTML = opts;
  const valid = (id, def) => (ANIMALS.some(x => x.id === id) ? id : def);
  const q = new URLSearchParams(location.search);
  selA.value = valid(q.get('a'), 'red-kangaroo'); selB.value = valid(q.get('b'), 'tasmanian-devil');
  const get = id => ANIMALS.find(x => x.id === id);

  const scale = a => {
    const code = statusCode(a);
    if (!code) return '<div class="cmp-scale none">IUCN 未評估或資料不足，無法標示等級</div>';
    const names = { LC: '無危', NT: '近危', VU: '易危', EN: '瀕危', CR: '極危', EX: '已滅絕' };
    return `<div class="cmp-scale">${STATUS_ORDER.map(s => `<span class="${s === code ? 'on lv-' + s : ''}"><b>${s}</b>${names[s]}</span>`).join('')}</div>`;
  };
  const bar = (a, v, max, fmt) => `<div class="cmp-row"><span class="cmp-lab">${a.name}</span><div class="cmp-track"><i style="width:${Math.max((v / max) * 100, 1.2)}%"></i></div><b>${fmt(v)}</b></div>`;

  /* ---------- 場景合成 ---------- */
  const cache = {};
  const load = src => (cache[src] = cache[src] || new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => { delete cache[src]; no(new Error(src)); }; i.src = src; }));
  const layer = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };
  const rnd = s => () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646; // 固定種子，重畫時草葉不會跳動

  // 以 cover 方式鋪滿背景，並讓背景的地面線對齊 groundY
  const cover = (g, img, x, y, w, h, line, groundY) => {
    let k = Math.max(w / img.width, h / img.height);
    if (line) k = Math.max(k, (groundY - y) / (img.height * line), (y + h - groundY) / (img.height * (1 - line)));
    const iw = img.width * k, ih = img.height * k;
    const oy = line ? groundY - ih * line : y + (h - ih) / 2;
    g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip();
    g.drawImage(img, x + (w - iw) / 2, oy, iw, ih); g.restore();
  };

  // 去背照 → 依場景微調色調；flip 讓兩隻動物面對面
  const sprite = (img, w, h, flip, tint) => {
    const c = layer(w, h), g = c.getContext('2d');
    g.imageSmoothingQuality = 'high';
    if (flip) { g.translate(c.width, 0); g.scale(-1, 1); }
    g.drawImage(img, 0, 0, c.width, c.height);
    g.setTransform(1, 0, 0, 1, 0, 0);
    if (tint) { g.globalCompositeOperation = 'source-atop'; g.fillStyle = tint; g.fillRect(0, 0, c.width, c.height); }
    return c;
  };
  const shadeBottom = (c, a) => { const g = c.getContext('2d'), l = g.createLinearGradient(0, c.height * 0.55, 0, c.height); l.addColorStop(0, 'rgba(25,18,8,0)'); l.addColorStop(1, `rgba(25,18,8,${a})`); g.globalCompositeOperation = 'source-atop'; g.fillStyle = l; g.fillRect(0, 0, c.width, c.height); g.globalCompositeOperation = 'source-over'; };
  // 影子：把輪廓塗黑、縮小再放大來模糊（不依賴 ctx.filter，iPhone 也能用）
  const castShadow = (g, sp, x, y, w, h, sc) => {
    const k = 18, t = layer(k * 1.6, k * 1.6), tg = t.getContext('2d');
    tg.drawImage(sp, k * 0.3, k * 0.3, k, k); tg.globalCompositeOperation = 'source-in'; tg.fillStyle = '#1a1206'; tg.fillRect(0, 0, t.width, t.height);
    g.save(); g.globalAlpha = sc.cast; g.imageSmoothingQuality = 'high';
    g.translate(x + w * 0.5, y); g.transform(1, 0, sc.skew, 1, 0, 0);
    g.drawImage(t, -w * 0.8, -h * 0.17, w * 1.6, h * 0.27); g.restore();
    const cx = x + w / 2, r = g.createRadialGradient(0, 0, 0, 0, 0, 1);
    r.addColorStop(0, `rgba(20,14,6,${sc.contact})`); r.addColorStop(0.6, `rgba(20,14,6,${sc.contact * 0.45})`); r.addColorStop(1, 'rgba(20,14,6,0)');
    g.save(); g.translate(cx, y - h * 0.015); g.scale(w * 0.54, Math.max(h * 0.05, w * 0.035)); g.fillStyle = r; g.beginPath(); g.arc(0, 0, 1, 0, 7); g.fill(); g.restore();
  };
  // 腳邊的草葉：取用背景同一片草地的顏色，讓腳自然踩進草裡
  const grass = (g, src, x, y, w, amt, W, H, seed) => {
    const R = rnd(seed), bh = Math.max(5, amt), pad = bh * 2, c = layer(w + pad * 2, bh * 2.4), t = c.getContext('2d'), n = Math.round((c.width / bh) * 9);
    t.fillStyle = '#000';
    for (let i = 0; i < n; i++) {
      const px = R() * c.width, e = Math.min(px, c.width - px) / pad, ht = bh * (0.35 + R() * 1.05) * Math.min(1, 0.25 + e), lean = (R() - 0.5) * bh * 0.7, tw = Math.max(0.8, bh * 0.045);
      const base = c.height - R() * bh * 0.35; t.globalAlpha = 0.55 + R() * 0.45;
      t.beginPath(); t.moveTo(px - tw, base); t.quadraticCurveTo(px + lean * 0.3, base - ht * 0.6, px + lean, base - ht); t.quadraticCurveTo(px + lean * 0.3 + tw, base - ht * 0.5, px + tw, base); t.fill();
    }
    t.globalAlpha = 1; t.globalCompositeOperation = 'source-in';
    const X = x - pad, Y = y - bh * 1.9, sy = Math.min(H - c.height, Y + bh * 1.6);
    t.drawImage(src, clampN(X, 0, W - c.width), Math.max(0, sy), c.width, c.height, 0, 0, c.width, c.height);
    g.drawImage(c, X, Y);
  };
  const clampN = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

  // 樹枝：鏡射接續成橫跨畫面的長度，並帶一點自然的彎曲；兩隻都住樹上時共用同一根
  const bend = (x, th) => Math.sin(x * 0.0021 + 0.7) * th * 0.32 + Math.sin(x * 0.0057) * th * 0.09;
  const branch = (g, img, W, y, th) => {
    const k = th / img.height, pw = img.width * k, strip = layer(W + pw, th), t = strip.getContext('2d');
    for (let i = 0, p = 0; p < strip.width; i++, p += pw - 1) { t.save(); if (i % 2) { t.translate(p + pw, 0); t.scale(-1, 1); t.drawImage(img, 0, 0, pw, th); } else t.drawImage(img, p, 0, pw, th); t.restore(); }
    for (let x = 0; x < W; x += 3) { const h = th * (1 - 0.28 * (x / W)); g.drawImage(strip, x, 0, 4, th, x, y + bend(x, th) + (th - h) * 0.3, 4, h); }
  };

  // 海面分界（半水面攝影）
  const waterline = (g, W, y, H) => {
    const wave = x => y + Math.sin(x * 0.0061 + 0.6) * H * 0.008 + Math.sin(x * 0.0173) * H * 0.004;
    const path = d => { g.beginPath(); g.moveTo(0, wave(0) + d); for (let x = 8; x <= W + 8; x += 8) g.lineTo(x, wave(x) + d); };
    [[-H * 0.006, H * 0.022, 'rgba(70,110,120,.22)'], [0, H * 0.012, 'rgba(190,222,228,.38)'], [H * 0.001, H * 0.0035, 'rgba(240,250,252,.75)'], [H * 0.012, H * 0.018, 'rgba(8,50,72,.28)']].forEach(([d, lw, s]) => { path(d); g.lineWidth = lw; g.strokeStyle = s; g.stroke(); });
    return wave;
  };

  const NICE = [0.01, 0.02, 0.05, 0.1, 0.2, 0.5, 1, 2, 5, 10];
  let token = 0;
  async function compose(fig, a, b) {
    const my = ++token, cv = fig.querySelector('canvas'), msg = fig.querySelector('.scene-msg');
    const list = [a, b].map((x, i) => ({ x, i, c: CUTOUTS[x.id], s: EXTRA[x.id] })), has = list.filter(o => o.c);
    const portrait = fig.clientWidth < 620;
    const [W, H] = portrait ? [1000, 1180] : [1600, 900];
    const land = has.filter(o => o.c.zone === 'land'), water = has.filter(o => o.c.zone !== 'land'), split = land.length > 0 && water.length > 0;
    const waterKey = water.some(o => o.c.zone === 'sea') ? 'sea' : 'fresh', landKey = land.length ? (land.find(o => o.c.scene === 'shore' || split) ? 'shore' : land[0].c.scene) : null;
    const needBranch = has.some(o => o.c.place === 'branch' || o.c.place === 'hang');
    msg.textContent = '合成中…'; msg.hidden = false;
    let imgs, bgL, bgW, br;
    try {
      [bgL, bgW, br, ...imgs] = await Promise.all([landKey && load(`images/scenes/${SCENES[landKey].file}`), water.length && load(`images/scenes/${SCENES[waterKey].file}`), needBranch && load('images/scenes/branch.webp'), ...has.map(o => load(`images/cutouts/${o.x.id}.webp`))]);
    } catch (e) { if (my === token) msg.textContent = '圖片載入失敗，請重新整理後再試。'; return; }
    if (my !== token) return;
    has.forEach((o, i) => (o.img = imgs[i]));

    // 1. 依真實體長算出同一比例尺下的大小；太小的放大到看得清楚，並標示倍數
    const unit = o => { const w = o.s.L / o.c.f; return [w, (w * o.img.height) / o.img.width]; };
    const boxOf = o => {
      if (split) return o.c.zone === 'land' ? [W * (portrait ? 0.86 : 0.62), H * 0.40] : [W * (portrait ? 0.92 : 0.74), H * 0.40];
      const solo = has.length === 1; return [W * (solo ? 0.7 : 0.8), H * (o.c.zone === 'land' ? 0.7 : 0.62)];
    };
    has.forEach(o => { [o.uw, o.uh] = unit(o); [o.bw, o.bh] = boxOf(o); o.k = 1; });
    let ppm = Math.min(...has.map(o => Math.min(o.bw / o.uw, o.bh / o.uh)));
    const minSide = portrait ? 190 : 170, avail = W * 0.93;
    for (let n = 0; n < 24; n++) {
      has.forEach(o => { const m = Math.max(o.uw, o.uh) * ppm; o.k = m < minSide ? minSide / m : 1; o.w = o.uw * ppm * o.k; o.h = o.uh * ppm * o.k; });
      if (split || has.reduce((t, o) => t + o.w, 0) <= avail) break;
      ppm *= 0.94;
    }

    // 2. 畫背景
    cv.width = W; cv.height = H;
    const g = cv.getContext('2d'); g.imageSmoothingQuality = 'high';
    const wy = split ? H * 0.5 : 0, base = SCENES[landKey] || {}, groundY = split ? H * 0.445 : H * (portrait ? 0.8 : 0.86);
    if (landKey) cover(g, bgL, 0, 0, W, split ? wy + H * 0.02 : H, split ? 0.6 : base.line, groundY);
    const clean = layer(W, H); clean.getContext('2d').drawImage(cv, 0, 0);
    if (water.length) {
      g.save();
      if (split) { g.beginPath(); g.moveTo(0, H); const f = x => wy + Math.sin(x * 0.0061 + 0.6) * H * 0.008 + Math.sin(x * 0.0173) * H * 0.004; for (let x = 0; x <= W; x += 8) g.lineTo(x, f(x)); g.lineTo(W, H); g.closePath(); g.clip(); }
      cover(g, bgW, 0, wy ? wy - H * 0.02 : 0, W, H - (wy ? wy - H * 0.02 : 0)); g.restore();
      if (split) waterline(g, W, wy, H);
    }

    // 3. 擺放動物：左右各一隻、面對面；陸上踩同一條地面線
    const total = has.reduce((t, o) => t + o.w, 0), gap = has.length > 1 ? Math.min(W * 0.09, Math.max(W * 0.02, (W * 0.96 - total) / 3)) : 0;
    let x = (W - total - gap) / 2;
    const perched = has.filter(o => o.c.zone === 'land' && o.c.place !== 'ground');
    const bth = clampN(Math.max(0, ...perched.map(o => o.h * o.c.thick)), 12, H * 0.085);
    // 樹枝高度：上面坐得下、下面掛得住，尾巴也不碰到地面
    const up = Math.max(0, ...perched.map(o => o.h * o.c.grip)), down = Math.max(0, ...perched.map(o => o.h * (1 - o.c.grip)));
    const head = H * (portrait && !split ? 0.13 : 0.035), by = clampN(H * (split ? 0.24 : 0.36), up + head, Math.max(up + head, groundY - down - H * 0.02));
    has.forEach(o => {
      const left = o.i === 0;
      if (split) o.xp = left ? clampN(W * 0.27 - o.w / 2, W * 0.03, W - o.w - W * 0.03) : clampN(W * 0.7 - o.w / 2, W * 0.03, W - o.w - W * 0.03);
      else { o.xp = x; x += o.w + gap; }
      o.flip = has.length > 1 && (left ? o.c.face === 'L' : o.c.face === 'R');
      if (o.c.zone !== 'land') o.yp = split ? wy + (H - wy) * 0.53 - o.h / 2 : H * (has.length > 1 && !left ? 0.56 : 0.46) - o.h / 2;
      else if (o.c.place !== 'ground') o.yp = by + bend(o.xp + o.w / 2, bth) - o.h * o.c.grip + (o.c.place === 'hang' ? bth * 0.25 : bth * 0.12);
      else o.yp = groundY - o.h * (1 - o.c.sink) - o.h * o.c.lift;
    });
    if (perched.length) branch(g, br, W, by, bth);
    // 大的先畫，小的在前面
    [...has].sort((p, r) => r.w * r.h - p.w * p.h).forEach(o => {
      const sc = SCENES[o.c.zone === 'land' ? landKey : waterKey], sp = sprite(o.img, o.w, o.h, o.flip, sc.tint);
      if (o.c.zone === 'land') {
        const perch = o.c.place !== 'ground';
        if (!perch) { castShadow(g, sp, o.xp, groundY + o.h * 0.004, o.w, o.h * (o.c.lift ? 0.7 : 1), sc); shadeBottom(sp, 0.3); }
        g.drawImage(sp, o.xp, o.yp, o.w, o.h);
        if (!perch && sc.grass) grass(g, clean, o.xp - o.w * 0.02, groundY + H * 0.004, o.w * 1.04, clampN(o.h * (0.035 + o.c.sink * 1.1), 6, H * 0.11), W, H, 7 + o.i * 97 + Math.round(o.w));
      } else {
        if (o.c.fade) { // 照片裡尾端沒入水中的，讓它在水裡淡出
          const t = sp.getContext('2d'), [x0, y0, x1, y1] = o.c.fade, fx = v => (o.flip ? 1 - v : v) * sp.width;
          const l = t.createLinearGradient(fx(x0), y0 * sp.height, fx(x1), y1 * sp.height); l.addColorStop(0, '#000'); l.addColorStop(1, 'rgba(0,0,0,0)');
          t.globalCompositeOperation = 'destination-in'; t.fillStyle = l; t.fillRect(0, 0, sp.width, sp.height);
        }
        g.save(); g.globalAlpha = 0.97; g.drawImage(sp, o.xp, o.yp, o.w, o.h); g.restore();
      }
    });
    // 4. 整體光線：淡淡的暗角把前後景收在一起
    const v = g.createRadialGradient(W / 2, H * 0.48, H * 0.35, W / 2, H * 0.5, Math.max(W, H) * 0.72);
    v.addColorStop(0, 'rgba(10,14,11,0)'); v.addColorStop(1, 'rgba(10,14,11,.34)'); g.fillStyle = v; g.fillRect(0, 0, W, H);

    fig.style.aspectRatio = `${W}/${H}`;
    cv.setAttribute('aria-label', `${has.map(o => o.x.name).join('與')}依體長比例合成在同一個場景`);
    // 5. 標籤與比例尺
    list.forEach(o => {
      const t = fig.querySelector('.scene-tag.t' + o.i);
      t.innerHTML = `<b>${o.x.name}</b><span>${fmtLen(o.s.L)}</span>${o.x.id === 'thylacine' ? '<small>1936 年黑白照片</small>' : ''}${!o.c ? '<small>沒有授權照片，無法合成</small>' : o.k > 1.05 ? `<small>比例上太小，放大 ${fmtRatio(o.k)} 倍顯示</small>` : ''}`;
    });
    const m = [...NICE].reverse().find(n => n * ppm <= W * 0.24) || NICE[0], ru = fig.querySelector('.scene-ruler');
    ru.hidden = !has.length; ru.querySelector('i').style.width = ((m * ppm) / W) * 100 + 'cqw'; ru.querySelector('span').textContent = m >= 1 ? `${m} 公尺` : `${Math.round(m * 100)} 公分`;
    msg.hidden = true;
    fig.dataset.portrait = portrait ? 1 : 0; fig.dataset.ready = 1;
    const used = [landKey, water.length && waterKey].filter(Boolean);
    fig.nextElementSibling.innerHTML = `合成示意圖，動物皆取自實拍照片（已去背、調色，部分左右翻轉）。${has.map(o => `${o.x.name}：${cutCredit(o.x.id)}`).join('；')}；背景：${used.map(k => SCENES[k].credit).join('；')}${needBranch ? '；樹枝：' + SCENES.branchCredit : ''}`;
  }

  let cur = null;
  const render = () => {
    const a = get(selA.value), b = get(selB.value), sa = EXTRA[a.id], sb = EXTRA[b.id];
    if (a.id === b.id) { cur = null; token++; out.innerHTML = '<p class="cmp-note">請選擇兩種不同的動物來比較。</p>'; return; }
    const maxL = Math.max(sa.L, sb.L), maxM = Math.max(sa.M, sb.M);
    const [big, small] = sa.L >= sb.L ? [a, b] : [b, a];
    const lr = maxL / Math.min(sa.L, sb.L), mr = maxM / Math.min(sa.M, sb.M), heavy = EXTRA[big.id].M >= EXTRA[small.id].M;
    const col = x => `<div class="cmp-card"><h3>${x.name}</h3><em>${x.latin}</em>
      <dl><dt>分類</dt><dd>${CATEGORIES[x.cat]}．${x.native ? '原生種' : '外來種'}</dd><dt>保育等級</dt><dd>${x.status}${scale(x)}</dd><dt>棲息環境</dt><dd>${x.habitat}</dd></dl>
      <a class="btn btn-main btn-sm" href="detail.html?id=${x.id}">認識${x.name}</a></div>`;
    const sum = `<b>${big.name}</b>的體長約為<b>${small.name}</b>的 <strong>${fmtRatio(lr)}</strong> 倍，體重約${heavy ? '' : '只有'} <strong>${heavy ? fmtRatio(mr) : fmtRatio(1 / mr)}</strong> 倍。`;
    // 保留同一個場景元素，切換動物時畫面不會跳動
    if (!out.querySelector('.scene')) out.innerHTML = `<div class="scene"><canvas role="img"></canvas><div class="scene-tag t0"></div><div class="scene-tag t1"></div><div class="scene-ruler" hidden><i></i><span></span></div><div class="scene-msg"></div></div><p class="scene-credit"></p><div id="cmpInfo"></div>`;
    out.querySelector('#cmpInfo').innerHTML = `<div class="cmp-sum">${sum}</div>
      <div class="cmp-block"><h3>體長</h3>${bar(a, sa.L, maxL, fmtLen)}${bar(b, sb.L, maxL, fmtLen)}</div>
      <div class="cmp-block"><h3>體重</h3>${bar(a, sa.M, maxM, fmtMass)}${bar(b, sb.M, maxM, fmtMass)}</div>
      <div class="row g-3 mt-1"><div class="col-md-6">${col(a)}</div><div class="col-md-6">${col(b)}</div></div>
      <p class="cmp-note">體型為成年個體的概略值。陸生動物為頭軀長（不含尾巴），鯨豚與儒艮為全長，僅供對照參考。合成圖依體長縮放，照片中的姿勢與角度會影響看起來的大小。</p>`;
    cur = [a, b]; compose(out.querySelector('.scene'), a, b);
    history.replaceState(null, '', `?a=${a.id}&b=${b.id}`);
  };
  selA.onchange = selB.onchange = render;
  document.getElementById('swap').onclick = () => { [selA.value, selB.value] = [selB.value, selA.value]; render(); };
  document.getElementById('rand').onclick = () => {
    const ids = ANIMALS.map(x => x.id); selA.value = ids[Math.floor(Math.random() * ids.length)];
    do { selB.value = ids[Math.floor(Math.random() * ids.length)]; } while (selB.value === selA.value);
    render();
  };
  // 手機轉向或視窗寬度跨過門檻時，換成適合的構圖
  addEventListener('resize', () => { const f = out.querySelector('.scene'); if (f && cur && f.dataset.ready && (f.clientWidth < 620) !== (f.dataset.portrait === '1')) compose(f, ...cur); });
  render();
})();
