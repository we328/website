// 感官視角：依視覺研究的數據換算照片，不是憑感覺加濾鏡
// 清晰度：依 AcuityView 的公式（Caves & Johnsen 2018）把動物分辨不出的細節去掉
// 色彩：依各物種感光細胞最敏感的波長（奈米），用視色素模型（Govardovskii et al. 2000）計算紅綠藍對牠的明暗
// 只採用同一種動物，或同科近親的數據（畫面上會註明；針鼬與刷尾袋貂各有一個波長取自同目動物）；都沒有的動物不列在這裡，按鈕也不會出現
const VIS_SRC = {
  method: ["AcuityView（清晰度換算方法）", "https://cran.r-project.org/package=AcuityView"],
  pigment: ["Govardovskii et al. 2000（視色素模型）", "https://doi.org/10.1017/s0952523800174036"],
  platEye: ["Davies et al. 2007，鴨嘴獸視色素", "https://doi.org/10.1016/j.cub.2007.01.037"],
  monoEye: ["Zoological Letters 2023，單孔類視色素", "https://doi.org/10.1186/s40851-023-00224-7"],
  platSense: ["Pettigrew et al. 1998，鴨嘴獸的感官世界", "https://doi.org/10.1098/rstb.1998.0276"],
  monoSense: ["Monotreme Sensory Systems（引用 Gates 1978）", "https://doi.org/10.1007/978-3-319-55065-7_2066"],
  quoll: ["Harman et al. 1986，北袋鼬視力", "https://doi.org/10.1016/0166-4328(86)90065-3"],
  dunnart: ["Arrese et al. 1999，脂尾袋鼩視力", "https://pubmed.ncbi.nlm.nih.gov/10085478/"],
  dunnartEye: ["Ebeling et al. 2010，脂尾袋鼩色覺", "https://pmc.ncbi.nlm.nih.gov/articles/PMC2997786/"],
  numbat: ["Arrese et al. 2000，袋食蟻獸視力", "https://karger.com/bbe/article-abstract/55/4/163/46390/"],
  tammar: ["Hemmi & Mark 1998，尤金袋鼠視力", "https://doi.org/10.1007/s003590050264"],
  tammarEye: ["Ebeling & Hemmi 2014，尤金袋鼠色覺", "https://pmc.ncbi.nlm.nih.gov/articles/PMC3906057/"],
  veilleux: ["Veilleux & Kirk 2014，哺乳動物視力", "https://doi.org/10.1159/000357830"],
  quokka: ["Arrese et al. 2005，短尾矮袋鼠視色素", "https://pmc.ncbi.nlm.nih.gov/articles/PMC1599861/"],
  koala: ["Retinal Topography in the Koala，無尾熊視網膜", "https://karger.com/bbe/article-abstract/39/1/8/45989/"],
  possum: ["Vlahos et al. 2014，刷尾袋貂感光細胞", "https://doi.org/10.1002/cne.23610"],
  mole: ["Springer et al. 2023，袋鼴眼睛退化", "https://doi.org/10.3390/genes14112018"],
  flyfox: ["Cechetto et al. 2020，蝙蝠視力", "https://doi.org/10.1159/000508863"],
  fruitbat: ["Müller et al. 2007，狐蝠視錐細胞", "https://doi.org/10.1159/000102971"],
  batEye: ["Simões et al. 2019，蝙蝠色覺基因", "https://academic.oup.com/mbe/article/36/1/54/5200383"],
  rodent: ["Prusky et al. 2000，大鼠與小鼠視力", "https://doi.org/10.1016/S0042-6989(00)00081-X"],
  ratEye: ["Jacobs et al. 2001，大鼠色覺", "https://doi.org/10.1242/jeb.204.14.2439"],
  mouseEye: ["Jacobs et al. 2004，小鼠色覺", "https://doi.org/10.1016/j.visres.2004.01.016"],
  pig: ["Sci Rep 2022，豬的視力", "https://pmc.ncbi.nlm.nih.gov/articles/PMC9474814/"],
  pigEye: ["Neitz & Jacobs 1989，豬的視錐細胞", "https://doi.org/10.1017/s0952523800011949"],
  camel: ["Front Vet Sci 2025（引用 Harman et al. 2001）", "https://www.frontiersin.org/journals/veterinary-science/articles/10.3389/fvets.2025.1647911/full"],
  horse: ["Timney & Keil 1992，馬的視力", "https://doi.org/10.1016/0042-6989(92)90092-w"],
  horseEye: ["Carroll et al. 2001，馬的色覺", "https://doi.org/10.1167/1.2.2"],
  deer: ["Watson et al. 2022，白尾鹿視力", "https://doi.org/10.1674/0003-0031-187.1.90"],
  deerEye: ["Jacobs et al. 1994，兩種鹿的視錐細胞", "https://doi.org/10.1007/BF00217375"],
  humpback: ["Proc R Soc B 2025，座頭鯨視力", "https://doi.org/10.1098/rspb.2024.3101"],
  whaleEye: ["Meredith et al. 2013，鯨豚視色素基因", "https://doi.org/10.1371/journal.pgen.1003432"],
  dolphinEye: ["Fasick & Robinson 1998，海豚視色素", "https://doi.org/10.1021/bi972500j"],
  marine: ["海牛感官回顧 2025（整理海豚、海豹視力）", "https://pmc.ncbi.nlm.nih.gov/articles/PMC12021893/"],
  marine2: ["海洋哺乳動物感官回顧 2020", "https://pmc.ncbi.nlm.nih.gov/articles/PMC7505747/"],
  orca: ["White et al. 1971，虎鯨視力", "https://doi.org/10.1016/0014-4886(71)90066-5"],
  sealEye: ["Peichl et al. 2001，鯨與海豹沒有藍色視錐細胞", "https://doi.org/10.1046/j.0953-816x.2001.01533.x"],
  sealPeak: ["Griebel & Peichl 2003，水生哺乳動物色覺", "https://www.aquaticmammalsjournal.org/wp-content/uploads/2010/10/29-01_Griebel.pdf"],
  fox: ["Malkemper & Peichl 2018，赤狐視網膜", "https://pubmed.ncbi.nlm.nih.gov/30001466/"],
  foxEye: ["Jacobs et al. 1993，犬科視色素", "https://doi.org/10.1017/s0952523800003291"],
  cat: ["Hall & Mitchell 1991，貓的視力", "https://doi.org/10.1016/s0166-4328(05)80233-5"],
  catEye: ["Guenther & Zrenner 1993，貓的視錐細胞", "https://doi.org/10.1523/jneurosci.13-04-01543.1993"]
};
// type：di 兩種視錐細胞 [短波, 長波]；mono 一種視錐細胞；rod 只剩桿細胞；tri 可能有三種；none 查無色覺數據；blind 沒有視覺
// cpd：每一度視角能分辨幾組黑白條紋（人眼約 30）；cKin、aKin：數據取自哪種近親；src：這種動物用到的研究
const VISION = (() => {
  const roo = "尤金袋鼠（同科）", dun = "脂尾袋鼩（同科）", echo = "還會用回聲定位探測周圍，這部分無法用畫面呈現。";
  return {
    "platypus": { type: "di", nm: [451, 550], cpd: 2, src: ["platEye", "platSense"], note: "潛水覓食時會閉上眼睛，改用喙上約 4 萬個電感受器找獵物，畫面是牠在水面上睜開眼睛時的視覺。" },
    "echidna": { type: "di", nm: [452, 550], cpd: 1, cKin: "長波數值取自鴨嘴獸（同目）", src: ["monoEye", "platEye", "monoSense"], note: "吻部另有數百個電感受器，覓食主要不靠視覺。" },
    "long-beaked-echidna": { type: "di", nm: [452, 550], cpd: 1, cKin: "短吻針鼬（同科），長波數值取自鴨嘴獸（同目）", aKin: "短吻針鼬（同科）", src: ["monoEye", "platEye", "monoSense"], note: "吻部的電感受器約有 3 千個，比短吻針鼬多。" },
    "tasmanian-devil": { type: "tri", cpd: 2.6, cKin: dun, aKin: "北袋鼬（同科）", src: ["quoll", "dunnartEye"] },
    "tiger-quoll": { type: "tri", cpd: 2.6, cKin: dun, aKin: "北袋鼬（同屬）", src: ["quoll", "dunnartEye"] },
    "antechinus": { type: "tri", cpd: 2.4, cKin: dun, aKin: dun, src: ["dunnart", "dunnartEye"] },
    "numbat": { type: "none", cpd: 5.2, src: ["numbat"] },
    "red-kangaroo": { type: "di", nm: [420, 540], cpd: 11.2, cKin: roo, aKin: "西部灰袋鼠（同科）", src: ["tammarEye", "veilleux"] },
    "eastern-grey-kangaroo": { type: "di", nm: [420, 540], cpd: 11.2, cKin: roo, aKin: "西部灰袋鼠（同屬）", src: ["tammarEye", "veilleux"] },
    "tree-kangaroo": { type: "di", nm: [420, 540], cpd: 4.8, cKin: roo, aKin: roo, src: ["tammarEye", "tammar"] },
    "quokka": { type: "tri", cpd: 4.8, aKin: roo, src: ["quokka", "tammar"] },
    "koala": { type: "none", cpd: 2.4, src: ["koala"] },
    "brushtail-possum": { type: "di", nm: [420, 544], cpd: null, cKin: "短波數值未測出，以尤金袋鼠（同目）代入", src: ["possum", "tammarEye"] },
    "southern-marsupial-mole": { type: "blind", src: ["mole"] },
    "northern-marsupial-mole": { type: "blind", cKin: "南部袋鼴（同屬）", src: ["mole"] },
    "grey-headed-flying-fox": { type: "di", nm: [360, 555], cpd: 4, cKin: "狐蝠屬其他物種與蝙蝠的基因推算", src: ["flyfox", "fruitbat", "batEye"] },
    "black-flying-fox": { type: "di", nm: [360, 555], cpd: 4, cKin: "狐蝠屬其他物種與蝙蝠的基因推算", src: ["flyfox", "fruitbat", "batEye"] },
    "diadem-leaf-nosed-bat": { type: "mono", nm: [555], cpd: null, cKin: "同屬蹄蝠的基因推算", src: ["batEye"], note: echo },
    "goulds-wattled-bat": { type: "di", nm: [360, 555], cpd: 0.6, cKin: "多數蝙蝠的基因推算", aKin: "水鼠耳蝠（同科）", src: ["flyfox", "batEye"], note: echo },
    "hopping-mouse": { type: "di", nm: [360, 508], cpd: 0.5, cKin: "小家鼠（同科）", aKin: "小家鼠（同科）", src: ["rodent", "mouseEye"] },
    "plains-mouse": { type: "di", nm: [360, 508], cpd: 0.5, cKin: "小家鼠（同科）", aKin: "小家鼠（同科）", src: ["rodent", "mouseEye"] },
    "water-rat": { type: "di", nm: [359, 510], cpd: 1, cKin: "褐家鼠（同科）", aKin: "褐家鼠（同科）", src: ["rodent", "ratEye"] },
    "brown-rat": { type: "di", nm: [359, 510], cpd: 1, src: ["rodent", "ratEye"] },
    "black-rat": { type: "di", nm: [359, 510], cpd: 1, cKin: "褐家鼠（同屬）", aKin: "褐家鼠（同屬）", src: ["rodent", "ratEye"] },
    "house-mouse": { type: "di", nm: [360, 508], cpd: 0.5, src: ["rodent", "mouseEye"] },
    "wild-boar": { type: "di", nm: [439, 556], cpd: 6, cKin: "家豬（同種）", aKin: "家豬（同種）", src: ["pig", "pigEye"] },
    "camel": { type: "none", cpd: 10, src: ["camel"] },
    "brumby": { type: "di", nm: [428, 539], cpd: 23.3, cKin: "家馬（同種）", aKin: "家馬（同種）", src: ["horse", "horseEye"] },
    "red-deer": { type: "di", nm: [455, 542], cpd: 5, cKin: "黇鹿（同科）", aKin: "白尾鹿（同科）", src: ["deer", "deerEye"] },
    "humpback-whale": { type: "rod", nm: [490], cpd: 4, cKin: "同科鬚鯨的基因推算", src: ["humpback", "whaleEye"] },
    "sperm-whale": { type: "rod", nm: [490], cpd: null, src: ["whaleEye"], note: echo },
    "bottlenose-dolphin": { type: "mono", nm: [524], cpd: 3.7, src: ["marine", "dolphinEye", "sealEye"], note: echo },
    "orca": { type: "mono", nm: [524], cpd: 5.5, cKin: "瓶鼻海豚（同科）", src: ["orca", "dolphinEye", "sealEye"], note: echo },
    "nz-fur-seal": { type: "mono", nm: [540], cpd: 5.1, cKin: "南美海獅（同科）", aKin: "加州海獅（同科）", src: ["marine2", "sealEye", "sealPeak"], note: "也有行為實驗認為海獅能分辨部分顏色，學界還沒有定論。" },
    "australian-sea-lion": { type: "mono", nm: [540], cpd: 5.1, cKin: "南美海獅（同科）", aKin: "加州海獅（同科）", src: ["marine2", "sealEye", "sealPeak"], note: "也有行為實驗認為海獅能分辨部分顏色，學界還沒有定論。" },
    "leopard-seal": { type: "mono", nm: [540], cpd: 4.6, cKin: "港海豹（同科）", aKin: "港海豹（同科）", src: ["marine2", "sealEye", "sealPeak"] },
    "red-fox": { type: "di", nm: [433, 555], cpd: 8.7, src: ["fox", "foxEye"] },
    "feral-cat": { type: "di", nm: [450, 550], cpd: 8.7, cKin: "家貓（同種）", aKin: "家貓（同種）", src: ["cat", "catEye"] }
  };
})();
const HUMAN_CPD = 30;   // 人眼視力 1.0 約為每度 30 組條紋
const VIEW_DEG = 40;    // 假設整張照片橫向佔動物視野 40 度（約站在 1.4 倍景寬的距離外）

const visionMath = (() => {
  // 視色素對各波長的敏感度（Govardovskii et al. 2000，維生素 A1 型）
  const pigment = (peak, nm) => {
    const x = peak / nm, a = 0.8795 + 0.0459 * Math.exp(-((peak - 300) ** 2) / 11940);
    const main = 1 / (Math.exp(69.7 * (a - x)) + Math.exp(28 * (0.922 - x)) + Math.exp(-14.9 * (1.104 - x)) + 0.674);
    const beta = 0.26 * Math.exp(-(((nm - (189 + 0.315 * peak)) / (-40.5 + 0.195 * peak)) ** 2));
    return main + beta;
  };
  // 照片只有紅綠藍三個數值；把可見光切成三段，切點取自人眼亮度比例（藍 7%、綠 72%、紅 21%）
  const BANDS = [[593, 700], [500, 593], [400, 500]];
  const weights = peak => {
    const w = BANDS.map(([from, to]) => { let s = 0; for (let nm = from; nm < to; nm++) s += pigment(peak, nm); return s; });
    const sum = w[0] + w[1] + w[2];
    return w.map(v => v / sum);   // 白色維持白色
  };
  const matrix = v => {
    if (!v.nm) return null;
    const long = weights(v.nm[v.nm.length - 1]), short = v.nm.length > 1 ? weights(v.nm[0]) : long;
    return [long, long, short].map(r => r.map(n => n.toFixed(4)).join(" ") + " 0 0").join(" ") + " 0 0 0 0 1";
  };
  // AcuityView 的 MTF = exp(-3.56 (f / cpd)^2)，等同標準差 0.4247 / cpd 度的高斯模糊
  const sigma = (cpd, width) => cpd ? Math.sqrt(3.56 / (2 * Math.PI ** 2)) / cpd * width / VIEW_DEG : 0;
  return { weights, matrix, sigma };
})();
