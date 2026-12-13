import{n as e,r as t,t as n}from"./gl-quad-DceuZnWj.js";import{a as r,i,n as a,r as o}from"./main-0eM4WEwv.js";var s=n+`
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
}`,c=[[.52,.34],[.62,.42],[.5,.5],[.46,.42]];async function l({canvas:n,imgs:l,lite:u}){let d=e(n,s,{dprCap:u?1:1.5});if(!d)return null;let f=l.map(e=>{let t=(e.getAttribute(`srcset`)||``).split(`,`).map(e=>e.trim().split(` `)[0]).filter(Boolean);return!u&&t.length?t[t.length-1]:e.currentSrc||e.src}),p;try{p=await Promise.all(f.map(t))}catch{return null}let m=p.map(e=>d.texture(e)),h=p.map(e=>e.naturalWidth/e.naturalHeight);d.i(`uA`,0),d.i(`uB`,1);let g=m.length-1,_={x:0,y:0,tx:0,ty:0};u||addEventListener(`pointermove`,e=>{_.tx=(e.clientX/innerWidth-.5)*2,_.ty=-(e.clientY/innerHeight-.5)*2},{passive:!0});let v=d.resize();addEventListener(`resize`,()=>{v=d.resize()}),m.forEach((e,t)=>{let n=(t+1)%m.length;d.bind(0,e),d.bind(1,m[n]),d.f(`uRA`,h[t]),d.f(`uRB`,h[n]),d.f(`uScr`,v[0]/v[1]),d.f(`uRes`,v[0],v[1]),d.f(`uMix`,.5),d.f(`uZA`,1.1),d.f(`uZB`,1.1),d.f(`uFA`,.5,.5),d.f(`uFB`,.5,.5),d.f(`uBlur`,.02),d.f(`uTime`,0),d.f(`uP`,0),d.f(`uMouse`,0,0),d.draw()});let y=performance.now(),b=0,x=0,S=y,C=0,w=!0;function T(e,t=0,n=!1,s=0){let l=performance.now(),u=l-S;S=l,!n&&!w&&(x+=u,b++),w=n,b===60&&(x/60>24&&d.dpr>.75&&(d.dpr*=.75,v=d.resize()),b=0,x=0);let f=Math.min(g,Math.max(0,e*g)),p=Math.min(g-1,Math.floor(f)),T=f-p,E=i((T-(1-a))/a),D=e=>r(f+s*o,e),O=1-Math.exp(-Math.min(.1,u/1e3)*3.4);_.x+=(_.tx-_.x)*O,_.y+=(_.ty-_.y)*O;let k=E>.999?p+1:p,A=p+1,j=E>.999?0:E;d.bind(0,m[k]),d.bind(1,m[A]),d.f(`uRA`,h[k]),d.f(`uRB`,h[A]),d.f(`uScr`,v[0]/v[1]),d.f(`uRes`,v[0],v[1]),d.f(`uMix`,j),d.f(`uZA`,D(k)),d.f(`uZB`,D(A)),d.f(`uFA`,...c[k]),d.f(`uFB`,...c[A]);let M=1-Math.exp(-Math.min(.1,u/1e3)*7);C+=(Math.min(1,t/40)*Math.sin(j*Math.PI)*.04-C)*M,d.f(`uBlur`,C),d.f(`uTime`,(l-y)/1e3),d.f(`uP`,e),d.f(`uMouse`,_.x,_.y),d.draw()}return{render:T}}export{l as initHeroGL};