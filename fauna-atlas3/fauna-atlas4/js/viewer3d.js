// 3D 檢視器：three.js 彈窗，拖曳旋轉、滾輪縮放、可切換自動旋轉
(function () {
  const btn = document.getElementById('view3d');
  if (!btn) return;
  const id = new URLSearchParams(location.search).get('id') || ANIMALS[0].id;
  const a = ANIMALS.find(x => x.id === id) || ANIMALS[0];
  let ov, renderer, raf, ro, onKey;

  const close = () => {
    cancelAnimationFrame(raf); ro && ro.disconnect();
    renderer && renderer.dispose();
    document.removeEventListener('keydown', onKey);
    ov && ov.remove(); ov = renderer = null;
  };

  btn.onclick = () => {
    if (ov) return;
    ov = document.createElement('div');
    ov.className = 'fc-overlay';
    ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true'); ov.setAttribute('aria-label', a.name + ' 3D 模型');
    ov.innerHTML = `<div class="v3-box"><div class="v3-head"><div><span class="fc-eyebrow">3D 模型</span><h3>${a.name}</h3></div>
      <div class="v3-tools"><button class="btn btn-sm btn-outline-light" id="v3auto">自動旋轉：開</button>
      <button class="btn btn-sm btn-outline-light" id="v3close">關閉</button></div></div>
      <div class="v3-view" id="v3view"><div class="v3-load">載入中…</div></div>
      <p class="fc-hint">拖曳旋轉．滾輪或雙指縮放．Esc 關閉（簡化建模的示意模型）</p></div>`;
    document.body.appendChild(ov);
    ov.addEventListener('click', e => { if (e.target === ov) close(); });
    ov.querySelector('#v3close').onclick = close;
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

    let rotY = 0.7, rotX = 0.15, zoom = 8, auto = true, drag = false, px = 0, py = 0, last = performance.now();
    const autoBtn = ov.querySelector('#v3auto');
    autoBtn.onclick = () => { auto = !auto; autoBtn.textContent = '自動旋轉：' + (auto ? '開' : '關'); };
    view.addEventListener('pointerdown', e => { drag = true; px = e.clientX; py = e.clientY; view.setPointerCapture(e.pointerId); view.classList.add('grab'); });
    view.addEventListener('pointermove', e => {
      if (!drag) return;
      rotY += (e.clientX - px) * 0.01; rotX = Math.max(-0.6, Math.min(0.9, rotX + (e.clientY - py) * 0.005));
      px = e.clientX; py = e.clientY;
    });
    const up = () => { drag = false; view.classList.remove('grab'); };
    view.addEventListener('pointerup', up); view.addEventListener('pointercancel', up);
    view.addEventListener('wheel', e => { e.preventDefault(); zoom = Math.max(4.5, Math.min(14, zoom + e.deltaY * 0.01)); }, { passive: false });

    const size = () => { const w = view.clientWidth, h = view.clientHeight; renderer.setSize(w, h); camera.aspect = w / h; camera.updateProjectionMatrix(); };
    ro = new ResizeObserver(size); ro.observe(view); size();

    const loop = now => {
      const dt = Math.min((now - last) / 1000, 0.05); last = now;
      if (auto && !drag) rotY += dt * 0.5;
      group.rotation.set(rotX, rotY, 0);
      camera.position.set(0, 1.2, zoom); camera.lookAt(0, 0, 0);
      renderer.render(scene, camera);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
  };
})();
