// 규칙을 시험하는 봇. 화면에 보이는 것만 쓴다
import { ACTS, DAYS, belt, board, choices, close, dayOf, letter, likely, peeked, newRun, offers, pick, random, run, sample, score, tricks } from "../src/rules.js";
const range = (n) => [...Array(n).keys()], part = (day) => 1 / day.who.length + (day.who.length > 1 ? .15 : 0);
export const allGates = (r) => choices(r.asks).flatMap((a) => ACTS.map((act) => ({ ...a, act })));
const at = (t, i, most) => t[Math.floor(i * t.length / most) % t.length];
/** 올 만한 꾸밈마다 벨트를 하나씩 미리 만들어 둔다 */
export function guesses(r, ts, most = 5) { const day = dayOf(r); return ts.length ? range(Math.min(most, Math.max(...ts.map((t) => t.length)))).map((i) => sample(day, day.who.map((who, k) => ({ who, part: part(day), t: at(ts[k] ?? ts[0], i, most) })), i * 13 + r.d * 97)) : []; }
const dress = (r, g) => g.map((x, i) => (x ? { ...x, q: r.quirks[i] ?? undefined } : null));
export const worth = (r, g, belts) => { const day = dayOf(r), d = dress(r, g); let s = 0; for (const b of belts) s += score(run(d, b, day)); return s / belts.length; };
/** 문을 하나씩 가장 낫게 놓는다 */
export function best(r, belts, wide = 5) {
  const all = allGates(r), n = dayOf(r).gates; let beam = [{ g: [], v: worth(r, [], belts) }], out = [...beam];
  for (let i = 0; i < n; i++) { const next = []; for (const { g } of beam) for (const x of all) for (let at = 0; at <= g.length; at++) { const y = [...g.slice(0, at), x, ...g.slice(at)]; next.push({ g: y, v: worth(r, y, belts) }); } next.sort((p, q) => q.v - p.v); beam = next.slice(0, wide); out.push(...next.slice(0, 60)); }
  return out.sort((p, q) => q.v - p.v || p.g.length - q.g.length);
}
export const coming = (r) => { const l = letter(r); return likely(r).map((t, i) => (l && !i ? [l.t] : t)); };
export const BOTS = {
  "문 없음": () => [],
  아무나: (r, rnd) => { const all = allGates(r); return range(dayOf(r).gates).map(() => all[Math.floor(rnd() * all.length)]); },
  고정: (r, rnd, m) => (m.keep = r.d < 4 || !m.keep ? best(r, guesses(r, [tricks(dayOf(r), r.crew[0])]))[0].g : m.keep), // 처음에 고른 좋은 문을 끝까지 둔다
  정직: (r, rnd, m) => best(r, guesses(r, m.last ? dayOf(r).who.map(() => [m.last]) : [tricks(dayOf(r), r.crew[0])]))[0].g, // 어제 당한 수법을 막는다
  어림: (r, rnd) => best(r, guesses(r, coming(r).map((t) => [t[Math.floor(rnd() * t.length)]])), 1)[0].g, // 올 만한 것 하나만 짐작해 막는다
  영리: (r) => { // 문을 하나 훔쳐보면, 내 문을 보고 바뀔 수법까지 몇 번 되짚는다
    let g = best(r, guesses(r, coming({ ...r, gates: [] })))[0].g; if (peeked(r) < 0) return g; let top = null; for (let k = 0; k < 4; k++) { const b = guesses(r, coming({ ...r, gates: g })), v = worth(r, g, b); if (!top || v > top.v) top = { g, v }; g = best(r, b)[0].g; } return top.g;
  }, // 어제 문을 보고 올 수법을 두루 막는다
};
/** 한 판. take는 셋 중 무엇을 고를지 */
export function play(name, seed, no = 0, take = (o, rnd) => o[Math.floor(rnd() * o.length)], tier = 0) {
  const rnd = random(seed + 5), memo = {}, days = [], took = []; let r = newRun(seed, no, tier);
  while (r.d < DAYS && r.bulbs > 0) { r = { ...r, gates: BOTS[name](r, rnd, memo) }; const today = belt(r), x = run(board(r), today.boxes, today.day); days.push({ g: r.gates, sends: today.sends, x, v: score(x) }); memo.last = today.sends[0].t; r = close(r, today, x); if (r.bulbs > 0) { const o = offers(r); if (o.length) { const p = take(o, rnd); took.push(p); r = pick(r, p); } } }
  return { r, days, took, won: r.bulbs > 0 };
}
