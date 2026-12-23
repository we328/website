// 性格配對測驗：作息、社交、環境、個性 4 題，配對最像你的動物
(function () {
  const box = document.getElementById('quiz');
  const Q = [
    { q: '你理想的作息是？', k: 'time', o: [['day', '早起，白天最有精神'], ['night', '夜貓子，夜晚最清醒'], ['crep', '喜歡清晨與黃昏的悠閒時光']] },
    { q: '你偏好的社交方式？', k: 'social', o: [['group', '一大群朋友熱熱鬧鬧'], ['pair', '固定的好夥伴或另一半'], ['solo', '一個人安靜獨處']] },
    { q: '你最想待在哪裡？', k: 'place', o: [['grass', '遼闊的草原'], ['forest', '茂密的森林'], ['water', '河流與湖泊旁'], ['sea', '蔚藍的海洋']] },
    { q: '朋友通常怎麼形容你？', k: 'trait', o: [['steady', '穩重可靠'], ['gentle', '溫和友善'], ['outgoing', '外向愛表現'], ['focus', '獨立又專注'], ['curious', '好奇愛探索']] }
  ];
  const P = {
    elephant: { time: 'day', social: 'group', place: 'grass', trait: 'steady' }, capybara: { time: 'crep', social: 'group', place: 'water', trait: 'gentle' },
    'red-howler': { time: 'day', social: 'group', place: 'forest', trait: 'outgoing' }, eagle: { time: 'day', social: 'pair', place: 'water', trait: 'focus' },
    owl: { time: 'night', social: 'solo', place: 'forest', trait: 'focus' }, chameleon: { time: 'day', social: 'solo', place: 'forest', trait: 'curious' },
    'sea-turtle': { time: 'day', social: 'solo', place: 'sea', trait: 'steady' }, clownfish: { time: 'day', social: 'pair', place: 'sea', trait: 'gentle' },
    orca: { time: 'day', social: 'group', place: 'sea', trait: 'outgoing' }
  };
  const WHY = {
    time: { day: '白天活動', night: '夜晚活躍', crep: '晨昏活動' }, social: { group: '群體生活', pair: '固定伴侶', solo: '獨來獨往' },
    place: { grass: '草原', forest: '森林', water: '河湖水邊', sea: '海洋' },
    trait: { steady: '穩重可靠', gentle: '溫和友善', outgoing: '外向愛表現', focus: '獨立專注', curious: '好奇探索' }
  };
  let step = 0, ans = {};

  const ask = () => {
    const s = Q[step];
    box.innerHTML = `<div class="quiz-prog"><i style="width:${(step / Q.length) * 100}%"></i></div><p class="quiz-n">第 ${step + 1} / ${Q.length} 題</p>
      <h2 class="quiz-q">${s.q}</h2><div class="quiz-opts">${s.o.map(([v, t]) => `<button class="quiz-opt" type="button" data-v="${v}">${t}</button>`).join('')}</div>
      ${step ? '<button class="btn btn-sm btn-outline-dark mt-3" id="qback" type="button">上一題</button>' : ''}`;
    box.querySelectorAll('.quiz-opt').forEach(b => (b.onclick = () => { ans[s.k] = b.dataset.v; step++; step < Q.length ? ask() : result(); }));
    const back = box.querySelector('#qback'); if (back) back.onclick = () => { step--; ask(); };
  };
  const result = () => {
    const ranked = ANIMALS.map(a => { const hit = Q.filter(x => P[a.id][x.k] === ans[x.k]); return { a, hit, n: hit.length }; }).sort((x, y) => y.n - x.n);
    const top = ranked[0], a = top.a;
    box.innerHTML = `<div class="quiz-res"><p class="quiz-n">你的專屬動物是</p><h2 class="quiz-q">${a.name}</h2><em>${a.latin}</em>
      <img src="${imgUrl(a)}" alt="${a.name}"><p class="quiz-match">契合度 ${Math.round((top.n / Q.length) * 100)}%</p>
      <p>${top.hit.length ? '相似之處：' + top.hit.map(x => WHY[x.k][ans[x.k]]).join('、') + '。' : '你和牠雖然不完全相同，但可以從認識牠開始。'}${a.intro}</p>
      <a class="btn btn-ochre btn-border" href="detail.html?id=${a.id}">認識${a.name}</a>
      <p class="quiz-n mt-4 mb-1">其他配對結果</p><div class="quiz-others">${ranked.slice(1, 3).map(r => `<a href="detail.html?id=${r.a.id}">${r.a.name}　${Math.round((r.n / Q.length) * 100)}%</a>`).join('')}</div>
      <button class="btn btn-sm btn-outline-dark mt-4" id="again" type="button">重新測驗</button></div>`;
    box.querySelector('#again').onclick = () => { step = 0; ans = {}; ask(); };
    document.querySelectorAll('#quiz .btn-border').forEach(b => { if (b.dataset.fx) return; b.dataset.fx = 1; b.innerHTML = `<span class="bb-text">${b.innerHTML}</span><span class="bb-shine"></span><span class="bb-c tl"></span><span class="bb-c tr"></span><span class="bb-c bl"></span><span class="bb-c br"></span>`; });
  };
  ask();
})();
