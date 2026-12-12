import{n as e,r as t,t as n}from"./gl-quad-DceuZnWj.js";var r=n+`
uniform sampler2D uA, uB;
uniform float uRA, uRB, uScr, uMix, uZA, uZB, uTime, uP, uBlur;
uniform vec2 uFA, uFB, uMouse, uRes;
varying vec2 vUv;

vec3 zoomed(sampler2D t, float r, vec2 uv, vec2 f, float z, float blur){
  vec2 c = cover(uv, r, uScr);
  vec2 q = f + (c - f) / z;
  vec3 col = vec3(0.);
  for (int i = 0; i < 6; i++) {
    float k = float(i) / 5.;
    col += texture2D(t, f + (q - f) * (1. - blur * k)).rgb;
  }
  return col / 6.;
}

void main(){
  vec2 asp = vec2(uScr, 1.);
  vec3 a = zoomed(uA, uRA, vUv + uMouse * .010, uFA, uZA, uBlur);
  vec3 b = zoomed(uB, uRB, vUv + uMouse * .006, uFB, uZB, uBlur * .35);

  // cloud dissolve, opening from the centre outwards
  float d = length((vUv - .5) * asp);
  float n = fbm(vUv * asp * 2.4 + vec2(uTime * .025, -uTime * .018));
  float v = n * .62 + d * .55;
  float m = smoothstep(v - .14, v + .14, uMix * 1.45 - .2);
  vec3 col = mix(a, b, m);

  // passing through the cloud layer between two altitudes
  float pass = sin(uMix * 3.14159);
  float cloud = smoothstep(.32, .86, fbm(vUv * asp * 1.6 + vec2(uTime * .04, uMix * 1.6)));
  float g = 1. - smoothstep(0., .55, uP);                       // dawn -> day
  vec3 hazeCol = mix(vec3(.9, .89, .85), vec3(.98, .86, .7), g);
  col = mix(col, hazeCol, pass * cloud * .62);

  // low morning mist that thins as we descend
  float mist = fbm(vUv * asp * 3. + vec2(uTime * .02, 0.)) * smoothstep(.65, 0., vUv.y);
  col = mix(col, hazeCol, mist * .22 * (1. - uP * .7));

  // dawn grade + light leak from the upper right
  col = mix(col, col * vec3(1.07, .97, .86) + vec3(.03, .018, 0.), g * .65);
  float leak = exp(-length((vUv - vec2(.88, 1.02)) * asp) * 2.1);
  col += vec3(1., .7, .4) * leak * (.12 + .3 * g);

  col *= mix(1., .7, smoothstep(.45, 1.15, d));               // vignette
  gl_FragColor = vec4(col, 1.);
}`,i=[[.52,.34],[.62,.42],[.5,.5],[.46,.42]];async function a({canvas:n,imgs:a,lite:o}){let s=e(n,r,{dprCap:o?1:1.5});if(!s)return null;let c=a.map(e=>{let t=(e.getAttribute(`srcset`)||``).split(`,`).map(e=>e.trim().split(` `)[0]).filter(Boolean);return!o&&t.length?t[t.length-1]:e.currentSrc||e.src}),l;try{l=await Promise.all(c.map(t))}catch{return null}let u=l.map(e=>s.texture(e)),d=l.map(e=>e.naturalWidth/e.naturalHeight);s.i(`uA`,0),s.i(`uB`,1);let f=u.length-1,p={x:0,y:0,tx:0,ty:0};o||addEventListener(`pointermove`,e=>{p.tx=(e.clientX/innerWidth-.5)*2,p.ty=-(e.clientY/innerHeight-.5)*2},{passive:!0});let m=s.resize();addEventListener(`resize`,()=>{m=s.resize()});let h=performance.now(),g=0,_=0,v=h,y=0,b=!0;function x(e,t=0,n=!1){let r=performance.now(),a=r-v;v=r,!n&&!b&&(_+=a,g++),b=n,g===60&&(_/60>24&&s.dpr>.75&&(s.dpr*=.75,m=s.resize()),g=0,_=0);let o=Math.min(f,Math.max(0,e*f)),c=Math.min(f-1,Math.floor(o)),l=o-c,x=Math.min(1,Math.max(0,(l-.55)/.45)),S=e=>1.03+.34*Math.min(1,Math.max(0,(o-(e-.45))/1.45));p.x+=(p.tx-p.x)*.05,p.y+=(p.ty-p.y)*.05,s.bind(0,u[c]),s.bind(1,u[c+1]),s.f(`uRA`,d[c]),s.f(`uRB`,d[c+1]),s.f(`uScr`,m[0]/m[1]),s.f(`uRes`,m[0],m[1]),s.f(`uMix`,x),s.f(`uZA`,S(c)),s.f(`uZB`,S(c+1)),s.f(`uFA`,...i[c]),s.f(`uFB`,...i[c+1]),y+=(Math.min(1,t/40)*Math.sin(x*Math.PI)*.05-y)*.12,s.f(`uBlur`,y),s.f(`uTime`,(r-h)/1e3),s.f(`uP`,e),s.f(`uMouse`,p.x,p.y),s.draw()}return{render:x}}export{a as initHeroGL};