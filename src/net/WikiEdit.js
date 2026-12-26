import React, {useEffect, useMemo, useState} from 'react';
import {useHistory, useLocation} from '@docusaurus/router';
import {diff, docUrl, render} from './markup';
import {add, list} from './store';
import WikiFrame from './WikiFrame';

const REPO = 'https://github.com/jwyoon1220/interdimensional-railway';
export default function WikiEdit({index, docs}) {
  const {search} = useLocation();
  const history = useHistory();
  const [title, setTitle] = useState('');
  const [text, setText] = useState('');
  const [base, setBase] = useState('');
  const [note, setNote] = useState('');
  const [view, setView] = useState('preview');
  const [failed, setFailed] = useState(false);
  const doc = docs.find((d) => d.title === title);
  useEffect(() => {
    const name = new URLSearchParams(search).get('doc') ?? '';
    const original = docs.find((d) => d.title === name)?.text ?? '';
    setTitle(name); setText(original); setBase(original);
    let live = true;
    list('revisions', name).then((r) => { if (live && r.length) { setText(r.at(-1).text); setBase(r.at(-1).text); } }, () => {});
    return () => { live = false; };
  }, [search, docs]);
  useEffect(() => {
    if (text === base) return undefined;
    const warn = (e) => e.preventDefault();
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [text, base]);
  const shown = useMemo(() => render(text, index), [text, index]);
  async function save() {
    try {
      await add('revisions', {key: title, text, note, delta: text.length - base.length});
      setBase(text);
      setTimeout(() => history.push(doc ? docUrl(title) : `/wiki/history?doc=${encodeURIComponent(title)}`));
    } catch { setFailed(true); }
  }
  const file = encodeURIComponent(`${title}.txt`);
  const remote = doc ? `${REPO}/edit/main/wiki/${file}` : `${REPO}/new/main/wiki?filename=${file}&value=${encodeURIComponent(text)}`;
  if (!title) return <WikiFrame index={index} title="편집"><h1>편집</h1><p>고칠 문서를 먼저 고르세요.</p></WikiFrame>;
  return (
    <WikiFrame index={index} title={`${title} 편집`}>
      <h1>{title} <small>{doc ? '편집' : '새 문서'}</small></h1>
      <textarea className="w-edit" value={text} onChange={(e) => setText(e.target.value)} spellCheck="false" aria-label="본문" />
      <div className="w-row">
        <input value={note} onChange={(e) => setNote(e.target.value)} placeholder="무엇을 고쳤나요?" aria-label="편집 요약" maxLength={80} />
        <button type="button" className="w-main-btn" onClick={save} disabled={!text.trim() || text === base}>이 기기에 저장</button>
        <a className="w-btn" href={remote} target="_blank" rel="noreferrer">모두에게 제안 (GitHub)</a>
      </div>
      {failed && <p className="w-box w-box--danger">저장하지 못했습니다. 비공개 창에서는 저장이 막힐 수 있습니다.</p>}
      <p className="w-dim">저장한 글은 이 브라우저에만 남습니다. 다른 사람에게도 보이게 하려면 GitHub로 제안하세요. {doc && 'GitHub 편집 화면에는 원래 글이 열리므로 고친 내용을 붙여 넣어야 합니다.'}</p>
      <div className="w-tabs">{[['preview', '미리보기'], ['diff', '바뀐 곳']].map(([k, n]) => <button key={k} type="button" aria-pressed={view === k} onClick={() => setView(k)}>{n}</button>)}</div>
      {view === 'preview' ? <article className="w-doc w-preview">{shown.body}{shown.notes.length > 0 && <ol className="w-notes">{shown.notes}</ol>}</article> : <Diff a={base} b={text} />}
      <details><summary>문법</summary><pre className="w-help">{"== 제목 ==\n'''굵게'''  ~~취소선~~  [[문서]]  [[문서|보일 말]]\n[* 각주]\n * 목록\n 1. 번호 목록\n> 인용\n|| 표 || 칸 ||\n{box:info|안내}  {box:warn|주의}  {box:danger|위험}\n{fold:제목|\n접을 내용\n}\n[board]  실시간 전광판"}</pre></details>
    </WikiFrame>
  );
}
export function Diff({a, b}) {
  const rows = diff(a, b);
  if (rows.every(([k]) => k === ' ')) return <p className="w-dim">바뀐 곳이 없습니다.</p>;
  return <pre className="w-diff">{rows.map(([k, l], i) => <div key={i} className={k === '+' ? 'w-ins' : k === '-' ? 'w-del' : ''}>{k} {l}</div>)}</pre>;
}
