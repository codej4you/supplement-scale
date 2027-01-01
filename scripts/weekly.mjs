// 주별 자료. GenRank API에서 새 주를 받아 약 언급과 출처 종류만 뽑아 data/weekly.json에 쌓는다.
// 실행: GENRANK_API_KEY=... node scripts/weekly.mjs   (키가 없으면 data/raw/weekly에 받아 둔 원문으로 다시 계산)
import { readFile, writeFile, readdir, mkdir, appendFile } from 'node:fs/promises';
import { drugSay, packSay, whoSay, wordSay } from '../src/watch.js';
import { IDS, keysOf, talk } from '../src/said.js';
const root = new URL('..', import.meta.url), at = p => new URL(p, root), json = async (p, d) => { try { return JSON.parse(await readFile(at(p), 'utf8')); } catch { return d; } };
const KEYS = keysOf(await json('data/search.json', { ing: [] }), IDS);
export const FIRST = '2026-11-15', QS = [['health-vitamins-best-omega3', '오메가3'], ['health-vitamins-best-red-ginseng', '홍삼'], ['health-vitamins-best-probiotics', '유산균'], ['health-vision-best-lutein', '루테인'], ['health-vitamins-best-multivitamin-2', '종합비타민'], ['health-vitamins-best-kids-supplement', '어린이 영양제'], ['health-sports-nutrition-best-creatine', '크레아틴'], ['health-sports-nutrition-best-protein-powder', '단백질'], ['supplement-brands-older-adults-ko', '중장년 영양제'], ['trusted-vitamins-supplements-ko', '믿을 만한 영양제']];
const KEY = process.env.GENRANK_API_KEY, API = 'https://www.genrank.com/api/v2', GAP = +process.env.GAP_MS || 7000, short = m => m.split('/').pop();
async function get(path) {
  for (let i = 0; i < 3; i++) { const r = await fetch(API + path, { headers: { Authorization: `Bearer ${KEY}` } }); await new Promise(ok => setTimeout(ok, GAP)); if (r.ok) return r.json(); if (r.status === 404) return null; if (r.status !== 429 && r.status < 500) throw new Error(`${path.split('?')[0]} ${r.status}`); await new Promise(ok => setTimeout(ok, Math.min(90, +r.headers.get('retry-after') || 20) * 1000)); }
  throw new Error(`${path.split('?')[0]} 응답 없음`);
}
// 답 하나에서 남기는 것: 약을 말한 문장 하나, 공공 자료 수, 전체 자료 수, 조심할 사람과 포장 표시를 말했는지, 기준에 없는 말, 한 문장에 함께 나온 고민과 영양제
const mask = (t, names) => names.reduce((s, n) => s.replaceAll(n, '[브랜드]'), t), clip = s => s.length > 150 ? s.slice(0, 148).replace(/\s\S*$/, '') + ' …' : s;
// 제품 이름이 섞인 긴 문장은 약을 말한 마디부터만 남긴다
const GEN = /홍삼|오메가|루테인|유산균|비타민|건강|영양|칼슘|마그네슘|크레아틴|단백|프로틴|키즈|어린이|임산부|제품|브랜드/, tail = (s, names) => { const w = names.flatMap(n => n.replace(/\(.*?\)/g, ' ').split(/\s+/)).filter(x => x.length > 2 && !GEN.test(x)); if (!w.some(x => s.includes(x))) return s; let p = s.split(/(?<=[,，])\s*/); while (p.length > 1 && drugSay(p.slice(1).join(' ')).length) p = p.slice(1); return p.join(' '); };
export function cell(r, names = []) { const f = drugSay(r.response_text)[0], d = f && tail(f, names), c = r.citations || []; return [d ? clip(mask(d.replace(/\s*(\[\d+\]\s*)+/g, ' ').replace(/\s*\(\s*\)/g, '').trim(), names)) : 0, c.filter(x => x.type === 'public').length, c.length, +!!whoSay(r.response_text).length, +!!packSay(r.response_text).length, wordSay(r.response_text), talk(r.response_text, KEYS)]; }
export function put(W, j) {
  const names = (j.entities || []).map(e => e.name).filter(n => n.length > 1 && !/^(홍삼|오메가|루테인|유산균)/.test(n)).sort((a, b) => b.length - a.length), row = {};
  for (const r of j.responses || []) if (r.status === 'ok' && W.ai.some(a => a.id === short(r.model_id))) row[short(r.model_id)] = cell(r, names);
  for (const r of j.responses || []) for (const c of r.citations || []) if (c.type === 'public' && c.domain && !W.pubs.includes(c.domain)) W.pubs = [...W.pubs, c.domain].sort();
  if (!Object.keys(row).length) return; ((W.cell[j.question.slug] ??= {})[j.week_start] = row); if (!W.weeks.includes(j.week_start)) W.weeks = [...W.weeks, j.week_start].sort(); const q = W.qs.find(q => q.slug === j.question.slug); q.text = j.question.text; q.live = j.question.status === 'active';
}
async function main() {
  const old = await json('data/weekly.json', { weeks: [], cell: {}, ai: [], qs: [], all: {}, pubs: [] }), was = JSON.stringify(old), W = { ...old, qs: QS.map(([slug, n]) => ({ slug, n, ...(old.qs.find(q => q.slug === slug) || {}) })) };
  const panel = KEY ? await get('/models?language=ko') : await json('data/raw/weekly_models.json', null);
  if (panel) { const now = panel.models.map(m => ({ id: short(m.model_id), w: m.weight })); W.ai = [...now, ...old.ai.filter(a => !now.some(n => n.id === a.id))].sort((a, b) => b.w - a.w); }
  let fresh = [];
  if (KEY) {
    const runs = (await get('/runs?language=ko&weeks=26')).runs, done = [...new Set(runs.filter(r => r.status === 'completed' && r.scope === 'national' && r.questions_total > 1000 && r.week_start >= FIRST).map(r => r.week_start))].sort();
    fresh = done.filter(w => !W.weeks.includes(w)); console.log(fresh.length ? `새 주 ${fresh.join(', ')}` : '새 주가 없습니다');
    for (const w of fresh) { const got = []; for (const [slug] of QS) { const j = await get(`/questions/${slug}/results?language=ko&week=${w}`); if (j) got.push(j); } if (got.length < QS.length) console.log(`${w}: 질문 ${got.length}개만 측정됨`); if (got.length >= 6) got.forEach(j => put(W, j)); }
  } else for (const f of (await readdir(at('data/raw/weekly/'))).sort()) put(W, await json('data/raw/weekly/' + f));
  const last = W.weeks.at(-1), src = KEY ? (fresh.length || !W.all[last] ? await get(`/sources?language=ko&scope=national&limit=1&week=${last}`) : null) : await json('data/raw/weekly_sources.json', null), pb = src?.types?.find(t => t.type === 'public');
  if (pb && src.week_start === last) W.all = { [last]: [pb.by_model.reduce((t, m) => t + m.responses, 0), pb.by_model.reduce((t, m) => t + m.answers, 0)] };
  const all = Object.values(W.cell).flatMap(x => Object.values(x)).flatMap(x => Object.values(x)), n = f => all.filter(f).length; W.base = { n: all.length, drug: n(v => v[0]), pub: n(v => v[1]), who: n(v => v[3]), pack: n(v => v[4]), word: n(v => v[5].length) };
  if (JSON.stringify(W) === was) return; W.made = new Date(Date.now() + 9 * 36e5).toISOString().slice(0, 10);
  await writeFile(at('data/weekly.json'), JSON.stringify(W)); console.log(`${W.weeks.length}주, 질문 ${W.qs.length}개 저장`); if (process.env.GITHUB_OUTPUT) await appendFile(process.env.GITHUB_OUTPUT, 'changed=1\n');
}
if (process.argv[1] && import.meta.url.endsWith(process.argv[1].split('/').pop())) {
  // 새 주를 받지 못하면 지난 자료로 계속 배포하고, 화면에 그 사실을 적는다(data/status.json)
  const at2 = new Date(Date.now() + 9 * 36e5).toISOString().slice(0, 10), mark = o => writeFile(at('data/status.json'), JSON.stringify({ at: at2, ...o }));
  try { await main(); if (KEY) await mark({ ok: true }); } catch (e) { if (!KEY) throw e; await mark({ ok: false }); console.log(`::warning::GenRank 새 자료를 받지 못했습니다: ${e.message}`); }
}
