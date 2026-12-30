// 도장과 표시 그림. 화면의 단추와 상자 겉면이 같은 그림을 쓴다
const S = (d, more = "") => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="64" height="64" aria-hidden="true"${more}>${d}</svg>`;
export const PAINT = ["#e0533d", "#2f78b7", "#3f9a5f", "#eeb136"], INK = "#2b2320";
const eye = (x, y, r = 2.6) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${INK}"/>`;
const FACE = [
  `<circle cx="32" cy="32" r="22" fill="none" stroke="${INK}" stroke-width="3.4" stroke-dasharray="6 7" opacity=".6"/>`,
  `<circle cx="16" cy="18" r="8.500" fill="${INK}"/><circle cx="48" cy="18" r="8.500" fill="${INK}"/><circle cx="32" cy="35" r="20.500" fill="${INK}"/><ellipse cx="32" cy="43" rx="10" ry="7.600" fill="#fbf1dc"/><ellipse cx="32" cy="39.500" rx="4" ry="2.800" fill="${INK}"/><circle cx="24" cy="31" r="2.600" fill="#fbf1dc"/><circle cx="40" cy="31" r="2.600" fill="#fbf1dc"/>`,
  `<ellipse cx="24" cy="16" rx="5.600" ry="14" fill="${INK}" transform="rotate(-8 24 16)"/><ellipse cx="40" cy="16" rx="5.600" ry="14" fill="${INK}" transform="rotate(8 40 16)"/><ellipse cx="32" cy="41" rx="18" ry="16.500" fill="${INK}"/><circle cx="25" cy="38" r="2.600" fill="#fbf1dc"/><circle cx="39" cy="38" r="2.600" fill="#fbf1dc"/><path d="M29 45h6l-3 3.600z" fill="#fbf1dc"/><path d="M32 48v4" stroke="#fbf1dc" stroke-width="2"/>`,
  `<path d="M10 9l14 9h16l14-9-3 24-19 23L13 33z" fill="${INK}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><path d="M15 35l12 2 5 13zM49 35l-12 2-5 13z" fill="#fbf1dc"/><circle cx="24" cy="30" r="2.600" fill="#fbf1dc"/><circle cx="40" cy="30" r="2.600" fill="#fbf1dc"/>`,
  `<path d="M12 8l12 7h16l12-7-2 26c0 13-8 22-18 22S14 47 14 34z" fill="${INK}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><circle cx="23" cy="28" r="8.400" fill="#fbf1dc"/><circle cx="41" cy="28" r="8.400" fill="#fbf1dc"/>${eye(23, 28, 3.6)}${eye(41, 28, 3.6)}<path d="M28.500 36h7L32 43z" fill="#fbf1dc"/>`,
];
/** 단골 도장 */
export const seal = (o) => S(FACE[o]);
const TAPE = [`<path d="M26 8h12v48H26z" fill="#fff" opacity=".85"/>`, `<path d="M27 8h10v48H27zM8 27h48v10H8z" fill="#fff" opacity=".85"/>`, `<g fill="#fff" opacity=".85"><circle cx="20" cy="20" r="5"/><circle cx="44" cy="20" r="5"/><circle cx="32" cy="32" r="5"/><circle cx="20" cy="44" r="5"/><circle cx="44" cy="44" r="5"/></g>`, `<path d="M8 40L40 8h16L8 56z" fill="#fff" opacity=".85"/>`];
export const swatch = (c) => S(`<rect x="8" y="8" width="48" height="48" rx="9" fill="${PAINT[c]}"/>${TAPE[c]}`);
const crate = (x, y, w, h, f = "#c99a63") => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3" fill="${f}" stroke="${INK}" stroke-width="3"/>`;
export const size = (heavy) => S(heavy ? `${crate(8, 16, 48, 40)}<path d="M20 16v40M44 16v40" stroke="${INK}" stroke-width="5"/>` : `${crate(19, 31, 26, 23)}<path d="M32 31v23M25 24l7 7 7-7" stroke="${INK}" stroke-width="3" fill="none"/>`);
const same = () => S(`${crate(6, 36, 20, 18)}${crate(28, 36, 20, 18)}${crate(17, 17, 20, 18)}<g transform="translate(39 8)"><circle cx="11" cy="11" r="11" fill="#c8402f"/><text x="11" y="16.500" font-size="16" font-weight="800" text-anchor="middle" fill="#fff" font-family="sans-serif">4</text></g>`);
const badge = (t, x = 39, y = 6) => `<g transform="translate(${x} ${y})"><circle cx="11" cy="11" r="11" fill="#c8402f"/><text x="11" y="16.500" font-size="${t.length > 1 ? 13 : 16}" font-weight="800" text-anchor="middle" fill="#fff" font-family="sans-serif">${t}</text></g>`;
const odd = () => S(`<rect x="6" y="14" width="44" height="44" rx="8" fill="${PAINT[1]}"/><circle cx="28" cy="36" r="15" fill="#fbf1dc" stroke="${INK}" stroke-width="3"/><path d="M20 28l16 16M36 28L20 44" stroke="#c8402f" stroke-width="5" stroke-linecap="round"/>${badge("!")}`);
const bare = () => S(`${crate(5, 18, 46, 38)}<path d="M15 18v38M41 18v38" stroke="${INK}" stroke-width="5"/><circle cx="28" cy="37" r="9" fill="#fbf1dc" stroke="${INK}" stroke-width="3" stroke-dasharray="4 4"/>${badge("?")}`);
const follow = () => S(`${crate(4, 28, 26, 25)}${crate(34, 28, 26, 25)}<path d="M17 20c4-10 24-10 29 0m-8-1l8 2 2-8" stroke="${INK}" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`);
const early = () => S(`<circle cx="28" cy="36" r="21" fill="#fbf1dc" stroke="${INK}" stroke-width="5"/><path d="M28 24v12l9 6" stroke="${INK}" stroke-width="4.500" fill="none" stroke-linecap="round"/>${badge("10")}`);
const ONE = { same, odd, bare, follow, early };
export const icon = (g) => (g.ask === "color" ? swatch(g.v) : g.ask === "owner" ? seal(g.v) : g.ask === "heavy" ? size(g.v) : ONE[g.ask]());
const T = "#14595b";
/** 문지기의 버릇 */
export const HABIT = {
  strong: S(`<path d="M12 46c-4-14 3-30 15-32 6-1 9 5 5 9l-6 4c2 5 6 7 11 6 9-3 17 3 17 11 0 9-9 12-21 12-10 0-18-2-21-10z" fill="${T}"/>`), kind: S(`<path d="M32 54C8 38 8 14 22 14c6 0 9 4 10 8 1-4 4-8 10-8 14 0 14 24-10 40z" fill="#c8402f"/>`), shy: S(`<path d="M8 32c10-15 38-15 48 0-10 15-38 15-48 0z" fill="none" stroke="${T}" stroke-width="5"/><path d="M12 54L52 10" stroke="#c8402f" stroke-width="6" stroke-linecap="round"/>`), grudge: S(`<path d="M8 20l20 9M56 20l-20 9" stroke="${INK}" stroke-width="7" stroke-linecap="round"/><circle cx="21" cy="39" r="6" fill="${INK}"/><circle cx="43" cy="39" r="6" fill="${INK}"/>`), sleepy: S(`<g fill="none" stroke="${T}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"><path d="M10 30h18L10 54h18M34 10h18L34 32h18"/></g>`),
};
/** 날 사이에 고르는 물건 */
export const HAMMER = S(`<rect x="28" y="24" width="8" height="34" rx="3" fill="#8a5631"/><rect x="12" y="8" width="40" height="21" rx="4" fill="#cf4f38"/><rect x="7" y="6" width="8" height="25" rx="3" fill="#d9a441"/><rect x="49" y="6" width="8" height="25" rx="3" fill="#d9a441"/>`);
export const GOODS = { hammer: HAMMER, bulbs: S(`<path d="M32 5a19 19 0 0 1 11 34c-3 3-3 5-3 7H24c0-2 0-4-3-7A19 19 0 0 1 32 5z" fill="#ffc654" stroke="${INK}" stroke-width="3"/><rect x="24" y="47" width="16" height="11" rx="3" fill="#8a6a3c"/>`), curtain: S(`<path d="M6 9h52v6H6z" fill="#8a5631"/><path d="M9 15h19c0 16-6 28-13 40H9zM55 15H36c0 16 6 28 13 40h6z" fill="#c8402f" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>`), letter: S(`<rect x="6" y="14" width="52" height="38" rx="4" fill="#fbf1dc" stroke="${INK}" stroke-width="4"/><path d="M8 17l24 20 24-20" fill="none" stroke="${INK}" stroke-width="4"/><circle cx="32" cy="38" r="7" fill="#c8402f"/>`) };
/** 밀수꾼의 얼굴 */
export const MUG = {
  raccoon: S(`<circle cx="14" cy="17" r="9" fill="#5e6266"/><circle cx="50" cy="17" r="9" fill="#5e6266"/><ellipse cx="32" cy="34" rx="25" ry="21" fill="#8b8f93"/><path d="M9 32c8-9 17-6 23 1 6-7 15-10 23-1-5 9-17 10-23 3-6 7-18 6-23-3z" fill="${INK}"/><ellipse cx="32" cy="46" rx="11" ry="8" fill="#e9e4da"/><circle cx="32" cy="41" r="4" fill="${INK}"/><circle cx="21" cy="32" r="3.500" fill="#fff"/><circle cx="43" cy="32" r="3.500" fill="#fff"/><path d="M13 14h38l-4-10H17z" fill="${T}"/>`),
  mouse: S(`<circle cx="14" cy="19" r="13" fill="#b79a7e"/><circle cx="50" cy="19" r="13" fill="#b79a7e"/><circle cx="14" cy="19" r="8" fill="#d89a90"/><circle cx="50" cy="19" r="8" fill="#d89a90"/><path d="M32 18c15 0 20 12 17 22-3 9-10 17-17 17s-14-8-17-17c-3-10 2-22 17-22z" fill="#b79a7e"/>${eye(24, 35, 3.4)}${eye(40, 35, 3.4)}<circle cx="32" cy="48" r="4.500" fill="#d06a68"/>`),
  crow: S(`<path d="M24 12l4-9 4 7 5-7 2 10z" fill="#34323f"/><circle cx="32" cy="32" r="22" fill="#34323f"/><path d="M24 34h16l-8 24z" fill="#e0a23c"/><circle cx="22" cy="28" r="6" fill="#fff"/><circle cx="42" cy="28" r="6" fill="#fff"/>${eye(23, 29, 3)}${eye(41, 29, 3)}`),
  cat: S(`<path d="M9 6l16 12h14L55 6l1 32c0 12-11 20-24 20S8 50 8 38z" fill="#e0924a"/><path d="M27 18l5 11 5-11z" fill="#a9602a"/><circle cx="21" cy="33" r="4" fill="${INK}"/><circle cx="43" cy="33" r="4" fill="${INK}"/><ellipse cx="32" cy="46" rx="10" ry="7" fill="#f3e6c8"/><path d="M29 42h6l-3 4z" fill="#d06a68"/><path d="M6 42l12 2M6 50l12-2M58 42l-12 2M58 50l-12-2" stroke="${INK}" stroke-width="2"/>`),
  mole: S(`<circle cx="32" cy="35" r="23" fill="#5a4a48"/><path d="M10 26c2-14 42-14 44 0z" fill="#d1a03c"/><circle cx="32" cy="17" r="5" fill="#fff2c4"/><circle cx="23" cy="34" r="7" fill="#bfe0e4" stroke="#e0ad52" stroke-width="3"/><circle cx="41" cy="34" r="7" fill="#bfe0e4" stroke="#e0ad52" stroke-width="3"/>${eye(23, 34, 2)}${eye(41, 34, 2)}<ellipse cx="32" cy="46" rx="7" ry="6" fill="#e2a196"/>`),
};
export const ACT = {
  open: S(`<path d="M10 32h44v22H10z" fill="currentColor"/><path d="M10 32L3 20l22-3 7 11 7-11 22 3-7 12z" fill="currentColor" opacity=".72"/>`),
  pass: S(`<path d="M8 22a8 8 0 0 1 8-8h32a8 8 0 0 1 8 8v24H8z" fill="currentColor"/><path d="M15 21h14v11H15zM35 21h14v11H35z" fill="#fff" opacity=".85"/><circle cx="19" cy="50" r="6" fill="currentColor"/><circle cx="45" cy="50" r="6" fill="currentColor"/>`),
  back: S(`<path d="M25 13L9 27l16 14v-9h12a9 9 0 0 1 0 18H22v8h15a17 17 0 0 0 0-34H25z" fill="currentColor"/>`),
};
const jug = (glass, bolt, more = "") => S(`<rect x="22" y="6" width="20" height="8" rx="2" fill="#8a6a3c"/><path d="M20 16h24c5 3 7 8 7 14v20a8 8 0 0 1-8 8H21a8 8 0 0 1-8-8V30c0-6 2-11 7-14z" fill="${glass}" stroke="${INK}" stroke-width="3"/><path d="M35 22L23 39h8l-3 14 13-18h-8z" fill="${bolt}"/>${more}`);
export const JAR = jug("#cdeef5", "#7a4be0");
/** 오늘의 번개 병. 아직 안 온 것, 잡은 것, 샌 것 */
export const JARS = { wait: S(`<path d="M22 6h20v8c6 3 9 9 9 16v20a8 8 0 0 1-8 8H21a8 8 0 0 1-8-8V30c0-7 3-13 9-16z" fill="none" stroke="#9c866a" stroke-width="3" stroke-dasharray="6 5"/>`), caught: jug("#e2d6fb", "#6a3fd0"), leaked: jug("#f3c9bd", "#a92f1d", `<path d="M10 10l44 46" stroke="#a92f1d" stroke-width="6" stroke-linecap="round"/>`) };
const M = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
export const UI = { on: M('<path d="M4 9.500v5h3.500L12 18V6L7.500 9.500zM15.500 9a4.300 4.300 0 0 1 0 6M18 6.500a8 8 0 0 1 0 11"/>'), off: M('<path d="M4 9.500v5h3.500L12 18V6L7.500 9.500zM16 9.500l5 5m0-5l-5 5"/>'), menu: M('<path d="M5 7h14M5 12h14M5 17h14"/>'), left: M('<path d="M14.500 6l-6 6 6 6"/>'), right: M('<path d="M9.500 6l6 6-6 6"/>'), fast: M('<path d="M5 6l7 6-7 6zM13 6l7 6-7 6z"/>'), back: M('<path d="M11 6l-7 6 7 6zM20 6l-7 6 7 6z"/>'), plus: M('<path d="M12 5v14M5 12h14"/>'), x: M('<path d="M6 6l12 12M18 6L6 18"/>') };
/** 되감기 자국: 다르다는 표시, 훔쳐보는 눈 */
export const NE = S(`<path d="M12 24h40M12 41h40" stroke="#b3321f" stroke-width="8" stroke-linecap="round"/><path d="M43 9L21 56" stroke="#b3321f" stroke-width="7" stroke-linecap="round"/>`);
export const EYE = S(`<path d="M5 32c12-19 42-19 54 0-12 19-42 19-54 0z" fill="#fff" stroke="${INK}" stroke-width="5"/><circle cx="32" cy="32" r="10" fill="#c8402f"/><circle cx="32" cy="32" r="4.500" fill="${INK}"/>`);
