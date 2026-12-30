// 動物叫聲：依序嘗試 1. sounds/動物id.mp3（你自己放的檔案） 2. iNaturalist 的真實錄音（js/media.js）
// 兩者都沒有時，不使用模擬叫聲，改播棲地環境音並註明「無公開錄音」。
(function () {
  const snd = document.getElementById("snd");
  if (!snd) return;
  const id = (ANIMALS.find(x => x.id === new URLSearchParams(location.search).get("id")) || ANIMALS[0]).id;
  const label = snd.querySelector(".bb-text"), note = document.getElementById("sndNote"), rec = RECORDINGS[id];
  const IDLE = rec ? "▶ 聆聽叫聲" : "▶ 聆聽棲地聲音";
  let audio = null, ambient = false;
  label.textContent = IDLE;
  note.innerHTML = rec
    ? `真實錄音：<a href="https://www.inaturalist.org/sounds/${rec.id.split(".")[0]}" target="_blank" rel="noopener">${rec.by}</a>（${rec.lic}，iNaturalist）`
    : "無公開錄音，改以合成的棲地環境音代替。";
  const stop = () => {
    if (audio) { audio.onended = audio.onerror = null; audio.pause(); audio = null; }
    if (ambient) { ambient = false; window.Habitat && Habitat.stop(); }
    snd.classList.remove("sound-on"); label.textContent = IDLE;
  };
  window.stopCall = stop;
  const fallback = () => {
    audio = null;
    if (rec) note.textContent = "錄音暫時無法載入，改以合成的棲地環境音代替。";
    ambient = true; window.Habitat && Habitat.start();
    label.textContent = "■ 停止棲地聲音";
  };
  const play = list => {
    if (!list.length) return fallback();
    let failed = false;
    const next = () => { if (failed || audio !== cur) return; failed = true; play(list.slice(1)); };
    const cur = audio = new Audio(list[0]);
    cur.onerror = next; cur.onended = stop;
    cur.onplaying = () => { label.textContent = "■ 停止播放"; };
    cur.play().catch(next);
  };
  snd.onclick = () => {
    if (snd.classList.contains("sound-on")) return stop();
    window.Habitat && Habitat.stop();
    snd.classList.add("sound-on"); label.textContent = "載入中…";
    window.Store && Store.mark(id, "h");
    play([`sounds/${id}.mp3`, ...(rec ? [soundUrl(rec)] : [])]);
  };
  addEventListener("pagehide", stop);
})();
