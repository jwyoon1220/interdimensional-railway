const CHO = 'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ';
export const initials = (s) => [...s].map((c) => { const n = c.charCodeAt(0) - 0xac00; return n >= 0 && n < 11172 ? CHO[Math.floor(n / 588)] : c; }).join('');
const bare = (s) => s.replace(/\s/g, '').toLowerCase();
export function matchTitle(title, q) {
  const word = bare(q);
  return bare(title).includes(word) || (/^[ㄱ-ㅎ0-9]+$/.test(word) && bare(initials(title)).includes(word));
}
