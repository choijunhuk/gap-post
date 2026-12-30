// 분류실의 모형. 모두 코드로 빚는다. x는 벨트가 흐르는 쪽, z는 보는 사람 쪽
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import * as GFX from "./gfx.js";
import { fuse } from "./bake.js";

export const X = { in: -8.3, out: 7.7, gate: [-4.7, -1.45, 1.8, 5.05], tank: -8.3, win: [.18, -6.55, 6.9] }, Y = 1.75, Z = { back: -4.1, keeper: -.32, anvil: 1.95, tank: 2.2 };
export const TINT = { open: 0xf2a32c, pass: 0x3fa66a, back: 0xd9472f, none: 0x9a958a };
const V = (x, y, z) => new THREE.Vector3(x, y, z), P2 = (list) => list.map(([x, y]) => new THREE.Vector2(x, y));
export function paints(low) {
  const bump = low ? null : GFX.tex(GFX.enamel(), { rx: 2, ry: 2, color: false }), std = (color, roughness, metalness = 0, more = {}) => new THREE.MeshStandardMaterial({ color, roughness, metalness, ...more }), enamel = (color, roughness, more = {}) => (low ? std(color, roughness) : new THREE.MeshPhysicalMaterial({ color, roughness, clearcoat: .8, clearcoatRoughness: .2, bumpMap: bump, bumpScale: .3, ...more }));
  return {
    teal: enamel(0x1f7f80, .38), deep: enamel(0x135357, .42), coral: enamel(0xcf4f38, .38), cream: enamel(0xe6d2a6, .42, { bumpMap: null }), brass: std(0xd9a441, .27, 1), oldbrass: std(0xa87a34, .42, 1), steel: std(0x9aa3a6, .34, 1), dark: std(0x2a2726, .6, .3), black: std(0x171516, .5), paper: std(0xf6ead0, .8), wood: std(0xffffff, .7, 0, { map: GFX.tex(GFX.wood()) }), cloth: std(0xffffff, .95, 0, { map: GFX.tex(GFX.cloth(), { rx: 2, ry: 2 }), side: THREE.DoubleSide }),
    glass: std(0xdff5f5, .06, 0, { transparent: true, opacity: .24, depthWrite: false }), bolt: new THREE.MeshBasicMaterial({ color: 0x8a5cf0 }), fused: std(0xffffff, .5, 0, { vertexColors: true }), lamp: std(0xffd9a0, .2, 0, { emissive: 0xffb765, emissiveIntensity: .6 }), tint: std(0xffffff, .34), basic: new THREE.MeshBasicMaterial(),
  };
}
const geo = {}; export const round = (w, h, d, r = .06, s = 3) => (geo[[w, h, d, r, s]] ??= new RoundedBoxGeometry(w, h, d, s, r));
export const cyl = (a, b, h, n = 24, open = false) => (geo[["c", a, b, h, n, open]] ??= new THREE.CylinderGeometry(a, b, h, n, 1, open)), ball = (r, n = 20) => (geo[["b", r, n]] ??= new THREE.SphereGeometry(r, n, Math.round(n * .7))), ringG = (r, t, n = 32) => (geo[["t", r, t, n]] ??= new THREE.TorusGeometry(r, t, 8, n));
export const put = (parent, g, mat, x = 0, y = 0, z = 0, { rx = 0, ry = 0, rz = 0, cast = true, get = true } = {}) => { const e = new THREE.Mesh(g, mat); e.position.set(x, y, z); e.rotation.set(rx, ry, rz); e.castShadow = cast; e.receiveShadow = get; parent.add(e); return e; };
const tube = (parent, pts, r, mat, n = 32) => put(parent, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => V(...p)), false, "catmullrom", .2), n, r, 14), mat), rivets = (parent, m, list, r = .05) => list.forEach((p) => put(parent, ball(r, 8), m.brass, ...p, { cast: false })), H = Math.PI / 2;

/** 움직이지 않는 모든 것: 타일 벽, 아치 창, 마루, 기둥, 벨트의 몸통, 문지기의 몸통, 기차, 짐 */
export function still(m) {
  const g = new THREE.Group(), low = GFX.tiles("#2d7c78", 10, 20, { brick: true }), up = GFX.tiles("#c8ae84", 8, 16, { brick: true, vary: .07, grout: "#a8926c" }), wz = Z.back;
  const wallMat = (t, rx, ry) => new THREE.MeshStandardMaterial({ map: GFX.tex(t.map, { rx, ry }), bumpMap: GFX.tex(t.bump, { rx, ry, color: false }), bumpScale: 1.2, roughness: .42 });
  put(g, new THREE.PlaneGeometry(44, 26), new THREE.MeshStandardMaterial({ map: GFX.tex(GFX.planks(), { rx: 7, ry: 4 }), roughness: .62 }), 0, 0, 9, { rx: -H, cast: false }); put(g, new THREE.CircleGeometry(1, 48).scale(8.6, 2.6, 1), new THREE.MeshStandardMaterial({ color: 0x3f4f4c, roughness: .95 }), -.2, .012, 2.6, { rx: -H, cast: false }); put(g, new THREE.RingGeometry(.9, .93, 64).scale(8.6, 2.6, 1), new THREE.MeshStandardMaterial({ color: 0xb89a63, roughness: .95 }), -.2, .02, 2.6, { rx: -H, cast: false });
  const wall = new THREE.Shape(), W = 1.62, y0 = 4.5, y1 = 7.7; wall.moveTo(-22, 0); wall.lineTo(22, 0); wall.lineTo(22, 24); wall.lineTo(-22, 24); wall.closePath(); const arch = (S, x, r, a, b) => { const h = new S(); h.moveTo(x - r, a); h.lineTo(x + r, a); h.lineTo(x + r, b); h.absarc(x, b, r, 0, Math.PI); h.closePath(); return h; };
  for (const x of X.win) wall.holes.push(arch(THREE.Path, x, W, y0, y1)); const wg = new THREE.ShapeGeometry(wall, 24), uv = wg.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / 6, uv.getY(i) / 6); put(g, wg, wallMat(up, 1, 1), 0, 0, wz, { cast: false });
  put(g, new THREE.PlaneGeometry(44, 3.4), wallMat(low, 9, .7), 0, 1.7, wz + .02, { cast: false }); put(g, round(44, .16, .2, .05), m.brass, 0, 3.45, wz + .1, { cast: false }); put(g, round(44, .3, .16, .04), m.deep, 0, .15, wz + .08, { cast: false });
  const sky = new THREE.MeshBasicMaterial({ map: GFX.tex(GFX.sky(), { wrap: false }) }), beams = [];
  for (const x of X.win) {
    put(g, new THREE.PlaneGeometry(5, 7), sky, x, 7, wz - 1.8, { cast: false, get: false }); const f = arch(THREE.Shape, x, W + .18, y0 - .16, y1); f.holes.push(arch(THREE.Path, x, W - .05, y0 + .05, y1)); put(g, new THREE.ExtrudeGeometry(f, { depth: .3, bevelSize: .04, bevelThickness: .04, bevelSegments: 2, curveSegments: 20 }), m.teal, 0, 0, wz - .12); put(g, round(W * 2, .08, .08, .02), m.deep, x, y1, wz + .05); for (let k = 1; k < 4; k++) put(g, round(.07, W, .07, .02), m.deep, x + Math.cos(k * Math.PI / 4) * W / 2, y1 + Math.sin(k * Math.PI / 4) * W / 2, wz + .05, { rz: k * Math.PI / 4 - H }); put(g, round(W * 2 + .6, .18, .8, .06), m.cream, x, y0 - .1, wz + .3);
    for (const s of [-1, 1]) { put(g, round(.09, 3.1, 1.35, .03), m.deep, x + s * (W - .02), y0 + 1.6, wz + .55, { ry: s * .35 }); } const b = new THREE.PlaneGeometry(1, 1), p = b.attributes.position; [[x - 1.4, 8.6, wz + .2], [x + 1.4, 8.6, wz + .2], [x + 1.2, .05, 4.6], [x + 5.4, .05, 4.6]].forEach((q, i) => p.setXYZ(i, ...q)); beams.push(b);
  }
  for (const x of [-9.6, -3.1, 3.42, 9.9]) { put(g, round(.62, 24, .5, .1), m.cream, x, 12, wz + .15); put(g, round(.84, .5, .7, .08), m.brass, x, 3.45, wz + .2); put(g, round(.84, .8, .7, .08), m.deep, x, .4, wz + .2); }
  // 벨트의 몸통
  const x0 = X.in, x1 = X.out + .5, L = x1 - x0, cx = (x0 + x1) / 2, b = 1.02; for (const s of [-1, 1]) { put(g, round(L, .52, .15, .05), m.teal, cx, Y - .27, s * b); put(g, round(L, .08, .2, .03), m.brass, cx, Y + .02, s * b); } for (let x = x0 + .4; x < x1; x += 1.3) rivets(g, m, [[x, Y - .27, b + .08]], .06); for (let x = x0 + 1; x < x1; x += 3.25) for (const s of [-1, 1]) { put(g, cyl(.1, .1, Y - .4, 12), m.oldbrass, x, Y / 2 - .2, s * .7); put(g, cyl(.22, .27, .12, 16), m.dark, x, .06, s * .7); }
  // 문마다: 문지기의 몸, 나팔관
  for (const x of X.gate) {
    const k = new THREE.Group(); k.position.set(x, 0, 0); g.add(k); const z = Z.keeper - 1.62; put(k, round(2.1, 5.3, 1.1, .18, 4), m.teal, 0, 2.65, z); put(k, round(2.28, .3, 1.26, .08), m.brass, 0, .4, z); put(k, round(2.28, .22, 1.26, .08), m.brass, 0, 5.28, z); for (const s of [-1, 1]) put(k, round(.14, 4.5, .12, .05), m.brass, s * .9, 2.85, z + .57); for (let i = 0; i < 4; i++) put(k, round(1, .07, .08, .03), m.oldbrass, 0, 2.3 + i * .16, z + .56);
    tube(k, [[0, 5.3, z], [0, 5.85, z], [0, 6.2, z + .45], [0, 6.1, z + 1], [0, 5.9, z + 1.2]], .25, m.brass); const bell = new THREE.LatheGeometry(P2([[.25, 0], [.28, .1], [.36, .22], [.52, .34], [.64, .38], [.62, .41], [.48, .37], [.3, .22], [.22, 0]]), 32); put(k, bell, m.brass, 0, 5.95, z + 1.15, { rx: Math.PI - .5 }); tube(k, [[0, 5.8, z - .05], [0, 7.4, z - .4], [0, 9.4, z - .95], [0, 19, z - 1]], .15, m.oldbrass, 20);
   
  }
  // 상자가 떨어지는 곳
  { const k = new THREE.Group(); k.position.set(X.in, Y, 0); g.add(k); put(k, round(1.9, 2.7, 2.3, .18, 4), m.coral, -.5, .85, 0); put(k, round(2.05, .18, 2.46, .06), m.brass, -.5, 2.22, 0); put(k, round(.12, 1.9, 1.8, .05), m.black, .44, .95, 0); tube(k, [[-.5, 2.2, 0], [-.5, 3.8, 0], [-.7, 5, -.9], [-1.1, 7.6, -2.300], [-1.1, 16, -2.5]], .66, m.brass); for (const y of [2.7, 3.7]) put(k, ringG(.69, .07), m.oldbrass, -.5, y, 0, { rx: H }); }
  // 번개를 모으는 유리통
  { const k = new THREE.Group(); k.position.set(X.tank, 0, Z.tank); g.add(k); put(k, cyl(.86, .94, .5, 32), m.deep, 0, .25, 0); put(k, ringG(.86, .06), m.brass, 0, .52, 0, { rx: H }); put(k, ringG(.79, .06), m.brass, 0, 2.7, 0, { rx: H }); put(k, new THREE.LatheGeometry(P2([[.82, 0], [.8, .1], [.55, .32], [.2, .42], [.16, .7], [0, .72]]), 32), m.brass, 0, 2.7, 0); const gl = put(k, cyl(.77, .77, 2.2, 32, true), m.glass, 0, 1.6, 0, { cast: false, get: false }); gl.renderOrder = 3; }
  // 우편 기차의 옆구리
  { const k = new THREE.Group(); k.position.set(X.out + 3.2, 0, 0); g.add(k); put(k, round(5.6, 5.3, 4.4, .35, 5), m.coral, 0, 3.6, -.7); put(k, round(5.75, .22, 4.56, .1), m.brass, 0, 1.45, -.7); put(k, round(5.75, .12, 4.56, .05), m.brass, 0, 5.2, -.7); put(k, round(5.9, .5, 4.8, .22, 4), m.cream, 0, 6.4, -.7); put(k, round(5.4, .5, 3.8, .1), m.dark, 0, .9, -.7); put(k, round(.1, 2.3, 2.2, .05), m.brass, -2.82, 2.8, 0); for (const x of [-1.6, .2]) { put(k, round(1.3, 1.4, .1, .12), m.brass, x, 4, 1.5); put(k, round(1.1, 1.2, .12, .1), m.lamp, x, 4, 1.52, { cast: false }); } for (const x of [-1.7, .5]) { put(k, cyl(.75, .75, .3, 32), m.dark, x, .75, 1.35, { rx: H }); put(k, ringG(.7, .08), m.steel, x, .75, 1.52); put(k, cyl(.2, .2, .2, 16), m.brass, x, .75, 1.55, { rx: H }); for (let i = 0; i < 6; i++) put(k, round(.07, .62, .06, .02), m.steel, x + Math.sin(i * 1.047) * .4, .75 + Math.cos(i * 1.047) * .4, 1.52, { rz: -i * 1.047 }); } }
  // 시계판, 전구 줄, 자루
  put(g, cyl(1, 1.04, .34, 40), m.brass, 3.42, 6.8, wz + .55, { rx: H }); put(g, cyl(.88, .88, .02, 40), m.cream, 3.42, 6.8, wz + .73, { rx: H, cast: false }); for (let i = 0; i < 12; i++) put(g, round(i % 3 ? .04 : .08, i % 3 ? .11 : .18, .03, .01), m.black, 3.42 + Math.sin(i * Math.PI / 6) * .72, 6.8 + Math.cos(i * Math.PI / 6) * .72, wz + .75, { rz: -i * Math.PI / 6, cast: false }); put(g, round(1.4, 1.95, .1, .04), m.wood, -3.1, 6.7, wz + .47); put(g, new THREE.PlaneGeometry(1.24, 1.76), new THREE.MeshStandardMaterial({ map: GFX.tex(GFX.poster(0), { wrap: false }), roughness: .8 }), -3.1, 6.7, wz + .53, { cast: false });
  put(g, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Array.from({ length: 81 }, (_, i) => cord(i / 80))), 120, .025, 5), m.dark, 0, 0, 0, { cast: false });
  const sack = (x, z, s, ry) => { const e = new THREE.Group(); e.position.set(x, 0, z); e.scale.setScalar(s); e.rotation.y = ry; put(e, new THREE.LatheGeometry(P2([[0, 0], [.62, .02], [.74, .3], [.7, .75], [.46, 1.12], [.2, 1.24], [.16, 1.3], [.3, 1.5], [.26, 1.52], [0, 1.4]]), 24), m.cloth); put(e, ringG(.19, .04, 20), m.coral, 0, 1.28, 0, { rx: H }); g.add(e); }; sack(7.6, 3, 1, .3); sack(8.6, 3.5, .8, 1); sack(-10.3, 3.4, 1.1, 0);
  const light = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { k: { value: .05 }, c: { value: new THREE.Color(1, .82, .55) } }, vertexShader: "varying vec2 u; void main(){ u=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }", fragmentShader: "varying vec2 u; uniform float k; uniform vec3 c; void main(){ float e=smoothstep(0.,.18,u.x)*smoothstep(1.,.82,u.x); gl_FragColor=vec4(c*e*(.75+.25*sin(u.x*21.))*k*pow(u.y,.8),1.); }" });
  return { g, sky, beam: new THREE.Mesh(mergeGeometries(beams), light), light };
}
/** 전구 줄이 늘어진 자리. 남은 전구가 곧 목숨이다 */
export const cord = (u) => V(-8.4 + u * 16.6, 8.05 - Math.sin(((u * 4) % 1) * Math.PI) * .5, .4);
export const belt = () => { const t = GFX.tex(GFX.rubber(), { rx: 8, ry: 1 }); return { t, mesh: put(new THREE.Group(), round(X.out + .5 - X.in, .2, 1.9, .08), new THREE.MeshStandardMaterial({ map: t, roughness: .8 }), (X.in + X.out + .5) / 2, Y - .1, 0, { cast: false }) }; };

/** 외눈 문지기의 얼굴 조각. 넷을 한꺼번에 찍는다 */
export function eyeParts(m) {
  const ringG_ = new THREE.Group(); put(ringG_, cyl(.86, .92, .4, 36), m.brass, 0, 0, .1, { rx: H }); put(ringG_, cyl(.42, .42, 1.3, 20), m.brass, 0, 0, -.55, { rx: H });
  const eye = new THREE.Group(), white = new THREE.MeshBasicMaterial({ color: 0xfff6e2 }), black = new THREE.MeshBasicMaterial({ color: 0x171516 }); put(eye, ball(.7, 30), white); put(eye, new THREE.SphereGeometry(.728, 22, 8, 0, Math.PI * 2, 0, .29), black, 0, 0, 0, { rx: H }); put(eye, ball(.085, 10), white, -.15, .2, .71);
  return { ring: fuse(ringG_), eye: fuse(eye), iris: new THREE.SphereGeometry(.714, 28, 10, 0, Math.PI * 2, 0, .58).rotateX(H), lid: new THREE.SphereGeometry(.785, 32, 12, 0, Math.PI * 2, 0, H) };
}
/** 뜯는 문 앞에만 나오는 받침 */
export function anvil() { const g = new THREE.Group(), c = (x) => new THREE.MeshBasicMaterial({ color: x }), gold = c(0xc8923a), old = c(0x8a5f28); put(g, round(2, .16, 1.3, .06), gold, 0, -.13, 0); put(g, round(1.7, .12, 1.1, .05), c(0x3a302b), 0, -.03, 0); for (const s of [-1, 1]) put(g, round(.12, .8, .7, .05), old, s * .75, -.5, -.3, { rx: -.5 }); return fuse(g); }
/** 망치. 축에서 위로 뻗은 자루와 놋쇠 머리 */
export function mallet(m) { const g = new THREE.Group(), w = new THREE.MeshBasicMaterial({ color: 0x8a5631 }), r = new THREE.MeshBasicMaterial({ color: 0xcf4f38 }), d = new THREE.MeshBasicMaterial({ color: 0x2c2725 }); put(g, cyl(.085, .1, 1.7, 14), w, 0, .85, 0); put(g, cyl(.42, .42, .95, 28), r, 0, 1.95, 0, { rz: H }); for (const s of [-1, 1]) put(g, cyl(.47, .47, .16, 28), new THREE.MeshBasicMaterial({ color: 0xe0ad52 }), s * .5, 1.95, 0, { rz: H }); put(g, cyl(.13, .13, .3, 14), d, 0, .02, 0, { rx: H }); return fuse(g); }
/** 아직 열리지 않은 자리를 덮는 천 */
export function drape(m) { const cg = new THREE.PlaneGeometry(7.2, 4.1, 72, 20), p = cg.attributes.position; for (let i = 0; i < p.count; i++) { const u = p.getX(i) / 7.2 + .5, v = p.getY(i) / 4.1 + .5, a = u * Math.PI * 2 + Math.PI, f = Math.sin(u * 62) * .06 * (1 - v) + Math.sin(u * 23) * .05 * (1 - v), w = 1.24 + (1 - v) * .14 + f, d = .78 + (1 - v) * .1 + f, k = (q) => Math.sign(q) * Math.abs(q) ** .45, top = v > .96 ? .5 : 1; p.setXYZ(i, k(Math.sin(a)) * w * top, Y + .1 + v * 3.75 + (top < 1 ? .1 : 0), k(Math.cos(a)) * d * top); } cg.computeVertexNormals(); return cg; }
/** 문지기의 버릇이 겉으로 보이는 소품. 얼굴 한가운데가 원점이다 */
export function habit(q) {
  const g = new THREE.Group(), c = (x) => new THREE.MeshBasicMaterial({ color: x }), dark = c(0x2c2725), red = c(0xcf4f38), cream = c(0xf3e6c8), blue = c(0x3f6f9f), gold = c(0xe0ad52);
  if (q === "strong") for (const s of [-1, 1]) { put(g, ball(.24, 16), dark, s * .3, -.62, .8).scale.set(1.5, .7, .7); put(g, ball(.14, 12), dark, s * .68, -.5, .72).scale.set(1.2, .8, .7); }
  if (q === "kind") { for (const s of [-1, 1]) put(g, new THREE.ConeGeometry(.3, .55, 20), red, s * .32, -1.02, .5, { rz: s * H }); put(g, ball(.13, 12), gold, 0, -1.02, .55); }
  if (q === "shy") { put(g, new THREE.SphereGeometry(1.02, 28, 14, 0, Math.PI * 2, 0, 1.25), blue, 0, .1, -.12, { rx: -.55 }); put(g, ringG(.95, .07), cream, 0, .02, .12, { rx: .12 }); }
  if (q === "grudge") for (const s of [-1, 1]) put(g, round(.72, .19, .3, .07), dark, s * .4, .72, .62, { rz: s * .42 });
  if (q === "sleepy") { put(g, new THREE.ConeGeometry(.72, 1.35, 28), blue, .22, 1.15, -.1, { rz: -.42 }); put(g, ringG(.68, .13), cream, 0, .68, -.02, { rx: H, ry: .1 }); put(g, ball(.17, 14), cream, .5, 1.78, -.1); } return fuse(g);
}

/** 상자 도형. tile은 겉면 그림의 어느 줄을 쓸지: 0 무늬, 1 도장, 2 종이, 3 쇠띠, 4 끈 */
export const SIZE = { 0: [1.2, .95, 1.1], 1: [1.74, 1.38, 1.46] };
export function boxGeo(heavy) {
  const [w, h, d] = SIZE[heavy], out = [], add = (g, tile, x, y, z) => { const e = g.index ? g.toNonIndexed() : g.clone(), n = e.attributes.position.count, a = new Float32Array(n); for (let i = 0; i < n; i++) a[i] = typeof tile === "function" ? tile(Math.floor(i / 6)) : tile; e.translate(x, y, z); e.setAttribute("tile", new THREE.BufferAttribute(a, 1)); out.push(e); };
  add(new THREE.BoxGeometry(w, h, d), (f) => (f === 2 || f === 4 || f === 1 ? 1 : 0), 0, h / 2, 0); if (heavy) for (const s of [-1, 1]) add(new RoundedBoxGeometry(.13, h + .07, d + .07, 2, .03), 3, s * w * .41, h / 2, 0); else { add(new RoundedBoxGeometry(w + .04, .05, d + .04, 2, .02), 2, 0, h * .985, 0); add(new THREE.SphereGeometry(.1, 10, 8), 4, 0, h + .03, 0); } return mergeGeometries(out);
}
export function boxMat() {
  const m = new THREE.MeshStandardMaterial({ map: GFX.tex(GFX.atlas(), { wrap: false }), roughness: .7 }); m.onBeforeCompile = (s) => { s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nattribute float tile; attribute vec2 kind;").replace("#include <uv_vertex>", `#include <uv_vertex>
    { float row = tile < .5 ? 0. : tile < 1.5 ? 1. + kind.y : 6.; float col = tile < 1.5 ? kind.x : tile - 2.; vMapUv = vec2((col + mix(.012, .988, uv.x)) / 4., 1. - (row + 1. - mix(.012, .988, uv.y)) / 7.); }`); }; return m;
}
/** 상자 속 물건: 사과, 책, 찻잔, 공 */
export function good(k) { const g = new THREE.Group(), c = (x) => new THREE.MeshBasicMaterial({ color: x }), main = c([0xd8503a, 0x3f8fc2, 0x4ba46b, 0xf0c04c][k]), cream = c(0xf3e6c8); if (k === 0) { put(g, ball(.28, 18), main, 0, .26, 0).scale.y = .92; put(g, cyl(.02, .03, .2, 8), c(0x4a3020), 0, .58, 0); } else if (k === 1) { put(g, round(.64, .15, .47, .04), main, 0, .08, 0); put(g, round(.58, .14, .44, .04), cream, .02, .23, 0, { ry: .2 }); } else if (k === 2) { put(g, cyl(.28, .18, .33, 22), cream, 0, .21, 0); put(g, ringG(.12, .035, 14), cream, .31, .22, 0); put(g, cyl(.34, .28, .04, 22), main, 0, .02, 0); } else { put(g, ball(.3, 18), main, 0, .3, 0); put(g, ringG(.3, .03, 24), cream, 0, .3, 0, { rx: 1.2 }); } return fuse(g); }
export function jar() { const z = new THREE.Shape(P2([[.07, .52], [-.15, .23], [0, .24], [-.07, 0], [.18, .32], [.02, .32]])), cap = cyl(.18, .21, .14, 18).clone().translate(0, .7, 0); return { glass: cyl(.28, .31, .64, 20).clone().translate(0, .32, 0), cap, bolt: new THREE.ExtrudeGeometry(z, { depth: .07, bevelEnabled: false }).translate(0, .06, -.03) }; }

/** 창밖의 밀수꾼들. head는 따로 돌고 body는 가만히 있다 */
export function crew(who) {
  const g = new THREE.Group(), h = new THREE.Group(), c = (x) => (c[x] ??= new THREE.MeshBasicMaterial({ color: x })), S = [-1, 1], ink = c(0x1b1817), pale = c(0xe9e4da), eye = (x, y, z, r = .085) => { for (const s of S) { put(h, ball(r, 14), pale, s * x, y, z); put(h, ball(r * .6, 10), ink, s * x * .97, y - .01, z + r * .72); } }, coat = (fur, cloth) => { put(g, ball(.62, 24), fur, 0, -.85, -.1).scale.set(1.12, 1.1, .9); put(g, round(1.28, .28, .82, .12), cloth, 0, -.38, 0); for (const s of S) put(g, ball(.17, 14), fur, s * .47, -.62, .56); };
  if (who === "raccoon") { const f = c(0x8b8f93); coat(f, c(0xc4503a)); put(h, ball(.56, 28), f).scale.set(1.12, .9, .92); put(h, ball(.27, 18), pale, 0, -.16, .43).scale.set(1.15, .8, .9); put(h, ball(.085, 12), ink, 0, -.07, .68); for (const s of S) { put(h, ball(.21, 16), ink, s * .235, .06, .385, { rz: s * -.35 }).scale.set(1.25, .78, .6); put(h, ball(.19, 14), f, s * .43, .43, -.02).scale.set(.9, 1, .5); put(h, ball(.1, 10), ink, s * .43, .43, .07).scale.set(.9, 1, .5); } eye(.215, .08, .5, .078); put(h, cyl(.42, .5, .28, 24), c(0x135357), 0, .52, -.03, { rx: -.08 }); put(h, cyl(.45, .49, .07, 24), c(0xe0ad52), 0, .42, -.01, { rx: -.08 }); }
  if (who === "mouse") { const f = c(0xb79a7e); coat(f, c(0x3f6f9f)); put(h, ball(.5, 26), f).scale.set(1, .92, 1); put(h, ball(.24, 16), pale, 0, -.16, .4); put(h, ball(.09, 12), c(0xd87a78), 0, -.1, .64); for (const s of S) { put(h, ball(.36, 20), f, s * .5, .42, -.05).scale.set(1, 1, .3); put(h, ball(.25, 16), c(0xd89a90), s * .5, .42, .05).scale.set(1, 1, .2); } eye(.19, .06, .43, .09); put(h, round(.16, .14, .05, .02), pale, 0, -.36, .55); }
  if (who === "crow") { const f = c(0x34323f); coat(f, c(0x6a4a86)); put(h, ball(.52, 26), f).scale.set(1, 1, .95); put(h, new THREE.ConeGeometry(.2, .75, 16), c(0xe0a23c), 0, -.06, .78, { rx: H + .12 }); eye(.22, .12, .42, .12); for (let i = -1; i < 2; i++) put(h, new THREE.ConeGeometry(.09, .4, 8), f, i * .13, .6, -.1, { rz: -i * .4, rx: -.4 }); for (const s of S) put(g, ball(.42, 16), f, s * .62, -.8, 0).scale.set(.45, 1.1, .8); }
  if (who === "cat") { const f = c(0xe0924a), d = c(0xa9602a); coat(f, c(0x2f8f72)); put(h, ball(.55, 28), f).scale.set(1.12, .92, .9); for (const s of S) { put(h, new THREE.ConeGeometry(.22, .42, 4), f, s * .38, .5, -.02, { rz: -s * .25 }); put(h, ball(.15, 14), pale, s * .11, -.16, .44); put(h, round(.05, .24, .06, .02), d, s * .2, .4, .34, { rx: -.5 }); } put(h, round(.05, .3, .06, .02), d, 0, .41, .35, { rx: -.5 }); put(h, ball(.06, 10), c(0xd87a78), 0, -.06, .56); eye(.23, .08, .43, .11); }
  if (who === "mole") { const f = c(0x5a4a48); coat(f, c(0xd1a03c)); put(h, ball(.56, 28), f).scale.set(1.05, 1, .95); put(h, ball(.2, 16), c(0xe2a196), 0, -.06, .56).scale.set(1.1, .8, .9); for (const s of S) { put(h, ringG(.17, .035, 20), c(0xe0ad52), s * .21, .14, .47); put(h, cyl(.16, .16, .03, 20), c(0xbfe0e4), s * .21, .14, .46, { rx: H }); put(h, ball(.05, 10), ink, s * .21, .14, .5); put(g, ball(.24, 14), c(0xe2a196), s * .52, -.6, .55); } put(h, cyl(.5, .52, .16, 24), c(0xd1a03c), 0, .46, 0); put(h, ball(.13, 12), c(0xfff2c4), 0, .5, .5); }
  return { body: fuse(g), head: fuse(h) };
}
