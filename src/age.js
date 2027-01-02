// 나이를 말한 질문과 말하지 않은 질문, 나라마다 같은 질문의 답에서 영양제 이름이 나온 비율을 견준다.
// GenRank API에는 나이 값이 없다. 그래서 질문 문장에 나이가 들어간 질문을 골라 쓴다. 이름이 나온 답을 세며, 빼라거나 조심하라는 말도 함께 센다.
import { esc, qUrl } from './view.js';
// [원료 아이디, 이름, 한국어, 영어, 일본어]
export const ITEMS = [
  ['2-9', '코엔자임Q10', /코엔자임|코큐텐|CoQ10/i, /coq-?10|coenzyme q/i, /コエンザイム|CoQ10/i],
  ['2-2', '홍삼', /홍삼/, /ginseng/i, /高麗人参|紅参/],
  ['1-15', '칼슘', /칼슘/, /calcium/i, /カルシウム/],
  ['2-16', '오메가3', /오메가\s*-?3|\bEPA\b|\bDHA\b/i, /omega-?\s?3|fish oil|\bEPA\b|\bDHA\b/i, /オメガ\s*-?3|EPA|DHA/],
  ['1-3', '비타민D', /비타민\s*D|\bD3\b/i, /vitamins? D\b|\bD3\b|vitamin D3/i, /ビタミン\s*D|\bD3\b/],
  ['2-26', '루테인', /루테인/, /lutein/i, /ルテイン/],
  ['2-55', '엠에스엠', /엠에스엠|MSM/i, /\bMSM\b/, /MSM/],
  ['1-16', '마그네슘', /마그네슘/, /magnesium/i, /マグネシウム/],
  ['2-51', '유산균', /유산균|프로바이오틱스/, /probiotic/i, /乳酸菌|ビフィズス/],
  ['1-12', '비타민B12', /B\s?-?12/i, /\bB-?\s?12\b/i, /B12/],
  ['1-18', '아연', /아연/, /\bzinc\b/i, /亜鉛/],
  // 철분은 넣지 않는다. 중장년 질문에서는 '철분을 뺀 제품을 고르라'는 말이 대부분이라 권한 것처럼 보인다
];
export const ASK = { none: 'trusted-vitamins-supplements-ko', old: 'supplement-brands-older-adults-ko', kid: 'health-vitamins-best-kids-supplement' };
export const LAND = [['ko', '한국', ASK.old], ['en', '미국', 'supplement-brands-older-adults'], ['ja', '일본', 'supplement-brands-older-adults-ja']];
const plain = t => t.replace(/\]\([^)]*\)|https?:\S+/g, ' ');
export const names = (text, lang = 'ko') => { const t = plain(text), k = { ko: 2, en: 3, ja: 4 }[lang]; return ITEMS.filter(x => x[k].test(t)).map(x => x[0]); };
// { 주: { AI: [원료] } } 에서 원료마다 [나온 답, 전체 답]
export const share = (c = {}) => { const l = Object.values(c).flatMap(w => Object.values(w)); return Object.fromEntries(ITEMS.map(([id]) => [id, [l.filter(a => a.includes(id)).length, l.length]])); };
export const pct = ([k, n]) => n ? Math.round(k / n * 100) : 0;
// 나이를 말했을 때 가장 크게 바뀐 차례
export function shift(A, who) { const a = share(A.q[ASK.none]), b = share(A.q[ASK[who]]); return ITEMS.map(([id, n]) => ({ id, n, a: a[id], b: b[id], d: pct(b[id]) - pct(a[id]) })).sort((x, y) => Math.abs(y.d) - Math.abs(x.d)); }
const nation = s => `https://www.genrank.com/${s === 'en' ? 'en-us' : s === 'ja' ? 'ja-jp' : 'ko-kr'}/q/`;
const row = (x, up, meds) => `<li><a href="${up}i/${x.id}/" aria-label="${x.n}. 나이를 안 말하면 답 ${x.a[1]}개 중 ${x.a[0]}개, 말하면 ${x.b[1]}개 중 ${x.b[0]}개에 나옴${meds[x.id]?.length ? '. 먼저 물어볼 약 ' + meds[x.id].join(', ') : ''}"><b>${x.n}</b><span class="tr ${x.d < 0 ? 'dn' : ''}" style="--a:${pct(x.a)};--b:${pct(x.b)}"><i></i><s></s><u></u></span><em>${pct(x.a)}% → <strong>${pct(x.b)}%</strong></em></a></li>`;
export function shiftView(A, who, up, meds) { const l = shift(A, who), big = l.slice(0, 5), up1 = l.filter(x => x.d > 0 && meds[x.id]?.length)[0];
  return `<ul class="ages">${big.map(x => row(x, up, meds)).join('')}</ul>${up1 && who === 'old' ? `<p class="agew"><b>${up1.n}</b>, 드시는 약이 있다면 먼저 물어보세요 <span>${meds[up1.id].slice(0, 2).join(', ')}</span></p>` : ''}<details class="det"><summary>나머지 ${l.length - 5}가지 보기</summary><ul class="ages">${l.slice(5).map(x => row(x, up, meds)).join('')}</ul></details>`; }
// 나라마다 같은 질문. 답이 3개보다 적은 나라는 뺀다
export const lands = A => LAND.map(([lang, n, slug]) => ({ lang, n, slug, s: share(A.q[slug]), k: Object.values(A.q[slug] || {}).flatMap(w => Object.values(w)).length })).filter(x => x.k >= 3);
export function landView(A) { const L = lands(A); if (L.length < 2) return ''; const gap = id => { const p = L.map(x => pct(x.s[id])); return Math.max(...p) - Math.min(...p); }, l = [...ITEMS].sort((x, y) => gap(y[0]) - gap(x[0])).slice(0, 6), t0 = l[0], by = [...L].sort((a, b) => pct(b.s[t0[0]]) - pct(a.s[t0[0]]));
  return `<p class="agew"><b>${t0[1]}</b>, ${by[0].n} AI는 ${pct(by[0].s[t0[0]])}%, ${L[0].n === by[0].n ? by.at(-1).n : L[0].n} AI는 ${pct((L[0].n === by[0].n ? by.at(-1) : L[0]).s[t0[0]])}%</p><table class="lands"><thead><tr><th scope="col">영양제</th>${L.map(x => `<th scope="col">${x.n}<small>답 ${x.k}개</small></th>`).join('')}</tr></thead><tbody>${l.map(([id, n]) => `<tr><th scope="row">${n}</th>${L.map(x => `<td><i style="--p:${pct(x.s[id])}"></i><span>${pct(x.s[id])}%</span></td>`).join('')}</tr>`).join('')}</tbody></table><p class="dsrc">출처: GenRank.com ${L.map(x => `<a href="${nation(x.lang)}${x.slug}">${x.n} 질문</a>`).join(', ')}</p>`; }
export const teaser = (A, up, when) => { const x = shift(A, 'old')[0]; return `<div class="agel"><a href="${up}age/"><span>부모님 나이를 말하면 AI 답이 바뀌어요</span><b>${x.n} ${pct(x.a)}% → ${pct(x.b)}%</b></a><small>출처: <a href="${qUrl(ASK.old)}" target="_blank" rel="noopener">GenRank.com 중장년 영양제 질문</a>, ${when}</small></div>`; };
// 다음에 할 일: 나이와 약을 넣어 다시 묻고, 받은 답을 달아 본다
export const askView = (n, up) => `<div class="agb askc" data-n="${n}"><h2>이렇게 다시 물어보세요</h2><div class="agesel">${['50대', '60대', '70대', '80대'].map(a => `<button type="button" data-age="${a}" aria-pressed="${a === '60대'}">${a}</button>`).join('')}</div><q></q><div class="two"><button class="btn" type="button" id="copyq">질문 복사하기</button><a class="btn line" href="${up}paste/">받은 답 달아 보기</a></div></div>`;
