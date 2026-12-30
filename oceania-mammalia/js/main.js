const here=location.pathname.split("/").pop()||"index.html";
// 共用導覽列與頁尾（全站同一份）
const links=[["index.html","HOME 首頁"],["animals.html","ANIMALS 圖鑑"],["explore.html","EXPLORE 探索"],["compare.html","COMPARE 對比"],["quiz.html","QUIZ 配對"],["about.html","ABOUT 關於"]];
document.getElementById("nav").innerHTML=`<nav class="navbar navbar-expand-lg site-nav"${document.body.classList.contains("dark")?' data-bs-theme="dark"':""}><div class="container">
<a class="navbar-brand" href="index.html">OCEANIA MAMMALIA</a>
<button class="navbar-toggler" data-bs-toggle="collapse" data-bs-target="#m" aria-label="選單"><span class="navbar-toggler-icon"></span></button>
<div class="collapse navbar-collapse justify-content-end" id="m"><ul class="navbar-nav gap-lg-3">
${links.map(([h,t])=>`<li><a class="nav-link ${h===here||(here==='detail.html'&&h==='animals.html')?'active':''}" href="${h}">${t}</a></li>`).join("")}
</ul></div></div></nav>`;
document.getElementById("footer").innerHTML=`<footer class="site-footer"><div class="container"><div class="row g-4">
<div class="col-md-5"><div class="display h4 text-white">OCEANIA MAMMALIA</div><p>用清楚的文字與實拍影像，認識大洋洲的哺乳動物。</p></div>
<div class="col-md-4"><div class="text-white mb-2">聯絡資訊</div>hello@oceaniamammalia.example<br>台灣 台中市</div>
<div class="col-md-3"><div class="text-white mb-2">追蹤我們</div><a href="#">Instagram</a><br><a href="#">Facebook</a><br><a href="#">YouTube</a></div>
</div><hr><small>© 2026 OCEANIA MAMMALIA. 照片版權屬原攝影者所有，依各自的 CC 授權使用，<a href="about.html#credits">查看授權清單</a>。</small></div></footer>`;

// 標籤：外來種、海域、洄游、已滅絕
const tagsOf=a=>[...(a.native?[]:["外來種"]),...(a.tags||[])];
const creditText=a=>{const p=PHOTOS[a.id];return p?`${p.by}｜${p.lic}`:"尚無授權照片"};

const card=a=>`<div class="col-6 col-lg-3"><a class="a-card" href="detail.html?id=${a.id}">
<div class="a-img"><img loading="lazy" src="${imgUrl(a)}" alt="${a.name}"></div><div class="meta"><span class="tag">${CATEGORIES[a.cat]}</span>${tagsOf(a).map(t=>`<span class="tag t-${t==="外來種"?"alien":t==="已滅絕"?"ex":"sea"}">${t}</span>`).join("")}
<h3>${a.name}</h3><em>${a.latin}</em><div class="credit" title="照片：${creditText(a)}">◎ ${creditText(a)}</div></div></a></div>`;

// 首頁
const feat=document.getElementById("featured");
if(feat) feat.innerHTML=["platypus","tasmanian-devil","koala","dugong"].map(id=>card(ANIMALS.find(a=>a.id===id))).join("");
document.querySelectorAll("[data-bg]").forEach(el=>{const a=ANIMALS.find(x=>x.id===el.dataset.bg);if(a)el.style.backgroundImage=`url("${imgUrl(a,el.classList.contains("hero")||!PHOTOS[a.id]?1600:800)}")`});
const rail=document.querySelector(".hero .rail");
if(rail){const i=ANIMALS.findIndex(a=>a.id===rail.parentElement.dataset.bg);rail.textContent=`${String(i+1).padStart(2,"0")} / ${ANIMALS.length}　${ANIMALS[i].en}`}

// 動物圖鑑：分類篩選 + 搜尋（中文名、英文名、學名、類群）
const grid=document.getElementById("grid");
if(grid){
 let cat=new URLSearchParams(location.search).get("cat"), q="";
 if(!CATEGORIES[cat])cat="all";
 const bar=document.getElementById("filters");
 bar.innerHTML=[["all","全部"],...Object.entries(CATEGORIES)].map(([k,v])=>`<button class="btn btn-border" data-c="${k}">${v}</button>`).join("");
 const render=()=>{
  const list=ANIMALS.filter(a=>(cat==="all"||a.cat===cat)&&[a.name,a.en,a.latin,a.group||"",...tagsOf(a)].join(" ").toLowerCase().includes(q));
  grid.innerHTML=list.length?list.map(card).join(""):`<p class="col-12">找不到符合的動物，請換個關鍵字或分類。</p>`;
  bar.querySelectorAll(".btn").forEach(b=>b.classList.toggle("on",b.dataset.c===cat));
 };
 bar.onclick=e=>{const b=e.target.closest("[data-c]");if(b){cat=b.dataset.c;render()}};
 document.getElementById("search").oninput=e=>{q=e.target.value.trim().toLowerCase();render()};
 render();
}

// 詳細頁
const d=document.getElementById("detail");
if(d){
 const id=new URLSearchParams(location.search).get("id");
 const a=ANIMALS.find(x=>x.id===id)||ANIMALS[0], p=PHOTOS[a.id];
 document.title=`${a.name}｜OCEANIA MAMMALIA`;
 const rel=ANIMALS.filter(x=>x.cat===a.cat&&x.id!==a.id).concat(ANIMALS.filter(x=>x.cat!==a.cat)).slice(0,4);
 const cap=p?`${a.name}　照片：<a href="${photoPage(p)}" target="_blank" rel="noopener">${p.by}</a>（${LIC_URL[p.lic]?`<a href="https://creativecommons.org/licenses/${LIC_URL[p.lic]}/deed.zh-hant" target="_blank" rel="noopener">${p.lic}</a>`:p.lic}），${photoSite(p)}${a.native?"":"　・　非大洋洲原生種"}`:`${a.name}　目前找不到授權可用的實拍照片，因此不以插畫或其他動物的照片代替`;
 d.innerHTML=`<header class="d-hero" style='background-image:url("${imgUrl(a,1600)}")'><div class="container inner">
 <nav aria-label="breadcrumb"><ol class="breadcrumb"><li class="breadcrumb-item"><a href="index.html">首頁</a></li>
 <li class="breadcrumb-item"><a href="animals.html?cat=${a.cat}">${CATEGORIES[a.cat]}</a></li><li class="breadcrumb-item active text-white">${a.name}</li></ol></nav>
 <div class="latin">${a.latin}</div><h1>${a.name}</h1><p class="lead mb-0">${a.intro}</p></div></header>
 <main class="container py-4"><div class="row gy-5 gx-lg-5"><div class="col-lg-8">
 <figure class="d-fig"><div class="a-img"><img src="${imgUrl(a,p?1600:800)}" alt="${a.name}"></div><figcaption>${cap}</figcaption></figure>
 <div class="two-col"><section class="d-block"><h2>外觀特徵</h2><p>${a.look}</p></section>
 <section class="d-block"><h2>生活習性</h2><p>${a.habit}</p></section></div>
 <section class="d-block"><h2>棲息環境</h2><p>${a.habitat}</p></section>
 <section class="d-block"><h2>有趣的小知識</h2><div class="fact-cards">${a.facts.map((f,i)=>{const p=f.split('：'),t=p.shift(),b=p.join('：');return `<button class="fcard" type="button"><span class="fc-in"><span class="fc-f"><small>冷知識 ${String(i+1).padStart(2,'0')}</small><b>${t}</b><em>點擊翻牌</em></span><span class="fc-b">${b||t}</span></span></button>`}).join("")}</div>
 <div class="draw"><button class="btn btn-ochre btn-border" id="drawBtn" type="button">隨機抽一張冷知識</button><div id="drawOut" aria-live="polite"></div></div></section></div>
 <aside class="col-lg-4"><dl class="info-box"><dt>中文名</dt><dd>${a.name}</dd><dt>英文名</dt><dd>${a.en}</dd><dt>學名</dt><dd><em>${a.latin}</em></dd>
 <dt>分類</dt><dd>${CATEGORIES[a.cat]}</dd>${a.group?`<dt>類群</dt><dd>${a.group}</dd>`:""}<dt>在大洋洲</dt><dd>${a.native?"原生種":"人為引入（外來種）"}${a.tags?"．"+a.tags.join("．"):""}</dd><dt>IUCN 保育狀態</dt><dd>${a.status}</dd>
 <dt>參考資料</dt><dd class="src">${a.src.map(([t,u])=>`<a href="${u}" target="_blank" rel="noopener">${t}</a>`).join("")}</dd></dl>
 <button class="btn btn-ochre btn-border w-100 mb-2" id="view3d" type="button">查看 3D 模型</button>
 <button class="btn btn-ochre btn-border w-100 mb-2" id="snd" type="button">▶ 聆聽叫聲</button><p class="snd-note" id="sndNote" aria-live="polite"></p>
 <button class="btn btn-ochre btn-border w-100 mb-2" id="ambBtn" type="button">♪ 棲地環境音</button>
 <button class="btn btn-ochre btn-border w-100 mb-2" id="visBtn" type="button">感官視角模擬</button>
 <a class="btn btn-ochre btn-border w-100" href="animals.html?cat=${a.cat}">返回動物圖鑑</a></aside></div>
 <div class="d-block mt-4"><h2>你可能也想看</h2><div class="row g-3">${rel.map(card).join("")}</div></div></main>`;
}

// 關於頁：自動列出所有照片與錄音的授權
const cr=document.getElementById("creditList");
if(cr) cr.innerHTML=ANIMALS.map(a=>{const p=PHOTOS[a.id],r=RECORDINGS[a.id];
 return `<li><b>${a.name}</b>　照片：${p?`<a href="${photoPage(p)}" target="_blank" rel="noopener">${p.by}</a>（${p.lic}，${photoSite(p)}）`:"尚無授權照片"}${r?`；錄音：<a href="https://www.inaturalist.org/sounds/${r.id.split(".")[0]}" target="_blank" rel="noopener">${r.by}</a>（${r.lic}，iNaturalist）`:""}</li>`}).join("");

// From Uiverse.io by tirth_5172 - https://uiverse.io/tirth_5172/yellow-pug-84 (MIT License, Copyright (c) tirth_5172)
// 把所有 .btn-border 按鈕加上光澤與四角邊框
document.querySelectorAll(".btn-border").forEach(b=>{if(b.dataset.fx)return;b.dataset.fx=1;
 b.innerHTML=`<span class="bb-text">${b.innerHTML}</span><span class="bb-shine"></span><span class="bb-c tl"></span><span class="bb-c tr"></span><span class="bb-c bl"></span><span class="bb-c br"></span>`});
