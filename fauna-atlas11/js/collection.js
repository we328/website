// 圖鑑頁：收集進度面板與卡片上的收集標記
(function () {
  const grid = document.getElementById('grid');
  if (!grid || !window.Store) return;
  const host = document.createElement('div');
  host.id = 'collect'; host.className = 'collect';
  grid.closest('main').querySelector('h1').after(host);
  const idOf = c => new URL(c.href, location.href).searchParams.get('id');

  const decorate = d => [...grid.querySelectorAll('.a-card')].forEach(c => {
    const e = d[idOf(c)] || {};
    let b = c.querySelector('.col-badges');
    if (!b) { b = document.createElement('div'); b.className = 'col-badges'; c.querySelector('.meta').appendChild(b); }
    b.innerHTML = [['v', '覽'], ['h', '聲'], ['m', '3D']].map(([k, l]) => `<span class="${e[k] ? 'on' : ''}" title="${Store.KINDS[k]}">${l}</span>`).join('');
    c.classList.toggle('collected', Store.done(e));
  });
  const render = () => {
    const d = Store.get(), n = ANIMALS.length;
    const cnt = k => ANIMALS.filter(a => d[a.id] && d[a.id][k]).length;
    const full = ANIMALS.filter(a => Store.done(d[a.id])).length;
    const row = (k, l) => `<div class="col-row"><span>${l}</span><div class="col-bar"><i style="width:${(cnt(k) / n) * 100}%"></i></div><b>${cnt(k)}/${n}</b></div>`;
    host.innerHTML = `<div class="col-head"><div><span class="col-eyebrow">圖鑑收集進度</span><h3>已收集 ${full} / ${n} 種${full === n ? '　圖鑑全收集！' : ''}</h3></div>
      <button class="btn btn-sm btn-outline-dark" id="colReset" type="button">重設進度</button></div>
      ${row('v', '已瀏覽介紹')}${row('h', '聽過叫聲')}${row('m', '檢視 3D 模型')}
      <p class="col-note">每種動物完成「瀏覽、聽叫聲、看 3D」三項就算收集完成。紀錄只存在這台裝置的瀏覽器中。</p>`;
    host.querySelector('#colReset').onclick = () => { if (confirm('確定要清除收集紀錄嗎？')) Store.reset(); };
    decorate(d);
  };
  new MutationObserver(() => decorate(Store.get())).observe(grid, { childList: true });
  window.addEventListener('collection-change', render);
  window.addEventListener('storage', render);
  render();
})();
