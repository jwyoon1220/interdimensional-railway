// 시각만으로 결정되는 열차 시뮬레이션. 서버 없이도 모든 접속자가 같은 시각에 같은 열차를 본다.
export function hash(...parts) {
  let h = 2166136261;
  for (const c of parts.join('|')) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  h = Math.imul(h ^ (h >>> 15), 2246822507);
  h = Math.imul(h ^ (h >>> 13), 3266489909);
  return (h ^ (h >>> 16)) >>> 0;
}
export const rand = (...parts) => hash(...parts) / 4294967296;
export const pick = (list, ...parts) => list[Math.floor(rand(...parts) * list.length)];

const MIN = 60_000;
export const APPROACH = 45_000;
export const DWELL = 45_000;
export const LEAVE = 12_000;

// tracks: 승강장 수, every: 한 승강장의 평균 운행 간격(분), closed: 문이 열리지 않는 역
const RULES = {
  0: {tracks: 4, every: 5}, 1: {tracks: 2, every: 5}, 7: {tracks: 2, every: 4}, 12: {tracks: 2, every: 6},
  23: {tracks: 2, every: 7}, 36: {tracks: 2, every: 5}, 48: {tracks: 2, every: 6}, 59: {tracks: 1, every: 14},
  64: {tracks: 3, every: 5}, 80: {tracks: 4, every: 5}, 100: {tracks: 8, every: 5}, 128: {tracks: 2, every: 6, closed: true},
  208: {tracks: 2, every: 5}, 241: {tracks: 2, every: 5}, 306: {tracks: 2, every: 5}, 404: {tracks: 2, every: 6},
  419: {tracks: 2, every: 8, closed: true}, 512: {tracks: 3, every: 6, closed: true}, 601: {tracks: 2, every: 5}, 999: {tracks: 1, every: 24},
};
export const rule = (no) => RULES[no] ?? {tracks: 2, every: 6};

// to: 실제로 도착하는 레벨. 'real'은 현실, 'past'는 현실의 과거.
const DESTS = [
  {name: '초행', to: 0, w: 6}, {name: '어느 신도시', to: 1, w: 9}, {name: '여름바다', to: 7, w: 9}, {name: '학교앞', to: 12, w: 7},
  {name: '지하상가', to: 23, w: 7}, {name: '해질녘', to: 36, w: 7}, {name: '수영장', to: 48, w: 6}, {name: '평원', to: 59, w: 3},
  {name: '철도연수원', to: 64, w: 8}, {name: '대조차장', to: 80, w: 8}, {name: '중앙', to: 100, w: 12}, {name: '침수공업지대', to: 208, w: 3},
  {name: '지하 17층', to: 241, w: 3}, {name: '백색안개', to: 306, w: 3}, {name: '거인들의 도시', to: 601, w: 3}, {name: '막차', to: 999, w: 4},
  {name: '하원', to: 23, w: 3}, {name: '영등포', to: 404, w: 2}, {name: '산본', to: 404, w: 2},
  {name: '청량리', to: 'real', w: 0.15}, {name: '광운대', to: 'real', w: 0.25}, {name: '성북', to: 'past', w: 0.15},
];
const TOTAL = DESTS.reduce((n, d) => n + d.w, 0);
function destination(no, seed) {
  for (let n = 0; ; n++) {
    let r = rand(seed, 'dest', n) * TOTAL;
    const d = DESTS.find((x) => (r -= x.w) < 0) ?? DESTS[0];
    if (d.to !== no) return d;
  }
}

export const STOCK = [
  {name: '저항제어 전동차 초기형', cars: [6, 10], era: '1970년대', body: '#2f6fb0', stripe: '#f2ead8', w: 8},
  {name: '초퍼제어 전동차', cars: [6, 10], era: '1980년대', body: '#c9ccd0', stripe: '#2f9e62', w: 7},
  {name: 'VVVF 전동차', cars: [6, 10], era: '1990년대', body: '#cfd3d8', stripe: '#2454a6', w: 10},
  {name: '신형 전동차', cars: [6, 10], era: '2010년대', body: '#e6e9ed', stripe: '#d23b3b', w: 8},
  {name: '1938년형 전동차', cars: [2, 4], era: '1930년대', body: '#7c2f24', stripe: '#d9b26a', w: 2},
  {name: '디젤동차', cars: [2, 6], era: '1960년대', body: '#d9763a', stripe: '#f2ead8', w: 3},
  {name: '증기기관차와 나무 객차', cars: [4, 7], era: '1920년대', body: '#4a3526', stripe: '#1c1c1e', w: 1.5},
  {name: '침대열차', cars: [7, 12], era: '1970년대', body: '#1f3a63', stripe: '#d8c58b', w: 2},
  {name: '고속열차', cars: [8, 16], era: '2000년대', body: '#dfe4ea', stripe: '#23508f', w: 3},
  {name: '형식 미상 은색 차량', cars: [3, 3], era: '미상', body: '#b9bdc2', stripe: '#b9bdc2', w: 0.8},
];
function stock(seed) {
  let r = rand(seed, 'stock') * STOCK.reduce((n, s) => n + s.w, 0);
  const s = STOCK.find((x) => (r -= x.w) < 0) ?? STOCK[0];
  return {...s, count: s.cars[0] + Math.floor(rand(seed, 'cars') * (s.cars[1] - s.cars[0] + 1))};
}

export function train(no, track, slot) {
  const {every} = rule(no);
  const period = every * MIN;
  const seed = `${no}.${track}.${slot}`;
  // 한 승강장에 두 열차가 겹치지 않도록 간격의 60% 안에서만 흔들린다.
  const arrive = slot * period + rand(no, track) * period + rand(seed, 'jitter') * period * 0.6;
  const dest = destination(no, seed);
  const type = pick(['일반', '일반', '일반', '급행', '일반', '특급'], seed, 'type');
  return {
    id: `${no}-${track}-${slot}`, no, track: track + 1, arrive, dest: dest.name, to: dest.to, type,
    number: `${pick(['K', 'S', 'C', 'M', 'T'], seed, 'head')}${1000 + (hash(seed, 'num') % 9000)}`,
    far: 12 + Math.floor(rand(seed, 'far') ** 3 * 3040), stock: stock(seed), seed, closed: Boolean(rule(no).closed),
  };
}
export function trainById(id) {
  const m = /^(\d+)-(\d+)-(\d+)$/.exec(id ?? '');
  return m && RULES[m[1]] && Number(m[2]) < rule(m[1]).tracks ? train(Number(m[1]), Number(m[2]), Number(m[3])) : null;
}

// 남은 역 수는 시간과 비례하지 않는다. 한참 멈춰 있다가 갑자기 줄어든다.
export function status(t, now) {
  const left = t.arrive - now;
  if (left <= -DWELL - LEAVE) return {key: 'gone', text: '출발함'};
  if (left <= -DWELL) return {key: 'leave', text: '출발'};
  if (left <= 0) return {key: 'stop', text: '도착'};
  if (left <= APPROACH) return {key: 'near', text: '접근'};
  const step = 20_000 + Math.floor(rand(t.seed, 'step') * 50_000);
  const n = Math.floor((left - APPROACH) / step);
  let stations = 2;
  for (let i = 0; i < n; i++) stations += Math.ceil(rand(t.seed, 'leg', i) ** 4 * t.far);
  return {key: 'far', text: `${n ? stations : 1}전역`, stations: n ? stations : 1};
}

export function board(no, now, count = 4) {
  const {tracks, every} = rule(no);
  const list = [];
  for (let k = 0; k < tracks; k++) {
    const base = Math.floor(now / (every * MIN)) - 2;
    for (let i = 0; i < 6; i++) {
      const t = train(no, k, base + i);
      if (t.arrive > now - DWELL - LEAVE) list.push(t);
    }
  }
  return list.sort((a, b) => a.arrive - b.arrive).slice(0, count);
}

export const STATION = {
  0: '초행역', 1: '이름 없는 역', 7: '여름바다역', 12: '학교앞역', 23: '지하상가역', 36: '해질녘역', 48: '수영장역', 59: '평원',
  64: '철도연수원역', 80: '대조차장역', 100: '중앙역', 128: '제4연구구역역', 208: '침수공업지대역', 241: '지하 17층역', 306: '백색안개역',
  404: '낯익은 역', 419: '영하 120도역', 512: '중첩점신호장', 601: '거인들의 도시역', 999: '막차역',
};

const USERS = ['새벽네시', '여름당번', '창가자리', '3번출구', '무임승차아님', '재수생', '파란테이프', '담요회수반', '라면은역에서', '종이비행기', '환승실패', '커튼필수', '익명'];
const EDITS = ['오타 수정', '사진 설명 고침', '어제 가 봤는데 그대로입니다', '근거 없는 내용 삭제', '되돌림. 직접 본 것만 써 주세요', '물 얻을 수 있는 곳 추가', '말투 정리', '', '', '열차 목격담 추가', '링크 연결'];
export function edits(titles, now, count = 40) {
  const step = 47_000;
  const last = Math.floor(now / step);
  return Array.from({length: count}, (_, i) => last - i).filter((s) => rand('edit?', s) > 0.35).map((s) => ({
    at: s * step + rand('at', s) * step * 0.9, title: pick(titles, 'doc', s), user: pick(USERS, 'user', s),
    note: pick(EDITS, 'note', s), delta: Math.round((rand('delta', s) - 0.4) * 260) || 1,
  })).filter((e) => e.at <= now);
}
