// 詳細頁新功能：棲地環境音、感官視角模擬、冷知識翻牌與隨機抽卡、收集進度記錄
(function () {
  const a = ANIMALS.find(x => x.id === new URLSearchParams(location.search).get('id')) || ANIMALS[0];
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
  const [env, envName] = EXTRA[a.id].env;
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
    if (type === 'desert') { layer('lowpass', 420, 0.8, 0.16, 0.09, 0.12); layer('bandpass', 1400, 0.8, 0.03, 0.13, 0.03); }
    if (type === 'cave') { layer('lowpass', 160, 0.7, 0.16, 0.05, 0.04); every(() => blip(1500, 700, 0.07, 0.08), 900, 3200); }
    if (type === 'reef') { layer('lowpass', 250, 0.7, 0.2, 0.07, 0.05); every(() => blip(400, 900, 0.06, 0.08), 500, 1500); }
    if (type === 'wetland') { layer('bandpass', 800, 0.5, 0.06, 0.2, 0.03); cricket(0.01); every(() => { blip(250, 230, 0.1, 0.06, 'square'); setTimeout(() => blip(250, 220, 0.1, 0.06, 'square'), 160); }, 700, 1800); }
    if (type === 'lake') { layer('lowpass', 500, 0.7, 0.10, 0.12, 0.06); layer('lowpass', 400, 0.7, 0.06, 0.3, 0.03); every(chirp, 2500, 6000); }
    if (type === 'night') { layer('lowpass', 450, 0.7, 0.08, 0.1, 0.05); cricket(0.012); every(() => { blip(420, 380, 0.5, 0.08); setTimeout(() => blip(400, 330, 0.7, 0.08), 700); }, 6000, 11000); }
    return () => { alive = false; timers.forEach(clearTimeout); master.gain.linearRampToValueAtTime(0, c.currentTime + 0.8); setTimeout(() => c.close(), 1000); };
  }
  const amb_btn = document.getElementById('ambBtn');
  const ambLabel = amb_btn && amb_btn.querySelector('.bb-text');
  const paintAmb = on => {
    if (!amb_btn) return;
    ambLabel.textContent = on ? `■ 停止環境音（${envName}）` : `♪ 棲地環境音：${envName}`;
    amb_btn.classList.toggle('sound-on', on);
  };
  // sound.js 在沒有錄音時也會使用這組環境音
  window.Habitat = {
    start() { if (!amb) amb = startAmbient(env); },
    stop() { if (amb) { amb(); amb = null; } paintAmb(false); }
  };
  if (amb_btn) {
    paintAmb(false);
    amb_btn.onclick = () => {
      const playing = amb_btn.classList.contains('sound-on');
      window.stopCall && stopCall();
      Habitat.stop();
      if (!playing) { Habitat.start(); paintAmb(true); }
    };
    addEventListener('pagehide', () => Habitat.stop());
  }

  /* ---------- 感官視角模擬 ---------- */
  const n = a.name;
  const VIS = {
    night: [`${n}的夜間視角`, '夜行或晨昏活動的動物，眼睛能在微弱光線下看見周遭。', 'v-owl'],
    echo: [`${n}的回聲定位`, '發出聲波再接收回音，用聲音「描繪」周圍物體的輪廓。', 'v-orca'],
    electro: [`${n}的電感應`, '靠喙或吻部的電感受器，偵測獵物活動時的微弱電場，不依賴眼睛。', 'v-orca'],
    blind: [`${n}的地底世界`, '眼睛已經退化，只能靠觸覺摸索。移動滑鼠，看看「碰得到」的範圍有多小。', 'v-mole'],
    sound: [`${n}的聽覺地圖`, '把大耳朵貼近地面，聽出地底昆蟲的位置。', 'v-orca'],
    water: [`${n}的水下視角`, '水會吸收紅光，水下世界偏藍綠，光線隨水波晃動。', 'v-turtle'],
    surface: [`${n}的水面視角`, '身體泡在水裡，眼睛露出水面，同時留意水上與水下。', 'v-capy'],
    dichro: [`${n}的色彩世界`, '多數有蹄類只有兩種視錐細胞，不容易分辨紅色與綠色。', 'v-dichro'],
    smell: [`${n}的視角`, '視力不是牠的強項，更依賴嗅覺來認識周遭。', 'v-elephant'],
    ground: [`${n}的寬廣視野`, '眼睛長在頭的兩側，視野很寬，方便邊覓食邊警戒。移動滑鼠查看注意的焦點。', 'v-eagle']
  };
  const visBtn = document.getElementById('visBtn'), fig = document.querySelector('.d-fig');
  if (visBtn && fig && VIS[EXTRA[a.id].sense]) {
    const [vname, vdesc, cls] = VIS[EXTRA[a.id].sense], box = fig.querySelector('.a-img'), label = visBtn.querySelector('.bb-text');
    label.textContent = `感官視角：${vname}`;
    document.body.insertAdjacentHTML('beforeend', '<svg width="0" height="0" style="position:absolute" aria-hidden="true"><filter id="edgeFx"><feColorMatrix type="saturate" values="0"/><feConvolveMatrix order="3" kernelMatrix="-1 -1 -1 -1 8 -1 -1 -1 -1" preserveAlpha="true"/></filter><filter id="dichroFx" color-interpolation-filters="linearRGB"><feColorMatrix type="matrix" values=".367 .861 -.228 0 0 .280 .673 .047 0 0 -.012 .043 .969 0 0 0 0 0 1 0"/></filter></svg>');
    const follow = cls === 'v-eagle' || cls === 'v-mole';
    let ov = null, cleanup = null;
    const off = () => { ov && ov.remove(); ov = null; box.classList.remove(cls); cleanup && cleanup(); cleanup = null; label.textContent = `感官視角：${vname}`; visBtn.classList.remove('sound-on'); };
    const on = () => {
      box.classList.add(cls);
      ov = document.createElement('div'); ov.className = 'vis-ov'; ov.style.height = box.offsetHeight + 'px';
      let inner = `<div class="vl ${cls}">`;
      if (cls === 'v-orca') inner += '<i class="sonar"></i><i class="sonar" style="animation-delay:1s"></i><i class="sonar" style="animation-delay:2.1s"></i>';
      inner += '</div>' + (follow ? '<i class="ring"></i>' : '');
      ov.innerHTML = inner + `<div class="vis-tag"><b>${vname}</b>${vdesc}<small>效果為示意模擬，並非真實視覺</small></div>`;
      fig.appendChild(ov);
      const vl = ov.querySelector('.vl');
      if (follow) {
        const ring = ov.querySelector('.ring');
        const mv = e => { const r = box.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top; vl.style.setProperty('--x', x + 'px'); vl.style.setProperty('--y', y + 'px'); ring.style.left = x + 'px'; ring.style.top = y + 'px'; };
        box.addEventListener('pointermove', mv); cleanup = () => box.removeEventListener('pointermove', mv);
      }
      label.textContent = `■ 關閉感官視角（${vname}）`; visBtn.classList.add('sound-on');
    };
    visBtn.onclick = () => (ov ? off() : on());
    addEventListener('resize', () => ov && (ov.style.height = box.offsetHeight + 'px'));
  } else if (visBtn) visBtn.remove();
})();
