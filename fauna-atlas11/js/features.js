// 詳細頁新功能：棲地環境音、感官視角模擬、冷知識翻牌與隨機抽卡、收集進度記錄
(function () {
  const id = new URLSearchParams(location.search).get('id') || ANIMALS[0].id;
  const a = ANIMALS.find(x => x.id === id) || ANIMALS[0];
  window.Store && Store.mark(a.id, 'v');

  /* ---------- 冷知識翻牌 ---------- */
  document.addEventListener('click', e => { const c = e.target.closest('.fcard'); if (c) c.classList.toggle('flipped'); });
  const drawBtn = document.getElementById('drawBtn'), drawOut = document.getElementById('drawOut');
  if (drawBtn) {
    const pool = ANIMALS.flatMap(x => x.facts.map(f => ({ x, f })));
    let lastIdx = -1;
    drawBtn.onclick = () => {
      let i; do { i = Math.floor(Math.random() * pool.length); } while (i === lastIdx && pool.length > 1);
      lastIdx = i;
      const { x, f } = pool[i], p = f.split('：'), t = p.shift();
      drawOut.innerHTML = `<div class="draw-card"><small>抽到「${x.name}」的冷知識（共 ${pool.length} 張）</small><b>${t}</b><p>${p.join('：') || t}</p>
        <a class="btn btn-sm btn-outline-light" href="detail.html?id=${x.id}">認識${x.name}</a></div>`;
    };
  }

  /* ---------- 棲地環境音（Web Audio 合成） ---------- */
  const ENV = { elephant: 'savanna', capybara: 'wetland', 'red-howler': 'rainforest', eagle: 'lake', owl: 'night', chameleon: 'rainforest', 'sea-turtle': 'ocean', clownfish: 'reef', orca: 'ocean' };
  const ENV_NAME = { savanna: '草原', wetland: '濕地河岸', rainforest: '雨林', lake: '湖畔森林', night: '夜間森林', ocean: '海洋', reef: '珊瑚礁' };
  let amb = null;
  function startAmbient(type) {
    const c = new (window.AudioContext || window.webkitAudioContext)();
    const master = c.createGain(); master.gain.value = 0; master.connect(c.destination);
    master.gain.linearRampToValueAtTime(0.9, c.currentTime + 1.5);
    const buf = c.createBuffer(1, c.sampleRate * 3, c.sampleRate), d = buf.getChannelData(0);
    let lp = 0; for (let i = 0; i < d.length; i++) { const w = Math.random() * 2 - 1; lp = (lp + 0.02 * w) / 1.02; d[i] = w * 0.5 + lp * 3; }
    const layer = (ft, freq, q, gain, lfoHz, depth) => {
      const s = c.createBufferSource(); s.buffer = buf; s.loop = true;
      const f = c.createBiquadFilter(); f.type = ft; f.frequency.value = freq; f.Q.value = q;
      const g = c.createGain(); g.gain.value = gain; s.connect(f); f.connect(g); g.connect(master);
      if (lfoHz) { const o = c.createOscillator(), og = c.createGain(); o.frequency.value = lfoHz; og.gain.value = depth; o.connect(og); og.connect(g.gain); o.start(); }
      s.start();
    };
    const cricket = gain => {
      const o = c.createOscillator(), g = c.createGain(), l = c.createOscillator(), lg = c.createGain();
      o.frequency.value = 4300; g.gain.value = gain; l.type = 'square'; l.frequency.value = 17; lg.gain.value = gain;
      l.connect(lg); lg.connect(g.gain); o.connect(g); g.connect(master); o.start(); l.start();
    };
    const blip = (f1, f2, dur, gain, wave) => {
      const t = c.currentTime, o = c.createOscillator(), g = c.createGain();
      o.type = wave || 'sine'; o.frequency.setValueAtTime(f1, t); o.frequency.linearRampToValueAtTime(f2, t + dur);
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(gain, t + dur * 0.2); g.gain.linearRampToValueAtTime(0, t + dur);
      o.connect(g); g.connect(master); o.start(t); o.stop(t + dur + 0.05);
    };
    let alive = true; const timers = [];
    const every = (fn, lo, hi) => { const loop = () => { if (!alive) return; fn(); timers.push(setTimeout(loop, lo + Math.random() * (hi - lo))); }; timers.push(setTimeout(loop, lo * Math.random())); };
    const chirp = () => { const f = 2400 + Math.random() * 2000; blip(f, f * 1.25, 0.12, 0.05); setTimeout(() => blip(f * 1.2, f * 0.9, 0.1, 0.04), 150); };
    if (type === 'savanna') { layer('lowpass', 500, 0.7, 0.12, 0.15, 0.08); cricket(0.012); every(chirp, 4000, 9000); }
    if (type === 'rainforest') { layer('bandpass', 5000, 0.6, 0.10, 0, 0); layer('lowpass', 220, 0.7, 0.10, 0.05, 0.03); every(chirp, 500, 1800); every(() => blip(300, 260, 0.18, 0.05, 'square'), 3000, 7000); }
    if (type === 'ocean') { layer('lowpass', 700, 0.7, 0.18, 0.1, 0.15); layer('bandpass', 3000, 0.5, 0.02, 0.1, 0.02); }
    if (type === 'reef') { layer('lowpass', 250, 0.7, 0.2, 0.07, 0.05); every(() => blip(400, 900, 0.06, 0.08), 500, 1500); }
    if (type === 'wetland') { layer('bandpass', 800, 0.5, 0.06, 0.2, 0.03); cricket(0.01); every(() => { blip(250, 230, 0.1, 0.06, 'square'); setTimeout(() => blip(250, 220, 0.1, 0.06, 'square'), 160); }, 700, 1800); }
    if (type === 'lake') { layer('lowpass', 500, 0.7, 0.10, 0.12, 0.06); layer('lowpass', 400, 0.7, 0.06, 0.3, 0.03); every(chirp, 2500, 6000); }
    if (type === 'night') { layer('lowpass', 450, 0.7, 0.08, 0.1, 0.05); cricket(0.012); every(() => { blip(420, 380, 0.5, 0.08); setTimeout(() => blip(400, 330, 0.7, 0.08), 700); }, 6000, 11000); }
    return () => { alive = false; timers.forEach(clearTimeout); master.gain.linearRampToValueAtTime(0, c.currentTime + 0.8); setTimeout(() => c.close(), 1000); };
  }
  const amb_btn = document.getElementById('ambBtn');
  if (amb_btn) {
    const label = amb_btn.querySelector('.bb-text'), env = ENV[a.id] || 'savanna';
    label.textContent = `♪ 棲地環境音：${ENV_NAME[env]}`;
    amb_btn.onclick = () => {
      if (amb) { amb(); amb = null; label.textContent = `♪ 棲地環境音：${ENV_NAME[env]}`; amb_btn.classList.remove('sound-on'); return; }
      amb = startAmbient(env); label.textContent = `■ 停止環境音（${ENV_NAME[env]}）`; amb_btn.classList.add('sound-on');
    };
    addEventListener('pagehide', () => amb && amb());
  }

  /* ---------- 感官視角模擬 ---------- */
  const VIS = {
    elephant: ['大象視角', '視力偏近視、輪廓模糊、色彩較不鮮明，牠們更依賴嗅覺與低頻聲音來感知世界。', 'v-elephant'],
    capybara: ['水豚視角', '眼睛長在頭頂，身體泡在水裡，仍能看到水面上的動靜。', 'v-capy'],
    'red-howler': ['吼猴視角', '吼猴具有三色視覺，更容易分辨成熟的果實與嫩葉，色彩顯得鮮明。', 'v-howler'],
    eagle: ['白頭海鵰視角', '視覺極為敏銳：中心視野超清晰、周邊較模糊。移動滑鼠來「鎖定獵物」。', 'v-eagle'],
    owl: ['灰林鴞夜視', '大眼睛能收集微弱光線，在幾乎全黑的環境中仍能看見獵物。', 'v-owl'],
    chameleon: ['變色龍雙眼', '兩隻眼睛各自獨立轉動掃描；按下「鎖定獵物」，雙眼會同時向前聚焦。', 'v-cham'],
    'sea-turtle': ['綠蠵龜水下視角', '水會吸收紅光，水下世界偏藍綠，光線隨水波晃動。', 'v-turtle'],
    clownfish: ['小丑魚視角', '水下視野寬廣，邊緣帶有魚眼般的變形與暗角（示意）。', 'v-clown'],
    orca: ['虎鯨回聲定位', '虎鯨發出聲波、接收回音，用聲音「描繪」周圍物體的輪廓（示意）。', 'v-orca']
  };
  const visBtn = document.getElementById('visBtn'), fig = document.querySelector('.d-fig');
  if (visBtn && fig && VIS[a.id]) {
    const [vname, vdesc, cls] = VIS[a.id], box = fig.querySelector('.a-img'), label = visBtn.querySelector('.bb-text');
    label.textContent = `感官視角：${vname}`;
    document.body.insertAdjacentHTML('beforeend', '<svg width="0" height="0" style="position:absolute" aria-hidden="true"><filter id="edgeFx"><feColorMatrix type="saturate" values="0"/><feConvolveMatrix order="3" kernelMatrix="-1 -1 -1 -1 8 -1 -1 -1 -1" preserveAlpha="true"/></filter></svg>');
    let ov = null, stopLoop = null, cleanup = null;
    const off = () => { ov && ov.remove(); ov = null; box.classList.remove(cls); stopLoop && stopLoop(); cleanup && cleanup(); stopLoop = cleanup = null; label.textContent = `感官視角：${vname}`; visBtn.classList.remove('sound-on'); };
    const on = () => {
      box.classList.add(cls);
      ov = document.createElement('div'); ov.className = 'vis-ov'; ov.style.height = box.offsetHeight + 'px';
      let inner = `<div class="vl ${cls}">`;
      if (cls === 'v-orca') inner += '<i class="sonar"></i><i class="sonar" style="animation-delay:1s"></i><i class="sonar" style="animation-delay:2.1s"></i>';
      if (cls === 'v-cham') inner += '<i class="eye" data-e="0"></i><i class="eye" data-e="1"></i>';
      inner += '</div>' + (cls === 'v-eagle' ? '<i class="ring"></i>' : '');
      ov.innerHTML = inner + `<div class="vis-tag"><b>${vname}</b>${vdesc}${cls === 'v-cham' ? '<br><button class="vis-btn" type="button">鎖定獵物</button>' : ''}<small>效果為示意模擬，並非真實視覺</small></div>`;
      fig.appendChild(ov);
      const vl = ov.querySelector('.vl');
      if (cls === 'v-eagle') {
        const ring = ov.querySelector('.ring');
        const mv = e => { const r = box.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top; vl.style.setProperty('--x', x + 'px'); vl.style.setProperty('--y', y + 'px'); ring.style.left = x + 'px'; ring.style.top = y + 'px'; };
        box.addEventListener('pointermove', mv); cleanup = () => box.removeEventListener('pointermove', mv);
      }
      if (cls === 'v-cham') {
        const src = box.querySelector('img').currentSrc || box.querySelector('img').src;
        const eyes = [...ov.querySelectorAll('.eye')]; let lock = 0, want = 0, t = 0, id2, prev = performance.now();
        eyes.forEach(e => (e.style.backgroundImage = `url(${JSON.stringify(src)})`));
        ov.querySelector('.vis-btn').onclick = e => { want = want ? 0 : 1; e.target.textContent = want ? '放開（雙眼各自掃描）' : '鎖定獵物'; };
        const loop = now => {
          const dt = (now - prev) / 1000; prev = now; t += dt; lock += (want - lock) * Math.min(1, dt * 4);
          eyes.forEach((e, i) => {
            const ph = i * 2.1, bx = 50 + 42 * Math.sin(t * (0.7 + i * 0.23) + ph), by = 50 + 36 * Math.cos(t * (0.5 + i * 0.31) + ph * 1.7);
            e.style.backgroundSize = (300 + 140 * lock) + '%';
            e.style.backgroundPosition = `${bx + (52 - bx) * lock}% ${by + (58 - by) * lock}%`;
            e.style.left = (i ? 72 - 10 * lock : 28 + 10 * lock) + '%';
          });
          id2 = requestAnimationFrame(loop);
        };
        id2 = requestAnimationFrame(loop); stopLoop = () => cancelAnimationFrame(id2);
      }
      label.textContent = `■ 關閉感官視角（${vname}）`; visBtn.classList.add('sound-on');
    };
    visBtn.onclick = () => (ov ? off() : on());
    addEventListener('resize', () => ov && (ov.style.height = box.offsetHeight + 'px'));
  } else if (visBtn) visBtn.remove();
})();
