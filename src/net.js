// 자료 받기. 느릴 때, 끊겼을 때, 서버가 답하지 않을 때를 나눠서 화면에 알리고 다시 시도하게 한다.
export const SAY = { slow: '인터넷이 느려요. 조금만 기다려 주세요.', offline: '인터넷이 끊겼어요. 연결한 뒤 다시 눌러 주세요.', timeout: '15초가 지나도 답이 없어요. 다시 눌러 주세요.', http: '자료를 받지 못했어요. 잠시 뒤 다시 눌러 주세요.', broken: '받은 자료가 깨졌어요. 다시 눌러 주세요.', empty: '받은 자료가 비어 있어요. 잠시 뒤 다시 눌러 주세요.' };
export class Miss extends Error { constructor(kind) { super(SAY[kind]); this.kind = kind; } }
export async function getJSON(url, { onSlow, slowMs = 2500, limitMs = 15000, ok = () => true, get = fetch, online = () => globalThis.navigator?.onLine !== false } = {}) {
  const c = new AbortController(), a = setTimeout(() => onSlow?.(SAY.slow), slowMs), b = setTimeout(() => c.abort(), limitMs);
  try {
    let r, t; try { r = await get(url, { signal: c.signal }); if (r.ok) t = await r.text(); } catch { throw new Miss(c.signal.aborted ? 'timeout' : online() ? 'http' : 'offline'); }
    if (!r.ok) throw new Miss('http'); let j; try { j = JSON.parse(t); } catch { throw new Miss('broken'); } if (!ok(j)) throw new Miss('empty'); return j;
  } finally { clearTimeout(a); clearTimeout(b); }
}
export const notice = (e, again = true) => `<div class="miss" role="alert"><b>${SAY[e.kind] || SAY.http}</b>${again ? '<button class="btn" type="button" data-again>다시 시도</button>' : ''}</div>`;
// 새 주는 일요일에 재고 월요일에 받는다. 마지막 주가 시작한 지 열흘이 넘으면 새 자료가 밀린 것이다
export const late = (week, now = Date.now()) => now - Date.parse(week + 'T00:00:00+09:00') > 10 * 864e5;
if (typeof document !== 'undefined') for (const e of document.querySelectorAll('[data-week]')) if (late(e.dataset.week)) e.hidden = false;
