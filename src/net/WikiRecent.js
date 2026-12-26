import React from 'react';
import Link from '@docusaurus/Link';
import {docUrl} from './markup';
import {ago, useList, useNow} from './store';
import {edits} from './sim';
import WikiFrame from './WikiFrame';

export default function WikiRecent({index}) {
  const now = useNow();
  const mine = useList('revisions');
  const rows = now ? [...mine.map((r) => ({at: r.at, title: r.key, user: '나', note: r.note, delta: r.delta, mine: true})), ...edits(index.titles, now, 90)].sort((a, b) => b.at - a.at) : [];
  return (
    <WikiFrame index={index} title="최근 변경">
      <h1>최근 변경</h1>
      <div className="w-scroll"><table className="w-recent"><tbody>
        {rows.map((e, i) => (
          <tr key={i} className={e.mine ? 'is-mine' : ''}>
            <td><time>{ago(e.at, now)}</time></td><td><Link to={docUrl(e.title)}>{e.title}</Link></td>
            <td className={e.delta > 0 ? 'w-plus' : 'w-minus'}>{e.delta > 0 ? '+' : ''}{e.delta}</td><td>{e.user}</td><td>{e.note}</td>
          </tr>
        ))}
      </tbody></table></div>
    </WikiFrame>
  );
}
