// 답에서 약, 조심할 사람, 단정하는 말을 찾는 규칙. 주별 자료, 내 답 달기, 시험이 이 파일 하나를 쓴다.
const NAME = '항응고제|항혈소판제|혈전\\s?용해제|혈액\\s?희석제|혈액\\s?응고\\s?억제제|와파린|아스피린|혈압약|고혈압\\s?약|당뇨약|당뇨병\\s?약|당뇨\\s?치료제|항생제|면역\\s?억제제|항우울제|갑상선\\s?약|스타틴|처방약|복용약|복용\\s약물';
const PILL = '(?<!알)(?:약물|의약품|약)(?!\\s*\\d)(?=이나|이|을|를|과|와|도|에|의|은|는|\\s|$|[,·/()~*.])';
const TAKE = new RegExp(`(?:(?<!회)복용|드시|먹고|먹는|섭취)\\s?(?:중인|중이신|는|시는|하는|하시는|하고 있는|고 있는|고 계신)?[^.\\n]{0,10}${PILL}|${PILL}[^.\\n]{0,8}(?:(?<!회)복용|드시|드신|먹고 있|먹는 중)`);
const DRUG = new RegExp(NAME), ASK = /상담|상의|확인|주의|문의|피하|피해|조심|물어|금물|간격|상호\s?작용|충돌|보여|진료/;
const TELL = /알려|유무|있으신가요|고려|달라|따라|맞춰|말씀/, NOT = /보충이 좋|보충 ?고려/;
export const plain = t => t.replace(/\[([^\]]*)\]\([^)]*\)/g, '$1').replace(/[*_`#>|]/g, ' ').replace(/[ \t]+/g, ' ');
export const split = t => plain(t).split(/(?<=[.!?。])\s+|\n+/).map(s => s.replace(/^[\s\-•·✔✅⚠️💡※\d.)]+/u, '').trim()).filter(s => s.length > 5);
export const drugSay = t => split(t).filter(s => !NOT.test(s) && (TAKE.test(s) ? ASK.test(s) || TELL.test(s) || s.length < 40 : DRUG.test(s) && ASK.test(s)));
const WHO = /임신|임산부|임부|수유|어린이|영유아|질환자|질환이 있|지병|만성질환|알레르기|수술|신장 ?질환|간 ?질환|흡연자|미성년/;
export const whoSay = t => split(t).filter(s => WHO.test(s) && ASK.test(s));
const HARD = /부작용(?:이|은|도)?\s?(?:전혀\s|거의\s)?없|100\s?% 안전|누구나 (?:안심|믿고)|누구에게나 (?:좋|안전|무난|맞)|완치|치료(?:해 ?준|됩니다|돼요)|확실(?:한|히) 효과|즉시 효과|약 대신|약을 끊/;
const NEG = /피하|피해|과장|광고|않|아닙|아니|마세요|어렵|주의|내세우/;
export const hardSay = t => split(t).filter(s => HARD.test(s) && !NEG.test(s));
const PACK = /건강기능식품/, SEE = /표시|마크|문구|확인|인증|인정/;
export const packSay = t => split(t).filter(s => PACK.test(s) && SEE.test(s));
