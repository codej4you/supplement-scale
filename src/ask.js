// 나이별 화면의 '이렇게 다시 물어보세요'. 나이와 첫 화면에서 고른 부모님 약을 넣어 질문을 만들고 복사한다. 밖으로 보내는 것은 없다.
// 을/를: 받침이 있으면 을. 숫자는 읽는 소리로 본다
const eul = w => { const c = w.at(-1), k = c.charCodeAt(0) - 0xac00; return w + (k >= 0 && k < 11172 ? (k % 28 ? '을' : '를') : /[013678]/.test(c) ? '을' : '를'); };
export const question = (age, meds, n) => `부모님이 ${age}이고 ${meds.length ? eul(meds.join(', ')) + ' 드세요' : '드시는 약은 아직 몰라요'}. ${eul(n)} 드려도 되는지, 근거 자료와 약사에게 물어볼 점을 함께 알려 주세요.`;
if (typeof document !== 'undefined') {
  const box = document.querySelector('.askc');
  if (box) {
    const out = box.querySelector('q'), btn = box.querySelector('#copyq'); let age = '60대', meds = []; try { meds = JSON.parse(localStorage.getItem('supplement-scale-med') || '[]').filter(x => typeof x === 'string'); } catch { /* 저장을 막은 기기 */ }
    const draw = () => { out.textContent = question(age, meds, box.dataset.n); box.querySelectorAll('[data-age]').forEach(b => b.setAttribute('aria-pressed', b.dataset.age === age)); btn.textContent = '질문 복사하기'; };
    box.addEventListener('click', e => { const a = e.target.closest('[data-age]'); if (a) { age = a.dataset.age; draw(); } if (e.target === btn) (navigator.clipboard?.writeText(out.textContent) || Promise.reject()).then(() => btn.textContent = '복사했어요').catch(() => { getSelection().selectAllChildren(out); btn.textContent = '길게 눌러 복사하세요'; }); });
    draw();
  }
}
