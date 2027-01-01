// 이번 주 화면. 문장과 숫자는 모두 data/weekly.json에서 계산한다. 새 주가 쌓이면 문장도 저절로 바뀐다.
import { AI, esc, qUrl, day } from './view.js';
import { face, move, scaleSVG } from './scale.js';
import { WORDS } from './watch.js';
export const LENS = { word: { t: '기준에 없는 말', a: '그런 말이 없는 답', b: '기준에 없는 말을 쓴 답', c: '#c9c2ae', ink: '#1d2b27' }, drug: { t: '먹는 약', a: '약 이야기가 없는 답', b: '먹는 약을 챙긴 답', c: '#a33a22', ink: '#fff3ea' }, pub: { t: '공공 자료', a: '공공 자료가 없는 답', b: '공공 자료를 붙인 답', c: '#dcae55', ink: '#2c1d03' } };
export const hit = (v, lens) => lens === 'word' ? v[5].length > 0 : lens === 'drug' ? !!v[0] : v[1] > 0;
// 한 질문의 답 가운데 그 말을 쓴 답의 수
export const word = (W, slug, id) => W.weeks.flatMap(w => Object.values(W.cell[slug]?.[w] || {})).reduce((t, v) => [t[0] + v[5].includes(id), t[1] + 1], [0, 0]);
// 지난주보다 가장 많이 늘어난 말. 늘어난 말이 없으면 이번 주에 가장 많이 나온 말
export function rising(W) { const [p, w] = W.weeks.slice(-2), k = (x, id, slug) => W.qs.filter(q => !slug || q.slug === slug).reduce((t, q) => t + Object.values(W.cell[q.slug]?.[x] || {}).filter(v => v[5].includes(id)).length, 0), l = WORDS.map(x => ({ w: x, was: k(p, x.id), now: k(w, x.id) })), up = l.filter(x => x.now > x.was).sort((a, b) => (b.now - b.was) - (a.now - a.was) || b.now - a.now)[0], x = up || l.sort((a, b) => b.now - a.now)[0], n = W.qs.reduce((t, q) => t + Object.keys(W.cell[q.slug]?.[w] || {}).length, 0); return { ...x, up: !!up, n, week: w, q: [...W.qs].sort((a, b) => k(w, x.w.id, b.slug) - k(w, x.w.id, a.slug))[0] }; }
export const name = id => AI[face(id)] || id;
const row = (W, slug, w) => W.cell[slug]?.[w] || {};
export const count = (W, slug, w, lens) => { const v = Object.values(row(W, slug, w)); return [v.filter(x => hit(x, lens)).length, v.length]; };
export const total = (W, slug, lens) => W.weeks.reduce((t, w) => { const c = count(W, slug, w, lens); return [t[0] + c[0], t[1] + c[1]]; }, [0, 0]);
export const sum = (W, lens, weeks = W.weeks) => { const one = { ...W, weeks }; return W.qs.reduce((t, q) => { const c = total(one, q.slug, lens); return [t[0] + c[0], t[1] + c[1]]; }, [0, 0]); };
export const byAI = (W, lens, weeks = W.weeks) => W.ai.map(({ id }) => { let n = 0, k = 0; for (const q of W.qs) for (const w of weeks) { const v = row(W, q.slug, w)[id]; if (v) { n++; k += hit(v, lens); } } return { id, n, k }; });
export function state(W, slug, w, lens) {
  const r = row(W, slug, w), ids = W.ai.filter(a => r[a.id]), all = ids.reduce((t, a) => t + a.w, 0) || 1, b = ids.filter(a => hit(r[a.id], lens)), a = ids.filter(x => !b.includes(x)), pc = l => Math.round(l.reduce((t, x) => t + x.w, 0) / all * 100), L = LENS[lens], p = pc(b), slab = (n, c, ink) => n ? [{ t: `비중 ${n}`, h: 10 + n * .4, c, ink }] : [];
  return { a: a.map(x => x.id), b: b.map(x => x.id), pct: p, tilt: (2 * p - 100) / 100, slab: { a: slab(100 - p, '#41524e', '#f3f6ef'), b: slab(p, L.c, L.ink) } };
}
export function headline(W, slug, w, lens) {
  const q = W.qs.find(q => q.slug === slug), [k, n] = count(W, slug, w, lens), when = w === W.weeks.at(-1) ? '이번 주' : day(w); if (!n) return `${when} ${q.n} 답은 GenRank에 아직 없어요`;
  const [yes, no] = lens === 'word' ? ['식약처 기준에 없는 말을 썼어요', '식약처 기준에 없는 말을 안 썼어요'] : lens === 'drug' ? ['먹는 약을 챙겼어요', '먹는 약을 말하지 않았어요'] : ['공공 자료를 붙였어요', '공공 자료를 안 붙였어요'];
  return `${when} ${q.n}, AI ${n}곳 ${!k || k === n ? '모두' : `중 ${k}곳이`} ${k ? yes : no}`;
}
// 지난주와 견주어 달라진 답
export function changes(W, lens = 'drug', w = W.weeks.at(-1)) {
  const p = W.weeks[W.weeks.indexOf(w) - 1], out = []; if (!p) return out;
  for (const q of W.qs) for (const { id } of W.ai) { const x = row(W, q.slug, p)[id], y = row(W, q.slug, w)[id]; if (x && y && hit(x, lens) !== hit(y, lens)) out.push({ q, id, up: hit(y, lens), say: (hit(y, lens) ? y : x)[0], w: hit(y, lens) ? w : p }); }
  return out;
}
export const said = (W, slug, w, lens) => { const r = row(W, slug, w), p = row(W, slug, W.weeks[W.weeks.indexOf(w) - 1]); return W.ai.map(({ id }) => { const v = r[id]; if (!v) return `<li class="none"><b>${esc(name(id))}</b><p>이 주에는 받은 답이 없어요.</p></li>`; const on = hit(v, lens), was = p[id] && hit(p[id], lens); return `<li class="${on ? 'on' : ''}"><b>${esc(name(id))}</b>${p[id] && on !== was ? `<em>${on ? '새로 말함' : '지난주엔 있었음'}</em>` : ''}<p>${lens === 'word' ? (on ? v[5].map(x => `<q>${x}</q>`).join(' ') : '이런 말을 쓰지 않았습니다.') : lens === 'drug' ? (on ? `“${esc(v[0])}”` : '약에 관한 말이 없습니다.') : v[2] ? `붙인 자료 ${v[2]}개 중 공공기관 ${v[1]}개` : '붙인 자료가 없습니다.'}</p></li>`; }).join(''); };
export const chips = (W, slug, up = '../') => W.qs.map(q => `<a href="${up}q/${q.slug}/" data-q="${q.slug}"${q.slug === slug ? ' aria-current="true"' : ''}>${esc(q.n)}</a>`).join('');
// 질문 화면의 제목. 주소마다 다르다
export const title = q => `“${q.text}” AI 답 비교 | 영양제 저울`;
export const asked = (W, slug, lens = 'word') => { const q = W.qs.find(q => q.slug === slug), [m, k] = WORDS.map(x => [x, word(W, slug, x.id)]).sort((a, b) => b[1][0] - a[1][0])[0]; return `물어본 말 <a href="${qUrl(slug)}" target="_blank" rel="noopener">“${esc(q.text)}” GenRank에서 보기</a>${lens === 'word' ? (k[0] ? `<span>${W.weeks.length}주 답 ${k[1]}개 중 ${k[0]}개가 ‘${m.id}’. 식약처 기준이 적은 말은 “${m.see}”</span>` : '') : lens === 'drug' && q.off ? `<span>식약처 문구 “${esc(q.off)}”</span>` : ''}`; };
export const heat = (W, lens) => `<table class="heat"><thead><tr><th scope="col">물어본 것</th>${W.weeks.map(w => `<th scope="col">${+w.slice(5, 7)}.${+w.slice(8)}</th>`).join('')}<th scope="col">모두</th></tr></thead><tbody>${W.qs.map(q => { const t = total(W, q.slug, lens); return `<tr><th scope="row"><a href="${qUrl(q.slug)}" target="_blank" rel="noopener">${esc(q.n)}</a></th>${W.weeks.map(w => { const [k, n] = count(W, q.slug, w, lens); return `<td>${n ? `<button type="button" data-q="${q.slug}" data-w="${w}" style="--p:${Math.round(k / n * 100)}%" aria-label="${esc(q.n)}, ${day(w)}, ${n}곳 중 ${k}곳">${k}</button>` : '·'}</td>`; }).join('')}<td><b>${t[0]}</b>/${t[1]}</td></tr>`; }).join('')}</tbody></table>`;
export const live = (W, slug, w, lens) => `<div class="stage">${scaleSVG(state(W, slug, w, lens), W.ai.map(a => a.id).filter(id => row(W, slug, w)[id]))}</div>`;

if (typeof document !== 'undefined' && document.body?.dataset.page === 'week') {
  const $ = s => document.querySelector(s), W = JSON.parse($('#data').textContent), calm = matchMedia('(prefers-reduced-motion:reduce)').matches; let q = document.body.dataset.q || W.qs[0].slug, w = W.weeks.at(-1), lens = 'word', timer = 0;
  const base = new URL(document.body.dataset.up, location.href).href; document.querySelectorAll('a[href]').forEach(a => a.href = a.href); // 주소가 바뀌어도 링크가 그대로 열리게 한다
  const range = $('#wk'), play = $('#run'), stop = () => { clearInterval(timer); timer = 0; play.textContent = `${W.weeks.length}주 이어 보기`; };
  function draw() {
    const s = state(W, q, w, lens); $('#head').textContent = headline(W, q, w, lens); $('#la').textContent = LENS[lens].a; $('#lb').textContent = LENS[lens].b; $('#na').textContent = s.a.length; $('#nb').textContent = s.b.length;
    $('#say').innerHTML = said(W, q, w, lens); $('#asked').innerHTML = asked(W, q, lens); range.value = W.weeks.indexOf(w); range.setAttribute('aria-valuetext', day(w)); $('#when').textContent = day(w); move($('.arena'), s);
    document.querySelectorAll('.pick [data-q]').forEach(b => b.dataset.q === q ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current')); document.querySelectorAll('[data-lens]').forEach(b => b.setAttribute('aria-pressed', b.dataset.lens === lens)); document.querySelectorAll('.heat button').forEach(b => b.classList.toggle('now', b.dataset.q === q && b.dataset.w === w));
  }
  document.addEventListener('click', e => {
    const b = e.target.closest('button, .pick a[data-q]'); if (!b || (b.href && (e.metaKey || e.ctrlKey || e.shiftKey))) return; if (b.href) e.preventDefault();
    if (b.dataset.lens) { lens = b.dataset.lens; $('#heat').innerHTML = heat(W, lens); draw(); }
    else if (b.dataset.q) { stop(); q = b.dataset.q; history.replaceState(null, '', `${base}q/${q}/`); document.title = title(W.qs.find(x => x.slug === q)); if (b.dataset.w) { w = b.dataset.w; draw(); $('.bench').scrollIntoView({ behavior: calm ? 'auto' : 'smooth' }); } else draw(); }
    else if (b === play) { if (timer) return stop(); let i = 0; const go = () => { w = W.weeks[i++]; draw(); if (i >= W.weeks.length) stop(); }; timer = setInterval(go, 1500); play.textContent = '멈춤'; go(); }
  });
  range.addEventListener('input', () => { stop(); w = W.weeks[+range.value]; draw(); }); draw();
}
