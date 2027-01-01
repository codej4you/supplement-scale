// 화면의 모든 인용문이 원문에 글자 그대로 있는지 검사. 원문(data/raw)은 저장소에 올리지 않는다.
import { readFile, access } from 'node:fs/promises';
if (!await access(new URL('../data/raw/answers.json', import.meta.url)).then(() => 1, () => 0)) { console.log('원문(data/raw)이 없어 대조를 건너뜁니다. 받는 방법은 README를 보세요.'); process.exit(0); }
const root = new URL('..', import.meta.url), rd = p => readFile(new URL(p, root), 'utf8'), D = JSON.parse(await rd('data/cases.json')), raw = JSON.parse(await rd('data/raw/answers.json'));
const ws = s => s.replace(/\s+|\*\*|\\/g, ''), off = {}; for (const k of Object.keys(D.sources)) off[k] = ws(await rd(`data/raw/official/${k}.txt`));
let bad = 0, n = 0; const ck = (ok, m) => { n++; if (!ok) { bad++; console.log('불일치', m); } };
for (const c of D.cases) {
  for (const w of c.wit) { const a = raw.find(x => x.s === c.slug && x.m === w.m && x.w === w.w); const rx = new RegExp(ws(w.q).split('[브랜드]').map(s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('.{2,14}?')); ck(a && rx.test(ws(a.t)), `${c.id} ${w.ai}: ${w.q}`); const pl = (a?.t || '').replace(/\*\*|\\/g, '').replace(/\s+/g, ' '), at = pl.indexOf(w.q.replace(/\s+/g, ' ')); ck(at < 0 || !/[~\d]\s*$/.test(pl.slice(0, at)), `${c.id} ${w.ai}: 숫자 범위의 앞이 잘린 인용`); const k = {}; a?.c.forEach(t => k[t] = (k[t] || 0) + 1); ck(JSON.stringify(Object.entries(k).sort()) === JSON.stringify(Object.entries(w.c).sort()), `${c.id} ${w.ai} 출처 수`); }
  for (const o of [...c.off, ...c.care, ...c.plus, ...Object.values(c.hold), ...(c.find.fn ? [{ s: c.find.from, q: c.find.fn }] : [])]) ck(off[o.s].includes(ws(o.q)), `${c.id} ${o.s}: ${o.q}`);
}
for (const o of Object.values(D.gen)) ck(off[o.s].includes(ws(o.q)), o.q);
for (const p of D.pub) { const l = raw.filter(a => p.ai === 'gemini' ? a.m.startsWith('gemini') : a.m === p.ai); ck(l.length === p.n && l.filter(a => a.c.includes('public')).length === p.pub, 'pub ' + p.ai); }
const HR = { m: /(^|\.)(foodsafetykorea|mfds)\.go\.kr$/ };
for (const c of D.cases) { const l = raw.filter(a => a.s === c.slug); ck(l.length === c.shop.cited.n, c.id + ' 답 수'); for (const [k, r] of Object.entries(HR)) ck(l.filter(a => a.d.some(h => r.test(h))).length === c.shop.cited[k], `${c.id} 인용 ${k}`); }
// 검색 자료: 기능, 주의, 약, AI 문장이 모두 원문에 있는지
const S = JSON.parse(await rd('data/search.json')), HE = JSON.parse(await rd('data/raw/health.json')), DET = JSON.parse(await rd('data/raw/mfds/det.json')), DG = JSON.parse(await rd('data/raw/mfds/drug2.json')), dt = ws(Object.values(DG).map(x => x.t).join('\n')), det = ws(Object.values(DET).join('\n')), AIM = { gemini: /^gemini/, 'claude-haiku-5.5': /^claude/, 'gpt-6-luna': /^gpt/ };
for (const x of S.ing) { const src = x.src === 'std' ? off.std51 || ws(await rd('data/raw/official/std51.txt')) : det; for (const l of [...x.fn, ...x.c]) ck(src.includes(ws(l)), x.n + ': ' + l); for (const [, e] of x.d || []) ck(dt.includes(ws(e)), x.n + ' 약: ' + e); if (x.ai?.q) ck(HE.some(a => a.s === x.ai.s && a.w === x.ai.w && (AIM[x.ai.m] ? AIM[x.ai.m].test(a.m) : a.m === x.ai.m) && ws(a.t).includes(ws(x.ai.q))), x.n + ' AI: ' + x.ai.q); ck(![...x.fn].some(f => /\d ?(mg|g|μg|IU)\b/.test(f)), x.n + ' 섭취량이 섞임'); for (const e of x.ex || []) ck(!x.t.includes(e), x.n + ' 기대 ' + e); }
// 주별 자료: 약을 말했다는 문장이 원문에 있고, 공공 자료 수가 원문과 같은지
const WK = JSON.parse(await rd('data/weekly.json')), { readdir } = await import('node:fs/promises');
for (const f of await readdir(new URL('data/raw/weekly/', root)).catch(() => [])) { const j = JSON.parse(await rd('data/raw/weekly/' + f)); for (const r of j.responses) { const v = WK.cell[j.question.slug]?.[j.week_start]?.[r.model_id.split('/').pop()]; if (!v) continue; ck(r.citations.filter(c => c.type === 'public').length === v[1] && r.citations.length === v[2], f + ' 출처 수'); if (v[0]) { const t = r.response_text.replace(/\[([^\]]*)\]\([^)]*\)/g, '$1').replace(/[*_`#>|\s]|\[\d+\]|\(\)/g, ''); ck(v[0].replace(/ …$/, '').split('[브랜드]').every(s => t.includes(s.replace(/[*_`#>|\s]|\[\d+\]|\(\)/g, ''))), f + ' ' + v[0]); } } }
const { WORDS, wordSay } = await import('../src/watch.js'); for (const w of WORDS) { ck(!w.re.test(off.std51), '기준에 있는 말 ' + w.id); ck(off.std51.includes(ws(w.see)), '기준에 없는 인용 ' + w.see); }
for (const f of await readdir(new URL('data/raw/weekly/', root)).catch(() => [])) { const j = JSON.parse(await rd('data/raw/weekly/' + f)); for (const r of j.responses) { const v = WK.cell[j.question.slug]?.[j.week_start]?.[r.model_id.split('/').pop()]; if (v) ck(JSON.stringify(wordSay(r.response_text)) === JSON.stringify(v[5]), f + ' 기준에 없는 말'); } }
console.log(`검사 ${n}개, 불일치 ${bad}개`); process.exit(bad ? 1 : 0);
