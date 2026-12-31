// 채점 규칙. 화면, 빌드, 검사가 모두 이 파일 하나를 쓴다.
export const TYPE = { public: 4, reference: 3, media: 2, directory: 2, other: 1, portal: 1, social: 1, community: 1, shopping: 0 };
export const TYPE_KO = { public: '공공', reference: '학술·백과', media: '언론', directory: '전문 목록', other: '그 밖', portal: '포털·블로그', social: '영상·SNS', community: '커뮤니티', shopping: '판매 페이지' };
export const STEPS = [
  { id: 'vote', name: '다수결', max: 10 }, { id: 'src', name: '출처', max: 40 },
  { id: 'off', name: '공식 기준', max: 30 }, { id: 'log', name: '논리', max: 20 }];
export const BASE = Object.fromEntries(STEPS.map(s => [s.id, s.max]));
export const LOGIC = ['이유를 말했다', '이유가 결론과 이어진다', '예외나 주의를 말했다', '포장에서 확인할 수 있다'];
const OFF = { hit: 1, none: 1 / 3, miss: 0 };
export const wavg = c => { const n = Object.values(c).reduce((a, b) => a + b, 0); return n ? Object.entries(c).reduce((s, [t, k]) => s + (TYPE[t] ?? 1) * k, 0) / n : 0; };
export function ratios(cs) {
  const said = cs.wit.filter(w => w.side), side = k => {
    const ws = said.filter(w => w.side === k);
    return { n: ws.length, vote: said.length ? ws.length / said.length : 0, src: ws.length ? ws.reduce((s, w) => s + wavg(w.c), 0) / ws.length / 4 : 0, off: OFF[cs[k].off], log: cs[k].log.reduce((a, b) => a + b, 0) / 4 };
  };
  return { a: side('a'), b: side('b'), said: said.length };
}
export function score(cs, weight = BASE) {
  const r = ratios(cs), side = k => { const p = Object.fromEntries(STEPS.map(s => [s.id, Math.round(r[k][s.id] * weight[s.id])])); return { ...p, n: r[k].n, sum: STEPS.reduce((t, s) => t + p[s.id], 0) }; };
  const a = side('a'), b = side('b');
  return { a, b, said: r.said, win: a.sum === b.sum ? null : a.sum > b.sum ? 'a' : 'b', major: a.n === b.n ? null : a.n > b.n ? 'a' : 'b' };
}
// 배점을 10점 단위로 바꾼 조합 286가지에서 결론이 같은 횟수
export function robust(cs) {
  const r = ratios(cs), base = score(cs).win; let same = 0, all = 0;
  for (let v = 0; v <= 10; v++) for (let s = 0; s <= 10 - v; s++) for (let o = 0; o <= 10 - v - s; o++) {
    const w = { vote: v, src: s, off: o, log: 10 - v - s - o }, d = STEPS.reduce((t, x) => t + (r.a[x.id] - r.b[x.id]) * w[x.id], 0);
    all++; if (Math.abs(d) > 1e-9 && (d > 0 ? 'a' : 'b') === base) same++;
  }
  return { same, all };
}
// 안전 규칙: 하나라도 해당하면 영양제 추천을 멈춘다
export const STATES = [
  { id: 'anticoag', t: '항응고제·항혈소판제', n: '와파린, 아스피린 등', drug: 1 }, { id: 'diabetes', t: '당뇨약', drug: 1 }, { id: 'bp', t: '혈압약', drug: 1 }, { id: 'antibiotic', t: '항생제', drug: 1 },
  { id: 'other', t: '그 밖의 약', drug: 1 }, { id: 'ill', t: '치료 중인 병이 있어요', drug: 1 }, { id: 'preg', t: '임신·수유 중' }, { id: 'minor', t: '19살 미만' }, { id: 'smoke', t: '담배를 피워요', only: 'eyes' }];
export function safety(cs, picked, gen) {
  const out = []; for (const id of picked) { const st = STATES.find(s => s.id === id); if (!st || (st.only && st.only !== cs.id)) continue; const own = cs.hold[id]; out.push({ id, t: st.t, drug: !!st.drug, own: !!own, ...(own || (st.drug ? gen.drug : gen.weak)) }); }
  return out;
}
