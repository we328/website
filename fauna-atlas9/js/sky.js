// 首頁背景：會飄動的擬真天空（WebGL 雲層）。沒有 WebGL 時會顯示 CSS 漸層天空。
(function () {
  const canvas = document.getElementById('sky-bg');
  if (!canvas) return;
  const gl = canvas.getContext('webgl', { antialias: false, alpha: false, depth: false, powerPreference: 'low-power' });
  if (!gl) return;

  const VERT = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
  const FRAG = `precision highp float;
uniform vec2 uRes;uniform float uTime;uniform float uScroll;
float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.,1.)),f.x),f.y);}
float fbm(vec2 p){float v=0.,a=.5;mat2 m=mat2(1.6,1.2,-1.2,1.6);for(int i=0;i<5;i++){v+=a*noise(p);p=m*p;a*=.5;}return v;}
float dens(vec2 q,float lo){return smoothstep(lo,lo+.3,fbm(q+fbm(q*.6)*.6));}
void main(){
  vec2 uv=gl_FragCoord.xy/uRes;float asp=uRes.x/uRes.y;vec2 p=vec2(uv.x*asp,uv.y);
  vec3 top=vec3(.36,.60,.90),hor=vec3(.82,.91,.98);
  vec3 col=mix(hor,top,pow(uv.y,.8));
  vec2 sp=vec2(.15*asp,.95);
  col+=vec3(1.,.94,.78)*exp(-length(p-sp)*2.2)*.30;
  float t=uTime*.010,sc=uScroll*.00012;
  // 遠處的薄雲
  float far=dens(p*2.4+vec2(t*.6+7.,sc*.5),.50);
  col=mix(col,vec3(.94,.97,1.),far*.50*(.4+.6*uv.y));
  // 近處的厚雲（含簡單光影：朝太陽方向較亮）
  vec2 q=p*1.15+vec2(t+3.,sc);
  float a=dens(q,.52),b=dens(q+vec2(-.06,.05),.52);
  float lit=clamp(.62+(a-b)*2.6,0.,1.);
  vec3 cc=mix(vec3(.62,.70,.82),vec3(1.,1.,1.),lit);
  col=mix(col,cc,a*.93);
  col=mix(col,hor,(1.-smoothstep(0.,.28,uv.y))*.35);
  gl_FragColor=vec4(col,1.);
}`;
  const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return gl.getShaderParameter(s, gl.COMPILE_STATUS) ? s : null; };
  const vs = sh(gl.VERTEX_SHADER, VERT), fs = sh(gl.FRAGMENT_SHADER, FRAG);
  if (!vs || !fs) return;
  const prog = gl.createProgram();
  gl.attachShader(prog, vs); gl.attachShader(prog, fs); gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
  gl.useProgram(prog);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prog, 'p');
  gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const uRes = gl.getUniformLocation(prog, 'uRes'), uTime = gl.getUniformLocation(prog, 'uTime'), uScroll = gl.getUniformLocation(prog, 'uScroll');

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const SCALE = 0.5; // 雲層本來就柔和，用一半解析度繪製以節省效能
  const resize = () => {
    canvas.width = Math.max(2, Math.round(innerWidth * SCALE));
    canvas.height = Math.max(2, Math.round(innerHeight * SCALE));
    gl.viewport(0, 0, canvas.width, canvas.height);
  };
  resize(); addEventListener('resize', () => { resize(); draw(); });

  const t0 = performance.now() - Math.random() * 60000;
  let raf = 0;
  function draw() {
    gl.uniform2f(uRes, canvas.width, canvas.height);
    gl.uniform1f(uTime, reduced ? 5 : (performance.now() - t0) / 1000);
    gl.uniform1f(uScroll, window.scrollY);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  const loop = () => { draw(); raf = requestAnimationFrame(loop); };
  const start = () => { if (!raf && !reduced) raf = requestAnimationFrame(loop); };
  const stop = () => { cancelAnimationFrame(raf); raf = 0; };
  document.addEventListener('visibilitychange', () => (document.hidden ? stop() : start()));
  addEventListener('scroll', () => { if (reduced) draw(); }, { passive: true });
  draw(); start();
})();
