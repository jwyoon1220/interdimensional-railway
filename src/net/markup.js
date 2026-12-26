// 이면위키 문법을 React 요소로 바꾼다. HTML을 직접 넣지 않으므로 편집한 글에 스크립트가 섞여도 실행되지 않는다.
import React from 'react';
import Link from '@docusaurus/Link';
import {readSdc} from '../components/sdc';

export const slug = (title) => title.replace(/ /g, '_');
export const docUrl = (title) => `/wiki/${slug(title)}`;

const INLINE = /'''(.+?)'''|~~(.+?)~~|`([^`]+)`|\[\[([^\]|]+)(?:\|([^\]]+))?\]\]|\[\* ((?:\[\[[^\]]*\]\]|[^\]])+)\]|\{drift:([^}]+)\}|\[ext:([^|\]]+)\|([^\]]+)\]/g;

function inline(text, ctx, prefix) {
  const out = [];
  let last = 0;
  for (const m of text.matchAll(INLINE)) {
    out.push(text.slice(last, m.index));
    last = m.index + m[0].length;
    const key = `${prefix}-${m.index}`;
    if (m[1]) out.push(<strong key={key}>{inline(m[1], ctx, key)}</strong>);
    else if (m[2]) out.push(<del key={key}>{inline(m[2], ctx, key)}</del>);
    else if (m[3]) out.push(<code key={key}>{m[3]}</code>);
    else if (m[4]) {
      const known = ctx.titles.includes(m[4]);
      out.push(known
        ? <Link key={key} to={docUrl(m[4])}>{m[5] ?? m[4]}</Link>
        : <Link key={key} className="w-red" to={`/wiki/edit?doc=${encodeURIComponent(m[4])}`} title="아직 없는 문서">{m[5] ?? m[4]}</Link>);
    } else if (m[6]) {
      const n = ctx.notes.push(m[6]);
      out.push(<sup key={key}><a id={`r${n}`} href={`#n${n}`} title={m[6].replace(/\[\[|\]\]|'''/g, '')}>[{n}]</a></sup>);
    } else if (m[7]) {
      const options = m[7].split('|');
      out.push(<React.Fragment key={key}>{options[ctx.visit % options.length]}</React.Fragment>);
    } else if (/^\/(?!\/)/.test(m[8])) out.push(<Link key={key} to={m[8]}>{m[9]}</Link>);
    else out.push(m[0]);
  }
  out.push(text.slice(last));
  return out;
}

export function Badge({sdc}) {
  const {tone, grade, threats} = readSdc(sdc);
  return <span className={`w-badge w-badge--${tone}`} title={[grade, ...threats].join(' · ')}>{sdc}</span>;
}

function LevelBox({level, shot}) {
  const {grade, threats} = readSdc(level.sdc);
  return (
    <aside className="w-info">
      <header><small>레벨 {level.no}</small>{level.title}</header>
      <img src={`/img/levels/${level.no}/${shot}.webp`} alt="" />
      <dl>
        <dt>등급</dt><dd><Badge sdc={level.sdc} /> {[grade, ...threats].join(' · ')}</dd>
        <dt>역</dt><dd>{level.stations.map((s) => <div key={s.name}>{s.name} <small>{s.grade}</small></div>)}</dd>
        <dt>실시간</dt><dd><Link to={`/cam?no=${level.no}`}>카메라</Link> · <Link to={`/rail/ctc?no=${level.no}`}>열차 위치</Link></dd>
      </dl>
    </aside>
  );
}

function LevelTable({levels, titles}) {
  return (
    <div className="w-scroll"><table>
      <thead><tr><th>번호</th><th>이름</th><th>등급</th><th>한 줄</th></tr></thead>
      <tbody>{levels.map((l) => (
        <tr key={l.no}>
          <td>{l.no}</td>
          <td>{titles.includes(`레벨 ${l.no}`) ? <Link to={docUrl(`레벨 ${l.no}`)}>{l.title}</Link> : l.title}</td>
          <td><Badge sdc={l.sdc} /></td><td>{l.desc}</td>
        </tr>
      ))}</tbody>
    </table></div>
  );
}

const table = (rows, ctx, key) => (
  <div className="w-scroll" key={key}><table><tbody>
    {rows.map((r, i) => (
      <tr key={i}>{r.replace(/^\|\||\|\|$/g, '').split('||').map((c, j) => (
        i ? <td key={j}>{inline(c.trim(), ctx, `${key}${i}${j}`)}</td> : <th key={j}>{inline(c.trim(), ctx, `${key}${i}${j}`)}</th>
      ))}</tr>
    ))}
  </tbody></table></div>
);

// widgets: {board, voice}처럼 화면 쪽에서 넘겨주는 살아 있는 부품
export function render(text, {titles, levels, visit = 0, widgets = {}}) {
  const ctx = {titles, visit, notes: []};
  const toc = [];
  const blocks = (lines, root) => {
    const out = [];
    const take = (i, test) => { let j = i; while (j < lines.length && test(lines[j])) j++; return j; };
    for (let i = 0; i < lines.length;) {
      const line = lines[i];
      const key = `${root}${i}`;
      let m;
      if (!line.trim() || line.startsWith('[분류:')) i++;
      else if ((m = /^== (.+) ==$/.exec(line))) {
        const id = `s${toc.push(m[1])}`;
        out.push(<h2 key={key} id={id}><a href="#toc">{toc.length}.</a> {inline(m[1], ctx, key)}</h2>);
        i++;
      } else if ((m = /^\{fold:([^|]+)\|$/.exec(line))) {
        const end = take(i + 1, (l) => l !== '}');
        out.push(<details key={key}><summary>{m[1]}</summary>{blocks(lines.slice(i + 1, end), key)}</details>);
        i = end + 1;
      } else if ((m = /^\{box:(\w+)\|(.*)\}$/.exec(line))) {
        out.push(<div key={key} className={`w-box w-box--${m[1]}`}>{inline(m[2], ctx, key)}</div>);
        i++;
      } else if ((m = /^\[image:(\d+\/\w+)\|(.*)\]$/.exec(line))) {
        out.push(<figure key={key}><img src={`/img/levels/${m[1]}.webp`} alt="" loading="lazy" /><figcaption>{inline(m[2], ctx, key)}</figcaption></figure>);
        i++;
      } else if ((m = /^\[level:(\d+)\]$/.exec(line))) {
        const level = levels.find((l) => l.no === Number(m[1]));
        if (level) out.push(<LevelBox key={key} level={level} shot={text.includes(`[image:${level.no}/1|`) ? 2 : 1} />);
        i++;
      } else if (line === '[levels]') { out.push(<LevelTable key={key} levels={levels} titles={titles} />); i++; }
      else if ((m = /^\[board(?::(\d+))?\]$/.exec(line))) { if (widgets.board) out.push(<widgets.board key={key} no={m[1] && Number(m[1])} />); i++; }
      else if (line === '{voice}') { if (widgets.voice) out.push(<widgets.voice key={key} />); i++; }
      else if (line.startsWith('||')) { const end = take(i, (l) => l.startsWith('||')); out.push(table(lines.slice(i, end), ctx, key)); i = end; }
      else if (line.startsWith('> ')) {
        const end = take(i, (l) => l.startsWith('> '));
        out.push(<blockquote key={key}>{lines.slice(i, end).map((l, n) => <p key={n}>{inline(l.slice(2), ctx, `${key}${n}`)}</p>)}</blockquote>);
        i = end;
      } else if ((m = /^ ?(\*|1\.) /.exec(line))) {
        const mark = new RegExp(`^ ?${m[1] === '*' ? '\\*' : '1\\.'} `);
        const end = take(i, (l) => mark.test(l));
        const List = m[1] === '*' ? 'ul' : 'ol';
        out.push(<List key={key}>{lines.slice(i, end).map((l, n) => <li key={n}>{inline(l.replace(mark, ''), ctx, `${key}${n}`)}</li>)}</List>);
        i = end;
      } else { out.push(<p key={key}>{inline(line, ctx, key)}</p>); i++; }
    }
    return out;
  };
  const body = blocks(text.replace(/\r/g, '').split('\n'), 'b');
  const notes = ctx.notes.map((n, i) => <li key={i} id={`n${i + 1}`}><a href={`#r${i + 1}`}>↑</a> {inline(n, {...ctx, notes: []}, `n${i}`)}</li>);
  return {body, notes, toc};
}

// 줄 단위 비교(최장 공통 부분 수열)
export function diff(a, b) {
  const x = a.split('\n');
  const y = b.split('\n');
  const t = Array.from({length: x.length + 1}, () => new Uint32Array(y.length + 1));
  for (let i = x.length - 1; i >= 0; i--) for (let j = y.length - 1; j >= 0; j--) t[i][j] = x[i] === y[j] ? t[i + 1][j + 1] + 1 : Math.max(t[i + 1][j], t[i][j + 1]);
  const out = [];
  let i = 0;
  let j = 0;
  while (i < x.length || j < y.length) {
    if (i < x.length && j < y.length && x[i] === y[j]) { out.push([' ', x[i++]]); j++; }
    else if (i < x.length && (j === y.length || t[i + 1][j] >= t[i][j + 1])) out.push(['-', x[i++]]);
    else out.push(['+', y[j++]]);
  }
  return out;
}
