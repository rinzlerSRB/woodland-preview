import{n as e,r as t,t as n}from"./gl-quad-CFgNC4Yd.js";import{i as r,n as i,o as a,r as o,t as s}from"./descent-camera-12SKSP_p.js";import{r as c}from"./flags-CXjQlij4.js";var l=e=>n+(e?`uniform sampler2D uN;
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
}`,u=()=>new Promise(e=>requestAnimationFrame(()=>setTimeout(e,0)));async function d(e,t=null){let n=new Uint8Array(65536),r=new Float32Array(65536),i=1234567,a=()=>(i=i*1664525+0x3c6ef35f>>>0)/4294967296;for(let e=0,n=8,i=.5;e<5;e++,n*=2,i*=.5){t&&e&&await t();let o=new Float32Array(n*n).map(a),s=256/n;for(let e=0;e<256;e++){let t=e/s,a=Math.floor(t),c=t-a,l=c*c*(3-2*c),u=a%n*n,d=(a+1)%n*n;for(let t=0;t<256;t++){let a=t/s,c=Math.floor(a),f=a-c,p=f*f*(3-2*f),m=c%n,h=(c+1)%n,g=o[u+m]+(o[u+h]-o[u+m])*p,_=o[d+m]+(o[d+h]-o[d+m])*p;r[e*256+t]+=(g+(_-g)*l)*i}}}for(let e=0;e<r.length;e++)n[e]=Math.round(Math.min(1,r[e])*255);let o=e.createTexture();return e.bindTexture(e.TEXTURE_2D,o),e.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,!1),e.pixelStorei(e.UNPACK_ALIGNMENT,1),e.texImage2D(e.TEXTURE_2D,0,e.LUMINANCE,256,256,0,e.LUMINANCE,e.UNSIGNED_BYTE,n),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.REPEAT),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.REPEAT),o}async function f({canvas:n,imgs:f,lite:p,capped:m=()=>!1,quiet:h=null}){let g=e(n,l(p),{dprCap:c(`herodpr`)??(p?1:1.5),parallel:!0,alpha:!1});if(!g)return null;let _=f.map(e=>{let t=(e.getAttribute(`srcset`)||``).split(`,`).map(e=>e.trim().split(` `)[0]).filter(Boolean);return!p&&t.length?t[t.length-1]:e.currentSrc||e.src}),v;try{[v]=await Promise.all([Promise.all(_.map(t)),g.ready])}catch{return null}if(!await g.ready)return null;let y=v.map(e=>(e.naturalWidth||e.width)/(e.naturalHeight||e.height)),b=[],x=async()=>{let e=h?.();e&&await e},S=h?async()=>{await u(),await x()}:null;for(let e of v)await x(),b.push(g.texture(e)),e.close?.(),await u();g.i(`uA`,0),g.i(`uB`,1),p&&(await x(),g.bind(2,await d(g.gl,S)),g.i(`uN`,2),await u());let C=b.length-1,w={x:0,y:0,tx:0,ty:0};p||addEventListener(`pointermove`,e=>{w.tx=(e.clientX/innerWidth-.5)*2,w.ty=-(e.clientY/innerHeight-.5)*2},{passive:!0});let T=g.resize();addEventListener(`resize`,()=>{T=g.resize()});for(let[e,t]of b.entries()){let n=(e+1)%b.length;await x(),g.bind(0,t),g.bind(1,b[n]),g.f(`uRA`,y[e]),g.f(`uRB`,y[n]),g.f(`uScr`,T[0]/T[1]),g.f(`uRes`,T[0],T[1]),g.f(`uMix`,.5),g.f(`uZA`,1.1),g.f(`uZB`,1.1),g.f(`uFA`,.5,.5),g.f(`uFB`,.5,.5),g.f(`uBlur`,p?0:.02),g.f(`uMist`,1),g.f(`uTime`,0),g.f(`uP`,0),g.f(`uMouse`,0,0),g.draw(),await u()}let E=performance.now(),D=0,O=0,k=E,A=0,j=+!m(),M=!0;function N(e,t=0,n=!1,c=0){let l=performance.now(),u=l-k;k=l,!n&&!M&&(O+=u,D++),M=n,D===60&&(O/60>(m()?40:24)&&g.dpr>.75&&(g.dpr*=.75,T=g.resize()),D=0,O=0);let d=Math.min(C,Math.max(0,e*C)),f=Math.min(C-1,Math.floor(d)),h=d-f,_=r((h-(1-s))/s),v=e=>a(d+c*o,e),x=l-E<1e3?0:1-Math.exp(-Math.min(.1,u/1e3)*3.4);w.x+=(w.tx-w.x)*x,w.y+=(w.ty-w.y)*x;let S=_>.999?f+1:f,N=f+1,P=_>.999?0:_;g.bind(0,b[S]),g.bind(1,b[N]),g.f(`uRA`,y[S]),g.f(`uRB`,y[N]),g.f(`uScr`,T[0]/T[1]),g.f(`uRes`,T[0],T[1]),g.f(`uMix`,P),g.f(`uZA`,v(S)),g.f(`uZB`,v(N)),g.f(`uFA`,...i[S]),g.f(`uFB`,...i[N]);let F=1-Math.exp(-Math.min(.1,u/1e3)*7);A=p?0:A+(Math.min(1,t/40)*Math.sin(P*Math.PI)*.04-A)*F,g.f(`uBlur`,A),j+=(+!m()-j)*(1-Math.exp(-Math.min(.1,u/1e3)*2)),g.f(`uMist`,j<.002?0:j),g.f(`uTime`,(l-E)/1e3),g.f(`uP`,e),g.f(`uMouse`,w.x,w.y),g.draw()}return{render:N}}export{f as initHeroGL};