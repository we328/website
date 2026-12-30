// 全站滾動視差與進場動畫（GSAP + ScrollTrigger）
// 已啟用「減少動態效果」的使用者（prefers-reduced-motion）不會執行這些動畫。
(function () {
  if (!window.gsap || !window.ScrollTrigger) return;
  gsap.registerPlugin(ScrollTrigger);
  const $ = (s, r = document) => [...r.querySelectorAll(s)];

  // 把元素背景圖搬到獨立圖層，才能讓背景比內容移動得慢（視差）
  const layerize = el => {
    const bg = el.style.backgroundImage || getComputedStyle(el).backgroundImage;
    if (!bg || bg === 'none') return null;
    const l = document.createElement('div');
    l.className = 'px-layer';
    l.style.backgroundImage = bg;
    el.style.backgroundImage = 'none';
    el.prepend(l);
    return l;
  };
  const bgParallax = (el, from, to, fromTop) => {
    const l = layerize(el);
    if (!l) return;
    gsap.fromTo(l, { yPercent: from }, { yPercent: to, ease: 'none',
      scrollTrigger: { trigger: el, start: fromTop ? 'top top' : 'top bottom', end: 'bottom top', scrub: true } });
  };
  const reveal = (sel, vars = {}) => $(sel).forEach(el =>
    gsap.from(el, { y: 50, opacity: 0, duration: 0.9, ease: 'power3.out',
      scrollTrigger: { trigger: el, start: 'top 90%', toggleActions: 'play none none none' }, ...vars }));

  const mm = gsap.matchMedia();
  mm.add('(prefers-reduced-motion: no-preference)', () => {
    // 頂端捲動進度條與導覽列陰影
    const bar = document.createElement('div');
    bar.className = 'scroll-progress';
    document.body.appendChild(bar);
    gsap.to(bar, { scaleX: 1, ease: 'none', scrollTrigger: { start: 0, end: 'max', scrub: 0.3 } });
    ScrollTrigger.create({ start: 10, end: 'max', toggleClass: { targets: '#nav', className: 'scrolled' } });

    // 大圖主視覺（首頁、詳細頁）：背景較慢、文字較快，製造層次
    $('.hero').forEach(h => {
      bgParallax(h, 0, 10, true);
      const st = { trigger: h, start: 'top top', end: 'bottom top', scrub: 0.6 };
      gsap.to($('.inner', h), { yPercent: -22, opacity: 0.15, ease: 'none', scrollTrigger: st });
      gsap.to($('.display, h1', h), { y: -50, ease: 'none', scrollTrigger: st });
      gsap.to($('.rail', h), { y: 140, opacity: 0, ease: 'none', scrollTrigger: st });
      gsap.to($('.explore', h), { y: -100, ease: 'none', scrollTrigger: st });
      gsap.from($('.kicker, .display, .latin, h1, .lead, p, .btn', $('.inner', h)[0]), { yPercent: 40, opacity: 0, duration: 1, ease: 'power3.out', stagger: 0.12, delay: 0.15 });
    });

    // 詳細頁標題區：保持原本的靜態背景，只做文字進場
    $('.d-hero').forEach(h => {
      gsap.from($('.latin, h1, .lead', h), { yPercent: 40, opacity: 0, duration: 1, ease: 'power3.out', stagger: 0.12, delay: 0.15 });
    });

    // 分類方塊：背景視差 + 依序浮現
    $('.cat-tile').forEach(t => bgParallax(t, -8, 8));
    const tiles = $('.cat-tile');
    if (tiles.length) {
      gsap.set(tiles, { opacity: 0, y: 80 });
      ScrollTrigger.batch(tiles, { start: 'top 92%',
        onEnter: b => gsap.to(b, { opacity: 1, y: 0, duration: 0.9, stagger: 0.12, ease: 'power3.out', overwrite: true }) });
    }

    // 動物卡片：依序浮現 + 圖片在卡片內視差；篩選重新繪製時會重建
    let cardCtx;
    const cards = () => {
      cardCtx && cardCtx.revert();
      cardCtx = gsap.context(() => {
        const list = $('.a-card');
        if (!list.length) return;
        gsap.set(list, { opacity: 0, y: 60 });
        ScrollTrigger.batch(list, { start: 'top 92%',
          onEnter: b => gsap.to(b, { opacity: 1, y: 0, duration: 0.8, stagger: 0.1, ease: 'power3.out', overwrite: true }) });
        list.forEach(c => {
          const img = $('img', c)[0];
          if (img) gsap.fromTo(img, { scale: 1.18, yPercent: -7 }, { yPercent: 7, ease: 'none',
            scrollTrigger: { trigger: c, start: 'top bottom', end: 'bottom top', scrub: true } });
        });
      });
      ScrollTrigger.refresh();
    };
    cards();
    const grid = document.getElementById('grid');
    if (grid) new MutationObserver(() => requestAnimationFrame(cards)).observe(grid, { childList: true });

    // 詳細頁：插圖在框內視差
    $('.d-fig').forEach(f => {
      const img = $('img', f)[0];
      gsap.fromTo(img, { scale: 1.2, yPercent: -8 }, { yPercent: 8, ease: 'none',
        scrollTrigger: { trigger: f, start: 'top bottom', end: 'bottom top', scrub: true } });
    });

    // 關於頁：大標題與側邊文字反向移動
    $('.about-title').forEach(t => gsap.fromTo(t, { y: innerWidth < 768 ? 0 : 40 }, { y: innerWidth < 768 ? 0 : -70, ease: 'none',
      scrollTrigger: { trigger: t, start: 'top bottom', end: 'bottom top', scrub: 0.6 } }));
    $('.side-label').forEach(s => gsap.fromTo(s, { y: 0 }, { y: 180, ease: 'none',
      scrollTrigger: { trigger: 'main', start: 'top top', end: 'bottom bottom', scrub: 0.6 } }));

    // Explore 頁標題
    $('.ex-head .display').forEach(t => gsap.to(t, { y: -60, ease: 'none',
      scrollTrigger: { trigger: '.ex-head', start: 'top top', end: 'bottom top', scrub: 0.6 } }));

    // 一般區塊進場
    $('.bar').forEach(b => gsap.from(b, { clipPath: 'inset(0 100% 0 0)', duration: 0.9, ease: 'power3.out',
      scrollTrigger: { trigger: b, start: 'top 90%' } }));
    reveal('.d-block, .info-box, .filter, #search');
    reveal('main:not(.ex-head) h1.display:not(.about-title)', { y: 40 });
    reveal('.about-title ~ .row > div > p', { y: 30 });
    reveal('footer .row > div', { y: 40 });
    $('.ex-head > *').forEach((el, i) => gsap.from(el, { yPercent: 40, opacity: 0, duration: 0.9, delay: i * 0.1, ease: 'power3.out' }));

    window.addEventListener('load', () => ScrollTrigger.refresh());
    document.fonts && document.fonts.ready.then(() => ScrollTrigger.refresh());
  });
})();
