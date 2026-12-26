import React, {useEffect, useMemo, useState} from 'react';
import Link from '@docusaurus/Link';
import {render, docUrl} from './markup';
import {readLocal, useList, useLocal, useNow, writeLocal, clock} from './store';
import {Board} from './Strip';
import WikiFrame from './WikiFrame';

function LiveBoard({no}) {
  const now = useNow();
  const [here] = useLocal('here', 0);
  return <Board no={no ?? here} now={now} />;
}

// 레벨 306 문서를 오래 읽거나, 다른 탭에 다녀오면 한 줄씩 늘어난다.
function Voice() {
  const [lines, setLines] = useState([]);
  useEffect(() => {
    const say = (t) => setLines((l) => (l.includes(t) ? l : [...l, t]));
    const timers = [setTimeout(() => say('거기 있지?'), 25_000), setTimeout(() => say('나야. 문 좀 열어 줘.'), 70_000)];
    let left = false;
    const seen = () => { if (document.hidden) left = true; else if (left) say('어디 갔었어?'); };
    document.addEventListener('visibilitychange', seen);
    return () => { timers.forEach(clearTimeout); document.removeEventListener('visibilitychange', seen); };
  }, []);
  return <blockquote className="w-voice" aria-live="polite">{lines.map((l) => <p key={l}>{l} — 익명</p>)}</blockquote>;
}
const widgets = {board: LiveBoard, voice: Voice};

export default function WikiDoc({index, doc}) {
  const mine = useList('revisions', doc.title);
  const [visit, setVisit] = useState(0);
  const [original, setOriginal] = useState(false);
  const [here] = useLocal('here', 0);
  useEffect(() => {
    // 이 브라우저에서 연 횟수만큼 '위조된 현실' 문서가 달라진다. 두 탭으로 열면 서로 다르다.
    const n = readLocal(`visit:${doc.title}`, -1) + 1;
    writeLocal(`visit:${doc.title}`, n);
    setVisit(n); setOriginal(false);
  }, [doc.title]);
  const last = mine.at(-1);
  const text = last && !original ? last.text : doc.text;
  const {body, notes, toc} = useMemo(() => render(text, {...index, visit, widgets}), [text, index, visit]);
  const q = encodeURIComponent(doc.title);
  const level = /^레벨 (\d+)$/.exec(doc.title);
  async function share() {
    const data = {title: document.title, url: window.location.href};
    if (navigator.share) await navigator.share(data).catch(() => {});
    else await navigator.clipboard?.writeText(data.url);
  }
  return (
    <WikiFrame index={index} title={doc.title}>
      <article className="w-doc">
        <div className="w-tools">
          <Link to={`/wiki/edit?doc=${q}`}>편집</Link><Link to={`/wiki/history?doc=${q}`}>역사</Link><button type="button" onClick={share}>공유</button>
        </div>
        <h1>{doc.title}</h1>
        {doc.category && <p className="w-cat">분류: <Link to={`/wiki/search?q=${encodeURIComponent(doc.category)}`}>{doc.category}</Link></p>}
        {level && Number(level[1]) === here && <div className="w-box w-box--here">지금 이 레벨에 있습니다.</div>}
        {last && (
          <div className="w-box w-box--info">
            {original ? '원래 문서를 보고 있습니다.' : `${clock(last.at)}에 이 기기에서 고친 문서입니다. 다른 사람에게는 보이지 않습니다.`}{' '}
            <button type="button" onClick={() => setOriginal(!original)}>{original ? '고친 문서 보기' : '원래 문서 보기'}</button>
          </div>
        )}
        {toc.length > 2 && <nav className="w-toc" id="toc" aria-label="목차"><b>목차</b><ol>{toc.map((t, i) => <li key={i}><a href={`#s${i + 1}`}>{t}</a></li>)}</ol></nav>}
        {body}
        {notes.length > 0 && <ol className="w-notes">{notes}</ol>}
        {doc.backlinks.length > 0 && <p className="w-back">이 문서를 가리키는 문서: {doc.backlinks.map((t, i) => <React.Fragment key={t}>{i > 0 && ' · '}<Link to={docUrl(t)}>{t}</Link></React.Fragment>)}</p>}
      </article>
    </WikiFrame>
  );
}
