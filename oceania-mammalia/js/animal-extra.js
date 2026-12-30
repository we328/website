// 各動物的補充設定（對比尺、3D 檢視、環境音、感官視角與測驗共用）
// L：體長（公尺；陸生動物為頭軀長、不含尾，鯨豚與海牛為全長） M：體重（公斤）
// 數值為成年個體的概略值，主要整理自 PanTHERIA、Amniote 資料庫與各物種參考網頁
// env：棲地環境音種類與顯示名稱；sense：感官視角種類；q：測驗用 [作息, 社交, 環境, 個性]
const EXTRA = {
  "platypus": { L: 0.42, M: 1.5, env: ["wetland", "溪流"], sense: "electro", q: ["night", "solo", "water", "curious"] },
  "echidna": { L: 0.38, M: 3.2, env: ["lake", "桉樹林"], sense: "electro", q: ["crep", "solo", "forest", "gentle"] },
  "long-beaked-echidna": { L: 0.68, M: 9, env: ["rainforest", "山地雨林"], sense: "electro", q: ["night", "solo", "forest", "focus"] },
  "tasmanian-devil": { L: 0.6, M: 8, env: ["night", "夜間森林"], sense: "night", q: ["night", "solo", "forest", "outgoing"] },
  "tiger-quoll": { L: 0.5, M: 3.3, env: ["night", "夜間森林"], sense: "night", q: ["night", "solo", "forest", "focus"] },
  "antechinus": { L: 0.11, M: 0.044, env: ["lake", "林地"], sense: "night", q: ["night", "pair", "forest", "curious"] },
  "numbat": { L: 0.25, M: 0.5, env: ["lake", "桉樹林地"], sense: "ground", q: ["day", "solo", "forest", "focus"] },
  "thylacine": { L: 1.15, M: 25, env: ["night", "夜間森林"], sense: "night", q: ["night", "solo", "forest", "focus"] },
  "bilby": { L: 0.42, M: 1.3, env: ["desert", "沙漠"], sense: "sound", q: ["night", "solo", "desert", "curious"] },
  "southern-brown-bandicoot": { L: 0.32, M: 0.8, env: ["night", "夜間灌叢"], sense: "night", q: ["night", "solo", "grass", "gentle"] },
  "long-nosed-bandicoot": { L: 0.37, M: 0.98, env: ["night", "夜間森林"], sense: "night", q: ["night", "solo", "forest", "curious"] },
  "red-kangaroo": { L: 1.2, M: 39, env: ["desert", "內陸荒漠"], sense: "ground", q: ["crep", "group", "desert", "steady"] },
  "eastern-grey-kangaroo": { L: 1.05, M: 33, env: ["savanna", "草地"], sense: "ground", q: ["crep", "group", "grass", "steady"] },
  "tree-kangaroo": { L: 0.5, M: 7.9, env: ["rainforest", "雨林"], sense: "night", q: ["crep", "solo", "forest", "gentle"] },
  "quokka": { L: 0.47, M: 3, env: ["night", "夜間灌叢"], sense: "night", q: ["night", "group", "grass", "outgoing"] },
  "koala": { L: 0.72, M: 8, env: ["lake", "桉樹林"], sense: "smell", q: ["night", "solo", "forest", "steady"] },
  "common-wombat": { L: 0.99, M: 26, env: ["night", "夜間森林"], sense: "smell", q: ["night", "solo", "forest", "steady"] },
  "hairy-nosed-wombat": { L: 0.9, M: 26, env: ["desert", "半乾旱草原"], sense: "smell", q: ["night", "group", "grass", "steady"] },
  "sugar-glider": { L: 0.17, M: 0.12, env: ["night", "夜間森林"], sense: "night", q: ["night", "group", "forest", "outgoing"] },
  "brushtail-possum": { L: 0.47, M: 2.7, env: ["night", "夜間林地"], sense: "night", q: ["night", "solo", "forest", "curious"] },
  "ringtail-possum": { L: 0.33, M: 0.88, env: ["night", "夜間森林"], sense: "night", q: ["night", "pair", "forest", "gentle"] },
  "musky-rat-kangaroo": { L: 0.21, M: 0.52, env: ["rainforest", "雨林"], sense: "ground", q: ["day", "solo", "forest", "curious"] },
  "southern-marsupial-mole": { L: 0.14, M: 0.055, env: ["desert", "沙漠"], sense: "blind", q: ["day", "solo", "desert", "focus"] },
  "northern-marsupial-mole": { L: 0.1, M: 0.034, env: ["desert", "沙漠"], sense: "blind", q: ["day", "solo", "desert", "gentle"] },
  "grey-headed-flying-fox": { L: 0.26, M: 0.7, env: ["night", "夜間森林"], sense: "night", q: ["night", "group", "forest", "gentle"] },
  "black-flying-fox": { L: 0.26, M: 0.65, env: ["night", "夜間森林"], sense: "night", q: ["night", "group", "forest", "outgoing"] },
  "diadem-leaf-nosed-bat": { L: 0.09, M: 0.045, env: ["cave", "洞穴"], sense: "echo", q: ["night", "group", "forest", "focus"] },
  "goulds-wattled-bat": { L: 0.07, M: 0.0145, env: ["night", "夜間林地"], sense: "echo", q: ["night", "group", "forest", "curious"] },
  "hopping-mouse": { L: 0.1, M: 0.033, env: ["desert", "沙漠"], sense: "night", q: ["night", "group", "desert", "outgoing"] },
  "plains-mouse": { L: 0.12, M: 0.053, env: ["desert", "石礫平原"], sense: "night", q: ["night", "group", "desert", "gentle"] },
  "water-rat": { L: 0.3, M: 0.65, env: ["wetland", "溼地"], sense: "surface", q: ["crep", "solo", "water", "focus"] },
  "brown-rat": { L: 0.23, M: 0.28, env: ["night", "夜間"], sense: "night", q: ["night", "group", "water", "curious"] },
  "black-rat": { L: 0.2, M: 0.15, env: ["night", "夜間"], sense: "night", q: ["night", "group", "forest", "curious"] },
  "house-mouse": { L: 0.09, M: 0.02, env: ["night", "夜間田野"], sense: "night", q: ["night", "group", "grass", "curious"] },
  "wild-boar": { L: 1.35, M: 90, env: ["wetland", "溼地"], sense: "dichro", q: ["crep", "group", "water", "outgoing"] },
  "camel": { L: 3, M: 490, env: ["desert", "沙漠"], sense: "dichro", q: ["day", "group", "desert", "steady"] },
  "brumby": { L: 2.2, M: 400, env: ["savanna", "草原"], sense: "dichro", q: ["day", "group", "grass", "outgoing"] },
  "red-deer": { L: 2.1, M: 200, env: ["lake", "森林"], sense: "dichro", q: ["crep", "group", "forest", "steady"] },
  "humpback-whale": { L: 13, M: 30000, env: ["ocean", "海洋"], sense: "water", q: ["day", "solo", "sea", "outgoing"] },
  "sperm-whale": { L: 16, M: 45000, env: ["ocean", "深海"], sense: "echo", q: ["day", "group", "sea", "focus"] },
  "bottlenose-dolphin": { L: 3, M: 250, env: ["ocean", "海洋"], sense: "echo", q: ["day", "group", "sea", "outgoing"] },
  "orca": { L: 7, M: 4300, env: ["ocean", "海洋"], sense: "echo", q: ["day", "group", "sea", "steady"] },
  "dugong": { L: 2.7, M: 300, env: ["reef", "海草床"], sense: "water", q: ["day", "solo", "sea", "gentle"] },
  "nz-fur-seal": { L: 1.7, M: 100, env: ["ocean", "海岸"], sense: "water", q: ["night", "group", "sea", "curious"] },
  "australian-sea-lion": { L: 1.8, M: 189, env: ["ocean", "海岸"], sense: "water", q: ["day", "group", "sea", "curious"] },
  "leopard-seal": { L: 3, M: 360, env: ["ocean", "浮冰海域"], sense: "water", q: ["day", "solo", "sea", "focus"] },
  "red-fox": { L: 0.63, M: 5, env: ["night", "夜間田野"], sense: "night", q: ["night", "pair", "grass", "curious"] },
  "feral-cat": { L: 0.46, M: 4, env: ["night", "夜間"], sense: "night", q: ["night", "solo", "grass", "focus"] }
};
const fmtLen = m => (m >= 1 ? `約 ${+m.toFixed(1)} 公尺` : `約 ${Math.round(m * 100)} 公分`);
const fmtMass = k => (k >= 1000 ? `約 ${+(k / 1000).toFixed(1)} 公噸` : k >= 1 ? `約 ${+k.toFixed(1)} 公斤` : `約 ${Math.round(k * 1000)} 公克`);
const fmtRatio = r => (r < 10 ? r.toFixed(1) : Math.round(r).toLocaleString());
const STATUS_ORDER = ["LC", "NT", "VU", "EN", "CR", "EX"];
const statusCode = a => { const m = /\((\w+)\)/.exec(a.status); return m && STATUS_ORDER.includes(m[1]) ? m[1] : null; };
