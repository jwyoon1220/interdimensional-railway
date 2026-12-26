import React, {useMemo, useState} from 'react';
import Link from '@docusaurus/Link';
import {board, rule, status, STATION} from './sim';
import {clock, useList, useLocal, useNow} from './store';
import RailFrame, {typeClass} from './RailFrame';

export default function RailHome({index}) {
  const now = useNow();
  const memos = useList('memos');
  const [q, setQ] = useState('');
  const [no, setNo] = useState('all');
  const [type, setType] = useState('all');
  const [big, setBig] = useLocal('rail-big', false);
  const minute = now && Math.floor(now / 5000);
  const trains = useMemo(() => (now ? index.levels.flatMap((l) => board(l.no, now, rule(l.no).tracks * 3)).sort((a, b) => a.arrive - b.arrive) : []), [minute]);
  const word = q.trim().toUpperCase();
  const rows = trains.filter((t) => (no === 'all' || t.no === Number(no)) && (type === 'all' || t.type === type) && (!word || t.number.includes(word) || t.dest.includes(q.trim())));
  const kinds = {};
  trains.forEach((t) => { kinds[t.stock.name] = (kinds[t.stock.name] ?? 0) + 1; });
  return (
    <RailFrame title="들머리">
      <p className="r-notice">[공지] 표시되는 시각은 짐작입니다. 남은 역 수로 시간을 계산해 달라는 요청은 더 받지 않습니다. 안 됩니다.</p>
      <form className="r-form" onSubmit={(e) => e.preventDefault()}>
        <label>열차번호 / 행선지<input value={q} onChange={(e) => setQ(e.target.value)} placeholder="K1234 또는 중앙" /></label>
        <label>역<select value={no} onChange={(e) => setNo(e.target.value)}><option value="all">모든 역</option>{index.levels.map((l) => <option key={l.no} value={l.no}>{STATION[l.no]} ({l.no})</option>)}</select></label>
        <label>종별<select value={type} onChange={(e) => setType(e.target.value)}><option value="all">전체</option><option>일반</option><option>급행</option><option>특급</option></select></label>
        <label className="r-check"><input type="checkbox" checked={big} onChange={(e) => setBig(e.target.checked)} />큰 글씨</label>
      </form>
      <div className="r-cols">
        <section>
          <h2>운행현황 <small>{now ? `${clock(now, true)} · ${rows.length}편성` : ''}</small></h2>
          <div className="w-scroll"><table className={`r-table ${big ? 'is-big' : ''}`}>
            <thead><tr><th>열번</th><th>종별</th><th>행선지</th><th>다음 정차</th><th>승</th><th>상태</th><th>조성</th></tr></thead>
            <tbody>{now && rows.slice(0, 60).map((t) => {
              const s = status(t, now);
              return (
                <tr key={t.id} className={`is-${s.key}`}>
                  <td><Link to={`/rail/train?id=${t.id}`}>{t.number}</Link></td><td className={typeClass[t.type]}>{t.type}</td><td>{t.dest}</td>
                  <td><Link to={`/rail/ctc?no=${t.no}`}>{STATION[t.no]}</Link></td><td>{t.track}</td><td>{s.text}</td><td>{t.stock.count}량</td>
                </tr>
              );
            })}</tbody>
          </table></div>
          {now && !rows.length && <p>조건에 맞는 열차가 없습니다. 있어도 제가 못 봤을 수 있습니다.</p>}
        </section>
        <aside>
          <h2>노선도</h2>
          <p>없습니다. 노선이 없어서 그릴 수가 없습니다. 대신 역마다 연동반을 흉내 냈습니다.</p>
          <ul className="r-links">{index.levels.map((l) => <li key={l.no}><Link to={`/rail/ctc?no=${l.no}`}>{STATION[l.no]}</Link></li>)}</ul>
          <h2>지금 다니는 차량</h2>
          <dl className="r-kinds">{Object.entries(kinds).sort((a, b) => b[1] - a[1]).map(([n, c]) => <React.Fragment key={n}><dt>{n}</dt><dd>{c}</dd></React.Fragment>)}</dl>
          {memos.length > 0 && <><h2>내 목격 기록</h2><ul className="r-links">{memos.slice(-8).reverse().map((m) => <li key={m.id}><Link to={`/rail/train?id=${m.key}`}>{m.number}</Link> {m.text}</li>)}</ul></>}
        </aside>
      </div>
    </RailFrame>
  );
}
