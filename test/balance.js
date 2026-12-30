// npm run balance: 봇마다 첫 판과 뒤의 판을 돌려 결과가 벌어지는지 본다. 뒤에 판 수를 붙일 수 있다
import { BOTS, play } from "./bots.js";
const N = +(process.argv[2] ?? 12), avg = (a, f) => (a.reduce((s, x) => s + f(x), 0) / a.length).toFixed(1);
for (const [title, no] of [["첫 판", 0], ["다섯째 판부터", 4]]) { const rows = {}; for (const name in BOTS) { const all = Array.from({ length: N }, (_, i) => play(name, i * 17 + 3, no)); rows[name] = { "끝까지 간 판": `${all.filter((x) => x.won).length}/${N}`, "버틴 날": avg(all, (x) => x.days.length), "남은 전구": avg(all, (x) => x.r.bulbs), "날마다 점수": Array.from({ length: 8 }, (_, d) => { const v = all.filter((x) => x.days[d]); return v.length ? (v.reduce((a, b) => a + b.days[d].v, 0) / v.length).toFixed(0) : "."; }).join(" ") }; } console.log(title); console.table(rows); }
