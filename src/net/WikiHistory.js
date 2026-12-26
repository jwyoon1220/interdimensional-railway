import React, {useState} from 'react';
import Link from '@docusaurus/Link';
import {useLocation} from '@docusaurus/router';
import useIsBrowser from '@docusaurus/useIsBrowser';
import {docUrl} from './markup';
import {clock, remove, useList} from './store';
import {Diff} from './WikiEdit';
import WikiFrame from './WikiFrame';

export default function WikiHistory({index, docs}) {
  const {search} = useLocation();
  const title = useIsBrowser() ? new URLSearchParams(search).get('doc') ?? '' : '';
  const mine = useList('revisions', title);
  const [open, setOpen] = useState(null);
  const doc = docs.find((d) => d.title === title);
  const texts = [doc?.text ?? '', ...mine.map((r) => r.text)];
  return (
    <WikiFrame index={index} title={title ? `${title} 역사` : '역사'}>
      <h1>{title || '역사'} {title && <small>역사</small>}</h1>
      {doc && <p><Link to={docUrl(title)}>문서로 돌아가기</Link></p>}
      <ol className="w-history" reversed>
        {mine.map((r, i) => (
          <li key={r.id}>
            <b>{new Date(r.at).toLocaleDateString('ko-KR')} {clock(r.at)}</b> 나 {r.note && `· ${r.note}`} <span className={r.delta >= 0 ? 'w-plus' : 'w-minus'}>{r.delta >= 0 ? '+' : ''}{r.delta}</span>{' '}
            <button type="button" onClick={() => setOpen(open === r.id ? null : r.id)}>비교</button> <button type="button" onClick={() => remove('revisions', r.id)}>지우기</button>
            {open === r.id && <Diff a={texts[i]} b={texts[i + 1]} />}
          </li>
        )).reverse()}
        {doc && <li><b>원래 문서</b> · <a href={`https://github.com/jwyoon1220/interdimensional-railway/commits/main/wiki/${encodeURIComponent(title)}.txt`} target="_blank" rel="noreferrer">GitHub 기록</a></li>}
      </ol>
      {!doc && mine.length > 0 && <article className="w-doc"><p className="w-box w-box--info">이 기기에만 있는 새 문서입니다. <Link to={`/wiki/edit?doc=${encodeURIComponent(title)}`}>이어서 쓰기</Link></p></article>}
    </WikiFrame>
  );
}
