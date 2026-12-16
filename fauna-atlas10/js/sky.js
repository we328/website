// 首頁背景：黃昏天空（藍 → 灰白 → 蜜桃 → 珊瑚粉），雲絲緩慢飄移（WebGL）。沒有 WebGL 時顯示 CSS 漸層天空。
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
// 橫向拉長的雲絲：x 方向拉長、y 方向壓縮，再用 fbm 扭曲，形成像照片裡的流動雲帶
float streak(vec2 p,float t,float seed,vec2 sc){
  vec2 q=vec2(p.x*sc.x+t,p.y*sc.y+seed);
  q+=vec2(fbm(q*1.3+t*.5),fbm(q*1.3+7.3))*.9;
  return fbm(q);
}
// 天空底色：從參考照片中央一欄取樣（y=0 為畫面最下方）
vec3 pal(float y){
  vec3 c=vec3(.88,.51,.49);
  c=mix(c,vec3(.91,.57,.52),smoothstep(.02,.10,y));
  c=mix(c,vec3(1.,.65,.50),smoothstep(.10,.20,y));
  c=mix(c,vec3(1.,.71,.58),smoothstep(.20,.30,y));
  c=mix(c,vec3(.95,.77,.71),smoothstep(.30,.40,y));
  c=mix(c,vec3(.87,.82,.78),smoothstep(.40,.50,y));
  c=mix(c,vec3(.82,.84,.84),smoothstep(.50,.60,y));
  c=mix(c,vec3(.80,.85,.87),smoothstep(.60,.70,y));
  c=mix(c,vec3(.77,.84,.88),smoothstep(.70,.80,y));
  c=mix(c,vec3(.71,.81,.89),smoothstep(.80,.90,y));
  c=mix(c,vec3(.66,.78,.89),smoothstep(.90,1.,y));
  return c;
}
void main(){
  vec2 uv=gl_FragCoord.xy/uRes;float asp=uRes.x/uRes.y;vec2 p=vec2(uv.x*asp,uv.y);
  float y=uv.y;
  vec3 col=pal(y);
  // 左右差異：右上更藍、左側更暖
  float s=(.5-uv.x)*2.;
  col+=s*(vec3(.10,.035,-.01)*(1.-smoothstep(.45,.9,y))+vec3(.12,.05,0.)*smoothstep(.7,1.,y));
  // 左下方的夕陽暖光
  col+=vec3(1.,.82,.45)*exp(-length((p-vec2(.04*asp,.26))*vec2(.7,1.4))*2.4)*.16;

  float t=uTime*.012,sc=uScroll*.00008;
  vec2 pp=vec2(p.x,p.y+sc);
  // 低處的暖色雲帶（橘、粉）
  float a=streak(pp,t*1.0,0.,vec2(.55,2.8));
  float warm=smoothstep(.42,.72,a)*(1.-smoothstep(.15,.62,y));
  col=mix(col,mix(vec3(1.,.76,.60),vec3(1.,.58,.56),1.-smoothstep(0.,.35,y)),warm*.50);
  col+=vec3(.10,.06,.02)*smoothstep(.55,.8,a)*(1.-smoothstep(.2,.55,y));
  // 中段的灰紫色雲影
  float b=streak(pp*vec2(.8,1.),t*.7,9.,vec2(.45,3.2));
  float shade=smoothstep(.50,.78,b)*smoothstep(.12,.35,y)*(1.-smoothstep(.55,.82,y));
  col=mix(col,col*vec3(.84,.82,.90),shade*.55);
  // 高處的白色薄雲絲
  float c=streak(pp*vec2(.6,1.),t*1.4,20.,vec2(.40,3.6));
  col=mix(col,vec3(.97,.97,1.),smoothstep(.52,.80,c)*.30*smoothstep(.45,.9,y));
  gl_FragColor=vec4(clamp(col,0.,1.),1.);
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
