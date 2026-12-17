import{i as e,n as t,r as n,t as r}from"./gl-quad-DMAVH7gk.js";var i=10,a=-.55,o=[.64,.58],s=r+`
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
}`;async function c({root:r,canvas:c,img:l,lite:u}){let d=t(c,s,{dprCap:1,parallel:!0});if(!d)return null;let f,p,m;try{let t=l.currentSrc||l.src;if([f,p,m]=await Promise.all([n(t),e(t),e(`/woodland-preview/img/pool-loungers-water.png`),d.ready]),!await d.ready)return null;await Promise.all([f.decode?.(),p.decode?.(),m.decode?.()].filter(Boolean))}catch{return null}let h=p.naturalWidth/p.naturalHeight,g=()=>new Promise(e=>requestAnimationFrame(()=>setTimeout(e,0))),_=[d.texture(f)];f.close?.(),await g();let v=document.createElement(`canvas`);v.width=192,v.height=Math.round(192/h);let y=v.getContext(`2d`);y.imageSmoothingQuality=`high`,y.drawImage(p,0,0,v.width,v.height);let b=document.createElement(`canvas`);b.width=m.naturalWidth,b.height=m.naturalHeight;let x=b.getContext(`2d`,{willReadFrequently:!0});x.drawImage(m,0,0);let S=x.getImageData(0,0,b.width,b.height).data,C=(e,t)=>{let n=Math.min(b.width-1,Math.max(0,Math.round(e*b.width))),r=Math.min(b.height-1,Math.max(0,Math.round((1-t)*b.height)));return S[(r*b.width+n)*4]/255},w=[];for(let e=0;e<4e3&&w.length<240;e++){let e=Math.random(),t=Math.random();C(e,t)>.99&&w.push([e,t])}await g(),_.push(d.texture(m),d.texture(v)),_.forEach((e,t)=>d.bind(t,e)),d.i(`uTex`,0),d.i(`uMask`,1),d.i(`uLow`,2),d.f(`uR`,h),d.f(`uFocus`,o[0],o[1]);let T=e=>1+a*e,E=(e,t)=>[(e-.5)*h/T(t),Math.log(T(t))/(a*.5)],D=new Float32Array(40),O=0,k=0,A=performance.now(),j=()=>(performance.now()-A)/1e3,M=(e,t,n)=>{let[r,a]=E(e,t);D.set([r,a,j(),n],O*4),O=(O+1)%i,G=performance.now()+2500},N=d.resize(),P=e=>{let t=c.getBoundingClientRect(),n=(e.clientX-t.left)/t.width,r=1-(e.clientY-t.top)/t.height,i=N[0]/N[1],a=i>h?[1,h/i]:[i/h,1],s=Math.min(1,Math.max(0,k/.5)),l=s*s*(3-2*s),u=1+1.9*l*l,d=(n-.5)*a[0]+.5,f=(r-.5)*a[1]+.5;return[o[0]+(d-o[0])/u,o[1]+(f-o[1])/u]},F=0,I=0,L=0;r.addEventListener(`pointermove`,e=>{if(k>.4)return;let t=performance.now(),[n,r]=P(e),i=Math.hypot(n-I,r-L);t-F>90&&i>.004&&C(n,r)>.6&&(M(n,r,Math.min(1,.35+i*12)),F=t),I=n,L=r},{passive:!0}),r.addEventListener(`pointerdown`,e=>{if(k>.4)return;let[t,n]=P(e);C(t,n)>.6&&M(t,n,1.2)},{passive:!0}),new ResizeObserver(()=>{N=d.resize()}).observe(c);let R=!1,z=0,B=0,V=0,H=0,U=0,W=-1,G=0,K=0,q=e=>{if(z=0,!R)return;if(U&&(V+=e-U,H++,H===90&&(V/H>24&&d.dpr>.7&&(d.dpr*=.8,N=d.resize()),V=0,H=0)),U=e,k!==W&&(G=e+500),e>G&&(K^=1)){z=requestAnimationFrame(q);return}W=k;let t=j();if(k<.3&&t-B>2.4+Math.random()*1.2&&w.length){let[e,n]=w[Math.random()*w.length|0],r=G;M(e,n,.35+Math.random()*.15),G=r,B=t}d.f(`uScr`,N[0]/N[1]),d.f(`uTime`,t),d.f(`uDive`,k),d.fv(`uRip[0]`,D),d.draw(),z=requestAnimationFrame(q)};return new IntersectionObserver(([e])=>{R=e.isIntersecting,U=0,R&&!z&&(z=requestAnimationFrame(q))},{rootMargin:`100px`}).observe(r),r.classList.add(`water-ready`),{drop:M,setDive:e=>{k=e}}}export{c as initWaterGL};