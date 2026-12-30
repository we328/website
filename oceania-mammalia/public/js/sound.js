// 動物叫聲：只有收錄到真實錄音的動物才會出現「聆聽叫聲」按鈕（判斷寫在 js/media.js 的 hasCall）
// 播放順序：1. 你自己放的 sounds/動物id.mp3（要先登記在 LOCAL_CALLS） 2. iNaturalist 的錄音
(function () {
  const snd = document.getElementById("snd");
  if (!snd) return;
  const id = (ANIMALS.find(x => x.id === new URLSearchParams(location.search).get("id")) || ANIMALS[0]).id;
  const label = snd.querySelector(".bb-text"), note = document.getElementById("sndNote"), rec = RECORDINGS[id], own = LOCAL_CALLS.includes(id);
  const IDLE = "▶ 聆聽叫聲";
  const credit = own || !rec ? "" : `真實錄音：<a href="https://www.inaturalist.org/sounds/${rec.id.split(".")[0]}" target="_blank" rel="noopener">${rec.by}</a>（${rec.lic}，iNaturalist）`;
  let audio = null;
  note.innerHTML = credit;
  const stop = () => {
    if (audio) { audio.onended = audio.onerror = null; audio.pause(); audio = null; }
    snd.classList.remove("sound-on"); label.textContent = IDLE;
  };
  window.stopCall = stop;
  const play = list => {
    if (!list.length) { stop(); note.textContent = "錄音暫時無法載入，請確認網路連線後再試一次。"; return; }
    let failed = false;
    const cur = audio = new Audio(list[0]);
    const next = () => { if (failed || audio !== cur) return; failed = true; play(list.slice(1)); };
    cur.onerror = next; cur.onended = stop;
    cur.onplaying = () => { label.textContent = "■ 停止播放"; };
    cur.play().catch(next);
  };
  snd.onclick = () => {
    if (snd.classList.contains("sound-on")) return stop();
    window.Habitat && Habitat.stop();
    note.innerHTML = credit;
    snd.classList.add("sound-on"); label.textContent = "載入中…";
    play([...(own ? [`sounds/${id}.mp3`] : []), ...(rec ? [soundUrl(rec)] : [])]);
  };
  addEventListener("pagehide", stop);
})();
