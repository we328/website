// 首頁背景光線：固定在整個視窗後方，淺色背景模式，滑鼠移動時光線會跟著偏向
ReactDOM.createRoot(document.getElementById('rays-bg')).render(
  <SideRays rayColor1="#d9a441" rayColor2="#8fb4a0" origin="top-right" lightMode speed={2} intensity={1.8}
    spread={2} density={5} sharpness={0.5} falloff={1.4} glow={1} opacity={0.85} followMouse mouseInfluence={0.5} />
);
