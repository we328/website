// 360° 立體模型檢視器（Three.js）：models/動物id.glb 是完整的實體網格，毛髮與動作由 js/fur3d.js 處理
// three.js 在按下按鈕時才下載，不拖慢手機開頁；拖曳轉動、滾輪／雙指／按鈕縮放、方向鍵操作
(function () {
  const btn = document.getElementById('view3d');
  if (!btn) return;
  const a = ANIMALS.find(x => x.id === new URLSearchParams(location.search).get('id')) || ANIMALS[0];
  const C = CUTOUTS[a.id] || { zone: 'land', scene: 'outback' };
  const CDN = 'https://cdn.jsdelivr.net/npm/three@0.147.0/';
  const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let ov, renderer, raf, ro, onKey, libs;

  const script = src => new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = no; document.head.appendChild(s); });
  const loadLibs = () => (libs = libs || script(CDN + 'build/three.min.js').then(() => script(CDN + 'examples/js/loaders/GLTFLoader.js')).then(() => script('js/fur3d.js?v=2')).catch(e => { libs = null; throw e; }));

  const close = () => {
    cancelAnimationFrame(raf); ro && ro.disconnect();
    if (renderer) { renderer.dispose(); renderer.forceContextLoss(); }
    document.removeEventListener('keydown', onKey);
    document.documentElement.classList.remove('v3-open');
    if (ov) { ov.remove(); btn.focus(); }
    ov = renderer = ro = null;
  };
  const sizeText = () => {
    const s = EXTRA[a.id], r = s.L / 1.7;
    const cmp = r >= 1 ? `約為成人身高（1.7 公尺）的 ${fmtRatio(r)} 倍` : `約為成人身高的 ${Math.round(r * 100)}%`;
    return `實際體長${fmtLen(s.L)}，${cmp}；體重${fmtMass(s.M)}（成年個體的概略值）`;
  };

  btn.onclick = async () => {
    if (ov) return;
    const scene0 = SCENES[C.zone === 'sea' ? 'sea' : C.zone === 'fresh' ? 'fresh' : C.scene || 'woodland'];
    const box = ov = document.createElement('div');
    ov.className = 'v3-overlay';
    ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true'); ov.setAttribute('aria-label', a.name + '立體模型');
    ov.innerHTML = `<div class="v3-box"><div class="v3-head"><div><span class="fc-eyebrow">360° 立體模型</span><h3>${a.name}</h3></div>
        <button class="btn btn-main btn-sm" id="v3close" type="button">關閉</button></div>
      <div class="v3-view" id="v3view"><div class="v3-bg" style="background-image:url('images/scenes/${scene0.file}')"></div><div class="v3-load">載入中…</div></div>
      <div class="v3-tools"><button class="btn btn-main btn-sm" id="v3out" type="button" aria-label="縮小">－</button>
        <button class="btn btn-main btn-sm" id="v3in" type="button" aria-label="放大">＋</button>
        <button class="btn btn-main btn-sm" id="v3reset" type="button">重設</button>
        <button class="btn btn-main btn-sm" id="v3auto" type="button"></button>
        <button class="btn btn-main btn-sm" id="v3move" type="button"></button></div>
      <p class="v3-size">${sizeText()}</p>
      <p class="v3-src">${modelNote(a.id)}</p></div>`;
    document.body.appendChild(ov);
    document.documentElement.classList.add('v3-open');
    const $ = s => box.querySelector(s), view = $('#v3view');
    ov.addEventListener('click', e => { if (e.target === ov) close(); });
    $('#v3close').onclick = close; $('#v3close').focus();
    onKey = e => {
      if (e.key === 'Escape') return close();
      if (e.key === 'Tab') { // 焦點留在視窗內
        const f = [...box.querySelectorAll('button,a[href]')], i = f.indexOf(document.activeElement);
        if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); } else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); }
      }
    };
    document.addEventListener('keydown', onKey);
    const fail = msg => { const l = $('.v3-load'); if (l) l.innerHTML = msg; };

    const HOME = -0.62;
    let yaw = HOME, pitch = 0.12, vy = 0, dist = 1, auto = !calm, move = !calm, idle = 9;
    const label = (b, t, on) => { (b.querySelector('.bb-text') || b).textContent = t + (on ? '：開' : '：關'); b.setAttribute('aria-pressed', on); };
    const autoBtn = $('#v3auto'), moveBtn = $('#v3move');
    const paint = () => { label(autoBtn, '自動旋轉', auto); label(moveBtn, '動作', move); };
    paint();
    autoBtn.onclick = () => { auto = !auto; idle = 9; paint(); };
    moveBtn.onclick = () => { move = !move; paint(); };
    $('#v3in').onclick = () => { dist = clamp(dist * 0.85, 0.4, 1.8); };
    $('#v3out').onclick = () => { dist = clamp(dist / 0.85, 0.4, 1.8); };
    $('#v3reset').onclick = () => { yaw = HOME; pitch = 0.12; vy = 0; dist = 1; };

    try { await loadLibs(); } catch (e) { return fail('3D 程式無法下載，請確認網路連線後再試一次。'); }
    if (ov !== box) return;
    try { renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true }); }
    catch (e) { return fail('這個瀏覽器不支援 WebGL，無法顯示 3D。'); }
    const phone = matchMedia('(max-width: 767.98px)').matches;
    let ratio = Math.min(devicePixelRatio, 2);
    renderer.setPixelRatio(ratio);
    view.appendChild(renderer.domElement);

    let gltf;
    try { gltf = await new THREE.GLTFLoader().loadAsync(`models/${a.id}.glb?v=2`); }
    catch (e) { return fail(location.protocol === 'file:' ? '請先啟動伺服器（npm start），再從 http://localhost:3000 開啟網站。' : '3D 模型無法載入，請重新整理後再試。'); }
    const map = await new THREE.TextureLoader().loadAsync(`models/${a.id}.webp?v=2`).catch(() => null); // 實拍照片的毛色
    if (ov !== box) return;
    if (map) map.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());

    const water = C.zone !== 'land';
    let shells = phone ? 18 : 28;
    const animal = FurAnimal.build(gltf, { shells, map, ...(water ? { key: [1.12, 1.24, 1.28], sky: [0.42, 0.60, 0.70], gnd: [0.10, 0.20, 0.26], dir: [0.25, 1, 0.45] } : {}) });
    const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(28, 1, 0.05, 60), group = new THREE.Group(), U = animal.uniforms;
    scene.add(group); group.add(animal.root);
    const bb = new THREE.Box3().setFromObject(animal.root), size = bb.getSize(new THREE.Vector3()), mid = bb.getCenter(new THREE.Vector3());
    animal.root.position.sub(mid);
    const hang = !!animal.extras.branch, ground = (() => { // 影子貼在腳底：只看身體中段，避免被垂下的尾巴拉低
      let y = Infinity; const v = new THREE.Vector3();
      gltf.scene.traverse(o => { const p = o.isMesh && o.geometry.attributes.position; if (p) for (let i = 0; i < p.count; i += 3) { v.fromBufferAttribute(p, i); const d = (v.x - mid.x) / size.x; if (d > -0.12 && d < 0.4 && v.y < y) y = v.y; } });
      return y < Infinity ? y - mid.y : -size.y / 2;
    })(), floor = Math.max(-size.y / 2, ground);
    const br = animal.extras.branch;
    if (br) { // 倒掛、趴著或攀抱的樹枝（樹皮取自實拍照片）
      const A = new THREE.Vector3(br[0], br[1], br[2]), B = new THREE.Vector3(br[3], br[4], br[5]), r = br[6], len = A.distanceTo(B) * 1.5, geo = new THREE.CylinderGeometry(r, r * 0.88, len, 28, 60), p = geo.attributes.position, uv = geo.attributes.uv;
      for (let i = 0; i < p.count; i++) {
        const y = p.getY(i), w = 1 + 0.06 * Math.sin(y * 9) + 0.04 * Math.sin(y * 23 + p.getX(i) * 30);
        p.setX(i, p.getX(i) * w); p.setZ(i, p.getZ(i) * w); const u = uv.getX(i); uv.setXY(i, uv.getY(i) * (len / (r * 9)), u);
      }
      geo.computeVertexNormals();
      const tex = await new THREE.TextureLoader().loadAsync('images/scenes/branch.webp').catch(() => null);
      if (ov !== box) return;
      if (tex) { tex.wrapS = tex.wrapT = THREE.MirroredRepeatWrapping; tex.repeat.set(1, 1.8); tex.offset.y = 0.05; }
      const m = new THREE.Mesh(geo, new THREE.MeshLambertMaterial(tex ? { map: tex } : { color: 0x8a7d6c }));
      m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.clone().sub(A).normalize()); m.position.copy(A).add(B).multiplyScalar(0.5).sub(mid); group.add(m);
      scene.add(new THREE.HemisphereLight(0xffffff, 0x8d857a, 0.8)); const l = new THREE.DirectionalLight(0xffffff, 0.5); l.position.set(1, 3, 3); scene.add(l);
    } else if (!water) { // 腳下的柔和影子
      const c = document.createElement('canvas'); c.width = c.height = 128;
      const g = c.getContext('2d'), r = g.createRadialGradient(64, 64, 4, 64, 64, 62);
      r.addColorStop(0, 'rgba(12,10,6,.72)'); r.addColorStop(0.55, 'rgba(12,10,6,.34)'); r.addColorStop(1, 'rgba(12,10,6,0)');
      g.fillStyle = r; g.fillRect(0, 0, 128, 128);
      const m = new THREE.Mesh(new THREE.PlaneGeometry(size.x * 1.2, size.z * 1.9), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false }));
      m.rotation.x = -Math.PI / 2; m.position.y = floor + 0.002; m.renderOrder = -1; group.add(m);
    }
    $('.v3-load').remove();

    const pts = new Map(); let pinch = 0;
    view.addEventListener('pointerdown', e => { view.setPointerCapture(e.pointerId); pts.set(e.pointerId, [e.clientX, e.clientY]); vy = 0; view.classList.add('grab'); });
    view.addEventListener('pointermove', e => {
      const prev = pts.get(e.pointerId);
      if (!prev) return;
      pts.set(e.pointerId, [e.clientX, e.clientY]);
      if (pts.size === 2) {
        const [p, q] = [...pts.values()], d = Math.hypot(p[0] - q[0], p[1] - q[1]);
        if (pinch) dist = clamp(dist * pinch / d, 0.4, 1.8);
        pinch = d;
      } else { vy = (e.clientX - prev[0]) * 0.0085; yaw += vy; pitch = clamp(pitch + (e.clientY - prev[1]) * 0.006, water || hang ? -0.9 : 0.02, 1.35); }
    });
    const up = e => { pts.delete(e.pointerId); pinch = 0; if (!pts.size) { view.classList.remove('grab'); idle = 0; } };
    view.addEventListener('pointerup', up); view.addEventListener('pointercancel', up);
    view.addEventListener('wheel', e => { e.preventDefault(); dist = clamp(dist * (1 + e.deltaY * 0.001), 0.4, 1.8); }, { passive: false });
    view.tabIndex = 0; view.setAttribute('role', 'img'); view.setAttribute('aria-label', a.name + '的立體模型，可用方向鍵轉動');
    view.addEventListener('keydown', e => {
      const k = { ArrowLeft: [-0.2, 0], ArrowRight: [0.2, 0], ArrowUp: [0, 0.1], ArrowDown: [0, -0.1] }[e.key];
      if (k) { e.preventDefault(); yaw += k[0]; pitch = clamp(pitch + k[1], water || hang ? -0.9 : 0.02, 1.35); idle = 0; }
    });

    let fit = 5, lift = 0;
    const resize = () => {
      const w = view.clientWidth, h = view.clientHeight;
      renderer.setSize(w, h); camera.aspect = w / h; camera.updateProjectionMatrix();
      const t = Math.tan((camera.fov * Math.PI) / 360);
      fit = Math.max((size.y * 0.64) / t, (Math.hypot(size.x, size.z) * 0.53) / (t * camera.aspect)) + size.z * 0.4;
      lift = water || hang ? 0 : Math.max(0, 0.56 * fit * t - size.y / 2); // 讓腳落在畫面下方的地面
    };
    ro = new ResizeObserver(resize); ro.observe(view); resize();

    const bg = $('.v3-bg');
    let last = performance.now(), z = fit, slow = 0, n = 0;
    const loop = now => {
      const raw = (now - last) / 1000, dt = Math.min(raw, 0.05); last = now;
      // 連續掉幀就先降低毛的層數，再降低解析度
      if (++n > 20 && raw < 0.5) { slow = raw > 0.034 ? slow + 1 : Math.max(0, slow - 1); if (slow > 24 && shells > 9) { shells = Math.max(9, Math.round(shells * 0.72)); animal.setShells(shells); if (shells < 14 && ratio > 1) { ratio = Math.max(1, ratio * 0.8); renderer.setPixelRatio(ratio); resize(); } slow = 0; } }
      if (!pts.size) { yaw += vy; vy *= Math.pow(0.02, dt); idle += dt; if (auto && idle > 1.2) yaw += dt * 0.42; }
      group.rotation.y = yaw;
      if (move) U.uTime.value += dt;
      U.uMove.value += ((move ? 1 : 0) - U.uMove.value) * (1 - Math.pow(0.05, dt));
      z += (fit * dist - z) * (1 - Math.pow(0.001, dt));
      const ly = lift * Math.min(1, dist);
      camera.position.set(0, Math.sin(pitch) * z + ly, Math.cos(pitch) * z); camera.lookAt(0, ly, 0);
      bg.style.transform = `scale(1.25) translate(${(Math.sin(yaw) * 5).toFixed(2)}%,${(-pitch * 5).toFixed(2)}%)`;
      renderer.render(scene, camera);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
  };
})();
