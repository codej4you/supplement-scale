import { STEPS, safety, score } from './score.js';
import { Stage, beats, words } from './debate.js';
import { askForm, daily, record, result, slip, step, sheetEnd } from './view.js';
const D = JSON.parse(document.getElementById('data').textContent), $ = s => document.querySelector(s), calm = matchMedia('(prefers-reduced-motion: reduce)').matches, wide = matchMedia('(min-width: 900px)');
let c, sc, list = [], i = -1, playing = false, timer = 0, guess = null, snd = true, ac = null, left = 0, began = 0;
function sound(k) {
  if (!snd) return; if (k === 'slab') navigator.vibrate?.(14);
  try { ac ||= new AudioContext(); const t = ac.currentTime, tone = (f, g, d, ty = 'sine', to) => { const o = ac.createOscillator(), a = ac.createGain(); o.type = ty; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + d); a.gain.setValueAtTime(g, t); a.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(a).connect(ac.destination); o.start(t); o.stop(t + d); }; if (k === 'hop') tone(260, .07, .16, 'triangle', 620); else if (k === 'slab') { tone(520, .1, .7); tone(1430, .04, .5); tone(120, .16, .14, 'triangle', 60); } else { tone(523, .08, .5); tone(784, .06, .8); } } catch { snd = false; }
}
const stage = Stage($('.arena'), calm, sound), focus = el => { el?.setAttribute('tabindex', '-1'); el?.focus({ preventScroll: true }); };
function board(n) {
  for (const [, k] of ['a', 'b'].entries()) { const b = $(`#claim-${k}`); b.querySelector('span').textContent = c[k].t; b.querySelector('em').textContent = i < 0 ? '이쪽에 걸기' : list[i].end ? (sc.win === k ? '근거가 더 많음' : '근거가 부족함') : ''; b.disabled = i >= 0; b.classList.toggle('mine', guess === k); b.classList.toggle('win', !!list[i]?.end && sc.win === k); }
  STEPS.forEach((st, j) => { const li = $(`#row-${st.id}`), done = j < n, w = words(c, st.id); li.disabled = !done; li.classList.toggle('done', done); li.classList.toggle('now', i >= 0 && list[i].r === j); ['a', 'b'].forEach((k, x) => { const h = li.querySelector('.' + k), v = sc[k][st.id]; h.classList.toggle('up', done && v > sc[k === 'a' ? 'b' : 'a'][st.id]); h.querySelector('i').style.transform = `scaleX(${done ? v / st.max : 0})`; h.querySelector('b').textContent = done ? v : ''; h.querySelector('small').textContent = done ? w[x] : ''; }); });
}
function bar() {
  const e = list[i]?.end; $('#bar').className = i < 0 ? 'bar idle' : e ? 'bar end' : 'bar run'; document.body.classList.toggle('on', i >= 0); document.body.classList.toggle('fin', !!e); $('#play').textContent = playing ? '멈춤' : '이어 보기'; $('#prev').disabled = i <= 0;
  document.querySelectorAll('.prog i').forEach((el, r) => { const all = list.filter(b => b.r === r).length, got = i < 0 ? 0 : list.slice(0, i + 1).filter(b => b.r === r).length; el.firstElementChild.style.transform = `scaleX(${all ? got / all : 0})`; });
}
function bubble() {
  const b = list[i], el = $('#bubble'); if (!b) { el.className = 'bubble host'; el.innerHTML = `<p><strong>AI가 권한 영양제, 말의 무게를 달아 봅니다</strong><br>더 무거울 것 같은 쪽을 고르세요.</p>`; return; }
  el.className = `bubble ${b.who === 'host' ? 'host' : b.side}${b.doc ? ' doc' : ''}${b.end ? ' fin' : ''}${b.len > 62 && !b.end ? ' long' : ''}`; el.innerHTML = b.html; if (!calm) { el.style.animation = 'none'; void el.offsetWidth; el.style.animation = ''; }
}
function show(n, live = true) { clearTimeout(timer); i = n; const b = list[i]; bubble(); stage.set(b, live && !calm); board(b ? b.slabs : 0); bar(); if (b?.end) { playing = false; bar(); if (live) sound('end'); } else if (playing) wait(b.dur || Math.min(5000, 1400 + b.len * 42)); }
function wait(ms) { left = ms; began = performance.now(); clearTimeout(timer); timer = setTimeout(() => show(i + 1), ms); }
const pause = () => { if (playing) { playing = false; clearTimeout(timer); left = Math.max(400, left - (performance.now() - began)); bar(); } }, play = () => { if (i >= 0 && !list[i].end && !playing) { playing = true; wait(left || 1500); bar(); } };
function start(k) { guess = k; playing = !calm; show(0); if (!wide.matches) scrollTo({ top: 0, behavior: calm ? 'auto' : 'smooth' }); }
function open(id) { c = D.cases.find(x => x.id === id); sc = score(c); list = beats(D, c); playing = false; guess = null; $('#ask').textContent = c.ask; $('#after').hidden = true; $('#after').innerHTML = ''; stage.load(c); show(-1, false); $('#record').innerHTML = record(D, c); document.querySelectorAll('.tabs a').forEach(a => a.toggleAttribute('aria-current', a.dataset.id === id)); }
let wasPlaying = false; const sheet = $('#sheet');
function openSheet(html) { wasPlaying = playing; pause(); $('#sheetbody').innerHTML = html; sheet.showModal(); $('#sheetbody').scrollTop = 0; }
sheet.addEventListener('close', () => { if (wasPlaying) play(); }); sheet.addEventListener('click', e => { if (e.target === sheet) sheet.close(); });
const picked = k => [...document.querySelectorAll(`input[name=${k}]:checked`)].map(x => x.value), to = el => { el.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'start' }); focus(el.querySelector('h2')); };
const act = {
  prev: () => { pause(); left = 0; show(Math.max(0, i - 1), false); }, next: () => show(i + 1), play: () => playing ? pause() : play(), skip: () => { playing = false; show(list.length - 1); }, again: () => { playing = !calm; show(0); }, why: () => openSheet(sheetEnd(D, c, guess)), close: () => sheet.close(),
  want: () => { $('#after').innerHTML = `<div class="wrap"><form id="form">${askForm(c)}</form><div id="out" aria-live="polite"></div></div>`; $('#after').hidden = false; to($('#after')); },
  snd: el => { snd = !snd; el.setAttribute('aria-pressed', snd); el.textContent = snd ? '소리 켬' : '소리 끔'; },
  copy: el => { const txt = slip(c, safety(c, picked('st'), D.gen)); (navigator.clipboard?.writeText(txt) || Promise.reject()).then(() => el.textContent = '복사했어요').catch(() => { const r = document.createRange(); r.selectNodeContents($('#slip p')); getSelection().removeAllRanges(); getSelection().addRange(r); el.textContent = '쪽지를 선택했어요. 직접 복사해 주세요'; }); } };
document.addEventListener('click', e => {
  const t = e.target.closest('.tabs a, #found a[data-id]'); if (t && !e.metaKey && !e.ctrlKey && !e.shiftKey && document.body.dataset.spa) { e.preventDefault(); clearTimeout(timer); open(t.dataset.id); return; }
  const k = e.target.closest('.claim'); if (k && i < 0) return start(k.id.slice(-1));
  const r = e.target.closest('.row'); if (r) return openSheet(step(D, c, STEPS.findIndex(s => 'row-' + s.id === r.id)));
  const b = e.target.closest('button'); if (b && act[b.id]) return act[b.id](b);
  if (e.target.closest('#stage') && i >= 0 && !list[i].end) { const x = e.clientX - $('#stage').getBoundingClientRect().left; x < $('#stage').offsetWidth * .28 ? act.prev() : act.next(); }
});
document.addEventListener('keydown', e => { if (sheet.open || i < 0 || e.target.matches('input') || document.body.classList.contains('finding')) return; if (e.key === 'ArrowRight' && !list[i].end) act.next(); if (e.key === 'ArrowLeft') act.prev(); });
document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });
document.addEventListener('change', e => { if (e.target.name === 'st') { if (e.target.checked) document.querySelectorAll('input[name=st]').forEach(x => { if ((e.target.value === 'none') !== (x.value === 'none')) x.checked = false; }); $('#go').disabled = !picked('st').length; } if (e.target.closest('#form')) $('#out').innerHTML = ''; });
document.addEventListener('input', e => {
  if (!e.target.dataset.c) return; const el = e.target, num = el.value.replace(/\D/g, ''); el.value = num ? (el.dataset.c[1] === 'p' ? (+num).toLocaleString('ko-KR') : String(+num)) : '';
  const val = k => +($(`[data-c="${k}"]`).value.replace(/\D/g, '')), r = daily([[val('0p'), val('0d')], [val('1p'), val('1d')]]); document.querySelectorAll('#calc output').forEach((o, i) => { o.textContent = r.per[i]; }); $('#calc p').textContent = r.say;
});
document.addEventListener('submit', e => { e.preventDefault(); const st = picked('st'); if (!st.length) return; $('#out').innerHTML = result(D, c, safety(c, st, D.gen), picked('tr').map(Number), st, `<section class="card wide"><h3>${c.item}의 두 면 <small>식약처 공식 문구에서 옮겼습니다</small></h3>${c.two}</section>`); to($('#out')); });
open(document.body.dataset.case); addEventListener('finding', () => { pause(); });
