// 화면에 쓰는 말
import { COLORS, OWNERS } from "./rules.js";
/** 단계 이름과 달라지는 점 */
export const TIER = [["보통날", "전구 열여섯. 밀수꾼은 하나씩 옵니다."], ["대목", "전구 열둘. 넷째 날부터 밀수꾼이 둘씩 옵니다."], ["밤 급행", "전구 열둘. 밀수꾼이 오늘의 문 하나를 훔쳐봅니다."]];
export const NTH = ["첫째", "둘째", "셋째", "넷째", "다섯째", "여섯째", "일곱째", "여덟째"];
export const ASK = { color: ["색", "상자의 색을 봅니다."], owner: ["도장", "누구의 도장인지 봅니다."], heavy: ["무게", "큰 상자인지 작은 상자인지 봅니다."], same: ["똑같은 넷째", "똑같이 생긴 상자가 넷째부터 걸립니다."], odd: ["어긋난 도장", "도장 주인이 늘 쓰는 색이 아니면 걸립니다."], bare: ["이름 없는 큰 짐", "도장이 없고 무거우면 걸립니다."], follow: ["잇달아 온 것", "바로 앞 상자와 똑같으면 걸립니다."], early: ["이른 열 개", "그날 처음 열 상자가 걸립니다."] };
export const askName = (g) => (g.ask === "color" ? COLORS[g.v] : g.ask === "owner" ? OWNERS[g.v] : g.ask === "heavy" ? (g.v ? "무거움" : "가벼움") : ASK[g.ask][0]);
export const HABITS = { strong: ["힘센", "처음 두 상자는 맨손으로 뜯습니다. 망치가 줄지 않습니다."], kind: ["상냥한", "죄 없는 상자를 돌려보내도 미움을 사지 않습니다."], shy: ["수줍은", "밀수꾼이 이 문을 베끼지 못합니다."], grudge: ["뒤끝 있는", "번개가 나온 상자와 똑같은 것은 망치 없이 모두 뜯습니다."], sleepy: ["졸린", "처음 걸린 상자 하나를 놓칩니다."] };
/** 이름, 하는 짓, 처음 온 날 하는 말 */
export const CREW = {
  raccoon: ["너구리", "어제와 그제의 문을 봅니다.", "문이 훤히 보이네."], mouse: ["생쥐", "작게 나누거나 색을 섞습니다.", "작으면 아무도 안 봐."], crow: ["까마귀", "늘 남의 도장을 찍습니다.", "이 도장, 진짜 같지?"], cat: ["고양이", "빈 상자를 먼저 보내 망치를 씁니다.", "먼저 실컷 두드려 봐."], mole: ["두더지", "나흘 치 문을 봅니다. 한 번 쓴 꾀는 버립니다.", "네 버릇을 다 적어 뒀지."],
};
export const names = (whos) => whos.map((w) => CREW[w][0]).join(", ");
const HOW = { big: "큰 상자에 둘씩 담아", small: "작은 상자로 나눠", mixed: "색을 섞어 작게 나눠" };
/** 밀수꾼이 오늘 쓴 꾀 */
export const ruse = (t) => `${t.owner ? `${OWNERS[t.owner]} 도장을 찍고 ` : "도장 없이 "}${t.how === "mixed" ? "" : `${COLORS[t.color]}, `}${HOW[t.how]} 보냈습니다.`;
/** 편지가 알려 주는 것. 하나만 알려 준다 */
export const tip = (t, day) => (day % 2 ? (t.owner ? `${OWNERS[t.owner]} 도장을 조심하세요.` : "도장 없는 상자를 조심하세요.") : t.how === "mixed" ? "색을 섞어 온답니다." : `${COLORS[t.color]} 상자를 조심하세요.`);
/** 되감기에서 문 하나가 상자를 지나친 까닭 */
export const trace = (t, box) => ({ empty: "비어 있었습니다", sleep: "졸다가 놓쳤습니다", pass: "그냥 보냈습니다", full: "망치가 없었습니다" }[t.why] ?? { color: () => `${COLORS[t.v]}만 봅니다. 상자는 ${COLORS[box.color]}`, owner: () => `${OWNERS[t.v]}만 봅니다. 상자는 ${OWNERS[box.owner]}`, heavy: () => `${t.v ? "무거운" : "가벼운"} 것만 봅니다. 상자는 ${box.heavy ? "무거움" : "가벼움"}`, same: () => `넷째부터 봅니다. 상자는 ${t.got}째`, early: () => `열째까지 봅니다. 상자는 ${t.got}째`, odd: () => (box.owner ? "도장과 색이 맞았습니다" : "도장이 없었습니다"), bare: () => (box.owner ? `${OWNERS[box.owner]} 도장이 있었습니다` : "가벼웠습니다"), follow: () => "바로 앞 상자와 달랐습니다" }[t.ask]());
export const boxName = (b) => `${COLORS[b.color]}, ${OWNERS[b.owner]}, ${b.heavy ? "무거움" : "가벼움"}`;
/** 고르기 카드 [이름, 설명] */
export const offerText = (o) => (o.kind === "ask" ? [ASK[o.ask][0], `${ASK[o.ask][1]} 전구도 하나 켭니다.`] : o.kind === "quirk" ? [`${HABITS[o.q][0]} ${NTH[o.at]} 문지기`, HABITS[o.q][1]] : { hammer: ["망치 하나 더", "날마다 상자를 하나 더 뜯습니다."], bulbs: ["새 전구 셋", "꺼진 전구 셋을 바로 켭니다."], curtain: ["커튼", "밀수꾼이 방금 닫은 하루를 베끼지 못합니다."], letter: ["역장의 편지", "내일 올 꾀를 한 가지 알려 줍니다."] }[o.kind]);
