// 跨物種對比尺：任選兩種動物並排比較體型、棲息環境與保育等級
(function () {
  const selA = document.getElementById('selA'), selB = document.getElementById('selB'), out = document.getElementById('cmp');
  const opts = Object.entries(CATEGORIES).map(([k, v]) => `<optgroup label="${v}">${ANIMALS.filter(a => a.cat === k).map(a => `<option value="${a.id}">${a.name}</option>`).join('')}</optgroup>`).join('');
  selA.innerHTML = selB.innerHTML = opts;
  const valid = (id, def) => (ANIMALS.some(x => x.id === id) ? id : def);
  const q = new URLSearchParams(location.search);
  selA.value = valid(q.get('a'), 'red-kangaroo'); selB.value = valid(q.get('b'), 'hopping-mouse');
  const get = id => ANIMALS.find(x => x.id === id);

  const scale = a => {
    const code = statusCode(a);
    if (!code) return '<div class="cmp-scale none">IUCN 未評估或資料不足，無法標示等級</div>';
    const names = { LC: '無危', NT: '近危', VU: '易危', EN: '瀕危', CR: '極危', EX: '已滅絕' };
    return `<div class="cmp-scale">${STATUS_ORDER.map(s => `<span class="${s === code ? 'on lv-' + s : ''}"><b>${s}</b>${names[s]}</span>`).join('')}</div>`;
  };
  const bar = (a, v, max, fmt) => `<div class="cmp-row"><span class="cmp-lab">${a.name}</span><div class="cmp-track"><i style="width:${Math.max((v / max) * 100, 1.2)}%"></i></div><b>${fmt(v)}</b></div>`;

  const render = () => {
    const a = get(selA.value), b = get(selB.value), sa = EXTRA[a.id], sb = EXTRA[b.id];
    if (a.id === b.id) { out.innerHTML = '<p class="cmp-note">請選擇兩種不同的動物來比較。</p>'; return; }
    const maxL = Math.max(sa.L, sb.L), maxM = Math.max(sa.M, sb.M);
    const [big, small] = sa.L >= sb.L ? [a, b] : [b, a];
    const lr = Math.max(sa.L, sb.L) / Math.min(sa.L, sb.L), mr = Math.max(sa.M, sb.M) / Math.min(sa.M, sb.M);
    const face = (x, s) => `<div class="cmp-face"><img src="${imgUrl(x)}" alt="${x.name}" style="width:${Math.max((s.L / maxL) * 50, 6)}%"><span>${x.name}</span></div>`;
    const col = x => `<div class="cmp-card"><h3>${x.name}</h3><em>${x.latin}</em>
      <dl><dt>分類</dt><dd>${CATEGORIES[x.cat]}．${x.native ? '原生種' : '外來種'}</dd><dt>保育等級</dt><dd>${x.status}${scale(x)}</dd><dt>棲息環境</dt><dd>${x.habitat}</dd></dl>
      <a class="btn btn-sm btn-outline-dark" href="detail.html?id=${x.id}">認識${x.name}</a></div>`;
    out.innerHTML = `<div class="cmp-sum"><b>${big.name}</b>的體長約為<b>${small.name}</b>的 <strong>${fmtRatio(lr)}</strong> 倍，體重約 <strong>${fmtRatio(mr)}</strong> 倍。</div>
      <div class="cmp-block"><h3>體長比例示意（照片寬度依體長縮放，過小的以最小尺寸顯示）</h3><div class="cmp-faces">${face(a, sa)}${face(b, sb)}</div></div>
      <div class="cmp-block"><h3>體長</h3>${bar(a, sa.L, maxL, fmtLen)}${bar(b, sb.L, maxL, fmtLen)}</div>
      <div class="cmp-block"><h3>體重</h3>${bar(a, sa.M, maxM, fmtMass)}${bar(b, sb.M, maxM, fmtMass)}</div>
      <div class="row g-3 mt-1"><div class="col-md-6">${col(a)}</div><div class="col-md-6">${col(b)}</div></div>
      <p class="cmp-note">體型為成年個體的概略值。陸生動物為頭軀長（不含尾巴），鯨豚與儒艮為全長，僅供對照參考。</p>`;
    history.replaceState(null, '', `?a=${a.id}&b=${b.id}`);
  };
  selA.onchange = selB.onchange = render;
  document.getElementById('swap').onclick = () => { [selA.value, selB.value] = [selB.value, selA.value]; render(); };
  document.getElementById('rand').onclick = () => {
    const ids = ANIMALS.map(x => x.id); selA.value = ids[Math.floor(Math.random() * ids.length)];
    do { selB.value = ids[Math.floor(Math.random() * ids.length)]; } while (selB.value === selA.value);
    render();
  };
  render();
})();
