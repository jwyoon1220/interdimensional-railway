import React, {useState} from 'react';
import {STATION} from './sim';
import {readLocal, useNow, writeLocal} from './store';
import {Board} from './Strip';
import Page from './Page';

const NOTICES = [
  ['안내', '종착역에서는 운행 종료 안내 후 출입문이 닫히기 전에 내려 주시기 바랍니다.'],
  ['안내', '전광판의 남은 역 수는 도착 시각을 뜻하지 않습니다. 해당 문의에는 답변드릴 수 없습니다.'],
  ['공고', '운행시각표 제4판의 오류를 확인하고 있습니다. 제3판의 오류도 확인하고 있습니다.'],
  ['안내', '귀환 열차의 운행 계획은 안내하지 않습니다. 확인되지 않기 때문입니다.'],
  ['주의', '정차 중 출입문이 열리지 않는 역이 있습니다. 비상 개방 장치를 조작하지 마십시오.'],
  ['공고', '분실물 가운데 사진첩 1점의 주인을 찾습니다. 안에 있는 사람은 모두 웃고 있습니다.'],
];
// 운행계획 문제: 같은 승강장에서 시간이 겹치지 않게 배치한다.
const PLAN = [['가', 0, 25], ['나', 15, 40], ['다', 30, 55], ['라', 45, 80], ['마', 60, 90], ['바', 5, 12]];
const TRACKS = 2;
const clash = (a, b) => a[1] < b[2] && b[1] < a[2];

function Puzzle() {
  const [at, setAt] = useState({});
  const [done, setDone] = useState(false);
  const [note, setNote] = useState('');
  function check() {
    if (PLAN.some(([n]) => !at[n])) return setNote('배정하지 않은 열차가 있습니다.');
    const bad = PLAN.flatMap((a, i) => PLAN.slice(i + 1).filter((b) => at[a[0]] === at[b[0]] && clash(a, b)).map((b) => `${a[0]}·${b[0]}`));
    if (bad.length) return setNote(`같은 승강장에서 겹치는 열차: ${bad.join(', ')}`);
    writeLocal('assigned', {no: readLocal('here', 0), arrive: Date.now() + 60_000});
    setNote(''); return setDone(true);
  }
  return (
    <section className="i-card">
      <h2>운행계획 문제</h2>
      <p>여섯 열차를 승강장 {TRACKS}개에 배정하십시오. 같은 승강장에서 머무는 시간이 겹치면 안 됩니다.</p>
      <div className="i-plan">{PLAN.map(([n, a, b]) => (
        <div key={n}>
          <b>{n}</b>
          <div className="i-bar"><i className={`t${at[n] ?? 0}`} style={{left: `${a / 0.9}%`, width: `${(b - a) / 0.9}%`}} /><span>{a}분~{b}분</span></div>
          {[1, 2].map((t) => <button key={t} type="button" disabled={done} aria-pressed={at[n] === t} onClick={() => setAt((v) => ({...v, [n]: t}))}>{t}번</button>)}
        </div>
      ))}</div>
      {done ? <p className="i-ok">확인되었습니다. 지금 계신 역에 철도연수원행 열차를 배정했습니다. 1분 뒤 도착합니다. 아래의 역 와이파이를 확인하십시오.</p> : <button type="button" className="i-main" onClick={check}>제출</button>}
      <p role="status">{note}</p>
    </section>
  );
}

export default function Ira({index}) {
  const now = useNow();
  const [no, setNo] = useState(100);
  return (
    <Page site="ira" title="이면철도관리국" description="이면철도관리국 누리집">
      <header className="i-head"><p>이면철도관리국</p><small>Interdimensional Railway Administration</small></header>
      <main className="i-main-area">
        <section className="i-card"><h1>알림</h1><ul className="i-notices">{NOTICES.map(([k, t]) => <li key={t}><b>{k}</b>{t}</li>)}</ul></section>
        <section className="i-card">
          <h2>역별 열차 조회</h2>
          <label>역 <select value={no} onChange={(e) => setNo(Number(e.target.value))}>{index.levels.filter((l) => l.no !== 404).map((l) => <option key={l.no} value={l.no}>{STATION[l.no]}</option>)}</select></label>
          <Board no={no} now={now} count={6} />
        </section>
        <Puzzle />
        <section className="i-card"><h2>자주 묻는 질문</h2>
          <details><summary>레벨의 위험 등급을 알려 주십시오.</summary><p>우리 국은 그러한 등급을 안내하지 않습니다.</p></details>
          <details><summary>언제 집에 갈 수 있습니까?</summary><p>확인 중입니다.</p></details>
          <details><summary>직원은 집에 갑니까?</summary><p>확인 중입니다.</p></details>
          <details><summary>이 누리집은 누가 관리합니까?</summary><p>정보 부문이 관리합니다. 일부 쪽은 저희가 만든 것이 아닙니다.</p></details>
        </section>
      </main>
      <footer className="i-foot">이면철도관리국은 이면철도 설정집에 나오는 가상의 기관입니다.</footer>
    </Page>
  );
}
