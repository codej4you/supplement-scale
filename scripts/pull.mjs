// GenRank API에서 여섯 질문의 주별 답변을 받아 data/raw/answers.json에 저장. 실행: GENRANK_API_KEY=... node scripts/pull.mjs 2026-12-27 2026-12-20
import { readFile, writeFile, mkdir } from 'node:fs/promises';
const key = process.env.GENRANK_API_KEY, weeks = process.argv.slice(2); if (!key || !weeks.length) { console.error('GENRANK_API_KEY와 주(YYYY-MM-DD)가 필요합니다.'); process.exit(1); }
const root = new URL('..', import.meta.url), D = JSON.parse(await readFile(new URL('data/cases.json', root), 'utf8')), out = [];
for (const c of D.cases) for (const w of weeks) {
  const r = await fetch(`https://www.genrank.com/api/v2/questions/${c.slug}/results?language=ko&week=${w}`, { headers: { Authorization: `Bearer ${key}` } });
  if (r.ok) for (const a of (await r.json()).responses || []) out.push({ s: c.slug, w: a.week_start, m: a.model_id.split('/').pop(), t: a.response_text, c: (a.citations || []).map(x => x.type), d: [...new Set((a.citations || []).map(x => { try { return new URL(x.url).hostname.replace(/^www\.|^m\./, ''); } catch { return ''; } }))] }); else console.log(c.slug, w, r.status);
  await new Promise(ok => setTimeout(ok, 2100));
}
await mkdir(new URL('data/raw/', root), { recursive: true }); await writeFile(new URL('data/raw/answers.json', root), JSON.stringify(out)); console.log(out.length, '개 저장');
