// Vue 頁面共用：向 Express API 取資料，以及帶光澤效果的按鈕元件
const api = async url => {
  let r;
  try { r = await fetch(url); } catch (e) { throw new Error('連不上伺服器。請確認已執行 npm start，並從 http://localhost:3000 開啟網站。'); }
  if (!(r.headers.get('content-type') || '').includes('json')) throw new Error('這一頁的資料來自 Express 伺服器。請先執行 npm start，再從 http://localhost:3000 開啟網站。');
  const j = await r.json();
  if (!r.ok) throw new Error(j.error || '讀取失敗');
  return j;
};
const FxBtn = { template: '<button type="button" class="btn btn-main" data-fx="1"><span class="bb-text"><slot></slot></span><span class="bb-shine" aria-hidden="true"></span></button>' };
