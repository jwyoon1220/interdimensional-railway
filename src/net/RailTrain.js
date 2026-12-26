import React, {useState} from 'react';
import Link from '@docusaurus/Link';
import {useLocation} from '@docusaurus/router';
import useIsBrowser from '@docusaurus/useIsBrowser';
import {hash, rand, STATION, status, trainById} from './sim';
import {add, clock, remove, useList, useNow} from './store';
import RailFrame from './RailFrame';

function Formation({t}) {
  const {stock: s} = t;
  const steam = s.name.startsWith('증기');
  const fast = s.name === '고속열차';
  const w = 74;
  return (
    <div className="w-scroll"><svg className="r-form-svg" width={s.count * w + 20} height="92" role="img" aria-label={`${s.name} ${s.count}량 편성`}>
      <line x1="0" x2="100%" y1="72" y2="72" stroke="currentColor" strokeWidth="2" />
      {Array.from({length: s.count}, (_, i) => {
        const head = i === 0; const tail = i === s.count - 1; const x = 10 + i * w; const n = `${1 + (hash(t.seed, 'car') % 8)}${String((hash(t.seed, 'car2') % 90) + 10)}${(i + 1) % 10}`;
        return (
          <g key={i}>
            {steam && head
              ? <><rect x={x + 4} y="34" width="42" height="24" rx="8" fill={s.stripe} /><rect x={x + 44} y="22" width="22" height="36" fill={s.stripe} /><rect x={x + 12} y="20" width="7" height="16" fill={s.stripe} /><circle cx={x + 34} cy="60" r="11" fill="none" stroke="currentColor" strokeWidth="3" /></>
              : <><path d={`M${x + (head && fast ? 26 : 2)} 22 H${x + (tail && fast ? 46 : 70)} ${tail && fast ? `Q${x + 68} 26 ${x + 70} 58` : `V58`} H${x + 2} ${head && fast ? `Q${x + 4} 26 ${x + 26} 22` : 'V22'}Z`} fill={s.body} stroke="currentColor" strokeOpacity=".35" /><rect x={x + 3} y="46" width="66" height="5" fill={s.stripe} />
                {[13, 29, 45].map((d) => <rect key={d} x={x + d} y="29" width="11" height="11" rx="1.5" fill="#20262e" />)}</>}
            {[14, 24, 50, 60].map((d) => <circle key={d} cx={x + d} cy="65" r="5" fill="currentColor" />)}
            <text x={x + 36} y="88" textAnchor="middle" fontSize="11" fill="currentColor">{s.era === '미상' ? '—' : n}</text>
          </g>
        );
      })}
    </svg></div>
  );
}

export default function RailTrain() {
  const {search} = useLocation();
  const id = useIsBrowser() ? new URLSearchParams(search).get('id') : null;
  const t = trainById(id);
  const now = useNow();
  const memos = useList('memos', id ?? '');
  const [text, setText] = useState('');
  if (!id || !t) return <RailFrame title="열차정보"><p>{id ? '그런 열차는 기록에 없습니다. 지나갔거나, 온 적이 없습니다.' : '불러오는 중입니다.'}</p></RailFrame>;
  const s = now ? status(t, now) : {text: '', key: ''};
  const names = Object.values(STATION).filter((n) => n !== STATION[t.no]);
  // 앞뒤 정차역은 다른 이용자의 목격담으로 이어 붙인 것이라는 설정
  const stops = Array.from({length: 7}, (_, i) => {
    const k = i - 3;
    const seen = rand(t.seed, 'seen', k) > 0.35;
    return {k, name: k === 0 ? STATION[t.no] : seen ? names[hash(t.seed, 'stop', k) % names.length] : null, at: t.arrive + k * (3 + rand(t.seed, 'gap', k) * 38) * 60_000};
  });
  async function save(e) {
    e.preventDefault();
    if (!text.trim()) return;
    await add('memos', {key: t.id, number: t.number, text: text.trim()}).catch(() => {});
    setText('');
  }
  return (
    <RailFrame title={`${t.number} 열차`}>
      <dl className="r-facts">
        <dt>행선지</dt><dd><b>{t.dest}</b></dd><dt>종별</dt><dd>{t.type}</dd><dt>상태</dt><dd><Link to={`/rail/ctc?no=${t.no}`}>{STATION[t.no]}</Link> {t.track}번 승강장 · <b>{s.text}</b></dd>
        <dt>차량</dt><dd>{t.stock.name} ({t.stock.era}) {t.stock.count}량</dd>
      </dl>
      <h2>조성정보</h2>
      <Formation t={t} />
      <h2>운행시각표 <small>목격담을 이어 붙인 것</small></h2>
      <div className="w-scroll"><table className="r-table"><thead><tr><th>정차역</th><th>시각</th><th>근거</th></tr></thead><tbody>
        {stops.map(({k, name, at}) => (
          <tr key={k} className={k === 0 ? 'is-stop' : ''}><td>{name ?? '???'}</td><td>{k <= 0 ? clock(at) : `${clock(at)}?`}</td><td>{k === 0 ? '확인' : k > 0 ? '짐작' : name ? '목격 1건' : '아무도 못 봄'}</td></tr>
        ))}
        <tr><td><b>{t.dest}</b></td><td>?</td><td>행선판</td></tr>
      </tbody></table></div>
      {typeof t.to !== 'number' && <p className="r-notice">확인된 종착역명입니다. 거짓 제보가 많았던 이름이므로 직접 보기 전에는 게시판에 올리지 마세요.</p>}
      {t.to === 404 && <p className="r-notice">현실에 있는 역명이지만 종착역이 아닙니다. 타기 전에 <Link to="/wiki/위조된_현실">이 문서</Link>를 읽으세요.</p>}
      <h2>목격 기록</h2>
      <form className="w-row" onSubmit={save}><input value={text} onChange={(e) => setText(e.target.value)} maxLength={120} placeholder="창밖으로 본 것, 냄새, 이상한 점" aria-label="목격 기록" /><button type="submit">남기기</button></form>
      <ul className="r-links">{memos.map((m) => <li key={m.id}>{clock(m.at)} {m.text} <button type="button" onClick={() => remove('memos', m.id)}>지우기</button></li>)}</ul>
      <p className="w-dim">기록은 이 브라우저에만 남습니다.</p>
    </RailFrame>
  );
}
