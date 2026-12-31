// 단계별 설명. 첫 HTML과 화면 갱신이 같은 문장을 쓴다.
import { STEPS, TYPE, TYPE_KO, LOGIC, STATES, score, robust, wavg } from './score.js';
export const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
export const AI = { 'gpt-6-luna': 'GPT', 'claude-haiku-5.5': 'Claude', gemini: 'Gemini', 'google-ai-overview': '구글 개요', 'google-ai-mode': '구글 AI 모드', 'bing-copilot': 'Bing', 'naver-ai-overview': '네이버 AI 브리핑', 'naver-ai-mode': '네이버 AI 탭' };
export const KIND = { food: '음식', habit: '습관', move: '운동' };
export const qUrl = s => `https://www.genrank.com/ko-kr/q/${s}`;
export const day = w => `${+w.slice(5, 7)}월 ${+w.slice(8)}일 주`;
export const cite = (D, o) => { const s = D.sources[o.s]; return `<a href="${esc(s.url)}" target="_blank" rel="noopener">${s.org}, ${esc(s.title)}</a>`; };
export const official = (D, o) => `<blockquote class="off"><p>“${esc(o.q)}”</p><cite>${cite(D, o)}</cite></blockquote>`;
const other = k => k === 'a' ? 'b' : 'a', offKo = { hit: '공식 문서와 맞음', none: '공식 문서에 없음', miss: '공식 문서와 어긋남' };
const two = f => `<div class="two">${['a', 'b'].map(f).join('')}</div>`;
export function step(D, c, i) {
  const sc = score(c), s = STEPS[i], h = why => `<h2><i class="dot ${s.id}"></i>${s.name} <small>최대 ${s.max}</small></h2><p class="why">${why}</p>`;
  const pt = k => `<b class="pt">${sc[k][s.id]}</b>`;
  if (s.id === 'vote') return h(`의견을 밝힌 AI ${sc.said}곳 가운데 몇 곳이 그렇게 말했나. 많이 나온 말이 곧 옳은 말은 아니라서 가장 가볍게 잡았습니다.`) + two(k => { const ws = c.wit.filter(w => w.side === k); return `<div>${pt(k)}<p class="who">${ws.map(w => `<span>${AI[w.ai]}</span>`).join('')}</p><p class="q">“${esc(ws[0].q)}”<cite>${AI[ws[0].ai]}, ${day(ws[0].w)}</cite></p></div>`; });
  if (s.id === 'src') return h('무엇을 보고 말했나. 공공기관 자료는 4점, 판매 페이지는 0점으로 답마다 평균을 냈습니다.') + two(k => `<div>${pt(k)}<ul class="cites">${c.wit.filter(w => w.side === k).map(w => { const all = Object.entries(w.c).sort((x, y) => TYPE[y[0]] - TYPE[x[0]]); return `<li><span>${AI[w.ai]}</span><em>${all.length ? wavg(w.c).toFixed(1) : '출처 없음'}</em><i class="sq" aria-hidden="true">${all.flatMap(([t, n]) => Array(n).fill(`<u class="p${TYPE[t]}" title="${TYPE_KO[t]}"></u>`)).join('')}</i></li>`; }).join('')}</ul></div>`) + `<p class="key"><u class="p4"></u>공공 <u class="p3"></u>학술·백과 <u class="p2"></u>언론·전문 목록 <u class="p1"></u>블로그·영상·그 밖 <u class="p0"></u>판매</p>`;
  if (s.id === 'off') return h('공식 문서의 문장과 맞대어 봤습니다.') + c.off.map(o => official(D, o)).join('') + (c.offNote ? `<p class="note">${c.offNote}</p>` : '') + two(k => `<div>${pt(k)}<p><strong>${offKo[c[k].off]}</strong><br>${c[k].offWhy}</p></div>`);
  return h('말의 앞뒤가 맞는지 네 가지를 봤습니다. 하나에 5점입니다.') + two(k => `<div>${pt(k)}<ul class="log">${LOGIC.map((t, j) => `<li class="${c[k].log[j] ? 'y' : 'n'}">${t}</li>`).join('')}</ul><p>${c[k].logWhy}</p></div>`);
}
export function sheetEnd(D, c, guess) {
  const sc = score(c), w = sc.win, l = other(w), r = robust(c), flip = sc.major !== w;
  return `<h2>판정 이유</h2><p class="flip ${flip ? 'yes' : ''}">${flip ? `다수결은 ${sc[l].n} 대 ${sc[w].n}. 근거를 올리자 뒤집혔습니다` : `다수결 ${sc[w].n} 대 ${sc[l].n}. 이번에는 다수가 맞았습니다`}</p><p class="res">${c.result}</p>
<p class="what">이 저울은 영양제의 좋고 나쁨이 아니라 <b>이 말에 붙은 근거</b>를 잽니다. 같은 영양제도 먹는 약과 몸 상태에 따라 답이 달라집니다.${guess ? ` ${guess === w ? '근거가 더 많은 쪽을 짚으셨습니다.' : '근거가 적은 쪽을 짚으셨습니다.'}` : ''}</p>
<ul class="because"><li><b>출처</b> ${sc[w].src > sc[l].src ? '공공·학술 자료를 더 많이 붙였습니다' : '두 쪽이 비슷했습니다'}</li><li><b>공식 기준</b> ${c[w].offWhy}</li><li><b>논리</b> ${c[l].logWhy}</li></ul>
<div class="dis"><b>반대쪽에서도 새겨들을 말</b><p>${c.dissent}</p></div><p class="note">배점은 저희가 정했습니다. 배점을 바꾼 ${r.all}가지 조합 중 ${r.same}가지에서 결론이 같습니다.</p>`;
}
const plusItem = (D, p, hit, vitk) => `<li class="${hit ? 'hit' : ''}"><span class="kind ${p.k}">${KIND[p.k]}</span><div><h4>${p.t}</h4>${hit ? '<p class="mine">고르신 습관과 이어지는 항목이에요</p>' : ''}<details class="oq"><summary>공식 문장 보기</summary>“${esc(p.q)}” <cite>${cite(D, p)}</cite></details>${vitk && p.vitk ? `<p class="warn">와파린을 드신다면 채소 양을 갑자기 늘리지 마세요. “${esc(D.gen.vitk.q)}” <cite>${cite(D, D.gen.vitk)}</cite></p>` : ''}</div></li>`;
export function result(D, c, holds, traits, picked, extra = '') {
  const plus = c.plus.map((p, i) => ({ p, i, hit: traits.includes(i) })).sort((x, y) => y.hit - x.hit || x.i - y.i), uniq = holds.filter((h, i) => holds.findIndex(x => x.q === h.q) === i);
  const buy = holds.length ? `<section class="card stop"><h3>${c.item}, 사기 전에 약사에게 먼저</h3><p>${holds.map(h => `<b>${h.t}</b>`).join(', ')}에 해당해서 제품 고르는 안내를 멈췄습니다.</p>${uniq.map(h => official(D, h)).join('')}<div class="slip" id="slip"><h4>약사에게 보여 줄 쪽지</h4><p>${esc(slip(c, holds))}</p></div><button class="btn line" id="copy" type="button">쪽지 복사</button>${holds.some(h => h.drug) ? `<div class="stops one">${ext(D.mfds.drug, '식약처 병용섭취정보', '신뢰', '약과 함께 먹을 때 주의할 원료 찾기')}</div>` : ''}<p class="note">제품을 알아보는 단계는 약사에게 확인한 뒤에 보시도록 숨겼습니다. 병용섭취정보에 없는 원료라고 해서 안전하다는 뜻은 아닙니다.</p></section>`
    : `<section class="card"><h3>산다면 포장에서 이것을 찾으세요</h3><ol class="find"><li><b>건강기능식품</b> 표시 <cite>${cite(D, D.gen.mark)}</cite></li>${c.find.fn ? `<li>기능 문구 <b>“${esc(c.find.fn)}”</b> <cite>${cite(D, { s: c.find.from })}</cite></li>` : ''}<li>${c.find.ing}</li></ol><p>먹는 양은 제품에 적힌 섭취 방법을 따르세요. 해당 없음을 고르셨어도 모든 위험을 확인한 것은 아닙니다.</p></section>`;
  return `<h2 class="rt">고르신 내용으로 찾은 것</h2><p class="note lead">공식 문서의 문장을 찾아 보여 드리는 참고 자료입니다. 먹어도 되는지는 의사나 약사에게 확인하세요.</p>${buy}${extra}
<section class="card wide"><h3>함께하면 좋은 것 <small>영양제를 사지 않아도 오늘 할 수 있어요</small></h3><ul class="plus">${plus.map(x => plusItem(D, x.p, x.hit, picked.includes('anticoag'))).join('')}</ul>${holds.length ? '<p class="note">음식과 운동도 약이나 몸 상태에 따라 달라질 수 있습니다. 평소와 크게 바꾸기 전에 함께 물어보세요.</p>' : ''}</section>${holds.length ? '' : shop(D, c)}<section class="card wide care"><h3>주의할 사항</h3>${c.care.filter(o => !uniq.some(h => h.q === o.q)).map(o => official(D, o)).join('')}<p class="clinic"><b>이럴 땐 병원으로</b> ${c.clinic}</p></section>`;
}
const ext = (u, name, tag, d) => `<a class="go" href="${esc(u)}" target="_blank" rel="noopener"><b>${name}</b><span class="tg">${tag}</span><small>${d}</small></a>`;
// 하루치 가격 비교. 두 제품 모두 값이 있어야 비교 문장을 만든다.
const won = n => Math.round(n).toLocaleString('ko-KR') + '원';
export function daily(rows) {
  const per = rows.map(([p, d]) => p > 0 && d > 0 ? p / d : null), [a, b] = per;
  let say = '가격과 며칠분인지 넣으면 하루치 값이 나옵니다.';
  if (a && b) { const gap = Math.round(Math.abs(a - b)); say = gap ? `${a < b ? '첫 번째' : '두 번째'} 제품이 하루 ${won(gap)} 쌉니다. 싸다고 더 맞는 제품은 아니니 앞의 두 단계도 확인하세요.` : '하루치 값이 거의 같습니다.'; }
  else if (a || b) say = '다른 제품도 넣으면 어느 쪽이 싼지 비교합니다.';
  return { per: per.map(x => x ? `하루 ${won(x)}` : ''), say };
}
const calc = `<div class="calc" id="calc">${['첫 번째 제품', '두 번째 제품'].map((t, i) => `<fieldset><legend>${t}</legend><label><span>가격</span><input inputmode="numeric" autocomplete="off" maxlength="9" data-c="${i}p" aria-label="${t} 가격, 원"><i>원</i></label><label><span>양</span><input inputmode="numeric" autocomplete="off" maxlength="4" data-c="${i}d" aria-label="${t} 며칠분"><i>일분</i></label><output></output></fieldset>`).join('')}<p role="status">${daily([[0, 0], [0, 0]]).say}</p></div>`;
export function shop(D, c) {
  const s = c.shop, n = s.cited;
  return `<section class="card wide shop"><h3>고르러 가기 전에 <small>세 단계로 확인하세요</small></h3><ol class="stops"><li><h4>AI가 말한 이름 보기</h4>${ext(qUrl(c.slug), 'GenRank', 'AI 답', 'AI들이 어떤 이름을 말했는지 원문으로 보기')}<p>AI가 많이 말한 이름이 품질이나 판매 순위는 아닙니다.</p><p class="warn">${s.warn}</p></li><li><h4>진짜인지 확인</h4>${ext(D.mfds.find, '식약처 제품 검색', '신뢰', '건강기능식품으로 신고된 제품인지')}${ext(D.mfds.dup, '식약처 중복섭취 확인', '신뢰', '지금 먹는 제품과 원료가 겹치는지')}</li><li><h4>하루치 가격 비교</h4>${calc}</li></ol><p class="note">이 고민에 대한 AI 답 ${n.n}개 가운데 식약처 자료를 붙인 답은 ${n.m}개였습니다. 그래서 두 번째 칸을 꼭 거치시길 권합니다. 영양제 저울은 제품을 추천하지 않으며 광고비나 수수료를 받지 않습니다.</p></section>`;
}
export const slip = (c, holds) => `${c.worry} 고민으로 ${c.item} 제품을 알아보고 있습니다. 해당 사항: ${holds.map(h => h.t).join(', ')}.\n1. 지금 상태에서 ${c.item} 제품을 먹어도 되나요?\n2. 먹는다면 피해야 할 성분이나 시간 간격이 있나요?\n3. 어떤 증상이 생기면 바로 멈춰야 하나요?`;
export const askForm = c => `<h2 class="rt">먼저 확인할게요</h2><fieldset><legend>지금 해당하는 것을 모두 고르세요</legend><div class="chips">${STATES.filter(s => !s.only || s.only === c.id).map(s => `<label><input type="checkbox" name="st" value="${s.id}"><span>${s.t}${s.n ? `<small>${s.n}</small>` : ''}</span></label>`).join('')}<label><input type="checkbox" name="st" value="none"><span>해당 없음</span></label></div></fieldset><fieldset><legend>요즘 생활은 어떤가요 <small>건너뛰어도 됩니다</small></legend><div class="chips">${c.plus.map((p, i) => `<label><input type="checkbox" name="tr" value="${i}"><span>${p.trait}</span></label>`).join('')}</div></fieldset><p class="note">고른 내용은 이 화면에서만 쓰고 저장하거나 보내지 않습니다.</p><div class="gobar"><button class="btn" id="go" type="submit" disabled>맞춤 결과 보기</button></div>`;
export function record(D, c) {
  const sc = score(c);
  return `<h2>사건 기록</h2><p>${esc(c.ask)} AI 8곳이 이 쟁점에 대해 남긴 가장 최근 답에서 그대로 옮긴 문장입니다. 문장을 어느 쪽으로 볼지는 저희가 나눴습니다. <a href="${qUrl(c.slug)}" target="_blank" rel="noopener">GenRank에서 원래 질문과 답 보기</a></p><div class="tw"><table><thead><tr><th>AI</th><th>한 말</th><th>본 쪽</th><th>출처</th></tr></thead><tbody>${c.wit.map(w => `<tr><th>${AI[w.ai]}<small>${day(w.w)}</small></th><td>“${esc(w.q)}”</td><td>${w.side ? esc(c[w.side].t) : '판단에 넣지 않음'}</td><td>${Object.entries(w.c).map(([t, n]) => `${TYPE_KO[t]} ${n}`).join(', ') || '없음'}</td></tr>`).join('')}</tbody></table></div>
<details><summary>점수와 판정 미리 보기</summary><div class="tw"><table class="num"><thead><tr><th>추</th><th>${esc(c.a.t)}</th><th>${esc(c.b.t)}</th></tr></thead><tbody>${STEPS.map(s => `<tr><th>${s.name}</th><td>${sc.a[s.id]}</td><td>${sc.b[s.id]}</td></tr>`).join('')}<tr><th>합계</th><td>${sc.a.sum}</td><td>${sc.b.sum}</td></tr></tbody></table></div><p>${c.result} ${c.dissent}</p>${c.off.map(o => official(D, o)).join('')}</details>`;
}
