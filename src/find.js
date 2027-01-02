// 검색창 동작. 모든 화면이 함께 쓴다. 자료는 검색을 시작할 때만 받는다.
import { KO, TRY, parse, suggest, view } from './search.js';
import { esc } from './view.js';
import { getJSON, notice } from './net.js';
const $ = s => document.querySelector(s), up = new URL(document.body.dataset.up, location.href).href, form = $('#find'), box = $('#q'), menu = $('#sug'), found = $('#found'); let S = null, wait = null, at = -1, D = null;
const load = () => wait ||= getJSON(up + 'search.json?v=' + form.dataset.v, { ok: j => j.ing?.length, onSlow: t => { const p = found?.querySelector('.wait'); if (p) p.textContent = t; } }).then(j => S = j).catch(e => { wait = null; throw e; });
const saved = () => { try { return JSON.parse(localStorage.getItem('supplement-scale-box') || '[]').filter(x => typeof x === 'string'); } catch { return []; } }, save = l => { try { localStorage.setItem('supplement-scale-box', JSON.stringify(l.slice(0, 8))); return true; } catch { return false; } };
const keepCard = q => { const l = saved(), has = l.includes(q), rest = l.filter(x => x !== q); return `<h2 class="ih">${has ? '담아 두었습니다' : '다음에 살 때 겹치는지 보려면'}</h2><p>${has ? '새 제품을 살 때 다시 열면 함께 살펴볼 수 있습니다.' : '지금 찾은 것을 이 기기에만 담아 둡니다. 서버로 보내지 않습니다.'}</p><button class="btn line" type="button" data-keep="${has ? 'off' : 'on'}">${has ? '빼기' : '담아 두기'}</button>${rest.length ? `<div class="kept tries"><a class="q" href="?q=${encodeURIComponent([q, ...rest].join(', ').slice(0, 120))}">담아 둔 ${rest.length}개와 함께 보기</a>${rest.map(x => `<a class="q" href="?q=${encodeURIComponent(x)}">${esc(x)}</a>`).join('')}</div>` : ''}`; };
const close = () => { menu.hidden = true; at = -1; box.setAttribute('aria-expanded', 'false'); box.removeAttribute('aria-activedescendant'); };
const draw = () => {
  const q = box.value, l = q.trim() ? (S ? suggest(q, S) : []) : [...saved().map(t => ({ t, full: t, own: 1 })), ...TRY.map(t => ({ t, full: t }))].slice(0, 9); if (!l.length) return close();
  menu.innerHTML = (q.trim() ? '' : '<li class="hd" role="presentation">이렇게 찾아보세요</li>') + l.map((x, i) => `<li role="option" id="o${i}" data-q="${esc(x.full)}" aria-selected="false"><span>${esc(x.t)}</span>${x.own ? '<small>담아 둔 것</small>' : x.type ? `<small>${KO[x.type]}</small>` : ''}</li>`).join(''); menu.hidden = false; at = -1; box.setAttribute('aria-expanded', 'true');
};
const mark = n => { const o = [...menu.querySelectorAll('[role=option]')]; if (!o.length) return; at = (n + o.length) % o.length; o.forEach((x, i) => x.setAttribute('aria-selected', i === at)); box.setAttribute('aria-activedescendant', o[at].id); o[at].scrollIntoView({ block: 'nearest' }); };
async function show(q, push = true) {
  q = q.trim(); if (!q) return leave(push); close(); box.blur(); if (!found) { location.href = `${up}?q=${encodeURIComponent(q)}`; return; }
  box.value = q; if (push) history.pushState({ q }, '', '?q=' + encodeURIComponent(q)); document.body.classList.add('finding'); found.hidden = false; $('#clr').hidden = false; if (!S) found.innerHTML = '<div class="wrap"><p class="wait">자료를 펼치는 중입니다.</p></div>';
  dispatchEvent(new Event('finding'));
  try { await load(); } catch (e) { found.innerHTML = `<div class="wrap">${notice(e)}</div>`; return; }
  D ||= JSON.parse($('#data').textContent); found.innerHTML = `<div class="wrap res">${view(parse(q, S), S, D)}<section class="card wide keep" id="keep">${keepCard(q)}</section></div>`; document.title = `${q} | 영양제 저울`; scrollTo(0, 0); const h = found.querySelector('h2'); h?.setAttribute('tabindex', '-1'); h?.focus({ preventScroll: true });
}
function leave(push = true) { if (!found || found.hidden) return; found.hidden = true; found.innerHTML = ''; document.body.classList.remove('finding'); box.value = ''; $('#clr').hidden = true; if (push) history.pushState({}, '', location.pathname); document.title = document.body.dataset.title; }
document.body.dataset.title = document.title;
form.addEventListener('submit', e => { e.preventDefault(); const o = at >= 0 && menu.querySelector('#o' + at); show(o ? o.dataset.q : box.value); });
box.addEventListener('focus', () => { load().then(() => document.activeElement === box && draw()).catch(() => {}); draw(); });
box.addEventListener('input', () => { $('#clr').hidden = !box.value; draw(); });
box.addEventListener('keydown', e => { if (e.isComposing) return; if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); if (menu.hidden) draw(); mark(at + (e.key === 'ArrowDown' ? 1 : at < 0 ? 0 : -1)); } else if (e.key === 'Escape') close(); e.stopPropagation(); });
menu.addEventListener('pointerdown', e => e.preventDefault()); menu.addEventListener('click', e => { const o = e.target.closest('[role=option]'); if (o) show(o.dataset.q); });
document.addEventListener('pointerdown', e => { if (!form.contains(e.target)) close(); });
$('#clr').addEventListener('click', () => { box.value = ''; $('#clr').hidden = true; leave(); box.focus(); });
document.addEventListener('click', e => {
  if (e.target.closest('#found [data-again]')) return show(box.value, false);
  if (e.metaKey || e.ctrlKey || e.shiftKey) return; const a = e.target.closest('a.q'), aq = a && new URL(a.href).searchParams.get('q'); if (aq && found) { e.preventDefault(); show(aq); return; } // ?q= 이 없는 칩은 그 주소로 그냥 간다
  if (e.target.closest('.tabs a, a[data-id], .logo a') && found && !found.hidden) leave();
  const kp = e.target.closest('[data-keep]'); if (kp) { const l = saved().filter(x => x !== box.value); const ok = save(kp.dataset.keep === 'on' ? [box.value, ...l] : l); if (ok) $('#keep').innerHTML = keepCard(box.value); else kp.textContent = '이 브라우저에서는 담을 수 없습니다'; return; }
  const b = e.target.closest('[data-copy]'); if (b) { const t = $('#slip p').textContent; (navigator.clipboard?.writeText(t) || Promise.reject()).then(() => b.textContent = '복사했어요').catch(() => { const r = document.createRange(); r.selectNodeContents($('#slip p')); getSelection().removeAllRanges(); getSelection().addRange(r); b.textContent = '쪽지를 선택했어요. 직접 복사해 주세요'; }); }
});
addEventListener('popstate', () => { const q = new URLSearchParams(location.search).get('q'); q ? show(q, false) : leave(false); });
const first = new URLSearchParams(location.search).get('q'); if (first && found) show(first, false);
