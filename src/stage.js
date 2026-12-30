// 그리는 틀: 렌더러, 빛, 카메라, 번짐
import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";

// 날마다 다른 빛 [햇빛 색, 세기, 하늘 색, 주변 빛, 창살 빛]. 첫날 아침부터 마지막 날 밤까지
const MOOD = [[0xffd6a0, 2.7, 0xffffff, .52, .05], [0xffe2b8, 2.9, 0xf4fbff, .56, .06], [0xffcf94, 2.8, 0xffeedd, .5, .06], [0xd8e2ea, 2.1, 0x9fb2bd, .6, .015], [0xffe0ae, 2.9, 0xffffff, .55, .06], [0xffb878, 2.8, 0xffc49a, .46, .08], [0xf29a6c, 2.4, 0xd9886e, .44, .06], [0x9fb4e6, 1.7, 0x2f3f6b, .52, .02]];
export function stage(holder, { calm, touch }) {
  const low = touch || /[?&]low/.test(location.search), test = /[?&]bench/.test(location.search), r = new THREE.WebGLRenderer({ antialias: low, powerPreference: "high-performance" }); r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.04; r.info.autoReset = false; r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap; r.domElement.setAttribute("aria-hidden", "true"); holder.append(r.domElement);
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(32, 1, 1, 90), pm = new THREE.PMREMGenerator(r); scene.background = new THREE.Color(0x2c2522); scene.fog = new THREE.Fog(0x6b4a34, 34, 90); scene.environment = pm.fromScene(new RoomEnvironment(), .03).texture; scene.environmentIntensity = .34; pm.dispose();
  const hemi = new THREE.HemisphereLight(0xffe9c8, 0x5e3826, .5), key = new THREE.DirectionalLight(0xffd29a, 2.7); key.position.set(-8, 15, 12); key.target.position.set(0, 1.5, 0); key.castShadow = true; Object.assign(key.shadow.camera, { left: -13, right: 14, top: 10, bottom: -8, near: 2, far: 40 }); key.shadow.mapSize.set(low ? 1024 : 2048, low ? 1024 : 2048); key.shadow.bias = -.0006; key.shadow.normalBias = .03; key.shadow.radius = 3; scene.add(hemi, key, key.target);
  const back = new THREE.DirectionalLight(0xffbf7a, 1.2); back.position.set(6, 9, -9); const spark = new THREE.PointLight(0xb59aff, 0, 7, 2); scene.add(back, spark);
  if (low) { r.shadowMap.autoUpdate = false; r.shadowMap.needsUpdate = true; } // 약한 기기에서는 방의 그림자를 한 번만 굽는다
  let comp = null, bloom; if (!low) { comp = new EffectComposer(r, new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: 4 })); bloom = new UnrealBloomPass(new THREE.Vector2(4, 4), .2, .45, 1.3); comp.addPass(new RenderPass(scene, cam)); comp.addPass(bloom); comp.addPass(new OutputPass()); }
  let w = 1, h = 1, tall = false, pr = Math.min(devicePixelRatio || 1, low ? 1.6 : 2), drop = 0, slow = 0, n = 0, shake = 0, pan = 0, wide = 9, zoom = 0, sky = null, light = null; const from = new THREE.Vector3(), aim = new THREE.Vector3(), eye = new THREE.Vector3(), to = new THREE.Vector3(), hit = new THREE.Vector3(), v = new THREE.Vector3();
  /** 아래에서 아랫판이 가리는 높이만큼 장면을 위로 올린다 */
  function size(under = drop) { drop = under; w = holder.clientWidth; h = holder.clientHeight; if (!w || !h) return; tall = w / h < .9; r.setPixelRatio(pr); r.setSize(w, h, false); if (comp) { comp.setPixelRatio(pr); comp.setSize(w, h); bloom.setSize(w * pr / 2, h * pr / 2); } cam.aspect = w / h; place(true); }
  function place(now) {
    const vis = Math.max(.4, 1 - drop / h);
    if (tall) { cam.fov = 36; const d = Math.max(15, wide / (2 * Math.tan(cam.fov * Math.PI / 360) * cam.aspect)); from.set(pan + d * .42, 3 + d * .3, d * .88); aim.set(pan - .1, h < 620 ? 2.3 : 2.7, 0); }
    else { cam.fov = 28; const t = Math.tan(cam.fov * Math.PI / 360), d = Math.max(20 / (2 * t * cam.aspect), (h < 520 ? 9.6 : 8.9) / (2 * t * vis)); from.set(-.9, 3.6 + d * .16, d); aim.set(-.3, h < 520 ? 3.35 : 3.7, 0); }
    cam.setViewOffset(w, h, 0, drop / 2, w, h); cam.updateProjectionMatrix(); if (now) { eye.copy(from); to.copy(aim); }
  }
  return {
    r, scene, cam, spark, low, size, get tall() { return tall; }, get w() { return w; }, get h() { return h; }, get pr() { return pr; }, settle() { zoom = shake = 0; place(true); },
    /** 폰 세로에서는 문을 세울 때 모든 문이 보이게 물러나고, 벨트가 돌면 다가가 따라간다 */
    pan(x, w = 9) { pan = x; wide = w; place(); }, jolt(k) { if (!calm) shake = Math.max(shake, k); },
    /** 큰 순간에 그 문 쪽으로 다가간다 */
    punch(x, y, z, k = 1) { if (!calm) { hit.set(x, y, z); zoom = Math.max(zoom, k); } },
    link(s, l) { sky = s; light = l; }, mood(d) { const [a, b, c, e, f] = MOOD[d]; key.color.setHex(a); key.intensity = b; sky.color.setHex(c).multiplyScalar(d === 7 ? 1 : 1.45); hemi.intensity = e; light.uniforms.k.value = f; scene.environmentIntensity = d === 7 ? .24 : .34; },
    project(x, y, z) { v.set(x, y, z).project(cam); return [(v.x * .5 + .5) * w, (-v.y * .5 + .5) * h]; },
    draw(dt, t) {
      const k = calm ? 1 : Math.min(1, dt * 3); eye.lerp(from, k); to.lerp(aim, k); cam.position.copy(eye); v.copy(to); if (zoom > .001) { const z = zoom * .13; cam.position.lerp(hit, z); v.lerp(hit, z * 1.6); zoom *= Math.exp(-dt * 3.6); } if (!calm) { cam.position.x += Math.sin(t * .23) * .1; cam.position.y += Math.sin(t * .31) * .06; } if (shake > .001) { cam.position.x += (Math.random() - .5) * shake; cam.position.y += (Math.random() - .5) * shake; shake *= Math.exp(-dt * 7); } cam.lookAt(v); spark.intensity *= Math.exp(-dt * 7); r.info.reset(); comp ? comp.render(dt) : r.render(scene, cam);
      n++; if (!test && n > 40) { slow = slow * .95 + dt * .05; if (slow > .042 && n % 50 === 0 && pr > .75) { pr = Math.max(.75, pr * .8); size(); } } // 느린 기기에서는 해상도를 낮춘다
    },
    stop() { comp?.dispose(); r.dispose(); r.domElement.remove(); },
  };
}
