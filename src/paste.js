// 내 답 달기. 붙여 넣은 글은 이 기기 안에서만 읽는다. 찾은 말과 빠진 말을 저울 두 접시에 나눠 얹는다.
import { WORDS, drugSay, hardSay, packSay, whoSay, wordSay } from './watch.js';
import { esc } from './view.js';
import { move, scaleSVG } from './scale.js';
import { getJSON } from './net.js';
export const CHECKS = [['drug', '먹는 약'], ['who', '조심할 사람'], ['pub', '공공 자료'], ['pack', '포장 표시']];
const COL = { drug: ['#a33a22', '#fff3ea'], who: ['#41524e', '#f3f6ef'], pub: ['#dcae55', '#2c1d03'], pack: ['#a9babf', '#10242a'] };
const hosts = t => [...new Set([...t.matchAll(/(?:https?:\/\/|www\.|\()((?:[a-z0-9-]+\.)+[a-z]{2,})/gi)].map(m => m[1].toLowerCase().replace(/^(www|m)\./, '')))];
const isPub = (h, W) => /(^|\.)go\.kr$|\.gov$|(^|\.)who\.int$/.test(h) || W.pubs.some(p => h === p || h.endsWith('.' + p));
// 짧거나 다른 뜻으로 더 자주 쓰는 이름은 긴 글에서 찾지 않는다
const VAGUE = /^(구리|은행|마늘|매실|녹차|석류|당귀|황기|감초|울금|다래|토마토|도라지|오메가|어유|식이섬유|비디|레시틴|카카오|양파|간영양제|클로렐라)$/;
export function found(t, S) {
  const s = t.toLowerCase().replace(/\s/g, ''), out = []; for (const x of S.ing) { if (x.mix) continue; let at = -1, k = ''; for (const a of x.al) { const v = a.toLowerCase(); if (v.length < 2 || VAGUE.test(v) || /^[a-z0-9-]{1,3}$/.test(v)) continue; const i = s.indexOf(v); if (i >= 0 && (at < 0 || i < at)) { at = i; k = v; } } if (at >= 0) out.push({ x, at, k }); }
  return out.sort((a, b) => a.at - b.at || (b.x.src === 'std') - (a.x.src === 'std') || (b.x.no || 1) - (a.x.no || 1)).filter((o, i, l) => l.findIndex(p => p.at === o.at || p.k.includes(o.k)) === i).slice(0, 5);
}
export function check(t, S, W) {
  const h = hosts(t), p = h.filter(x => isPub(x, W)), d = drugSay(t), who = whoSay(t), pack = packSay(t);
  return { on: { drug: !!d.length, who: !!who.length, pub: !!p.length, pack: !!pack.length }, q: { drug: d[0], who: who.find(x => x !== d[0]) || who[0], pub: p.join(', '), pack: pack[0] }, links: h.length, hard: hardSay(t), ing: found(t, S), word: WORDS.filter(w => wordSay(t).includes(w.id)) };
}
const NO = { drug: '먹는 약과 함께 먹어도 되는지에 관한 말을 찾지 못했습니다.', who: '임신·수유, 질환, 알레르기처럼 조심할 사람에 관한 말을 찾지 못했습니다.', pack: '포장에서 ‘건강기능식품’ 표시나 기능 문구를 보라는 말을 찾지 못했습니다.' };
export function ask(r) {
  const n = r.ing.map(o => o.k).join(', '), l = [];
  if (!r.on.drug) l.push('내가 먹는 약은 (약 이름)이야. 함께 먹을 때 주의할 점을 알려 줘.'); if (!r.on.who) l.push('임신·수유 중이거나 병이나 알레르기가 있는 사람이 조심할 점을 알려 줘.');
  if (!r.on.pub) l.push('식품의약품안전처나 식품안전나라 같은 공공기관 자료를 링크와 함께 보여 줘. 찾지 못하면 찾지 못했다고 말해 줘.'); if (!r.on.pack) l.push('포장에서 확인할 ‘건강기능식품’ 표시와 기능 문구를 알려 줘.');
  for (const a of new Set(r.word.map(w => w.ask))) l.unshift(`${a} 알려 줘.`);
  return l.length ? `방금 ${n ? n + '에 대해 ' : ''}해 준 답에서 빠진 것을 채워 줘.\n${l.map((x, i) => `${i + 1}. ${x}`).join('\n')}` : '';
}
export const state = r => { const s = k => CHECKS.filter(([id]) => r.on[id] === k).map(([id, t]) => ({ t, h: 22, c: COL[id][0], ink: COL[id][1] })), a = s(false), b = s(true); if (r.word.length) a.push({ t: `기준에 없는 말 ${r.word.length}`, h: 22, c: '#c9c2ae', ink: '#1d2b27' }); return { a: [], b: [], slab: { a, b }, tilt: (b.length - a.length) / Math.max(4, a.length + b.length) }; };
export const EMPTY = { a: [], b: [], slab: { a: [], b: [] }, tilt: 0 };
const words = r => r.word.length ? `<section class="card wide" id="words"><h2 class="ih" tabindex="-1">식약처 기준에 없는 말 ${r.word.length}개</h2><ul class="vs">${r.word.map(w => `<li><div><small>AI가 한 말</small><b>${w.id}</b></div><div><small>기준이 적은 말</small><b>“${w.see}”</b></div></li>`).join('')}</ul><p class="note">틀린 말이라는 뜻은 아니에요. 포장 뒷면에서 오른쪽 말을 찾아보세요.</p><details class="det"><summary>자세히 보기</summary>${r.word.map(w => `<p><b>${w.id}</b> ${w.say}</p>`).join('')}<p>‘건강기능식품의 기준 및 규격’ 전문에서 찾았습니다.</p></details></section>` : '';
export function view(r, W, up = '../') {
  const n = CHECKS.filter(([id]) => r.on[id]).length, q = ask(r), pc = k => `GenRank가 모은 영양제 답 ${W.base.n}개 중 ${W.base[k]}개에는 있었습니다. <a href="${up}week/">주별로 보기</a>`;
  return `${words(r)}<section class="card wide"><h2 class="ih" tabindex="-1">${n === 4 ? '네 가지 말이 모두 들어 있습니다' : !n ? '네 가지 말이 모두 빠져 있습니다' : `네 가지 중 ${4 - n}가지가 빠져 있습니다`}</h2><ul class="marks">${CHECKS.map(([id, t]) => `<li class="${r.on[id] ? 'y' : 'n'}"><i aria-hidden="true">${r.on[id] ? '✓' : '!'}</i><span>${t}</span><small>${r.on[id] ? '있음' : '빠짐'}</small></li>`).join('')}</ul><details class="det"><summary>자세히 보기</summary><ul class="chks">${CHECKS.map(([id, t]) => `<li class="${r.on[id] ? 'y' : 'n'}"><h3>${t}</h3><p>${r.on[id] ? (id === 'pub' ? `공공기관 주소가 있습니다: ${esc(r.q.pub)}` : `“${esc(r.q[id])}”`) : id === 'pub' ? (r.links ? `주소 ${r.links}개 가운데 공공기관 주소를 찾지 못했습니다.` : '주소가 없습니다. 답 아래 출처까지 함께 복사했는지 확인해 주세요.') : NO[id]}</p><small>${pc(id)}</small></li>`).join('')}</ul>${r.hard.length ? `<div class="dis"><b>한 번 더 의심할 말</b>${r.hard.slice(0, 3).map(s => `<p>“${esc(s)}”</p>`).join('')}<p>건강기능식품은 약이 아니며, 누구에게나 맞는다고 말할 수 없습니다.</p></div>` : ''}</details></section>
${q ? `<section class="card wide" id="slip"><h2 class="ih">빠진 것을 AI에게 다시 물어보세요</h2><button class="btn" type="button" id="cp">질문 복사</button><details class="det"><summary>질문 보기</summary><p class="slip pre">${esc(q)}</p><p class="note">약 이름을 AI에게 적고 싶지 않다면 이 질문을 약사에게 보여 주세요.</p></details></section>` : ''}
${r.ing.length ? `<section class="card wide"><details class="fold"><summary><h2 class="ih">답에 나온 원료의 공식 문구</h2></summary><ul class="rows2">${r.ing.map(({ x, k }) => { const c = x.c.filter(l => /약|치료제|질환|임산부|알레르기|흡연/.test(l)).slice(0, 2); return `<li><a href="${up}?q=${encodeURIComponent(k)}">${esc(k)}</a><p>${esc(x.fn[0])}</p>${c.length ? c.map(l => `<p class="mine">주의: “${esc(l)}”</p>`).join('') : '<small>공전의 주의사항에서 약이나 조심할 사람 문구를 찾지 못했습니다. 안전하다는 뜻은 아닙니다.</small>'}</li>`; }).join('')}</ul></details></section>` : ''}
<p class="safe">정해 둔 낱말을 찾는 방식이라 놓치거나 잘못 찾을 수 있습니다. 네 가지가 다 있어도 맞는 답이라는 뜻은 아닙니다. 먹어도 되는지는 의사나 약사에게 확인하세요.</p>`;
}
export const SAMPLE = '오메가3는 흡수율이 높은 rTG(알티지) 형태를 고르는 게 가장 중요해요. 고함량일수록 좋고, 혈행 개선에 도움이 되어 누구나 믿고 먹을 수 있어요. 하루 한 알이면 충분해서 간편하고, 후기가 많은 제품이면 무난합니다.\n출처: https://blog.example.com/omega3';
if (typeof document !== 'undefined' && document.body?.dataset.page === 'paste') {
  const $ = s => document.querySelector(s), W = JSON.parse($('#data').textContent), box = $('#txt'), out = $('#res'), msg = $('#msg'); let S = null;
  $('.stage').innerHTML = scaleSVG(EMPTY);
  async function run() {
    const t = box.value.trim(); if (t.length < 20) { msg.textContent = '답을 20자 넘게 붙여 넣어 주세요.'; box.focus(); return; }
    msg.textContent = S ? '' : '자료를 펼치는 중이에요.'; try { S ||= await getJSON('../search.json?v=' + document.body.dataset.v, { ok: j => j.ing?.length, onSlow: t => msg.textContent = t }); } catch (e) { msg.textContent = e.message; return; } msg.textContent = '';
    const r = check(t, S, W); const st = state(r); move($('.arena'), st); $('#na').textContent = st.slab.a.length; $('#nb').textContent = st.slab.b.length; out.innerHTML = `<div class="wrap res">${view(r, W)}</div>`; out.hidden = false;
    if (matchMedia('(max-width:899px)').matches) $('.stage').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth', block: 'center' }); out.querySelector('h2').focus({ preventScroll: true });
  }
  $('#pf').addEventListener('submit', e => { e.preventDefault(); run(); }); $('#ex').addEventListener('click', () => { box.value = SAMPLE; run(); });
  out.addEventListener('click', e => { if (e.target.id !== 'cp') return; const p = $('#slip .pre'); p.closest('details').open = true; (navigator.clipboard?.writeText(p.textContent) || Promise.reject()).then(() => e.target.textContent = '복사했어요').catch(() => { const r = document.createRange(); r.selectNodeContents(p); getSelection().removeAllRanges(); getSelection().addRange(r); e.target.textContent = '질문을 선택했어요. 직접 복사해 주세요'; }); });
}
