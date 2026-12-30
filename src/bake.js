// 그리기 횟수를 줄이는 도구. 움직이지 않는 것은 재질마다 하나로 합치고, 여럿인 것은 한 번에 찍는다
import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
const flat = (e, inv, tint) => { const g = e.geometry.index ? e.geometry.toNonIndexed() : e.geometry.clone(); for (const k of Object.keys(g.attributes)) if (!["position", "normal", "uv", "tile"].includes(k)) g.deleteAttribute(k); g.applyMatrix4(inv.clone().multiply(e.matrixWorld)); if (tint) { g.deleteAttribute("uv"); const c = e.material.color, n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) c.toArray(a, i * 3); g.setAttribute("color", new THREE.BufferAttribute(a, 3)); } return g; };
const parts = (root) => { root.updateMatrixWorld(true); const out = []; root.traverse((e) => { if (e.isMesh) out.push(e); }); return [out, root.matrixWorld.clone().invert()]; };
/** 재질마다 하나로 합친 새 묶음 */
export function bake(root) {
  const [list, inv] = parts(root), by = new Map(), g = new THREE.Group(); for (const e of list) { const k = e.material.uuid + e.castShadow; if (!by.has(k)) by.set(k, []); by.get(k).push(e); }
  for (const es of by.values()) { const m = new THREE.Mesh(mergeGeometries(es.map((e) => flat(e, inv))), es[0].material); m.castShadow = es[0].castShadow; m.receiveShadow = es[0].receiveShadow; m.renderOrder = es[0].renderOrder; g.add(m); } g.position.copy(root.position); g.rotation.copy(root.rotation); g.scale.copy(root.scale); return g;
}
/** 색을 꼭짓점에 옮겨 재질 하나로 만든 도형 */
export const fuse = (root) => { const [list, inv] = parts(root); return mergeGeometries(list.map((e) => flat(e, inv, true))); };
/** 같은 도형 여럿. 돌려주는 자리(at)를 옮기면 sync 때 한꺼번에 찍는다. 안 보이는 자리는 크기를 0으로 둔다 */
export function flock(parent, geo, mat, n, { cast = true, color = false, share = null } = {}) {
  const im = new THREE.InstancedMesh(geo, mat, n), at = share ?? Array.from({ length: n }, () => new THREE.Object3D()), zero = new THREE.Matrix4().makeScale(0, 0, 0); im.castShadow = cast; im.receiveShadow = true; im.frustumCulled = false; if (color) for (let i = 0; i < n; i++) im.setColorAt(i, new THREE.Color(1, 1, 1)); parent.add(im);
  return { im, at, tint(i, c) { im.setColorAt(i, c); im.instanceColor.needsUpdate = true; }, sync() { let any = false; at.forEach((o, i) => { if (!o.visible) return im.setMatrixAt(i, zero); any = true; if (o.parent) o.updateWorldMatrix(true, false); else { o.updateMatrix(); o.matrixWorld.copy(o.matrix); } im.setMatrixAt(i, o.matrixWorld); }); im.visible = any; im.instanceMatrix.needsUpdate = true; } };
}
