import React, {useState} from 'react';
import Link from '@docusaurus/Link';
import {useLocation} from '@docusaurus/router';
import useIsBrowser from '@docusaurus/useIsBrowser';
import {STATION} from './sim';
import {clock, useNow} from './store';
import {docUrl} from './markup';
import Cam from './Cam';
import Page from './Page';

export default function CamSite({index}) {
  const {search} = useLocation();
  const browser = useIsBrowser();
  const now = useNow();
  const [shot, setShot] = useState(1);
  const asked = browser ? new URLSearchParams(search).get('no') : null;
  const level = index.levels.find((l) => String(l.no) === (asked ?? '7')) ?? index.levels[0];
  function save() {
    const from = document.querySelector('.c-view .n-cam');
    // 다음 프레임이 그려진 직후에 읽어야 WebGL 화면이 비어 있지 않다.
    requestAnimationFrame(() => {
      const c = document.createElement('canvas');
      c.width = from.width || from.naturalWidth; c.height = from.height || from.naturalHeight;
      const g = c.getContext('2d');
      g.drawImage(from, 0, 0);
      g.font = '700 16px monospace'; g.fillStyle = '#fff'; g.fillText(`${STATION[level.no]} ${clock(Date.now(), true)}`, 16, c.height - 16);
      const a = document.createElement('a');
      a.download = `창밖-레벨${level.no}.png`; a.href = c.toDataURL('image/png'); a.click();
    });
  }
  return (
    <Page site="cam" title={`${STATION[level.no]} - 창밖`} description="이면세계 곳곳의 역 카메라">
      <main className="c-main">
        <div className="c-view">
          {browser && <Cam no={level.no} shot={shot} />}
          <p><b>{STATION[level.no]}</b><time>{now ? clock(now, true) : ''}</time></p>
        </div>
        <div className="c-row">
          <h1>창밖</h1>
          <p>역에 달린 카메라를 모았습니다. 누가 달았는지는 모릅니다.</p>
          <button type="button" onClick={() => setShot(shot === 1 ? 2 : 1)}>다른 카메라</button>
          <button type="button" onClick={save}>사진 저장</button>
          <button type="button" onClick={() => document.querySelector('.c-view').requestFullscreen?.()}>전체 화면</button>
          <Link to={docUrl(`레벨 ${level.no}`)}>위키에서 보기</Link>
        </div>
        <ul className="c-grid">{index.levels.map((l) => (
          <li key={l.no}><Link to={`/cam?no=${l.no}`} onClick={() => { setShot(1); window.scrollTo({top: 0, behavior: 'smooth'}); }} aria-current={l.no === level.no ? 'true' : undefined}><img src={`/img/levels/${l.no}/1.webp`} alt="" loading="lazy" /><span>{STATION[l.no]}</span></Link></li>
        ))}</ul>
      </main>
    </Page>
  );
}
