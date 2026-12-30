// 把詳細頁中間的橫幅圖換成 FocusLens 放大鏡（不需要改動 main.js）
(function () {
  const holder = document.querySelector('.d-fig .a-img');
  const old = holder && holder.querySelector('img');
  if (!old || old.src.endsWith('.svg')) return; // 沒有實拍照時不啟用放大鏡
  const src = old.getAttribute('src'), alt = old.alt || '動物圖片';
  const cap = holder.parentElement.querySelector('figcaption');
  if (cap) cap.append(matchMedia('(hover: none)').matches ? '　・　點一下照片，再左右滑動可放大細看' : '　・　移動滑鼠使用放大鏡，點一下可固定，Esc 取消');
  holder.innerHTML = '';
  ReactDOM.createRoot(holder).render(
    <FocusLens src={src} alt={alt} zoom={2.4} diameter={170} width={1200} aspectRatio="16 / 9" radius={6} />
  );
})();
