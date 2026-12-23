// 收集進度：用 localStorage 記錄每種動物「已瀏覽 / 聽過叫聲 / 檢視過 3D 模型」
(function () {
  const KEY = 'fauna-atlas:collection';
  const KINDS = { v: '已瀏覽介紹頁', h: '聽過叫聲', m: '檢視過 3D 模型' };
  const read = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } };
  const write = d => { try { localStorage.setItem(KEY, JSON.stringify(d)); } catch {} };
  let timer;
  const toast = msg => {
    let el = document.getElementById('toast');
    if (!el) { el = document.createElement('div'); el.id = 'toast'; el.setAttribute('role', 'status'); document.body.appendChild(el); }
    el.textContent = msg; el.classList.add('show');
    clearTimeout(timer); timer = setTimeout(() => el.classList.remove('show'), 2600);
  };
  window.Store = {
    KINDS, get: read, done: e => !!(e && e.v && e.h && e.m),
    mark(id, k) {
      const d = read(), e = d[id] || (d[id] = {});
      if (e[k]) return;
      e[k] = 1; write(d);
      const a = (window.ANIMALS || []).find(x => x.id === id), name = a ? a.name : id;
      toast(e.v && e.h && e.m ? `${name} 收集完成！` : `${name}：${KINDS[k]}`);
      window.dispatchEvent(new Event('collection-change'));
    },
    reset() { write({}); window.dispatchEvent(new Event('collection-change')); }
  };
})();
