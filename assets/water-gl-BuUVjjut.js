import{n as e,r as t,t as n}from"./gl-quad-DceuZnWj.js";var r=10,i=n+`
uniform sampler2D uTex;
uniform float uR, uScr, uTime;
uniform vec4 uRip[${r}];
varying vec2 vUv;

float waterMask(vec3 c){ return smoothstep(.04, .2, c.b - c.r) * smoothstep(.02, .12, c.g - c.r * .9); }

void main(){
  vec2 asp = vec2(uScr, 1.);
  vec2 uv = cover(vUv, uR, uScr);
  vec3 base = texture2D(uTex, uv).rgb;
  float w = waterMask(base);

  vec2 off = vec2(sin(vUv.y * 38. + uTime * 1.3), cos(vUv.x * 34. + uTime * 1.05)) * .0012;
  float lift = 0.;
  for (int i = 0; i < ${r}; i++) {
    vec4 r = uRip[i];
    float age = uTime - r.z;
    if (r.w <= 0. || age < 0. || age > 4.) continue;
    vec2 dv = (vUv - r.xy) * asp;
    float d = length(dv);
    float front = age * .32;
    float env = exp(-age * 1.25) * exp(-abs(d - front) * 10.) * r.w;
    float wave = sin((d - front) * 70.) * env;
    off += (dv / max(d, .0001)) * wave * .007;
    lift += wave;
  }
  vec3 col = texture2D(uTex, uv + off * w).rgb;

  // caustics: soft interference bands that drift
  vec2 p = vUv * asp * 9. + off * 40.;
  float c = sin(p.x * 1.7 + uTime * .9 + sin(p.y * 1.3 + uTime * .6) * 1.6) * sin(p.y * 1.9 - uTime * .7 + sin(p.x * 1.1) * 1.4);
  c = pow(max(0., c), 3.) * .7 + pow(fbm(p * .35 + uTime * .1), 3.) * .5;
  col += vec3(.75, .95, 1.) * c * .16 * w;
  col += vec3(1.) * max(0., lift) * .22 * w;            // highlights on ripple crests
  gl_FragColor = vec4(col, 1.);
}`;async function a({root:n,canvas:a,img:o,lite:s}){let c=e(a,i,{dprCap:s?1:1.25});if(!c)return null;let l;try{l=await t(o.currentSrc||o.src)}catch{return null}let u=c.texture(l);c.bind(0,u),c.i(`uTex`,0),c.f(`uR`,l.naturalWidth/l.naturalHeight);let d=new Float32Array(40),f=0,p=performance.now(),m=()=>(performance.now()-p)/1e3,h=(e,t,n)=>{d.set([e,t,m(),n],f*4),f=(f+1)%r},g=0,_=0,v=0,y=e=>{let t=a.getBoundingClientRect();return[(e.clientX-t.left)/t.width,1-(e.clientY-t.top)/t.height]};n.addEventListener(`pointermove`,e=>{let t=performance.now(),[n,r]=y(e),i=Math.hypot(n-_,r-v);t-g>90&&i>.004&&(h(n,r,Math.min(1,.35+i*12)),g=t),_=n,v=r},{passive:!0}),n.addEventListener(`pointerdown`,e=>{let[t,n]=y(e);h(t,n,1.2)},{passive:!0});let b=c.resize();addEventListener(`resize`,()=>{b=c.resize()});let x=!1,S=0,C=0,w=()=>{if(S=0,!x)return;let e=m();e-C>2.6&&(h(.25+Math.random()*.5,.25+Math.random()*.35,.45),C=e),c.f(`uScr`,b[0]/b[1]),c.f(`uTime`,e),c.fv(`uRip[0]`,d),c.draw(),S=requestAnimationFrame(w)};return new IntersectionObserver(([e])=>{x=e.isIntersecting,x&&!S&&(S=requestAnimationFrame(w))},{rootMargin:`100px`}).observe(n),n.classList.add(`water-ready`),{drop:h}}export{a as initWaterGL};