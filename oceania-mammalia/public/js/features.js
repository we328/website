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
    const label = ambBtn.querySelector('.bb-text'), note = document.getElementById('ambNote'), box = document.getElementById('ambBox');
    const credit = `棲地錄音：${ambientCredit(amb)}．錄於${amb.place}`;
    let audio = null;
    const paint = (on, text) => { label.textContent = text || (on ? '■ 停止環境音' : `♪ 棲地環境音：${amb.label}`); ambBtn.classList.toggle('sound-on', on); };
    const stop = () => {
      if (audio) { audio.onplaying = audio.onerror = null; audio.pause(); audio = null; }
      box.innerHTML = ''; paint(false);
    };
    const fail = () => { stop(); note.textContent = '錄音暫時無法載入，請確認網路連線後再試一次。'; };
    const start = () => {
      note.innerHTML = credit;
      if (amb.xc) { // Xeno-canto 官方嵌入播放器，會自動附上作者與授權
        box.innerHTML = `<iframe class="xc-player" src="https://xeno-canto.org/${amb.xc}/embed?simple=1" title="${amb.label}錄音播放器" scrolling="no" allow="autoplay"></iframe><p class="snd-note">按播放器左邊的 ▶ 開始聆聽。</p>`;
        return paint(true, '■ 關閉環境音播放器');
      }
      const cur = audio = new Audio('https://upload.wikimedia.org/wikipedia/commons/' + amb.commons);
      cur.loop = true; paint(true, '載入中…');
      cur.onplaying = () => paint(true); cur.onerror = () => audio === cur && fail();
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
    const COLOR = {
      di: `有兩種視錐細胞（人類有三種），${v.nm && v.nm.length > 1 ? `最敏感的光約為 ${v.nm[0]} 與 ${v.nm[1]} 奈米，` : ''}不容易分辨紅色與綠色。畫面用黃與藍代表牠分得出的兩種色調。${v.nm && v.nm[0] < 400 ? '其中一種偏向紫外線，但照片沒有記錄紫外線，這部分無法還原。' : ''}`,
      mono: '只有一種視錐細胞，幾乎無法分辨顏色，看到的主要是明暗。',
      rod: '視錐細胞的基因已失去功能，推測只靠感應明暗的桿細胞，看不到顏色。',
      tri: '可能有三種視錐細胞，但與人類不同，目前沒有可靠的換算方式，所以保留照片原色。',
      none: '沒有查到這種動物的色覺數據，所以保留照片原色。'
    };
    const times = x => { const r = HUMAN_CPD / x; return r < 1.5 ? '與人眼接近' : `約為人眼的 1/${r < 5 ? Math.round(r * 10) / 10 : Math.round(r)}`; };
    const rows = blind
      ? [['視覺', '眼睛退化並藏在皮膚下，沒有水晶體與感光細胞，也幾乎沒有視神經連到大腦，因此沒有畫面。在沙中活動時不靠視覺。']]
      : [['色彩', COLOR[v.type]],
         ['清晰度', v.cpd ? `每一度視角約能分辨 ${v.cpd} 組黑白條紋，${times(v.cpd)}（人眼約 ${HUMAN_CPD} 組）。` : '沒有查到可靠的視力數據，所以不加模糊，實際上可能更不清楚。']];
    if (v.note) rows.push(['其他感官', v.note]);
    const kin = [v.cKin && `${blind ? '眼睛構造' : '色彩'}：${v.cKin}`, v.aKin && `清晰度：${v.aKin}`].filter(Boolean);
    rows.push(['數據對象', kin.length ? `部分數據取自近親或基因推算。${kin.join('；')}。` : '這種動物本身的研究。']);
    const refs = v.src.map(k => VIS_SRC[k]).concat(v.cpd ? [VIS_SRC.method] : [], v.nm ? [VIS_SRC.pigment] : []);
    const panel = `<section class="vis-info"><h2>${blind ? `${n}看不見` : `${n}眼中的這張照片`}</h2><dl>${rows.map(([t, d]) => `<dt>${t}</dt><dd>${d}</dd>`).join('')}</dl>
      <p>${blind ? '全黑的畫面代表沒有視覺，不是牠眼前的黑暗。' : `假設照片橫向佔視野 ${VIEW_DEG} 度，並以白天的光線換算。這是依研究數據推算的畫面，沒有人能直接看到動物腦中的影像。`}</p>
      <p class="vis-src">研究來源：${refs.map(([t, u]) => `<a href="${u}" target="_blank" rel="noopener">${t}</a>`).join('、')}</p></section>`;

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
      ov.setAttribute('role', 'slider'); ov.setAttribute('aria-label', `左邊是人眼，右邊是${n}，左右移動分隔線比較`); ov.setAttribute('aria-valuemin', 0); ov.setAttribute('aria-valuemax', 100);
      const view = document.createElement('div'); view.className = 'vis-view' + (blind ? ' vis-none' : '');
      if (!blind) { const c = box.querySelector('img').cloneNode(); c.alt = ''; c.draggable = false; view.appendChild(c); }
      ov.append(view);
      ov.insertAdjacentHTML('beforeend', `<i class="vis-line"></i><span class="vis-lb">人眼</span><span class="vis-lb r">${n}</span>`);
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
