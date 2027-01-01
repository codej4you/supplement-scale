// 첫 화면. 그림으로 고민을 고르면 저울에 영양제가 내려앉는다. 글은 한 줄만 보이고 나머지는 누를 때 연다.
import { stageSVG } from './debate.js';
import { pose } from './scale.js';
import { esc } from './view.js';
const I = '#132b27', svg = (b, c = '') => `<svg class="ic ${c}" viewBox="0 0 48 48" aria-hidden="true" fill="none" stroke="${I}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${b}</svg>`;
// 고민: 아이디, 짧은 이름, 저울 위 제목, 그림
export const TILES = [
  ['eyetired', '눈 피로', '눈이 피로할 때', '<path d="M4 25Q24 8 44 25Q24 42 4 25Z" fill="#fffdf4"/><circle cx="24" cy="26" r="8" fill="#4a72c4"/><circle cx="24" cy="26" r="3.2" fill="#132b27"/><path d="M4 25Q24 8 44 25Q24 18 4 25Z" fill="#c96f42"/><path d="M10 38L7 42M24 41V45M38 38L41 42"/>'],
  ['tired', '피로', '피곤할 때', '<rect x="5" y="14" width="34" height="21" rx="4" fill="#fffdf4"/><path d="M39 21H43V28H39"/><rect class="low" x="9" y="18" width="7" height="13" rx="1.5" fill="#a33a22" stroke="none"/><path d="M23 23L26 26M26 23L23 26M31 23L34 26M34 23L31 26"/><path d="M25 31Q28.500 28.500 32 31"/>'],
  ['sleep', '잠', '잠이 안 올 때', '<path d="M30 6A18 18 0 1 0 42 32A15 15 0 0 1 30 6Z" fill="#dcae55"/><path d="M34 12H42L34 20H42" stroke-width="2.600"/><path d="M16 25Q18.500 27.500 21 25M25 29Q27.500 31.500 30 29"/>'],
  ['gut', '장', '장이 불편할 때', '<path d="M11 8V14Q11 19 17 19H33Q39 19 39 24.500T33 30H15Q9 30 9 35T15 40H30V45" stroke="#132b27" stroke-width="10.500"/><path d="M11 8V14Q11 19 17 19H33Q39 19 39 24.500T33 30H15Q9 30 9 35T15 40H30V45" stroke="#e79a86" stroke-width="6.500"/>'],
  ['flow', '혈행', '혈행이 걱정될 때', '<path d="M24 42C8 31 5 22 7 15C10 6 21 7 24 15C27 7 38 6 41 15C43 22 40 31 24 42Z" fill="#c9503a"/><path d="M8 25H17L21 18L26 32L30 25H40" stroke="#fffdf4" stroke-width="2.600"/>'],
  ['immune', '면역', '면역이 걱정될 때', '<path d="M24 5L41 11V23C41 34 34 40 24 44C14 40 7 34 7 23V11Z" fill="#4d9a3f"/><path d="M24 15V33M15 24H33" stroke="#fffdf4" stroke-width="5"/>'],
  ['bone', '뼈', '뼈가 걱정될 때', '<path d="M14 27L27 14C25 9 30 5 34 8C35 9 36 11 35 13C37 12 39 13 40 14C43 18 39 23 34 21L21 34C23 39 18 43 14 40C13 39 12 37 13 35C11 36 9 35 8 34C5 30 9 25 14 27Z" fill="#fffdf4"/>'],
  ['joint', '관절', '관절이 걱정될 때', '<path d="M17 4V17Q17 23 24 23T31 17V4" fill="#fffdf4"/><path d="M17 44V33Q17 27 24 27T31 33V44" fill="#fffdf4"/><path d="M38 20L43 17M39 25H45M38 30L43 33M10 20L5 17M9 25H3M10 30L5 33" stroke="#a33a22" stroke-width="2.800"/>'],
  ['skin', '피부', '피부가 건조할 때', '<path d="M24 5C32 15 38 22 38 30A14 14 0 0 1 10 30C10 22 16 15 24 5Z" fill="#7fb6cf"/><path d="M18 30Q24 37 30 30"/><circle cx="19" cy="25" r="1.600" fill="#132b27"/><circle cx="29" cy="25" r="1.600" fill="#132b27"/>'],
  ['mind', '기억력', '기억력이 걱정될 때', '<path d="M17 34C17 29 10 26 10 18A14 14 0 0 1 38 18C38 26 31 29 31 34Z" fill="#f0d28c"/><path d="M18 39H30M20 44H28"/><path d="M19 20L24 25L29 20M24 25V34"/>'],
  ['liver', '간', '간이 걱정될 때', '<path d="M4 17C10 8 30 8 43 13C46 20 38 25 30 26C25 27 24 36 15 37C7 38 2 27 4 17Z" fill="#a8553f"/><path d="M25 11C24 17 25 21 28 25"/>'],
  ['sugar', '혈당', '혈당이 걱정될 때', '<path d="M8 17L24 9L40 17V33L24 41L8 33Z" fill="#fffdf4"/><path d="M8 17L24 25L40 17M24 25V41"/><path d="M14 27V29M18 31V33M30 32V34M34 27V29" stroke-width="2.600"/>'],
];
const WHO = { preg: ['임산부', '<circle cx="22" cy="9" r="5.500" fill="#f2c9a5"/><path d="M18 17H25C27 21 34 24 32 31C31 34 28 35 26 35V44H17V30Z" fill="#8a6fc0"/>'], child: ['어린이', '<circle cx="24" cy="25" r="16" fill="#f2c9a5"/><path d="M20 10Q24 3 28 9"/><circle cx="18" cy="24" r="1.800" fill="#132b27"/><circle cx="30" cy="24" r="1.800" fill="#132b27"/><path d="M18 31Q24 36 30 31"/>'], surgery: ['수술 앞뒤', '<rect x="7" y="7" width="34" height="34" rx="6" fill="#fffdf4"/><path d="M24 15V33M15 24H33" stroke="#a33a22" stroke-width="6"/>'], kidney: ['콩팥 질환', '<path d="M20 8C8 8 5 24 12 34C18 42 24 36 20 30C17 26 21 24 24 20C28 14 26 8 20 8Z" fill="#a8553f"/><path d="M24 22C30 24 31 32 30 42"/>'], liverill: ['간 질환', '<path d="M4 17C10 8 30 8 43 13C46 20 38 25 30 26C25 27 24 36 15 37C7 38 2 27 4 17Z" fill="#a8553f"/>'], smoke: ['흡연자', '<rect x="4" y="27" width="34" height="8" fill="#fffdf4"/><path d="M29 27V35" /><path d="M38 21Q34 17 38 13T38 5M44 21Q40 17 44 13"/>'], allergy: ['알레르기', '<g fill="#e79a86"><circle cx="24" cy="12" r="6.500"/><circle cx="35" cy="21" r="6.500"/><circle cx="31" cy="34" r="6.500"/><circle cx="17" cy="34" r="6.500"/><circle cx="13" cy="21" r="6.500"/></g><circle cx="24" cy="24" r="6" fill="#dcae55"/>'] };
const MED = '<g transform="rotate(-45 24 24)"><rect x="5" y="15" width="38" height="18" rx="9" fill="#fffdf4"/><path d="M24 15H14A9 9 0 0 0 14 33H24Z" fill="#a33a22"/></g>';
export const icon = id => svg(TILES.find(t => t[0] === id)[3]);
const TINT = ['#2f7d6b', '#d9a521', '#4a72c4', '#c96f42'];
const cap = (x, i, on) => `<g class="cap" data-i="${x.id}" style="--d:${i * .2}s;--y:${-(i + 1) * 31}px"><rect x="-71" y="1" width="142" height="29" rx="14.500" fill="#fffdf4" stroke="${I}" stroke-width="1.600"/><path d="M-29 1V30H-56.500A14.500 14.500 0 0 1-56.500 1Z" fill="${on ? TINT[i % 4] : '#a9b6b0'}" stroke="${I}" stroke-width="1.600"/><circle cx="-51" cy="13" r="1.900" fill="${I}"/><circle cx="-41" cy="13" r="1.900" fill="${I}"/><path d="${on ? 'M-50 19Q-46 24-42 19' : 'M-50 22Q-46 18-42 22'}" stroke="${I}" stroke-width="1.600" fill="none" stroke-linecap="round"/><text x="21" y="20" text-anchor="middle" font-size="${x.s.length > 7 ? 11 : 13.500}" font-weight="700" fill="${I}">${esc(x.s)}</text></g>`;
const px = ([x, y]) => `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`, tilt = (l, r) => pose({ a: [], b: [], slab: { a: [], b: [] }, tilt: l === r ? 0 : -.8 });
export const empty = () => { const p = tilt(0, 0); let h = stageSVG().replace('class="arena"', 'class="arena live pkar"'); for (const k of ['a', 'b']) h = h.replace(`data-p="${k}">`, `data-p="${k}" style="transform:${px(p.P[k])}">`); return h; };
// 한 줄 요약: 저울이 말하는 것
export const line = (P, id) => { const t = P.top[id], a = P.ing[t.ok[0]].s, b = t.ex[0] && P.ing[t.ex[0]].s; return b ? `<b>${esc(a)}</b>엔 있고 <b>${esc(b)}</b>엔 없어요` : `인정 문구가 있는 영양제 <b>${t.ok.length}가지</b>예요`; };
const pillS = (on, c = '#2f7d6b') => `<svg viewBox="-16 -40 32 44" aria-hidden="true"><path d="M-12-15V-26A12 12 0 0 1 12-26V-15Z" fill="${c}"/><path d="M-12-16H12V-9A12 10 0 0 1-12-9Z" fill="#fffdf4"/><path d="M-12-15V-26A12 12 0 0 1 12-26V-9A12 10 0 0 1-12-9Z" fill="none" stroke="${I}" stroke-width="1.600"/><circle cx="-4.500" cy="-24" r="1.900" fill="${I}"/><circle cx="4.500" cy="-24" r="1.900" fill="${I}"/><path d="${on ? 'M-4-19.500Q0-15 4-19.500' : 'M-4-17Q0-20.500 4-17'}" stroke="${I}" stroke-width="1.600" fill="none" stroke-linecap="round"/></svg>`;
// 둘 중 무엇이 인정받았는지 맞혀 보기. 문구가 없는 것이 있는 고민에만 나온다
export const duel = (P, id) => { const t = P.top[id]; if (!t.ex.length) return null; const l = [t.ok[0], t.ex[0]]; return TILES.findIndex(z => z[0] === id) % 2 ? l.reverse() : l; };
// 살 때 볼 쪽지
export const note = (P, i, t) => { const x = P.ing[i], who = x.w.map(w => WHO[w][0]); return `[${x.s}] 살 때 볼 쪽지\n${x.seg[t] ? `1. 포장 뒷면에서 “${x.seg[t]}” 찾기` : `1. ${TILES.find(z => z[0] === t)[1]} 인정 문구가 없는 영양제예요`}\n2. 먼저 물어볼 약: ${x.m.length ? x.m.slice(0, 4).join(', ') : '약사에게 확인'}\n3. 조심할 사람: ${who.length ? who.join(', ') : '포장의 주의 문구 확인'}\nhttps://codej4you.github.io/supplement-scale/#${t}`; };
export const tiles = () => TILES.map(([id, n]) => `<a class="tile" href="#${id}" data-t="${id}">${icon(id)}<span>${n}</span></a>`).join('');
const row = (h, l) => `<div class="k"><h3>${h}</h3><ul>${l.join('')}</ul></div>`, pic = (b, t, c = '') => `<li class="${c}">${b}<span>${t}</span></li>`;
// 영양제 카드. 그림 세 줄만 먼저 보이고 공식 문구는 접어 둔다
export function card(P, id, t, up = './') {
  const x = P.ing[id], on = !!x.seg[t], all = Object.keys(x.seg), seg = x.seg[t] || x.seg[all[0]] || x.fn[0], name = TILES.find(z => z[0] === t)[1];
  return `<div class="ch">${pillS(on, on ? '#2f7d6b' : '#a9b6b0')}<div><h2 tabindex="-1">${esc(x.s)}</h2><p class="${on ? 'yes' : 'no'}">${on ? `${name} 인정 문구가 있어요` : `${name} 인정 문구가 없어요`}</p></div></div>
<figure class="pack ${on ? '' : 'off'}"><figcaption>${on ? '살 때 이 글자를 찾으세요' : '이 영양제가 인정받은 건 이거예요'}</figcaption><div><i>건강기능식품</i><p>기능성 내용</p><mark>${esc(seg)}</mark><s></s><s></s></div></figure>
${row('먼저 물어볼 약', x.m.length ? [...x.m.slice(0, 3).map(m => pic(svg(MED), esc(m))), ...(x.m.length > 3 ? [`<li class="more">+${x.m.length - 3}</li>`] : [])] : ['<li class="nil">짚은 문구를 못 찾았어요</li>'])}${row('조심할 사람', x.w.length ? x.w.slice(0, 4).map(w => pic(svg(WHO[w][1]), WHO[w][0])) : ['<li class="nil">짚은 문구를 못 찾았어요</li>'])}
<details class="det"><summary>자세히 보기</summary><h4>식약처 기능 문구</h4>${x.fn.map(f => `<p>“${esc(f)}”</p>`).join('')}${x.c.length ? `<h4>주의 문구</h4>${x.c.map(f => `<p>“${esc(f)}”</p>`).join('')}` : ''}${x.m.length > 3 ? `<h4>먼저 물어볼 약 모두</h4><p>${esc(x.m.join(', '))}</p>` : ''}${x.ai ? `<h4>AI의 말</h4><p>GenRank의 건강 질문 답 ${x.ai}개에 나왔습니다.${x.slug ? ` <a href="https://www.genrank.com/ko-kr/q/${x.slug}" target="_blank" rel="noopener">GenRank에서 보기</a>` : ""}</p>` : ''}<p class="note">공식 이름은 ${esc(x.n)}입니다. 문구가 없다는 것이 효과가 없다거나 안전하다는 뜻은 아닙니다.</p><p><a href="${up}i/${id}/">${esc(x.s)} 모두 보기</a></p></details>
<button class="btn askp" type="button" id="memo">살 때 볼 쪽지 보내기</button><a class="btn line askp" href="${up}?q=${encodeURIComponent(x.q)}">내 약과 함께 확인하기</a>`;
}
if (typeof document !== 'undefined' && document.body?.dataset.page === 'pick') {
  const $ = s => document.querySelector(s), P = JSON.parse($('#pick').textContent), calm = matchMedia('(prefers-reduced-motion:reduce)').matches, dlg = $('#card'), stage = $('#pks'), first = $('#pkl').innerHTML; let cur = null, seen = null, T = [];
  const step = n => document.querySelectorAll('.steps3 li').forEach((l, i) => { l.className = i < n ? 'done' : i === n ? 'now' : ''; i === n ? l.setAttribute('aria-current', 'step') : l.removeAttribute('aria-current'); });
  const set = (l, r) => { const p = tilt(l, r), s = stage.firstElementChild; s.querySelector('.beam').style.transform = `rotate(${p.r.toFixed(2)}deg)`; for (const k of ['a', 'b']) s.querySelector(`[data-p=${k}]`).style.transform = px(p.P[k]); };
  function ask(id) {
    const d = duel(P, id); document.body.classList.toggle('guess', !!d); if (!d) return show(id); step(1); $('#pkl').innerHTML = '인정받은 건 어느 쪽일까요?'; $('#duel').innerHTML = d.map((i, n) => `<button type="button" data-g="${i}">${pillS(1, ['#4a72c4', '#c96f42'][n])}<b>${esc(P.ing[i].s)}</b></button>`).join('<i aria-hidden="true">?</i>'); $('#duel').hidden = false;
  }
  function open(id, focus = true) {
    T.forEach(clearTimeout); T = []; const t = P.top[id]; document.body.classList.toggle('picked', !!t); document.querySelectorAll('.tile').forEach(a => a.toggleAttribute('aria-current', a.dataset.t === id)); cur = t ? id : null;
    const z = TILES.find(x => x[0] === id), s = stage.firstElementChild; set(0, 0); $('#pkt').textContent = t ? z[2] : '어디가 고민이세요?'; $('#pkl').innerHTML = first; $('#duel').hidden = true; $('#pkn').hidden = true; document.body.classList.remove('guess', 'shown'); $('#pkc').innerHTML = '';
    for (const k of ['a', 'b']) s.querySelector(`[data-p=${k}] .slabs`).innerHTML = ''; if (!t) { step(0); return; } if (focus) { scrollTo({ top: 0, behavior: 'instant' }); $('#pkt').focus({ preventScroll: true }); } ask(id);
  }
  function show(id, g) {
    const t = P.top[id], s = stage.firstElementChild; document.body.classList.remove('guess'); document.body.classList.add('shown'); $('#duel').hidden = true; step(2); $('#pkn').hidden = false;
    $('#pkl').innerHTML = `${g ? `<em class="${t.ok.includes(g) ? 'o' : 'x'}">${t.ok.includes(g) ? '딩동댕!' : '반전!'}</em> ` : ''}${line(P, id)}`;
    for (const [k, l] of [['a', t.ok], ['b', t.ex]]) s.querySelector(`[data-p=${k}] .slabs`).innerHTML = l.map((i, n) => cap({ ...P.ing[i], id: i }, k === 'b' ? n : n, k === 'a')).join('');
    $('#pkr').style.visibility = t.ex.length ? '' : 'hidden'; $('#pkc').innerHTML = [...t.ok.map(i => [i, 1]), ...t.ex.map(i => [i, 0])].map(([i, on]) => `<button type="button" class="${on ? 'on' : ''}" data-i="${i}">${esc(P.ing[i].s)}</button>`).join('');
    T.push(setTimeout(() => { set(1, 0); navigator.vibrate?.(14); }, calm ? 0 : 480));
  }
  const see = i => { seen = i; $('#cardin').innerHTML = card(P, i, cur); dlg.showModal(); dlg.scrollTop = 0; $('#cardin h2').focus({ preventScroll: true }); };
  document.addEventListener('click', e => { const g = e.target.closest('[data-g]'); if (g) return show(cur, g.dataset.g); if (e.target.id === 'memo') { const b = e.target, x = note(P, seen, cur); if (navigator.share && matchMedia('(pointer:coarse)').matches) return navigator.share({ text: x }).catch(() => {}); return (navigator.clipboard?.writeText(x) || Promise.reject()).then(() => b.textContent = '쪽지를 복사했어요').catch(() => b.textContent = '복사하지 못했어요'); } const c = e.target.closest('#pkc button, .cap'); if (c && cur) return see(c.dataset.i); if (e.target === dlg || e.target.closest('#cardx')) dlg.close(); });
  const go = f => open(location.hash.slice(1), f); addEventListener('hashchange', () => { if (dlg.open) dlg.close(); go(); }); if (location.hash) go(false);
}
