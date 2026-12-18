import{i as e,n as t,r as n,t as r}from"./gl-quad-CFgNC4Yd.js";var i=10,a=-.55,o=[.64,.58],s=.6,c=.45,l=.41,u=r+`
uniform sampler2D uTex, uMask, uLow;
uniform float uR, uScr, uTime, uDive;
uniform vec2 uFocus;
uniform vec4 uRip[${i}];           // surface x, y, start time, strength
varying vec2 vUv;

float persp(float y){ return 1. + ${a.toFixed(2)} * y; }
vec2 surf(vec2 iv){ return vec2((iv.x - .5) * uR / persp(iv.y), log(persp(iv.y)) / (${a.toFixed(2)} * .5)); }
void wave(vec2 P, vec2 dir, float f, float s, float a, float t, inout vec2 g){ float ph = dot(P, dir) * f + t * s; g += a * f * cos(ph) * dir; }
float cells(vec2 p, float t){
  vec2 i = floor(p), f = fract(p);
  float d1 = 8., d2 = 8.;
  for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
    vec2 g = vec2(float(x), float(y)), h = vec2(hash(i + g), hash(i + g + 19.7));
    float d = length(g + .5 + .4 * sin(t * .5 + 6.2831 * h) - f);
    if (d < d1) { d2 = d1; d1 = d; } else if (d < d2) d2 = d;
  }
  return d2 - d1;
}
float caustic1(vec2 p, float t){
  p += vec2(noise(p * .6 + t * .2), noise(p * .6 - t * .17 + 5.)) * .9 + vec2(noise(p * 1.9 - t * .3), noise(p * 1.9 + t * .26 + 9.)) * .38;   // bent, never polygons
  return pow(1. - smoothstep(0., .3, cells(p, t)), 3.);
}
float caustic(vec2 p, float t){ return caustic1(p, t) * .75 + pow(1. - smoothstep(0., .26, cells(p * 1.7 + 3.1, t * 1.25)), 3.) * .35; }

void main(){
  float t = uTime, dv = uDive;
  // the camera: a push toward the focus, slowing once under water
  float za = smoothstep(0., .5, dv);
  float Z = 1. + 1.9 * za * za + .7 * smoothstep(.45, .8, dv);
  vec2 iv = uFocus + (cover(vUv, uR, uScr) - uFocus) / Z;
  vec3 base = texture2D(uTex, iv).rgb;
  float m = texture2D(uMask, iv).r;
  float under = smoothstep(.42, .56, dv);
  if (m < .003 && under <= 0.) { gl_FragColor = vec4(base, 1.); return; }   // not water: the photograph, untouched

  vec3 col = base;
  float alpha = 1.;
  if (under < 1.) {
  // the surface, on the pool's plane
  vec2 P = surf(iv);
  float pp = persp(iv.y);
  vec2 g = vec2(0.);
  wave(P, vec2(.8, .6), 9., 1.1, .010, t, g);
  wave(P, vec2(-.5, .866), 14., 1.6, .006, t, g);
  wave(P, vec2(.95, -.31), 23., 2.3, .003, t, g);
  wave(P, vec2(.196, .98), 5., .6, .012, t, g);
  float stir = 1. + 1.5 * smoothstep(.15, .45, dv);
  g *= stir;
  for (int i = 0; i < ${i}; i++) {
    vec4 r = uRip[i];
    float age = t - r.z;
    if (r.w <= 0. || age < 0. || age > 5.) continue;
    vec2 dvv = P - r.xy;
    float d = length(dvv) + 1e-4, x = d - age * .36;                 // a packet of two or three crests, spreading and settling
    float env = r.w * exp(-age * .8) * exp(-x * x * 26.) / (1. + d * 2.4) * smoothstep(0., .12, age);
    g += (dvv / d) * cos(x * 48.) * .75 * env;
  }
  // passing through the surface: one ring opens from under the camera (scroll-driven, so it reverses)
  vec2 F = surf(uFocus);
  vec2 df = P - F;
  float dfl = length(df) + 1e-4, xr = dfl - (dv - .36) * 3.;
  float ring = smoothstep(.36, .42, dv) * (1. - smoothstep(.47, .53, dv)) * exp(-xr * xr * 18.);
  g += (df / dfl) * cos(xr * 22.) * ring * .9;

  float wd = smoothstep(.45, 1., m);                                   // nothing moves in the feathered edge
  vec2 off = vec2(g.x * pp / uR, g.y * pp * .5) * .0065;
  vec2 sv = iv + off * wd;
  float m2 = texture2D(uMask, sv).r;                                   // never pull deck or tile pixels into the water
  col = mix(base, texture2D(uTex, sv).rgb, smoothstep(.5, 1., m2) * wd);
  vec3 n = normalize(vec3(-g * 1.4, 1.));
  float spec = pow(max(dot(n, normalize(vec3(-.25, .5, .83))), 0.), 90.);
  col += vec3(1., .98, .92) * spec * .5 * wd / (1. + 1.4 * smoothstep(.15, .45, dv));                         // sun glints on the crests
  col += col * caustic1(P * 4.2 + g * .4, t) * .14 * wd * (.4 + .6 * (1. - iv.y));   // light on the pool floor
  }

  // under water
  if (under > 0.) {
    float e = smoothstep(.72, 1., dv);
    vec2 sway = vec2(sin(iv.y * 9. + t * .7), cos(iv.x * 7. - t * .6)) * .012;
    vec3 low = texture2D(uLow, iv + sway).rgb;                        // the photo, out of focus, swaying
    vec3 flr = texture2D(uTex, iv + sway * .5).rgb;                   // the mosaic floor, wavering
    float depth = 1. - vUv.y;
    vec3 deep = mix(vec3(.16, .56, .6), vec3(.015, .12, .16), smoothstep(-.1, 1.05, depth));
    vec3 uw = deep * (.42 + mix(low, flr, .32 * (1. - e)) * 1.25);
    vec2 sp = (vUv - vec2(.28, 1.2)) * vec2(uScr, 1.);
    float ang = atan(sp.x, -sp.y);
    float rays = noise(vec2(ang * 9., t * .22)) * noise(vec2(ang * 23. + 4., -t * .17));
    uw += vec3(.55, .86, .8) * pow(rays, 1.5) * smoothstep(1.4, .15, length(sp)) * .5;   // light shafts from above
    uw += vec3(.62, .92, .86) * caustic(vUv * vec2(uScr, 1.) * 3.2 + t * .05, t) * .16 * (.35 + .65 * smoothstep(.2, 1., vUv.y));
    uw = mix(uw, uw * 1.25 + vec3(.1, .16, .15), e);                  // brighter toward the surface
    // the surface line coming down: above it the page shows through, just under it a silvery band
    float yl = 1.1 - e * 1.24 + .018 * sin(vUv.x * 11. + t * 1.7) + .009 * sin(vUv.x * 27. - t * 2.6);
    float band = exp(-pow((yl - vUv.y) * 38., 2.)) * step(vUv.y, yl + .01) * e;
    uw += vec3(.92, .98, .96) * band * .55;
    col = mix(col, uw, under);
    col += vec3(.65, .9, .88) * smoothstep(.40, .46, dv) * (1. - smoothstep(.46, .55, dv)) * .16;   // the moment of entry
    alpha = 1. - smoothstep(yl - .005, yl + .005, vUv.y) * step(.0001, e);
  }
  gl_FragColor = vec4(col * alpha, alpha);
}`;async function d({root:r,canvas:d,img:f,lite:p}){let m=t(d,u,{dprCap:1,parallel:!0});if(!m)return null;let h,g,_;try{let t=f.currentSrc||f.src;if([h,g,_]=await Promise.all([n(t),e(t),e(`/woodland-preview/img/pool-loungers-water.png`),m.ready]),!await m.ready)return null;await Promise.all([h.decode?.(),g.decode?.(),_.decode?.()].filter(Boolean))}catch{return null}let v=g.naturalWidth/g.naturalHeight,y=()=>new Promise(e=>requestAnimationFrame(()=>setTimeout(e,0))),b=[m.texture(h)];h.close?.(),await y();let x=document.createElement(`canvas`);x.width=192,x.height=Math.round(192/v);let S=x.getContext(`2d`);S.imageSmoothingQuality=`high`,S.drawImage(g,0,0,x.width,x.height);let C=document.createElement(`canvas`);C.width=_.naturalWidth,C.height=_.naturalHeight;let w=C.getContext(`2d`,{willReadFrequently:!0});w.drawImage(_,0,0);let ee=w.getImageData(0,0,C.width,C.height).data,T=(e,t)=>{let n=Math.min(C.width-1,Math.max(0,Math.round(e*C.width))),r=Math.min(C.height-1,Math.max(0,Math.round((1-t)*C.height)));return ee[(r*C.width+n)*4]/255},E=[];for(let e=0;e<4e3&&E.length<240;e++){let e=Math.random(),t=Math.random();T(e,t)>.99&&E.push([e,t])}await y(),b.push(m.texture(_),m.texture(x)),b.forEach((e,t)=>m.bind(t,e)),m.i(`uTex`,0),m.i(`uMask`,1),m.i(`uLow`,2),m.f(`uR`,v),m.f(`uFocus`,o[0],o[1]);let D=e=>1+a*e,O=(e,t)=>[(e-.5)*v/D(t),Math.log(D(t))/(a*.5)],k=new Float32Array(40),A=0,j=0,te=performance.now(),M=()=>(performance.now()-te)/1e3,N=(e,t,n)=>{let[r,a]=O(e,t);k.set([r,a,M(),n],A*4),A=(A+1)%i,Y=performance.now()+2500},P=m.resize(),F=e=>{let t=d.getBoundingClientRect(),n=(e.clientX-t.left)/t.width,r=1-(e.clientY-t.top)/t.height,i=P[0]/P[1],a=i>v?[1,v/i]:[i/v,1],s=Math.min(1,Math.max(0,j/.5)),c=s*s*(3-2*s),l=1+1.9*c*c,u=(n-.5)*a[0]+.5,f=(r-.5)*a[1]+.5;return[o[0]+(u-o[0])/l,o[1]+(f-o[1])/l]},I=0,L=0,R=0,z=e=>{if(j>.4)return;let t=performance.now(),[n,r]=F(e),i=Math.hypot(n-L,r-R);t-I>90&&i>.004&&T(n,r)>.6&&(N(n,r,Math.min(1,.35+i*12)),I=t),L=n,R=r},B=e=>{if(j>.4)return;let[t,n]=F(e);T(t,n)>.6&&N(t,n,1.2)};r.addEventListener(`pointermove`,z,{passive:!0}),r.addEventListener(`pointerdown`,B,{passive:!0});let V=new ResizeObserver(()=>{P=m.resize()});V.observe(d);let H=!1,U=0,W=0,G=0,K=0,q=0,J=-1,Y=0,ne=0,X=m.dpr,Z=1,Q=e=>{if(U=0,!H)return;if(q&&(G+=e-q,K++,K===90&&(G/K>24&&X>.7&&(X*=.8,m.dpr=X*Z,P=m.resize()),G=0,K=0)),q=e,p){let e=j>c?s:j<l?1:Z;e!==Z&&(Z=e,m.dpr=X*Z,P=m.resize())}if(j!==J&&(Y=e+500),e>Y&&(ne^=1)){U=requestAnimationFrame(Q);return}J=j;let t=M();if(j<.3&&t-W>2.4+Math.random()*1.2&&E.length){let[e,n]=E[Math.random()*E.length|0],r=Y;N(e,n,.35+Math.random()*.15),Y=r,W=t}m.f(`uScr`,P[0]/P[1]),m.f(`uTime`,t),m.f(`uDive`,j),m.fv(`uRip[0]`,k),m.draw(),U=p&&j>=.999?0:requestAnimationFrame(Q)},$=new IntersectionObserver(([e])=>{H=e.isIntersecting,q=0,H&&!U&&(U=requestAnimationFrame(Q))},{rootMargin:`100px`});return $.observe(r),d.isConnected&&r.classList.add(`water-ready`),{drop:N,setDive:e=>{j=e,H&&!U&&(U=requestAnimationFrame(Q))},dispose:()=>{H=!1,U&&cancelAnimationFrame(U),U=0,$.disconnect(),V.disconnect(),r.removeEventListener(`pointermove`,z),r.removeEventListener(`pointerdown`,B),d.isConnected&&r.classList.remove(`water-ready`),m.gl.getExtension(`WEBGL_lose_context`)?.loseContext()}}}export{d as initWaterGL};