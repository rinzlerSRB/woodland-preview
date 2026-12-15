import{n as e,r as t,t as n}from"./gl-quad-DMAVH7gk.js";import{a as r,i,n as a,o,r as s}from"./main-JvTPPLKI.js";var c=n+`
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
}`,l=()=>new Promise(e=>requestAnimationFrame(()=>setTimeout(e,0)));async function u({canvas:n,imgs:u,lite:d,pause:f}){let p=e(n,c,{dprCap:d?1:1.5,parallel:!0});if(!p)return null;let m=u.map(e=>{let t=(e.getAttribute(`srcset`)||``).split(`,`).map(e=>e.trim().split(` `)[0]).filter(Boolean);return!d&&t.length?t[t.length-1]:e.currentSrc||e.src}),h;try{[h]=await Promise.all([Promise.all(m.map(t)),p.ready])}catch{return null}if(!await p.ready)return null;let g=h.map(e=>(e.naturalWidth||e.width)/(e.naturalHeight||e.height)),_=[];for(let e of h)f&&await f(),_.push(p.texture(e)),e.close?.(),await l();p.i(`uA`,0),p.i(`uB`,1);let v=_.length-1,y={x:0,y:0,tx:0,ty:0};d||addEventListener(`pointermove`,e=>{y.tx=(e.clientX/innerWidth-.5)*2,y.ty=-(e.clientY/innerHeight-.5)*2},{passive:!0});let b=p.resize();addEventListener(`resize`,()=>{b=p.resize()});for(let[e,t]of _.entries()){let n=(e+1)%_.length;p.bind(0,t),p.bind(1,_[n]),p.f(`uRA`,g[e]),p.f(`uRB`,g[n]),p.f(`uScr`,b[0]/b[1]),p.f(`uRes`,b[0],b[1]),p.f(`uMix`,.5),p.f(`uZA`,1.1),p.f(`uZB`,1.1),p.f(`uFA`,.5,.5),p.f(`uFB`,.5,.5),p.f(`uBlur`,.02),p.f(`uTime`,0),p.f(`uP`,0),p.f(`uMouse`,0,0),p.draw(),await l(),f&&await f()}let x=performance.now(),S=0,C=0,w=x,T=0,E=!0;function D(e,t=0,n=!1,c=0){let l=performance.now(),u=l-w;w=l,!n&&!E&&(C+=u,S++),E=n,S===60&&(C/60>24&&p.dpr>.75&&(p.dpr*=.75,b=p.resize()),S=0,C=0);let d=Math.min(v,Math.max(0,e*v)),f=Math.min(v-1,Math.floor(d)),m=d-f,h=r((m-(1-a))/a),D=e=>o(d+c*i,e),O=l-x<1e3?0:1-Math.exp(-Math.min(.1,u/1e3)*3.4);y.x+=(y.tx-y.x)*O,y.y+=(y.ty-y.y)*O;let k=h>.999?f+1:f,A=f+1,j=h>.999?0:h;p.bind(0,_[k]),p.bind(1,_[A]),p.f(`uRA`,g[k]),p.f(`uRB`,g[A]),p.f(`uScr`,b[0]/b[1]),p.f(`uRes`,b[0],b[1]),p.f(`uMix`,j),p.f(`uZA`,D(k)),p.f(`uZB`,D(A)),p.f(`uFA`,...s[k]),p.f(`uFB`,...s[A]);let M=1-Math.exp(-Math.min(.1,u/1e3)*7);T+=(Math.min(1,t/40)*Math.sin(j*Math.PI)*.04-T)*M,p.f(`uBlur`,T),p.f(`uTime`,(l-x)/1e3),p.f(`uP`,e),p.f(`uMouse`,y.x,y.y),p.draw()}return{render:D}}export{u as initHeroGL};