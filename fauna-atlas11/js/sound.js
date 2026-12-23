// 動物叫聲：優先播放 sounds/動物id.mp3（你放的真實錄音），找不到檔案時改用 Web Audio 合成的模擬叫聲
// 音符參數：t 開始秒數、d 長度、f [[秒,頻率]...]、w 波形、g 音量、fc 濾波頻率、v 顫音速度、n 為雜訊
const rep=(n,gap,o)=>Array.from({length:n},(_,i)=>({...o,t:(o.t||0)+i*gap}));
const SOUNDS={
 elephant:[{t:0,d:1.4,f:[[0,220],[.3,700],[.9,600],[1.4,180]],w:"sawtooth",v:9,g:.3,fc:2200}],
 capybara:rep(3,.25,{d:.15,f:[[0,1100],[.15,700]],w:"square",g:.12,fc:3000}),
 "red-howler":[{t:0,d:1.8,f:[[0,110],[1.8,80]],w:"sawtooth",v:14,g:.4,fc:500},{t:0,d:1.8,n:1,g:.08,fc:300}],
 eagle:[{t:0,d:.5,f:[[0,2000],[.2,3000],[.5,1800]],w:"sawtooth",g:.15,fc:5000},{t:.6,d:.6,f:[[0,2200],[.6,1500]],w:"sawtooth",g:.15,fc:5000}],
 owl:[{t:0,d:.45,f:[[0,420],[.45,380]],g:.4,fc:900},{t:.6,d:.35,f:[[0,400],[.35,360]],g:.4,fc:900},{t:1,d:.8,f:[[0,380],[.8,300]],g:.4,fc:900}],
 chameleon:[{t:0,d:.9,n:1,g:.15,fc:3500}],
 "sea-turtle":[{t:0,d:.7,f:[[0,160],[.7,120]],w:"triangle",g:.35,fc:600}],
 clownfish:rep(5,.18,{d:.06,f:[[0,1500],[.06,500]],g:.3,fc:4000}),
 orca:[{t:0,d:1.2,f:[[0,1500],[.6,4000],[1.2,2200]],g:.2,fc:6000},...rep(4,.1,{t:1.3,d:.03,f:[[0,3000],[.03,1000]],w:"square",g:.1,fc:6000})]
};
function note(c,n){const t0=c.currentTime+n.t,g=c.createGain();let src;
 if(n.n){const b=c.createBuffer(1,Math.ceil(c.sampleRate*n.d),c.sampleRate),x=b.getChannelData(0);
  for(let i=0;i<x.length;i++)x[i]=Math.random()*2-1;src=c.createBufferSource();src.buffer=b}
 else{src=c.createOscillator();src.type=n.w||"sine";
  n.f.forEach(([t,f],i)=>i?src.frequency.linearRampToValueAtTime(f,t0+t):src.frequency.setValueAtTime(f,t0+t));
  if(n.v){const l=c.createOscillator(),lg=c.createGain();l.frequency.value=n.v;lg.gain.value=n.f[0][1]*.03;l.connect(lg);lg.connect(src.frequency);l.start(t0);l.stop(t0+n.d)}}
 const fl=c.createBiquadFilter();fl.type=n.n?"highpass":"lowpass";fl.frequency.value=n.fc||4000;
 g.gain.setValueAtTime(0,t0);g.gain.linearRampToValueAtTime(n.g||.3,t0+.04);g.gain.linearRampToValueAtTime(0,t0+n.d);
 src.connect(fl);fl.connect(g);g.connect(c.destination);src.start(t0);src.stop(t0+n.d)}
const snd=document.getElementById("snd");
if(snd){
 const id=new URLSearchParams(location.search).get("id")||ANIMALS[0].id, label=snd.querySelector(".bb-text");
 const busy=sec=>{snd.classList.add("sound-on");label.textContent="播放中";setTimeout(()=>{snd.classList.remove("sound-on");label.textContent="▶ 聆聽叫聲"},sec*1000)};
 const synth=()=>{const list=SOUNDS[id];if(!list)return;const c=new (window.AudioContext||window.webkitAudioContext)();
  list.forEach(n=>note(c,n));busy(Math.max(...list.map(n=>n.t+n.d))+.2)};
 snd.onclick=()=>{if(snd.classList.contains("sound-on"))return;window.Store&&Store.mark(id,"h");
  const a=new Audio(`sounds/${id}.mp3`);a.onloadedmetadata=()=>busy(a.duration);a.play().catch(synth)};
}
