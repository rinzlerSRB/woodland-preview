import{n as e,r as t,t as n}from"./gl-quad-CFgNC4Yd.js";import{a as r,c as i,l as a,n as o,o as s,s as c}from"./main-9CvnfsLk.js";var l=e=>n+(e?`uniform sampler2D uN;
#define FBM(p) texture2D(uN, (p) * .125).r
`:`#define FBM(p) fbm(p)
`)+`
uniform sampler2D uA, uB;
uniform float uRA, uRB, uScr, uMix, uZA, uZB, uTime, uP, uBlur, uMist;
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
  // (uMist: 0 on a phone held to 30 frames a second, where it is skipped)
  if (uMist > .001) {
    float mist = FBM((vUv + uMouse * .03) * asp * 3. + vec2(uTime * .02, 0.)) * smoothstep(.65, 0., vUv.y);
    col = mix(col, hazeCol, mist * .22 * uMist * (1. - uP * .7));
  }

  // dawn grade + light leak from the upper right
  col = mix(col, col * vec3(1.07, .97, .86) + vec3(.03, .018, 0.), g * .65);
  float leak = exp(-length((vUv - vec2(.88, 1.02)) * asp) * 2.1);
  col += vec3(1., .7, .4) * leak * (.12 + .3 * g);

  col *= mix(1., .7, smoothstep(.45, 1.15, d));               // vignette
  gl_FragColor = vec4(col, 1.);
}`,u=()=>new Promise(e=>requestAnimationFrame(()=>setTimeout(e,0)));function d(e){let t=new Uint8Array(65536),n=new Float32Array(65536),r=1234567,i=()=>(r=r*1664525+0x3c6ef35f>>>0)/4294967296;for(let e=0,t=8,r=.5;e<5;e++,t*=2,r*=.5){let e=new Float32Array(t*t).map(i),a=256/t;for(let i=0;i<256;i++){let o=i/a,s=Math.floor(o),c=o-s,l=c*c*(3-2*c),u=s%t*t,d=(s+1)%t*t;for(let o=0;o<256;o++){let s=o/a,c=Math.floor(s),f=s-c,p=f*f*(3-2*f),m=c%t,h=(c+1)%t,g=e[u+m]+(e[u+h]-e[u+m])*p,_=e[d+m]+(e[d+h]-e[d+m])*p;n[i*256+o]+=(g+(_-g)*l)*r}}}for(let e=0;e<n.length;e++)t[e]=Math.round(Math.min(1,n[e])*255);let a=e.createTexture();return e.bindTexture(e.TEXTURE_2D,a),e.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,!1),e.pixelStorei(e.UNPACK_ALIGNMENT,1),e.texImage2D(e.TEXTURE_2D,0,e.LUMINANCE,256,256,0,e.LUMINANCE,e.UNSIGNED_BYTE,t),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.REPEAT),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.REPEAT),a}async function f({canvas:n,imgs:f,lite:p,capped:m=()=>!1}){let h=e(n,l(p),{dprCap:o(`herodpr`)??(p?1:1.5),parallel:!0,alpha:!1});if(!h)return null;let g=f.map(e=>{let t=(e.getAttribute(`srcset`)||``).split(`,`).map(e=>e.trim().split(` `)[0]).filter(Boolean);return!p&&t.length?t[t.length-1]:e.currentSrc||e.src}),_;try{[_]=await Promise.all([Promise.all(g.map(t)),h.ready])}catch{return null}if(!await h.ready)return null;let v=_.map(e=>(e.naturalWidth||e.width)/(e.naturalHeight||e.height)),y=[];for(let e of _)y.push(h.texture(e)),e.close?.(),await u();h.i(`uA`,0),h.i(`uB`,1),p&&(h.bind(2,d(h.gl)),h.i(`uN`,2),await u());let b=y.length-1,x={x:0,y:0,tx:0,ty:0};p||addEventListener(`pointermove`,e=>{x.tx=(e.clientX/innerWidth-.5)*2,x.ty=-(e.clientY/innerHeight-.5)*2},{passive:!0});let S=h.resize();addEventListener(`resize`,()=>{S=h.resize()});for(let[e,t]of y.entries()){let n=(e+1)%y.length;h.bind(0,t),h.bind(1,y[n]),h.f(`uRA`,v[e]),h.f(`uRB`,v[n]),h.f(`uScr`,S[0]/S[1]),h.f(`uRes`,S[0],S[1]),h.f(`uMix`,.5),h.f(`uZA`,1.1),h.f(`uZB`,1.1),h.f(`uFA`,.5,.5),h.f(`uFB`,.5,.5),h.f(`uBlur`,p?0:.02),h.f(`uMist`,1),h.f(`uTime`,0),h.f(`uP`,0),h.f(`uMouse`,0,0),h.draw(),await u()}let C=performance.now(),w=0,T=0,E=C,D=0,O=+!m(),k=!0;function A(e,t=0,n=!1,o=0){let l=performance.now(),u=l-E;E=l,!n&&!k&&(T+=u,w++),k=n,w===60&&(T/60>(m()?40:24)&&h.dpr>.75&&(h.dpr*=.75,S=h.resize()),w=0,T=0);let d=Math.min(b,Math.max(0,e*b)),f=Math.min(b-1,Math.floor(d)),g=d-f,_=i((g-(1-r))/r),A=e=>a(d+o*c,e),j=l-C<1e3?0:1-Math.exp(-Math.min(.1,u/1e3)*3.4);x.x+=(x.tx-x.x)*j,x.y+=(x.ty-x.y)*j;let M=_>.999?f+1:f,N=f+1,P=_>.999?0:_;h.bind(0,y[M]),h.bind(1,y[N]),h.f(`uRA`,v[M]),h.f(`uRB`,v[N]),h.f(`uScr`,S[0]/S[1]),h.f(`uRes`,S[0],S[1]),h.f(`uMix`,P),h.f(`uZA`,A(M)),h.f(`uZB`,A(N)),h.f(`uFA`,...s[M]),h.f(`uFB`,...s[N]);let F=1-Math.exp(-Math.min(.1,u/1e3)*7);D=p?0:D+(Math.min(1,t/40)*Math.sin(P*Math.PI)*.04-D)*F,h.f(`uBlur`,D),O+=(+!m()-O)*(1-Math.exp(-Math.min(.1,u/1e3)*2)),h.f(`uMist`,O<.002?0:O),h.f(`uTime`,(l-C)/1e3),h.f(`uP`,e),h.f(`uMouse`,x.x,x.y),h.draw()}return{render:A}}export{f as initHeroGL};