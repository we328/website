// OCEANIA MAMMALIA 伺服器：Node.js + Express + NeDB
//   npm start      啟動網站  http://localhost:3000
//   npm run seed   重新把 public/js 的動物資料寫進資料庫
//   npm run map    先抓好全部動物的目擊地點（上台展示前跑一次，地圖就不必等）
const path = require('path');
const fs = require('fs');
const vm = require('vm');
const os = require('os');
const crypto = require('crypto');
const express = require('express');
const compression = require('compression');
const Datastore = require('@seald-io/nedb');

const PORT = process.env.PORT || 3000;
const PUBLIC = path.join(__dirname, 'public');
const store = name => new Datastore({ filename: path.join(__dirname, 'db', name + '.db'), autoload: true });
const db = { animals: store('animals'), categories: store('categories'), observations: store('observations'), meta: store('meta') };

/* ---------- 種子資料：讀取 public/js 的設定檔寫入 NeDB ---------- */
const SOURCES = ['data.js', 'animal-extra.js', 'media.js'];
function readSource() {
  const code = SOURCES.map(f => fs.readFileSync(path.join(PUBLIC, 'js', f), 'utf8')).join('\n');
  const data = vm.runInNewContext(code + '\n;({ CATEGORIES, ANIMALS, EXTRA, PHOTOS, RECORDINGS })', {});
  return { hash: crypto.createHash('sha1').update(code).digest('hex'), ...JSON.parse(JSON.stringify(data)) };
}
async function seed(force) {
  const src = readSource(), old = await db.meta.findOneAsync({ _id: 'seed' });
  if (!force && old && old.hash === src.hash && (await db.animals.countAsync({})) === src.ANIMALS.length) return false; // 內容沒變就不重寫
  await db.animals.removeAsync({}, { multi: true });
  await db.categories.removeAsync({}, { multi: true });
  await db.categories.insertAsync(Object.entries(src.CATEGORIES).map(([id, name], order) => ({ _id: id, name, order })));
  await db.animals.insertAsync(src.ANIMALS.map((a, order) => {
    const e = src.EXTRA[a.id] || {};
    return { _id: a.id, order, ...a, tags: a.tags || [], length: e.L, mass: e.M, photo: src.PHOTOS[a.id] || null, hasCall: !!src.RECORDINGS[a.id] };
  }));
  await db.meta.updateAsync({ _id: 'seed' }, { _id: 'seed', hash: src.hash, at: new Date() }, { upsert: true });
  console.log(`已寫入資料庫：${src.ANIMALS.length} 種動物、${Object.keys(src.CATEGORIES).length} 個類群`);
  return true;
}

/* ---------- 目擊地點：iNaturalist 公開紀錄，抓回來後存進 NeDB，30 天內不重抓 ---------- */
const DAY = 864e5, busy = {};
async function fetchObservations(animal) {
  const q = new URLSearchParams({ taxon_name: animal.latin, quality_grade: 'research', geo: 'true', swlat: -50, swlng: 112.5, nelat: 0, nelng: 180, per_page: 200, order_by: 'votes',
    fields: '(id:!t,location:!t,place_guess:!t,observed_on:!t,obscured:!t,taxon:(name:!t),user:(login:!t))' });
  const r = await fetch('https://api.inaturalist.org/v2/observations?' + q, { headers: { 'User-Agent': 'oceania-mammalia (student project)' }, signal: AbortSignal.timeout(15000) });
  if (!r.ok) throw new Error('iNaturalist 回應 ' + r.status);
  const j = await r.json();
  const points = (j.results || []).filter(o => o.location && o.taxon && o.taxon.name.startsWith(animal.latin)).map(o => {
    const [lat, lng] = o.location.split(',').map(Number);
    return { id: o.id, lat, lng, place: o.place_guess || '', date: o.observed_on || '', obscured: !!o.obscured, by: (o.user && o.user.login) || '' };
  }).filter(p => !(p.lat > -10.5 && p.lng < 129)); // 排除東南亞，只留大洋洲
  return { points: points.slice(0, 150), total: j.total_results || 0 };
}
async function observationsOf(animal) {
  const old = await db.observations.findOneAsync({ _id: animal.id });
  if (old && Date.now() - new Date(old.at).getTime() < 30 * DAY) return { ...old, from: 'database' };
  busy[animal.id] = busy[animal.id] || fetchObservations(animal).finally(() => delete busy[animal.id]); // 同時多人開啟時只抓一次
  try {
    const doc = { _id: animal.id, ...(await busy[animal.id]), at: new Date() };
    await db.observations.updateAsync({ _id: animal.id }, doc, { upsert: true });
    return { ...doc, from: 'inaturalist' };
  } catch (e) {
    if (old) return { ...old, from: 'database' }; // 網路不通就用舊資料
    throw e;
  }
}

/* ---------- Express ---------- */
const app = express();
app.disable('x-powered-by');
app.use(compression({ filter: (req, res) => /\.glb$/.test(req.path) || compression.filter(req, res) }));
const wrap = fn => (req, res, next) => fn(req, res).catch(next);
const clean = ({ _id, order, ...rest }) => rest;
const text = v => (typeof v === 'string' ? v.trim() : '');

app.get('/api/categories', wrap(async (req, res) => {
  const [cats, all] = await Promise.all([db.categories.findAsync({}).sort({ order: 1 }), db.animals.findAsync({}, { cat: 1 })]);
  res.json(cats.map(c => ({ id: c._id, name: c.name, count: all.filter(a => a.cat === c._id).length })));
}));

// 例：/api/animals?cat=diproto&native=true&q=袋鼠
app.get('/api/animals', wrap(async (req, res) => {
  const { cat, native } = req.query, q = text(req.query.q), find = {};
  if (text(cat) && cat !== 'all') find.cat = text(cat);
  if (native === 'true' || native === 'false') find.native = native === 'true';
  if (q) {
    const re = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    find.$or = ['name', 'en', 'latin', 'group', 'tags'].map(k => ({ [k]: re }));
    if (native === undefined && '外來種'.includes(q) && q.length > 1) find.$or.push({ native: false });
  }
  res.json((await db.animals.findAsync(find).sort({ order: 1 })).map(clean));
}));

const one = async (req, res) => {
  const a = await db.animals.findOneAsync({ _id: req.params.id });
  if (!a) res.status(404).json({ error: '找不到這種動物' });
  return a;
};
app.get('/api/animals/:id', wrap(async (req, res) => { const a = await one(req, res); if (a) res.json(clean(a)); }));
app.get('/api/animals/:id/observations', wrap(async (req, res) => {
  const a = await one(req, res);
  if (!a) return;
  try { const { points, total, at, from } = await observationsOf(a); res.json({ id: a.id, total, points, updated: at, from }); }
  catch (e) { console.error('目擊地點抓取失敗：', a.id, e.message); res.status(502).json({ error: '暫時連不上 iNaturalist，請確認伺服器的網路後再試一次。' }); }
}));

// 其他頁面引用的 js/data.js 也改由資料庫產生，所以全站內容都來自 NeDB
app.get('/js/data.js', wrap(async (req, res) => {
  const [cats, list] = await Promise.all([db.categories.findAsync({}).sort({ order: 1 }), db.animals.findAsync({}).sort({ order: 1 })]);
  const animals = list.map(a => { const { _id, order, length, mass, photo, hasCall, ...rest } = a; return rest; });
  res.type('js').set('Cache-Control', 'no-cache').send(`// 由伺服器從 NeDB 產生\nconst CATEGORIES = ${JSON.stringify(Object.fromEntries(cats.map(c => [c._id, c.name])))};\nconst ANIMALS = ${JSON.stringify(animals)};\n`);
}));

app.use('/api', (req, res) => res.status(404).json({ error: '沒有這個 API' }));
app.use(express.static(PUBLIC));
app.use((req, res) => res.status(404).sendFile(path.join(PUBLIC, '404.html')));
app.use((err, req, res, next) => { console.error(err); res.status(500).json({ error: '伺服器發生錯誤' }); });

/* ---------- 啟動 ---------- */
(async () => {
  await seed(process.argv.includes('--seed'));
  if (process.argv.includes('--seed')) return;
  if (process.argv.includes('--map')) {
    for (const a of await db.animals.findAsync({}).sort({ order: 1 })) {
      try { const o = await observationsOf(a); console.log(`${a.name}：${o.points.length} 筆`); if (o.from === 'inaturalist') await new Promise(r => setTimeout(r, 1200)); }
      catch (e) { console.log(`${a.name}：抓取失敗（${e.message}）`); }
    }
    return;
  }
  const server = app.listen(PORT, () => {
    console.log(`\n網站已啟動： http://localhost:${PORT}`);
    Object.values(os.networkInterfaces()).flat().filter(n => n.family === 'IPv4' && !n.internal).forEach(n => console.log(`手機測試（同一個 Wi-Fi）： http://${n.address}:${PORT}`));
    console.log('要停止時按 Ctrl + C\n');
  });
  server.on('error', e => { console.error(e.code === 'EADDRINUSE' ? `連接埠 ${PORT} 已被使用。請先關掉另一個正在執行的伺服器，或換一個埠號。` : e); process.exit(1); });
})().catch(e => { console.error(e); process.exit(1); });
