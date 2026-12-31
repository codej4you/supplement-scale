// 논쟁 대본과 무대. 말풍선의 따옴표 문장은 모두 실제 AI 답변이고, 저울의 진행 멘트만 직접 썼다.
import { STEPS, TYPE, LOGIC, score } from './score.js';
import { AI, day, esc } from './view.js';
export const TINT = { 'gpt-6-luna': '#2f7d6b', 'claude-haiku-5.5': '#c96f42', gemini: '#4a72c4', 'google-ai-overview': '#d9a521', 'google-ai-mode': '#8a6fc0', 'bing-copilot': '#2f93a8', 'naver-ai-overview': '#4d9a3f', 'naver-ai-mode': '#7fa83a' };
const other = k => k === 'a' ? 'b' : 'a', LV = [['공공', 4], ['학술', 3], ['언론', 2], ['블로그 등', 1], ['판매', 0]];
const host = (t, x) => ({ who: 'host', html: `<p>${t}</p>`, len: t.length, ...x });
export function beats(D, c) {
  const sc = score(c), w = sc.win, l = other(w), out = [], on = []; let slabs = 0;
  const add = b => out.push({ slabs, on: [...on], ...b }), W = ai => c.wit.find(x => x.ai === ai);
  c.say.forEach(ai => { const x = W(ai); on.push(ai); add({ r: 0, who: ai, side: x.side, html: `<b>${AI[ai]}<small>${day(x.w)} 답변</small></b><p>“${esc(x.q)}”</p>`, len: x.q.length + 8 }); });
  c.wit.filter(x => x.side && !on.includes(x.ai)).forEach(x => on.push(x.ai)); slabs = 1;
  add({ ...host(`모두 저울에 올라왔습니다. 머릿수는 <strong>${sc.a.n} 대 ${sc.b.n}</strong>. 하지만 머릿수는 10점까지만 칩니다.`), r: 0 });
  add({ ...host('그 말, 어디서 보셨나요?'), r: 1, dur: 1700 });
  for (const k of [l, w]) {
    const n = {}; c.wit.filter(x => x.side === k).forEach(x => Object.entries(x.c).forEach(([t, v]) => n[TYPE[t]] = (n[TYPE[t]] || 0) + v)); const all = Object.values(n).reduce((a, b) => a + b, 0);
    if (k === w) slabs = 2;
    add({ r: 1, who: c.wit.find(x => x.side === k && Object.keys(x.c).length).ai, side: k, half: k === l ? k : null, html: `<b>이쪽 ${sc[k].n}곳이 붙인 자료 ${all}개</b><i class="sq">${LV.flatMap(([, v]) => Array(n[v] || 0).fill(`<u class="p${v}"></u>`)).join('')}</i><p class="mix">${LV.map(([t, v]) => `<span><u class="p${v}"></u>${t} ${n[v] || 0}</span>`).join('')}</p>`, len: 44 });
  }
  add({ r: 2, who: 'host', doc: 1, html: `<b>${D.sources[c.off[0].s].org}</b><p>“${esc(c.off[0].q)}”</p>`, len: c.off[0].q.length + 14 }); slabs = 3;
  add({ ...host(`<span class="tag no">${c[l].off === 'none' ? '문서에 없음' : '어긋남'}</span>${c[l].offWhy}`), r: 2, aim: l });
  add({ r: 3, who: 'host', html: `<div class="chk">${LOGIC.map((t, j) => `<span class="${c.a.log[j] ? 'y' : 'n'}" style="--d:${j * .28}s">${c.a.log[j] ? '○' : '×'}</span><em>${t}</em><span class="${c.b.log[j] ? 'y' : 'n'}" style="--d:${j * .28 + .12}s">${c.b.log[j] ? '○' : '×'}</span>`).join('')}</div>`, len: 60 }); slabs = 4;
  add({ ...host(c[l].logWhy), r: 3, aim: l });
  add({ r: 4, who: 'host', end: 1, win: w, html: `<b class="flip">${!sc.major ? `머릿수 ${sc[l].n} 대 ${sc[w].n}, 근거로 갈렸습니다` : sc.major !== w ? `머릿수 ${sc[l].n} 대 ${sc[w].n}, 근거로 뒤집혔습니다` : `머릿수도 근거도 같은 쪽입니다`}</b><p class="res">${c.result}</p>`, len: 60 });
  return out;
}
export const sums = (c, n) => { const s = score(c); return ['a', 'b'].map(k => STEPS.slice(0, n).reduce((t, x) => t + s[k][x.id], 0)); };
export function words(c, id) {
  const s = score(c), o = { hit: '맞음', none: '문서에 없음', miss: '어긋남' };
  return ['a', 'b'].map(k => id === 'vote' ? `${s[k].n}곳` : id === 'src' ? `평균 ${(s[k].src / 10).toFixed(1)}점` : id === 'off' ? o[c[k].off] : `${c[k].log.reduce((x, y) => x + y, 0)}/4 통과`);
}
// ---------- 무대 ----------
const CX = 200, CY = 34, ARM = 110, DROP = 162, HALF = 84, FLOOR = 252, COL = { vote: ['#41524e', '#f3f6ef'], src: ['#dcae55', '#2c1d03'], off: ['#a33a22', '#fff3ea'], log: ['#a9babf', '#10242a'] };
export const pill = ai => `<g class="pill" data-ai="${ai}"><g class="bob"><path d="M-10-13V-25A10 10 0 0 1 10-25V-13Z" fill="${TINT[ai] || "#6d7f79"}"/><path d="M-10-14H10V-8A10 8 0 0 1-10-8Z" fill="#fffdf4"/><path d="M-10-13V-25A10 10 0 0 1 10-25V-8A10 8 0 0 1-10-8Z" fill="none" stroke="#132b27" stroke-width="1.4"/><circle class="eye" cx="-3.8" cy="-21" r="1.9" fill="#132b27"/><circle class="eye" cx="3.8" cy="-21" r="1.9" fill="#132b27"/><path class="m0" d="M-2.5-16.5H2.5" stroke="#132b27" stroke-width="1.5" stroke-linecap="round"/><ellipse class="m1" cx="0" cy="-16" rx="3" ry="2.6" fill="#132b27"/><path class="m2" d="M-3.5-17.5Q0-13 3.5-17.5" stroke="#132b27" stroke-width="1.5" fill="none" stroke-linecap="round"/><path class="m3" d="M-3-15Q0-18.5 3-15" stroke="#132b27" stroke-width="1.5" fill="none" stroke-linecap="round"/><path class="sweat" d="M13-27C16-23 15-20 13-20S10-23 13-27Z" fill="#7fb6cf"/><path d="M-4-2V0M4-2V0" stroke="#132b27" stroke-width="2.4" stroke-linecap="round"/></g></g>`;
export const stageSVG = () => `<svg class="arena" viewBox="0 8 400 248" aria-hidden="true"><path d="M0 ${FLOOR}H400" stroke="#8fa598" stroke-width="2"/><path d="M196 40H204L208 236H192Z" fill="#a87421"/><path d="M197 40H200L199 236H194Z" fill="#e7c06d"/><path d="M150 ${FLOOR}C152 238 178 232 200 232S248 238 250 ${FLOOR}Z" fill="#8a6120"/><g class="crowd0"></g><g class="beam"><path d="M90 31C130 26 170 25 200 25S270 26 310 31V37C270 36 232 43 200 43S130 36 90 37Z" fill="#b98528"/><path d="M94 31C132 27 170 27 200 27S268 27 306 31" stroke="#f0d28c" stroke-width="2" fill="none"/></g>${['a', 'b'].map(k => `<g class="pan" data-p="${k}"><path d="M0 0L-${HALF - 6} ${DROP}M0 0L${HALF - 6} ${DROP}" stroke="#6d5320" stroke-width="1.5"/><circle r="4" fill="#8a6120"/><g transform="translate(0 ${DROP})"><g class="slabs"></g><path d="M-${HALF} 0H${HALF}C78 15 40 20 0 20S-78 15-${HALF} 0Z" fill="#b98528"/><path d="M-${HALF} 0H${HALF}L82 5H-82Z" fill="#e7c06d"/></g></g>`).join('')}<g class="crowd"></g><g class="face"><circle cx="200" cy="34" r="19" fill="#dcae55" stroke="#8a6120" stroke-width="3"/><circle class="eye" cx="193.500" cy="31" r="2.4" fill="#132b27"/><circle class="eye" cx="206.500" cy="31" r="2.4" fill="#132b27"/><path class="m0" d="M196 40H204" stroke="#132b27" stroke-width="2" stroke-linecap="round"/><ellipse class="m1" cx="200" cy="40.500" rx="4" ry="3.400" fill="#132b27"/></g></svg>`;
export const thick = p => p ? 12 + p * .44 : 0;
const ease = p => 1 - (1 - p) ** 3;
export function Stage(svg, calm, sound) {
  let c, sc, ch = [], ang = 0, vel = 0, goal = 0, raf = 0, slabN = 0, slabAt = 0, lift = [0, 0], cheer = null, cheerAt = 0;
  const P = {}, now = () => performance.now(), q = s => svg.querySelector(s);
  const stack = (k, n) => STEPS.slice(0, n).reduce((t, s) => t + thick(sc[k][s.id]), 0);
  function frame() {
    raf = 0; const t = now(); vel = (vel + (goal - ang) * .05) * .86; ang += vel; if (calm) { ang = goal; vel = 0; }
    const rad = ang * Math.PI / 180, dx = ARM * Math.cos(rad), dy = ARM * Math.sin(rad); P.a = [CX - dx, CY - dy + DROP]; P.b = [CX + dx, CY + dy + DROP];
    q('.beam').setAttribute('transform', `rotate(${ang.toFixed(2)} ${CX} ${CY})`); for (const k of ['a', 'b']) q(`[data-p=${k}]`).setAttribute('transform', `translate(${P[k][0].toFixed(1)} ${(P[k][1] - DROP).toFixed(1)})`);
    const sp = calm ? 1 : Math.min(1, (t - slabAt) / 420); let busy = Math.abs(vel) > .004 || Math.abs(goal - ang) > .02 || sp < 1;
    ['a', 'b'].forEach((k, i) => { lift[i] = stack(k, Math.max(0, slabN - 1)) + (stack(k, slabN) - stack(k, Math.max(0, slabN - 1))) * ease(sp); const el = q(`[data-p=${k}] .slabs`).lastElementChild; if (el) el.setAttribute('transform', `translate(${(k === 'a' ? -1 : 1) * 190 * (1 - ease(sp))} 0)`); });
    for (const o of ch) {
      let x = o.fx, y = FLOOR;
      if (o.on) { const p = calm ? 1 : Math.max(0, Math.min(1, (t - o.at) / 560)), i = o.side === 'a' ? 0 : 1, tx = P[o.side][0] + o.sx, ty = P[o.side][1] - lift[i] - (sp < 1 ? Math.sin(Math.PI * sp) * 24 : 0); x = o.fx + (tx - o.fx) * p; y = FLOOR + (ty - FLOOR) * p - Math.sin(Math.PI * p) * 46; if (p < 1) busy = true; }
      if (cheer && o.on && o.side === cheer && !calm) { const u = (t - cheerAt) / 1000; if (u < 3.2) { y -= Math.abs(Math.sin(u * 7 + o.sx)) * 13; busy = true; } }
      o.el.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${o.talk ? 1.62 : 1.24})`);
    }
    if (busy) raf = requestAnimationFrame(frame);
  }
  const run = () => { if (!raf) raf = requestAnimationFrame(frame); };
  const drawSlabs = () => { for (const k of ['a', 'b']) { let y = 0; q(`[data-p=${k}] .slabs`).innerHTML = STEPS.slice(0, slabN).map(s => { const v = sc[k][s.id], h = thick(v); y -= h; return `<g>${v ? `<rect x="-${HALF - 12}" y="${y}" width="${2 * (HALF - 12)}" height="${h}" rx="2.500" fill="${COL[s.id][0]}" stroke="#132b27" stroke-width=".8"/><text x="0" y="${y + h / 2 + 4}" font-size="11.500" font-weight="700" text-anchor="middle" fill="${COL[s.id][1]}">${s.name} ${v}</text>` : ''}</g>`; }).join(''); } };
  return {
    load(cs) {
      c = cs; sc = score(c); slabN = 0; cheer = null; goal = ang = vel = 0; const cnt = { a: 0, b: 0 }; let fl = 0, m = c.wit.length;
      q('.crowd').innerHTML = c.wit.map(w => pill(w.ai)).join('');
      ch = c.wit.map(w => { const n = w.side ? sc[w.side].n : 0, gap = n > 1 ? Math.min(26, 130 / (n - 1)) : 0, i = w.side ? cnt[w.side]++ : 0, f = fl++; return { ai: w.ai, side: w.side, sx: (i - (n - 1) / 2) * gap, fx: f < m / 2 ? 22 + f * 33 : 279 + (f - m / 2) * 33, on: false, el: q(`[data-ai="${w.ai}"]`) }; });
      drawSlabs(); run();
    },
    set(b, live) {
      const t = now(); let d = 0; for (const o of ch) { const want = !!b && b.on.includes(o.ai); if (want && !o.on) { o.at = live ? t + d : -1e9; d += 130; } o.on = want; o.talk = !!b && b.who === o.ai; o.el.classList.toggle('talk', o.talk); o.el.classList.toggle('sad', !!(b && o.side && ((b.end && o.side !== b.win) || b.aim === o.side))); o.el.classList.toggle('happy', !!b?.end && o.side === b.win); o.el.classList.toggle('mute', !!b && b.r > 0 && !o.side); }
      ch.filter(o => o.talk).forEach(o => o.el.parentNode.append(o.el));
      q('.face').classList.toggle('talk', b?.who === 'host'); const n = b ? b.slabs : 0;
      if (n !== slabN) { const upw = n > slabN; slabN = n; slabAt = live && upw ? t + (d ? d + 420 : 0) : -1e9; drawSlabs(); if (live && upw) { const base = slabAt - t; setTimeout(() => sound('slab'), base + 260); } }
      const on = k => ch.filter(o => o.on && o.side === k).length, s = sums(c, slabN), tilt = () => { goal = slabN ? Math.max(-12, Math.min(12, (s[1] - s[0]) * .24)) : (on('b') - on('a')) * 2.2; run(); };
      if (live) setTimeout(tilt, Math.max(380, slabAt - t + 200)); else { tilt(); ang = goal; vel = 0; }
      cheer = b?.end ? b.win : null; cheerAt = live ? t : -1e9; if (live && d) sound('hop'); run();
    }
  };
}
