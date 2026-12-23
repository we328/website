// 對比尺與 3D 檢視用的概略體型資料（成年個體的典型值，僅供參考）
const SIZE = {
  elephant: { L: 6.5, M: 5500 }, capybara: { L: 1.1, M: 55 }, "red-howler": { L: 0.6, M: 7 },
  eagle: { L: 0.85, M: 4.5 }, owl: { L: 0.4, M: 0.5 }, chameleon: { L: 0.3, M: 0.1 },
  "sea-turtle": { L: 1.1, M: 150 }, clownfish: { L: 0.1, M: 0.02 }, orca: { L: 7, M: 5000 }
};
const fmtLen = m => (m >= 1 ? `約 ${+m.toFixed(1)} 公尺` : `約 ${Math.round(m * 100)} 公分`);
const fmtMass = k => (k >= 1000 ? `約 ${+(k / 1000).toFixed(1)} 公噸` : k >= 1 ? `約 ${+k.toFixed(1)} 公斤` : `約 ${Math.round(k * 1000)} 公克`);
const fmtRatio = r => (r < 10 ? r.toFixed(1) : Math.round(r).toLocaleString());
const STATUS_ORDER = ["LC", "NT", "VU", "EN", "CR"];
const statusCode = a => { const m = /\((\w+)\)/.exec(a.status); return m ? m[1] : null; };
