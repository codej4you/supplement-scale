// 나이를 말한 질문과 나라별 같은 질문을 GenRank API에서 받아, 답마다 나온 영양제 이름만 data/age.json에 쌓는다.
// 실행: GENRANK_API_KEY=... node scripts/ages.mjs   (키가 없으면 data/raw/weekly에 받아 둔 한국어 원문으로 계산)
import { readFile, writeFile, readdir } from 'node:fs/promises';
import { ASK, LAND, names } from '../src/age.js';
const root = new URL('..', import.meta.url), at = p => new URL(p, root), json = async (p, d) => { try { return JSON.parse(await readFile(at(p), 'utf8')); } catch { return d; } };
const KEY = process.env.GENRANK_API_KEY, API = 'https://www.genrank.com/api/v2', GAP = +process.env.GAP_MS || 7000, short = m => m.split('/').pop();
async function get(path) { for (let i = 0; i < 3; i++) { const r = await fetch(API + path, { headers: { Authorization: `Bearer ${KEY}` } }); await new Promise(ok => setTimeout(ok, GAP)); if (r.ok) return r.json(); if (r.status === 404) return null; if (r.status !== 429 && r.status < 500) throw new Error(`${path.split('?')[0]} ${r.status}`); await new Promise(ok => setTimeout(ok, Math.min(90, +r.headers.get('retry-after') || 20) * 1000)); } throw new Error(`${path.split('?')[0]} 응답 없음`); }
const A = await json('data/age.json', { q: {}, text: {} }), W = await json('data/weekly.json', { weeks: [], ai: [], cell: {} }), was = JSON.stringify(A), KO = Object.values(ASK);
const put = (slug, lang, j) => { const r = {}; for (const x of j?.responses || []) if (x.status === 'ok' && x.response_text && (lang !== 'ko' || W.ai.some(a => a.id === short(x.model_id)))) r[short(x.model_id)] = names(x.response_text, lang); if (Object.keys(r).length) { (A.q[slug] ??= {})[j.week_start] = r; A.text[slug] = j.question.text; } };
try {
  if (KEY) {
    for (const slug of KO) for (const w of W.weeks) if (!A.q[slug]?.[w]) put(slug, 'ko', await get(`/questions/${slug}/results?language=ko&week=${w}`));
    for (const [lang, , slug] of LAND.slice(1)) {
      const runs = (await get(`/runs?language=${lang}&weeks=26`)).runs, done = [...new Set(runs.filter(r => r.status === 'completed' && r.scope === 'national').map(r => r.week_start))].sort().slice(-4);
      for (const w of done) if (!A.q[slug]?.[w]) put(slug, lang, await get(`/questions/${slug}/results?language=${lang}&week=${w}`));
      console.log(`${lang}: ${Object.keys(A.q[slug] || {}).join(', ') || '자료 없음'}`);
    }
  } else for (const f of (await readdir(at('data/raw/weekly/'))).sort()) { const slug = f.split('__')[0]; if (KO.includes(slug)) put(slug, 'ko', await json('data/raw/weekly/' + f)); }
} catch (e) { if (!KEY) throw e; console.log(`::warning::나이와 나라별 자료를 다 받지 못했습니다: ${e.message}`); }
if (JSON.stringify(A) !== was) { await writeFile(at('data/age.json'), JSON.stringify(A)); console.log('data/age.json 저장'); }
