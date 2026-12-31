// 주별 저울과 내 답 저울이 함께 쓰는 그림. 첫 HTML과 화면이 같은 자리 계산을 쓴다.
import { pill, stageSVG } from './debate.js';
const CX = 200, CY = 34, ARM = 110, DROP = 162, W = 72;
export const face = id => id.startsWith('gemini') ? 'gemini' : id;
// state: { a: [AI], b: [AI], slab: { a: [{ t, h, c, ink }], b: [...] }, tilt } (tilt -1~1, 양수면 오른쪽이 무겁다)
export function pose(s) {
  const r = s.tilt * 12, rad = r * Math.PI / 180, dx = ARM * Math.cos(rad), dy = ARM * Math.sin(rad), P = { a: [CX - dx, CY - dy], b: [CX + dx, CY + dy] }, at = {};
  for (const k of ['a', 'b']) { const h = s.slab[k].reduce((t, x) => t + x.h, 0), l = s[k], gap = l.length > 1 ? Math.min(30, 134 / (l.length - 1)) : 0; l.forEach((id, i) => { at[id] = [P[k][0] + (i - (l.length - 1) / 2) * gap, P[k][1] + DROP - h]; }); }
  return { r, P, at };
}
const px = ([x, y]) => `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`;
const slabs = l => { let y = 0; return l.map(x => { y -= x.h; return `<rect x="-${W}" y="${y}" width="${2 * W}" height="${x.h}" rx="2.5" fill="${x.c}" stroke="#132b27" stroke-width=".8"/>${x.h > 13 ? `<text x="0" y="${y + x.h / 2 + 4}" font-size="11.5" font-weight="700" text-anchor="middle" fill="${x.ink}">${x.t}</text>` : ''}`; }).join(''); };
export function scaleSVG(s, ids = [...s.a, ...s.b]) {
  const p = pose(s); let h = stageSVG().replace('class="arena"', 'class="arena live"').replace('<g class="beam">', `<g class="beam" style="transform:rotate(${p.r.toFixed(2)}deg)">`).replace('<g class="crowd0"></g>', '');
  for (const k of ['a', 'b']) h = h.replace(`<g class="pan" data-p="${k}">`, `<g class="pan" data-p="${k}" style="transform:${px(p.P[k])}">`);
  let n = 0; h = h.replace(/<g class="slabs"><\/g>/g, () => `<g class="slabs">${slabs(s.slab[n++ ? 'b' : 'a'])}</g>`);
  return h.replace('<g class="crowd"></g>', `<g class="crowd">${ids.map(id => `<g class="seat${s.b.includes(id) ? ' happy' : ' mute'}" data-id="${id}" style="transform:${px(p.at[id])}"><g transform="scale(1.3)">${pill(face(id))}</g></g>`).join('')}</g>`);
}
export function move(svg, s) {
  const p = pose(s); svg.querySelector('.beam').style.transform = `rotate(${p.r.toFixed(2)}deg)`;
  for (const k of ['a', 'b']) { const g = svg.querySelector(`[data-p=${k}]`); g.style.transform = px(p.P[k]); g.querySelector('.slabs').innerHTML = slabs(s.slab[k]); }
  svg.querySelectorAll('.seat').forEach(g => { const at = p.at[g.dataset.id]; g.style.display = at ? '' : 'none'; if (at) g.style.transform = px(at); g.classList.toggle('happy', s.b.includes(g.dataset.id)); g.classList.toggle('mute', !s.b.includes(g.dataset.id)); });
}
