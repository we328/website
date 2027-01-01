// 對比頁合成圖的素材設定（3D 檢視器也用 zone 與 scene 決定背景）
// 去背照在 images/cutouts/，由 photo 標示的那張照片製作
// f：頭軀長佔去背照寬度的比例（換算真實大小用，依照片目測） face：面向左 L／右 R zone：land 陸地、sea 海洋、fresh 淡水
// place：ground 站地面、branch 在樹枝上、hang 倒掛、swim 游泳；grip 抓握處高度、thick 樹枝粗細、sink 沒入草中的比例、lift 離地高度、fade 淡出方向
const CUTOUTS = {
  "platypus": {"f": 0.8, "face": "L", "zone": "fresh", "place": "swim", "grip": 0, "thick": 0, "sink": 0.008, "lift": 0, "photo": {"wiki": "1/1a/Duck-billed_platypus_%28Ornithorhynchus_anatinus%29_Scottsdale.jpg", "by": "Charles J. Sharp", "lic": "CC BY-SA"}},
  "echidna": {"f": 0.97, "face": "L", "zone": "land", "scene": "woodland", "place": "ground", "grip": 0, "thick": 0, "sink": 0.008, "lift": 0, "photo": {"id": 49252622, "by": "deborod", "lic": "CC BY-NC"}},
  "long-beaked-echidna": {"f": 0.95, "face": "R", "zone": "land", "scene": "woodland", "place": "ground", "grip": 0, "thick": 0, "sink": 0.008, "lift": 0, "photo": {"id": 316720013, "by": "Daniel", "lic": "CC BY"}},
  "tasmanian-devil": {"f": 0.8, "face": "R", "zone": "land", "scene": "woodland", "place": "ground", "grip": 0, "thick": 0, "sink": 0.008, "lift": 0, "photo": {"id": 61994115, "by": "Brett Vercoe", "lic": "CC BY-NC"}},
  "tiger-quoll": {"f": 0.69, "face": "R", "zone": "land", "scene": "woodland", "place": "ground", "grip": 0, "thick": 0, "sink": 0.008, "lift": 0, "photo": {"id": 291142008, "by": "Antoni Camozzato", "lic": "CC BY-NC"}},
  "antechinus": {"f": 0.45, "face": "R", "zone": "land", "scene": "woodland", "place": "ground", "grip": 0, "thick": 0, "sink": 0.008, "lift": 0, "photo": {"id": 52091533, "by": "Kent Warner", "lic": "CC BY-NC"}},
  "numbat": {"f": 0.66, "face": "L", "zone": "land", "scene": "woodland", "place": "ground", "grip": 0, "thick": 0, "sink": 0.008, "lift": 0, "photo": {"id": 453089064, "by": "Nik Borrow", "lic": "CC BY-NC"}},
  "thylacine": {"f": 0.74, "face": "R", "zone": "land", "scene": "woodland", "place": "ground", "grip": 0, "thick": 0, "sink": 0.008, "lift": 0, "photo": {"wiki": "4/47/Thylacine_at_Beaumaris_Zoo%2C_1936_%28NS4371-1-1063%29.jpg", "by": "Ben Sheppard（1936）", "lic": "公有領域"}},
  "bilby": {"f": 0.6, "face": "R", "zone": "land", "scene": "outback", "place": "ground", "grip": 0, "thick": 0, "sink": 0.008, "lift": 0, "photo": {"id": 430305892, "by": "James Bennett", "lic": "CC BY-NC"}},
  "southern-brown-bandicoot": {"f": 0.97, "face": "R", "zone": "land", "scene": "woodland", "place": "ground", "grip": 0, "thick": 0, "sink": 0.008, "lift": 0, "photo": {"id": 466280181, "by": "Owen Lishmund", "lic": "CC BY-NC"}},
  "long-nosed-bandicoot": {"f": 0.98, "face": "R", "zone": "land", "scene": "woodland", "place": "ground", "grip": 0, "thick": 0, "sink": 0.05, "lift": 0, "photo": {"id": 53012395, "by": "Brett Vercoe", "lic": "CC BY-NC"}},
  "red-kangaroo": {"f": 1.05, "face": "L", "zone": "land", "scene": "outback", "place": "ground", "grip": 0, "thick": 0, "sink": 0.115, "lift": 0, "photo": {"id": 421439439, "by": "Ben Zeeman", "lic": "CC BY-NC"}},
  "eastern-grey-kangaroo": {"f": 0.6, "face": "R", "zone": "land", "scene": "woodland", "place": "ground", "grip": 0, "thick": 0, "sink": 0.008, "lift": 0.1, "photo": {"id": 125636423, "by": "danforster", "lic": "CC BY-NC"}},
  "tree-kangaroo": {"f": 0.9, "face": "L", "zone": "land", "scene": "woodland", "place": "branch", "grip": 0.48, "thick": 0.13, "sink": 0.008, "lift": 0, "photo": {"id": 61829216, "by": "Chloë Libreri", "lic": "CC BY-NC"}},
  "quokka": {"f": 1.45, "face": "L", "zone": "land", "scene": "woodland", "place": "ground", "grip": 0, "thick": 0, "sink": 0.008, "lift": 0, "photo": {"id": 2301295, "by": "Ry Beaver", "lic": "CC BY-NC"}},
  "koala": {"f": 1.65, "face": "R", "zone": "land", "scene": "woodland", "place": "branch", "grip": 0.95, "thick": 0.16, "sink": 0.008, "lift": 0, "photo": {"id": 1908728, "by": "philh", "lic": "CC BY-NC"}},
  "common-wombat": {"f": 0.95, "face": "L", "zone": "land", "scene": "woodland", "place": "ground", "grip": 0, "thick": 0, "sink": 0.008, "lift": 0, "photo": {"id": 61848001, "by": "Ricardo Simao", "lic": "CC BY-NC"}},
  "hairy-nosed-wombat": {"f": 1.0, "face": "L", "zone": "land", "scene": "outback", "place": "ground", "grip": 0, "thick": 0, "sink": 0.04, "lift": 0, "photo": {"id": 52745608, "by": "Antoni Camozzato", "lic": "CC BY-NC"}},
  "sugar-glider": {"f": 0.95, "face": "L", "zone": "land", "scene": "woodland", "place": "branch", "grip": 0.9, "thick": 0.26, "sink": 0.008, "lift": 0, "photo": {"id": 185718456, "by": "Greg Tasney", "lic": "CC BY-SA"}},
  "brushtail-possum": {"f": 1.05, "face": "R", "zone": "land", "scene": "woodland", "place": "branch", "grip": 0.385, "thick": 0.09, "sink": 0.008, "lift": 0, "photo": {"id": 265959999, "by": "Darren Jew", "lic": "CC BY-NC"}},
  "ringtail-possum": {"f": 0.58, "face": "L", "zone": "land", "scene": "woodland", "place": "ground", "grip": 0, "thick": 0, "sink": 0.03, "lift": 0, "photo": {"id": 11522156, "by": "Austin 0201", "lic": "CC BY"}},
  "musky-rat-kangaroo": {"f": 0.98, "face": "L", "zone": "land", "scene": "woodland", "place": "ground", "grip": 0, "thick": 0, "sink": 0.02, "lift": 0, "photo": {"id": 469407998, "by": "Andrey Mikhaylov", "lic": "CC BY-NC"}},
  "southern-marsupial-mole": {"f": 0.92, "face": "L", "zone": "land", "scene": "outback", "place": "ground", "grip": 0, "thick": 0, "sink": 0.008, "lift": 0, "photo": {"id": 89385820, "by": "Emőke Dénes", "lic": "CC BY-SA"}},
  "grey-headed-flying-fox": {"f": 1.74, "face": "F", "zone": "land", "scene": "woodland", "place": "hang", "grip": 0.05, "thick": 0.1, "sink": 0.008, "lift": 0, "photo": {"id": 57256182, "by": "Jack Morgan", "lic": "CC BY-NC"}},
  "black-flying-fox": {"f": 1.22, "face": "F", "zone": "land", "scene": "woodland", "place": "hang", "grip": 0.03, "thick": 0.1, "sink": 0.008, "lift": 0, "photo": {"id": 98860689, "by": "Janine Duffy, Koala Clancy Foundation", "lic": "CC BY-NC"}},
  "diadem-leaf-nosed-bat": {"f": 0.6, "face": "F", "zone": "land", "scene": "woodland", "place": "hang", "grip": 0.06, "thick": 0.1, "sink": 0.008, "lift": 0, "photo": {"id": 5923955, "by": "Antonio Rodríguez Arduengo", "lic": "CC BY-NC"}},
  "goulds-wattled-bat": {"f": 1.0, "face": "R", "zone": "land", "scene": "woodland", "place": "branch", "grip": 0.72, "thick": 0.2, "sink": 0.008, "lift": 0, "photo": {"id": 73885536, "by": "Chris Lindorff", "lic": "CC BY"}},
  "hopping-mouse": {"f": 0.95, "face": "R", "zone": "land", "scene": "outback", "place": "ground", "grip": 0, "thick": 0, "sink": 0.008, "lift": 0, "photo": {"id": 244185509, "by": "Darcy Whittaker", "lic": "CC BY-NC"}},
  "plains-mouse": {"f": 1.0, "face": "R", "zone": "land", "scene": "outback", "place": "ground", "grip": 0, "thick": 0, "sink": 0.03, "lift": 0, "photo": {"id": 222154385, "by": "Isaac Clarey", "lic": "CC BY-NC"}},
  "water-rat": {"f": 0.8, "face": "L", "zone": "land", "scene": "shore", "place": "ground", "grip": 0, "thick": 0, "sink": 0.008, "lift": 0, "photo": {"id": 149614224, "by": "Ron Greer", "lic": "CC BY-NC"}},
  "brown-rat": {"f": 0.88, "face": "R", "zone": "land", "scene": "woodland", "place": "ground", "grip": 0, "thick": 0, "sink": 0.008, "lift": 0, "photo": {"id": 1937462, "by": "Mark Philpott", "lic": "CC BY-NC"}},
  "black-rat": {"f": 0.5, "face": "L", "zone": "land", "scene": "woodland", "place": "ground", "grip": 0, "thick": 0, "sink": 0.008, "lift": 0, "photo": {"id": 61595474, "by": "Brett Vercoe", "lic": "CC BY-NC"}},
  "house-mouse": {"f": 0.75, "face": "L", "zone": "land", "scene": "woodland", "place": "ground", "grip": 0, "thick": 0, "sink": 0.008, "lift": 0, "photo": {"id": 451428449, "by": "Ty Smith", "lic": "CC BY-NC"}},
  "wild-boar": {"f": 0.98, "face": "R", "zone": "land", "scene": "woodland", "place": "ground", "grip": 0, "thick": 0, "sink": 0.03, "lift": 0, "photo": {"id": 166448684, "by": "Ouwesok", "lic": "CC BY-NC"}},
  "camel": {"f": 1.55, "face": "R", "zone": "land", "scene": "outback", "place": "ground", "grip": 0, "thick": 0, "sink": 0.008, "lift": 0, "photo": {"id": 138476093, "by": "Yingyod Lapwong", "lic": "CC BY-NC"}},
  "brumby": {"f": 1.22, "face": "R", "zone": "land", "scene": "woodland", "place": "ground", "grip": 0, "thick": 0, "sink": 0.05, "lift": 0, "photo": {"id": 278335811, "by": "James Bennett", "lic": "CC BY-NC"}},
  "red-deer": {"f": 0.98, "face": "R", "zone": "land", "scene": "woodland", "place": "ground", "grip": 0, "thick": 0, "sink": 0.05, "lift": 0, "photo": {"id": 25186445, "by": "Jon J. Laysell", "lic": "CC BY-NC"}},
  "humpback-whale": {"f": 0.97, "face": "R", "zone": "sea", "place": "swim", "grip": 0, "thick": 0, "sink": 0.008, "lift": 0, "photo": {"id": 255461732, "by": "Wayne and Pam Osborn", "lic": "CC BY-NC"}},
  "sperm-whale": {"f": 0.97, "face": "L", "zone": "sea", "place": "swim", "grip": 0, "thick": 0, "sink": 0.008, "lift": 0, "photo": {"id": 255460036, "by": "Wayne and Pam Osborn", "lic": "CC BY-NC"}},
  "bottlenose-dolphin": {"f": 0.95, "face": "R", "zone": "sea", "place": "swim", "grip": 0, "thick": 0, "sink": 0.008, "lift": 0, "photo": {"id": 611231392, "by": "Frank Krasovec", "lic": "CC BY-NC"}},
  "orca": {"fade": [0.74, 0.62, 0.95, 0.97], "f": 1.1, "face": "L", "zone": "sea", "place": "swim", "grip": 0, "thick": 0, "sink": 0.008, "lift": 0, "photo": {"id": 223550594, "by": "Sherry Kirkvold", "lic": "CC BY-NC"}},
  "dugong": {"f": 1.2, "face": "R", "zone": "sea", "place": "swim", "grip": 0, "thick": 0, "sink": 0.008, "lift": 0, "photo": {"id": 415728141, "by": "Luis P. B.", "lic": "CC BY-NC"}},
  "nz-fur-seal": {"f": 1.08, "face": "L", "zone": "land", "scene": "shore", "place": "ground", "grip": 0, "thick": 0, "sink": 0.008, "lift": 0, "photo": {"id": 17176186, "by": "Sid Mosdell", "lic": "CC BY"}},
  "australian-sea-lion": {"f": 1.1, "face": "L", "zone": "land", "scene": "shore", "place": "ground", "grip": 0, "thick": 0, "sink": 0.008, "lift": 0, "photo": {"id": 12819154, "by": "Katya", "lic": "CC BY"}},
  "leopard-seal": {"f": 1.15, "face": "L", "zone": "sea", "place": "swim", "grip": 0, "thick": 0, "sink": 0.008, "lift": 0, "photo": {"id": 445879661, "by": "Justin Hofman", "lic": "CC BY-NC"}},
  "red-fox": {"f": 1.08, "face": "L", "zone": "land", "scene": "woodland", "place": "ground", "grip": 0, "thick": 0, "sink": 0.008, "lift": 0, "photo": {"id": 6568074, "by": "Joanne Muis Redwood", "lic": "CC BY-NC"}},
  "feral-cat": {"f": 1.1, "face": "L", "zone": "land", "scene": "woodland", "place": "ground", "grip": 0, "thick": 0, "sink": 0.008, "lift": 0, "photo": {"id": 129658776, "by": "Von.grzanka", "lic": "CC BY-SA"}}
};
// 沒有列在上面的動物（北部袋鼴）代表找不到授權照片，對比頁不會用別的動物代替

// 場景：取自 iNaturalist 照片，移除畫面中的動物並調色
// line：地面線在圖中的高度；tint：讓動物融入場景的色調；cast／contact／skew：影子的濃淡與方向
const sceneBy = (by, id, lic) => `<a href="https://www.inaturalist.org/photos/${id}" target="_blank" rel="noopener">${by}</a>（${lic}）`;
const SCENES = {
  outback: { file: "outback.webp", line: 0.86, tint: "rgba(214,170,120,.10)", cast: 0.30, contact: 0.62, skew: -0.5, grass: 1, credit: sceneBy("Yingyod Lapwong", 138476093, "CC BY-NC") },
  woodland: { file: "woodland.webp", line: 0.86, tint: "rgba(206,214,176,.09)", cast: 0.28, contact: 0.60, skew: -0.5, grass: 1, credit: sceneBy("danforster", 125636423, "CC BY-NC") },
  shore: { file: "shore.webp", line: 0.82, tint: "rgba(220,222,190,.08)", cast: 0.34, contact: 0.62, skew: -0.5, grass: 0, credit: sceneBy("Shane Walker", 53221252, "CC BY") },
  sea: { file: "sea.webp", tint: "rgba(20,96,140,.20)", credit: sceneBy("Wayne and Pam Osborn", 255461732, "CC BY-NC") },
  fresh: { file: "fresh.webp", tint: "rgba(52,84,46,.20)", credit: sceneBy("Wayne and Pam Osborn", 255461732, "CC BY-NC") + "調色" },
  branchCredit: sceneBy("chris_barnesoz", 294212361, "CC BY-NC")
};

// 去背照的署名
const cutCredit = id => {
  const p = CUTOUTS[id].photo;
  const lic = LIC_URL[p.lic] ? `<a href="https://creativecommons.org/licenses/${LIC_URL[p.lic]}/deed.zh-hant" target="_blank" rel="noopener">${p.lic}</a>` : p.lic;
  return `<a href="${photoPage(p)}" target="_blank" rel="noopener">${p.by}</a>（${lic}）${id === "southern-marsupial-mole" ? "，博物館標本" : ""}`;
};

// 3D 模型的來源照片：輪廓、立體起伏與毛色都取自同一張實拍照；沒有列在這裡的，用的是上面 CUTOUTS 的那張照片
const MODEL_PHOTOS = {
  "camel": { id: 70717528, by: "Philipp salzgeber", lic: "CC BY-NC" },
  "humpback-whale": { id: 337668260, by: "Tobin Sparling", lic: "CC BY-NC" },
  "nz-fur-seal": { id: 20856, by: "Arthur Chapman", lic: "CC BY-NC-SA" },
  "tiger-quoll": { id: 99887269, by: "Leonard G.", lic: "公有領域" },
  "quokka": { id: 2301293, by: "Ry Beaver", lic: "CC BY-NC" },
  "brumby": { id: 23672580, by: "copper", lic: "CC BY-NC" },
  "red-kangaroo": { id: 164668615, by: "Nik Borrow", lic: "CC BY-NC" },
  "wild-boar": { id: 30500419, by: "budak", lic: "CC BY-NC" }
};
const MODEL_FROM = { "northern-marsupial-mole": "southern-marsupial-mole" }; // 沒有可用授權的照片，改用同屬近親
const photoCredit = p => `<a href="${photoPage(p)}" target="_blank" rel="noopener">${p.by}</a>（${LIC_URL[p.lic] ? `<a href="https://creativecommons.org/licenses/${LIC_URL[p.lic]}/deed.zh-hant" target="_blank" rel="noopener">${p.lic}</a>` : p.lic}）`;
const modelPhoto = id => MODEL_PHOTOS[id] || (CUTOUTS[MODEL_FROM[id] || id] || {}).photo;
const MODEL_HEADS = { "quokka": { id: 2301295, by: "Ry Beaver", lic: "CC BY-NC" } }; // 頭部另外用一張正面照
const modelNote = id => {
  const p = modelPhoto(id), h = MODEL_HEADS[id], kin = MODEL_FROM[id];
  return `拖曳可以 360° 轉動，雙指或滾輪縮放。模型依${kin ? "同屬近親南部袋鼴的標本照" : "實拍照片"}重建，毛色與輪廓取自照片${p ? "：" + photoCredit(p) + (h ? "、頭部 " + photoCredit(h) : "") : ""}。左右以鏡射做成對稱，照片沒拍到的部位（背面、部分腳掌與眼瞼）是推算的，不是掃描真實個體。`;
};
