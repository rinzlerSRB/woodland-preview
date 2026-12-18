import{n as e,r as t,t as n}from"./gl-quad-DMAVH7gk.js";import{a as r,c as i,l as a,n as o,o as s,s as c}from"./main-Dhj79b4d.js";var l=e=>n+(e?`uniform sampler2D uN;
#define FBM(p) texture2D(uN, (p) * .125).r
`:`#define FBM(p) fbm(p)
`)+`
uniform sampler2D uA, uB;
uniform float uRA, uRB, uScr, uMix, uZA, uZB, uTime, uP, uBlur;
uniform vec2 uFA, uFB, uMouse, uRes;
varying vec2 vUv;

vec3 zoomed(sampler2D t, float r, vec2 uv, vec2 f, float z, float blur){
  vec2 c = cover(uv, r, uScr);
  vec2 q = f + (c - f) / z;
  if (blur < .0005) return texture2D(t, q).rgb;           // still or holding: one sample (most frames)
  // radial motion blur toward the focus point, weighted toward the sharp sample (no stepped ghosting)
  vec3 col = texture2D(t, q).rgb * 2.;
  float w = 2.;
  for (int i = 1; i < 8; i++) {
    float k = float(i) / 7.;
    float wk = 1. - k * .6;
    col += texture2D(t, f + (q - f) * (1. - blur * k)).rgb * wk;
    w += wk;
  }
  return col / w;
}

void main(){
  vec2 asp = vec2(uScr, 1.);
  // cursor depth: the ground tilts toward the pointer (the near, lower part moves more than the far edge),
  // the same for both frames so nothing jumps when one photo hands over to the next
  vec2 tilt = uMouse * (.006 + .007 * (1. - vUv.y));
  vec3 col = zoomed(uA, uRA, vUv + tilt, uFA, uZA, uBlur);
  float d = length((vUv - .5) * asp);
  float g = 1. - smoothstep(0., .55, uP);                       // dawn -> day
  vec3 hazeCol = mix(vec3(.9, .89, .85), vec3(.98, .86, .7), g);

  // between two photos (uMix > 0) we pass through a layer of cloud; holding on a photo, none of this is drawn
  if (uMix > .0005) {
    vec3 b = zoomed(uB, uRB, vUv + tilt, uFB, uZB, uBlur);
    // the next view opens from the centre outwards, through the cloud
    float n = FBM((vUv + uMouse * .02) * asp * 2.4 + vec2(uTime * .025, -uTime * .018));
    float v = n * .62 + d * .55;
    float edge = uMix * 1.45 - .2;
    col = mix(col, b, smoothstep(v - .14, v + .14, edge));

    // two layers at different depths: a far bank that drifts slowly, and a nearer, larger one that moves more with
    // the cursor and swells outwards past the camera as we fly through it. Sunlit where thick, cooler where thin.
    float pass = sin(uMix * 3.14159);
    vec3 shade = hazeCol * vec3(.84, .87, .9);
    float far = smoothstep(.34, .84, FBM((vUv + uMouse * .03) * asp * 2. + vec2(uTime * .03, uMix * 1.3)));
    vec2 nuv = (vUv - .5) * (1.3 - uMix * .6) + .5;
    float near = smoothstep(.28, .8, FBM((nuv + uMouse * .075) * asp * 1.2 + vec2(uTime * .045 + 3.1, uMix * .8 + 1.7)));
    col = mix(col, mix(shade, hazeCol, .5), pass * far * .45);
    col = mix(col, mix(shade, hazeCol, near), pass * near * .72);
    // deepest in the cloud the whole view goes soft and luminous for a moment
    col = mix(col, hazeCol, pass * pass * pass * .12);
    // where the next view breaks through, the edge of the cloud catches the light
    col += hazeCol * (1. - smoothstep(0., .09, abs(v - edge))) * pass * .09;
  }

  // low morning mist that thins as we descend
  float mist = FBM((vUv + uMouse * .03) * asp * 3. + vec2(uTime * .02, 0.)) * smoothstep(.65, 0., vUv.y);
  col = mix(col, hazeCol, mist * .22 * (1. - uP * .7));

  // dawn grade + light leak from the upper right
  col = mix(col, col * vec3(1.07, .97, .86) + vec3(.03, .018, 0.), g * .65);
  float leak = exp(-length((vUv - vec2(.88, 1.02)) * asp) * 2.1);
  col += vec3(1., .7, .4) * leak * (.12 + .3 * g);

  col *= mix(1., .7, smoothstep(.45, 1.15, d));               // vignette
  gl_FragColor = vec4(col, 1.);
}`,u=()=>new Promise(e=>requestAnimationFrame(()=>setTimeout(e,0)));function d(e){let t=new Uint8Array(65536),n=new Float32Array(65536),r=1234567,i=()=>(r=r*1664525+0x3c6ef35f>>>0)/4294967296;for(let e=0,t=8,r=.5;e<5;e++,t*=2,r*=.5){let e=new Float32Array(t*t).map(i),a=256/t;for(let i=0;i<256;i++){let o=i/a,s=Math.floor(o),c=o-s,l=c*c*(3-2*c),u=s%t*t,d=(s+1)%t*t;for(let o=0;o<256;o++){let s=o/a,c=Math.floor(s),f=s-c,p=f*f*(3-2*f),m=c%t,h=(c+1)%t,g=e[u+m]+(e[u+h]-e[u+m])*p,_=e[d+m]+(e[d+h]-e[d+m])*p;n[i*256+o]+=(g+(_-g)*l)*r}}}for(let e=0;e<n.length;e++)t[e]=Math.round(Math.min(1,n[e])*255);let a=e.createTexture();return e.bindTexture(e.TEXTURE_2D,a),e.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,!1),e.pixelStorei(e.UNPACK_ALIGNMENT,1),e.texImage2D(e.TEXTURE_2D,0,e.LUMINANCE,256,256,0,e.LUMINANCE,e.UNSIGNED_BYTE,t),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.REPEAT),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.REPEAT),a}async function f({canvas:n,imgs:f,lite:p}){let m=e(n,l(p),{dprCap:o(`herodpr`)??(p?1:1.5),parallel:!0});if(!m)return null;let h=f.map(e=>{let t=(e.getAttribute(`srcset`)||``).split(`,`).map(e=>e.trim().split(` `)[0]).filter(Boolean);return!p&&t.length?t[t.length-1]:e.currentSrc||e.src}),g;try{[g]=await Promise.all([Promise.all(h.map(t)),m.ready])}catch{return null}if(!await m.ready)return null;let _=g.map(e=>(e.naturalWidth||e.width)/(e.naturalHeight||e.height)),v=[];for(let e of g)v.push(m.texture(e)),e.close?.(),await u();m.i(`uA`,0),m.i(`uB`,1),p&&(m.bind(2,d(m.gl)),m.i(`uN`,2),await u());let y=v.length-1,b={x:0,y:0,tx:0,ty:0};p||addEventListener(`pointermove`,e=>{b.tx=(e.clientX/innerWidth-.5)*2,b.ty=-(e.clientY/innerHeight-.5)*2},{passive:!0});let x=m.resize();addEventListener(`resize`,()=>{x=m.resize()});for(let[e,t]of v.entries()){let n=(e+1)%v.length;m.bind(0,t),m.bind(1,v[n]),m.f(`uRA`,_[e]),m.f(`uRB`,_[n]),m.f(`uScr`,x[0]/x[1]),m.f(`uRes`,x[0],x[1]),m.f(`uMix`,.5),m.f(`uZA`,1.1),m.f(`uZB`,1.1),m.f(`uFA`,.5,.5),m.f(`uFB`,.5,.5),m.f(`uBlur`,p?0:.02),m.f(`uTime`,0),m.f(`uP`,0),m.f(`uMouse`,0,0),m.draw(),await u()}let S=performance.now(),C=0,w=0,T=S,E=0,D=!0;function O(e,t=0,n=!1,o=0){let l=performance.now(),u=l-T;T=l,!n&&!D&&(w+=u,C++),D=n,C===60&&(w/60>24&&m.dpr>.75&&(m.dpr*=.75,x=m.resize()),C=0,w=0);let d=Math.min(y,Math.max(0,e*y)),f=Math.min(y-1,Math.floor(d)),h=d-f,g=i((h-(1-r))/r),O=e=>a(d+o*c,e),k=l-S<1e3?0:1-Math.exp(-Math.min(.1,u/1e3)*3.4);b.x+=(b.tx-b.x)*k,b.y+=(b.ty-b.y)*k;let A=g>.999?f+1:f,j=f+1,M=g>.999?0:g;m.bind(0,v[A]),m.bind(1,v[j]),m.f(`uRA`,_[A]),m.f(`uRB`,_[j]),m.f(`uScr`,x[0]/x[1]),m.f(`uRes`,x[0],x[1]),m.f(`uMix`,M),m.f(`uZA`,O(A)),m.f(`uZB`,O(j)),m.f(`uFA`,...s[A]),m.f(`uFB`,...s[j]);let N=1-Math.exp(-Math.min(.1,u/1e3)*7);E=p?0:E+(Math.min(1,t/40)*Math.sin(M*Math.PI)*.04-E)*N,m.f(`uBlur`,E),m.f(`uTime`,(l-S)/1e3),m.f(`uP`,e),m.f(`uMouse`,b.x,b.y),m.draw()}return{render:O}}export{f as initHeroGL};