// 분류실에서 하루가 흘러가는 모습. 결과는 rules.js가 이미 정했고, 여기서는 보여 주기만 한다
import * as THREE from "three";
import * as M from "./models.js";
import * as GFX from "./gfx.js";
import { bake, flock, fuse } from "./bake.js";
import { BULBS, QUIRKS } from "./rules.js";
const { X, Y, Z, TINT, SIZE, put, round } = M, SPEED = 4.2, GAP = .56, EYE = 4.25, HOP = .24, HIT = .4, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), ease = (t) => t * t * (3 - 2 * t), col = (h) => new THREE.Color(h), DARK = col(0x3a3431), WARM = new THREE.Color(1.7, .92, .3), PASTE = [0xe0533d, 0x2f78b7, 0x3f9a5f, 0xeeb136];

export function world(st, { calm }) {
  const m = M.paints(st.low), root = new THREE.Group(), hall = M.still(m), flocks = [], add = (...a) => { const f = flock(root, ...a); flocks.push(f); return f; }; st.scene.add(root);
  const lampAt = Array.from({ length: BULBS }, (_, i) => M.cord((i + .5) / BULBS)); for (const p of lampAt) put(hall.g, M.cyl(.08, .1, .18, 12), m.oldbrass, p.x, p.y - .1, p.z, { cast: false }); root.add(bake(hall.g), hall.beam); st.link(hall.sky, hall.light); const belt = M.belt(); root.add(belt.mesh);
  // 문지기 넷의 얼굴
  const E = M.eyeParts(m), ring = add(E.ring, m.brass, 4), eyes = add(E.eye, m.fused, 4), iris = add(E.iris, m.tint, 4, { color: true, cast: false }), lids = add(E.lid, m.tint, 4, { color: true }), hammers = add(M.mallet(m), m.fused, 4), anvils = add(M.anvil(), m.fused, 4), cloths = add(M.drape(m), m.cloth, 4);
  const keepers = X.gate.map((x, i) => { const head = new THREE.Object3D(), ball = new THREE.Object3D(); head.position.set(x, EYE, Z.keeper - 1.02); ball.position.z = .2; head.add(ball, ring.at[i], lids.at[i]); ball.add(eyes.at[i], iris.at[i]); lids.at[i].position.z = .2; cloths.at[i].position.set(x, 0, Z.keeper - 1.62); anvils.at[i].position.set(x, Y, Z.anvil); return { x, head, ball, lid: lids.at[i], mallet: hammers.at[i], act: null, q: null, blink: 0, hit: 0, no: 0, swing: 9, reach: 1, ring: 9, color: col(0xffffff), at: new THREE.Vector3() }; });
  const wave = add(new THREE.TorusGeometry(1, .045, 8, 48), new THREE.MeshBasicMaterial({ transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }), 4, { color: true, cast: false }), hats = {}; for (const q of QUIRKS) { hats[q] = new THREE.Mesh(M.habit(q), m.fused); hats[q].castShadow = true; hats[q].visible = false; root.add(hats[q]); }
  // 상자 떼. 맨 뒤 둘은 밀수꾼이 들어 보이는 견본이다
  const LOTS = 46, mat = M.boxMat(), herd = [0, 1].map((hv) => { const f = add(M.boxGeo(hv), mat, LOTS), kind = new THREE.InstancedBufferAttribute(new Float32Array(LOTS * 2), 2); f.im.geometry.setAttribute("kind", kind); f.at.forEach((o) => { o.visible = false; }); return { ...f, kind }; });
  const dress = (hv, i, color, owner) => { herd[hv].kind.setXY(i, color, owner); herd[hv].kind.needsUpdate = true; herd[hv].at[i].visible = true; return herd[hv].at[i]; };
  // 물건과 번개 병
  const goods = [0, 1, 2, 3].map((k) => add(M.good(k), m.fused, 5)); for (const f of goods) f.at.forEach((o) => { o.visible = false; }); const J = M.jar(), JN = 14, jars = add(J.bolt, m.bolt, JN, { cast: false }); add(J.cap, m.brass, JN, { share: jars.at }); add(J.glass, m.glass, JN, { share: jars.at, cast: false }); jars.at.forEach((o) => { o.visible = false; });
  const flaps = add(round(.06, 1.75, .34, .02), m.dark, 5); flaps.at.forEach((o, i) => { o.position.set(X.in + .56, Y + 1.9, -.72 + i * .36); }); flaps.im.geometry = flaps.im.geometry.clone().translate(0, -.88, 0);
  const bulbs = add(new THREE.SphereGeometry(.2, 18, 12).scale(1, 1.18, 1), new THREE.MeshBasicMaterial(), BULBS, { color: true, cast: false }), lit = lampAt.map((p, i) => { bulbs.at[i].position.set(p.x, p.y - .36, p.z); return { on: true, k: 1 }; }), hg = new THREE.BufferGeometry().setFromPoints(bulbs.at.map((o) => o.position)), hc = new Float32Array(BULBS * 3); hg.setAttribute("color", new THREE.BufferAttribute(hc, 3)); const glowT = GFX.tex(GFX.glow(), { wrap: false }); root.add(new THREE.Points(hg, new THREE.PointsMaterial({ size: 1.7, map: glowT, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })));
  const hands = [[.1, .52, 0x2a2726], [.06, .76, 0xcf4f38]].map(([w, h, c], i) => { const e = new THREE.Mesh(round(w, h, .03, .01).clone().translate(0, h / 2 - .08, 0), new THREE.MeshBasicMaterial({ color: c })); e.position.set(3.42, 6.8, Z.back + 1.32 + i * .03); root.add(e); return e; });
  const door = new THREE.Mesh(round(.12, 2.1, 1.95, .05), new THREE.MeshBasicMaterial({ color: 0xd98f3c })); door.position.set(X.out + .36, 2.8, 0); root.add(door);
  // 불꽃과 종잇조각
  const N = 200, sg = new THREE.BufferGeometry(), sp = new Float32Array(N * 3), sc = new Float32Array(N * 3), bits = Array.from({ length: N }, () => ({ p: new THREE.Vector3(0, -9, 0), v: new THREE.Vector3(), life: 0, c: col(0), g: 0 })); let next = 0; sg.setAttribute("position", new THREE.BufferAttribute(sp, 3)); sg.setAttribute("color", new THREE.BufferAttribute(sc, 3)); const pts = new THREE.Points(sg, new THREE.PointsMaterial({ size: .24, map: glowT, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); pts.frustumCulled = false; root.add(pts);
  const burst = (x, y, z, n, color, force = 3, g = 7) => { for (let i = 0; i < (calm ? n / 4 : n); i++) { const b = bits[next++ % N]; b.p.set(x, y, z); b.v.set((Math.random() - .5) * 2, Math.random() * 1.2, (Math.random() - .3) * 1.6).multiplyScalar(force); b.life = .4 + Math.random() * .5; b.c.setHex(color); b.g = g; } };
  const scrap = add(new THREE.PlaneGeometry(.22, .15), new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: .8 }), 90, { color: true }), scraps = scrap.at.map((o) => { o.visible = false; return { o, v: new THREE.Vector3(), life: 0 }; }); let sn = 0; const confetti = (x, y, z, hex, n = 14) => { for (let i = 0; i < (calm ? 3 : n); i++) { const k = sn++ % 90, s = scraps[k]; s.o.position.set(x, y, z); s.o.rotation.set(Math.random() * 6, Math.random() * 6, 0); s.v.set((Math.random() - .5) * 6, 2.5 + Math.random() * 4, (Math.random() - .3) * 4); s.life = 1.5; scrap.tint(k, col(i % 3 ? hex : 0xf4e6c8)); } };
  // 밀수꾼
  const cast = {}, spots = [[X.win[0], 0], [X.win[1] + .25, 1]].map(([x]) => ({ x, who: null, up: 0, to: 0, held: null })), actor = (who) => (cast[who] ??= (() => { const p = M.crew(who), g = new THREE.Group(), head = new THREE.Mesh(p.head, m.fused); g.add(new THREE.Mesh(p.body, m.fused), head); g.scale.setScalar(1.5); g.visible = false; root.add(g); return { g, head }; })());

  let list = [], left = 0, on = () => {}, running = false, clock = 0, day = 0, stored = 0, trainBad = 0, slow = 0; const flying = [];
  const wipe = () => { for (const f of herd) f.at.forEach((o, i) => { o.visible = false; o.scale.setScalar(1); o.rotation.set(0, 0, 0); }); list = []; flying.length = 0; stored = 0; for (const f of goods) f.at.forEach((o) => { o.visible = false; }); jars.at.forEach((o) => { o.visible = false; }); slow = 0; };
  const toss = (o, to, long, high, end) => { o.visible = true; flying.push({ o, a: o.position.clone(), to, t: 0, long, high, end }); };
  const flash = (k, act, x, y, z) => { k.ring = 0; k.at.set(x, y, z); k.color.setHex(TINT[act]); k.hit = 1; k.blink = 1; };
  function crack(b, k) { // 망치가 닿는 순간
    const y = Y + .5, z = Z.anvil; b.o.visible = false; confetti(b.x, y + .3, z, PASTE[b.box.color]); st.jolt(.1);
    if (!b.box.jars) { if (!b.box.fake) { const f = goods[b.i % 4], o = f.at.find((q) => !q.visible); if (o) { o.position.set(b.x, y, z); o.scale.setScalar(1); toss(o, new THREE.Vector3(b.x + 1.2, -.9, z + 3.6), .9, 1.8, () => { o.visible = false; }); } } return on("open", b); }
    burst(b.x, y + .5, z, 22, 0x9a7be8, 3.6); st.spark.position.set(b.x, y + 1.4, z + 1); st.spark.intensity = 9; st.punch(b.x, y + 1.2, 0, 1); slow = .4;
    for (let j = 0; j < b.box.jars; j++) { const n = stored++, o = jars.at[n % JN], a = n * 2.1; o.position.set(b.x + j * .5, y, z); o.scale.setScalar(1.25); toss(o, new THREE.Vector3(X.tank + Math.cos(a) * .4, .56 + Math.floor(n / 3) * .5, Z.tank + Math.sin(a) * .4), .85 + j * .12, 3.1, () => { o.scale.setScalar(.6); burst(o.position.x, o.position.y + .4, o.position.z + .5, 5, 0xb9a6f0, 1.4); return true; }); } on("caught", b);
  }
  function leak(b) { burst(X.out + .2, Y + 1, .5, 26, 0x9a7be8, 4.4); st.spark.position.set(X.out - .4, Y + 1.7, 1.6); st.spark.intensity = 10; st.jolt(.16); st.punch(X.out, Y + 1.6, 0, .8); trainBad = .5; slow = .3; on("leak", b); }

  function step(dt) {
    clock += dt; for (const b of list) {
      if (b.at === "wait") { if (clock < b.i * GAP) continue; b.at = "belt"; b.x = X.in - .3; b.o.visible = true; on("in", b); }
      if (b.at === "belt") {
        const was = b.x, s = b.step; b.x += SPEED * dt;
        for (let i = 0; i < 4; i++) { const k = keepers[i]; if (was >= k.x || b.x < k.x) continue; if (i === s.miss) { k.no = 1; on("miss", b, i); } if (i !== s.gate) continue; if (s.full) { flash(k, "back", b.x, Y + b.h / 2, 0); k.no = 1; on("full", b, i); continue; } flash(k, s.act, b.x, Y + b.h / 2, 0); b.pop = 1; on("gate", b, i); if (s.act !== "pass") { b.at = s.act; b.t = 0; b.fx = k.x; b.k = k; if (s.act === "open") { k.swing = 0; k.reach = b.box.heavy ? .8 : 1.09; } } }
        if (b.at === "belt" && b.x > X.out) { b.at = "done"; b.o.visible = false; left--; b.box.jars ? leak(b) : on("load", b); }
      }
      if (b.at === "open") { b.t += dt; const t = clamp(b.t / HOP), e = ease(t); b.x = b.fx - .15 * e; b.z = Z.anvil * e; b.y = Y + .04 * e + Math.sin(t * Math.PI) * .9; if (b.t >= HIT) { b.at = "done"; left--; crack(b, b.k); } }
      if (b.at === "back") { b.t += dt / .55; const t = clamp(b.t); b.x = b.fx; b.z = -.55 * t; b.y = Y + ease(t) * 3.7; b.o.scale.setScalar(1 - .68 * ease(t)); b.o.rotation.y = t * 5; if (t >= 1) { b.at = "done"; b.o.visible = false; left--; b.k.hit = .6; burst(b.fx, 5.5, -.6, 5, 0xffe2b0, 1.4, 2); on("back", b); } }
    }
    day += ((list.length ? 1 - left / list.length : 0) - day) * Math.min(1, dt * 1.5); belt.t.offset.x -= SPEED * dt / 2; if (running && left <= 0 && !flying.length) { running = false; on("end"); }
  }
  // 되감기: 기차에서 거꾸로 돌아온 상자가 문마다 멈추며 왜 지나쳤는지 보여 준다
  let film = null; const BACK = .55, MOVE = .24, STAY = .42;
  function rewind(dt) {
    const f = film, b = f.b, was = b.x; f.t += dt; if (f.t < BACK) { const u = ease(f.t / BACK); b.x = X.out + (X.in - X.out) * u; day = 1 - u; belt.t.offset.x += SPEED * 4 * dt / 2; return; }
    const t = f.t - BACK, n = Math.floor(t / (MOVE + STAY)), u = t - n * (MOVE + STAY), from = n ? X.gate[f.stops[n - 1].gate] : X.in, stop = f.stops[n]; b.x = stop ? from + (X.gate[stop.gate] - from) * ease(clamp(u / MOVE)) : from + (X.out - from) * clamp((t - f.stops.length * (MOVE + STAY)) / .4); belt.t.offset.x -= Math.max(0, b.x - was) / 2;
    if (stop && u >= MOVE && f.done < n) { f.done = n; const k = keepers[stop.gate]; k.hit = .8; k.blink = 1; if (stop.why !== "pass") k.no = .7; b.pop = .8; on("stop", b, n); } if (!stop && b.x >= X.out) stopFilm(true);
  }
  function stopFilm(leaked) { const f = film; if (!f) return; film = null; f.b.o.visible = false; list = []; day = 1; if (leaked) { burst(X.out + .2, Y + 1, .5, 16, 0x9a7be8, 3.6); trainBad = .5; } on("end"); }
  const look = new THREE.Vector3();
  function frame(dt, t, speed) {
    if (film) rewind(dt); slow = Math.max(0, slow - dt); const pace = speed * (slow > 0 && !calm && speed < 1.5 ? .32 : 1); if (running) for (let r = dt * pace; r > 0; r -= .03) step(Math.min(.03, r)); else if (!film) belt.t.offset.x -= dt * .25;
    for (const b of list) if (b.o.visible) { b.pop = Math.max(0, (b.pop ?? 0) - dt * 3.2 * pace); b.o.position.set(b.x, b.y + (b.at === "belt" && !calm ? Math.abs(Math.sin(b.x * 5)) * .015 : 0), b.z); if (b.at !== "back") b.o.scale.setScalar(1 + (calm ? 0 : Math.sin(clamp(b.pop) * Math.PI) * .3)); }
    const near = list.some((b) => b.at === "belt" && b.x < X.in + 2); flaps.at.forEach((f, i) => { f.rotation.z += ((near ? .8 : 0) + (calm ? 0 : Math.sin(t * 7 + i * 3) * .03) - f.rotation.z) * Math.min(1, dt * 14); });
    keepers.forEach((k, i) => {
      const open = k.open; for (const o of [ring.at[i], eyes.at[i], iris.at[i], lids.at[i]]) o.visible = open; cloths.at[i].visible = !open; k.mallet.visible = anvils.at[i].visible = open && k.act === "open"; wave.at[i].visible = k.ring < 1; if (!open) return;
      let best = null, d = 5; for (const b of list) if (b.o.visible && b.at !== "wait" && Math.abs(b.x - k.x) < d && b.x < k.x + .8) { d = Math.abs(b.x - k.x); best = b; } if (best) look.set(best.x - k.x, best.y + .5 - EYE, best.z + 1.3); else look.set(Math.sin(t * .5 + i * 2) * 1.2, -.9 + Math.sin(t * .37 + i) * .3, 3);
      const q = Math.min(1, dt * 12), ry = Math.atan2(look.x, Math.max(.6, look.z)), rx = -Math.atan2(look.y, Math.hypot(look.x, Math.max(.6, look.z))); k.ball.rotation.y += (clamp(ry, -.75, .75) - k.ball.rotation.y) * q; k.ball.rotation.x += (clamp(rx, -.5, .66) - k.ball.rotation.x) * q; k.hit = Math.max(0, k.hit - dt * 2.6); k.no = Math.max(0, k.no - dt * 2); const h = calm ? 0 : ease(clamp(k.hit)); k.head.position.z = Z.keeper - 1.02 + h * .55; k.head.scale.setScalar(1 + h * .2); k.head.rotation.x = h * .18; k.head.rotation.y = calm ? 0 : Math.sin(k.no * 22) * k.no * .3;
      k.blink = Math.max(0, k.blink - dt * 4.5); if (!calm && Math.random() < dt * .18) k.blink = 1; const sleepy = !k.act ? 1.15 : k.q === "sleepy" ? .95 : k.q === "grudge" ? .7 : .45; k.lid.rotation.x = -.8 + sleepy * .5 + Math.sin(clamp(k.blink) * Math.PI) * .8;
      k.swing += dt * (running ? pace : 1); const rest = 0, s = k.swing, up = -.75, out = calm ? 0 : s < .16 ? ease(s / .16) : s < HIT + .1 ? 1 : 1 - ease(clamp((s - HIT - .1) / .45)); let a = rest; if (s < .16) a = rest + (up - rest) * ease(s / .16); else if (s < HIT) a = up + (k.reach - up) * ((s - .16) / (HIT - .16)) ** 2.2; else if (s < 1) a = k.reach + .25 * Math.max(0, 1 - (s - HIT) * 9) + (rest - k.reach) * ease(clamp((s - HIT - .08) / .4)); k.mallet.rotation.z = calm ? 0 : a; k.mallet.rotation.y = (1 - out) * .95; k.mallet.scale.setScalar(.8 + .2 * out); k.mallet.position.set(k.x + 1.625 - .345 * out, 2.2 + (Y - 1.65) * out + Math.sin(out * Math.PI) * 1.1, -1.5 + (Z.anvil + 1.5) * out);
      k.ring += dt * 2.1; const w = wave.at[i]; w.position.copy(k.at); w.scale.setScalar(.8 + k.ring * 1.5); wave.tint(i, col(0).copy(k.color).multiplyScalar(Math.max(0, 1 - k.ring) * 1.1)); const hat = k.q && hats[k.q]; if (hat) { hat.position.copy(k.head.position); hat.quaternion.copy(k.head.quaternion); hat.scale.copy(k.head.scale); }
    });
    for (let i = flying.length - 1; i >= 0; i--) { const p = flying[i]; p.t += dt * (running ? pace : 1) / p.long; const u = clamp(p.t); p.o.position.lerpVectors(p.a, p.to, u); p.o.position.y += Math.sin(u * Math.PI) * p.high; p.o.rotation.y = u * 6; if (u >= 1) { flying.splice(i, 1); p.end?.(); } }
    bits.forEach((b, i) => { b.life -= dt; if (b.life > 0) { b.v.y -= b.g * dt; b.p.addScaledVector(b.v, dt); } const k = Math.max(0, b.life) * 1.5; b.p.toArray(sp, i * 3); sc[i * 3] = b.c.r * k; sc[i * 3 + 1] = b.c.g * k; sc[i * 3 + 2] = b.c.b * k; }); sg.attributes.position.needsUpdate = sg.attributes.color.needsUpdate = true;
    for (const s of scraps) { if (s.life <= 0) { s.o.visible = false; continue; } s.life -= dt; s.o.visible = true; s.v.y -= 9 * dt; s.v.multiplyScalar(1 - dt * 1.2); s.o.position.addScaledVector(s.v, dt); s.o.rotation.x += dt * 7; s.o.rotation.y += dt * 4; if (s.o.position.y < .05) { s.o.position.y = .05; s.v.set(0, 0, 0); } s.o.scale.setScalar(clamp(s.life * 2)); }
    lit.forEach((b, i) => { b.k += ((b.on ? 1 : 0) - b.k) * Math.min(1, dt * 9); const f = b.k * (b.on && !calm ? 1 + Math.sin(t * 2.1 + i * 1.7) * .05 : 1), c = col(0).copy(DARK).lerp(WARM, clamp(f)); bulbs.tint(i, c); hc[i * 3] = f * .5; hc[i * 3 + 1] = f * .29; hc[i * 3 + 2] = f * .1; }); hg.attributes.color.needsUpdate = true;
    trainBad = Math.max(0, trainBad - dt); door.material.color.setHex(trainBad > 0 ? 0x7a5cc4 : 0xd98f3c); hands[0].rotation.z = -(9 + day * 9) / 12 * Math.PI * 2; hands[1].rotation.z = -day * 9 * Math.PI * 2;
    for (const s of spots) { s.up += (s.to - s.up) * (calm ? 1 : Math.min(1, dt * 4)); if (!s.who) continue; const a = actor(s.who); a.g.visible = s.up > .02; a.g.position.set(s.x, 2.9 + s.up * 3.25, Z.back - .8); if (!calm) { a.head.rotation.y = Math.sin(t * .8 + s.x) * .4; a.head.rotation.x = Math.max(0, Math.sin(t * 1.3)) * .2; a.g.rotation.z = Math.sin(t * 1.1) * .03; } if (s.held) { s.held.visible = s.up > .6; s.held.position.set(s.x + .75, 4.62, Z.back + .75); s.held.rotation.y = calm ? .4 : .4 + Math.sin(t * 1.4) * .5; s.held.scale.setScalar(.66); } }
    for (const f of flocks) f.sync();
  }
  st.r.compile(st.scene, st.cam); // 처음 보이는 순간에 멈칫하지 않게 미리 준비한다
  return {
    frame, X, Y, Z, get running() { return running; }, mood: (d) => st.mood(d),
    /** 문 하나의 겉모습 */
    setGate(i, act, open, q) { const k = keepers[i], c = col(TINT[act ?? "none"]); if (k.act !== act) k.blink = 1; Object.assign(k, { act, open, q }); iris.tint(i, c); lids.tint(i, c); }, habits() { for (const q of QUIRKS) hats[q].visible = keepers.some((k) => k.open && k.q === q); },
    /** 창밖에 누가 보이는지. held는 들어 보일 상자 { color, owner, heavy } */
    window(whos, held = [], now = calm) { spots.forEach((s, i) => { if (s.who && s.who !== whos[i] && !whos.includes(s.who)) actor(s.who).g.visible = false; if (s.who !== whos[i]) s.up = 0; if (s.held) { s.held.visible = false; s.held = null; } s.to = whos[i] ? 1 : 0; if (whos[i]) { s.who = whos[i]; const b = held[i]; if (b) { const n = LOTS - 1 - i; s.held = dress(b.heavy, n, b.color, b.owner); } } if (now) s.up = s.to; }); },
    bulbs(n, quiet, top = BULBS) { lit.forEach((b, i) => { bulbs.at[i].visible = i < top; const v = i < n; if (b.on && !v && !quiet) { const p = lampAt[i]; burst(p.x, p.y - .3, p.z, 12, 0xffc062, 2.6); } b.on = v; if (quiet) b.k = +v; }); },
    /** 하루를 튼다. steps는 rules.run의 결과 */
    play(boxes, steps, tell) { wipe(); clock = day = 0; on = tell; const n = [0, 0]; list = boxes.map((box, i) => { const hv = box.heavy, o = dress(hv, n[hv]++, box.color, box.owner); o.visible = false; return { o, box, step: steps[i], i, at: "wait", x: X.in, y: Y, z: 0, h: SIZE[hv][1] }; }); left = list.length; running = true; },
    /** 샌 상자 하나를 되감아 본다. stops는 rules.slip의 trail */
    film(box, stops, tell) { film = null; for (const b of list) b.o.visible = false; on = tell; const o = dress(box.heavy, 0, box.color, box.owner); o.scale.setScalar(1); o.rotation.set(0, 0, 0); const b = { o, box, i: 0, at: "belt", x: X.out, y: Y, z: 0, h: SIZE[box.heavy][1] }; list = [b]; if (calm) { stops.forEach((_, i) => tell("stop", b, i)); film = { b, stops }; return stopFilm(false); } film = { b, stops, t: 0, done: -1 }; }, skip() { stopFilm(false); }, get filming() { return !!film; },
    /** 폰 세로에서 따라갈 자리. 지금 문에 걸린 상자가 먼저다 */
    hot() { const e = list.filter((b) => b.at === "open" || b.at === "back"), a = e.length ? e : list.filter((b) => b.at === "belt"); return a.length ? a.reduce((s, b) => s + b.x, 0) / a.length : 0; },
    clear() { film = null; wipe(); running = false; day = 0; },
  };
}
