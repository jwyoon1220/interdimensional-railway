import React, {useEffect, useRef, useState} from 'react';
import Link from '@docusaurus/Link';
import {useLocation} from '@docusaurus/router';
import {docUrl} from './markup';
import WikiFrame from './WikiFrame';

export default function WikiSearch({index, docs}) {
  const {search} = useLocation();
  const [q, setQ] = useState('');
  const [result, setResult] = useState(null);
  const worker = useRef(null);
  useEffect(() => {
    worker.current = new Worker('/net-search.js');
    worker.current.onmessage = ({data}) => setResult(data);
    worker.current.postMessage({docs});
    return () => worker.current.terminate();
  }, [docs]);
  useEffect(() => {
    const word = new URLSearchParams(search).get('q') ?? '';
    setQ(word);
    if (word.trim()) worker.current.postMessage({q: word}); else setResult(null);
  }, [search, docs]);
  return (
    <WikiFrame index={index} title="검색">
      <h1>{q ? `‘${q}’ 검색` : '검색'}</h1>
      {!q && <p>위의 찾기 칸에 찾을 말을 적으세요.</p>}
      {result && result.q === q && (
        <>
          <p className="w-dim">문서 {result.hits.length}개 · {result.ms.toFixed(1)}밀리초</p>
          {result.hits.map((h) => <section key={h.title} className="w-hit"><h2><Link to={docUrl(h.title)}>{h.title}</Link></h2><p>{h.snippet}…</p></section>)}
          {!result.hits.length && <p>아직 아무도 쓰지 않았습니다. <Link to={`/wiki/edit?doc=${encodeURIComponent(q)}`}>‘{q}’ 문서를 직접 만들 수 있습니다.</Link></p>}
        </>
      )}
    </WikiFrame>
  );
}
