// 3D 檢視器：任意方向 360° 拖曳旋轉、滾輪 / 雙指 / 按鈕自由縮放、重設視角、顯示實際身形比例
(function () {
  const btn = document.getElementById('view3d');
  if (!btn) return;
  const a = ANIMALS.find(x => x.id === new URLSearchParams(location.search).get('id')) || ANIMALS[0];
  const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
  let ov, renderer, raf, ro, onKey;

  const close = () => {
    cancelAnimationFrame(raf); ro && ro.disconnect();
    renderer && renderer.dispose();
    document.removeEventListener('keydown', onKey);
    if (ov) { ov.remove(); btn.focus(); }
    ov = renderer = null;
  };
  const sizeText = () => {
    const s = EXTRA[a.id];
    if (!s) return '';
    const r = s.L / 1.7;
    const cmp = r >= 1 ? `約為成人身高（1.7 公尺）的 ${fmtRatio(r)} 倍` : `約為成人身高的 ${Math.round(r * 100)}%`;
    return `實際體長${fmtLen(s.L)}，${cmp}；體重${fmtMass(s.M)}（成年個體的概略值）`;
  };

  btn.onclick = () => {
    if (ov) return;
    window.Store && Store.mark(a.id, 'm');
    ov = document.createElement('div');
    ov.className = 'fc-overlay';
    ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true'); ov.setAttribute('aria-label', a.name + ' 3D 模型');
    ov.innerHTML = `<div class="v3-box"><div class="v3-head"><div><span class="fc-eyebrow">3D 模型</span><h3>${a.name}</h3></div>
      <div class="v3-tools"><button class="btn btn-sm btn-outline-light" id="v3in" aria-label="放大">＋</button>
      <button class="btn btn-sm btn-outline-light" id="v3out" aria-label="縮小">－</button>
      <button class="btn btn-sm btn-outline-light" id="v3reset">重設視角</button>
      <button class="btn btn-sm btn-outline-light" id="v3auto">自動旋轉：開</button>
      <button class="btn btn-sm btn-outline-light" id="v3close">關閉</button></div></div>
      <div class="v3-view" id="v3view"><div class="v3-load">載入中…</div></div>
      <p class="v3-size">${sizeText()}</p>
      <p class="fc-hint">按住拖曳可往任何方向旋轉 360°．滾輪、雙指或 ＋／－ 自由縮放．Esc 關閉（簡化建模的示意模型）</p></div>`;
    document.body.appendChild(ov);
    ov.addEventListener('click', e => { if (e.target === ov) close(); });
    ov.querySelector('#v3close').onclick = close;
    ov.querySelector('#v3close').focus();
    onKey = e => { if (e.key === 'Escape') close(); };
    document.addEventListener('keydown', onKey);

    const view = ov.querySelector('#v3view');
    try { renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true }); }
    catch (err) { view.innerHTML = '<div class="v3-load">這個瀏覽器不支援 WebGL，無法顯示 3D 模型。</div>'; return; }
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    view.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 100);
    scene.add(new THREE.HemisphereLight(0xffffff, 0x445544, 0.95));
    const sun = new THREE.DirectionalLight(0xffffff, 0.9); sun.position.set(4, 6, 5); scene.add(sun);
    const group = new THREE.Group(); scene.add(group);
    const stage = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 2.6, 0.08, 48), new THREE.MeshStandardMaterial({ color: 0x2c332d, roughness: 1 }));
    scene.add(stage);

    const place = obj => {
      view.querySelector('.v3-load')?.remove();
      let box = new THREE.Box3().setFromObject(obj), size = box.getSize(new THREE.Vector3());
      obj.scale.multiplyScalar(3.2 / Math.max(size.x, size.y, size.z));
      box = new THREE.Box3().setFromObject(obj);
      obj.position.sub(box.getCenter(new THREE.Vector3()));
      stage.position.y = -(box.max.y - box.min.y) / 2 - 0.05;
      group.add(obj);
    };
    // 有 models/動物id.glb 就載入真實模型，沒有就用內建的簡化模型
    if (THREE.GLTFLoader) new THREE.GLTFLoader().load(`models/${a.id}.glb`, g => place(g.scene), undefined, () => place(window.buildModel(a.id)));
    else place(window.buildModel(a.id));

    const home = () => group.quaternion.setFromEuler(new THREE.Euler(0.15, 0.7, 0));
    home();
    let zoom = 8, auto = true, last = performance.now();
    const pts = new Map(); let pinch = 0;
    const Y = new THREE.Vector3(0, 1, 0), qd = new THREE.Quaternion();
    const autoBtn = ov.querySelector('#v3auto');
    autoBtn.onclick = () => { auto = !auto; autoBtn.textContent = '自動旋轉：' + (auto ? '開' : '關'); };
    ov.querySelector('#v3in').onclick = () => { zoom = clamp(zoom * 0.85, 4, 22); };
    ov.querySelector('#v3out').onclick = () => { zoom = clamp(zoom / 0.85, 4, 22); };
    ov.querySelector('#v3reset').onclick = () => { home(); zoom = 8; };

    view.addEventListener('pointerdown', e => { view.setPointerCapture(e.pointerId); pts.set(e.pointerId, [e.clientX, e.clientY]); view.classList.add('grab'); });
    view.addEventListener('pointermove', e => {
      const prev = pts.get(e.pointerId);
      if (!prev) return;
      pts.set(e.pointerId, [e.clientX, e.clientY]);
      if (pts.size === 2) {
        const [p, q] = [...pts.values()], d = Math.hypot(p[0] - q[0], p[1] - q[1]);
        if (pinch) zoom = clamp((zoom * pinch) / d, 4, 22);
        pinch = d;
      } else {
        qd.setFromEuler(new THREE.Euler((e.clientY - prev[1]) * 0.009, (e.clientX - prev[0]) * 0.009, 0));
        group.quaternion.premultiply(qd);
      }
    });
    const up = e => { pts.delete(e.pointerId); pinch = 0; if (!pts.size) view.classList.remove('grab'); };
    view.addEventListener('pointerup', up); view.addEventListener('pointercancel', up);
    view.addEventListener('wheel', e => { e.preventDefault(); zoom = clamp(zoom * (1 + e.deltaY * 0.001), 4, 22); }, { passive: false });

    const size = () => { const w = view.clientWidth, h = view.clientHeight; renderer.setSize(w, h); camera.aspect = w / h; camera.updateProjectionMatrix(); };
    ro = new ResizeObserver(size); ro.observe(view); size();

    const loop = now => {
      const dt = Math.min((now - last) / 1000, 0.05); last = now;
      if (auto && !pts.size) group.quaternion.premultiply(qd.setFromAxisAngle(Y, dt * 0.5));
      camera.position.set(0, zoom * 0.15, zoom); camera.lookAt(0, 0, 0);
      renderer.render(scene, camera);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
  };
})();
