// AI 답 하나에서 영양제와 고민을 한 문장에 함께 말했는지 찾는다. 권했다는 뜻은 아니며, 말렸거나 주의를 준 문장도 함께 센다.
const low = s => s.toLowerCase().replace(/\s+/g, '');
export const TALK = { eyetired: /눈의?피로|눈이피로|눈피곤|눈이피곤/, tired: /(?<!눈의?)(?<!눈이)피로|피곤|기력|활력/, sleep: /수면|숙면|불면|잠들|잠을/, gut: /장건강|장내|배변|변비|유익균/, flow: /혈행|혈액순환|혈액흐름/, immune: /면역/, bone: /뼈|골밀도|골다공증/, joint: /관절|연골|무릎/, skin: /피부/, mind: /기억력|인지|두뇌|집중력/, liver: /간건강|간기능|간수치|간을보호/, sugar: /혈당/ };
export const split = t => t.replace(/\*\*/g, '').replace(/\]\([^)]*\)|https?:\S+/g, ' ').split(/\n|(?<=[.!?。])\s+/).map(low).filter(s => s.length > 5);
// keys: { 원료 아이디: [이름들] }
export function talk(text, keys, topics = Object.keys(TALK)) {
  const out = new Set(); for (const s of split(text)) for (const t of topics) if (TALK[t].test(s)) for (const id in keys) if (keys[id].some(k => s.includes(k))) out.add(`${t}|${id}`); return [...out].sort();
}
export const NO = /^(ps|gla|cla|hca|nag|은행|어유|비디|콩|식이섬유|올리고당|당귀|대두|비타민b)$/;
export const keysOf = (S, ids) => Object.fromEntries(ids.map(i => { const x = S.ing.find(x => x.id === i); return [i, [...new Set(x.al.map(low).filter(a => a.length > 1 && !NO.test(a)))]]; }));
// 첫 화면에 나오는 원료
export const IDS = ['2-27', '2-59', 'n1075366', '2-26', '2-2', '2-1', '2-23', '2-58', '2-16', '1-3', '1-16', '2-64', 'n1047326', 'n1090016', 'n1067904', '2-54', '2-51', '2-50', '2-43', '2-33', '2-13', '2-17', '1-18', '2-65', '2-8', '1-15', '1-5', '2-55', '2-30', '2-32', '2-31', '2-29', '2-47', '2-57', '1-14', '1-12', '2-14', 'n1088674', 'n21645', '2-12', '2-11'];
// 주별 자료에서 한 쌍이 나온 답의 수, 그 말이 가장 많이 나온 질문
export function pair(W, t, id) { let n = 0, best = [0, null]; for (const q of W.qs) { let k = 0; for (const w of W.weeks) for (const v of Object.values(W.cell[q.slug]?.[w] || {})) k += (v[6] || []).includes(t + '|' + id); n += k; if (k > best[0]) best = [k, q.slug]; } return [n, best[1]]; }
