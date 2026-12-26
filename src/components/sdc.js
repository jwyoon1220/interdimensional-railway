// 생존 등급 표기(예: 8EC)를 사람이 읽을 수 있는 말로 푼다.
const GRADE = {1: '최안전', 2: '안전', 3: '저위험', 4: '주의', 5: '중위험', 6: '고위험', 7: '극위험', 8: '치명적', 9: '생존 극난'};
const THREAT = {E: '환경', C: '개체', S: '공간', T: '시간', P: '인지', B: '생물', H: '인간', R: '자원', I: '고립', M: '기계', A: '변칙', U: '미확인'};

export function readSdc(sdc) {
  const m = /^([1-9])([A-Z]*)$/.exec(sdc);
  if (!m) return {tone: 'none', grade: sdc === '?' ? '평가 불가' : '개별 평가', threats: []};
  const n = Number(m[1]);
  return {
    tone: n <= 2 ? 'safe' : n <= 4 ? 'low' : n <= 6 ? 'mid' : 'high',
    grade: GRADE[n],
    threats: m[2].split('').map((c) => THREAT[c]).filter(Boolean),
  };
}
