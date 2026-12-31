// 식약처 원문(data/raw)에서 검색용 자료 data/search.json을 만든다. 실행: node scripts/ingredients.mjs
// 문구는 고치지 않고 옮긴다. 하루 섭취량은 일부러 옮기지 않는다.
import { readFile, writeFile } from 'node:fs/promises';
import { TOPICS, MEDS, WHO, ILLS, NONE, SETS, ALIAS, EXPECT, SAY, EN } from './vocab.mjs';
const root = new URL('..', import.meta.url), rd = p => readFile(new URL('data/raw/' + p, root), 'utf8');
const std = (await rd('official/std51.txt')).split('\n').map(s => s.trim()), { ALLI } = JSON.parse(await rd('mfds/ftn.json')), DET = JSON.parse(await rd('mfds/det.json')), DR = JSON.parse(await rd('mfds/drug2.json')), HEALTH = JSON.parse(await rd('health.json'));

const clean = s => s.replace(/^:\s*/, '').replace(/^[-·*]\s*/, '').replace(/^\((?:[가-하])\)\s*/, '').replace(/^[①-⑨]\s*/, '').replace(/^\d\)\s*/, '').trim();
const split = s => s.split(/\s*\([가-하]\)\s*/).map(clean).filter(Boolean);

// 같은 뜻의 문구가 회사마다 조금씩 다르게 적혀 있어 한 번만 싣기 위한 비교용 글자
const same = s => s.replace(/[\s,.·･․‧∙ㆍ]/g, '').replace(/건강을유지하는데/, '건강유지에').replace(/및연골/, '').replace(/분은|사람은/, '').replace(/주의할것/, '주의');
const nodate = s => s.replace(/\s*\(\s*[‘’'`]?\s*\d{2,4}\s*[년.][^)]*\)/g, '').trim();
// 1) 건강기능식품 공전. 2027년 1월 1일 시행 문구가 있으면 그것을 쓴다.
const items = []; let cur = null, mode = '';
const start = std.findIndex(s => /^\|\s*1-1\s*\|\s*\|/.test(s)), end = std.findIndex((s, i) => i > start && /^\|?\s*제 ?4\.|^2-1 붕해시험법/.test(s) && i > 3000);
for (let i = start; i < end; i++) {
  const s = std[i], h = s.match(/^\|\s*([12]-\d+)\s*\|\s*\|\s*(.+?)\s*\|?$/);
  if (h) { cur = { id: h[1], n: h[2].replace(/\(.*$/, '').trim(), src: 'std', fn: [], c: [] }; mode = ''; if (!/삭/.test(h[2])) items.push(cur); continue; }
  if (!cur) continue;
  if (/시행일 ?\(2027\.1\.1\.\)/.test(s)) {
    const t = std[i + 1] || ''; mode = '';
    if (/^2-\d+\. ?<삭/.test(t)) cur.gone = 1;
    const f = t.match(/\(1\) ?기능성 ?내용\s*:?\s*(.+?)(?=\(2\) ?일일섭취량|$)/); if (f) { cur.fn = split(f[1].replace(/\[1\) \(3\) \(나\) \(ㄴ\)에 한함\]/, '')); i++; }
    const c = t.match(/섭취 ?시 ?주의 ?사항\s*:?\s*(.+)$/); if (c) { cur.c = split(c[1]); if (!f) i++; }
    continue;
  }
  const f = s.match(/^\(\d+\)\s*기능성 ?내용\s*:?\s*(.*)$/), c = s.match(/^\(\d+\)\s*섭취 ?시 ?주의 ?사항\s*:?\s*(.*)$/);
  if (f) { mode = 'fn'; if (f[1]) cur.fn.push(...split(f[1])); continue; }
  if (c) { mode = 'c'; if (c[1]) cur.c.push(...split(c[1])); continue; }
  if (/^\(\d+\)|^\d+\)/.test(s)) { mode = ''; continue; }
  if (mode && s && !/^고시 제/.test(s)) cur[mode].push(...(/\([나-하]\)/.test(s) ? split(s) : [clean(s)]));
}
const listed = items.filter(x => !x.gone && x.fn.length), gone = items.filter(x => x.gone).map(x => x.n);

// 2) 개별인정원료. 같은 원료를 여러 회사가 인정받은 경우 하나로 묶는다.
const G = new Map();
for (const [no, t] of Object.entries(DET)) {
  const x = ALLI[no]; if (!/개별/.test(x.cat) || /인정취소|인정폐지|고시전환/.test(x.nm)) continue;
  let n = x.nm.replace(/\s*\([^()]*(?:\([^()]*\)[^()]*)*제 ?\d{4}-\d+호[^]*$/, '').replace(/\s*\((?:㈜|\(주\)|주식회사)[^]*$/, '').replace(/[®Ⓡ™]/g, '').replace(/\s+/g, ' ').trim();
  const body = t.split(/※ ?English/)[0], part = re => { const m = body.split(re); return m.length > 1 ? m[1].split(/\n○|\n번호\n/)[0] : ''; };
  const fn = part(/○ ?기능성 ?내용 ?:?/).split('\n').map(s => nodate(clean(s))).filter(s => s.length > 5 && !/인정폐지|미흡|일일섭취량|기타 ?사항/.test(s)), c = part(/○ ?섭취 ?시? ?주의 ?사항 ?:?/).split('\n').map(clean).filter(s => s.length > 5 && !/^※|고시 예정|기준 및 규격|양도양수|동일한 원료/.test(s));
  const k = n.replace(/\s|\(.*$/g, '').toLowerCase(); if (!fn.length) continue;
  const g = G.get(k) || G.set(k, { id: 'n' + no, n: n.length > 34 ? n.replace(/\(.*$/, '').trim() : n, src: 'ind', no: 0, fn: [], c: [], mix: /복합|혼합|등 ?추출|와 .*의|\+/.test(n) ? 1 : 0 }).get(k);
  g.no++; for (const f of fn) if (!g.fn.some(y => same(y) === same(f))) g.fn.push(f); for (const y of c) if (!g.c.some(z => same(z) === same(y))) g.c.push(y);
}
const all = [...listed, ...G.values()];

// 3) 검색어, 고민, 약, AI 언급
const low = s => s.toLowerCase().replace(/\s/g, '');
for (const x of all) {
  const cur = ALIAS[x.id] || Object.entries(ALIAS).find(([k]) => k[0] === '~' && x.src === 'ind' && low(x.n).startsWith(low(k.slice(1))))?.[1] || []; if (EN[x.id]) cur.push(...EN[x.id]);
  const base = x.n.replace(/\(.*?\)/g, '').split('/').map(s => s.trim()).filter(Boolean);
  x.al = [...new Set([...base, ...base.map(b => b.replace(/ ?(주정)?추출(분말|물|액)?.*$| ?분말$| ?농축(분말|액)$/, '')), ...(x.n.match(/\(([^)]+)\)/g) || []).map(s => s.slice(1, -1)), ...cur].map(low))].filter(s => (s.length > 1 || s === '철') && !/^(자주|아파|가자|상추|사삼|지방|유단백|콩발효|나무)$/.test(s));
  x.t = TOPICS.filter(t => t.re && x.fn.some(f => new RegExp(t.re).test(f))).map(t => t.id);
  x.ex = (EXPECT[x.id] || []).filter(id => !x.t.includes(id)); if ((EXPECT[x.id] || []).length !== x.ex.length) console.log('흔한 기대가 공식 문구에 있음', x.n, EXPECT[x.id]);
}
const DN = { 1: ['2-1', '2-2'], 2: ['2-51'], 3: ['2-47'], 4: ['2-16'], 5: ['2-14'], 6: ['2-17'], 10: ['2-10', '2-53'], 11: ['~L-카르니틴'], 12: ['2-6'], 13: ['2-49'], 14: ['2-5'], 15: ['2-30'], 16: ['~석류'], 18: ['~아프리카 망고'], 19: ['2-4'], 20: ['2-24'], 21: ['2-9'], 22: ['2-13'], 23: ['2-28'], 24: ['2-29'], 25: ['~크랜베리', '~파크랜'], 26: ['~스페인감초'], 27: ['~강황추출물'], 28: ['2-60'], 29: ['~오미자추출물', '~오미자박'], 30: ['2-46', '~호로파종자추출물'], 31: ['~루바브'], 32: ['~콘드로이친'], 9: ['~돌외잎'] };
const names = (await rd('mfds/drug-names.txt')).trim().split('\n');
for (const [k, ids] of Object.entries(DN)) {
  const { tb, t } = DR[k], lines = t.split('\n'), a = lines.indexOf('의약품 병용 섭취 정보') + 2, b = lines.indexOf('주의 약물'), intro = (b > 0 ? lines.slice(a, b) : lines.slice(a, lines.indexOf('목록'))).filter(s => /[요]!?\.?$/.test(s));
  const rows = (tb[0] || []).slice(1).map(([d, e]) => k === '16' ? [`${d}(${e})`, intro[0]] : [d.replace(/ ?\(성분: ?/, '('), e]);
  const list = [...(k === '16' ? [] : intro.map(e => ['', e])), ...rows];
  for (const x of all.filter(x => ids.some(id => id === x.id || (id[0] === '~' && x.src === 'ind' && low(x.n).startsWith(low(id.slice(1))))))) { x.d = list; x.dn = names[k - 1]; }
}
for (const x of all) { x.c = x.c.filter(l => !/회수됨에 따라/.test(l)); if (/㈜|\(주\)/.test(x.n)) { x.n = x.n.replace(/\(.*$/, ''); x.al = x.al.filter(a => !/㈜|제\d{4}/.test(a)); } }
for (const x of all) x.m = MEDS.filter(m => (x.d || []).some(([d, e]) => new RegExp(m.re).test(d || e)) || x.c.some(c => new RegExp(m.re).test(c))).map(m => m.id);

const order = [...new Set(HEALTH.map(a => a.w))].sort().reverse(), AIK = m => m.startsWith('gemini') ? 'gemini' : m.startsWith('claude') ? 'claude-haiku-5.5' : m.startsWith('gpt') ? 'gpt-6-luna' : m;
for (const x of all) {
  const keys = x.al.filter(s => s.length > 1 && !/^(ps|gla|cla|hca|nag|은행|어유|비디|비타민b|콩|식이섬유|올리고당|메가도스|당귀|가바|대두)$/.test(s)), want = x.ex.flatMap(id => TOPICS.find(t => t.id === id).al).filter(s => s.length > 1), hit = a => { const t = low(a.t); return keys.some(k => t.includes(k)); }, l = HEALTH.filter(hit); if (!l.length) continue;
  let best = null;
  for (const w of order) { for (const a of l.filter(a => a.w === w)) for (const s of a.t.replace(/\|/g, '\n').split(/\n|(?<=[.!?。])\s+/)) { const q = s.replace(/\*\*/g, '').replace(/^[\s#>*\-•\d.)]+/, '').replace(/\[[^\]]*\]\([^)]*\)|\[\d+\]/g, '').trim(); if (q.length < 24 || q.length > 110 || /https?:|:$/.test(q) || !/(다|요|음|됨|함)[.!]?$/.test(q) || !keys.some(k => low(q).includes(k)) || /mg|IU|㎎|㎍|μg|밀리그램|\d,?\d*원|억|제품은|제품입니다|후보|암웨이|대웅|벤포벨|유한양행|일양|광동|뉴트리|닥터|종근당|CJ|제일제당|BYO|락토핏|정관장|고려은단|안국|투퍼데이|베이직|솔가|나우|라이프|센트룸|듀오락|얼라이브|오쏘몰|GNC|브랜드|[‘'“"(®]/.test(q)) continue; if (!a.t.replace(/\*\*/g, '').includes(q)) continue; const sc = (/도움|기능|개선|건강/.test(q) ? 2 : 0) + (/주의|상담|확인/.test(q) ? 1 : 0) + (want.some(k => low(q).includes(k)) ? 4 : 0); if (!best || sc > best.sc) best = { q, w, m: AIK(a.m), s: a.s, sc }; } if (best?.sc >= 6) break; }
  x.ai = { n: l.length }; if (best) { delete best.sc; Object.assign(x.ai, best); }
}
const FT = JSON.parse(await rd('mfds/ftn.json')).FT; if (process.argv.includes('--대조')) for (const f of Object.values(FT)) { const nm = f.nm, miss = f.ids.map(i => ALLI[i]).filter(a => !/인정취소|인정폐지|고시전환|사용불가/.test(a.nm + a.cat)).map(a => /^2-/.test(a.nm) ? all.find(x => x.id === a.nm.match(/^2-\d+/)[0]) : a.no && all.find(x => x.src === 'ind' && DET[a.no] && low(DET[a.no].split('\n').find(l => /기능성 ?내용/.test(l)) || '') !== undefined && low(a.nm).startsWith(low(x.n.replace(/\(.*$/, '')).slice(0, 12)))).filter(Boolean); const ids = {}; miss.forEach(x => x.t.forEach(t => ids[t] = (ids[t] || 0) + 1)); console.log(nm, f.ids.length, JSON.stringify(Object.entries(ids).sort((a, b) => b[1] - a[1]).slice(0, 3)), '빈 원료:', [...new Set(miss.filter(x => !x.t.length).map(x => x.n + '|' + x.fn[0]))].slice(0, 3).join(' ; ')); }
const out = { made: '2026-12-31', health: HEALTH.length, gone, ing: all.map(({ id, n, src, no, mix, fn, c, al, t, ex, d, dn, m, ai }) => ({ id, n, src, ...(no > 1 ? { no } : {}), ...(mix ? { mix } : {}), fn, c, al, t, ...(ex.length ? { ex } : {}), ...(d ? { d, dn } : {}), m, ...(ai ? { ai } : {}) })), topics: TOPICS, meds: MEDS, who: WHO, ills: ILLS, none: NONE, sets: SETS, say: SAY };
await writeFile(new URL('data/search.json', root), JSON.stringify(out));
console.log(`원료 ${all.length}개(공전 ${listed.length}, 개별인정 ${G.size}), 삭제 ${gone}, 약 정보 ${all.filter(x => x.d).length}, AI 언급 ${all.filter(x => x.ai).length}, 고민 없는 원료: ${all.filter(x => !x.t.length).map(x => x.n + '<' + x.fn[0] + '>').join(' ; ')}`);
console.log(TOPICS.map(t => `${t.n} ${all.filter(x => x.t.includes(t.id)).length}`).join(' | '));
