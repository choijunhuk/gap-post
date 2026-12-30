// 게임의 흐름과 단추. 규칙은 rules.js, 장면은 world.js가 맡는다
import { ASK, CREW, HABITS, NTH, TIER, askName, boxName, names, offerText, ruse, tip, trace } from "./words.js";
import { ACTS, BULBS, COLORS, DAYS, OWNERS, TIERS, UNLOCKS, belt, board, choices, close, dayOf, dim, letter, newRun, offers, peeked, pick, pool, run } from "./rules.js";
import { ACT, EYE, GOODS, HABIT, HAMMER, JAR, JARS, MUG, NE, UI, icon, seal, size as sizeIcon, swatch } from "./icons.js";
import { ready, slate, wood } from "./gfx.js";
import { stage } from "./stage.js";
import { world } from "./world.js";
import { makeSound } from "./sound.js";

const KEY = "gap-post", calm = matchMedia("(prefers-reduced-motion: reduce)").matches, touch = matchMedia("(hover: none)").matches, ACT_NAME = { open: "뜯기", pass: "보내기", back: "돌려보내기" };
const read = () => { try { const v = JSON.parse(localStorage.getItem(KEY)); return v?.v === 2 ? v : null; } catch { return null; } }, KEEP = (v) => { try { localStorage.setItem(KEY, JSON.stringify(v)); } catch {} };

export async function start(root) {
  let keep = KEEP;
  await ready(); root.innerHTML = `<h1 class="sr">틈새 우편</h1><div class="board"></div><div class="signs"></div><div class="floats" aria-hidden="true"></div><header class="hud"><b class="day"></b><span class="life" role="img"></span></header><div class="corner"><button type="button" class="small" data-sound></button><button type="button" class="small" data-menu aria-label="메뉴">${UI.menu}</button></div><div class="guest" aria-hidden="true" hidden></div><section class="tray"></section><div class="edit" hidden></div><p class="sr" role="status"></p><div class="over" hidden></div>`;
  for (const [k, c] of [["--wood", wood("#7a5033")], ["--slate", slate()]]) root.style.setProperty(k, `url(${c.toDataURL("image/jpeg", .85)})`);
  const q = (s) => root.querySelector(s), off = [], listen = (t, e, f, o) => { t.addEventListener(e, f, o); off.push(() => t.removeEventListener(e, f, o)); }, sound = makeSound(), { fx } = sound, st = stage(q(".board"), { calm, touch }), w = world(st, { calm }), say = (t) => { q("[role=status]").textContent = t; };
  // g: 지금 판(rules.js의 newRun), save: { v, done: 끝낸 판 수, won, best, run, pick: 고르기가 남았는지 }
  let save = read() ?? { v: 2, done: 0, won: 0, best: 0, run: null, pick: false }, g = null, opened = false, phase = "title", editing = -1, speed = 1, today, result, count, alive = true, home = null, still = false;
  save = { tier: save.won ? 1 : 0, at: 0, ...save }; // tier: 열린 가장 어려운 단계, at: 고른 단계
  const top = () => TIERS[g?.tier ?? 0].bulbs, slots = () => dayOf(g, Math.min(g.d, DAYS - 1)).gates, store = (more = {}) => { save = { ...save, run: g, ...more }; keep(save); }, NUM = ["첫", "두", "세", "네", "다섯", "여섯", "일곱", "여덟", "아홉", "열"], nthRun = (n) => (n < 10 ? `${NUM[n]} 번째 판` : `${n + 1}번째 판`);

  // ---------- 문 ----------
  const signText = (x) => (x ? `${askName(x)}, ${ACT_NAME[x.act]}` : "빈 문"), habitText = (i) => (g.quirks[i] ? `${HABITS[g.quirks[i]][0]} 문지기. ` : "");
  /** 문이 상자를 지나친 까닭을 그림으로 찍은 쪽지. 살피는 것 ≠ 상자의 꾸밈 */
  function strip(t, cls = "") {
    const b = g.mark.box, not = (l, r) => `<i>${l}</i><i class="ne">${NE}</i>${r}`, a = t.ask && icon({ ask: t.ask, v: t.v }), pic = (s) => `<i>${s}</i>`, got = { color: () => pic(swatch(b.color)), owner: () => pic(seal(b.owner)), heavy: () => pic(sizeIcon(b.heavy)), same: () => `<b>${t.got}째</b>`, early: () => `<b>${t.got}째</b>`, odd: () => (b.owner ? pic(seal(b.owner)) + pic(swatch(b.color)) : pic(seal(0))), bare: () => pic(b.owner ? seal(b.owner) : sizeIcon(0)), follow: () => "<b>다름</b>" };
    return `<span class="strip ${cls}" aria-hidden="true">${t.why === "miss" ? not(a, got[t.ask]()) : t.why === "empty" ? "<b>빈 문</b>" : t.why === "sleep" ? `${pic(HABIT.sleepy)}<b>졸았음</b>` : t.why === "full" ? `${pic(HAMMER)}<b>없음</b>` : `${pic(ACT.pass)}<b>보냄</b>`}</span>`;
  }
  /** 첫날에는 순서를 짚어 준다: 문에 규칙을 걸고, 그다음 벨트를 돌린다 */
  function coach() { const on = phase === "plan" && !!g && dayOf(g).first, bare = on && !g.gates.some((x) => x && x.act !== "pass"); root.classList.toggle("bare", bare); const e = on && q(".tray .slate p"); if (e) e.innerHTML = bare ? "번개 병이 거기 숨어 옵니다. <b>첫째 문</b>을 눌러 빨강을 고르세요." : "이제 <b>벨트 돌리기</b>를 누르세요. 놓친 병은 전구를 터뜨립니다."; }
  function signs() {
    const at = document.activeElement?.dataset?.gate, box = q(".signs"), spied = peeked(g), old = Object.fromEntries((g.mark?.trail ?? []).map((t) => [t.gate, t])); box.innerHTML = Array.from({ length: slots() }, (_, i) => { const x = g.gates[i], h = g.quirks[i]; return `<button type="button" class="sign${x ? ` ${x.act}` : " blank"}${editing === i ? " now" : ""}" data-gate="${i}" aria-label="${NTH[i]} 문. ${habitText(i)}${signText(x)}${i === spied ? ". 밀수꾼이 훔쳐보는 문" : ""}${phase === "plan" && old[i] ? `. 어제 샌 상자: ${trace(old[i], g.mark.box)}` : ""}"${phase === "plan" ? "" : " disabled"}>${h ? `<u title="${HABITS[h][0]} 문지기">${HABIT[h]}</u>` : ""}${i === spied ? `<u class="spy" title="밀수꾼이 훔쳐보는 문">${EYE}</u>` : ""}${phase === "plan" && old[i] ? strip(old[i]) : ""}${x ? `<i>${icon(x)}</i><b>${askName(x)}</b><em>${ACT[x.act]}<span>${ACT_NAME[x.act]}</span></em>` : `${UI.plus}<b>${NTH[i]} 문</b>`}</button>`; }).join("");
    for (let i = 0; i < 4; i++) w.setGate(i, g.gates[i]?.act ?? null, i < slots(), g.quirks[i]); w.habits(); place(); coach(); if (at !== undefined) box.querySelector(`[data-gate="${at}"]`)?.focus({ preventScroll: true });
  }
  function place() { root.classList.toggle("tall", st.tall); q(".signs").querySelectorAll(".sign").forEach((e, i) => { const [x, y] = st.project(w.X.gate[i], .9, w.Z.anvil + .7); e.style.translate = `calc(${x.toFixed(1)}px - 50%) calc(${y.toFixed(1)}px - 50%)`; }); }
  function edit(i) {
    editing = i; const e = q(".edit"); e.hidden = i < 0; signs(); if (i < 0) return; const x = g.gates[i] ?? {}, h = g.quirks[i], many = g.asks.filter((k) => ["color", "owner", "heavy"].includes(k)), one = g.asks.filter((k) => !many.includes(k)), cell = (a) => `<button type="button" data-ask="${a.ask}" data-v="${a.v}" aria-pressed="${x.ask === a.ask && x.v === a.v}" title="${ASK[a.ask][1]}">${icon(a)}<span>${askName(a)}</span></button>`, row = (list, name) => (list.length ? `<div role="group" aria-label="${name}">${choices(list).map(cell).join("")}</div>` : "");
    e.innerHTML = `<div role="dialog" aria-label="${NTH[i]} 문 고치기"><header><h2>${NTH[i]} 문</h2>${h ? `<p class="habit">${HABIT[h]}<span><b>${HABITS[h][0]} 문지기.</b> ${HABITS[h][1]}</span></p>` : i === peeked(g) ? `<p class="habit">${EYE}<span>오늘 밀수꾼이 이 문을 훔쳐봅니다.</span></p>` : ""}<button type="button" class="small" data-close aria-label="닫기">${UI.x}</button></header><div class="asks">${many.map((k) => row([k], ASK[k][0])).join("")}${row(one, "특별한 눈")}</div>${["color", "owner", "heavy"].includes(x.ask) || !x.ask ? "" : `<p class="what">${ASK[x.ask][1]}</p>`}<div class="acts" role="group" aria-label="걸린 상자를 어떻게 할까요">${ACTS.map((a) => `<button type="button" class="${a}" data-act="${a}" aria-pressed="${x.act === a}">${ACT[a]}<span>${ACT_NAME[a]}</span></button>`).join("")}</div><footer>${slots() > 1 ? `<button type="button" data-move="-1"${i ? "" : " disabled"}>${UI.left}앞 문과 바꾸기</button><button type="button" data-move="1"${i < slots() - 1 ? "" : " disabled"}>뒤 문과 바꾸기${UI.right}</button>` : ""}<button type="button" data-clear${x.ask ? "" : " disabled"}>비우기</button></footer></div>`;
  }
  function change(f, sel) { f(editing); while (g.gates.length < slots()) g.gates.push(null); store(); edit(editing); q(".edit").querySelector(sel)?.focus({ preventScroll: true }); }
  listen(q(".edit"), "click", (e) => {
    const b = e.target.closest("button"); if (!b) return; const d = b.dataset;
    if (d.close !== undefined) { const i = editing; edit(-1); q(`[data-gate="${i}"]`)?.focus({ preventScroll: true }); return fx.tap(); }
    if (d.ask) { fx.pick(); return change((i) => { g.gates[i] = { ask: d.ask, v: +d.v, act: g.gates[i]?.act ?? "open" }; }, `[data-ask="${d.ask}"][data-v="${d.v}"]`); }
    if (d.act) { if (!g.gates[editing]) return; fx.gate(d.act); return change((i) => { g.gates[i] = { ...g.gates[i], act: d.act }; }, `[data-act="${d.act}"]`); }
    if (d.move) { fx.tap(); return change((i) => { const j = i + +d.move; [g.gates[i], g.gates[j]] = [g.gates[j] ?? null, g.gates[i] ?? null]; editing = j; }, `[data-move="${d.move}"]:not(:disabled), [data-move]:not(:disabled)`); }
    fx.tap(); change((i) => { g.gates[i] = null; }, "[data-ask]");
  });
  listen(q(".signs"), "click", (e) => { const b = e.target.closest("[data-gate]"); if (!b || phase !== "plan") return; fx.tap(); const i = +b.dataset.gate, open = editing !== i; edit(open ? i : -1); if (open) (q(".edit [aria-pressed=true]") ?? q(".edit [data-ask]")).focus({ preventScroll: true }); });

  // ---------- 아래 판 ----------
  const mini = (x) => (x ? `<span class="mini ${x.act}"><i>${icon(x)}</i>${ACT[x.act]}</span>` : ""), copyRow = (gs) => { const l = (gs ?? []).filter(Boolean); return `<span class="sr">${!gs ? "못 베꼈습니다" : l.map(signText).join(" / ") || "문 없음"}</span><span class="minis" aria-hidden="true">${!gs ? `<span class="none">커튼에 가려 못 봤습니다</span>` : l.map(mini).join("") || `<span class="none">문 없음</span>`}</span>`; };
  const boxPic = (b) => `<span class="pic"><span class="sr">${boxName(b)}</span><i>${swatch(b.color)}</i><i>${seal(b.owner)}</i><i>${sizeIcon(b.heavy)}</i></span>`;
  function mail(day) { return `<p class="due" aria-hidden="true">오늘 맡은 짐</p><ul class="mail" aria-label="오늘 올 정직한 상자">${day.mail.map(([o, big, small]) => `<li><i class="face">${seal(o)}</i><span class="who">${o ? OWNERS[o] : "뜨내기"}${o ? `<i class="dot">${swatch(day.home[o])}<span class="sr">${COLORS[day.home[o]]}</span></i>` : ""}</span><span class="ns">${big ? `<span class="n">${sizeIcon(1)}${big}<span class="sr">개 무거움</span></span>` : ""}${small ? `<span class="n">${sizeIcon(0)}${small}<span class="sr">개 가벼움</span></span>` : ""}</span></li>`).join("")}</ul>`; }
  /** 오늘의 쪽지. 가장 크게 읽을 한 줄과 덧붙임 */
  function memo(day) {
    if (day.first) return ["빨간 상자를 뜯으세요", "번개 병이 거기 숨어 옵니다. 기차에 실리면 전구가 터집니다."]; const l = letter(g), who = day.who, more = l ? tip(l.t, g.d) : ""; const p = peeked(g), spy = p < 0 ? "" : g.quirks[p] === "shy" ? ` 오늘은 ${NTH[p]} 문을 노리지만 수줍은 문지기가 가립니다.` : ` 오늘은 ${NTH[p]} 문을 훔쳐봅니다.`; if (l) return [more.replace(/\.$/, ""), `편지가 왔습니다. 오늘은 ${names(who)}의 짐입니다.`];
    if (who.length > 1) return [g.d === DAYS - 1 ? "마지막 날, 둘이 함께 옵니다" : "오늘은 둘이 함께 옵니다", who.map((x) => `${CREW[x][0]}: ${CREW[x][1]}`).join(" ") + spy]; return [`${CREW[who[0]][0]}의 눈으로 보세요`, CREW[who[0]][1] + spy];
  }
  function tray() {
    const t = q(".tray"), at = document.activeElement?.closest?.(".tray") ? document.activeElement.dataset.a : null; t.className = `tray ${phase}`; hud();
    if (phase === "plan") { const day = dayOf(g), [head, sub] = memo(day), seen = g.past.slice(-2).reverse(); t.innerHTML = `<div class="slate"><div class="mugs" aria-hidden="true">${day.first ? JAR : day.who.map((x) => MUG[x]).join("")}</div><div><h2>${head}</h2><p>${sub}</p></div></div><div class="desk"><div class="copy">${g.mark ? `<p class="lost"><small>어제 샌 상자</small>${boxPic(g.mark.box)}</p>` : ""}${g.d ? seen.map((gs, i) => `<p><small>${i ? "그제" : "어제"} 문</small>${copyRow(gs)}</p>`).join("") : ""}</div>${mail(day)}</div><button type="button" class="btn" data-a="go">벨트 돌리기</button>`; }
    else if (phase === "run") t.innerHTML = `<div class="jars" role="img"></div><div class="pegs" role="img"></div><p class="tag" title="남은 상자">${sizeIcon(0)}<b data-n="left"></b><span class="sr">개 남음</span></p><button type="button" class="ghost" data-a="fast" aria-label="빠르게" aria-pressed="${speed > 1}">${UI.fast}<span>빠르게</span></button>`;
    else if (phase === "film") t.innerHTML = `<div class="slate"><div class="mugs film" aria-hidden="true">${UI.back}</div><div><h2>이 상자는 왜 샜을까요</h2><p>${boxName(g.mark.box)}</p></div></div><button type="button" class="ghost" data-a="skip"><span>건너뛰기</span></button>`; else if (phase === "done") t.innerHTML = report(); else t.innerHTML = ""; if (phase === "run") tally(); coach(); if (at) t.querySelector(`[data-a="${at}"]`)?.focus({ preventScroll: true }); resize();
  }
  const hud = () => { const n = count?.bulbs ?? g?.bulbs ?? BULBS, after = phase === "done" || phase === "film"; q(".day").innerHTML = g ? `${NTH[Math.max(0, Math.min(DAYS - 1, g.d - after))]} 날${g.tier ? `<small>${TIER[g.tier][0]}</small>` : ""}` : ""; const e = q(".life"); e.innerHTML = `<i></i>${n}`; e.setAttribute("aria-label", `남은 전구 ${n}개`); e.classList.toggle("few", n < 5); };
  /** 벨트가 도는 동안에는 번개 병만 크게 보인다 */
  function tally() {
    const j = q(".jars"); if (!j) return; const k = count.log; j.setAttribute("aria-label", `번개 병 ${count.total}개 가운데 ${count.caught}개 잡음, ${count.leaked}개 샘`); if (j.children.length !== count.total) j.innerHTML = Array.from({ length: count.total }, () => `<i data-k="wait">${JARS.wait}</i>`).join(""); [...j.children].forEach((e, i) => { const v = k[i] ?? "wait"; if (e.dataset.k !== v) { e.dataset.k = v; e.innerHTML = JARS[v]; } });
    const e = q("[data-n=left]"), pegs = q(".pegs"), spare = Math.max(0, count.bench - count.used), all = Math.min(9, count.bench); if (e.textContent !== String(count.left)) e.textContent = count.left; pegs.setAttribute("aria-label", `남은 망치 ${spare}개`); if (pegs.children.length !== all) pegs.innerHTML = `<i>${HAMMER}</i>`.repeat(all); [...pegs.children].forEach((p, i) => p.classList.toggle("gone", i >= spare));
  }
  function report() {
    const r = result, over = g.bulbs <= 0, last = g.d >= DAYS, back = Math.floor(r.wronged / 3), n = dim(r), fresh = (s) => !(count.before[s.who] ?? []).some((t) => t.how === s.t.how && !t.owner === !s.t.owner) && !today.day.first;
    return `<div class="slate"><div class="big ${r.leaked ? "bad" : "good"}" aria-hidden="true">${r.leaked ? JARS.leaked : JARS.caught}<b>${r.leaked || r.caught}</b></div><div><h2>${over ? "전구가 모두 꺼졌습니다" : r.leaked ? `번개 ${r.leaked}병이 샜습니다` : last ? "여덟 날을 지켰습니다" : "하나도 새지 않았습니다"}</h2><p>${[r.leaked && !over ? `전구 ${r.leaked}개가 꺼졌습니다.` : n < 0 ? (count.lit ? "전구 하나를 새로 켰습니다." : "") : "", r.wronged ? (back ? `죄 없는 상자 ${r.wronged}개를 돌려보내 전구 ${back}개를 뺏겼습니다.` : `죄 없는 상자 ${r.wronged}개를 돌려보냈습니다.`) : ""].filter(Boolean).join(" ")}</p></div></div><div class="ruse">${today.sends.map((s) => `<p>${MUG[s.who]}<span><b>${CREW[s.who][0]}의 꾀${fresh(s) ? `<mark>처음 본 꾀</mark>` : ""}</b>${ruse(s.t)}</span></p>`).join("")}</div>${g.mark ? `<button type="button" class="ghost" data-a="film">${UI.back}<span>다시 보기</span></button>` : ""}<button type="button" class="btn" data-a="next">${over || last ? "판 마치기" : `${NTH[g.d]} 날로`}</button>`;
  }
  listen(q(".tray"), "click", (e) => { const a = e.target.closest("[data-a]")?.dataset.a; if (a === "go") go(); else if (a === "fast") { speed = speed > 1 ? 1 : 2.6; fx.tap(); q("[data-a=fast]").setAttribute("aria-pressed", speed > 1); } else if (a === "next") next(); else if (a === "film") { fx.tap(); film(); } else if (a === "skip") w.skip(); });

  // ---------- 하루 ----------
  function guest() { // 새 밀수꾼이 오면 이름을 크게 띄운다
    const who = dayOf(g).who, e = q(".guest"); e.hidden = true; if (g.d && names(who) === names(dayOf(g, g.d - 1).who)) return; e.innerHTML = who.map((x) => `<p>${MUG[x]}<span><b>${CREW[x][0]}</b>"${CREW[x][2]}"</span></p>`).join(""); void e.offsetWidth; e.hidden = false; fx.arrive(); clearTimeout(guest.t); guest.t = setTimeout(() => { e.hidden = true; }, 3600);
  }
  function begin(s) {
    g = s; g.gates = Array.from({ length: Math.max(slots(), g.gates.length) }, (_, i) => { const x = g.gates[i]; return x && g.asks.includes(x.ask) ? x : null; }); phase = "plan"; count = null; editing = -1; q(".edit").hidden = true; today = null; w.clear(); w.mood(g.d); w.bulbs(g.bulbs, true, top()); const day = dayOf(g); w.window(day.who); root.classList.remove("titled"); store({ pick: false }); signs(); tray(); if (!still) guest(); const [a, b] = memo(day); say(`${NTH[g.d]} 날. ${a}. ${b}`); (q(".sign.blank") ?? q("[data-a=go]")).focus({ preventScroll: true });
  }
  function go() {
    if (phase !== "plan") return; edit(-1); q(".guest").hidden = true; today = belt(g); const gates = board(g), bench = g.bench; result = run(gates, today.boxes, today.day); phase = "run"; count = { left: today.boxes.length, used: 0, caught: 0, leaked: 0, bulbs: g.bulbs, bench, log: [], total: today.boxes.reduce((s, b) => s + b.jars, 0), before: g.used };
    w.window([]); signs(); tray(); fx.start(); sound.belt(1); q("[data-a=fast]").focus({ preventScroll: true });
    w.play(today.boxes, result.steps, (what, b, i) => {
      if (what === "end") return end(); if (what === "in") return fx.drop(); if (what === "gate") { if (b.step.act === "open" && !b.step.free) count.used++; bounce(i); fx.gate(b.step.act); } if (what === "miss") { float(b, "졸다가 놓침", "bad"); } if (what === "full") { bounce(i); float(b, "망치 없음", "bad"); fx.full(); }
      if (what === "open") { count.left--; fx.pound(); fx.good(); } if (what === "back") { count.left--; fx.back(); } if (what === "load") count.left--;
      if (what === "caught") { count.left--; count.caught += b.box.jars; for (let k = 0; k < b.box.jars; k++) count.log.push("caught"); fx.pound(); fx.caught(); float(b, `번개 ${b.box.jars}병`, "good"); } if (what === "leak") { count.left--; count.leaked += b.box.jars; for (let k = 0; k < b.box.jars; k++) count.log.push("leaked"); count.bulbs = Math.max(0, count.bulbs - b.box.jars); fx.leak(); setTimeout(() => alive && fx.pop(), 220); w.bulbs(count.bulbs, false, top()); float(b, "샜다", "bad"); hud(); } tally();
    });
  }
  function end() {
    sound.belt(0); count.lit = g.bulbs < top(); for (const b of today.boxes) if (b.jars && result.steps[today.boxes.indexOf(b)].act === "back") count.log.push("caught"); const shown = today.sends.map(({ who }) => today.boxes.find((b) => b.who === who && b.jars)); g = close(g, today, result); count.bulbs = g.bulbs; w.bulbs(g.bulbs, false, top()); phase = "done"; opened = !(g.bulbs <= 0) && g.d >= DAYS && g.tier === save.tier && save.tier < TIERS.length - 1; if (opened) save = { ...save, tier: save.tier + 1, at: save.tier + 1 }; const over = g.bulbs <= 0, last = g.d >= DAYS; if (over || last) save = { ...save, done: save.done + 1, won: save.won + (over ? 0 : 1), best: Math.max(save.best, over ? g.d - 1 : DAYS) }; over || last ? store({ run: null, pick: false }) : store({ pick: true });
    result.leaked ? (over ? fx.lose() : fx.tap()) : fx.win(); count.shown = shown; g.mark ? film() : close_();
  }
  /** 하루를 닫는 판 */
  function close_() { phase = "done"; root.classList.remove("film"); w.window(today.sends.map((s) => s.who), count.shown); tray(); say(`${q(".tray h2").textContent}. ${g.mark ? `되감아 보니 ${g.mark.trail.map((t) => `${NTH[t.gate]} 문: ${trace(t, g.mark.box)}`).join(". ")}` : ""}`); q(".tray .btn").focus({ preventScroll: true }); }
  /** 샌 상자 하나를 되감아 본다. 문마다 왜 지나쳤는지가 문패 위에 찍힌다 */
  function film() {
    const { box, trail } = g.mark, stamp = (t, cls) => { const e = q(`[data-gate="${t.gate}"]`); if (!e || e.querySelector(".strip")) return; e.classList.add("seen"); e.insertAdjacentHTML("beforeend", strip(t, cls)); }; q(".signs").querySelectorAll(".strip").forEach((e) => e.remove()); phase = "film"; q(".floats").replaceChildren(); root.classList.add("film"); w.window([]); tray(); q("[data-a=skip]").focus({ preventScroll: true }); fx.rewind();
    w.film(box, trail, (what, b, i) => { if (what === "stop") { stamp(trail[i], "fresh"); fx.stamp(); } else { trail.forEach((t) => stamp(t, "")); if (!calm) fx.pop(); close_(); } });
  }
  function next() { fx.pick(); if (g.bulbs <= 0 || g.d >= DAYS) return finale(); choose(); }
  /** 날 사이에 셋 중 하나를 고른다 */
  function choose() {
    const list = offers(g); if (!list.length) return begin(g); phase = "pick"; signs();
    panel(`<h2>하나를 고르세요</h2><p>${NTH[g.d]} 날에는 ${names(dayOf(g).who)}의 짐이 옵니다.</p><div class="cards">${list.map((o, i) => { const [a, b] = offerText(o); return `<button type="button" class="card" data-go="${i}">${o.kind === "ask" ? icon({ ask: o.ask, v: 0 }) : o.kind === "quirk" ? HABIT[o.q] : GOODS[o.kind]}<b>${a}</b><span>${b}</span></button>`; }).join("")}</div>`, (v) => { fx.pick(); begin(pick(g, list[+v])); }, { must: true, cls: "wide" });
  }
  /** 판이 끝났다. 새 문이 하나 열린다 */
  function finale() {
    const won = g.bulbs > 0, open = UNLOCKS[save.done - 1], days = won ? DAYS : g.d - 1; if (open) fx.win(); panel(`<h2>${won ? "우편은 무사합니다" : `${days ? `${NTH[g.d - 1]} 날에 멈췄습니다` : "첫날에 멈췄습니다"}`}</h2><p>${won ? `${g.tier ? `${TIER[g.tier][0]}에서 ` : ""}전구 ${g.bulbs}개를 남기고 여덟 날을 지켰습니다.` : "밀수꾼이 틈을 찾아냈습니다."}</p>${opened ? `<div class="unlock">${JAR}<div><small>어려운 단계가 열렸습니다</small><b>${TIER[save.tier][0]}</b><span>${TIER[save.tier][1]}</span></div></div>` : ""}${open ? `<div class="unlock">${icon({ ask: open, v: 0 })}<div><small>새 문이 열렸습니다</small><b>${ASK[open][0]}</b><span>${ASK[open][1]}</span></div></div>` : ""}<button type="button" class="btn" data-go="new">${nthRun(save.done)} 시작</button><button type="button" class="ghost" data-go="title">처음 화면</button>`, (v) => (v === "new" ? fresh() : title()), { must: true });
  }
  const fresh = () => begin(newRun((Math.random() * 1e9) | 0, save.done, save.at));
  const bounce = (i) => { const e = q(`[data-gate="${i}"]`); if (!e || calm) return; e.classList.remove("hit"); void e.offsetWidth; e.classList.add("hit"); };
  function float(b, text, cls) { const [x, y] = st.project(b.x, b.y + 1.7, b.z), e = document.createElement("span"); e.className = cls; e.textContent = text; e.style.left = `${Math.max(56, Math.min(st.w - 56, x))}px`; e.style.top = `${Math.max(60, y)}px`; q(".floats").append(e); setTimeout(() => e.remove(), 1300); }

  // ---------- 창 ----------
  const BACK = [".signs", ".tray", ".edit", ".hud"]; let esc = null, forced = false;
  function panel(html, act, { must = false, cls = "" } = {}) { const o = q(".over"); if (o.hidden) home = document.activeElement; forced = must; o.className = `over ${cls}`; o.innerHTML = `<div role="dialog" aria-modal="true">${html}</div>`; o.firstElementChild.setAttribute("aria-label", o.querySelector("h2").textContent); o.hidden = false; o.scrollTop = 0; for (const s of BACK) q(s).inert = true; esc = must ? () => {} : () => shut(); const born = performance.now(); o.onclick = (e) => { const a = e.target.closest("[data-go]")?.dataset.go; if (a && performance.now() - born > 220) { shut(); act?.(a); } }; o.querySelector("button").focus({ preventScroll: true }); }
  function shut() { q(".over").hidden = true; q(".over").innerHTML = ""; for (const s of BACK) q(s).inert = false; esc = null; forced = false; if (home?.isConnected) home.focus({ preventScroll: true }); }
  const menu = () => panel(`<h2>잠시 멈춤</h2><label class="slide">소리<input type="range" min="0" max="100" value="${sound.set.mute ? 0 : Math.round(sound.set.volume * 100)}" data-vol></label><button type="button" class="btn" data-go="back">계속하기</button><button type="button" class="ghost" data-go="rules">규칙</button><button type="button" class="ghost" data-go="title">처음 화면</button>`, (a) => { if (a === "rules") rules(); if (a === "title") { sound.belt(0); title(); } });
  const rules = () => panel(`<h2>규칙</h2><ul><li>상자는 왼쪽 문부터 차례로 지납니다. 처음 걸린 문이 처리합니다. 아무 문에도 걸리지 않으면 기차에 실립니다.</li><li>뜯을 때마다 망치를 하나 씁니다. 다 쓰면 그냥 실립니다.</li><li>번개 한 병이 새면 전구 하나가 터집니다. 죄 없는 상자 셋을 돌려보내도 하나를 잃습니다.</li><li>밀수꾼은 어제까지의 문을 압니다. 오늘의 문은 모릅니다.</li><li>한 판은 여덟 날입니다. 판을 마칠 때마다 새 문이 열립니다.</li></ul>${touch ? "" : "<p>1에서 4 문 고치기, Enter 고르기, F 빠르게, M 소리, Esc 메뉴</p>"}<button type="button" class="btn" data-go="back">닫기</button>`);
  listen(q(".over"), "input", (e) => { if (e.target.matches("[data-vol]")) { sound.volume(e.target.value / 100); mute(); } }); const mute = () => { const b = q("[data-sound]"); b.innerHTML = sound.set.mute ? UI.off : UI.on; b.setAttribute("aria-label", sound.set.mute ? "소리 켜기" : "소리 끄기"); }; mute();
  listen(q("[data-sound]"), "click", () => { sound.toggle(); mute(); }); listen(q("[data-menu]"), "click", () => (forced ? 0 : esc ? shut() : menu()));
  listen(window, "keydown", (e) => {
    if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return; if (e.code === "Escape") { e.preventDefault(); return esc ? esc() : editing >= 0 ? q("[data-close]").click() : phase !== "title" && menu(); } if (e.code === "KeyM") { sound.toggle(); return mute(); } const n = +e.key; if (forced && n >= 1 && n <= 3) return q(`.card[data-go="${n - 1}"]`)?.click(); if (esc) return;
    if (phase === "plan" && n >= 1 && n <= slots()) { e.preventDefault(); q(`[data-gate="${n - 1}"]`).click(); } if (e.code === "KeyF" && phase === "run") q("[data-a=fast]").click();
  });
  for (const t of ["pointerdown", "keydown"]) listen(window, t, () => sound.wake(), { capture: true }); listen(document, "visibilitychange", () => sound.rest(document.hidden));

  // ---------- 처음 화면과 그리기 ----------
  function title() {
    phase = "title"; root.classList.remove("film"); g = null; count = null; editing = -1; q(".edit").hidden = true; q(".guest").hidden = true; root.classList.add("titled"); w.clear(); w.mood(0); w.bulbs(BULBS, true); q(".signs").innerHTML = ""; for (let i = 0; i < 4; i++) w.setGate(i, ["open", "pass", "back", "open"][i], true, [null, "shy", null, "sleepy"][i]); w.habits(); w.window(["raccoon"]); const old = save.run, t = q(".tray"); t.className = "tray title";
    t.innerHTML = `<div class="name"><b>틈새 우편</b><p>문을 세우면 상자가 갈라집니다.<br>밀수꾼은 어제의 틈을 보고 옵니다.</p>${save.done ? `<p class="log">${save.won ? `${save.won}번 지켰습니다. ` : ""}살필 수 있는 문 ${pool(save.done).length}가지</p>` : ""}</div><div class="row">${save.tier ? `<div class="tiers" role="group" aria-label="단계">${TIER.slice(0, save.tier + 1).map((x, i) => `<button type="button" data-t="tier" data-v="${i}" aria-pressed="${save.at === i}">${x[0]}</button>`).join("")}</div><p class="tier">${TIER[save.at][1]}</p>` : ""}<button type="button" class="btn" data-t="${old ? "on" : "new"}">${old ? `${NTH[old.d]} 날 이어서` : save.done ? `${nthRun(save.done)} 시작` : "일 시작하기"}</button>${old ? `<button type="button" class="ghost" data-t="new">새 판</button>` : ""}</div>`; t.onclick = (e) => { const b = e.target.closest("[data-t]"), v = b?.dataset.t; if (!v) return; if (v === "tier") { fx.tap(); save = { ...save, at: +b.dataset.v }; keep(save); t.querySelectorAll("[data-v]").forEach((x) => x.setAttribute("aria-pressed", x === b)); t.querySelector(".tier").textContent = TIER[save.at][1]; return; } t.onclick = null; fx.pick(); if (v === "new") return fresh(); g = old; root.classList.remove("titled"); save.pick ? resumePick() : begin(old); }; hud(); resize(); q(".tray .btn").focus({ preventScroll: true });
  }
  function resumePick() { w.clear(); w.mood(g.d); w.bulbs(g.bulbs, true, top()); q(".tray").innerHTML = ""; choose(); }
  function resize() { const t = q(".tray"); st.size(phase === "title" || phase === "pick" ? 0 : t.offsetHeight + 4); place(); } listen(window, "resize", resize); if (window.ResizeObserver) { let old = 0; const ro = new ResizeObserver(() => { const h = q(".tray").offsetHeight; if (h !== old) { old = h; resize(); } }); ro.observe(q(".tray")); off.push(() => ro.disconnect()); }
  const goal = () => (phase === "run" || phase === "film" ? w.hot() : editing >= 0 ? w.X.gate[editing] : phase === "title" || !g ? 1.8 : (w.X.gate[0] + w.X.gate[slots() - 1]) / 2), span = () => ((phase === "plan" || phase === "done") && g && editing < 0 ? Math.max(9, w.X.gate[slots() - 1] - w.X.gate[0] + 4.9) : 9), draw = (dt, now) => { st.draw(dt, now); place(); };
  let lastT = performance.now(), raf = 0, panX = 0; const loop = (now) => { if (!alive) return; raf = requestAnimationFrame(loop); const dt = Math.min(.05, Math.max(0, now - lastT) / 1000); lastT = now; if (document.hidden || still) return; if (!esc || forced) w.frame(dt, now / 1000, speed); if (st.tall) { panX += (goal() - panX) * (calm ? 1 : Math.min(1, dt * 2.4)); st.pan(panX, span()); } draw(dt, now / 1000); }; raf = requestAnimationFrame(loop);
  /** ?bench: 붐비는 장면 셋을 저절로 돌리며 프레임을 잰다. 결과는 window.__bench */
  async function bench() {
    const out = window.__bench = { done: false, size: "", scenes: [] }, wait = (ms) => new Promise((r) => setTimeout(r, ms)), G = (ask, v, act) => ({ ask, v, act }), real = save; keep = () => {}; await wait(600);
    const CASE = [["첫날 준비", { d: 0 }, [G("color", 0, "open")], false], ["다섯째 날, 문 셋", { d: 4 }, [G("owner", 1, "open"), G("color", 2, "back"), G("heavy", 1, "open")], true], ["마지막 날 밤, 문 넷", { d: 7, quirks: ["strong", "shy", "grudge", "sleepy"] }, [G("owner", 0, "open"), G("color", 1, "back"), G("same", 3, "open"), G("heavy", 1, "open")], true]];
    for (const [name, more, gates, play] of CASE) {
      const load = () => { begin({ ...newRun(7, 0), ...more, asks: ["color", "owner", "heavy", "same"], gates, bench: 99 }); q(".guest").hidden = true; if (play) go(); }; load(); await wait(play ? 3500 : 1500); const times = [], calls = [];
      await new Promise((done) => { let last = performance.now(); const from = last, tick = (now) => { times.push(now - last); last = now; calls.push([st.r.info.render.calls, st.r.info.render.triangles]); if (play && phase === "done") load(); now - from < 8000 ? requestAnimationFrame(tick) : done(); }; requestAnimationFrame(tick); });
      times.shift(); const n = times.length, sort = [...times].sort((a, b) => a - b), avg = times.reduce((a, b) => a + b, 0) / n, top = calls.reduce((a, b) => (b[0] > a[0] ? b : a)); out.scenes.push({ name, frames: n, fps: +(1000 / avg).toFixed(1), avg: +avg.toFixed(2), p99: +sort[Math.floor(n * .99)].toFixed(2), worst: +sort[n - 1].toFixed(2), over20ms: times.filter((x) => x > 20).length, calls: top[0], triangles: top[1] });
    }
    out.size = `${st.w}x${st.h} @${st.pr}`; out.low = st.low; out.done = true; console.log("bench", JSON.stringify(out)); save = real; sound.belt(0); panel(`<h2>재기를 마쳤습니다</h2><ul>${out.scenes.map((s) => `<li>${s.name}: ${s.fps}프레임, 최악 ${s.worst}ms, 그리기 ${s.calls}번</li>`).join("")}</ul><button type="button" class="btn" data-go="x">닫기</button>`, title, { must: true });
  }
  title(); if (/[?&]bench/.test(location.search)) bench();
  return {
    begin, go, choose, title, fresh, menu, newRun, get info() { return st.r.info.render; }, get state() { return { g, phase, today, result, count, save, running: w.running }; }, set done(n) { save.done = n; }, set speed(v) { speed = v; },
    /** 그림 찍기용: 벨트가 도는 동안에도 밀수꾼을 창가에 세운다 */ show() { root.classList.remove("film"); w.window(today.sends.map((s) => s.who), [], true); },
    /** 시험용: 저절로 그리기를 멈추고, 시간만 보내거나 한 장만 그린다 */
    hold(v = true) { still = v; }, skip(sec) { for (let t = 0; t < sec; t += .03) w.frame(.03, performance.now() / 1000 + t, speed); }, shot(dt = 0, t = 1) { if (!dt) for (let i = 0; i < 40; i++) w.frame(.0001, 1, 1); else w.frame(dt, t, speed); if (st.tall) { panX = goal(); st.pan(panX, span()); } if (!dt) st.settle(); draw(dt || .0001, t); },
    stop() { alive = false; cancelAnimationFrame(raf); off.forEach((f) => f()); sound.stop(); st.stop(); root.replaceChildren(); },
  };
}
