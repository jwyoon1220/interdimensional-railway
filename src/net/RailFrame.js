import React from 'react';
import Link from '@docusaurus/Link';
import Page from './Page';

export default function RailFrame({title, children}) {
  return (
    <Page site="rail" title={`${title} - 레일.이면`} description="혼자 운영하는 이면세계 열차운전정보">
      <header className="r-head">
        <Link to="/rail" className="r-logo">레일.이면</Link>
        <nav><Link to="/rail">들머리</Link><Link to="/rail/ctc?no=0">연동반 흉내</Link><Link to="/wiki/열차_구경">열차 구경</Link></nav>
      </header>
      <main className="r-main"><h1>{title}</h1>{children}</main>
      <footer className="r-foot">개인이 혼자 운영합니다. 철도국과 관계없습니다. 맞는 줄 알았는데 틀린 정보가 있습니다. 철도국 직원에게 이 사이트를 보여 주며 따지지 마세요.<br />운영자: 3번출구 · 중앙역 247번 승강장 의자에서</footer>
    </Page>
  );
}
export const typeClass = {일반: 'r-t1', 급행: 'r-t2', 특급: 'r-t3'};
