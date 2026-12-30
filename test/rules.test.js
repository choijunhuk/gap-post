import test from "node:test";
import assert from "node:assert/strict";
import { ACTS, ASKS, BULBS, CREW, DAYS, QUIRKS, UNLOCKS, belt, board, bulbsAfter, choices, close, copied, dayOf, dim, gaps, letter, newRun, offers, pack, peeked, pick, pool, run, slip, TIERS, tricks, visitors } from "../src/rules.js";
import { best, coming, guesses, play, worth } from "./bots.js";
import { ASK, CREW as TALK, HABITS, askName, offerText, ruse, tip, trace, TIER } from "../src/words.js";

const box = (owner, color, heavy, jars = 0, more) => ({ owner, color, heavy, jars, ...more }), G = (ask, v, act, q) => ({ ask, v, act, q }), day = { bench: 6, home: [null, 1, 2, 3, 0] }, acts = (r) => r.steps.map((s) => s.act);
test("처음 걸리는 문이 처리하고, 순서를 바꾸면 결과가 달라진다", () => {
  const boxes = [box(1, 1, 1), box(0, 2, 1, 2), box(2, 2, 0)], a = run([G("owner", 1, "pass"), G("heavy", 1, "open")], boxes, { ...day, bench: 1 }); assert.deepEqual(acts(a), ["pass", "open", "pass"]); assert.equal(a.caught, 2);
  const b = run([G("heavy", 1, "open"), G("owner", 1, "pass")], boxes, { ...day, bench: 1 }); assert.deepEqual(acts(b), ["open", "pass", "pass"]); assert.ok(b.steps[1].full); assert.equal(b.leaked, 2);
});
test("빈 자리가 있어도 문의 번호는 그대로다", () => assert.equal(run([null, G("color", 0, "open")], [box(0, 0, 0, 1)], day).steps[0].gate, 1));
test("살피는 것마다 걸리는 상자가 맞다", () => {
  const hit = (ask, v, boxes) => run([G(ask, v, "back")], boxes, day).steps.map((s) => +(s.gate === 0)).join("");
  assert.equal(hit("same", 3, [...Array(5).fill(box(0, 1, 0)), box(0, 2, 0)]), "000110"); assert.equal(hit("odd", 0, [box(1, 1, 0), box(1, 2, 0), box(0, 2, 0)]), "010"); assert.equal(hit("bare", 1, [box(0, 1, 1), box(1, 1, 1), box(0, 1, 0)]), "100"); assert.equal(hit("follow", 0, [box(0, 1, 0), box(0, 1, 0), box(0, 2, 0), box(0, 1, 0)]), "0100"); assert.equal(hit("early", 10, Array(12).fill(box(0, 1, 0))), "111111111100");
});
test("문지기의 버릇", () => {
  const three = Array(4).fill(box(0, 0, 0, 1)), one = { ...day, bench: 1 }; assert.deepEqual([run([G("color", 0, "open", "strong")], three, one).caught, run([G("color", 0, "open")], three, one).caught], [3, 1]); assert.equal(run([G("color", 0, "open", "grudge")], three, one).caught, 4);
  assert.equal(run([G("color", 0, "back", "kind")], [box(0, 0, 0)], day).wronged, 0); assert.equal(run([G("color", 0, "back")], [box(0, 0, 0)], day).wronged, 1); const z = run([G("color", 0, "open", "sleepy"), G("color", 0, "back")], three, day); assert.deepEqual(z.steps.map((s) => s.gate), [1, 0, 0, 0]); assert.equal(z.steps[0].miss, 0); assert.deepEqual(copied([G("color", 0, "open", "shy"), G("color", 1, "open")]).map((g) => !!g), [false, true]);
});
test("전구: 샌 만큼 꺼지고, 하나도 안 새면 하나 켜진다", () => { assert.equal(dim({ leaked: 2, wronged: 7 }), 4); assert.equal(dim({ leaked: 0, wronged: 2 }), -1); assert.equal(bulbsAfter(BULBS, { leaked: 0, wronged: 0 }), BULBS); assert.equal(bulbsAfter(2, { leaked: 5, wronged: 0 }), 0); });
test("첫날은 빨강을 뜯는 문 하나로 언제나 깨끗이 막힌다", () => { for (let seed = 0; seed < 150; seed++) { const r = { ...newRun(seed, 0), gates: [G("color", 0, "open")] }, t = belt(r), x = run(board(r), t.boxes, t.day); assert.deepEqual([x.caught, x.leaked, x.wronged], [5, 0, 0]); } });
test("밀수꾼의 성격: 까마귀는 늘 도장을, 생쥐는 늘 작게, 고양이는 빈 상자를 먼저, 두더지는 쓴 꾀를 다시 쓰지 않는다", () => {
  const d = { ...dayOf(newRun(3, 4), 4) }; assert.ok(tricks(d, "crow").every((t) => t.owner)); assert.ok(tricks(d, "mouse").every((t) => t.how !== "big")); assert.ok(tricks(d, "mole", [{ owner: 1, color: 1, how: "big" }]).every((t) => t.owner !== 1 || t.how !== "big")); assert.equal(pack({ owner: 0, color: 1, how: "small" }, d, "cat").filter((b) => b.fake).length, CREW.cat.fakes);
  for (let seed = 0; seed < 60; seed++) { const r = { ...newRun(seed, 4), crew: ["cat", "crow", "mole"] }, mine = belt(r).boxes.filter((b) => b.who === "cat"), firstReal = mine.findIndex((b) => !b.fake); assert.ok(mine.slice(firstReal).every((b) => !b.fake)); }
});
test("밀수꾼은 오늘의 문을 모른다", () => { for (let seed = 0; seed < 30; seed++) { const r = { ...newRun(seed, 4), d: 3, past: [[G("color", 0, "open")], [G("owner", 0, "open")], [G("heavy", 1, "open")]] }; assert.deepEqual(belt({ ...r, gates: [G("color", 1, "open")] }), belt({ ...r, gates: [] })); } });
test("어제 걸린 꾸밈으로는 다시 오지 않고, 봐주던 단골의 도장을 훔친다", () => { const r = { ...newRun(1, 0), d: 1 }; assert.ok(gaps(dayOf(r), "raccoon", [[G("color", 0, "open")]]).every((t) => t.color !== 0)); const s = { ...newRun(1, 0), d: 5, crew: ["raccoon", "mouse", "raccoon"] }, trust = [G("owner", 1, "pass"), G("color", 0, "open"), G("color", 1, "open"), G("color", 2, "open"), G("color", 3, "open")]; assert.ok(gaps({ ...dayOf(s), bench: 99 }, "raccoon", [trust]).every((t) => t.owner === 1)); });
test("커튼을 치면 그날의 문이 비고, 편지는 정말 올 꾀를 알려 준다", () => { const r = { ...newRun(5, 4), d: 2, past: [[], [G("color", 0, "open")]] }; assert.equal(pick(r, { kind: "curtain" }).past.at(-1), null); const l = pick(r, { kind: "letter" }); assert.deepEqual(letter(l).t, belt(l).sends[0].t); assert.equal(letter({ ...r, tip: null }), null); assert.ok(letter(newRun(5, 4)), "뒤의 판은 첫날에 편지를 받는다"); });
test("고르기: 셋이고 서로 다르며, 이미 가진 문과 버릇은 나오지 않는다", () => {
  for (let no = 0; no < 6; no++) for (let seed = 0; seed < 40; seed++) { let r = newRun(seed, no); for (let d = 0; d < DAYS - 1; d++) { const t = belt(r); r = { ...close(r, t, { leaked: 1, wronged: 0 }), bulbs: 9 }; const o = offers(r); if (!no && r.d < 3) { assert.equal(o.length, 0); continue; } assert.equal(o.length, 3); assert.equal(new Set(o.map((x) => x.kind)).size, 3); for (const x of o) { if (x.kind === "ask") assert.ok(!r.asks.includes(x.ask) && pool(no).includes(x.ask)); if (x.kind === "quirk") assert.ok(!r.quirks.includes(x.q) && x.at < dayOf(r).gates); assert.ok(offerText(x)[1]); } r = pick(r, o[seed % 3]); } }
});
test("판마다 단골의 색, 밀수꾼, 시작하는 문이 달라지고, 판을 마칠 때마다 문이 하나씩 열린다", () => { const runs = Array.from({ length: 40 }, (_, i) => newRun(i, 4)); for (const f of [(r) => r.home.join(), (r) => r.crew.join(), (r) => r.asks.join(), (r) => r.quirks.join()]) assert.ok(new Set(runs.map(f)).size > 3); for (const r of runs) { assert.equal(new Set(r.crew).size, 3); assert.equal(visitors(r, 7).length, 2); } for (let n = 0; n < UNLOCKS.length; n++) assert.equal(pool(n + 1).length, pool(n).length + 1); });
test("같은 판의 같은 하루는 언제나 같다", () => assert.deepEqual(belt(newRun(9, 3)), belt(newRun(9, 3))));

test("되감기의 자국은 실제로 지나친 문과 같고, 까닭이 맞다", () => {
  let seen = 0; for (let seed = 0; seed < 60; seed++) for (const no of [0, 4]) {
    const all = choices(Object.keys(ASKS)), r = { ...newRun(seed, no), d: 4, asks: Object.keys(ASKS), past: [[]], quirks: ["sleepy", "strong", null, null], gates: [0, 1, 2].map((i) => (seed % 5 === i ? null : { ...all[(seed * 7 + i * 5) % all.length], act: ACTS[(seed + i) % 3] })) }, t = belt(r), g = board(r), s = slip(g, t.boxes, t.day), x = run(g, t.boxes, t.day);
    if (!s) { assert.equal(x.leaked, 0); continue; } seen++; const step = x.steps[s.i], b = t.boxes[s.i]; assert.ok(b.jars && step.act === "pass"); assert.deepEqual([s.box.owner, s.box.color, s.box.heavy], [b.owner, b.color, b.heavy]);
    if (step.gate < 0) { assert.equal(s.trail.length, g.length); assert.ok(s.trail.every((q) => ["empty", "miss", "sleep"].includes(q.why))); } else { assert.equal(s.trail.at(-1).why, step.full ? "full" : "pass"); assert.equal(s.trail.length, step.gate + 1); }
    s.trail.forEach((q, k) => { assert.equal(q.gate, k); assert.equal(q.why === "empty", !g[k]); if (q.why === "miss" && ["color", "owner", "heavy"].includes(q.ask)) { assert.equal(q.got, b[q.ask]); assert.notEqual(q.got, q.v); } if (q.why === "miss" && q.ask === "same") assert.ok(q.got <= 3); if (q.why === "sleep") assert.equal(k, step.miss); assert.doesNotMatch(trace(q, s.box), /undefined/); });
  } assert.ok(seen > 40);
});
test("샌 상자의 자국은 다음 날로 넘어가고, 안 새면 비어 있다", () => { const r = { ...newRun(3, 0), gates: [] }, t = belt(r); assert.equal(close(r, t, run(board(r), t.boxes, t.day)).mark.trail[0].why, "empty"); const k = { ...r, gates: [G("color", 0, "open")] }; assert.equal(close(k, t, run(board(k), t.boxes, t.day)).mark, null); });
test("어려운 단계: 대목은 둘씩 일찍 오고, 밤 급행은 표시한 문 하나만 훔쳐본다", () => {
  assert.equal(TIER.length, TIERS.length); assert.equal(newRun(1, 3, 1).bulbs, 12); assert.equal(visitors(newRun(1, 3, 1), 3).length, 2); assert.equal(visitors(newRun(1, 3), 3).length, 1); let moved = 0;
  for (let seed = 0; seed < 40; seed++) {
    const r = { ...newRun(seed, 4, 2), d: 3, past: [[G("color", 0, "open")], [G("owner", 0, "open")], [G("heavy", 1, "open")]] }, p = peeked(r), put = (i, x) => ({ ...r, gates: [0, 1, 2].map((k) => (k === i ? x : null)) }), none = belt(put(-1)); assert.ok(p >= 0 && p < dayOf(r).gates);
    for (const i of [0, 1, 2]) { const b = belt(put(i, G("owner", none.sends[0].t.owner, "open"))); if (i !== p) assert.deepEqual(b, none); else if (JSON.stringify(b.sends) !== JSON.stringify(none.sends)) moved++; }
    const shy = { ...put(p, G("color", 1, "open")), quirks: [0, 1, 2, 3].map((i) => (i === p ? "shy" : null)) }; assert.deepEqual(belt(shy), belt({ ...shy, gates: [] })); assert.ok(offers({ ...r, bulbs: 5 }).every((o) => o.kind !== "letter"));
  } assert.ok(moved > 5, `${moved}`);
});
test("뒤의 단계일수록 어렵고, 잘하면 마지막 단계도 이길 수 있다", () => { const won = (n, tier) => Array.from({ length: 12 }, (_, i) => play(n, i * 17 + 3, 4, undefined, tier)).filter((x) => x.won).length, a = [0, 1, 2].map((t) => won("영리", t)); assert.ok(a[0] > a[1] && a[1] > a[2] && a[2] >= 2, a.join()); for (const t of [1, 2]) for (const n of ["아무나", "고정", "정직"]) assert.ok(won(n, t) <= 1, n); });

const line = []; for (const no of [0, 4]) for (const seed of [7, 36, 65]) { let r = newRun(seed, no), old = null; for (let d = 0; d < DAYS; d++) { const b = guesses(r, coming(r)), top = best(r, b)[0]; line.push({ no, d, v: top.v, held: old && worth(r, old, b), key: JSON.stringify(top.g.map((g) => [g.ask, g.v, g.act])) }); old = top.g; r = { ...r, gates: top.g }; const t = belt(r), x = run(board(r), t.boxes, t.day); r = { ...close(r, t, x), bulbs: BULBS }; const o = offers(r); if (o.length) r = pick(r, o[0]); } }
test("답이 굳지 않는다: 어제 가장 좋았던 문은 오늘 크게 처지고, 같은 묶음이 거의 되풀이되지 않는다", () => { const later = line.filter((x) => x.held !== null); assert.ok(later.reduce((s, x) => s + x.v - x.held, 0) / later.length > 12); assert.ok(later.filter((x) => x.v - x.held < 3).length / later.length < .2); assert.ok(new Set(line.map((x) => x.key)).size > line.length * .7); });
test("봇의 결과가 벌어진다: 두루 막는 문은 끝까지 가고, 고정한 문과 어제만 막는 문은 무너진다", () => { for (const no of [0, 4]) { const won = (n) => Array.from({ length: 12 }, (_, i) => play(n, i * 17 + 3, no)).filter((x) => x.won).length; assert.ok(won("영리") >= 10); for (const n of ["문 없음", "아무나", "고정", "정직"]) assert.ok(won(n) <= 2, n); } });
test("화면의 말이 빠짐없고, 쓰지 않기로 한 기호가 없다", () => { for (const a of Object.keys(ASKS)) { assert.ok(ASK[a]); for (const c of choices([a])) assert.ok(askName(c)); } for (const q of QUIRKS) assert.ok(HABITS[q]); for (const c of Object.keys(CREW)) assert.ok(TALK[c]); assert.equal(ACTS.length, 3); const all = JSON.stringify([ASK, HABITS, TALK, TIER]) + ["big", "small", "mixed"].flatMap((how) => [0, 2].map((owner) => ruse({ owner, color: 1, how }) + tip({ owner, color: 1, how }, 1) + tip({ owner, color: 1, how }, 2))).join(""); assert.doesNotMatch(all, /[·→—]|undefined/); });
