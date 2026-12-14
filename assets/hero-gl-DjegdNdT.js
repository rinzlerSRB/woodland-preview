import{n as e,r as t,t as n}from"./gl-quad-DMAVH7gk.js";import{a as r,i,n as a,r as o}from"./main-TVTiKBhF.js";var s=n+`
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
    float n = fbm((vUv + uMouse * .02) * asp * 2.4 + vec2(uTime * .025, -uTime * .018));
    float v = n * .62 + d * .55;
    float edge = uMix * 1.45 - .2;
    col = mix(col, b, smoothstep(v - .14, v + .14, edge));

    // two layers at different depths: a far bank that drifts slowly, and a nearer, larger one that moves more with
    // the cursor and swells outwards past the camera as we fly through it. Sunlit where thick, cooler where thin.
    float pass = sin(uMix * 3.14159);
    vec3 shade = hazeCol * vec3(.84, .87, .9);
    float far = smoothstep(.34, .84, fbm((vUv + uMouse * .03) * asp * 2. + vec2(uTime * .03, uMix * 1.3)));
    vec2 nuv = (vUv - .5) * (1.3 - uMix * .6) + .5;
    float near = smoothstep(.28, .8, fbm((nuv + uMouse * .075) * asp * 1.2 + vec2(uTime * .045 + 3.1, uMix * .8 + 1.7)));
    col = mix(col, mix(shade, hazeCol, .5), pass * far * .45);
    col = mix(col, mix(shade, hazeCol, near), pass * near * .72);
    // deepest in the cloud the whole view goes soft and luminous for a moment
    col = mix(col, hazeCol, pass * pass * pass * .12);
    // where the next view breaks through, the edge of the cloud catches the light
    col += hazeCol * (1. - smoothstep(0., .09, abs(v - edge))) * pass * .09;
  }

  // low morning mist that thins as we descend
  float mist = fbm((vUv + uMouse * .03) * asp * 3. + vec2(uTime * .02, 0.)) * smoothstep(.65, 0., vUv.y);
  col = mix(col, hazeCol, mist * .22 * (1. - uP * .7));

  // dawn grade + light leak from the upper right
  col = mix(col, col * vec3(1.07, .97, .86) + vec3(.03, .018, 0.), g * .65);
  float leak = exp(-length((vUv - vec2(.88, 1.02)) * asp) * 2.1);
  col += vec3(1., .7, .4) * leak * (.12 + .3 * g);

  col *= mix(1., .7, smoothstep(.45, 1.15, d));               // vignette
  gl_FragColor = vec4(col, 1.);
}`,c=[[.52,.34],[.62,.42],[.5,.5],[.46,.42]],l=()=>new Promise(e=>requestAnimationFrame(()=>setTimeout(e,0)));async function u({canvas:n,imgs:u,lite:d}){let f=e(n,s,{dprCap:d?1:1.5,parallel:!0});if(!f)return null;let p=u.map(e=>{let t=(e.getAttribute(`srcset`)||``).split(`,`).map(e=>e.trim().split(` `)[0]).filter(Boolean);return!d&&t.length?t[t.length-1]:e.currentSrc||e.src}),m;try{[m]=await Promise.all([Promise.all(p.map(t)),f.ready])}catch{return null}if(!await f.ready)return null;let h=m.map(e=>(e.naturalWidth||e.width)/(e.naturalHeight||e.height)),g=[];for(let e of m)g.push(f.texture(e)),e.close?.(),await l();f.i(`uA`,0),f.i(`uB`,1);let _=g.length-1,v={x:0,y:0,tx:0,ty:0};d||addEventListener(`pointermove`,e=>{v.tx=(e.clientX/innerWidth-.5)*2,v.ty=-(e.clientY/innerHeight-.5)*2},{passive:!0});let y=f.resize();addEventListener(`resize`,()=>{y=f.resize()});for(let[e,t]of g.entries()){let n=(e+1)%g.length;f.bind(0,t),f.bind(1,g[n]),f.f(`uRA`,h[e]),f.f(`uRB`,h[n]),f.f(`uScr`,y[0]/y[1]),f.f(`uRes`,y[0],y[1]),f.f(`uMix`,.5),f.f(`uZA`,1.1),f.f(`uZB`,1.1),f.f(`uFA`,.5,.5),f.f(`uFB`,.5,.5),f.f(`uBlur`,.02),f.f(`uTime`,0),f.f(`uP`,0),f.f(`uMouse`,0,0),f.draw(),await l()}let b=performance.now(),x=0,S=0,C=b,w=0,T=!0;function E(e,t=0,n=!1,s=0){let l=performance.now(),u=l-C;C=l,!n&&!T&&(S+=u,x++),T=n,x===60&&(S/60>24&&f.dpr>.75&&(f.dpr*=.75,y=f.resize()),x=0,S=0);let d=Math.min(_,Math.max(0,e*_)),p=Math.min(_-1,Math.floor(d)),m=d-p,E=i((m-(1-a))/a),D=e=>r(d+s*o,e),O=1-Math.exp(-Math.min(.1,u/1e3)*3.4);v.x+=(v.tx-v.x)*O,v.y+=(v.ty-v.y)*O;let k=E>.999?p+1:p,A=p+1,j=E>.999?0:E;f.bind(0,g[k]),f.bind(1,g[A]),f.f(`uRA`,h[k]),f.f(`uRB`,h[A]),f.f(`uScr`,y[0]/y[1]),f.f(`uRes`,y[0],y[1]),f.f(`uMix`,j),f.f(`uZA`,D(k)),f.f(`uZB`,D(A)),f.f(`uFA`,...c[k]),f.f(`uFB`,...c[A]);let M=1-Math.exp(-Math.min(.1,u/1e3)*7);w+=(Math.min(1,t/40)*Math.sin(j*Math.PI)*.04-w)*M,f.f(`uBlur`,w),f.f(`uTime`,(l-b)/1e3),f.f(`uP`,e),f.f(`uMouse`,v.x,v.y),f.draw()}return{render:E}}export{u as initHeroGL};