// 이면위키 전문 검색(Web Worker). 두 글자 단위(바이그램)로 색인하고 드문 말일수록 높은 점수를 준다.
const CHO = 'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ';
const initials = (s) => [...s].map((c) => { const n = c.charCodeAt(0) - 0xac00; return n >= 0 && n < 11172 ? CHO[Math.floor(n / 588)] : c; }).join('');
const bare = (s) => s.replace(/\s/g, '').toLowerCase();
function matchTitle(title, q) {
  const word = bare(q);
  return bare(title).includes(word) || (/^[ㄱ-ㅎ0-9]+$/.test(word) && bare(initials(title)).includes(word));
}

let docs = [];
let grams = new Map();
const plain = (t) => t.replace(/\[image:[^|\]]*\||\[(?:분류|level|levels|board)[^\]]*\]|\{(?:box|fold):[^|]*\||\{voice\}|'''|~~|\[\[(?:[^\]|]*\|)?|\]\]|\[\* |[{}\]]|^==|==$/gm, ' ').replace(/\s+/g, ' ');
const split = (s) => { const w = s.toLowerCase().replace(/\s/g, ''); return w.length < 2 ? [w] : Array.from({length: w.length - 1}, (_, i) => w.slice(i, i + 2)); };

onmessage = ({data}) => {
  if (data.docs) {
    docs = data.docs.map((d) => ({title: d.title, text: plain(d.text)}));
    grams = new Map();
    docs.forEach((d, i) => { for (const g of new Set(split(d.title + d.text))) (grams.get(g) ?? grams.set(g, new Set()).get(g)).add(i); });
    return;
  }
  const began = performance.now();
  const q = data.q.trim();
  const words = q.split(/\s+/).filter(Boolean);
  const hits = docs.map((d, i) => {
    let score = matchTitle(d.title, q) ? 12 : 0;
    for (const w of words) {
      const list = split(w);
      const have = list.filter((g) => grams.get(g)?.has(i));
      if (have.length / list.length >= 0.7) score += have.reduce((n, g) => n + Math.log(1 + docs.length / grams.get(g).size), 0) / list.length;
      score += Math.min(4, d.text.split(w).length - 1);
    }
    if (!score) return null;
    const at = Math.max(0, d.text.indexOf(words[0]) - 40);
    return {title: d.title, score, snippet: d.text.slice(at, at + 150)};
  }).filter(Boolean).sort((a, b) => b.score - a.score);
  postMessage({q: data.q, hits, ms: performance.now() - began});
};
