// 詳細頁新功能：棲地環境音、感官視角模擬、冷知識翻牌與隨機抽卡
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

  /* ---------- 感官視角模擬 ---------- */
  const n = a.name;
  const VIS = {
    night: [`${n}的夜間視角`, '夜行或晨昏活動的動物，眼睛能在微弱光線下看見周遭。', 'v-owl'],
    echo: [`${n}的回聲定位`, '發出聲波再接收回音，用聲音「描繪」周圍物體的輪廓。', 'v-orca'],
    electro: [`${n}的電感應`, '靠喙或吻部的電感受器，偵測獵物活動時的微弱電場，不依賴眼睛。', 'v-orca'],
    blind: [`${n}的地底世界`, '眼睛已經退化，只能靠觸覺摸索。移動滑鼠或手指，看看「碰得到」的範圍有多小。', 'v-mole'],
    sound: [`${n}的聽覺地圖`, '把大耳朵貼近地面，聽出地底昆蟲的位置。', 'v-orca'],
    water: [`${n}的水下視角`, '水會吸收紅光，水下世界偏藍綠，光線隨水波晃動。', 'v-turtle'],
    surface: [`${n}的水面視角`, '身體泡在水裡，眼睛露出水面，同時留意水上與水下。', 'v-capy'],
    dichro: [`${n}的色彩世界`, '多數有蹄類只有兩種視錐細胞，不容易分辨紅色與綠色。', 'v-dichro'],
    smell: [`${n}的視角`, '視力不是牠的強項，更依賴嗅覺來認識周遭。', 'v-elephant'],
    ground: [`${n}的寬廣視野`, '眼睛長在頭的兩側，視野很寬，方便邊覓食邊警戒。移動滑鼠或手指查看注意的焦點。', 'v-eagle']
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
