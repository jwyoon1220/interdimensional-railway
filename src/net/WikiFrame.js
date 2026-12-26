import React, {useEffect, useRef, useState} from 'react';
import Link from '@docusaurus/Link';
import {useHistory} from '@docusaurus/router';
import {Search} from 'lucide-react';
import {docUrl} from './markup';
import {useList, useNow, ago} from './store';
import {edits} from './sim';
import {matchTitle} from './hangul';
import Page from './Page';

export default function WikiFrame({index, title, children}) {
  const history = useHistory();
  const now = useNow();
  const mine = useList('revisions');
  const input = useRef(null);
  const [q, setQ] = useState('');
  const found = q.trim() ? index.titles.filter((t) => matchTitle(t, q.trim())).slice(0, 7) : [];
  useEffect(() => {
    const key = (e) => {
      if (e.key === '/' && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName) && !e.ctrlKey && !e.metaKey) { e.preventDefault(); input.current.focus(); }
    };
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, []);
  function submit(e) {
    e.preventDefault();
    const exact = index.titles.find((t) => t === q.trim());
    history.push(exact ? docUrl(exact) : `/wiki/search?q=${encodeURIComponent(q.trim())}`);
    setQ(''); input.current.blur();
  }
  const recent = now ? [...mine.map((r) => ({at: r.at, title: r.key})), ...edits(index.titles, now, 24)].sort((a, b) => b.at - a.at).slice(0, 12) : [];
  return (
    <Page site="wiki" title={`${title} - 이면위키`} description={`이면위키의 ${title} 문서`}>
      <header className="w-head">
        <Link to="/wiki" className="w-logo">이면<b>위키</b></Link>
        <Link to="/wiki/recent">최근 변경</Link>
        <Link to="/wiki/graph">관계도</Link>
        <button type="button" onClick={() => history.push(docUrl(index.titles[Math.floor(Math.random() * index.titles.length)]))}>아무 문서</button>
        <form onSubmit={submit} role="search">
          <input ref={input} value={q} onChange={(e) => setQ(e.target.value)} placeholder="문서 찾기, 초성도 됩니다 ( / )" aria-label="문서 찾기" />
          <button type="submit" aria-label="찾기"><Search size={16} /></button>
          {found.length > 0 && <ul>{found.map((t) => <li key={t}><Link to={docUrl(t)} onClick={() => setQ('')}>{t}</Link></li>)}</ul>}
        </form>
      </header>
      <div className="w-main">
        <main>{children}</main>
        <aside className="w-side">
          <h2>최근 변경</h2>
          <ol>{recent.map((e, i) => <li key={i}><Link to={docUrl(e.title)}>{e.title}</Link><time>{ago(e.at, now)}</time></li>)}</ol>
        </aside>
      </div>
      <footer className="w-foot">
        이면위키의 글은 <a href="https://github.com/jwyoon1220/interdimensional-railway/blob/main/LICENSE">GNU FDL</a>로 나눌 수 있습니다. 여기 적힌 정보는 틀리거나 오래되었을 수 있습니다. 이 사이트는 이면철도 설정집의 일부인 창작물입니다.
      </footer>
    </Page>
  );
}
