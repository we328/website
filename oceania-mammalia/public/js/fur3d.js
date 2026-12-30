// 毛髮渲染：同一個實體網格疊出許多層「殼」，每層只留下毛尖，疊起來就是有厚度的毛
// 顏色在頂點上（rgb = 毛色開根號、a = 毛長），動作（呼吸、轉頭、搖尾）在頂點著色器計算
window.FurAnimal = (function () {
  const VERT = `
    attribute vec4 color; attribute float shell;
    uniform float uLen, uLean, uTime, uMove; uniform vec3 hP, hD, tP, tD; uniform float hL, tL, uMode;
    varying vec3 vN, vV, vB, vT, vO; varying vec4 vC; varying float vH;
    mat3 ry(float a){float c=cos(a),s=sin(a);return mat3(c,0.,-s,0.,1.,0.,s,0.,c);}
    mat3 rz(float a){float c=cos(a),s=sin(a);return mat3(c,s,0.,-s,c,0.,0.,0.,1.);}
    void pose(inout vec3 p, inout vec3 n){
      vec3 p0=p; float b=sin(uTime*1.7)*.5+.5;
      float body=smoothstep(.12,.5,p0.y); p+=n*body*b*.006*uMove;
      float wt=smoothstep(0.,tL,dot(p0-tP,tD)); // 尾巴
      if(tL>0.&&dot(p0-tP,tD)>0.){ float a=wt*uMove;
        if(uMode>1.5){ float s=sin(uTime*1.5-wt*1.2)*.34*a; p-=tP; p=rz(s)*p; p+=tP; n=rz(s)*n; }
        else { float s=(sin(uTime*1.1)*.28+sin(uTime*2.3)*.08)*a; p-=tP; p=ry(s)*p; p+=tP; n=ry(s)*n; } }
      float wh=smoothstep(-.12*hL,hL*.75,dot(p0-hP,hD)); // 頭頸
      if(wh>0.){ float y=(sin(uTime*.43)*.30+sin(uTime*.97+1.)*.10)*wh*uMove, z=(sin(uTime*.61+2.)*.09)*wh*uMove; if(uMode>1.5)y*=.35; mat3 m=ry(y)*rz(z); p=hP+m*(p-hP); n=m*n; }
    }
    void main(){
      vec3 p=position,n=normalize(normal); vB=p; vO=n; vH=shell; vC=vec4(color.rgb*color.rgb,color.a);
      vec3 F=vec3(-.80,-.60,0.); vec3 t=F-n*dot(F,n); t=t/(length(t)+.15); pose(p,n);
      float L=uLen*color.a; p+=n*L*shell*(1.-.30*uLean*shell)+t*L*shell*shell*uLean;
      vec4 w=modelMatrix*vec4(p,1.); vN=mat3(modelMatrix)*n; vT=mat3(modelMatrix)*normalize(n*(1.-.6*uLean)+t*uLean*1.6); vV=cameraPosition-w.xyz; gl_Position=projectionMatrix*viewMatrix*w;
    }`;
  const LIGHT = `
    uniform vec3 uKey,uSky,uGnd,uL; 
    vec3 tone(vec3 c){c*=1.05;c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14);return pow(clamp(c,0.,1.),vec3(1./2.2));}`;
  const FRAG = `precision highp float;
    varying vec3 vN,vV,vB,vT,vO; varying vec4 vC; varying float vH; uniform float uDens,uTip,uVar,uWet,uTex; uniform sampler2D uMap; uniform vec4 uUV; uniform vec2 uBk; ${LIGHT}
    float h1(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}
    void main(){
      vec3 q=mat3(.36,.48,-.8,-.8,.6,0.,.48,.64,.6)*vB*uDens; q+=.55*vec3(sin(q.y*.61+q.z*.37),sin(q.z*.53+q.x*.41),sin(q.x*.47+q.y*.59)); vec3 id=floor(q); float r1=h1(id),r2=h1(id+17.3),r3=h1(id+41.7); float fur=vC.a;
      if(vH>.001){ if(fur<.02)discard; float top=mix(.45,1.,r1); if(vH>top)discard;
        vec3 c=.5+(vec3(r2,r3,h1(id+7.1))-.5)*.5; float d=length(fract(q)-c); if(d>(1.-vH/top)*.62+.06)discard; }
      vec3 N=normalize(vN),V=normalize(vV),L=normalize(uL),T=normalize(vT);
      float f=smoothstep(.02,.12,fur);
      float lod=smoothstep(2.2,.7,length(fwidth(q))); vec3 c=vC.rgb;
      if(uTex>.5){ // 毛色取自實拍照片；轉到背脊、腹部時改取較模糊的平均色，避免拉絲
        vec3 O=normalize(vO); float z=abs(O.z), e=1.-z; vec2 uv=(vB.xy-O.xy*.06*e*e)*uUV.xy+uUV.zw;
        float mb=smoothstep(.70,.12,z)*4.6, k=smoothstep(.75,.25,vC.g), nb=dot(uBk,uBk)>0.?0.:1.;
        vec3 tc=texture2D(uMap,uv,mb).rgb; if(k>0.) tc=mix(tc,texture2D(uMap,uv+uBk,mix(mb,6.,nb)).rgb,k);
        c=vec3(vC.r)*pow(tc,vec3(2.2))*.92;
      } else { float lum=dot(c,vec3(.3,.59,.11)); c=mix(vec3(lum),c,.74)*.82; } float clump=h1(floor(q*.23)); float strand=(r1-.5)*uVar+(clump-.5)*uVar*.45; c*=1.+strand*f*lod; c*=mix(1.,mix(mix(.80,.52,lod),mix(1.08,uTip*.97,lod),pow(vH,.8)),f);
      if(f<1.){ float g=h1(floor(vB*uDens*1.6)); c*=1.+(g-.5)*.10*(1.-f); }
      float wrap=mix(.18,.42,f), nl=clamp((dot(N,L)+wrap)/(1.+wrap),0.,1.);
      float tl=dot(T,L),tv=dot(T,V); float ks=pow(clamp(sqrt(1.-tl*tl)*sqrt(1.-tv*tv)-tl*tv,0.,1.),22.);
      vec3 H=normalize(L+V); float sp=pow(max(dot(N,H),0.),mix(28.,90.,uWet));
      vec3 amb=mix(uGnd,uSky,N.y*.5+.5); float fr=pow(1.-max(dot(N,V),0.),3.);
      vec3 col=c*(amb+uKey*nl); col+=f*ks*uKey*(.05+.16*c)*vH*nl; col+=(1.-f)*sp*uKey*mix(.10,.55,uWet)*nl; col+=fr*uSky*mix(mix(.05,.22,uWet),.20*vH*(.25+c.g),f);
      gl_FragColor=vec4(tone(col),1.);
    }`;
  const GLOSS = `precision highp float; varying vec3 vN,vV; varying vec4 vC; ${LIGHT}
    void main(){ vec3 N=normalize(vN),V=normalize(vV),L=normalize(uL),R=reflect(-V,N); float nl=max(dot(N,L),0.);
      vec3 col=vC.rgb*(mix(uGnd,uSky,N.y*.5+.5)+uKey*nl); float fr=.04+.55*pow(1.-max(dot(N,V),0.),4.);
      vec3 env=mix(uGnd*.35,uSky*1.1,smoothstep(-.05,.35,R.y))*(.8+.2*sin(R.x*9.)*step(0.,R.y)); col+=env*fr*.8;
      col+=pow(max(dot(R,L),0.),220.)*uKey*3.2+pow(max(dot(R,normalize(L+vec3(-.7,.1,.3))),0.),90.)*uSky*.35; gl_FragColor=vec4(tone(col),1.); }`;
  function build(gltf, opt = {}) {
    const ex = gltf.scene.userData, F = ex.fur, an = ex.anim, v3 = (a, d) => new THREE.Vector3(...(a || d));
    const mode = { walk: 0, hop: 0, swim: 2, hang: 1 }[ex.mode] || 0;
    const U = { uTime: { value: 0 }, uMove: { value: 1 }, uLen: { value: F.len }, uLean: { value: F.lean }, uDens: { value: F.dens }, uTip: { value: F.tip }, uVar: { value: F.var }, uWet: { value: F.wet || 0 }, uTex: { value: opt.map ? 1 : 0 }, uMap: { value: opt.map || null }, uUV: { value: new THREE.Vector4(...(ex.tex ? [...ex.tex.s, ...ex.tex.o] : [1, 1, 0, 0])) }, uBk: { value: new THREE.Vector2(...((ex.tex && ex.tex.b) || [0, 0])) }, uMode: { value: mode },
      hP: { value: v3(an.head && an.head.p, [9, 9, 9]) }, hD: { value: v3(an.head && an.head.d, [1, 0, 0]) }, hL: { value: an.head ? an.head.l : 0.001 }, tP: { value: v3(an.tail && an.tail.p, [9, 9, 9]) }, tD: { value: v3(an.tail && an.tail.d, [-1, 0, 0]) }, tL: { value: an.tail ? an.tail.l : 0 },
      uKey: { value: v3(opt.key, [1.38, 1.27, 1.10]) }, uSky: { value: v3(opt.sky, [0.46, 0.52, 0.58]) }, uGnd: { value: v3(opt.gnd, [0.24, 0.21, 0.16]) }, uL: { value: v3(opt.dir, [0.55, 0.9, 0.75]) } };
    const root = new THREE.Group(), S = opt.shells || 26; gltf.scene.updateMatrixWorld(true);
    const list = []; gltf.scene.traverse(o => o.isMesh && list.push(o));
    list.forEach(o => {
      const src = o.geometry, g = new THREE.InstancedBufferGeometry(), k = o.material.name, m = o.matrixWorld.elements[0];
      // 還原量化座標，讓動作參數與網格同一單位
      const p = src.attributes.position, q = new Float32Array(p.count * 3); for (let i = 0; i < p.count; i++) { q[i * 3] = p.getX(i) * m; q[i * 3 + 1] = p.getY(i) * m; q[i * 3 + 2] = p.getZ(i) * m; }
      g.setAttribute('position', new THREE.BufferAttribute(q, 3)); g.setAttribute('normal', src.attributes.normal); g.setAttribute('color', src.attributes.color); g.setIndex(src.index);
      const n = (k === 'fur' || k === 'plain') && F.len > 0 ? S : 1; g.instanceCount = n; g.setAttribute('shell', new THREE.InstancedBufferAttribute(Float32Array.from({ length: n }, (_, i) => i / Math.max(1, n - 1)), 1));
      const mesh = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: k === 'fur' ? U : { ...U, uTex: { value: 0 } }, vertexShader: VERT, fragmentShader: k === 'gloss' ? GLOSS : FRAG, side: THREE.DoubleSide })); mesh.frustumCulled = false; root.add(mesh);
    });
    // 裝置跑不動時減少毛的層數
    const setShells = n => root.children.forEach(m => { const g = m.geometry, a = g.attributes.shell; if (g.instanceCount < 2) return; n = Math.min(n, a.array.length); for (let i = 0; i < n; i++) a.array[i] = i / (n - 1); a.needsUpdate = true; g.instanceCount = n; });
    return { root, uniforms: U, extras: ex, setShells };
  }
  return { build };
})();
