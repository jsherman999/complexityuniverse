import * as T from '../vendor/three.js'
import { random, tau } from './art.js'

export async function coastlines() {
  const r = await fetch(new URL('../assets/coasts.bin', import.meta.url))
  const data = new DataView(await r.arrayBuffer())
  const points = []
  for (let i = 0; i < data.byteLength; i += 4) {
    const lon = (data.getInt16(i, true) * tau) / 36000,
      lat = (data.getInt16(i + 2, true) * tau) / 36000
    points.push(Math.cos(lat) * Math.sin(lon), Math.sin(lat), Math.cos(lat) * Math.cos(lon))
  }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(points, 3))
  const path = new T.LineSegments(
    geo,
    new T.LineBasicMaterial({ color: 0x71f9de, transparent: true, opacity: 0.73, depthWrite: false }),
  )
  path.scale.setScalar(1.006)
  return path
}

export async function loadDiversity() {
  const response = await fetch(new URL('../assets/diversity.bin', import.meta.url))
  const cells = new DataView(await response.arrayBuffer())
  if (cells.byteLength !== 360 * 180 * 2) throw Error('Unexpected diversity grid')
  const sites = []
  for (let i = 0; i < 360 * 180; i++) {
    const index = cells.getUint16(2 * i, true) / 1000
    if (index > 0) sites.push({ lat: 89.5 - Math.floor(i / 360), lon: (i % 360) - 179.5, index })
  }
  return sites
}
export const regions = {
  amazon: { lat: -4.5, lon: -64.5 },
  sahara: { lat: 24.5, lon: 12.5 },
}
export function direction(lat, lon) {
  const a = (lat * tau) / 360,
    b = (lon * tau) / 360
  return new T.Vector3(Math.cos(a) * Math.sin(b), Math.sin(a), Math.cos(a) * Math.cos(b))
}
// Use the same response everywhere. Longitude cells narrow near the poles.
export const stemsPerCell = (index, lat) => (0.6 + 21 * index ** 1.45) * Math.cos((lat * tau) / 360)
export const envelope = (index) => index ** 1.16

// All levels of detail share a filament's geographic root, tangent and bend.
// The paired rails separate continuously as pixels become available.
const vertexShader = `
attribute vec3 root;
attribute vec4 form;
varying vec4 color;
uniform float grow,fade,tick,pixel,detail,density,isolate,macro;
uniform vec3 region;
void main(){
  float u=position.x;
  float h=form.x, seed=form.y, index=form.z, pick=form.w;
  vec3 right=normalize(vec3(root.z,0.,-root.x)),up=cross(root,right);
  float phase=seed*174.;
  float flow=sin(dot(root,vec3(11.,17.,14.))+tick*.17);
  float s=sin(phase+u*4.3),w=cos(seed*116.+u*5.);
  float bend=.45*flow+.55*sin(seed*51.);
  float wave=sin(tick*.48+root.y*13.+u*3.3+seed*.75);
  float dx=(.19*bend+.038*wave+.029*s)*u+.065*sin(root.z*19.+3.6*u);
  float dy=(.17*cos(phase)+.033*wave+.028*w)*u+.07*cos(root.x*24.+u*4.2);
  float reach=u*grow*h;
  vec3 center=root*1.002+reach*(root+right*dx+up*dy);
  vec3 normal=normalize((modelViewMatrix*vec4(root,0.)).xyz);
  float depth=smoothstep(-.5,.72,normal.z);
  float fresnel=1.-smoothstep(.70,1.,normal.z);
  float dpr=density;
  float surface=length((modelViewMatrix*vec4(center,0.)).xy)/length((modelViewMatrix*vec4(root,0.)).xyz);
  float area=1.-smoothstep(.065,.195,distance(root,region));
  float front=mix(.075,1.,smoothstep(.75,1.3,surface));
  float regionFade=mix(1.,mix(.006,1.,area),isolate);
  vec3 tip=center;
  vec3 tint=mix(vec3(.024,.095,.33),vec3(.0,.69,.64),smoothstep(.0,.66,u));
  tint=mix(tint,vec3(.78,1.,.91),smoothstep(.63,1.,u));
  tint=mix(tint,vec3(1.,.85,.48),smoothstep(.72,1.,index)*u*u*.88);
  float power=(.45+.55*depth)*(.25+.75*fresnel);
  float alpha=power*(.047+.135*u)*(.45+.8*seed);
  #ifdef TIP
    gl_PointSize=clamp(dpr*(.85+1.4*seed),1.,5.);
    alpha=power*(.52+.34*s)*(.75+.25*sin(seed*142.+tick));
    alpha*=(1.-.987*detail)*front;
  #elif defined(DNA)
    float reveal=detail;
    float angle=phase+u*6.2831853*(3.+floor(seed*4.))+tick*.19;
    float hero=step(1.5,pick);
    float radius=(.031+.017*hero)*min(grow*h,3.3)*smoothstep(0.,.15,u)*detail;
    vec3 normalAxis=normalize(root+2.*u*(right*.19*bend+up*.17*cos(phase)));
    vec3 A=normalize(cross(normalAxis,up)), B=cross(A,normalAxis);
    vec3 twist=A*sin(angle)+B*cos(angle);
    tip+=twist*radius*position.y;
    float rim=normalize((modelViewMatrix*vec4(twist,0.)).xyz).z*position.y;
    float contrast=mix(.022,.009,detail)+.09*pick*pick;
    if (pick>.96) contrast=.86;
    if (hero>.5) contrast=1.25;
    contrast*=mix(1.,hero>.5?1.:.085,macro);
    contrast*=mix(.04,1.,smoothstep(.35,1.32,surface));
    vec3 rail=position.y<0.?vec3(.09,.84,1.):vec3(.60,.40,1.);
    rail=mix(rail,vec3(1.,.92,.6),u*u*.44);
    tint=mix(rail,vec3(.86,.94,1.),.44*position.z);
    alpha=(.76+.36*rim)*reveal*contrast*(1.-.39*position.z)*power*1.6;
    #ifdef BEAD
      gl_PointSize=clamp((1.95+2.2*hero+.86*rim)*dpr*min(2.0,pixel/dpr/285.),1.,9.);
      alpha*=.82;
    #endif
  #else
    // Understory branches, interleaved with the central line.
    tip+=(right*cos(phase+u)+up*sin(phase-u))*position.y*grow*h;
    alpha*=(1.-.951*detail)*front;
    alpha*=1.-.36*position.z;
  #endif
  color=vec4(tint,alpha*fade*regionFade);
  gl_Position=projectionMatrix*modelViewMatrix*vec4(tip,1.);
}`
const fragmentShader = `
varying vec4 color;
void main(){
 float a=color.a;
 #if defined(TIP) || defined(BEAD)
   a*=1.-smoothstep(.10,.5,distance(gl_PointCoord,vec2(.5)));
 #endif
 gl_FragColor=vec4(color.rgb,a);
}`

export function canopy(sites, uniforms) {
  const group = new T.Group(),
    rng = random(424462)
  const fine = { roots: [], forms: [] },
    macro = { roots: [], forms: [] }
  for (const { lat, lon, index } of sites) {
    const count = Math.floor(stemsPerCell(index, lat) + rng())
    for (let j = 0; j < count; j++) {
      const n = direction(lat + rng() - 0.5, lon + rng() - 0.5)
      const h = envelope(index) * (0.33 + 0.67 * rng() ** 0.72)
      const seed = rng(),
        pick = rng()
      fine.roots.push(n.x, n.y, n.z)
      fine.forms.push(h, seed, index, pick)
      if (rng() < 0.017 && h > 0.045) {
        macro.roots.push(n.x, n.y, n.z)
        macro.forms.push(h, seed, index, pick)
      }
    }
  }
  // Pick widely separated filaments to stay in focus. Leave the thousands
  // between them as a soft field so that neighboring rails remain legible.
  const hero = direction(regions.amazon.lat, regions.amazon.lon)
  const big = [hero]
  for (let k = 0; k < macro.forms.length; k += 4) {
    const n = new T.Vector3().fromArray(macro.roots, k * 0.75)
    if (macro.forms[k] > 0.122 && big.every((d) => d.dot(n) < 0.973)) {
      big.push(n)
      macro.forms[k + 3] = 1
    } else macro.forms[k + 3] *= 0.83
  }
  const amazon = sites.find((s) => s.lat === regions.amazon.lat && s.lon === regions.amazon.lon)
  for (const store of [fine, macro]) {
    store.roots.push(...hero.toArray())
    store.forms.push(envelope(amazon.index) * 0.91, 0.453, amazon.index, 2)
  }
  function draw(store, coords, defines, points = false) {
    const geom = new T.InstancedBufferGeometry()
    geom.setAttribute('position', new T.Float32BufferAttribute(coords, 3))
    geom.setAttribute('root', new T.InstancedBufferAttribute(new Float32Array(store.roots), 3))
    geom.setAttribute('form', new T.InstancedBufferAttribute(new Float32Array(store.forms), 4))
    geom.instanceCount = store.roots.length / 3
    const mat = new T.ShaderMaterial({
      uniforms,
      defines,
      vertexShader,
      fragmentShader,
      transparent: true,
      depthWrite: false,
      blending: defines.DNA || points ? T.AdditiveBlending : T.NormalBlending,
    })
    const obj = points ? new T.Points(geom, mat) : new T.LineSegments(geom, mat)
    obj.frustumCulled = false
    group.add(obj)
    return obj
  }
  const hairs = [],
    dna = [],
    beads = []
  for (let i = 0; i < 9; i++) hairs.push(i / 9, 0, 0, (i + 1) / 9, 0, 0)
  for (const u of [0.44, 0.62, 0.76, 0.86]) {
    hairs.push(u, 0, 1, u + 0.085, 0.029, 1, u, 0, 1, u + 0.069, -0.024, 1)
  }
  for (const side of [-1, 1]) {
    for (let i = 0; i < 184; i++) {
      dna.push(i / 184, side, 0, (i + 1) / 184, side, 0)
      beads.push(i / 184, side, 0)
    }
  }
  for (let i = 0; i <= 44; i++) dna.push(i / 44, -1, 1, i / 44, 1, 1)
  draw(fine, hairs, {})
  draw(fine, [1, 0, 0], { TIP: 1 }, true)
  const rails = draw(macro, dna, { DNA: 1 })
  const highlights = draw(macro, beads, { DNA: 1, BEAD: 1 }, true)
  group.userData.level = (detail) => {
    rails.visible = highlights.visible = detail > 0.015
  }
  return group
}
