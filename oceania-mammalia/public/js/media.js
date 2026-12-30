// 圖片與錄音來源（全部為 CC 授權或公有領域，署名會自動顯示在卡片、介紹頁與關於頁）
// 照片來自 iNaturalist；袋狼為 Wikimedia Commons 的 1936 年歷史照片。
// 南部袋鼴是博物館標本的實拍照；北部袋鼴目前找不到授權可用的照片，因此不列在 PHOTOS，網站會顯示「尚無授權照片」。
// 若要改用自己電腦裡的圖片：執行 tools/download_media.py，再把下面的 LOCAL_MEDIA 改成 true。
const LOCAL_MEDIA = false;
const PHOTOS = {
  "platypus": {"id": 430934363, "ext": "jpeg", "by": "Alec Karcz", "lic": "CC BY-NC"},
  "echidna": {"id": 49252622, "ext": "jpg", "by": "deborod", "lic": "CC BY-NC"},
  "long-beaked-echidna": {"id": 316720013, "ext": "jpg", "by": "Daniel", "lic": "CC BY"},
  "tasmanian-devil": {"id": 61994115, "ext": "jpg", "by": "Brett Vercoe", "lic": "CC BY-NC"},
  "tiger-quoll": {"id": 291142008, "ext": "jpeg", "by": "Antoni Camozzato", "lic": "CC BY-NC"},
  "antechinus": {"id": 52091533, "ext": "jpeg", "by": "Kent Warner", "lic": "CC BY-NC"},
  "numbat": {"id": 453089064, "ext": "jpg", "by": "Nik Borrow", "lic": "CC BY-NC"},
  "thylacine": {"wiki": "4/47/Thylacine_at_Beaumaris_Zoo%2C_1936_%28NS4371-1-1063%29.jpg", "ext": "jpg", "by": "Ben Sheppard（1936）", "lic": "公有領域"},
  "bilby": {"id": 430305892, "ext": "jpeg", "by": "James Bennett", "lic": "CC BY-NC"},
  "southern-brown-bandicoot": {"id": 466280181, "ext": "jpg", "by": "Owen Lishmund", "lic": "CC BY-NC"},
  "long-nosed-bandicoot": {"id": 53012395, "ext": "jpeg", "by": "Brett Vercoe", "lic": "CC BY-NC"},
  "red-kangaroo": {"id": 421439439, "ext": "jpg", "by": "Ben Zeeman", "lic": "CC BY-NC"},
  "eastern-grey-kangaroo": {"id": 53221252, "ext": "jpg", "by": "Shane Walker", "lic": "CC BY"},
  "tree-kangaroo": {"id": 61634657, "ext": "jpg", "by": "sarlou85", "lic": "CC BY-NC"},
  "quokka": {"id": 2301295, "ext": "jpg", "by": "Ry Beaver", "lic": "CC BY-NC"},
  "koala": {"id": 446727684, "ext": "jpeg", "by": "jirau", "lic": "CC BY-SA"},
  "common-wombat": {"id": 87611575, "ext": "jpeg", "by": "Nathan Ruser", "lic": "CC BY"},
  "hairy-nosed-wombat": {"id": 163958548, "ext": "jpeg", "by": "Darcy Whittaker", "lic": "CC BY-NC"},
  "sugar-glider": {"id": 119464446, "ext": "jpeg", "by": "Greg Tasney", "lic": "CC BY-SA"},
  "brushtail-possum": {"id": 265959999, "ext": "jpg", "by": "Darren Jew", "lic": "CC BY-NC"},
  "ringtail-possum": {"id": 63984933, "ext": "jpg", "by": "Andrew Mercer", "lic": "CC BY-NC-SA"},
  "musky-rat-kangaroo": {"id": 469407998, "ext": "jpeg", "by": "Andrey Mikhaylov", "lic": "CC BY-NC"},
  "southern-marsupial-mole": {"id": 89385820, "ext": "jpg", "by": "Emőke Dénes", "lic": "CC BY-SA"},
  "grey-headed-flying-fox": {"id": 57256182, "ext": "jpg", "by": "Jack Morgan", "lic": "CC BY-NC"},
  "black-flying-fox": {"id": 98860689, "ext": "jpg", "by": "Janine Duffy, Koala Clancy Foundation", "lic": "CC BY-NC"},
  "diadem-leaf-nosed-bat": {"id": 5923928, "ext": "jpeg", "by": "Antonio Rodríguez Arduengo", "lic": "CC BY-NC"},
  "goulds-wattled-bat": {"id": 73885536, "ext": "jpeg", "by": "Chris Lindorff", "lic": "CC BY"},
  "hopping-mouse": {"id": 244185509, "ext": "jpg", "by": "Darcy Whittaker", "lic": "CC BY-NC"},
  "plains-mouse": {"id": 222154385, "ext": "jpg", "by": "Isaac Clarey", "lic": "CC BY-NC"},
  "water-rat": {"id": 149614224, "ext": "jpg", "by": "Ron Greer", "lic": "CC BY-NC"},
  "brown-rat": {"id": 1937462, "ext": "jpg", "by": "Mark Philpott", "lic": "CC BY-NC"},
  "black-rat": {"id": 146317509, "ext": "jpeg", "by": "E. Raven Teva", "lic": "CC BY-NC"},
  "house-mouse": {"id": 451428449, "ext": "jpeg", "by": "Ty Smith", "lic": "CC BY-NC"},
  "wild-boar": {"id": 166448684, "ext": "jpg", "by": "Ouwesok", "lic": "CC BY-NC"},
  "camel": {"id": 138476093, "ext": "jpg", "by": "Yingyod Lapwong", "lic": "CC BY-NC"},
  "brumby": {"id": 278335811, "ext": "jpg", "by": "James Bennett", "lic": "CC BY-NC"},
  "red-deer": {"id": 25186445, "ext": "jpg", "by": "Jon J. Laysell", "lic": "CC BY-NC"},
  "humpback-whale": {"id": 255461843, "ext": "jpg", "by": "Wayne and Pam Osborn", "lic": "CC BY-NC"},
  "sperm-whale": {"id": 255460036, "ext": "jpg", "by": "Wayne and Pam Osborn", "lic": "CC BY-NC"},
  "bottlenose-dolphin": {"id": 611231392, "ext": "jpg", "by": "Frank Krasovec", "lic": "CC BY-NC"},
  "orca": {"id": 223550594, "ext": "jpg", "by": "Sherry Kirkvold", "lic": "CC BY-NC"},
  "dugong": {"id": 415728148, "ext": "jpg", "by": "Luis P. B.", "lic": "CC BY-NC"},
  "nz-fur-seal": {"id": 130838000, "ext": "jpeg", "by": "Nick Wilson", "lic": "CC BY-NC"},
  "australian-sea-lion": {"id": 12819154, "ext": "jpg", "by": "Katya", "lic": "CC BY"},
  "leopard-seal": {"id": 346873449, "ext": "jpeg", "by": "Jerome Viard", "lic": "CC BY-NC"},
  "red-fox": {"id": 6568074, "ext": "jpg", "by": "Joanne Muis Redwood", "lic": "CC BY-NC"},
  "feral-cat": {"id": 294212361, "ext": "jpg", "by": "chris_barnesoz", "lic": "CC BY-NC"}
};
// iNaturalist 上達「研究等級」的真實錄音；沒有列出的動物不會顯示叫聲按鈕
const RECORDINGS = {
  "tasmanian-devil": {"id": "1309360.m4a", "by": "wellingtonpark", "lic": "CC BY-NC"},
  "tiger-quoll": {"id": "999720.m4a", "by": "larkinc_91", "lic": "CC BY-NC"},
  "antechinus": {"id": "53497.mp3", "by": "Scott W. Gavins", "lic": "CC BY-NC"},
  "long-nosed-bandicoot": {"id": "607923.mp3", "by": "Reiner Richter", "lic": "CC BY-NC"},
  "eastern-grey-kangaroo": {"id": "559111.m4a", "by": "Jo Track", "lic": "CC BY-NC"},
  "koala": {"id": "55030.mp3", "by": "Sandy", "lic": "CC BY-NC"},
  "common-wombat": {"id": "1245556.m4a", "by": "katyw", "lic": "CC BY-NC"},
  "sugar-glider": {"id": "1688215.m4a", "by": "vinci1000", "lic": "CC BY-NC"},
  "brushtail-possum": {"id": "1664472.m4a", "by": "rosegames6969", "lic": "CC BY-NC"},
  "ringtail-possum": {"id": "584912.wav", "by": "Maureen Gubbels", "lic": "CC BY-NC"},
  "grey-headed-flying-fox": {"id": "847587.mp3", "by": "Carl Ramirez", "lic": "CC BY"},
  "black-flying-fox": {"id": "126521.mp3", "by": "kalimata", "lic": "CC BY-NC"},
  "brown-rat": {"id": "662843.m4a", "by": "Misha Zitser", "lic": "CC BY-NC"},
  "black-rat": {"id": "259673.wav", "by": "Ashwin Viswanathan", "lic": "CC BY"},
  "wild-boar": {"id": "1259802.m4a", "by": "kuplungos", "lic": "CC BY-NC"},
  "red-deer": {"id": "136895.mp3", "by": "Tanguy Loïs", "lic": "CC BY-NC"},
  "humpback-whale": {"id": "372251.m4a", "by": "Dan Schofield", "lic": "CC BY"},
  "orca": {"id": "710312.wav", "by": "iNaturalist 使用者", "lic": "CC0"},
  "nz-fur-seal": {"id": "1751419.m4a", "by": "Joseph Knight", "lic": "CC BY-NC"},
  "red-fox": {"id": "1753373.m4a", "by": "Misha Zitser", "lic": "CC BY-NC"},
  "feral-cat": {"id": "1608933.m4a", "by": "Misha Zitser", "lic": "CC BY-NC"}
};
// 想換成自己的叫聲：把 動物id.mp3 放進 sounds/，再把 id 加進這裡，例如 ["quokka"]
const LOCAL_CALLS = [];
// 有真實錄音才會顯示「聆聽叫聲」按鈕
const hasCall = id => !!RECORDINGS[id] || LOCAL_CALLS.includes(id);
// 棲地環境音：全部是實地錄音。只收「錄音地點在該動物分布範圍內、棲地也相符」的檔案，沒有列出的動物不會顯示按鈕
// commons = Wikimedia Commons 檔案（網頁直接播放）；xc = Xeno-canto 編號（用官方嵌入播放器播放）
const AMBIENT = {
  forestNight: {"label": "夜間桉樹林", "place": "澳洲新南威爾斯州藍山，夜間 23:30", "commons": "f/f7/Sonus_naturalis_-_Soundscape_XC446864.mp3", "by": "James Ray", "lic": "CC BY-SA"},
  forestDay: {"label": "桉樹林", "place": "澳洲新南威爾斯州藍山", "commons": "1/11/Sonus_naturalis_-_Soundscape_XC442756.mp3", "by": "James Ray", "lic": "CC BY-SA"},
  oldForest: {"label": "老桉樹林的清晨", "place": "澳洲維多利亞州奧特韋角，清晨 6:00", "xc": 935773, "by": "Romuald Mikusek", "lic": "CC BY-NC-SA"},
  rainforest: {"label": "熱帶雨林的清晨", "place": "澳洲昆士蘭州 Danbulla，清晨 6:00", "xc": 626779, "by": "Meena Haribal", "lic": "CC BY-NC-SA"},
  rainforestEdge: {"label": "昆士蘭雨林的破曉", "place": "澳洲昆士蘭州 Julatten，破曉 6:00", "xc": 858180, "by": "Ken George", "lic": "CC BY-NC-SA"},
  woodland: {"label": "鐵皮桉疏林", "place": "澳洲新南威爾斯州皮利加，早上 8:00", "xc": 577240, "by": "Marc Anderson", "lic": "CC BY-NC-ND"},
  outback: {"label": "內陸乾旱平原", "place": "澳洲新南威爾斯州 White Cliffs，早上 8:00", "xc": 594266, "by": "Marc Anderson", "lic": "CC BY-NC-ND"},
  lakeNight: {"label": "湖畔溼地的夜晚", "place": "西澳州 Joondalup 湖，夜間 23:00", "xc": 932332, "by": "Eddy Smith", "lic": "CC BY-NC-SA"}
};
const HABITAT_SOUND = {
  "echidna": "forestDay", "tiger-quoll": "forestNight", "antechinus": "woodland", "southern-brown-bandicoot": "oldForest", "long-nosed-bandicoot": "forestNight",
  "red-kangaroo": "outback", "eastern-grey-kangaroo": "woodland", "tree-kangaroo": "rainforest", "koala": "oldForest", "common-wombat": "forestNight",
  "sugar-glider": "forestNight", "brushtail-possum": "forestNight", "ringtail-possum": "forestNight", "musky-rat-kangaroo": "rainforest",
  "grey-headed-flying-fox": "forestNight", "black-flying-fox": "rainforestEdge", "diadem-leaf-nosed-bat": "rainforestEdge", "goulds-wattled-bat": "forestNight",
  "water-rat": "lakeNight", "black-rat": "forestNight", "wild-boar": "woodland", "red-fox": "forestNight", "feral-cat": "forestNight"
};
const ambientOf = id => AMBIENT[HABITAT_SOUND[id]] || null;
const ambientPage = m => m.commons ? "https://commons.wikimedia.org/wiki/File:" + m.commons.split("/").pop() : "https://xeno-canto.org/" + m.xc;
const ambientCredit = m => `<a href="${ambientPage(m)}" target="_blank" rel="noopener">${m.by}</a>（<a href="https://creativecommons.org/licenses/${LIC_URL[m.lic]}/deed.zh-hant" target="_blank" rel="noopener">${m.lic}</a>，${m.commons ? "Wikimedia Commons" : "Xeno-canto"}）`;
const LIC_URL = {"CC BY": "by/4.0", "CC BY-NC": "by-nc/4.0", "CC BY-SA": "by-sa/4.0", "CC BY-NC-SA": "by-nc-sa/4.0", "CC BY-NC-ND": "by-nc-nd/4.0"};

// w >= 1600 時取原始大圖，其餘取 1024px
const imgUrl = (a, w = 800) => {
  const p = PHOTOS[a.id];
  if (!p) return w >= 1600 ? "images/no-photo-wide.svg" : "images/no-photo.svg";
  if (LOCAL_MEDIA) return `images/${a.id}.${p.ext}`;
  if (p.wiki) return `https://upload.wikimedia.org/wikipedia/commons/thumb/${p.wiki}/${w >= 1600 ? 1920 : 960}px-${p.wiki.split("/").pop()}`;
  return `https://inaturalist-open-data.s3.amazonaws.com/photos/${p.id}/${w >= 1600 ? "original" : "large"}.${p.ext}`;
};
const photoPage = p => p.wiki ? "https://commons.wikimedia.org/wiki/File:" + p.wiki.split("/").pop() : `https://www.inaturalist.org/photos/${p.id}`;
const photoSite = p => (p.wiki ? "Wikimedia Commons" : "iNaturalist");
const soundUrl = r => (LOCAL_MEDIA ? "sounds/inat-" + r.id : "https://static.inaturalist.org/sounds/" + r.id);
