// THE SEA AND SKY. height() here and seaH() in the shader are the same formula, so boats ride exactly the waves you see.
import * as THREE from "./three.module.min.js";
const D = Math.PI / 180;
// direction, length in meters, size, speed. Bigger size = rougher sea.
export const WAVES = [[20, 78, 1.75, 1], [58, 47, 1.05, 1.05], [-28, 29, .62, 1.1], [95, 17, .3, 1.15], [-70, 9.5, .13, 1.2]]
  .map(([a, L, h, s]) => ({ x: Math.cos(a * D), z: Math.sin(a * D), k: Math.PI * 2 / L, h: h * 1.7, w: Math.sqrt(9.8 * Math.PI * 2 / L) * s }));
export const sea = { t: 0, rough: 1, cx: 0, cz: 0 };
export function height(x, z) {
  let y = 0;
  for (const w of WAVES) y += w.h * (Math.exp(Math.sin((x * w.x + z * w.z) * w.k + sea.t * w.w) - 1) - .466);
  const d = Math.hypot(x - sea.cx, z - sea.cz);
  return y * sea.rough * (1 - .75 * THREE.MathUtils.smoothstep(d, 260, 900));
}
const f = (n) => { const s = n.toFixed(5); return s.includes(".") ? s : s + ".0"; };
export const SEA_GLSL = `
uniform float uT, uRough; uniform vec2 uC;
vec3 seaH(vec2 p){ float y=0.; vec2 g=vec2(0.); float a,e;
${WAVES.map((w) => `a=dot(p,vec2(${f(w.x)},${f(w.z)}))*${f(w.k)}+uT*${f(w.w)}; e=${f(w.h)}*exp(sin(a)-1.); y+=e-${f(w.h * .466)}; g+=e*cos(a)*${f(w.k)}*vec2(${f(w.x)},${f(w.z)});`).join("\n")}
float k=uRough*(1.-.75*smoothstep(260.,900.,distance(p,uC))); return vec3(g*k,y*k); }`;
const SKY_GLSL = `
uniform sampler2D uArt,uNoise; uniform float uFlash;
vec3 sky(vec3 d,float b){
  float el=asin(clamp(d.y,-1.,1.)), v=.296+el*1.451;
  vec3 a=textureLod(uArt,vec2(atan(d.x,d.z)/3.14159265,clamp(v,.3,.98)),b).rgb;
  vec2 p=d.xz/(abs(d.y)+.22);
  float n=textureLod(uNoise,p*.11+uT*.0025,0.).b*.65+textureLod(uNoise,p*.29-uT*.004,0.).b*.35;
  vec3 up=mix(vec3(.045,.10,.13),vec3(.20,.34,.37),smoothstep(.36,.72,n));
  vec3 c=mix(a*1.12,up,smoothstep(.62,.97,v));
  return c+uFlash*vec3(.5,.62,.7)*(.25+.75*n);
}`;
function noiseTex() { // rg = small ripples, b = clouds, a = foam lace. Tiles.
  const N = 256, d = new Uint8Array(N * N * 4), T = Math.PI * 2;
  let s = 7; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const lat = (n) => { const g = Array.from({ length: n * n }, r); return (x, y) => { x *= n; y *= n; const i = Math.floor(x), j = Math.floor(y); let u = x - i, v = y - j; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); const q = (a, b) => g[((b % n + n) % n) * n + (a % n + n) % n]; return (q(i, j) * (1 - u) + q(i + 1, j) * u) * (1 - v) + (q(i, j + 1) * (1 - u) + q(i + 1, j + 1) * u) * v; }; };
  const o = [4, 8, 16, 32, 64].map(lat), rip = Array.from({ length: 26 }, () => { const a = r() * T, m = 3 + r() * 17; return [Math.round(Math.cos(a) * m), Math.round(Math.sin(a) * m), r() * T, 1 / Math.sqrt(m)]; });
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const u = x / N, v = y / N, i = (y * N + x) * 4; let gx = 0, gy = 0;
    for (const [a, b, p, h] of rip) { const c = Math.cos((a * u + b * v) * T + p) * h, m = Math.hypot(a, b); gx += c * a / m; gy += c * b / m; }
    const n = o[0](u, v) * .42 + o[1](u, v) * .27 + o[2](u, v) * .17 + o[3](u, v) * .09 + o[4](u, v) * .05;
    const lace = 1 - Math.abs(o[2](u, v) - .5) * 3.2, l2 = 1 - Math.abs(o[3](u, v) - .5) * 3;
    d[i] = 127 + gx * 42; d[i + 1] = 127 + gy * 42; d[i + 2] = n * 255; d[i + 3] = Math.max(0, Math.min(1, lace * .6 + l2 * .4)) * 255;
  }
  const t = new THREE.DataTexture(d, N, N); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true; return t;
}
export const U = { uT: { value: 0 }, uRough: { value: 1 }, uC: { value: new THREE.Vector2() }, uArt: { value: null }, uNoise: { value: noiseTex() }, uFlash: { value: 0 } };
export function makeSea(scene, art) {
  art.wrapS = THREE.RepeatWrapping; U.uArt.value = art;
  const RINGS = 170, SEG = 176, pos = [], idx = [];
  for (let i = 0; i <= RINGS; i++) { const R = i ? 1.1 * Math.exp(i * .0433) : 0; for (let j = 0; j < SEG; j++) { const a = j / SEG * Math.PI * 2; pos.push(Math.cos(a) * R, 0, Math.sin(a) * R); } }
  for (let i = 0; i < RINGS; i++) for (let j = 0; j < SEG; j++) { const a = i * SEG + j, b = i * SEG + (j + 1) % SEG; idx.push(a, b, a + SEG, b, b + SEG, a + SEG); }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx);
  const water = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: U,
    vertexShader: `${SEA_GLSL} varying vec3 vP; void main(){ vec2 p=position.xz+uC; vec3 h=seaH(p); vP=vec3(p.x,h.z,p.y); gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.); }`,
    fragmentShader: `precision highp float; ${SEA_GLSL} ${SKY_GLSL} varying vec3 vP;
    void main(){
      vec2 p=vP.xz; float dist=distance(cameraPosition,vP); vec3 V=(cameraPosition-vP)/dist;
      vec3 h=seaH(p); vec4 n1=texture2D(uNoise,p*.045+vec2(uT*.021,uT*.013)), n2=texture2D(uNoise,p*.13+vec2(-uT*.034,uT*.027)), n3=texture2D(uNoise,p.yx*.013+uT*.004);
      vec2 rip=(n1.rg-.5)*.62+(n2.rg-.5)*.4; rip*=1./(1.+dist*.006);
      vec3 N=normalize(vec3(-h.x-rip.x,1.,-h.y-rip.y));
      float ndv=max(dot(N,V),0.02), F=.03+.97*pow(1.-ndv,5.); F*=.92;
      vec3 R=reflect(-V,N); R.y=abs(R.y)+.015; vec3 refl=sky(normalize(R),3.5);
      float crest=smoothstep(.2,3.1,h.z);
      vec3 body=mix(vec3(.014,.085,.105),vec3(.03,.20,.21),.35+.4*n3.b);
      body+=vec3(.05,.36,.30)*crest*(.35+.65*pow(max(0.,1.-abs(V.y)),2.))*(.6+.8*max(0.,dot(normalize(V.xz),normalize(h.xy+1e-4))));
      vec3 c=mix(body,refl,F);
      vec3 L=normalize(vec3(.924,.13,.383)), L2=normalize(vec3(.924,.13,-.383)); vec3 H=normalize(L+V), H2=normalize(L2+V);
      c+=vec3(1.,.55,.3)*(pow(max(dot(N,H),0.),160.)+pow(max(dot(N,H2),0.),160.))*.75;
      float steep=length(h.xy), f=smoothstep(.95,2.9,h.z+n3.b*1.6-.8+steep*1.6), lace=n1.a*.6+n2.a*.5;
      float foam=f*smoothstep(1.02-f*.55,1.18-f*.3,lace+.22); foam+=.16*smoothstep(.72,.98,n1.a*n3.b*1.9);
      c=mix(c,vec3(.74,.84,.84)*(.75+.25*N.y)+uFlash*.3,clamp(foam,0.,.92)/(1.+dist*.0025));
      vec3 hz=sky(normalize(vec3(-V.x,.012,-V.z)),4.); c=mix(c,hz*.92,1.-exp(-pow(dist*.0021,1.7)));
      gl_FragColor=vec4(c,1.);
    }` }));
  water.frustumCulled = false; water.renderOrder = 2; scene.add(water);
  const dome = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 32), new THREE.ShaderMaterial({ uniforms: U, side: THREE.BackSide, depthWrite: false, depthTest: false,
    vertexShader: `varying vec3 vD; void main(){ vD=position; vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.); gl_Position=p.xyww; }`,
    fragmentShader: `precision highp float; uniform float uT; ${SKY_GLSL} varying vec3 vD; void main(){ gl_FragColor=vec4(sky(normalize(vD),0.),1.); }` }));
  dome.frustumCulled = false; dome.renderOrder = -10; scene.add(dome);
}
// A strip of churned foam behind a boat, draped over the waves.
export class Wake {
  constructor(scene, width) {
    this.n = 46; this.w = width; this.pts = []; const V = this.n * 5;
    this.p = new Float32Array(V * 3); this.a = new Float32Array(V * 3); const idx = [];
    for (let i = 0; i < this.n - 1; i++) for (let j = 0; j < 4; j++) { const q = i * 5 + j; idx.push(q, q + 1, q + 5, q + 1, q + 6, q + 5); }
    const g = this.g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(this.p, 3).setUsage(THREE.DynamicDrawUsage)); g.setAttribute("a", new THREE.BufferAttribute(this.a, 3).setUsage(THREE.DynamicDrawUsage)); g.setIndex(idx);
    this.mesh = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, side: THREE.DoubleSide,
      vertexShader: `${SEA_GLSL} attribute vec3 a; varying vec3 vA; varying vec2 vP; varying float vD; void main(){ vA=a; vP=position.xz; vec3 w=vec3(vP.x,seaH(vP).z+.09,vP.y); vec4 m=viewMatrix*vec4(w,1.); vD=-m.z; m.xyz*=.994; gl_Position=projectionMatrix*m; }`,
      fragmentShader: `precision highp float; uniform sampler2D uNoise; uniform float uT; varying vec3 vA; varying vec2 vP; varying float vD; void main(){
        float s=abs(vA.x), age=vA.y; float n=texture2D(uNoise,vP*.1).a*.55+texture2D(uNoise,vP*.27+uT*.01).a*.55;
        float arm=smoothstep(.45,.8,s)*(1.-smoothstep(.86,1.,s)), mid=1.-smoothstep(.0,.62,s);
        float k=(mid*(1.-age*.9)+arm*.75)*(1.-age)*vA.z; float al=smoothstep(.95-k*.75,1.25-k*.5,n+k*.42)*min(1.,k*1.6);
        gl_FragColor=vec4(.8,.89,.88,al*.85/(1.+vD*.003)); }` }));
    this.mesh.frustumCulled = false; this.mesh.renderOrder = 1; scene.add(this.mesh);
  }
  update(dt, x, z, dx, dz, speed) {
    const P = this.pts; for (const q of P) q.t += dt;
    const h = P[0]; if (!h || Math.hypot(h.x - x, h.z - z) > 1.5) { P.unshift({ x, z, dx, dz, t: 0, s: Math.min(1, Math.max(0, speed - 2) / 12) }); if (P.length > this.n - 1) P.pop(); }
    for (let i = 0; i < this.n; i++) {
      const q = i ? P[Math.min(i - 1, P.length - 1)] : { x, z, dx, dz, t: 0, s: P[0].s }, age = Math.min(1, Math.max(q.t / 3.6, (i / (this.n - 1)) ** 2)), w = this.w * (.55 + q.t * 1.15);
      for (let j = 0; j < 5; j++) { const s = (j - 2) / 2, k = (i * 5 + j) * 3; this.p[k] = q.x + q.dz * s * w; this.p[k + 2] = q.z - q.dx * s * w; this.a[k] = s; this.a[k + 1] = age; this.a[k + 2] = q.s; }
    }
    this.g.attributes.position.needsUpdate = this.g.attributes.a.needsUpdate = true;
  }
  dispose(scene) { scene.remove(this.mesh); this.g.dispose(); this.mesh.material.dispose(); }
}
