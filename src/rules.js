// 틈새 우편의 규칙. 화면을 모른다.
// 상자는 문을 차례로 지나고, 처음 걸리는 문이 처리한다. 아무 문에도 안 걸리면 기차에 실린다.
// 밀수꾼은 제가 본 어제까지의 문에 꾸밈을 모두 흘려 보고 가장 많이 새는 것을 고른다. 오늘의 문은 계산에 넣지 않는다.
export function random(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const range = (n) => [...Array(n).keys()];
export const shuffle = (a, rnd) => { const out = [...a]; for (let i = out.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [out[i], out[j]] = [out[j], out[i]]; } return out; };

export const COLORS = ["빨강", "파랑", "초록", "노랑"], OWNERS = ["도장 없음", "곰", "토끼", "여우", "부엉이"];
/** 이길 때마다 열리는 단계. crowd는 둘씩 오기 시작하는 날, peek은 오늘의 문 하나를 훔쳐보는지 */
export const TIERS = [{ bulbs: 16, bench: 6, crowd: 7 }, { bulbs: 12, bench: 6, crowd: 3 }, { bulbs: 12, bench: 6, crowd: 5, peek: true }];
export const DAYS = 8, BULBS = 16, GRUMBLE = 3; // 샌 번개 하나에 전구 하나. 죄 없는 상자 셋을 돌려보내도 전구 하나
export const SAME = 3, EARLY = 10; // 똑같은 상자는 넷째부터, 이른 상자는 열째까지

// ---------- 문 ----------
/** 살피는 것. 값이 여럿이면 문을 세울 때 고른다 */
export const ASKS = {
  color: { v: [0, 1, 2, 3], hit: (b, v) => b.color === v }, owner: { v: [0, 1, 2, 3, 4], hit: (b, v) => b.owner === v }, heavy: { v: [1, 0], hit: (b, v) => b.heavy === v },
  same: { v: [SAME], hit: (b, v, s) => s.nth > v }, odd: { v: [0], hit: (b, v, s) => b.owner > 0 && b.color !== s.home[b.owner] }, bare: { v: [1], hit: (b) => !b.owner && b.heavy === 1 },
  follow: { v: [0], hit: (b, v, s) => s.look === s.last }, early: { v: [EARLY], hit: (b, v, s) => s.i < v },
};
export const ACTS = ["open", "pass", "back"];
/** 판을 끝낼 때마다 하나씩 열리는 문 */
export const UNLOCKS = ["odd", "bare", "follow", "early"];
export const pool = (no) => ["color", "owner", "heavy", "same", ...UNLOCKS.slice(0, no)];
export const choices = (asks) => asks.flatMap((ask) => ASKS[ask].v.map((v) => ({ ask, v })));

/** 문지기의 버릇. 문에 q로 붙는다 */
export const QUIRKS = ["strong", "kind", "shy", "grudge", "sleepy"], FREE = 2;
const look = (b) => b.owner * 100 + b.color * 10 + b.heavy;
/** 문 하나가 그 상자에서 본 것. 똑같은 상자와 이른 상자를 세는 문은 몇째였는지를 돌려준다 */
const got = (ask, b, nth, i) => (ask === "same" ? nth : ask === "early" ? i + 1 : b[ask] ?? null);
/** watch번째 상자는 문마다 왜 걸리거나 지나쳤는지를 trail에 남긴다: empty 빈 문, miss 살핀 것과 다름, sleep 졸다가 놓침, full 망치가 모자람, open pass back 처리함.
 * 하루를 돌린다. steps는 상자마다 { gate: 처리한 문 번호 또는 -1, act, full: 망치가 모자라 그냥 지나감, free: 망치를 쓰지 않음, miss: 졸다가 놓친 문 } */
export function run(gates, boxes, day, watch = -1) {
  const seen = new Map(), steps = [], opened = gates.map(() => 0), missed = gates.map(() => false), known = gates.map(() => null), trail = []; let used = 0, caught = 0, leaked = 0, wronged = 0, last = -1;
  for (let i = 0; i < boxes.length; i++) {
    const b = boxes[i], k = look(b), nth = (seen.get(k) ?? 0) + 1, s = { nth, look: k, last, i, home: day.home }; seen.set(k, nth); last = k; let gate = -1, miss = -1, sure = false;
    for (let g = 0; g < gates.length; g++) { const x = gates[g]; if (!x) { if (i === watch) trail.push({ gate: g, why: "empty" }); continue; } sure = !!known[g]?.has(k); if (!sure && !ASKS[x.ask].hit(b, x.v, s)) { if (i === watch) trail.push({ gate: g, why: "miss", ask: x.ask, v: x.v, got: got(x.ask, b, nth, i) }); continue; } if (x.q === "sleepy" && !missed[g]) { missed[g] = true; miss = g; if (i === watch) trail.push({ gate: g, why: "sleep", ask: x.ask, v: x.v }); continue; } gate = g; break; }
    const x = gates[gate]; let act = x ? x.act : "pass", full = false, free = false;
    if (act === "open") { free = sure || (x.q === "strong" && opened[gate] < FREE); if (free) opened[gate]++; else if (used < day.bench) { used++; opened[gate]++; } else { act = "pass"; full = true; } }
    if (i === watch && x) trail.push({ gate, why: full ? "full" : act, ask: x.ask, v: x.v }); if (act === "open") { caught += b.jars; if (b.jars && x.q === "grudge") (known[gate] ??= new Set()).add(k); } else if (act === "pass") leaked += b.jars; else if (!b.jars && !b.fake && x.q !== "kind") wronged++;
    steps.push({ gate, act, full, free, miss, nth });
  }
  return { steps, used, caught, leaked, wronged, trail };
}
/** 되감아 볼 상자 하나. 가장 많이 샌 꼴에서 고른다. 하나도 안 샜으면 null */
export function slip(gates, boxes, day) {
  const x = run(gates, boxes, day), sum = new Map(); boxes.forEach((b, i) => { if (b.jars && x.steps[i].act === "pass") { const k = look(b), e = sum.get(k) ?? { n: 0, i }; e.n += b.jars; sum.set(k, e); } }); if (!sum.size) return null;
  const { i } = [...sum.values()].reduce((a, b) => (b.n > a.n ? b : a)), { owner, color, heavy, jars } = boxes[i]; return { i, box: { owner, color, heavy, jars }, trail: run(gates, boxes, day, i).trail };
}
export const score = (r) => r.caught * 2 - r.leaked * 3 - r.wronged;

// ---------- 밀수꾼 ----------
/** see는 어제, 그제, 그 전의 문을 믿는 무게. jars는 병 수, forge는 위조한 도장의 값, fakes는 먼저 보내는 빈 상자 */
export const CREW = {
  raccoon: { see: [.65, .35], jars: 6, forge: 1 }, mouse: { see: [1], jars: 7, forge: 2, hows: ["small", "mixed"] }, crow: { see: [1], jars: 6, forge: 0, hows: ["big", "small"], only: "seal" },
  cat: { see: [.7, .3], jars: 5, forge: 1, fakes: 4 }, mole: { see: [.3, .3, .2, .2], jars: 6, forge: 1, fresh: true },
};
/** 꾸밈 { owner, color, how }. how는 big 큰 상자에 둘씩, small 작은 상자에 하나씩, mixed 작은 상자를 색색으로 */
export function tricks(day, who, used = []) {
  const c = CREW[who], hows = (c.hows ?? ["big", "small", "mixed"]).filter((h) => day.d > 3 || day.no || (h === "small") === (day.d < 2)), out = []; if (day.first) return [{ owner: 0, color: 0, how: "small" }];
  for (const how of hows.length ? hows : ["small"]) for (const owner of day.d < 2 && !day.no ? [0] : range(5)) { if (c.only === "seal" && !owner) continue; if (how === "mixed") { if (!owner) out.push({ owner, color: 0, how }); continue; } for (const color of range(4)) out.push({ owner, color, how }); }
  const left = c.fresh ? out.filter((t) => !used.some((u) => u.owner === t.owner && u.how === t.how)) : out; return left.length ? left : out;
}
export function pack(t, day, who, part = 1) {
  const c = CREW[who], n = Math.max(1, Math.round((c.jars - (day.no ? 0 : day.d < 2 || c.jars > 6 ? 1 : 0)) * part) - (t.owner ? c.forge : 0)), box = (i, jars, more = {}) => ({ owner: t.owner, color: t.how === "mixed" ? i % 4 : t.color, heavy: +(t.how === "big"), jars, who, ...more });
  const real = t.how === "big" ? range(Math.ceil(n / 2)).map((i) => box(i, Math.min(2, n - 2 * i))) : range(n).map((i) => box(i, 1)); return [...range(Math.round((c.fakes ?? 0) * part)).map((i) => box(i, 0, { fake: true })), ...real];
}
/** 밀수 상자를 정직한 상자 사이에 끼운다. 속임 상자는 진짜보다 먼저 지나간다 */
function mix(mail, sent, rnd) { const all = shuffle([...mail, ...sent], rnd); for (const who of new Set(sent.map((b) => b.who))) { const at = all.map((b, i) => (b.who === who ? i : -1)).filter((i) => i >= 0), mine = at.map((i) => all[i]).sort((a, b) => !!b.fake - !!a.fake); at.forEach((i, k) => { all[i] = mine[k]; }); } return all; }
const honest = (day, rnd) => day.mail.flatMap(([owner, big, small]) => range(big + small).map((i) => ({ owner, color: owner ? day.home[owner] : day.first ? 1 + Math.floor(rnd() * 3) : Math.floor(rnd() * 4), heavy: +(i < big), jars: 0 })));
export const sample = (day, sends, seed) => { const q = random(seed); return mix(honest(day, q), sends.flatMap(({ t, who, part }) => pack(t, day, who, part)), q); };

/** 밀수꾼 눈에 비친 어제까지의 문에서 많이 새는 꾸밈들. past[i]는 그날 베낀 문, 못 베꼈으면 null */
export function gaps(day, who, past, used = [], spy = null) {
  const c = CREW[who], can = tricks(day, who, used), seen = []; for (let i = past.length - 1; i >= 0 && seen.length < c.see.length; i--) if (past[i]) seen.push(past[i]); if (spy) { if (!seen.length) seen.push([]); seen.forEach((g, i) => { seen[i] = Array.from({ length: Math.max(g.length, spy.i + 1) }, (_, k) => (k === spy.i ? spy.gate : g[k] ?? null)); }); } if (!seen.length || day.first) return can;
  const sum = c.see.slice(0, seen.length).reduce((a, b) => a + b, 0), rate = can.map((t) => { let v = 0; for (let i = 0; i < 2; i++) { const boxes = sample(day, [{ t, who }], day.d * 31 + i + 7); seen.forEach((g, k) => { v += c.see[k] / sum * run(g, boxes, day).leaked / 2; }); } return { t, v }; }), top = Math.max(...rate.map((x) => x.v));
  return rate.filter((x) => x.v >= top - .4).map((x) => x.t);
}

// ---------- 한 판 ----------
const FIRST = [[[0, 0, 4], [1, 0, 5], [2, 0, 6], [3, 0, 5]], [[0, 0, 2], [1, 0, 6], [2, 0, 6], [3, 0, 5], [4, 0, 5]], [[0, 1, 8], [1, 5, 0], [2, 0, 4], [3, 0, 4], [4, 0, 3]], [[0, 1, 7], [1, 6, 0], [2, 0, 5], [3, 2, 2], [4, 0, 3]], [[0, 3, 6], [1, 4, 0], [2, 0, 7], [3, 1, 3], [4, 1, 3]], [[0, 1, 3], [1, 3, 0], [2, 0, 4], [3, 6, 1], [4, 3, 4]], [[0, 2, 9], [1, 3, 0], [2, 0, 4], [3, 1, 4], [4, 0, 3]], [[0, 4, 4], [1, 7, 0], [2, 0, 3], [3, 3, 3], [4, 0, 3]]];
/** no는 지금까지 끝낸 판 수. 첫 판은 하나씩 배우는 순서로 짜여 있다 */
export function newRun(seed, no, tier = 0) {
  const rnd = random(seed * 31 + 5), r = { v: 2, seed, no, tier, d: 0, bulbs: TIERS[tier].bulbs, bench: TIERS[tier].bench, mark: null, past: [], used: {}, gates: [], quirks: [null, null, null, null], tip: null };
  if (!no) return { ...r, asks: ["color"], home: [null, 1, 2, 3, 0], crew: ["raccoon", "mouse", "crow"], big: [.1, 1, 0, .4, .1] };
  const [a, b, c] = shuffle(Object.keys(CREW), rnd), can = shuffle(pool(no).filter((x) => x !== "color" && x !== "owner"), rnd), q = shuffle(range(4), rnd), good = shuffle(QUIRKS.filter((x) => x !== "sleepy"), rnd);
  r.quirks[q[0]] = good[0]; if (no > 1) r.quirks[q[1]] = "sleepy"; return { ...r, tip: TIERS[tier].peek ? null : "letter", asks: ["color", "owner", can[0]], home: [null, ...shuffle([0, 1, 2, 3], rnd)], crew: [a, b, c], big: [.25, ...shuffle([1, .5, .1, 0], rnd)] };
}
const SLOTS = [[1, 2, 2, 3, 3, 4, 4, 4], [2, 2, 3, 3, 3, 4, 4, 4]];
const tierOf = (r) => TIERS[r.tier ?? 0], most = (r) => tierOf(r).bulbs;
/** 그날 오는 밀수꾼. 마지막 날은 둘이 함께 온다. 어려운 단계에서는 넷째 날부터 둘씩 온다 */
export const visitors = (r, d = r.d) => (d >= tierOf(r).crowd && d < 7 ? (d < 5 ? [r.crew[1], r.crew[0]] : [r.crew[2], r.crew[1]]) : d < 3 ? [r.crew[0]] : d < 5 ? [r.crew[1]] : d < 7 ? [r.crew[2]] : [r.crew[0], r.crew[1]]);
export function dayOf(r, d = r.d) {
  const base = { d, no: r.no, first: !r.no && !d, gates: SLOTS[+!!r.no][d], bench: r.bench, home: r.home, who: visitors(r, d) }; if (!r.no) return { ...base, mail: FIRST[d] };
  const rnd = random(r.seed * 57 + d * 977), total = 21 + d, w = range(5).map(() => .5 + rnd()), sum = w.reduce((x, y) => x + y, 0); return { ...base, mail: w.map((x, o) => { const n = Math.max(2, Math.round(x / sum * total)), big = Math.round(n * r.big[o]); return [o, big, n - big]; }) };
}
/** 오늘 세운 문에 문지기의 버릇을 붙인다. 빈 자리는 null로 남는다 */
export const board = (r) => range(dayOf(r).gates).map((i) => (r.gates[i] ? { ...r.gates[i], q: r.quirks[i] ?? undefined } : null));
/** 밀수꾼이 베껴 갈 문. 수줍은 문지기의 문은 보이지 않는다 */
export const copied = (gates) => gates.map((g) => (g?.q === "shy" ? null : g));
/** 마지막 단계에서 밀수꾼이 훔쳐보는 오늘의 문 번호. 아니면 -1 */
export const peeked = (r) => (tierOf(r).peek ? Math.floor(random(r.seed * 71 + r.d * 389)() * dayOf(r).gates) : -1);
const spy = (r) => { const i = peeked(r); return i < 0 ? null : { i, gate: copied(board(r))[i] ?? null }; };
/** 밀수꾼마다 고를 만한 꾸밈들 */
export const likely = (r) => { const day = dayOf(r), s = spy(r); return day.who.map((who) => gaps(day, who, r.past, r.used[who], s)); };
/** 오늘 벨트에 오를 상자. 훔쳐본 문 말고는 오늘의 문이 들어가지 않는다 */
export function belt(r) { const day = dayOf(r), rnd = random(r.seed * 101 + r.d * 7919 + 13), part = 1 / day.who.length + (day.who.length > 1 ? .15 : 0), all = likely(r), sends = day.who.map((who, i) => { const can = all[i]; return { who, part, t: can[Math.floor(rnd() * can.length)] }; }); return { day, sends, boxes: mix(honest(day, rnd), sends.flatMap(({ t, who, part }) => pack(t, day, who, part)), rnd) }; }
/** 꺼지는 전구. 번개를 하나도 흘리지 않으면 하나를 다시 켠다 */
export const dim = (x) => (x.leaked || x.wronged >= GRUMBLE ? x.leaked + Math.floor(x.wronged / GRUMBLE) : -1);
export const bulbsAfter = (bulbs, x, top = BULBS) => Math.max(0, Math.min(top, bulbs - dim(x)));
/** 하루를 마친 판. 다음 날로 넘어가되 고르기는 pick이 한다 */
export function close(r, today, x) { const used = { ...r.used }; for (const { who, t } of today.sends) used[who] = [...(used[who] ?? []), t]; const asks = r.no ? r.asks : [...new Set([...r.asks, ...["owner", "heavy"].slice(0, r.d + 1)])]; return { ...r, d: r.d + 1, bulbs: bulbsAfter(r.bulbs, x, most(r)), mark: slip(board(r), today.boxes, today.day), past: [...r.past, copied(board(r))], used, asks, tip: null }; }

// ---------- 날 사이에 고르는 셋 ----------
/** r은 이미 다음 날로 넘어간 판. 첫 판은 셋째 날이 지나야 고르기가 시작된다 */
export function offers(r) {
  if (r.d >= DAYS || (!r.no && r.d < 3)) return []; const rnd = random(r.seed * 211 + r.d * 37), asks = shuffle(pool(r.no).filter((a) => !r.asks.includes(a)), rnd).map((ask) => ({ kind: "ask", ask }));
  const n = dayOf(r).gates, plain = shuffle(range(n).filter((i) => !r.quirks[i] || r.quirks[i] === "sleepy"), rnd), quirk = plain.length ? [{ kind: "quirk", q: shuffle(QUIRKS.filter((q) => q !== "sleepy" && !r.quirks.includes(q)), rnd)[0], at: plain[0] }].filter((x) => x.q) : [];
  const goods = shuffle([{ kind: "hammer" }, ...(tierOf(r).peek ? [] : [{ kind: "letter" }]), ...(r.past.filter(Boolean).length > 1 ? [{ kind: "curtain" }] : []), ...(r.bulbs <= most(r) - 3 ? [{ kind: "bulbs" }] : [])], rnd), out = [...asks.slice(0, 1), ...quirk]; return shuffle([...out, ...goods].slice(0, 3), rnd);
}
export function pick(r, o) {
  if (!o) return r; if (o.kind === "ask") return { ...r, asks: [...r.asks, o.ask], bulbs: Math.min(most(r), r.bulbs + 1) }; if (o.kind === "quirk") return { ...r, quirks: r.quirks.map((q, i) => (i === o.at ? o.q : q)) }; if (o.kind === "hammer") return { ...r, bench: r.bench + 1 }; if (o.kind === "bulbs") return { ...r, bulbs: Math.min(most(r), r.bulbs + 3) };
  if (o.kind === "curtain") return { ...r, past: [...r.past.slice(0, -1), null] }; return { ...r, tip: "letter" };
}
/** 제보 편지. 오늘 온 꾸밈 가운데 하나를 그대로 알려 준다 */
export const letter = (r) => (r.tip ? belt(r).sends[0] : null);
