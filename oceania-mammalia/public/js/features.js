// 詳細頁新功能：棲地環境音、感官視角、冷知識翻牌與隨機抽卡
(function () {
  const a = ANIMALS.find(x => x.id === new URLSearchParams(location.search).get('id')) || ANIMALS[0];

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
        <a class="btn btn-main btn-sm" href="detail.html?id=${x.id}">認識${x.name}</a></div>`;
    };
  }

  /* ---------- 棲地環境音（真實錄音，清單在 js/media.js 的 AMBIENT 與 HABITAT_SOUND） ---------- */
  const amb = ambientOf(a.id), ambBtn = document.getElementById('ambBtn');
  if (amb && ambBtn) {
    const label = ambBtn.querySelector('.bb-text'), note = document.getElementById('ambNote');
    const credit = `棲地錄音：${ambientCredit(amb)}．錄於${amb.place}`;
    let audio = null;
    const paint = (on, text) => { label.textContent = text || (on ? '■ 停止環境音' : `♪ 棲地環境音：${amb.label}`); ambBtn.classList.toggle('sound-on', on); };
    const stop = () => {
      if (audio) { audio.onplaying = audio.onended = audio.onerror = null; audio.pause(); audio = null; }
      paint(false);
    };
    const fail = () => { stop(); note.textContent = '錄音暫時無法載入，請確認網路連線後再試一次。'; };
    const start = () => {
      note.innerHTML = credit;
      const cur = audio = new Audio(ambientUrl(amb));
      paint(true, '載入中…');
      cur.onplaying = () => paint(true); cur.onended = stop; // 播完一次就停
      cur.onerror = () => audio === cur && fail();
      cur.play().catch(() => audio === cur && fail());
    };
    // 播放叫聲時，sound.js 會呼叫 Habitat.stop() 先停掉環境音
    window.Habitat = { stop };
    note.innerHTML = credit; paint(false);
    ambBtn.onclick = () => {
      if (ambBtn.classList.contains('sound-on')) return stop();
      window.stopCall && stopCall();
      start();
    };
    addEventListener('pagehide', stop);
  }

  /* ---------- 感官視角（依視覺研究數據換算，數據與公式在 js/vision.js） ---------- */
  const n = a.name, v = typeof VISION !== 'undefined' && VISION[a.id];
  const visBtn = document.getElementById('visBtn'), fig = document.querySelector('.d-fig'), visBox = document.getElementById('visBox');
  if (visBtn && fig && v) {
    const box = fig.querySelector('.a-img'), label = visBtn.querySelector('.bb-text'), blind = v.type === 'blind';
    label.textContent = '感官視角';
    // 圖上的說明：每句都用「原因，所以畫面怎麼變」，對應到右半邊看得見的變化
    const r = v.cpd ? HUMAN_CPD / v.cpd : 0, part = r < 5 ? Math.round(r * 10) / 10 : Math.round(r);
    const color = {
      di: '分不出紅與綠，所以都變成相近的黃綠色',
      mono: '幾乎看不到顏色，所以只剩黑白明暗',
      rod: '看不到顏色，所以只剩黑白明暗',
      tri: '還沒有可靠的換算方式，所以保留原色',
      none: '查不到色覺數據，所以保留原色'
    }[v.type];
    const sharp = !v.cpd ? '查不到視力數據，所以沒有調整' : r < 1.5 ? '與人眼接近，所以幾乎一樣清楚'
      : `約為人眼的 1/${part}，所以${r >= 20 ? '只剩大塊輪廓' : r >= 5 ? '細節糊在一起' : '細小紋路變淡'}`;
    const cap = blind ? `<p><b>視覺</b><span>眼睛退化、藏在皮膚下，所以看不到畫面</span></p>` : `<p><b>顏色</b><span>${color}</span></p><p><b>清晰度</b><span>${sharp}</span></p>`;
    const kin = [v.cKin && `${blind ? '眼睛構造' : '色彩'}取自${v.cKin}`, v.aKin && `清晰度取自${v.aKin}`].filter(Boolean);
    const refs = v.src.map(k => VIS_SRC[k]).concat(v.cpd ? [VIS_SRC.method] : [], v.nm ? [VIS_SRC.pigment] : []);
    const panel = `<details class="vis-info"><summary>這個畫面怎麼來的？</summary>
      <p>${blind ? '全黑代表沒有視覺，不是牠眼前的黑暗。' : `依視覺研究的數據推算，不是動物腦中的真實影像。假設照片橫向佔視野 ${VIEW_DEG} 度，以白天的光線換算。`}${v.cpd ? `牠每一度視角約能分辨 ${v.cpd} 組黑白條紋，人眼約 ${HUMAN_CPD} 組。` : ''}${v.nm && v.nm[0] < 400 ? '牠還能感應紫外線，但照片沒有記錄，無法還原。' : ''}${v.note || ''}</p>
      <p>${kin.length ? `部分數據以近親代替：${kin.join('；')}。` : '數據來自這種動物本身的研究。'}</p>
      <p class="vis-src">研究來源：${refs.map(([t, u]) => `<a href="${u}" target="_blank" rel="noopener">${t}</a>`).join('、')}</p></details>`;

    let ov = null, cut = 50;
    const size = () => {
      if (!ov) return;
      ov.style.height = box.offsetHeight + 'px';
      const blur = document.getElementById('visBlur');
      if (blur) blur.setAttribute('stdDeviation', visionMath.sigma(v.cpd, box.offsetWidth).toFixed(3));
    };
    const setCut = x => { cut = Math.max(0, Math.min(100, x)); ov.style.setProperty('--cut', cut + '%'); ov.setAttribute('aria-valuenow', Math.round(cut)); };
    const off = () => { ov.remove(); ov = null; visBox.innerHTML = ''; label.textContent = '感官視角'; visBtn.setAttribute('aria-pressed', 'false'); };
    const on = () => {
      if (!blind && !document.getElementById('visFx')) {
        const m = visionMath.matrix(v) || '1 0 0 0 0 0 1 0 0 0 0 0 1 0 0 0 0 0 0 1';
        document.body.insertAdjacentHTML('beforeend', `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><filter id="visFx" x="0" y="0" width="100%" height="100%" color-interpolation-filters="linearRGB">${v.cpd ? '<feGaussianBlur id="visBlur" stdDeviation="1"/>' : ''}<feColorMatrix type="matrix" values="${m}"/></filter></svg>`);
      }
      ov = document.createElement('div'); ov.className = 'vis-ov'; ov.tabIndex = 0;
      ov.setAttribute('role', 'slider'); ov.setAttribute('aria-label', `左邊是人眼，右邊是${n}，左右移動分隔線比較`); ov.setAttribute('aria-valuemin', 0); ov.setAttribute('aria-describedby', 'visCap'); ov.setAttribute('aria-valuemax', 100);
      const view = document.createElement('div'); view.className = 'vis-view' + (blind ? ' vis-none' : '');
      if (!blind) { const c = box.querySelector('img').cloneNode(); c.alt = ''; c.draggable = false; view.appendChild(c); }
      ov.append(view);
      ov.insertAdjacentHTML('beforeend', `<i class="vis-line"></i><span class="vis-lb">人眼</span><span class="vis-lb r">${n}</span><div class="vis-cap" id="visCap">${cap}</div>`);
      fig.appendChild(ov); size(); setCut(50);
      const move = e => { const r = ov.getBoundingClientRect(); setCut((e.clientX - r.left) / r.width * 100); };
      let drag = false;
      ov.onpointerdown = e => { drag = true; try { ov.setPointerCapture(e.pointerId); } catch (_) {} move(e); };
      ov.onpointermove = e => drag && move(e);
      ov.onpointerup = ov.onpointercancel = () => { drag = false; };
      ov.onkeydown = e => { const d = { ArrowLeft: -5, ArrowRight: 5 }[e.key]; if (d) { e.preventDefault(); setCut(cut + d); } };
      visBox.innerHTML = panel;
      label.textContent = '■ 關閉感官視角'; visBtn.setAttribute('aria-pressed', 'true');
      const r = box.getBoundingClientRect();
      if (r.top < 60 || r.bottom > innerHeight) box.scrollIntoView({ block: 'center', behavior: 'smooth' });
    };
    visBtn.onclick = () => (ov ? off() : on());
    addEventListener('resize', size);
  } else if (visBtn) visBtn.remove();
})();
