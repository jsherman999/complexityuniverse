import * as T from '../vendor/three.js'
import { random, tau } from './art.js'
import { canopy } from './life.js'
import { bands } from './elements.js'

const rng = random(4183)
const unit = new T.SphereGeometry(1, 84, 56)
const vertexShader = `
 varying vec3 n;
 varying vec3 loc;
 void main(){
   n=normalMatrix*normal;
   loc=position;
   gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
 }`
const fragmentShader = `
 varying vec3 n;
 varying vec3 loc;
 uniform vec3 shell;
 uniform sampler2D atlas;
 uniform vec3 inside;
 uniform float tick, heat, cut, solar, earth, pixel;
 uniform float edge[16];
 uniform vec3 ink[16];
 uniform int chosen;
 float noise(vec3 p){
   vec3 v=floor(p),s=fract(p);
   s=s*s*(3.-2.*s);
   vec4 f=dot(v,vec3(1.,37.,113.))+vec4(0,1,37,38);
   vec4 h=mix(fract(sin(f)*4321.7),fract(sin(f+113.)*4321.7),s.z);
   return mix(mix(h.x,h.y,s.x),mix(h.z,h.w,s.x),s.y);
 }
 float band(float x,float r,float w){return 1.-smoothstep(0.,w,abs(x-r));}
 void main(){
   vec3 N=normalize(n);
   float rim=1.-max(N.z,0.), r=length(N.xy);
   float sun=dot(N,normalize(vec3(-.65,.65,.45)));
   float t=tick*heat;
   float light=clamp(.52+sun*.54,0.,1.);
   vec3 v=loc*6.+t*.085;
   float cloud=noise(v)+noise(v*2.3)*.42+noise(v*7.1)*.23;
   float bands=sin(loc.y*54.+cloud*3.+t*.39)*.5+.5;
   float filaments=pow(1.-abs(sin(cloud*12.+loc.y*34.+t*.6)),5.);
   vec3 col=shell*(.036+.46*light*light);
   col*=.54+.43*cloud+.28*bands;
   col+=shell*(.09*bands+.49*filaments)*(.12+light*.46);
   col+=inside*pow(max(0.,1.-r),2.)*(.62+.13*cloud);
   col+=inside*band(r,edge[0],.013)*.24;
   col+=shell*band(r,.89,.005)*.37;
   col+=shell*pow(rim,2.)*1.28+vec3(.45,.68,.83)*pow(rim,6.);
   col+=vec3(.64,.92,.98)*pow(max(sun,0.),12.)*.08;
   if(earth>.5){
     vec3 g=normalize(loc);
     vec2 uv=vec2(.5+atan(g.x,g.z)/6.28318530718,.5+asin(clamp(g.y,-1.,1.))/3.14159265);
     vec2 field=texture2D(atlas,uv).rg;
     vec3 ocean=vec3(.01,.09,.3)*(.67+light*.58+.2*cloud);
     vec3 land=mix(vec3(.035,.28,.42),vec3(.12,.93,.69),field.y)*(.65+.4*light+.1*cloud);
     col=mix(ocean,land,field.x)+vec3(.035,.15,.34)*pow(rim,1.55);
     col+=vec3(.12,.63,.97)*pow(rim,4.);
     col+=vec3(.019,.035,.04)*filaments;
   }
   if(solar>.5){
     float sp=noise(v*15.);
     col=shell*(.46+.20*sp+.19*cloud)+vec3(1.,.5,.055)*pow(cloud,3.)*.47;
     col+=inside*(filaments*.43+sp*.10+pow(rim,2.)*.61);
     col+=inside*pow(1.-r,2.)*.62;
   }
   // A front-facing half-section reads as a radial abundance chart.
   float slice=smoothstep(-.004,.004,N.x+cut*1.1-1.1);
   vec3 diagram=vec3(0.);
   if(slice>0.){
     // Integrate color over the width of a pixel. Even bands narrower than
     // one pixel contribute without inflating the element's share.
     float aa=.5/max(1.,pixel), prev=0.;
     for(int i=0;i<16;i++){
       float end=edge[i];
       float coverage=max(0.,min(end,r+aa)-max(prev,r-aa))/(2.*aa);
       float d=min(r-prev,end-r);
       float bevel=1.-smoothstep(0.,aa*4.,d);
       float lit=(chosen<0||chosen==i)?1.:.32;
       diagram+=ink[i]*coverage*lit*(.96-.21*bevel+.045*sin(260.*r));
       prev=end;
       if(prev>=1.)break;
     }
     diagram*=.92+.055*noise(loc*68.)+.105*N.y;
     diagram+=vec3(.65)*band(N.x,1.1-1.1*cut,aa*3.);
   }
   gl_FragColor=vec4(mix(col,diagram,slice),1.);
 }`
function rgb(hex) {
  return new T.Color(hex).convertLinearToSRGB()
}
function halo() {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 256
  const ctx = canvas.getContext('2d'),
    g = ctx.createRadialGradient(128, 128, 0, 128, 128, 128)
  for (const [p, a] of [
    [0, 1],
    [0.21, 0.78],
    [0.3, 0.46],
    [0.4, 0.21],
    [0.65, 0.057],
    [1, 0],
  ])
    g.addColorStop(p, 'rgba(255,255,255,' + a + ')')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, 256, 256)
  return new T.CanvasTexture(canvas)
}
const spriteMap = halo()
function aura(tint, intensity, size) {
  const s = new T.Sprite(
    new T.SpriteMaterial({
      map: spriteMap,
      opacity: intensity,
      color: tint,
      transparent: true,
      blending: T.AdditiveBlending,
      depthWrite: false,
    }),
  )
  s.scale.set(size, size, 1)
  return s
}

function dots(group, o, u) {
  const hot = o.id === 'sun',
    ring = o.id === 'saturn'
  const p = [],
    s = []
  for (let i = 0; i < (hot ? 13000 : 5200); i++) {
    const y = rng() * 2 - 1,
      r = Math.sqrt(1 - y * y),
      a = rng() * tau
    const d = 1.006 + (hot ? 0.56 : 0.085) * rng() ** 6
    p.push(r * d * Math.sin(a), y * d, r * d * Math.cos(a))
    s.push(rng() ** 3)
  }
  if (ring) {
    for (let i = 0; i < 9400; i++) {
      const a = tau * rng(),
        r = 1.23 + rng() * 0.82
      if (r > 1.66 && r < 1.73) continue
      const x = Math.cos(a) * r,
        y = Math.sin(a) * 0.32 * r
      p.push(x * 0.94 - y * 0.34, y * 0.94 + x * 0.34, Math.sin(a) * 0.95 * r)
      s.push(rng() * 0.78)
    }
  }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(p, 3))
  geo.setAttribute('seed', new T.Float32BufferAttribute(s, 1))
  const mat = new T.ShaderMaterial({
    uniforms: u,
    vertexShader: `
    attribute float seed;
    varying float shine;
    uniform float pixel,heat,tick,solar,cut;
    void main(){
      vec3 p=position;
      float t=tick*heat;
      float z=sin(t*1.4+seed*66.+p.y*19.);
      p+=normalize(position)*z*seed*.008*heat;
      vec4 mv=modelViewMatrix*vec4(p,1.);
      gl_Position=projectionMatrix*mv;
      gl_PointSize=clamp((.45+1.8*seed)*pixel*.015,.85,5.);
      shine=(.082+.53*seed)*(.7+.3*z);
      shine*=smoothstep(4.,40.,pixel)*.74+.26;
      if(solar>.5)shine*=1.-smoothstep(1.,1.5,length(p));
      shine*=1.-cut;
    }`,
    fragmentShader: `varying float shine;uniform vec3 shell;void main(){
      float a=1.-smoothstep(.28,.5,distance(gl_PointCoord,vec2(.5)));
      gl_FragColor=vec4(shell+.35,shine*a);
    }`,
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
  })
  group.add(new T.Points(geo, mat))
}
function flows(o) {
  const pos = [],
    hot = o.id === 'sun'
  for (let i = 0; i < (hot ? 92 : 14); i++) {
    const a = rng() * tau,
      l = 0.18 + rng() * 0.53
    for (let k = 0; k < 45; k++) {
      for (let j = 0; j < 2; j++) {
        const u = (k + j) / 45,
          b = a + u * l
        const r = hot ? 0.99 + (Math.sin(u * Math.PI) * 0.24 * (i % 9)) / 9 : 1.04 + i * 0.011
        pos.push(r * Math.cos(b), r * Math.sin(b), Math.sin(b * 2 + i) * 0.12)
      }
    }
  }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  return new T.LineSegments(
    geo,
    new T.LineBasicMaterial({
      color: o.light,
      transparent: true,
      opacity: hot ? 0.27 : 0.32,
      depthWrite: false,
      blending: T.AdditiveBlending,
    }),
  )
}

function earthAtlas(sites) {
  const map = document.createElement('canvas')
  map.width = 360
  map.height = 180
  const c = map.getContext('2d')
  c.fillStyle = '#000'
  c.fillRect(0, 0, 360, 180)
  for (const { lat, lon, index } of sites) {
    c.fillStyle = 'rgb(255,' + Math.round(index * 255) + ',0)'
    c.fillRect(lon + 179.5, 89.5 - lat, 1, 1)
  }
  return new T.CanvasTexture(map)
}

export function createPlanet(o, sites) {
  const group = new T.Group(),
    hot = o.id === 'sun',
    earth = o.id === 'earth'
  const uniforms = {
    tick: { value: 0 },
    atlas: { value: earth ? earthAtlas(sites) : null },
    solar: { value: +hot },
    earth: { value: +earth },
    heat: { value: o.speed },
    shell: { value: rgb(o.light) },
    inside: { value: rgb(o.core) },
    ink: { value: Array.from({ length: 16 }, () => new T.Color()) },
    edge: { value: new Float32Array(16) },
    chosen: { value: -1 },
    detail: { value: 0 },
    density: { value: 1 },
    macro: { value: 0 },
    isolate: { value: 0 },
    region: { value: new T.Vector3() },
    cut: { value: 0 },
    pixel: { value: 1 },
    grow: { value: 1 },
    fade: { value: 1 },
  }
  function setBands(traces, atmosphere = false) {
    const segments = bands(o, traces, atmosphere)
    uniforms.chosen.value = -1
    uniforms.edge.value.fill(1)
    segments.forEach(({ color, end }, i) => {
      uniforms.ink.value[i].copy(rgb(color))
      uniforms.edge.value[i] = end
    })
    return segments
  }
  setBands(false)
  const sphere = new T.Mesh(unit, new T.ShaderMaterial({ uniforms, vertexShader, fragmentShader }))
  group.add(sphere)
  group.add(aura(o.light, hot ? 0.82 : 0.38, hot ? 8 : 6.8))
  const current = flows(o)
  group.add(current)
  dots(group, o, uniforms)
  let plant
  if (earth) {
    plant = canopy(sites, uniforms)
    group.add(plant, aura('#1ac8d7', 0.17, 10.4))
  }
  return { o, group, uniforms, current, plant, setBands, sphere }
}
