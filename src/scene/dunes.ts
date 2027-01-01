/**
 * The dune field behind the hero, story and contact sections.
 *
 * A height map is baked once on the GPU: wind-blown dunes, plus the distance to the
 * outline of the word "أحمد" (public/scene/ahmed.png). Every frame then draws that one
 * terrain in three states, driven by scroll:
 *   drawing (contour lines on paper, inside the outline of Algeria) -> sand (sunlit, 3D) -> night (lit by lights).
 */

export type DunesOptions = {
  sdfUrl: string;
  countryUrl: string;
  hero: HTMLElement;
  story: HTMLElement;
  finale: HTMLElement;
  reducedMotion: boolean;
  onTone?: (tone: "drawing" | "sand" | "night") => void;
  /** The machine cannot keep up even at the lowest quality: show the still images instead. */
  onTooSlow?: () => void;
};

/** Quality steps, best first. `shadow` is the number of shadow samples per pixel. */
const TIERS = [
  { dpr: 1.5, shadow: 22 },
  { dpr: 1, shadow: 12 },
  { dpr: 0.7, shadow: 7 },
] as const;
const SLOW_MS = 40; // under 25 fps: step down. Kept above 33 ms, which battery savers use on purpose.
const HOPELESS_MS = 110; // under 9 fps: no step down would be enough
const IDLE_FRAME_MS = 31; // about 30 fps while nobody is scrolling or pointing
const REST_AFTER_MS = 12000; // then stop drawing until the next scroll or pointer move

/** True when WebGL is drawn by the processor, as on machines without a usable graphics card. */
function isSoftware(gl: WebGL2RenderingContext) {
  const info = gl.getExtension("WEBGL_debug_renderer_info");
  const name = String(gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER));
  return /swiftshader|llvmpipe|softpipe|software|basic render/i.test(name);
}

const SIZE = 10; // world units covered by the baked map

const NOISE = `
float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vnoise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);
 return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*vnoise(p);p=mat2(1.6,1.2,-1.2,1.6)*p+7.;a*=.5;}return s;}
`;

const BAKE_VS = `#version 300 es
void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(p*2.-1.,0,1);}`;

const BAKE_FS = `#version 300 es
precision highp float;uniform sampler2D uSdf;uniform vec2 uRes;out vec4 o;${NOISE}
float ridge(vec2 p){float n=vnoise(p);return 1.-abs(n*2.-1.);}
void main(){
 vec2 w=(gl_FragCoord.xy/uRes-.5)*${SIZE.toFixed(1)};
 // word is 3 units wide; the sdf image spans 1.8 x 1.35 word widths
 vec2 q=w/3.,b=vec2(.9,.675),c=clamp(q,-b,b);
 float d=texture(uSdf,vec2(c.x/1.8+.5,.5-c.y/1.35)).r*3.-length(q-c)*3.;
 vec2 warp=vec2(fbm(w*.55),fbm(w*.55+31.))*1.5;
 vec2 p=mat2(.92,.39,-.39,.92)*w;
 float r=ridge(p*vec2(.34,.78)+warp+3.);
 float r2=ridge(p*vec2(.8,1.7)+warp*1.4+19.);
 float h=pow(r,1.7)*.62+pow(r2,1.5)*.15*(.3+r)+fbm(w*.8)*.12;
 o=vec4(h,d,fbm(w*1.3+50.),fbm(w*.5+90.));
}`;

// Shared by the vertex and fragment stages so geometry and shading agree.
const SURFACE = `
uniform sampler2D uMap;uniform float uReveal;uniform vec3 uTouch;
float amp(float x){return smoothstep(0.,1.,(uReveal*5.2-(2.2-x))/1.4);}
float surface(vec2 w){
 vec4 m=texture(uMap,w/${SIZE.toFixed(1)}+.5);
 float d=m.g,out_=min(d,0.);
 float name=(d>0.?.07+.95*d:.07*exp(13.6*d))+.17*exp(out_*1.9);
 float open=smoothstep(.05,1.9,-d);
 float a=amp(w.x);
 vec2 t=w-uTouch.xy;
 return m.r*mix(.75,.05+.95*open,a)+name*a+uTouch.z*exp(-dot(t,t)*7.);
}`;

const VS = `#version 300 es
precision highp float;uniform mat4 uVP;uniform float uGrid,uLift;out vec3 vW;${SURFACE}
void main(){
 float n=uGrid+1.;vec2 g=vec2(mod(float(gl_VertexID),n),floor(float(gl_VertexID)/n))/uGrid;
 vec2 w=(g-.5)*${(SIZE * 0.98).toFixed(2)};
 vW=vec3(w,surface(w)*uLift);gl_Position=uVP*vec4(vW,1);
}`;

const FS = `#version 300 es
precision highp float;in vec3 vW;out vec4 o;
uniform vec3 uEye,uSun;uniform sampler2D uCountry;uniform float uBorder,uSand,uNight,uLights,uPx,uTime,uFog,uShadow;
${NOISE}${SURFACE}
const vec3 PAPER=vec3(.945,.953,.949),INK=vec3(.086,.118,.31);
float line(float h,float step_,float w){float f=h/step_;float g=max(fwidth(f),1e-5);
 float x=abs(fract(f-.5)-.5)/g;return (1.-smoothstep(w-.5,w+.6,x))*(1.-smoothstep(.35,.8,g));}
void main(){
 vec2 w=vW.xy;vec4 m=texture(uMap,w/${SIZE.toFixed(1)}+.5);
 float h=surface(w),d=m.g,a=amp(w.x);
 float e=.012;vec3 n=normalize(vec3(h-surface(w+vec2(e,0)),h-surface(w+vec2(0,e)),e));
 float dist=length(uEye-vW);
 float fog=smoothstep(uFog+.3,uFog+4.3,dist)*max(uSand,uNight);
 float inside=smoothstep(-.012,.012,d)*a;

 // 1. drawing
 float l1=line(h,.021,.5*uPx),l5=line(h,.105,1.05*uPx);
 vec2 cu=(w+vec2(.02,-.1))/${SIZE.toFixed(1)};
 float cs=(texture(uCountry,vec2(cu.x+.5,.5-cu.y)).r-.5)*.8;
 float inC=smoothstep(-.004,.004,cs);
 vec3 draw=mix(PAPER,vec3(1.),inC*.8*uBorder);
 draw=mix(draw,INK,max(l1*.5,l5*.9)*mix(1.,mix(.13,.85,inC),uBorder));
 float trace=step(fract(atan(w.x,w.y)/6.2832+.88),uReveal*1.02);
 draw=mix(draw,INK,(1.-smoothstep(1.3*uPx-.5,1.3*uPx+.6,abs(cs)/max(fwidth(cs),1e-5)))*uBorder*trace);
 draw=mix(draw,mix(INK*1.05,vec3(.62,.68,.92),max(l1*.45,l5*.9)),inside);

 // 2. sand
 vec3 col=draw;
 float front=uSand*1.5-(m.a*.55+length(w-vec2(1.4,.6))*.11);
 float s=smoothstep(.0,.016,front);
 if(s>.001||uNight>.001){
  float rip=sin((w.x*.35+w.y+m.b*1.1)*150.+m.a*40.)*smoothstep(5.5,1.5,dist)*.07;
  vec3 nn=normalize(n+vec3(rip*.35,rip,0.)*(1.-inside*.6));
  float dif=max(dot(nn,uSun),0.);
  float jit=hash(gl_FragCoord.xy)-.5;float sh=1.;vec2 dir=uSun.xy;float slope=uSun.z;
  for(int i=1;i<=22;i++){if(float(i)>uShadow)break;float k=(float(i)+jit)*22./uShadow;float t=k*.018+k*k*.0019;
   sh=min(sh,1.-smoothstep(-.004,.028,surface(w+dir*t)-(h+slope*t+.006)));}
  float grain=hash(floor(w*420.))*.05-.025;
  vec3 lit=mix(vec3(.90,.60,.33),vec3(1.,.82,.58),clamp(m.b*1.1+h*.4,0.,1.));
  vec3 shade=vec3(.34,.23,.33);
  vec3 sand=mix(shade*(.72+.45*n.z),lit*(.52+.85*dif),smoothstep(0.,.35,dif*sh))+grain;
  sand=mix(sand,vec3(.93,.80,.68),fog);
  col=mix(draw,sand,s);
  float edge=smoothstep(-.012,.008,front)*(1.-smoothstep(.008,.05,front));
  col=mix(col,INK,edge*.55*(1.-uNight));

  // 3. night
  if(uNight>.001){
   float moon=max(dot(nn,normalize(vec3(-.5,.3,.55))),0.);
   vec3 ng=vec3(.030,.040,.115)+vec3(.075,.10,.24)*moon*moon;
   ng+=INK*2.1*line(h,.068,.5*uPx)*.32*(1.-fog);
   float near=exp(-abs(d)*26.)*a;
   ng+=vec3(1.,.62,.26)*near*.95*uLights+vec3(1.,.5,.2)*inside*.10*uLights;
   float glow=0.;
   for(int k=0;k<2;k++){float sc=k==0?9.:19.;vec2 g=w*sc+float(k)*17.,id=floor(g);
    float r=hash(id),r2=hash(id+9.7);vec2 c=.25+.5*vec2(r2,hash(id+3.1));
    float dens=smoothstep(.42,.68,m.b)*.75+.10;
    float on=step(r,dens*(k==0?.75:.6))*smoothstep(r2*.8,r2*.8+.2,uLights);
    float q=length(fract(g)-c)/sc;float px=dist*.0011*uPx;float rad=max(.0055,px);
    glow+=on*(rad*rad)/(q*q+rad*rad)*(k==0?1.:.6)*(.8+.2*sin(uTime*1.3+r*60.))*smoothstep(.5/sc,.18/sc,q)*(1.-inside);}
   ng+=vec3(1.,.74,.42)*glow*1.25;
   ng=mix(ng,vec3(.13,.12,.27),fog);
   col=mix(col,ng,uNight);
  }
 }
 float edgeFade=smoothstep(4.2,4.85,max(abs(w.x),abs(w.y)));
 col=mix(col,mix(PAPER,mix(vec3(.93,.80,.68),vec3(.13,.12,.27),uNight),max(uSand,uNight)),edgeFade);
 o=vec4(col,1);
}`;

const SKY_FS = `#version 300 es
precision highp float;uniform vec2 uRes;uniform float uSand,uNight,uHorizon,uTime;out vec4 o;${NOISE}
void main(){
 vec2 uv=gl_FragCoord.xy/uRes;float y=clamp((uv.y-uHorizon+.13)/max(1.13-uHorizon,.2),0.,1.);
 vec3 day=mix(vec3(.93,.80,.68),vec3(.55,.68,.86),pow(y,.7));
 vec3 ni=mix(vec3(.13,.12,.27),vec3(.018,.026,.085),pow(y,.55));
 vec2 g=gl_FragCoord.xy/uRes.y*90.,id=floor(g);float r=hash(id);
 vec2 c=.2+.6*vec2(hash(id+2.),hash(id+5.));
 float st=step(.86,r)*smoothstep(.11,.0,length(fract(g)-c))*(.45+.55*hash(id+8.))*(.75+.25*sin(uTime+r*90.));
 ni+=vec3(.85,.9,1.)*st*smoothstep(.05,.4,y);
 vec3 col=mix(vec3(.945,.953,.949),day,smoothstep(0.,.5,uSand));
 o=vec4(mix(col,ni,uNight),1);
}`;

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (a: number, b: number, v: number) => {
  const t = clamp((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

function program(gl: WebGL2RenderingContext, vs: string, fs: string) {
  const p = gl.createProgram()!;
  for (const [type, src] of [
    [gl.VERTEX_SHADER, vs],
    [gl.FRAGMENT_SHADER, fs],
  ] as const) {
    const s = gl.createShader(type)!;
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) ?? "shader");
    gl.attachShader(p, s);
  }
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p) ?? "link");
  const cache: Record<string, WebGLUniformLocation | null> = {};
  return { p, u: (n: string) => (n in cache ? cache[n] : (cache[n] = gl.getUniformLocation(p, n))) };
}

async function loadSdf(url: string) {
  const img = new Image();
  img.src = url;
  await img.decode();
  const c = document.createElement("canvas");
  c.width = img.naturalWidth;
  c.height = img.naturalHeight;
  const ctx = c.getContext("2d", { willReadFrequently: true })!;
  ctx.drawImage(img, 0, 0);
  const px = ctx.getImageData(0, 0, c.width, c.height).data;
  const out = new Float32Array(c.width * c.height);
  // 16-bit distance split over red (high) and green (low)
  for (let i = 0; i < out.length; i++) out[i] = ((px[i * 4] * 256 + px[i * 4 + 1]) / 65535) * 1.1 - 0.9;
  return { data: out, w: c.width, h: c.height };
}

type V3 = [number, number, number];
const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

/** Orbit camera. Elevation 90° looks straight down with north up, with no gimbal flip. */
function camera(target: V3, dist: number, el: number, az: number, fov: number, aspect: number) {
  const ce = Math.cos(el), se = Math.sin(el), ca = Math.cos(az), sa = Math.sin(az);
  const back: V3 = [sa * ce, -ca * ce, se];
  const up: V3 = [-sa * se, ca * se, ce];
  const right = cross(up, back);
  const eye: V3 = [target[0] + back[0] * dist, target[1] + back[1] * dist, target[2] + back[2] * dist];
  const f = 1 / Math.tan(fov / 2), n = 0.05, r = 30;
  const A = (r + n) / (n - r), B = (2 * r * n) / (n - r);
  const row = (v: V3) => [v[0], v[1], v[2], -dot(v, eye)];
  const X = row(right).map((v) => (v * f) / aspect), Y = row(up).map((v) => v * f), Z = row(back);
  const vp = new Float32Array(16);
  for (let c = 0; c < 4; c++) {
    vp[c * 4] = X[c];
    vp[c * 4 + 1] = Y[c];
    vp[c * 4 + 2] = Z[c] * A + (c === 3 ? B : 0);
    vp[c * 4 + 3] = -Z[c];
  }
  // where the horizon sits on screen, 0 (bottom) to 1 (top)
  const horizon = clamp(0.5 + (Math.tan(Math.min(el, 1.5)) * f) / 2, 0, 2);
  return { vp, eye, right, up, back, f, horizon };
}

export async function mountDunes(canvas: HTMLCanvasElement, opts: DunesOptions): Promise<() => void> {
  const gl = canvas.getContext("webgl2", { antialias: true, alpha: true, powerPreference: "high-performance" });
  if (!gl || !gl.getExtension("EXT_color_buffer_float")) throw new Error("WebGL2 float targets unavailable");
  if (isSoftware(gl)) throw new Error("No graphics card");
  gl.getExtension("OES_texture_float_linear");

  const small = Math.min(innerWidth, innerHeight) < 600;
  const grid = small ? 180 : 260;
  const res = small ? 1024 : 2048;
  const memory = (navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 8;
  let tier = (navigator.hardwareConcurrency || 8) <= 4 || memory <= 4 ? 1 : 0;

  const sdf = await loadSdf(opts.sdfUrl);
  const sdfTex = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, sdfTex);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.R16F, sdf.w, sdf.h, 0, gl.RED, gl.FLOAT, sdf.data);
  for (const [k, v] of [
    [gl.TEXTURE_MIN_FILTER, gl.LINEAR],
    [gl.TEXTURE_MAG_FILTER, gl.LINEAR],
    [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],
    [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
  ]) gl.texParameteri(gl.TEXTURE_2D, k, v);

  const countryImg = new Image();
  countryImg.src = opts.countryUrl;
  await countryImg.decode();
  const country = gl.createTexture();
  gl.activeTexture(gl.TEXTURE1);
  gl.bindTexture(gl.TEXTURE_2D, country);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, countryImg);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.activeTexture(gl.TEXTURE0);

  const vao = gl.createVertexArray();
  gl.bindVertexArray(vao);

  // bake
  const bake = program(gl, BAKE_VS, BAKE_FS);
  const map = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, map);
  gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA16F, res, res);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  const fb = gl.createFramebuffer();
  gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, map, 0);
  gl.viewport(0, 0, res, res);
  gl.useProgram(bake.p);
  gl.bindTexture(gl.TEXTURE_2D, sdfTex);
  gl.uniform2f(bake.u("uRes"), res, res);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  gl.deleteFramebuffer(fb);
  gl.bindTexture(gl.TEXTURE_2D, map);

  // mesh: positions come from gl_VertexID, so only indices are needed
  const n = grid + 1;
  const idx = new Uint32Array(grid * grid * 6);
  for (let y = 0, k = 0; y < grid; y++)
    for (let x = 0; x < grid; x++) {
      const i = y * n + x;
      idx.set([i, i + 1, i + n, i + 1, i + n + 1, i + n], k);
      k += 6;
    }
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, idx, gl.STATIC_DRAW);

  const land = program(gl, VS, FS);
  const sky = program(gl, BAKE_VS, SKY_FS);

  let raf = 0, last = 0, start = 0, dead = false;
  let active = performance.now(); // last scroll, resize or pointer move
  let ticked = 0, skip = 12; // the first frames also pay for page load and shader setup
  let ticks: number[] = [];
  let reveal = opts.reducedMotion ? 1 : 0;
  let shown = 0; // eased scroll position
  const pointer = { x: 0, y: 0, at: -1e9 };
  const touch = { x: 1.6, y: 0.4, z: 0 };
  let sunAz = 2.5;
  let tone = "";

  const resize = () => {
    const dpr = Math.min(devicePixelRatio || 1, TIERS[tier].dpr);
    const w = Math.round(canvas.clientWidth * dpr), h = Math.round(canvas.clientHeight * dpr);
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
  };

  // Scroll is keyed to the text plates, so words and landscape agree at every screen size.
  const plates = [...opts.story.querySelectorAll<HTMLElement>(".plate")];
  const KEYS = [0.16, 0.6, 1];
  function progress(vh: number) {
    let y0 = 0, p0 = 0;
    for (let i = 0; i < plates.length; i++) {
      const r = plates[i].getBoundingClientRect();
      const y = r.top + scrollY + r.height / 2 - vh * (innerWidth < 720 ? 0.7 : 0.58);
      if (scrollY < y) return lerp(p0, KEYS[i], clamp((scrollY - y0) / (y - y0)));
      y0 = y;
      p0 = KEYS[i];
    }
    return 1;
  }

  /** Watches the time between screen refreshes and lowers the quality when they come late. */
  function keepsUp(now: number) {
    const ms = ticked ? Math.min(700, now - ticked) : 0;
    ticked = now;
    if (!ms || document.hidden) return true;
    if (skip > 0) {
      skip--;
      return true;
    }
    ticks.push(ms);
    if (ticks.length < 30 && (ticks.length < 6 || ticks.reduce((a, b) => a + b, 0) < 1200)) return true;
    const median = ticks.sort((a, b) => a - b)[ticks.length >> 1];
    ticks = [];
    if (median < SLOW_MS) return true;
    if (median > HOPELESS_MS || tier === TIERS.length - 1) return false;
    tier++;
    skip = 4;
    return true;
  }

  function frame(now: number) {
    raf = 0;
    if (dead || !gl) return;
    if (!opts.reducedMotion) {
      if (!keepsUp(now)) {
        dead = true;
        opts.onTooSlow?.();
        return;
      }
      const idle = now - active;
      if (reveal >= 1 && idle > REST_AFTER_MS) {
        ticked = 0;
        return; // at rest: the last picture stays on screen
      }
      if (reveal >= 1 && idle > 1500 && now - last < IDLE_FRAME_MS - 4) return next();
    }
    const dt = Math.min(0.05, (now - last) / 1000 || 0.016);
    last = now;
    start ||= now;
    const vh = innerHeight;
    const story = opts.story.getBoundingClientRect();
    const finale = opts.finale.getBoundingClientRect();
    const inStory = story.bottom > 0;
    const inFinale = finale.top < vh && finale.bottom > 0;
    if (!inStory && !inFinale) {
      ticked = 0;
      return; // covered by opaque sections: stop drawing
    }

    // 0 at the top of the page, 1 when the last story step is centred
    const goal = inFinale ? 1 : progress(vh);
    const k = opts.reducedMotion || inFinale ? 1 : 1 - Math.exp(-dt * 7);
    shown = lerp(shown, goal, k);
    if (Math.abs(shown - goal) < 0.0004) shown = goal;

    if (reveal < 1) reveal = Math.min(1, (now - start) / 3600);
    const rv = 1 - Math.pow(1 - reveal, 2.2);

    const aspect = canvas.clientWidth / canvas.clientHeight;
    const tall = clamp((1.25 - aspect) / 0.75);
    const tilt = inFinale ? 1 : smooth(0.2, 0.66, shown);
    const sand = inFinale ? 1 : smooth(0.24, 0.52, shown);
    const night = inFinale ? 1 : smooth(0.66, 0.84, shown);
    const lights = inFinale ? 1 : smooth(0.74, 0.98, shown);

    const fov = lerp(0.72, 0.92, tilt);
    const seen = lerp(Math.max(5.4, 5.3 * aspect), 4.8, tall); // world width visible from above
    const top = seen / aspect / (2 * Math.tan(fov / 2));
    const el = lerp(Math.PI / 2, lerp(0.4, 0.52, tall), tilt);
    const az = Math.sin(tilt * Math.PI) * 0.3 + lerp(0, -0.12, tilt) + (inFinale ? 0.42 : 0);
    const dist = lerp(top * (1 - 0.03 * smooth(0, 0.2, shown)), lerp(3.9, 6.5, tall), tilt);
    const offset = lerp(3.02 - seen / aspect / 2, 2.85 - (seen / aspect) * 0.4, tall); // coast just under the header
    // keep the word clear of the plate: left plate, right plate, left plate
    const wide = 1 - tall;
    const pan = inFinale
      ? 0
      : wide * (-1.35 * smooth(0.02, 0.15, shown) + 2.1 * smooth(0.3, 0.56, shown) - 1.55 * smooth(0.68, 0.94, shown));
    const target: V3 = [pan, lerp(offset, lerp(inFinale ? -0.5 : 0.35, -0.85, tall), tilt), lerp(0, 0.1, tilt)];
    const cam = camera(target, dist, el, az, fov, aspect);

    // pointer -> ground
    const live = now - pointer.at < 2600;
    let gx: number, gy: number;
    if (live) {
      const sx = ((pointer.x / canvas.clientWidth) * 2 - 1) * (aspect / cam.f);
      const sy = (1 - (pointer.y / canvas.clientHeight) * 2) / cam.f;
      const ray: V3 = [0, 1, 2].map((i) => cam.right[i] * sx + cam.up[i] * sy - cam.back[i]) as V3;
      const t = ray[2] < -0.02 ? -(cam.eye[2] - 0.15) / ray[2] : 0;
      gx = cam.eye[0] + ray[0] * t;
      gy = cam.eye[1] + ray[1] * t;
    } else {
      const s = (now - start) / 1000; // a slow wandering gust when nobody is touching it
      gx = Math.sin(s * 0.31) * 2.1;
      gy = Math.sin(s * 0.47 + 1) * 0.9 - 0.1;
    }
    const ease = 1 - Math.exp(-dt * (live ? 7 : 1.2));
    if (!opts.reducedMotion) {
      touch.x = lerp(touch.x, clamp(gx, -4.5, 4.5), ease);
      touch.y = lerp(touch.y, clamp(gy, -4.5, 4.5), ease);
      touch.z = lerp(touch.z, (live ? 0.2 : 0.13) * rv * (1 - 0.6 * tilt), 0.06);
      const want = live ? 2.5 + (pointer.x / canvas.clientWidth - 0.5) * 1.9 : 2.5;
      sunAz = lerp(sunAz, want, 1 - Math.exp(-dt * 3));
    }

    const sunEl = lerp(0.52, 0.4, smooth(0.4, 0.6, shown));
    const cs = Math.cos(sunEl);

    resize();
    const px = canvas.width / canvas.clientWidth;
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clear(gl.DEPTH_BUFFER_BIT);
    const time = opts.reducedMotion ? 0 : (now - start) / 1000;

    gl.disable(gl.DEPTH_TEST);
    gl.useProgram(sky.p);
    gl.uniform2f(sky.u("uRes"), canvas.width, canvas.height);
    gl.uniform1f(sky.u("uSand"), sand);
    gl.uniform1f(sky.u("uNight"), night);
    gl.uniform1f(sky.u("uHorizon"), cam.horizon);
    gl.uniform1f(sky.u("uTime"), time);
    gl.drawArrays(gl.TRIANGLES, 0, 3);

    gl.enable(gl.DEPTH_TEST);
    gl.useProgram(land.p);
    gl.uniformMatrix4fv(land.u("uVP"), false, cam.vp);
    gl.uniform1f(land.u("uGrid"), grid);
    gl.uniform1f(land.u("uReveal"), rv);
    gl.uniform3f(land.u("uTouch"), touch.x, touch.y, touch.z);
    gl.uniform3f(land.u("uEye"), ...cam.eye);
    gl.uniform3f(land.u("uSun"), Math.cos(sunAz) * cs, Math.sin(sunAz) * cs, Math.sin(sunEl));
    gl.uniform1f(land.u("uSand"), sand);
    gl.uniform1f(land.u("uNight"), night);
    gl.uniform1f(land.u("uLights"), lights);
    gl.uniform1f(land.u("uPx"), px);
    gl.uniform1f(land.u("uShadow"), TIERS[tier].shadow);
    gl.uniform1f(land.u("uTime"), time);
    gl.uniform1i(land.u("uMap"), 0);
    gl.uniform1i(land.u("uCountry"), 1);
    // The outline belongs to the map only: it is gone before the sand arrives.
    gl.uniform1f(land.u("uBorder"), inFinale ? 0 : 1 - smooth(0.17, 0.27, shown));
    gl.uniform1f(land.u("uLift"), inFinale ? 1 : smooth(0.16, 0.34, shown));
    gl.uniform1f(land.u("uFog"), lerp(3.9, dist, tilt));
    gl.drawElements(gl.TRIANGLES, idx.length, gl.UNSIGNED_INT, 0);

    const nextTone = night > 0.45 ? "night" : sand > 0.3 ? "sand" : "drawing";
    if (nextTone !== tone) opts.onTone?.((tone = nextTone) as "drawing" | "sand" | "night");

    if (!opts.reducedMotion) next();
  }
  const next = () => {
    if (!raf && !dead && !document.hidden) raf = requestAnimationFrame(frame);
  };
  const request = () => {
    active = performance.now();
    if (!raf) ticked = 0; // the pause was not a slow frame
    next();
  };
  const onMove = (e: PointerEvent) => {
    pointer.x = e.clientX;
    pointer.y = e.clientY;
    pointer.at = performance.now();
    if (!opts.reducedMotion) request();
  };
  const onLost = (e: Event) => {
    e.preventDefault();
    dead = true;
    document.documentElement.classList.remove("gl");
  };

  addEventListener("scroll", request, { passive: true });
  addEventListener("resize", request);
  addEventListener("pointermove", onMove, { passive: true });
  document.addEventListener("visibilitychange", request);
  canvas.addEventListener("webglcontextlost", onLost);
  request();

  return () => {
    dead = true;
    cancelAnimationFrame(raf);
    removeEventListener("scroll", request);
    removeEventListener("resize", request);
    removeEventListener("pointermove", onMove);
    document.removeEventListener("visibilitychange", request);
    canvas.removeEventListener("webglcontextlost", onLost);
  };
}
