/**
 * Algeria, behind the hero, story and contact sections.
 *
 * The relief, coastline, border, towns and main roads are real (see README for sources),
 * with height exaggerated. The word "أحمد" is raised out of the Sahara as dunes.
 * Everything is baked once on the GPU into two maps; each frame then draws the same
 * terrain in one of three states, driven by scroll:
 *   drawing (a contour map) -> relief (sea, Tell, high plateaus, Sahara) -> night (its towns).
 */

export type DunesOptions = {
  /** Folder holding ahmed.png, algeria-relief.png and algeria-mask.png */
  assets: string;
  places: HTMLElement | null;
  hero: HTMLElement;
  story: HTMLElement;
  finale: HTMLElement;
  reducedMotion: boolean;
  onTone?: (tone: "drawing" | "sand" | "night") => void;
};

const SIZE = 10; // world units covered by the baked maps
// Map projection used when the images were made
const LON0 = 1.6, LAT0 = 29, KY = 0.27, KX = KY * Math.cos((28.5 * Math.PI) / 180);
export const project = (lon: number, lat: number) => [(lon - LON0) * KX, (lat - LAT0) * KY] as const;
const AZZABA = project(7.11, 36.74);

const NOISE = `
float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vnoise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);
 return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*vnoise(p);p=mat2(1.6,1.2,-1.2,1.6)*p+7.;a*=.5;}return s;}
`;

const BAKE_VS = `#version 300 es
void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(p*2.-1.,0,1);}`;

const BAKE_FS = `#version 300 es
precision highp float;uniform sampler2D uSdf,uRelief,uMask;uniform vec2 uRes;
layout(location=0) out vec4 o0;layout(location=1) out vec4 o1;${NOISE}
float ridge(vec2 p){float n=vnoise(p);return 1.-abs(n*2.-1.);}
float km(ivec2 p){vec4 t=texelFetch(uRelief,clamp(p,ivec2(0),ivec2(319)),0);return (t.r*65280.+t.g*255.)/65535.*3.6;}
vec4 cub(float t){vec4 n=vec4(1.,2.,3.,4.)-t;vec4 s=n*n*n;float x=s.x,y=s.y-4.*s.x,z=s.z-4.*s.y+6.*s.x;return vec4(x,y,z,6.-x-y-z)/6.;}
float elevation(vec2 uv){vec2 p=uv*320.-.5,f=fract(p);ivec2 b=ivec2(floor(p));vec4 cx=cub(f.x),cy=cub(f.y);float s=0.;
 for(int j=0;j<4;j++)for(int i=0;i<4;i++)s+=km(b+ivec2(i-1,j-1))*cx[i]*cy[j];return s;}
float blob(vec2 w,vec2 c,vec2 r){vec2 d=(w-c)/r;return exp(-dot(d,d));}
void main(){
 vec2 uv=gl_FragCoord.xy/uRes,w=(uv-.5)*${SIZE.toFixed(1)};vec2 im=vec2(uv.x,1.-uv.y);
 // the word is 3 units wide; its image spans 1.8 x 1.35 word widths
 vec2 q=(w-vec2(.02,-.1))/3.,b=vec2(.9,.675),c=clamp(q,-b,b);
 float d=texture(uSdf,vec2(c.x/1.8+.5,.5-c.y/1.35)).r*3.-length(q-c)*3.;
 vec4 mk=texture(uMask,im);float cs=(mk.r-.5)*.8,ls=(mk.g-.5)*.8;
 float E=max(elevation(im),0.),green=texture(uRelief,im).b;
 float inC=smoothstep(-.005,.007,cs),land=smoothstep(-.01,.012,ls);
 // relief too fine for the elevation grid: ridges where it is high, sand seas where they really are
 vec2 wp=vec2(fbm(w*2.2),fbm(w*2.2+31.));
 float rock=smoothstep(.45,1.5,E);
 float rg=pow(ridge(w*vec2(5.,8.)+wp*3.),1.4)*.6+pow(ridge(w*vec2(13.,19.)+wp*5.),1.5)*.4;
 float ergs=clamp(blob(w,vec2(1.45,.55),vec2(.55,.55))+blob(w,vec2(-.4,.42),vec2(.6,.24))+blob(w,vec2(-1.05,-.85),vec2(.75,.5))+blob(w,vec2(-1.75,-.5),vec2(.45,.3)),0.,1.);
 vec2 dp=mat2(.92,.39,-.39,.92)*w;
 float du=pow(ridge(dp*vec2(1.6,4.6)+wp*1.8+3.),1.6)*.7+pow(ridge(dp*vec2(4.,10.)+wp*3.+19.),1.6)*.3;
 float h=.055*smoothstep(-.045,.0,cs)+land*(E*mix(.05,.115,inC)+(rg-.35)*.085*rock*mix(.35,1.,inC)+.012);
 h+=inC*(du*.10*ergs+(du*.022+fbm(w*3.)*.03)*(1.-green));
 h+=inC*green*(1.-rock)*fbm(w*7.)*.03;
 o0=vec4(h,d,fbm(w*2.6+50.),green);
 o1=vec4(cs,ls,mk.b,E);
}`;

// Shared by the vertex and fragment stages so geometry and shading agree.
const SURFACE = `
uniform sampler2D uMap,uGeo;uniform float uReveal;uniform vec3 uTouch;
float amp(float x){return smoothstep(0.,1.,(uReveal*5.2-(2.2-x))/1.4);}
float surface(vec2 w){
 vec4 m=texture(uMap,w/${SIZE.toFixed(1)}+.5);
 float d=m.g;
 float name=(d>0.?.05+.95*d:.05*exp(19.*d))+.05*exp(min(d,0.)*4.5);
 float open=smoothstep(.02,.42,-d);
 vec2 t=w-uTouch.xy;
 return mix(m.r,mix(.105,m.r,open)+name,amp(w.x))+uTouch.z*exp(-dot(t,t)*16.);
}`;

const VS = `#version 300 es
precision highp float;uniform mat4 uVP;uniform float uGrid;out vec3 vW;${SURFACE}
void main(){
 float n=uGrid+1.;vec2 g=vec2(mod(float(gl_VertexID),n),floor(float(gl_VertexID)/n))/uGrid;
 vec2 w=(g-.5)*${(SIZE * 0.98).toFixed(2)};
 vW=vec3(w,surface(w));gl_Position=uVP*vec4(vW,1);
}`;

const FS = `#version 300 es
precision highp float;in vec3 vW;out vec4 o;
uniform vec3 uEye,uSun;uniform vec2 uHome;uniform float uSand,uNight,uLights,uPx,uTime,uFog;
${NOISE}${SURFACE}
const vec3 PAPER=vec3(.945,.953,.949),INK=vec3(.086,.118,.31),HAZE=vec3(.90,.87,.82),DUSK=vec3(.035,.042,.115);
float line(float h,float step_,float w){float f=h/step_;float g=max(fwidth(f),1e-5);
 float x=abs(fract(f-.5)-.5)/g;return (1.-smoothstep(w-.5,w+.6,x))*(1.-smoothstep(.35,.8,g));}
float edge(float d,float w){return 1.-smoothstep(w-.5,w+.6,abs(d)/max(fwidth(d),1e-5));}
void main(){
 vec2 w=vW.xy;vec2 uv=w/${SIZE.toFixed(1)}+.5;vec4 m=texture(uMap,uv),q=texture(uGeo,uv);
 float h=surface(w),d=m.g,a=amp(w.x),cs=q.r,ls=q.g,km=q.a,green=m.a;
 float e=.008;vec3 n=normalize(vec3(h-surface(w+vec2(e,0)),h-surface(w+vec2(0,e)),e));
 float dist=length(uEye-vW);
 float fog=smoothstep(uFog+1.6,uFog+6.2,dist)*max(uSand,uNight);
 float inside=smoothstep(-.012,.012,d)*a;
 float inC=smoothstep(-.004,.004,cs),land=smoothstep(-.004,.004,ls);

 // 1. a contour map: the country inked, its neighbours faint, the sea ruled along the coast
 float l1=line(h,.0125,.5*uPx),l5=line(h,.0625,1.*uPx);
 float ink=max(l1*.42,l5*.8)*mix(.22,1.,inC)*land;
 ink=max(ink,line(ls,.052,.5*uPx)*(1.-land)*.6*smoothstep(-.38,-.02,ls));
 vec3 draw=mix(PAPER,vec3(1.),inC*.75);
 draw=mix(draw,INK,ink);
 draw=mix(draw,INK,max(edge(cs-.008,1.4*uPx),edge(ls,.8*uPx)*.7));
 draw=mix(draw,mix(INK*1.05,vec3(.62,.68,.92),max(l1*.18,l5*.5)),inside);

 // 2. relief in its own colours
 vec3 col=draw;
 float front=uSand*2.45-.02-(m.b*.3+(5.-w.y)*.2);
 float s=smoothstep(.0,.016,front);
 if(s>.001||uNight>.001){
  float desert=inC*(1.-green);
  float near=smoothstep(6.,2.,dist);
  float rip=sin((w.x*.35+w.y+m.b*.6)*230.+m.b*40.)*near*.06*desert*(1.-smoothstep(.8,1.3,km));
  vec3 nn=normalize(n+vec3(rip*.35,rip,0.)*(1.-inside*.6));
  if(land<.5){vec2 p=w*26.+uTime*.25;nn=normalize(vec3(vnoise(p)-.5,vnoise(p+40.)-.5,7.));}
  float jit=hash(gl_FragCoord.xy)-.5,sh=1.;vec2 dir=uSun.xy;float slope=uSun.z;
  if(land>.01)for(int i=1;i<=20;i++){float k=float(i)+jit;float t=k*.011+k*k*.0011;
   sh=min(sh,1.-smoothstep(-.003,.018,surface(w+dir*t)-(h+slope*t+.004)));}
  float dif=max(dot(nn,uSun),0.);
  float grain=hash(floor(w*420.))*.05-.025;
  vec3 sand=mix(vec3(.88,.58,.32),vec3(1.,.80,.55),clamp(m.b*1.1+h*.5,0.,1.));
  vec3 steppe=mix(vec3(.74,.63,.36),vec3(.66,.58,.34),m.b);
  vec3 wood=mix(vec3(.38,.53,.24),vec3(.19,.36,.19),smoothstep(.2,1.1,km+m.b*.6));
  vec3 alb=mix(sand,steppe,smoothstep(.02,.35,green));
  alb=mix(alb,wood,smoothstep(.38,.8,green+(m.b-.4)*.5));
  alb=mix(alb,vec3(.50,.31,.24),smoothstep(.85,1.45,km)*(1.-smoothstep(.1,.4,green))*(1.-smoothstep(-.3,-.05,d)*a));
  alb=mix(vec3(.80,.77,.71),alb,inC);
  vec3 lit=alb*(.55+.80*dif);
  vec3 shade=alb*vec3(.40,.32,.44)*(.8+.35*n.z);
  vec3 land_=mix(shade,lit,smoothstep(0.,.35,dif*sh))+grain*desert;
  vec3 sea=mix(vec3(.10,.36,.55),vec3(.22,.62,.70),smoothstep(-.13,.0,ls));
  vec3 view=normalize(uEye-vW);
  sea+=vec3(1.,.93,.8)*pow(max(dot(reflect(-uSun,nn),view),0.),70.)*.7;
  sea=mix(sea,vec3(.72,.80,.86),pow(1.-max(view.z,0.),4.)*.5);
  sea=mix(sea,vec3(.93,.97,.96),edge(ls,1.1*uPx)*.7);
  vec3 real=mix(mix(sea,land_,land),HAZE,fog);
  col=mix(draw,real,s);
  float ed=smoothstep(-.012,.008,front)*(1.-smoothstep(.008,.05,front));
  col=mix(col,INK,ed*.5*(1.-uNight));

  // 3. night: only its towns and roads are lit
  if(uNight>.001){
   float moon=max(dot(nn,normalize(vec3(-.5,.3,.55))),0.);
   vec3 ng=mix(vec3(.018,.024,.07),vec3(.030,.042,.125),inC)+vec3(.075,.10,.24)*moon*moon*mix(.35,1.,inC);
   if(land<.5)ng=vec3(.010,.018,.060)+vec3(.20,.26,.42)*pow(max(dot(reflect(-normalize(vec3(-.25,.75,.45)),nn),view),0.),40.)*.16;
   ng+=INK*2.1*line(h,.025,.5*uPx)*.30*inC;
   ng+=vec3(.34,.46,1.)*(exp(-abs(cs)*75.)*.30+edge(cs,.8*uPx)*.55);
   float nr=exp(-abs(d)*30.)*a;
   ng+=vec3(1.,.62,.26)*nr*.9*uLights+vec3(1.,.5,.2)*inside*.12*uLights;
   float glow=0.,dn=q.b;
   for(int k=0;k<2;k++){float sc=k==0?22.:47.;vec2 g=w*sc+float(k)*17.,id=floor(g);
    float r=hash(id),r2=hash(id+9.7);vec2 c=.25+.5*vec2(r2,hash(id+3.1));
    float on=step(r,dn*1.5+green*.10*inC+.006*inC)*smoothstep(r2*.8,r2*.8+.2,uLights);
    float qd=length(fract(g)-c)/sc;float rad=max(k==0?.0042:.0028,dist*.0009*uPx);
    glow+=on*(rad*rad)/(qd*qd+rad*rad)*(k==0?1.:.8)*(.8+.2*sin(uTime*1.3+r*60.))*smoothstep(.5/sc,.16/sc,qd);}
   ng+=vec3(1.,.74,.42)*(glow*1.25+dn*dn*.55*uLights)*inC*(1.-inside);
   float hm=length(w-uHome);
   ng+=vec3(1.,.93,.78)*uLights*(exp(-hm*hm*2600.)*1.6+exp(-hm*26.)*.35+edge(hm-.05-.045*fract(uTime*.4),.9*uPx)*.8*(1.-fract(uTime*.4)));
   col=mix(col,mix(ng,DUSK,fog),uNight);
  }
 }
 float rim=smoothstep(4.2,4.85,max(abs(w.x),abs(w.y)));
 col=mix(col,mix(PAPER,mix(HAZE,DUSK,uNight),max(uSand,uNight)),rim);
 o=vec4(col,1);
}`;

const SKY_FS = `#version 300 es
precision highp float;uniform vec2 uRes;uniform float uSand,uNight,uHorizon,uTime;out vec4 o;${NOISE}
void main(){
 vec2 uv=gl_FragCoord.xy/uRes;float y=clamp((uv.y-uHorizon+.13)/max(1.13-uHorizon,.2),0.,1.);
 vec3 day=mix(vec3(.90,.87,.82),vec3(.50,.68,.88),pow(y,.7));
 vec3 ni=mix(vec3(.035,.042,.115),vec3(.018,.026,.085),pow(y,.55));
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
  gl.getExtension("OES_texture_float_linear");

  const small = Math.min(innerWidth, innerHeight) < 600;
  const grid = small ? 380 : 640;
  const res = small ? 1024 : 2048;

  const picture = async (name: string) => {
    const img = new Image();
    img.src = opts.assets + name;
    await img.decode();
    return img;
  };
  const [sdf, reliefImg, maskImg] = await Promise.all([
    loadSdf(opts.assets + "ahmed.png"),
    picture("algeria-relief.png"),
    picture("algeria-mask.png"),
  ]);
  gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
  const imageTexture = (img: HTMLImageElement) => {
    const t = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, img);
    clampLinear();
    return t;
  };
  const clampLinear = () => {
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  };
  const sdfTex = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, sdfTex);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.R16F, sdf.w, sdf.h, 0, gl.RED, gl.FLOAT, sdf.data);
  clampLinear();
  const reliefTex = imageTexture(reliefImg);
  const maskTex = imageTexture(maskImg);

  const vao = gl.createVertexArray();
  gl.bindVertexArray(vao);

  // bake
  const bake = program(gl, BAKE_VS, BAKE_FS);
  const target = () => {
    const t = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA16F, res, res);
    clampLinear();
    return t;
  };
  const map = target(), geo = target();
  const fb = gl.createFramebuffer();
  gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, map, 0);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT1, gl.TEXTURE_2D, geo, 0);
  gl.drawBuffers([gl.COLOR_ATTACHMENT0, gl.COLOR_ATTACHMENT1]);
  gl.viewport(0, 0, res, res);
  gl.useProgram(bake.p);
  [sdfTex, reliefTex, maskTex].forEach((t, i) => {
    gl.activeTexture(gl.TEXTURE0 + i);
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.uniform1i(bake.u(["uSdf", "uRelief", "uMask"][i]), i);
  });
  gl.uniform2f(bake.u("uRes"), res, res);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  gl.deleteFramebuffer(fb);
  gl.activeTexture(gl.TEXTURE1);
  gl.bindTexture(gl.TEXTURE_2D, geo);
  gl.activeTexture(gl.TEXTURE0);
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

  // Place names are real text, moved to where their point lands on screen
  const places = [...(opts.places?.children ?? [])].map((el) => {
    const { lon, lat, when } = (el as HTMLElement).dataset;
    const [x, y] = project(Number(lon), Number(lat));
    return { el: el as HTMLElement, x, y, night: when === "night", both: when === "both" };
  });

  let raf = 0, last = 0, start = 0, dead = false;
  let reveal = opts.reducedMotion ? 1 : 0;
  let shown = 0; // eased scroll position
  const pointer = { x: 0, y: 0, at: -1e9 };
  const touch = { x: 1.6, y: 0.4, z: 0 };
  let sunAz = 2.5;
  let tone = "";

  const resize = () => {
    const dpr = Math.min(devicePixelRatio || 1, small ? 2 : 1.5);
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

  function frame(now: number) {
    raf = 0;
    if (dead || !gl) return;
    const dt = Math.min(0.05, (now - last) / 1000 || 0.016);
    last = now;
    start ||= now;
    const vh = innerHeight;
    const story = opts.story.getBoundingClientRect();
    const finale = opts.finale.getBoundingClientRect();
    const inStory = story.bottom > 0;
    const inFinale = finale.top < vh && finale.bottom > 0;
    if (!inStory && !inFinale) return; // covered by opaque sections: stop drawing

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

    // Straight above for the map, over the Sahara looking north for the relief,
    // the whole country at night, then low across it for the contact section.
    const wide = 1 - tall;
    const fov = lerp(0.72, 0.8, tilt);
    const seen = lerp(Math.max(5.4, 5.3 * aspect), 4.8, tall); // world width visible from above
    const top = seen / aspect / (2 * Math.tan(fov / 2));
    const rise = smooth(0.64, 0.95, shown);
    const el = inFinale
      ? 0.5
      : lerp(Math.PI / 2, lerp(lerp(0.76, 0.8, tall), lerp(1.02, 1.08, tall), rise), tilt);
    const az = inFinale ? 0.3 : Math.sin(clamp(tilt * (1 - rise)) * Math.PI) * 0.22 + lerp(0, -0.14, tilt) + 0.08 * rise;
    const dist = inFinale
      ? lerp(4.6, 7.4, tall)
      : lerp(top, lerp(lerp(4.9, 8.2, tall), lerp(6.6, 11.5, tall), rise), tilt);
    const view = seen / aspect;
    const pan = inFinale
      ? 0
      : wide * (-1.35 * smooth(0.02, 0.15, shown) + 2.35 * smooth(0.3, 0.56, shown) - 2.45 * smooth(0.66, 0.94, shown));
    const north = lerp(2.98 - view / 2, 2.85 - view * 0.4, tall);
    const target: V3 = [
      pan,
      inFinale ? lerp(-0.1, -1.4, tall) : lerp(north, lerp(lerp(0.6, -0.4, tall), lerp(-0.3, -1.9, tall), rise), tilt),
      0,
    ];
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
      touch.z = lerp(touch.z, (live ? 0.085 : 0.055) * rv * (1 - 0.6 * tilt), 0.06);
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
    gl.uniform1f(land.u("uTime"), time);
    gl.uniform1f(land.u("uFog"), lerp(3.9, dist, tilt));
    gl.uniform1i(land.u("uMap"), 0);
    gl.uniform1i(land.u("uGeo"), 1);
    gl.uniform2f(land.u("uHome"), AZZABA[0], AZZABA[1]);
    gl.drawElements(gl.TRIANGLES, idx.length, gl.UNSIGNED_INT, 0);

    const mapInk = smooth(0.75, 1, reveal) * (1 - smooth(0.6, 0.68, shown));
    const nightInk = lights;
    for (const pl of places) {
      const v = cam.vp;
      const z = 0.12;
      const cw = v[3] * pl.x + v[7] * pl.y + v[11] * z + v[15];
      const cx = ((v[0] * pl.x + v[4] * pl.y + v[8] * z + v[12]) / cw + 1) * 0.5 * canvas.clientWidth;
      const cy = (1 - (v[1] * pl.x + v[5] * pl.y + v[9] * z + v[13]) / cw) * 0.5 * canvas.clientHeight;
      const seenInk = inFinale ? 0 : pl.both ? Math.max(mapInk, nightInk) : pl.night ? nightInk : mapInk;
      pl.el.style.opacity = cw > 0 ? seenInk.toFixed(2) : "0";
      pl.el.style.transform = `translate(${cx.toFixed(1)}px, ${cy.toFixed(1)}px)`;
    }

    const nextTone = night > 0.45 ? "night" : sand > 0.3 ? "sand" : "drawing";
    if (nextTone !== tone) opts.onTone?.((tone = nextTone) as "drawing" | "sand" | "night");

    if (!opts.reducedMotion) request();
  }
  const request = () => {
    if (!raf && !dead && !document.hidden) raf = requestAnimationFrame(frame);
  };
  const onMove = (e: PointerEvent) => {
    pointer.x = e.clientX;
    pointer.y = e.clientY;
    pointer.at = performance.now();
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
